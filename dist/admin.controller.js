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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const auth_dto_1 = require("./dto/auth.dto");
const auth_service_1 = require("./auth.service");
const restaurant_service_1 = require("./restaurant.service");
const roles_guard_1 = require("./roles.guard");
const roles_decorator_1 = require("./roles.decorator");
const common_2 = require("@nestjs/common");
let AdminController = class AdminController {
    constructor(authService, restaurantService) {
        this.authService = authService;
        this.restaurantService = restaurantService;
    }
    async me(authorization) {
        return this.authService.requireUser(authorization);
    }
    async getOverview(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getAdminOverview(current.restaurantId);
    }
    async getTables(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getTables(current.restaurantId);
    }
    async createTable(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.createTable(current.restaurantId, current.userId, body);
    }
    async updateTable(authorization, id, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.updateTable(current.restaurantId, id, body);
    }
    async getMenu(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getAdminMenu(current.restaurantId);
    }
    async createMenuItem(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.createMenuItem(current.restaurantId, body);
    }
    async updateMenuItem(authorization, id, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.updateMenuItem(current.restaurantId, id, body);
    }
    async deleteMenuItem(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.deleteMenuItem(current.restaurantId, id);
    }
    async getOrders(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getOrdersBoard(current.restaurantId);
    }
    async updateOrderItemStatus(authorization, orderId, itemId, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.updateOrderItemStatus(current.restaurantId, orderId, itemId, body.status);
    }
    async payOrder(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.payOrder(current.restaurantId, id);
    }
    async clearBillRequest(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.clearBillRequest(current.restaurantId, id);
    }
    async finishOrder(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.markSessionAvailable(current.restaurantId, id);
    }
    async getDevices(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getDevices(current.restaurantId);
    }
    async createDevice(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.createDevice(current.restaurantId, body);
    }
    async updateDevice(authorization, id, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.updateDevice(current.restaurantId, id, body);
    }
    async deleteDevice(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.deleteDevice(current.restaurantId, id);
    }
    async getSettings(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getRestaurantSettings(current.restaurantId);
    }
    async updateSettings(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.updateRestaurantSettings(current.restaurantId, body);
    }
    async sessions(authorization) {
        return this.authService.listSessions(authorization);
    }
    async logout(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.authService.revokeSession(authorization, current.sessionId);
    }
    async revokeSession(authorization, id) {
        return this.authService.revokeSession(authorization, id);
    }
    async getSubscriptionHistory(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getSubscriptionHistory(current.restaurantId);
    }
    async upgradePlan(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.upgradePlan(current.restaurantId, body);
    }
    async getReports(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getAdminReports(current.restaurantId);
    }
    async getOrderHistory(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getOrderHistory(current.restaurantId);
    }
    async getActivityLogs(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getActivityLogs(current.restaurantId);
    }
    async getStaff(authorization) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.getStaff(current.restaurantId);
    }
    async createStaff(authorization, body) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.createStaff(current.restaurantId, body);
    }
    async deleteStaff(authorization, id) {
        const current = await this.authService.requireUser(authorization);
        return this.restaurantService.deleteStaff(current.restaurantId, id);
    }
    async requestPasswordChange(authorization, body) {
        return this.authService.requestPasswordChangeOtp(authorization, body);
    }
    async verifyPasswordChange(authorization, body) {
        return this.authService.verifyPasswordChange(authorization, body);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)("me"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "me", null);
__decorate([
    (0, common_1.Get)("overview"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)("tables"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getTables", null);
__decorate([
    (0, common_1.Post)("tables"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.CreateTableDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createTable", null);
__decorate([
    (0, common_1.Patch)("tables/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, auth_dto_1.UpdateTableDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateTable", null);
__decorate([
    (0, common_1.Get)("menu"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getMenu", null);
__decorate([
    (0, common_1.Post)("menu"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.CreateMenuDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createMenuItem", null);
__decorate([
    (0, common_1.Patch)("menu/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, auth_dto_1.UpdateMenuDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMenuItem", null);
__decorate([
    (0, common_1.Delete)("menu/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteMenuItem", null);
__decorate([
    (0, common_1.Get)("orders"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Patch)("orders/:orderId/items/:itemId"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("orderId", common_1.ParseIntPipe)),
    __param(2, (0, common_1.Param)("itemId", common_1.ParseIntPipe)),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number, auth_dto_1.UpdateStatusDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateOrderItemStatus", null);
__decorate([
    (0, common_1.Patch)("orders/:id/pay"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "payOrder", null);
__decorate([
    (0, common_1.Post)("orders/:id/clear-bill-request"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "clearBillRequest", null);
__decorate([
    (0, common_1.Post)("orders/:id/finish"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "finishOrder", null);
__decorate([
    (0, common_1.Get)("devices"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDevices", null);
__decorate([
    (0, common_1.Post)("devices"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.CreateDeviceDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createDevice", null);
__decorate([
    (0, common_1.Patch)("devices/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, auth_dto_1.UpdateDeviceDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateDevice", null);
__decorate([
    (0, common_1.Delete)("devices/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id", common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteDevice", null);
__decorate([
    (0, common_1.Get)("settings"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSettings", null);
__decorate([
    (0, common_1.Patch)("settings"),
    (0, roles_decorator_1.Roles)(roles_decorator_1.Role.OWNER, roles_decorator_1.Role.MANAGER),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.UpdateSettingsDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Get)("sessions"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "sessions", null);
__decorate([
    (0, common_1.Post)("sessions/logout"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "logout", null);
__decorate([
    (0, common_1.Delete)("sessions/:id"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "revokeSession", null);
__decorate([
    (0, common_1.Get)("subscriptions/history"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSubscriptionHistory", null);
__decorate([
    (0, common_1.Post)("subscriptions/upgrade"),
    (0, roles_decorator_1.Roles)(roles_decorator_1.Role.OWNER),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.UpgradePlanDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "upgradePlan", null);
__decorate([
    (0, common_1.Get)("reports"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getReports", null);
__decorate([
    (0, common_1.Get)("order-history"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getOrderHistory", null);
__decorate([
    (0, common_1.Get)("activity-logs"),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getActivityLogs", null);
__decorate([
    (0, common_1.Get)("staff"),
    (0, roles_decorator_1.Roles)(roles_decorator_1.Role.OWNER, roles_decorator_1.Role.MANAGER),
    __param(0, (0, common_1.Headers)("authorization")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getStaff", null);
__decorate([
    (0, common_1.Post)("staff"),
    (0, roles_decorator_1.Roles)(roles_decorator_1.Role.OWNER),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.CreateStaffDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createStaff", null);
__decorate([
    (0, common_1.Delete)("staff/:id"),
    (0, roles_decorator_1.Roles)(roles_decorator_1.Role.OWNER),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteStaff", null);
__decorate([
    (0, common_1.Post)("change-password/request"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.ChangePasswordRequestDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "requestPasswordChange", null);
__decorate([
    (0, common_1.Post)("change-password/verify"),
    __param(0, (0, common_1.Headers)("authorization")),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.ChangePasswordVerifyDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "verifyPasswordChange", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)("admin"),
    (0, common_2.UseGuards)(roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        restaurant_service_1.RestaurantService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map