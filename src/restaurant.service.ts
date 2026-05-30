import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "./database.service";
import { appEnv } from "./env";
import { OrdersGateway } from "./orders.gateway";

@Injectable()
export class RestaurantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly gateway: OrdersGateway
  ) {}

  async getRestaurantPublicInfo(slug: string) {
    const profile = await this.getRestaurantBySlug(slug);
    const tables = await this.db.query<{
      table_code: string;
      display_name: string;
      status: string;
    }>(
      `select table_code, display_name, status
       from restaurant_tables
       where restaurant_id = $1
       order by table_code asc`,
      [profile.id]
    );

    return {
      restaurant: profile,
      tables: tables.rows
    };
  }

  async getRestaurantIdBySlug(slug: string) {
    const restaurant = await this.getRestaurantBySlug(slug);
    return restaurant.id;
  }

  async getWorkspaceContext(slug: string) {
    const restaurant = await this.getRestaurantBySlug(slug);

    return {
      restaurantName: restaurant.name,
      restaurantSlug: restaurant.slug,
      workspaceLabel: appEnv.workspaceLabel
    };
  }

  async getPublicMenu(slug: string, tableCode: string) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);
    const itemsResult = await this.db.query<{
      id: number;
      category_id: number;
      category_name: string;
      name: string;
      description: string | null;
      price: number;
      image_url: string | null;
      is_available: boolean;
    }>(
      `select mi.id,
              mi.category_id,
              mc.name as category_name,
              mi.name,
              mi.description,
              mi.price,
              mi.image_url,
              mi.is_available
       from menu_items mi
       join menu_categories mc on mc.id = mi.category_id
       where mi.restaurant_id = $1
       order by mc.sort_order asc, mi.name asc`,
      [table.restaurantId]
    );

    return {
      restaurant: {
        slug: table.restaurantSlug,
        name: table.restaurantName,
        address: table.address,
        phone: table.phone,
        qrBankName: table.qrBankName,
        qrBankAccountName: table.qrBankAccountName,
        qrBankAccountNumber: table.qrBankAccountNumber,
        qrPaymentPrefix: table.qrPaymentPrefix
      },
      table: {
        code: table.tableCode,
        displayName: table.displayName,
        status: table.status
      },
      items: itemsResult.rows.map((item) => ({
        id: item.id,
        categoryId: item.category_id,
        category: item.category_name,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        imageUrl: item.image_url,
        isAvailable: item.is_available
      }))
    };
  }

  async createPublicOrder(
    slug: string,
    tableCode: string,
    body: {
      customerNote?: string;
      items: Array<{ menuItemId: number; quantity: number; note?: string }>;
    }
  ) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);

    if (!body.items?.length) {
      throw new BadRequestException("Order is empty");
    }

    const menuIds = body.items.map((item) => item.menuItemId);
    const menuResult = await this.db.query<{
      id: number;
      name: string;
      price: number;
      is_available: boolean;
    }>(
      `select id, name, price, is_available
       from menu_items
       where restaurant_id = $1
         and id = any($2::int[])`,
      [table.restaurantId, menuIds]
    );

    const menuMap = new Map(menuResult.rows.map((item) => [item.id, item]));
    const normalizedItems = body.items.map((item) => {
      const menuItem = menuMap.get(item.menuItemId);

      if (!menuItem || !menuItem.is_available) {
        throw new BadRequestException(`Item ${item.menuItemId} is unavailable`);
      }

      return {
        menuItemId: item.menuItemId,
        itemName: menuItem.name,
        quantity: item.quantity,
        unitPrice: Number(menuItem.price),
        lineTotal: Number(menuItem.price) * item.quantity,
        note: item.note ?? null
      };
    });

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const orderResult = await this.db.query<{ id: number; created_at: string }>(
      `insert into orders (
         restaurant_id,
         table_id,
         status,
         customer_note,
         subtotal,
         total
       )
       values ($1, $2, 'pending', $3, $4, $5)
       returning id, created_at`,
      [table.restaurantId, table.tableId, body.customerNote ?? null, subtotal, subtotal]
    );

    const order = orderResult.rows[0];

    for (const item of normalizedItems) {
      await this.db.query(
        `insert into order_items (
           order_id,
           menu_item_id,
           item_name,
           quantity,
           unit_price,
           status,
           note
         )
         values ($1, $2, $3, $4, $5, 'pending', $6)`,
        [
          order.id,
          item.menuItemId,
          item.itemName,
          item.quantity,
          item.unitPrice,
          item.note
        ]
      );
    }

    await this.db.query(
      `update restaurant_tables
       set status = 'occupied',
           updated_at = now()
       where id = $1`,
      [table.tableId]
    );

    const payload = {
      orderId: order.id,
      restaurantSlug: table.restaurantSlug,
      tableCode: table.tableCode,
      displayName: table.displayName,
      total: subtotal
    };

    this.gateway.emitOrderCreated(payload);

    return {
      id: order.id,
      tableCode: table.tableCode,
      total: subtotal,
      payment: {
        bankName: table.qrBankName,
        accountName: table.qrBankAccountName,
        accountNumber: table.qrBankAccountNumber,
        transferContent: `${table.qrPaymentPrefix ?? table.restaurantSlug} ${table.tableCode} ${order.id}`
      }
    };
  }

  async getAdminOverview(restaurantId: number) {
    const statsResult = await this.db.query<{
      active_tables: string;
      pending_orders: string;
      today_revenue: string;
      total_tables: string;
    }>(
      `select
         count(*) filter (where status <> 'available')::text as active_tables,
         count(*)::text as total_tables,
         (select count(*) from orders where restaurant_id = $1 and status = 'pending')::text as pending_orders,
         coalesce((select sum(total) from orders where restaurant_id = $1 and created_at::date = current_date), 0)::text as today_revenue
       from restaurant_tables
       where restaurant_id = $1`,
      [restaurantId]
    );

    const chartResult = await this.db.query<{
      bucket: string;
      total: string;
    }>(
      `select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as bucket,
              coalesce(sum(total), 0)::text as total
       from orders
       where restaurant_id = $1
         and created_at >= current_date - interval '6 days'
       group by 1
       order by 1 asc`,
      [restaurantId]
    );

    const orders = await this.getOrdersBoard(restaurantId);
    const tables = await this.getTables(restaurantId);

    return {
      stats: {
        activeTables: Number(statsResult.rows[0]?.active_tables ?? 0),
        totalTables: Number(statsResult.rows[0]?.total_tables ?? 0),
        pendingOrders: Number(statsResult.rows[0]?.pending_orders ?? 0),
        todayRevenue: Number(statsResult.rows[0]?.today_revenue ?? 0)
      },
      revenueChart: chartResult.rows.map((row) => ({
        label: row.bucket,
        value: Number(row.total)
      })),
      orders,
      tables
    };
  }

  async getTables(restaurantId: number) {
    const result = await this.db.query<{
      id: number;
      table_code: string;
      display_name: string;
      seats: number;
      status: string;
      updated_at: string;
    }>(
      `select id, table_code, display_name, seats, status, updated_at
       from restaurant_tables
       where restaurant_id = $1
       order by table_code asc`,
      [restaurantId]
    );

    return result.rows.map((row) => ({
      id: row.id,
      tableCode: row.table_code,
      displayName: row.display_name,
      seats: row.seats,
      status: row.status,
      updatedAt: row.updated_at
    }));
  }

  async createTable(
    restaurantId: number,
    body: { tableCode: string; displayName: string; seats: number }
  ) {
    const result = await this.db.query<{
      id: number;
      table_code: string;
      display_name: string;
      seats: number;
      status: string;
    }>(
      `insert into restaurant_tables (restaurant_id, table_code, display_name, seats, status)
       values ($1, $2, $3, $4, 'available')
       returning id, table_code, display_name, seats, status`,
      [restaurantId, body.tableCode, body.displayName, body.seats]
    );

    return result.rows[0];
  }

  async updateTable(
    restaurantId: number,
    tableId: number,
    body: { status?: string; displayName?: string; seats?: number }
  ) {
    await this.db.query(
      `update restaurant_tables
       set status = coalesce($3, status),
           display_name = coalesce($4, display_name),
           seats = coalesce($5, seats),
           updated_at = now()
       where restaurant_id = $1
         and id = $2`,
      [restaurantId, tableId, body.status ?? null, body.displayName ?? null, body.seats ?? null]
    );

    return { ok: true };
  }

  async getAdminMenu(restaurantId: number) {
    const categories = await this.db.query<{
      id: number;
      name: string;
      sort_order: number;
    }>(
      `select id, name, sort_order
       from menu_categories
       where restaurant_id = $1
       order by sort_order asc`,
      [restaurantId]
    );

    const items = await this.db.query<{
      id: number;
      category_id: number;
      name: string;
      description: string | null;
      price: number;
      is_available: boolean;
    }>(
      `select id, category_id, name, description, price, is_available
       from menu_items
       where restaurant_id = $1
       order by id desc`,
      [restaurantId]
    );

    return {
      categories: categories.rows.map((row) => ({
        id: row.id,
        name: row.name,
        sortOrder: row.sort_order
      })),
      items: items.rows.map((row) => ({
        id: row.id,
        categoryId: row.category_id,
        name: row.name,
        description: row.description,
        price: Number(row.price),
        isAvailable: row.is_available
      }))
    };
  }

  async createMenuItem(
    restaurantId: number,
    body: {
      categoryId: number;
      name: string;
      description?: string;
      price: number;
      isAvailable: boolean;
    }
  ) {
    const result = await this.db.query(
      `insert into menu_items (
         restaurant_id,
         category_id,
         name,
         description,
         price,
         is_available
       )
       values ($1, $2, $3, $4, $5, $6)
       returning id`,
      [
        restaurantId,
        body.categoryId,
        body.name,
        body.description ?? null,
        body.price,
        body.isAvailable
      ]
    );

    return { id: result.rows[0]?.id };
  }

  async deleteMenuItem(restaurantId: number, itemId: number) {
    await this.db.query(
      `delete from menu_items
       where restaurant_id = $1
         and id = $2`,
      [restaurantId, itemId]
    );

    return { ok: true };
  }

  async updateMenuItem(
    restaurantId: number,
    itemId: number,
    body: {
      categoryId?: number;
      name?: string;
      description?: string;
      price?: number;
      isAvailable?: boolean;
    }
  ) {
    await this.db.query(
      `update menu_items
       set category_id = coalesce($3, category_id),
           name = coalesce($4, name),
           description = coalesce($5, description),
           price = coalesce($6, price),
           is_available = coalesce($7, is_available),
           updated_at = now()
       where restaurant_id = $1
         and id = $2`,
      [
        restaurantId,
        itemId,
        body.categoryId ?? null,
        body.name ?? null,
        body.description ?? null,
        body.price ?? null,
        body.isAvailable ?? null
      ]
    );

    return { ok: true };
  }

  async getOrdersBoard(restaurantId: number) {
    type BoardItem = {
      id: number;
      itemName: string;
      quantity: number;
      unitPrice: number;
      status: string;
      note: string | null;
    };

    const orders = await this.db.query<{
      order_id: number;
      table_id: number;
      table_code: string;
      display_name: string;
      order_status: string;
      total: number;
      customer_note: string | null;
      created_at: string;
    }>(
      `select o.id as order_id,
              rt.id as table_id,
              rt.table_code,
              rt.display_name,
              o.status as order_status,
              o.total,
              o.customer_note,
              o.created_at
       from orders o
       join restaurant_tables rt on rt.id = o.table_id
       where o.restaurant_id = $1
         and o.status <> 'paid'
       order by
         case
           when exists (
             select 1
             from order_items oi2
             where oi2.order_id = o.id
               and oi2.status <> 'served'
           ) then 0
           else 1
         end asc,
         o.created_at desc`,
      [restaurantId]
    );

    const items = await this.db.query<{
      id: number;
      order_id: number;
      item_name: string;
      quantity: number;
      unit_price: number;
      status: string;
      note: string | null;
    }>(
      `select oi.id, oi.order_id, oi.item_name, oi.quantity, oi.unit_price, oi.status, oi.note
       from order_items oi
       join orders o on o.id = oi.order_id
       where o.restaurant_id = $1
       order by oi.id asc`,
      [restaurantId]
    );

    const itemMap = new Map<number, BoardItem[]>();

    for (const item of items.rows) {
      const current = itemMap.get(item.order_id) ?? [];
      current.push({
        id: item.id,
        itemName: item.item_name,
        quantity: item.quantity,
        unitPrice: Number(item.unit_price),
        status: item.status === "preparing" ? "pending" : item.status,
        note: item.note
      });
      itemMap.set(item.order_id, current);
    }

    return orders.rows.map((order) => ({
      orderId: order.order_id,
      tableId: order.table_id,
      tableCode: order.table_code,
      displayName: order.display_name,
      orderStatus: itemMap.get(order.order_id)?.every((item) => item.status === "served")
        ? "served"
        : "pending",
      total: Number(order.total),
      customerNote: order.customer_note,
      createdAt: order.created_at,
      items: (itemMap.get(order.order_id) ?? []).sort((left, right) => {
        if (left.status !== right.status) {
          return left.status === "pending" ? -1 : 1;
        }

        return left.id - right.id;
      })
    }));
  }

  async updateOrderItemStatus(
    restaurantId: number,
    orderId: number,
    itemId: number,
    status: string
  ) {
    if (status !== "served") {
      throw new BadRequestException("Only served status is allowed");
    }

    const currentItem = await this.db.query<{ status: string }>(
      `select oi.status
       from order_items oi
       join orders o on o.id = oi.order_id
       where oi.id = $1
         and oi.order_id = $2
         and o.restaurant_id = $3
       limit 1`,
      [itemId, orderId, restaurantId]
    );

    if (!currentItem.rows[0]) {
      throw new NotFoundException("Order item not found");
    }

    if (currentItem.rows[0].status === "served") {
      return { ok: true, alreadyServed: true };
    }

    await this.db.query(
      `update order_items
       set status = 'served'
       where id = $3
         and order_id = $2
         and exists (
           select 1
           from orders
            where id = $2
             and restaurant_id = $1
         )`,
      [restaurantId, orderId, itemId]
    );

    const statusResult = await this.db.query<{ pending_count: string }>(
      `select count(*) filter (where oi.status <> 'served')::text as pending_count
       from order_items oi
       join orders o on o.id = oi.order_id
       where o.id = $1
         and o.restaurant_id = $2`,
      [orderId, restaurantId]
    );

    const pendingCount = Number(statusResult.rows[0]?.pending_count ?? 0);
    await this.db.query(
      `update orders
       set status = $3,
           updated_at = now()
       where id = $1
         and restaurant_id = $2`,
      [orderId, restaurantId, pendingCount === 0 ? "served" : "pending"]
    );

    return { ok: true };
  }

  async getDevices(restaurantId: number) {
    const result = await this.db.query<{
      id: number;
      device_code: string;
      device_name: string;
      device_type: string;
      status: string;
      battery_percent: number;
      table_code: string | null;
      last_seen_at: string | null;
    }>(
      `select d.id,
              d.device_code,
              d.device_name,
              d.device_type,
              d.status,
              d.battery_percent,
              rt.table_code,
              d.last_seen_at
       from devices d
       left join restaurant_tables rt on rt.id = d.table_id
       where d.restaurant_id = $1
       order by d.device_name asc`,
      [restaurantId]
    );

    return result.rows.map((row) => ({
      id: row.id,
      deviceCode: row.device_code,
      deviceName: row.device_name,
      deviceType: row.device_type,
      status: row.status,
      batteryPercent: Number(row.battery_percent),
      tableCode: row.table_code,
      lastSeenAt: row.last_seen_at
    }));
  }

  async createDevice(
    restaurantId: number,
    body: {
      deviceCode: string;
      deviceName: string;
      deviceType: string;
      tableId?: number | null;
      batteryPercent?: number;
    }
  ) {
    await this.db.query(
      `insert into devices (
         restaurant_id,
         device_code,
         device_name,
         device_type,
         table_id,
         status,
         last_seen_at,
         battery_percent
       )
       values ($1, $2, $3, $4, $5, 'offline', null, $6)
       returning id`,
      [
        restaurantId,
        body.deviceCode,
        body.deviceName,
        body.deviceType,
        body.tableId ?? null,
        body.batteryPercent ?? 100
      ]
    );

    return { ok: true };
  }

  async updateDevice(
    restaurantId: number,
    deviceId: number,
    body: {
      deviceName?: string;
      deviceType?: string;
      status?: string;
      tableId?: number | null;
      batteryPercent?: number;
    }
  ) {
    await this.db.query(
      `update devices
       set device_name = coalesce($3, device_name),
           device_type = coalesce($4, device_type),
           status = coalesce($5, status),
           table_id = coalesce($6, table_id),
           battery_percent = coalesce($7, battery_percent),
           last_seen_at = case when $5 = 'online' then now() else last_seen_at end,
           updated_at = now()
       where restaurant_id = $1
         and id = $2`,
      [
        restaurantId,
        deviceId,
        body.deviceName ?? null,
        body.deviceType ?? null,
        body.status ?? null,
        body.tableId ?? null,
        body.batteryPercent ?? null
      ]
    );

    return { ok: true };
  }

  async deleteDevice(restaurantId: number, deviceId: number) {
    await this.db.query(
      `delete from devices
       where restaurant_id = $1
         and id = $2`,
      [restaurantId, deviceId]
    );

    return { ok: true };
  }

  async getRestaurantSettings(restaurantId: number) {
    const result = await this.db.query<{
      id: number;
      name: string;
      slug: string;
      address: string | null;
      phone: string | null;
      qr_bank_name: string | null;
      qr_bank_account_name: string | null;
      qr_bank_account_number: string | null;
      qr_payment_prefix: string | null;
    }>(
      `select r.id,
              r.name,
              r.slug,
              r.address,
              r.phone,
              rp.qr_bank_name,
              rp.qr_bank_account_name,
              rp.qr_bank_account_number,
              rp.qr_payment_prefix
       from restaurants r
       join restaurant_profiles rp on rp.restaurant_id = r.id
       where r.id = $1`,
      [restaurantId]
    );

    const row = result.rows[0];
    if (!row) {
      throw new NotFoundException("Restaurant settings not found");
    }

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      address: row.address,
      phone: row.phone,
      qrBankName: row.qr_bank_name,
      qrBankAccountName: row.qr_bank_account_name,
      qrBankAccountNumber: row.qr_bank_account_number,
      qrPaymentPrefix: row.qr_payment_prefix,
      publicMenuUrl: `${appEnv.publicAppUrl}/${row.slug}/A1`
    };
  }

  async updateRestaurantSettings(
    restaurantId: number,
    body: {
      name?: string;
      address?: string;
      phone?: string;
      qrBankName?: string;
      qrBankAccountName?: string;
      qrBankAccountNumber?: string;
      qrPaymentPrefix?: string;
    }
  ) {
    await this.db.query(
      `update restaurants
       set name = coalesce($2, name),
           address = coalesce($3, address),
           phone = coalesce($4, phone),
           updated_at = now()
       where id = $1`,
      [restaurantId, body.name ?? null, body.address ?? null, body.phone ?? null]
    );

    await this.db.query(
      `update restaurant_profiles
       set qr_bank_name = coalesce($2, qr_bank_name),
           qr_bank_account_name = coalesce($3, qr_bank_account_name),
           qr_bank_account_number = coalesce($4, qr_bank_account_number),
           qr_payment_prefix = coalesce($5, qr_payment_prefix),
           updated_at = now()
       where restaurant_id = $1`,
      [
        restaurantId,
        body.qrBankName ?? null,
        body.qrBankAccountName ?? null,
        body.qrBankAccountNumber ?? null,
        body.qrPaymentPrefix ?? null
      ]
    );

    return this.getRestaurantSettings(restaurantId);
  }

  private async getRestaurantBySlug(slug: string) {
    const result = await this.db.query<{
      id: number;
      name: string;
      slug: string;
      address: string | null;
      phone: string | null;
      qr_bank_name: string | null;
      qr_bank_account_name: string | null;
      qr_bank_account_number: string | null;
      qr_payment_prefix: string | null;
    }>(
      `select r.id,
              r.name,
              r.slug,
              r.address,
              r.phone,
              rp.qr_bank_name,
              rp.qr_bank_account_name,
              rp.qr_bank_account_number,
              rp.qr_payment_prefix
       from restaurants r
       join restaurant_profiles rp on rp.restaurant_id = r.id
       where r.slug = $1
       limit 1`,
      [slug]
    );

    const restaurant = result.rows[0];

    if (!restaurant) {
      throw new NotFoundException("Restaurant not found");
    }

    return {
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      address: restaurant.address,
      phone: restaurant.phone,
      qrBankName: restaurant.qr_bank_name,
      qrBankAccountName: restaurant.qr_bank_account_name,
      qrBankAccountNumber: restaurant.qr_bank_account_number,
      qrPaymentPrefix: restaurant.qr_payment_prefix
    };
  }

  private async getTableBySlugAndCode(slug: string, tableCode: string) {
    const result = await this.db.query<{
      restaurant_id: number;
      restaurant_name: string;
      restaurant_slug: string;
      address: string | null;
      phone: string | null;
      table_id: number;
      table_code: string;
      display_name: string;
      status: string;
      qr_bank_name: string | null;
      qr_bank_account_name: string | null;
      qr_bank_account_number: string | null;
      qr_payment_prefix: string | null;
    }>(
      `select r.id as restaurant_id,
              r.name as restaurant_name,
              r.slug as restaurant_slug,
              r.address,
              r.phone,
              rt.id as table_id,
              rt.table_code,
              rt.display_name,
              rt.status,
              rp.qr_bank_name,
              rp.qr_bank_account_name,
              rp.qr_bank_account_number,
              rp.qr_payment_prefix
       from restaurants r
       join restaurant_profiles rp on rp.restaurant_id = r.id
       join restaurant_tables rt on rt.restaurant_id = r.id
       where r.slug = $1
         and rt.table_code = $2
       limit 1`,
      [slug, tableCode]
    );

    const table = result.rows[0];

    if (!table) {
      throw new NotFoundException("Table not found");
    }

    return {
      restaurantId: table.restaurant_id,
      restaurantName: table.restaurant_name,
      restaurantSlug: table.restaurant_slug,
      address: table.address,
      phone: table.phone,
      tableId: table.table_id,
      tableCode: table.table_code,
      displayName: table.display_name,
      status: table.status,
      qrBankName: table.qr_bank_name,
      qrBankAccountName: table.qr_bank_account_name,
      qrBankAccountNumber: table.qr_bank_account_number,
      qrPaymentPrefix: table.qr_payment_prefix
    };
  }
}
