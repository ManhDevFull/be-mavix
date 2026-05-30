import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { DatabaseService } from "./database.service";
import { HealthController } from "./health.controller";
import { OrdersGateway } from "./orders.gateway";
import { PublicController } from "./public.controller";
import { RestaurantService } from "./restaurant.service";
import { WorkspaceController } from "./workspace.controller";

@Module({
  controllers: [
    HealthController,
    PublicController,
    AuthController,
    AdminController,
    WorkspaceController
  ],
  providers: [DatabaseService, OrdersGateway, AuthService, RestaurantService]
})
export class AppModule {}
