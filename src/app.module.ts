import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AdminController } from "./admin.controller";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { DatabaseService } from "./database.service";
import { HealthController } from "./health.controller";
import { SocketGateway } from "./socket.gateway";
import { PublicController } from "./public.controller";
import { RestaurantService } from "./restaurant.service";

import { MailService } from "./mail.service";

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { name: "default", ttl: 60000, limit: 300 },
      { name: "auth", ttl: 60000, limit: 15 }
    ])
  ],
  controllers: [
    HealthController,
    PublicController,
    AuthController,
    AdminController
  ],
  providers: [
    DatabaseService,
    SocketGateway,
    AuthService,
    RestaurantService,
    MailService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard
    }
  ]
})
export class AppModule { }
