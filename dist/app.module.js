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
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const admin_controller_1 = require("./admin.controller");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const database_service_1 = require("./database.service");
const health_controller_1 = require("./health.controller");
const socket_gateway_1 = require("./socket.gateway");
const public_controller_1 = require("./public.controller");
const restaurant_service_1 = require("./restaurant.service");
const mail_service_1 = require("./mail.service");
const system_admin_controller_1 = require("./system-admin.controller");
const system_admin_service_1 = require("./system-admin.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot([
                { name: "default", ttl: 60000, limit: 300 },
                { name: "auth", ttl: 60000, limit: 15 }
            ])
        ],
        controllers: [
            health_controller_1.HealthController,
            public_controller_1.PublicController,
            auth_controller_1.AuthController,
            admin_controller_1.AdminController,
            system_admin_controller_1.SystemAdminController
        ],
        providers: [
            database_service_1.DatabaseService,
            socket_gateway_1.SocketGateway,
            auth_service_1.AuthService,
            restaurant_service_1.RestaurantService,
            system_admin_service_1.SystemAdminService,
            mail_service_1.MailService,
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard
            }
        ]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map