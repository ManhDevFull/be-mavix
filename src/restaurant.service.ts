import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "./database.service";
import { appEnv } from "./env";
import { SocketGateway } from "./socket.gateway";

const PLAN_LEVELS: Record<string, number> = {
  'free': 0,
  'plus': 1,
  'pro': 2,
  'premium': 3,
  'edition': 4
};

const PLAN_PRICES: Record<string, number> = {
  'free': 0,
  'plus': 499000,
  'pro': 999000,
  'premium': 1999000
};

@Injectable()
export class RestaurantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly gateway: SocketGateway
  ) { }

  async calculateUpgrade(restaurantId: number, targetPlan: string, durationMonths: number) {
    const settings = await this.getRestaurantSettings(restaurantId);
    const currentPlan = settings.plan.toLowerCase();
    const targetPlanLower = targetPlan.toLowerCase();

    const currentPrice = PLAN_PRICES[currentPlan] || 0;
    const targetPrice = PLAN_PRICES[targetPlanLower] || 0;

    const expiry = settings.planExpiresAt ? new Date(settings.planExpiresAt) : null;
    const now = new Date();

    let remainingValue = 0;
    let remainingMonths = 0;

    if (expiry && expiry > now && currentPrice > 0) {
      const remainingTime = expiry.getTime() - now.getTime();
      remainingMonths = remainingTime / (1000 * 60 * 60 * 24 * 30.44);
      remainingValue = Math.round(remainingMonths * currentPrice);
    }

    const isUpgrade = (PLAN_LEVELS[targetPlanLower] ?? 0) > (PLAN_LEVELS[currentPlan] ?? 0);

    let totalCost = targetPrice * durationMonths;
    if (durationMonths === 6) totalCost *= 0.9;

    let amountToPay = totalCost;
    let startsAt = now;
    let expiresAt = new Date();
    expiresAt.setMonth(now.getMonth() + durationMonths);
    if (durationMonths === 12) expiresAt.setMonth(expiresAt.getMonth() + 2);

    if (isUpgrade) {
      amountToPay = Math.max(0, totalCost - remainingValue);
    } else {
      if (expiry && expiry > now) {
        startsAt = expiry;
        expiresAt = new Date(expiry);
        expiresAt.setMonth(expiresAt.getMonth() + durationMonths);
        if (durationMonths === 12) expiresAt.setMonth(expiresAt.getMonth() + 2);
        amountToPay = totalCost;
      }
    }

    return {
      currentPlan,
      targetPlan: targetPlanLower,
      remainingMonths: parseFloat(remainingMonths.toFixed(1)),
      remainingValue,
      totalNewCost: totalCost,
      amountToPay: Math.round(amountToPay),
      isUpgrade,
      startsAt: startsAt.toISOString().split('T')[0],
      expiresAt: expiresAt.toISOString().split('T')[0]
    };
  }

  async upgradePlan(restaurantId: number, body: { planName: string; durationMonths: number }) {
    const calc = await this.calculateUpgrade(restaurantId, body.planName, body.durationMonths);
    const transactionId = `SUB-${Math.floor(Math.random() * 90000) + 10000}`;

    await this.db.query(
      `update restaurants set plan = $2, plan_expires_at = $3 where id = $1`,
      [restaurantId, calc.targetPlan, calc.expiresAt]
    );

    await this.db.query(
      `insert into subscription_history (id, restaurant_id, plan_name, start_date, end_date, price, status, type)
       values ($1, $2, $3, $4, $5, $6, 'completed', $7)`,
      [
        transactionId,
        restaurantId,
        body.planName,
        calc.startsAt,
        calc.expiresAt,
        `${calc.amountToPay.toLocaleString("vi-VN")}đ`,
        calc.isUpgrade ? 'upgrade' : 'renew'
      ]
    );

    return { ok: true, plan: calc.targetPlan, expiresAt: calc.expiresAt };
  }

  async getSubscriptionHistory(restaurantId: number) {
    const result = await this.db.query<{
      id: string;
      plan_name: string;
      start_date: string;
      end_date: string;
      price: string;
      status: string;
      type: string;
    }>(
      `select id, plan_name, start_date, end_date, price, status, type
       from subscription_history
       where restaurant_id = $1
       order by created_at desc`,
      [restaurantId]
    );

    return result.rows.map(row => ({
      id: row.id,
      planName: row.plan_name,
      startDate: row.start_date,
      endDate: row.end_date,
      price: row.price,
      status: row.status,
      type: row.type
    }));
  }

  async getRestaurantSettings(restaurantId: number) {
    const result = await this.db.query<{
      id: number;
      name: string;
      slug: string;
      address: string | null;
      phone: string | null;
      plan: string | null;
      plan_expires_at: string | null;
      qr_bank_name: string | null;
      qr_bank_account_name: string | null;
      qr_bank_account_number: string | null;
      qr_payment_prefix: string | null;
      payment_mode: string;
    }>(
      `select r.id, r.name, r.slug, r.address, r.phone, r.plan, r.plan_expires_at, r.payment_mode,
              rp.qr_bank_name, rp.qr_bank_account_name, rp.qr_bank_account_number, rp.qr_payment_prefix
       from restaurants r
       join restaurant_profiles rp on rp.restaurant_id = r.id
       where r.id = $1`,
      [restaurantId]
    );

    const row = result.rows[0];
    if (!row) throw new NotFoundException("Restaurant not found");

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      address: row.address,
      phone: row.phone,
      plan: row.plan || "free",
      planExpiresAt: row.plan_expires_at,
      qrBankName: row.qr_bank_name,
      qrBankAccountName: row.qr_bank_account_name,
      qrBankAccountNumber: row.qr_bank_account_number,
      qrPaymentPrefix: row.qr_payment_prefix,
      paymentMode: row.payment_mode || 'postpaid'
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
      paymentMode?: string;
    }
  ) {
    if (body.name || body.address || body.phone || body.paymentMode) {
      await this.db.query(
        `update restaurants set 
          name = coalesce($2, name), 
          address = coalesce($3, address), 
          phone = coalesce($4, phone), 
          payment_mode = coalesce($5, payment_mode), 
          updated_at = now() 
        where id = $1`,
        [restaurantId, body.name ?? null, body.address ?? null, body.phone ?? null, body.paymentMode ?? null]
      );
    }

    if (body.qrBankName || body.qrBankAccountName || body.qrBankAccountNumber || body.qrPaymentPrefix) {
      await this.db.query(
        `update restaurant_profiles set 
          qr_bank_name = coalesce($2, qr_bank_name), 
          qr_bank_account_name = coalesce($3, qr_bank_account_name), 
          qr_bank_account_number = coalesce($4, qr_bank_account_number), 
          qr_payment_prefix = coalesce($5, qr_payment_prefix), 
          updated_at = now() 
        where restaurant_id = $1`,
        [restaurantId, body.qrBankName ?? null, body.qrBankAccountName ?? null, body.qrBankAccountNumber ?? null, body.qrPaymentPrefix ?? null]
      );
    }
    return this.getRestaurantSettings(restaurantId);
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

  async getRestaurantPublicInfo(slug: string) {
    const profile = await this.getRestaurantBySlug(slug);
    const tables = await this.db.query<{ table_code: string; display_name: string; status: string }>(
      `select table_code, display_name, status from restaurant_tables where restaurant_id = $1 order by table_code asc`,
      [profile.id]
    );
    return { restaurant: profile, tables: tables.rows };
  }

  async getPublicMenu(slug: string, tableCode: string) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);
    const itemsResult = await this.db.query<{
      id: number; name: string;
      description: string | null; price: number; image_url: string | null; is_available: boolean;
    }>(
      `select mi.id, mi.name, mi.description, mi.price, mi.image_url, mi.is_available
       from menu_items mi
       where mi.restaurant_id = $1 order by mi.name asc`,
      [table.restaurantId]
    );
    return {
      restaurant: {
        slug: table.restaurantSlug, name: table.restaurantName, address: table.address, phone: table.phone,
        plan: table.plan, qrBankName: table.qrBankName, qrBankAccountName: table.qrBankAccountName,
        qrBankAccountNumber: table.qrBankAccountNumber, qrPaymentPrefix: table.qrPaymentPrefix,
        paymentMode: table.paymentMode
      },
      table: { code: table.tableCode, displayName: table.displayName, status: table.status },
      items: itemsResult.rows.map(item => ({
        id: item.id, name: item.name,
        description: item.description, price: Number(item.price), imageUrl: item.image_url, isAvailable: item.is_available
      }))
    };
  }

  async createPublicOrder(slug: string, tableCode: string, body: { status?: 'pending' | 'paid'; customerNote?: string; items: { menuItemId: number; quantity: number; note?: string }[] }) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);

    // Fetch real prices from DB to prevent tampering
    const itemIds = body.items.map(i => i.menuItemId);
    const dbItems = await this.db.query<{ id: number; price: number; name: string }>(
      `select id, price, name from menu_items where id = any($1) and restaurant_id = $2`,
      [itemIds, table.restaurantId]
    );

    const priceMap = new Map(dbItems.rows.map(i => [i.id, { price: Number(i.price), name: i.name }]));

    let orderId: number;
    let subtotal = 0;
    const finalItems = [];

    for (const item of body.items) {
      const dbItem = priceMap.get(item.menuItemId);
      if (!dbItem) throw new BadRequestException(`Món ăn không tồn tại hoặc đã bị xóa`);

      subtotal += dbItem.price * item.quantity;
      finalItems.push({
        ...item,
        price: dbItem.price,
        name: dbItem.name
      });
    }

    const requestedStatus = body.status || 'pending';

    // Always reuse the most recent order for this table while it's occupied.
    // This ensures all rounds of ordering within one dining session share a single order,
    // fixing the bug where admin saw 3x items (one order per round).
    const existingRes = await this.db.query<{ id: number }>(
      `select o.id from orders o
       join restaurant_tables rt on rt.id = o.table_id
       where o.table_id = $1 and rt.status = 'occupied'
       order by o.created_at desc limit 1`,
      [table.tableId]
    );
    const existingOrder = existingRes.rows[0];

    if (existingOrder) {
      orderId = existingOrder.id;
      // Append to existing session; update total and clear bill_requested since new items are coming
      await this.db.query(
        `update orders set total = total + $1, subtotal = subtotal + $1, bill_requested = false, updated_at = now() where id = $2`,
        [subtotal, orderId]
      );
    } else {
      const orderResult = await this.db.query<{ id: number }>(
        `insert into orders (restaurant_id, table_id, status, customer_note, subtotal, total, payment_mode_at_order) 
         values ($1, $2, $3, $4, $5, $6, $7) returning id`,
        [table.restaurantId, table.tableId, requestedStatus, body.customerNote ?? null, subtotal, subtotal, table.paymentMode]
      );
      orderId = orderResult.rows[0].id;
    }

    // LOG TRANSACTION if paid (Prepaid mode)
    if (requestedStatus === 'paid') {
      const txRef = `${table.qrPaymentPrefix ?? table.restaurantSlug}_T${table.tableCode}_O${orderId}_${Date.now().toString().slice(-4)}`;
      await this.db.query(
        `insert into order_transactions (order_id, amount, transaction_ref, payment_method) values ($1, $2, $3, 'qr_transfer')`,
        [orderId, subtotal, txRef]
      );
    }

    for (const item of finalItems) {
      await this.db.query(
        `insert into order_items (order_id, menu_item_id, item_name, quantity, unit_price, status, note) values ($1, $2, $3, $4, $5, 'pending', $6)`,
        [orderId, item.menuItemId, item.name, item.quantity, item.price, item.note ?? null]
      );
    }

    await this.db.query(`update restaurant_tables set status = 'occupied' where id = $1`, [table.tableId]);

    this.gateway.emitToRestaurant(table.restaurantId, "new_order", {
      orderId: orderId,
      tableCode: table.tableCode,
      displayName: table.displayName,
      total: subtotal,
      isMerged: !!existingOrder
    });

    return {
      id: orderId,
      total: subtotal,
      payment: {
        bankName: table.qrBankName,
        accountName: table.qrBankAccountName,
        accountNumber: table.qrBankAccountNumber,
        transferContent: `${table.qrPaymentPrefix ?? table.restaurantSlug} ${table.tableCode} ${orderId}`
      }
    };
  }

  async getAdminOverview(restaurantId: number) {
    const stats = await this.db.query<{ active_tables: number; total_tables: number; today_revenue: number; pending_orders: number }>(
      `select 
        (select count(*) from restaurant_tables where restaurant_id = $1 and status <> 'available') as active_tables,
        (select count(*) from restaurant_tables where restaurant_id = $1) as total_tables,
        (select coalesce(sum(total), 0) from orders where restaurant_id = $1 and status = 'paid' and (created_at at time zone 'Asia/Ho_Chi_Minh') >= date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh')) as today_revenue,
        (select count(*) from orders where restaurant_id = $1 and status = 'pending') as pending_orders`,
      [restaurantId]
    );

    const revenueByHour = await this.db.query<{ hour: number; total: number }>(
      `select extract(hour from (h at time zone 'Asia/Ho_Chi_Minh')) as hour, coalesce(sum(o.total), 0) as total
       from generate_series(
         date_trunc('hour', now() at time zone 'Asia/Ho_Chi_Minh') - interval '11 hours',
         date_trunc('hour', now() at time zone 'Asia/Ho_Chi_Minh'),
         interval '1 hour'
       ) h
       left join orders o on date_trunc('hour', o.created_at at time zone 'Asia/Ho_Chi_Minh') = h 
           and o.restaurant_id = $1 
           and o.status = 'paid'
       group by h
       order by h asc`,
      [restaurantId]
    );

    const row = stats.rows[0];
    return {
      stats: {
        activeTables: Number(row.active_tables),
        totalTables: Number(row.total_tables),
        todayRevenue: Number(row.today_revenue),
        pendingOrders: Number(row.pending_orders)
      },
      hourlyRevenue: revenueByHour.rows.map(r => ({ hour: Number(r.hour), total: Number(r.total) })),
      orders: await this.getOrdersBoard(restaurantId),
      tables: await this.getTables(restaurantId)
    };
  }

  async getTables(restaurantId: number) {
    const result = await this.db.query(`select id, table_code, display_name, seats, status from restaurant_tables where restaurant_id = $1 order by table_code asc`, [restaurantId]);
    return result.rows.map(r => ({ id: r.id, tableCode: r.table_code, displayName: r.display_name, seats: r.seats, status: r.status }));
  }

  async createTable(restaurantId: number, userId: string | null, body: any) {
    if (!body.tableCode) throw new BadRequestException("Mã bàn không được để trống");

    const existing = await this.db.query(
      `select id from restaurant_tables where restaurant_id = $1 and table_code = $2`,
      [restaurantId, body.tableCode]
    );
    if (existing.rows.length > 0) throw new BadRequestException(`Mã bàn ${body.tableCode} đã tồn tại`);

    const result = await this.db.query(`insert into restaurant_tables (restaurant_id, table_code, display_name, seats, status) values ($1,$2,$3,$4,'available') returning id, table_code, display_name, seats, status`, [restaurantId, body.tableCode, body.displayName, body.seats]);

    if (userId) {
      await this.logActivity(restaurantId, userId, "create_table", `Thêm bàn mới: ${body.tableCode} (${body.displayName})`, { tableId: result.rows[0].id });
    }

    return result.rows[0];
  }

  async updateTable(restaurantId: number, tableId: number, body: any) {
    await this.db.query(`update restaurant_tables set status = coalesce($3, status), display_name = coalesce($4, display_name), seats = coalesce($5, seats) where restaurant_id = $1 and id = $2`, [restaurantId, tableId, body.status ?? null, body.displayName ?? null, body.seats ?? null]);
    return { ok: true };
  }

  async getAdminMenu(restaurantId: number) {
    const items = await this.db.query(`select * from menu_items where restaurant_id = $1 order by id desc`, [restaurantId]);
    return {
      items: items.rows.map(i => ({
        id: i.id,
        name: i.name,
        description: i.description,
        price: Number(i.price),
        isAvailable: !!i.is_available
      }))
    };
  }

  async createMenuItem(restaurantId: number, body: any) {
    const res = await this.db.query(`insert into menu_items (restaurant_id, name, description, price, is_available) values ($1,$2,$3,$4,$5) returning id`, [restaurantId, body.name, body.description, body.price, body.isAvailable]);
    return { id: res.rows[0].id };
  }

  async updateMenuItem(restaurantId: number, itemId: number, body: any) {
    await this.db.query(`update menu_items set name = coalesce($3, name), description = coalesce($4, description), price = coalesce($5, price), is_available = coalesce($6, is_available) where restaurant_id = $1 and id = $2`, [restaurantId, itemId, body.name, body.description, body.price, body.isAvailable]);
    return { ok: true };
  }

  async deleteMenuItem(restaurantId: number, itemId: number) {
    await this.db.query(`delete from menu_items where restaurant_id = $1 and id = $2`, [restaurantId, itemId]);
    return { ok: true };
  }

  async getOrdersBoard(restaurantId: number) {
    // Show order on board if:
    // 1. Has at least 1 item not yet served (kitchen still working)
    // 2. OR bill_requested = true (guest called for bill, pull back to board to print)
    const orders = await this.db.query(`
      select o.*, rt.table_code, rt.display_name, r.payment_mode
      from orders o 
      join restaurant_tables rt on rt.id = o.table_id
      join restaurants r on r.id = o.restaurant_id
      where o.restaurant_id = $1 
        and (
          exists (select 1 from order_items where order_id = o.id and status <> 'served')
          OR o.bill_requested = true
        )
      order by o.bill_requested desc, o.created_at desc`,
      [restaurantId]
    );

    const allItems = await this.db.query(`
      select oi.* 
      from order_items oi 
      where oi.order_id = any($1)`,
      [orders.rows.length > 0 ? orders.rows.map(o => o.id) : [-1]]
    );

    const itemMap = new Map();
    allItems.rows.forEach(i => {
      const curr = itemMap.get(i.order_id) || [];
      curr.push(i);
      itemMap.set(i.order_id, curr);
    });

    return orders.rows.map(o => ({
      orderId: o.id,
      tableCode: o.table_code,
      displayName: o.display_name,
      customerNote: o.customer_note,
      total: Number(o.total),
      orderStatus: o.status,
      paymentStatus: o.status,
      paymentMode: o.payment_mode || 'postpaid',
      billRequested: !!o.bill_requested,
      items: (itemMap.get(o.id) || []).map((i: any) => ({ ...i, unitPrice: Number(i.unit_price) }))
    }));
  }

  async updateOrderItemStatus(restaurantId: number, orderId: number, itemId: number, status: string) {
    if (status !== "served") {
      throw new BadRequestException("Chỉ cho phép chuyển trạng thái sang đã phục vụ");
    }

    const result = await this.db.query(
      `update order_items oi
       set status = $1
       from orders o
       where oi.id = $2
         and oi.order_id = $3
         and o.id = oi.order_id
         and o.restaurant_id = $4
       returning oi.id`,
      [status, itemId, orderId, restaurantId]
    );

    if (result.rowCount === 0) {
      throw new NotFoundException("Không tìm thấy món ăn trong đơn hàng này");
    }

    this.gateway.emitToRestaurant(restaurantId, "order_updated", {
      orderId,
      itemId,
      status
    });

    return { ok: true };
  }

  async payOrder(restaurantId: number, orderId: number) {
    const order = await this.db.query<{ table_id: number }>(
      `select table_id from orders where id = $1 and restaurant_id = $2`,
      [orderId, restaurantId]
    );
    if (order.rows.length === 0) throw new NotFoundException("Không tìm thấy đơn hàng");

    const tableId = order.rows[0].table_id;

    await this.db.query(
      `update orders set status = 'paid', updated_at = now() where id = $1 and restaurant_id = $2`,
      [orderId, restaurantId]
    );

    // Check if there are any other unpaid orders for this table
    const otherOrders = await this.db.query(
      `select id from orders where table_id = $1 and status <> 'paid'`,
      [tableId]
    );

    if (otherOrders.rows.length === 0) {
      await this.db.query(
        `update restaurant_tables set status = 'available' where id = $1`,
        [tableId]
      );
    }

    this.gateway.emitToRestaurant(restaurantId, "order_updated", { orderId, status: "paid" });
    return { ok: true };
  }

  async clearBillRequest(restaurantId: number, orderId: number) {
    await this.db.query(
      `update orders set bill_requested = false where id = $1 and restaurant_id = $2`,
      [orderId, restaurantId]
    );
    this.gateway.emitToRestaurant(restaurantId, "order_updated", { orderId });
    return { ok: true };
  }

  async markSessionAvailable(restaurantId: number, orderId: number) {
    const order = await this.db.query<{ table_id: number }>(
      `select table_id from orders where id = $1 and restaurant_id = $2`,
      [orderId, restaurantId]
    );
    if (order.rows[0]) {
      await this.db.query(`update restaurant_tables set status = 'available' where id = $1`, [order.rows[0].table_id]);
    }
    return { ok: true };
  }

  async getDevices(restaurantId: number) {
    const res = await this.db.query(`select d.*, rt.table_code from devices d left join restaurant_tables rt on rt.id = d.table_id where d.restaurant_id = $1`, [restaurantId]);
    return res.rows.map(d => ({ ...d, batteryPercent: Number(d.battery_percent) }));
  }

  async createDevice(restaurantId: number, body: any) {
    await this.db.query(`insert into devices (restaurant_id, device_code, device_name, device_type, table_id) values ($1,$2,$3,$4,$5)`, [restaurantId, body.deviceCode, body.deviceName, body.deviceType, body.tableId]);
    return { ok: true };
  }

  async updateDevice(restaurantId: number, deviceId: number, body: any) {
    await this.db.query(
      `update devices set device_name = $3 where id = $2 and restaurant_id = $1`,
      [restaurantId, deviceId, body.deviceName]
    );
    return { ok: true };
  }

  async deleteDevice(restaurantId: number, deviceId: number) {
    await this.db.query(
      `delete from devices where id = $2 and restaurant_id = $1`,
      [restaurantId, deviceId]
    );
    return { ok: true };
  }

  async getAdminReports(restaurantId: number) {
    const dailyRevenue = await this.db.query<{ date: string; total: number; count: number }>(
      `select date_trunc('day', created_at at time zone 'Asia/Ho_Chi_Minh')::date as date, sum(total) as total, count(*) as count
       from orders
       where restaurant_id = $1 and status = 'paid'
         and created_at > now() - interval '30 days'
       group by 1 order by 1 asc`,
      [restaurantId]
    );

    const topItems = await this.db.query<{ name: string; total_quantity: number }>(
      `select item_name as name, sum(quantity) as total_quantity
       from order_items oi
       join orders o on o.id = oi.order_id
       where o.restaurant_id = $1 and o.status = 'paid'
       group by 1 order by 2 desc limit 5`,
      [restaurantId]
    );

    return {
      dailyRevenue: dailyRevenue.rows.map(r => ({ ...r, total: Number(r.total), count: Number(r.count) })),
      topItems: topItems.rows.map(r => ({ ...r, totalQuantity: Number(r.total_quantity) }))
    };
  }

  async getOrderHistory(restaurantId: number) {
    const orders = await this.db.query<{ id: number; table_code: string; subtotal: number; created_at: string; updated_at: string }>(
      `select o.id, rt.table_code, o.subtotal, o.created_at, o.updated_at
       from orders o
       join restaurant_tables rt on rt.id = o.table_id
       where o.restaurant_id = $1 and o.status = 'paid'
       order by o.updated_at desc limit 100`,
      [restaurantId]
    );

    const orderIds = orders.rows.map(o => o.id);
    const items = orderIds.length > 0 ? await this.db.query(
      `select oi.* from order_items oi where oi.order_id = any($1)`,
      [orderIds]
    ) : { rows: [] };

    const itemMap = new Map();
    items.rows.forEach(i => {
      const curr = itemMap.get(i.order_id) || [];
      curr.push({
        name: i.item_name,
        quantity: i.quantity,
        price: Number(i.unit_price)
      });
      itemMap.set(i.order_id, curr);
    });

    return orders.rows.map(o => ({
      id: o.id,
      tableCode: o.table_code,
      checkInTime: o.created_at,
      paymentTime: o.updated_at,
      amount: Number(o.subtotal),
      transactionId: `TX${o.id}${new Date(o.updated_at).getTime().toString().slice(-6)}`,
      paymentMethod: "Chuyển khoản / QR",
      items: itemMap.get(o.id) || []
    }));
  }

  async getActivityLogs(restaurantId: number) {
    const result = await this.db.query<{ id: number; action: string; description: string; created_at: string; full_name: string }>(
      `select al.*, u.full_name
       from activity_logs al
       left join users u on u.id = al.user_id
       where al.restaurant_id = $1
       order by al.created_at desc limit 100`,
      [restaurantId]
    );
    return result.rows.map(r => ({
      id: r.id,
      action: r.action,
      description: r.description,
      createdAt: r.created_at,
      userName: r.full_name || "Hệ thống"
    }));
  }

  async logActivity(restaurantId: number, userId: string | null, action: string, description: string, metadata?: any) {
    await this.db.query(
      `insert into activity_logs (restaurant_id, user_id, action, description, metadata)
       values ($1, $2, $3, $4, $5)`,
      [restaurantId, userId, action, description, metadata ? JSON.stringify(metadata) : null]
    );
  }

  private async getRestaurantBySlug(slug: string) {
    const res = await this.db.query<{ id: number; name: string; slug: string; plan: string | null; payment_mode: string | null }>(
      `select id, name, slug, plan, payment_mode from restaurants where slug = $1`, [slug]
    );
    if (!res.rows[0]) throw new NotFoundException();
    const row = res.rows[0];
    return {
      ...row,
      paymentMode: row.payment_mode || 'postpaid'
    };
  }

  private async getTableBySlugAndCode(slug: string, tableCode: string) {
    const res = await this.db.query<any>(
      `select r.id as restaurant_id, r.name as restaurant_name, r.slug as restaurant_slug, r.address, r.phone, r.plan, r.plan_expires_at, r.payment_mode,
              rt.id as table_id, rt.table_code, rt.display_name, rt.status,
              rp.qr_bank_name, rp.qr_bank_account_name, rp.qr_bank_account_number, rp.qr_payment_prefix
       from restaurants r
       join restaurant_profiles rp on rp.restaurant_id = r.id
       join restaurant_tables rt on rt.restaurant_id = r.id
       where r.slug = $1 and rt.table_code = $2`, [slug, tableCode]
    );
    if (!res.rows[0]) throw new NotFoundException();
    const row = res.rows[0];
    const planExpiresAt = row.plan_expires_at ? new Date(row.plan_expires_at) : null;
    const isExpired = planExpiresAt && planExpiresAt < new Date();
    const plan = (row.plan || "free").toLowerCase();

    // If plan is expired, treat as "free" for restrictions, but we might want to block ordering entirely
    if (isExpired && plan !== "free") {
      // Option 1: Forced downgrade to free? 
      // Option 2: Block menu? Let's just pass the info and let the UI handle it or block here.
    }

    return {
      restaurantId: row.restaurant_id, restaurantName: row.restaurant_name, restaurantSlug: row.restaurant_slug,
      address: row.address, phone: row.phone, plan, isExpired, planExpiresAt,
      tableId: row.table_id, tableCode: row.table_code,
      displayName: row.display_name, status: row.status, qrBankName: row.qr_bank_name, qrBankAccountName: row.qr_bank_account_name,
      qrBankAccountNumber: row.qr_bank_account_number, qrPaymentPrefix: row.qr_payment_prefix,
      paymentMode: row.payment_mode || 'postpaid'
    };
  }

  async getStaff(restaurantId: number) {
    const res = await this.db.query(
      `select id, email, full_name as "fullName", role, created_at as "createdAt"
       from users
       where restaurant_id = $1
       order by created_at desc`,
      [restaurantId]
    );
    return res.rows;
  }

  async createStaff(restaurantId: number, body: any) {
    const { hash } = await import("bcryptjs");
    const { randomUUID } = await import("crypto");

    const id = randomUUID();
    const passwordHash = await hash(body.password, 10);

    await this.db.query(
      `insert into users (id, restaurant_id, email, password_hash, full_name, role)
       values ($1, $2, $3, $4, $5, $6)`,
      [id, restaurantId, body.email.toLowerCase().trim(), passwordHash, body.fullName, body.role || 'staff']
    );

    return { id };
  }

  async getPublicTableBill(slug: string, tableCode: string) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);

    // Get the most recent order for this session
    const orders = await this.db.query<{ id: number; status: string; total: number; created_at: string }>(
      `select id, status, total, created_at from orders where table_id = $1 order by created_at desc limit 1`,
      [table.tableId]
    );

    const orderIds = orders.rows.map(o => o.id);
    let items: any[] = [];
    if (orderIds.length > 0) {
      const itemsRes = await this.db.query(
        `select item_name, quantity, unit_price from order_items where order_id = any($1)`,
        [orderIds]
      );
      items = itemsRes.rows;
    }

    const subtotal = orders.rows.reduce((sum, o) => sum + Number(o.total), 0);

    return {
      restaurant: {
        name: table.restaurantName,
        qrBankName: table.qrBankName,
        qrBankAccountName: table.qrBankAccountName,
        qrBankAccountNumber: table.qrBankAccountNumber,
        qrPaymentPrefix: table.qrPaymentPrefix,
        slug: table.restaurantSlug,
        paymentMode: table.paymentMode
      },
      table: {
        code: table.tableCode,
        displayName: table.displayName
      },
      orders: orders.rows.map(o => ({
        id: o.id,
        status: o.status,
        total: Number(o.total),
        createdAt: o.created_at
      })),
      items: items.map(i => ({
        name: i.item_name,
        quantity: i.quantity,
        price: Number(i.unit_price)
      })),
      total: subtotal,
      transferContent: `${table.qrPaymentPrefix ?? table.restaurantSlug} ${table.tableCode} ALL`
    };
  }

  async requestBill(slug: string, tableCode: string) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);

    // Set bill_requested = true on the most recent order for this table.
    // This pulls the order back onto the admin board even if all items are served.
    await this.db.query(
      `update orders set bill_requested = true
       where table_id = $1
         and id = (select id from orders where table_id = $1 order by created_at desc limit 1)`,
      [table.tableId]
    );

    this.gateway.emitToRestaurant(table.restaurantId, "bill_requested", {
      tableCode: table.tableCode,
      displayName: table.displayName
    });
    return { ok: true };
  }

  async deleteStaff(restaurantId: number, staffId: string) {
    const restaurant = await this.db.query(`select owner_id from restaurants where id = $1`, [restaurantId]);
    if (restaurant.rows[0].owner_id === staffId) {
      throw new BadRequestException("Không thể xóa chủ sở hữu");
    }

    await this.db.query(`delete from users where id = $1 and restaurant_id = $2`, [staffId, restaurantId]);
    return { ok: true };
  }

  async resetTablePublic(slug: string, tableCode: string) {
    const table = await this.getTableBySlugAndCode(slug, tableCode);
    await this.db.query(`update restaurant_tables set status = 'available' where id = $1`, [table.tableId]);
    return { ok: true };
  }
}
