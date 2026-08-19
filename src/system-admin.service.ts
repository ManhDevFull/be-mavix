import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "./database.service";
import { SocketGateway } from "./socket.gateway";

@Injectable()
export class SystemAdminService {
    constructor(
        private readonly db: DatabaseService,
        private readonly gateway: SocketGateway
    ) { }

    // 1. Dashboard Stats
    async getDashboardStats() {
        const res = await this.db.query<any>(`
      SELECT 
        (SELECT count(*) FROM restaurants) as total_restaurants,
        (SELECT count(*) FROM restaurants WHERE plan = 'free') as trial_restaurants,
        (SELECT count(*) FROM restaurants WHERE plan <> 'free') as paid_restaurants,
        (SELECT count(*) FROM system_iot_inventory WHERE status = 'active') as active_devices,
        (SELECT count(*) FROM system_iot_inventory WHERE status = 'stock') as stock_devices,
        (SELECT count(*) FROM support_tickets WHERE status = 'open') as open_tickets,
        (SELECT coalesce(sum(amount), 0) FROM order_transactions WHERE created_at >= date_trunc('month', now())) as monthly_revenue
    `);
        const row = res.rows[0];
        return {
            totalRestaurants: Number(row.total_restaurants),
            trialRestaurants: Number(row.trial_restaurants),
            paidRestaurants: Number(row.paid_restaurants),
            activeDevices: Number(row.active_devices),
            stockDevices: Number(row.stock_devices),
            openTickets: Number(row.open_tickets),
            monthlyRevenue: Number(row.monthly_revenue)
        };
    }

    // 2. Customer Management
    async getCustomers() {
        const res = await this.db.query(`
      SELECT 
        r.id, r.name, r.slug, r.plan, r.created_at,
        u.full_name as owner_name, u.email as owner_email, u.phone as owner_phone
      FROM restaurants r
      JOIN users u ON u.id = r.owner_id
      ORDER BY r.created_at DESC
    `);
        return res.rows;
    }

    async getCustomerDetail(restaurantId: number) {
        const restaurant = await this.db.query(`SELECT * FROM restaurants WHERE id = $1`, [restaurantId]);
        if (!restaurant.rows[0]) throw new NotFoundException("Không tìm thấy quán");

        const devices = await this.db.query(`SELECT * FROM system_iot_inventory WHERE restaurant_id = $1`, [restaurantId]);
        const tickets = await this.db.query(`SELECT * FROM support_tickets WHERE restaurant_id = $1`, [restaurantId]);

        return {
            restaurant: restaurant.rows[0],
            devices: devices.rows,
            tickets: tickets.rows
        };
    }

    // 3. Service Plan Management
    async getPlans() {
        const res = await this.db.query(`SELECT * FROM system_plans ORDER BY price_monthly ASC`);
        return res.rows;
    }

    async createPlan(body: any) {
        await this.db.query(
            `INSERT INTO system_plans (name, price_monthly, max_tables, max_devices, max_staff, features) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
            [body.name, body.priceMonthly, body.maxTables, body.maxDevices, body.maxStaff, JSON.stringify(body.features || [])]
        );
        return { ok: true };
    }

    // 4. IoT Management
    async getInventory() {
        const res = await this.db.query(`
      SELECT inv.*, r.name as restaurant_name 
      FROM system_iot_inventory inv
      LEFT JOIN restaurants r ON r.id = inv.restaurant_id
      ORDER BY inv.created_at DESC
    `);
        return res.rows;
    }

    async addInventoryDevice(body: any) {
        await this.db.query(
            `INSERT INTO system_iot_inventory (device_code, device_type, batch_number) VALUES ($1, $2, $3)`,
            [body.deviceCode, body.deviceType, body.batchNumber]
        );
        return { ok: true };
    }

    async assignDeviceToRestaurant(inventoryId: number, restaurantId: number) {
        await this.db.query(
            `UPDATE system_iot_inventory SET restaurant_id = $1, status = 'active', activated_at = now() WHERE id = $2`,
            [restaurantId, inventoryId]
        );
        return { ok: true };
    }

    // 5. Internal Staff Management
    async getSystemStaff() {
        const res = await this.db.query(`SELECT id, email, full_name, role, created_at FROM users WHERE is_system_user = true`);
        return res.rows;
    }

    // 6. Support Ticket Management
    async getTickets() {
        const res = await this.db.query(`
      SELECT t.*, r.name as restaurant_name, u.full_name as customer_name
      FROM support_tickets t
      JOIN restaurants r ON r.id = t.restaurant_id
      JOIN users u ON u.id = t.user_id
      ORDER BY t.created_at DESC
    `);
        return res.rows;
    }

    async updateTicketStatus(ticketId: number, status: string) {
        await this.db.query(`UPDATE support_tickets SET status = $1, updated_at = now() WHERE id = $2`, [status, ticketId]);
        return { ok: true };
    }
}
