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
exports.WorkspaceController = void 0;
const common_1 = require("@nestjs/common");
const env_1 = require("./env");
const restaurant_service_1 = require("./restaurant.service");
let WorkspaceController = class WorkspaceController {
    constructor(restaurantService) {
        this.restaurantService = restaurantService;
    }
    async getRestaurantId() {
        return this.restaurantService.getRestaurantIdBySlug(env_1.appEnv.defaultRestaurantSlug);
    }
    async context() {
        return this.restaurantService.getWorkspaceContext(env_1.appEnv.defaultRestaurantSlug);
    }
    async overview() {
        return this.restaurantService.getAdminOverview(await this.getRestaurantId());
    }
    async tables() {
        return this.restaurantService.getTables(await this.getRestaurantId());
    }
    async createTable(body) {
        return this.restaurantService.createTable(await this.getRestaurantId(), null, body);
    }
    async updateTable(id, body) {
        return this.restaurantService.updateTable(await this.getRestaurantId(), Number(id), body);
    }
    async menu() {
        return this.restaurantService.getAdminMenu(await this.getRestaurantId());
    }
    async createMenu(body) {
        return this.restaurantService.createMenuItem(await this.getRestaurantId(), body);
    }
    async updateMenu(id, body) {
        return this.restaurantService.updateMenuItem(await this.getRestaurantId(), Number(id), body);
    }
    async deleteMenu(id) {
        return this.restaurantService.deleteMenuItem(await this.getRestaurantId(), Number(id));
    }
    async orders() {
        return this.restaurantService.getOrdersBoard(await this.getRestaurantId());
    }
    async updateOrderItem(orderId, itemId, body) {
        return this.restaurantService.updateOrderItemStatus(await this.getRestaurantId(), Number(orderId), Number(itemId), body.status);
    }
    async devices() {
        return this.restaurantService.getDevices(await this.getRestaurantId());
    }
    async createDevice(body) {
        return this.restaurantService.createDevice(await this.getRestaurantId(), body);
    }
    async updateDevice(id, body) {
        return this.restaurantService.updateDevice(await this.getRestaurantId(), Number(id), body);
    }
    async deleteDevice(id) {
        return this.restaurantService.deleteDevice(await this.getRestaurantId(), Number(id));
    }
    async settings() {
        return this.restaurantService.getRestaurantSettings(await this.getRestaurantId());
    }
    async updateSettings(body) {
        return this.restaurantService.updateRestaurantSettings(await this.getRestaurantId(), body);
    }
};
exports.WorkspaceController = WorkspaceController;
__decorate([
    (0, common_1.Get)("context"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "context", null);
__decorate([
    (0, common_1.Get)("overview"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "overview", null);
__decorate([
    (0, common_1.Get)("tables"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "tables", null);
__decorate([
    (0, common_1.Post)("tables"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "createTable", null);
__decorate([
    (0, common_1.Patch)("tables/:id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "updateTable", null);
__decorate([
    (0, common_1.Get)("menu"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "menu", null);
__decorate([
    (0, common_1.Post)("menu"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "createMenu", null);
__decorate([
    (0, common_1.Patch)("menu/:id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "updateMenu", null);
__decorate([
    (0, common_1.Delete)("menu/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "deleteMenu", null);
__decorate([
    (0, common_1.Get)("orders"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "orders", null);
__decorate([
    (0, common_1.Patch)("orders/:orderId/items/:itemId"),
    __param(0, (0, common_1.Param)("orderId")),
    __param(1, (0, common_1.Param)("itemId")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "updateOrderItem", null);
__decorate([
    (0, common_1.Get)("devices"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "devices", null);
__decorate([
    (0, common_1.Post)("devices"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "createDevice", null);
__decorate([
    (0, common_1.Patch)("devices/:id"),
    __param(0, (0, common_1.Param)("id")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "updateDevice", null);
__decorate([
    (0, common_1.Delete)("devices/:id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "deleteDevice", null);
__decorate([
    (0, common_1.Get)("settings"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "settings", null);
__decorate([
    (0, common_1.Patch)("settings"),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkspaceController.prototype, "updateSettings", null);
exports.WorkspaceController = WorkspaceController = __decorate([
    (0, common_1.Controller)("workspace"),
    __metadata("design:paramtypes", [restaurant_service_1.RestaurantService])
], WorkspaceController);
//# sourceMappingURL=workspace.controller.js.map