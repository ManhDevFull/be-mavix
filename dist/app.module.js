"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const admin_controller_1 = require("./admin.controller");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const database_service_1 = require("./database.service");
const health_controller_1 = require("./health.controller");
const orders_gateway_1 = require("./orders.gateway");
const public_controller_1 = require("./public.controller");
const restaurant_service_1 = require("./restaurant.service");
const workspace_controller_1 = require("./workspace.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            health_controller_1.HealthController,
            public_controller_1.PublicController,
            auth_controller_1.AuthController,
            admin_controller_1.AdminController,
            workspace_controller_1.WorkspaceController
        ],
        providers: [database_service_1.DatabaseService, orders_gateway_1.OrdersGateway, auth_service_1.AuthService, restaurant_service_1.RestaurantService]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map