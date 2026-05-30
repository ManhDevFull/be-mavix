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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("./database.service");
const orders_gateway_1 = require("./orders.gateway");
let OrdersService = class OrdersService {
    constructor(db, gateway) {
        this.db = db;
        this.gateway = gateway;
    }
    async createOrder(input) {
        const tableResult = await this.db.query(`select id, restaurant_id, table_code
       from restaurant_tables
       where table_code = $1`, [input.tableCode]);
        const table = tableResult.rows[0];
        if (!table) {
            throw new Error("Table not found");
        }
        const menuIds = input.items.map((item) => item.menuItemId);
        const menuResult = await this.db.query(`select id, name, price
       from menu_items
       where restaurant_id = $1
         and id = any($2::int[])
         and is_available = true`, [table.restaurant_id, menuIds]);
        const menuMap = new Map(menuResult.rows.map((item) => [item.id, item]));
        const normalizedItems = input.items.map((item) => {
            const menuItem = menuMap.get(item.menuItemId);
            if (!menuItem) {
                throw new Error(`Menu item ${item.menuItemId} not found`);
            }
            return {
                ...item,
                name: menuItem.name,
                unitPrice: Number(menuItem.price),
                lineTotal: Number(menuItem.price) * item.quantity
            };
        });
        const total = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
        const orderResult = await this.db.query(`insert into orders (table_id, status, customer_note, total)
       values ($1, 'pending', $2, $3)
       returning id, created_at`, [table.id, input.customerNote ?? null, total]);
        const order = orderResult.rows[0];
        for (const item of normalizedItems) {
            await this.db.query(`insert into order_items (order_id, menu_item_id, quantity, unit_price)
         values ($1, $2, $3, $4)`, [order.id, item.menuItemId, item.quantity, item.unitPrice]);
        }
        await this.db.query(`update restaurant_tables
       set status = 'occupied', updated_at = now()
       where id = $1`, [table.id]);
        const payload = {
            id: order.id,
            tableCode: table.table_code,
            total,
            status: "pending",
            createdAt: order.created_at,
            items: normalizedItems.map((item) => ({
                menuItemId: item.menuItemId,
                name: item.name,
                quantity: item.quantity,
                unitPrice: item.unitPrice
            }))
        };
        this.gateway.emitOrderCreated(payload);
        return payload;
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        orders_gateway_1.OrdersGateway])
], OrdersService);
//# sourceMappingURL=orders.service.js.map