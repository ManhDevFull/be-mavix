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
exports.PublicController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const auth_dto_1 = require("./dto/auth.dto");
const restaurant_service_1 = require("./restaurant.service");
let PublicController = class PublicController {
    constructor(restaurantService) {
        this.restaurantService = restaurantService;
    }
    async getRestaurantLanding(slug) {
        return this.restaurantService.getRestaurantPublicInfo(slug);
    }
    async getTableMenu(slug, tableCode) {
        return this.restaurantService.getPublicMenu(slug, tableCode);
    }
    async createPublicOrder(slug, tableCode, body) {
        return this.restaurantService.createPublicOrder(slug, tableCode, body);
    }
    async getTableBill(slug, tableCode) {
        return this.restaurantService.getPublicTableBill(slug, tableCode);
    }
    async requestBill(slug, tableCode) {
        return this.restaurantService.requestBill(slug, tableCode);
    }
    async resetTable(slug, tableCode) {
        return this.restaurantService.resetTablePublic(slug, tableCode);
    }
};
exports.PublicController = PublicController;
__decorate([
    (0, common_1.Get)("restaurants/:slug/menu"),
    __param(0, (0, common_1.Param)("slug")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getRestaurantLanding", null);
__decorate([
    (0, common_1.Get)("restaurants/:slug/tables/:tableCode/menu"),
    __param(0, (0, common_1.Param)("slug")),
    __param(1, (0, common_1.Param)("tableCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getTableMenu", null);
__decorate([
    (0, common_1.Post)("restaurants/:slug/tables/:tableCode/orders"),
    (0, throttler_1.Throttle)({ default: { limit: 20, ttl: 60000 } }),
    __param(0, (0, common_1.Param)("slug")),
    __param(1, (0, common_1.Param)("tableCode")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, auth_dto_1.CreatePublicOrderDto]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "createPublicOrder", null);
__decorate([
    (0, common_1.Get)("restaurants/:slug/tables/:tableCode/bill"),
    __param(0, (0, common_1.Param)("slug")),
    __param(1, (0, common_1.Param)("tableCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "getTableBill", null);
__decorate([
    (0, common_1.Post)("restaurants/:slug/tables/:tableCode/request-bill"),
    __param(0, (0, common_1.Param)("slug")),
    __param(1, (0, common_1.Param)("tableCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "requestBill", null);
__decorate([
    (0, common_1.Post)("restaurants/:slug/tables/:tableCode/reset-table"),
    __param(0, (0, common_1.Param)("slug")),
    __param(1, (0, common_1.Param)("tableCode")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], PublicController.prototype, "resetTable", null);
exports.PublicController = PublicController = __decorate([
    (0, common_1.Controller)("public"),
    __metadata("design:paramtypes", [restaurant_service_1.RestaurantService])
], PublicController);
//# sourceMappingURL=public.controller.js.map