"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("./database.service");
let DashboardController = class DashboardController {
    constructor(db) {
        this.db = db;
    }
    async getOverview() {
        const tablesResult = await this.db.query(`select id, table_code, status, updated_at
       from restaurant_tables
       order by table_code asc`);
        const ordersResult = await this.db.query(`select o.id,
              rt.table_code,
              o.status,
              o.total,
              o.created_at,
              o.customer_note,
              coalesce(
                string_agg(oi.quantity || 'x ' || mi.name, ', ' order by mi.name),
                ''
              ) as items_summary
       from orders o
       join restaurant_tables rt on rt.id = o.table_id
       left join order_items oi on oi.order_id = o.id
       left join menu_items mi on mi.id = oi.menu_item_id
       group by o.id, rt.table_code
       order by o.created_at desc
       limit 10`);
        const statsResult = await this.db.query(`select
         count(*) filter (where status <> 'available')::text as active_tables,
         (select count(*) from orders where status = 'pending')::text as pending_orders,
         coalesce(
           (
             select sum(total)
             from orders
             where created_at::date = current_date
           ),
           0
         )::text as today_revenue
       from restaurant_tables`);
        return {
            stats: {
                activeTables: Number(statsResult.rows[0]?.active_tables ?? 0),
                pendingOrders: Number(statsResult.rows[0]?.pending_orders ?? 0),
                todayRevenue: Number(statsResult.rows[0]?.today_revenue ?? 0)
            },
            tables: tablesResult.rows.map((table) => ({
                id: table.id,
                tableCode: table.table_code,
                status: table.status,
                updatedAt: table.updated_at
            })),
            recentOrders: ordersResult.rows.map((order) => ({
                id: order.id,
                tableCode: order.table_code,
                status: order.status,
                total: Number(order.total),
                createdAt: order.created_at,
                customerNote: order.customer_note,
                itemsSummary: order.items_summary
            }))
        };
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)("overview"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "getOverview", null);
exports.DashboardController = DashboardController = __decorate([
    (0, common_1.Controller)("dashboard"),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], DashboardController);
//# sourceMappingURL=dashboard.controller.js.map