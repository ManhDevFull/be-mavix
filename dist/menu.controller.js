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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuController = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("./database.service");
let MenuController = class MenuController {
    constructor(db) {
        this.db = db;
    }
    async getMenu(tableCode) {
        const tableResult = await this.db.query(`select rt.id, rt.restaurant_id, rt.table_code, rt.status, r.name as restaurant_name
       from restaurant_tables rt
       join restaurants r on r.id = rt.restaurant_id
       where rt.table_code = $1`, [tableCode]);
        const table = tableResult.rows[0];
        if (!table) {
            return {
                message: "Table not found"
            };
        }
        const itemsResult = await this.db.query(`select mi.id,
              mc.name as category,
              mi.name,
              mi.description,
              mi.price,
              mi.image_url,
              mi.is_available
       from menu_items mi
       join menu_categories mc on mc.id = mi.category_id
       where mi.restaurant_id = $1
       order by mc.sort_order asc, mi.name asc`, [table.restaurant_id]);
        return {
            table: {
                code: table.table_code,
                status: table.status,
                restaurantName: table.restaurant_name
            },
            items: itemsResult.rows.map((item) => ({
                id: item.id,
                category: item.category,
                name: item.name,
                description: item.description,
                price: Number(item.price),
                imageUrl: item.image_url,
                isAvailable: item.is_available
            }))
        };
    }
};
exports.MenuController = MenuController;
__decorate([
    (0, common_1.Get)(":tableCode/menu"),
    __param(0, (0, common_1.Param)("tableCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], MenuController.prototype, "getMenu", null);
exports.MenuController = MenuController = __decorate([
    (0, common_1.Controller)("public/tables"),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], MenuController);
//# sourceMappingURL=menu.controller.js.map