import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post
} from "@nestjs/common";
import { appEnv } from "./env";
import { RestaurantService } from "./restaurant.service";

@Controller("workspace")
export class WorkspaceController {
  constructor(private readonly restaurantService: RestaurantService) {}

  private async getRestaurantId() {
    return this.restaurantService.getRestaurantIdBySlug(appEnv.defaultRestaurantSlug);
  }

  @Get("context")
  async context() {
    return this.restaurantService.getWorkspaceContext(appEnv.defaultRestaurantSlug);
  }

  @Get("overview")
  async overview() {
    return this.restaurantService.getAdminOverview(await this.getRestaurantId());
  }

  @Get("tables")
  async tables() {
    return this.restaurantService.getTables(await this.getRestaurantId());
  }

  @Post("tables")
  async createTable(
    @Body() body: { tableCode: string; displayName: string; seats: number }
  ) {
    return this.restaurantService.createTable(await this.getRestaurantId(), null, body);
  }

  @Patch("tables/:id")
  async updateTable(
    @Param("id") id: string,
    @Body() body: { status?: string; displayName?: string; seats?: number }
  ) {
    return this.restaurantService.updateTable(await this.getRestaurantId(), Number(id), body);
  }

  @Get("menu")
  async menu() {
    return this.restaurantService.getAdminMenu(await this.getRestaurantId());
  }

  @Post("menu")
  async createMenu(
    @Body()
    body: {
      categoryId: number;
      name: string;
      description?: string;
      price: number;
      isAvailable: boolean;
    }
  ) {
    return this.restaurantService.createMenuItem(await this.getRestaurantId(), body);
  }

  @Patch("menu/:id")
  async updateMenu(
    @Param("id") id: string,
    @Body()
    body: {
      categoryId?: number;
      name?: string;
      description?: string;
      price?: number;
      isAvailable?: boolean;
    }
  ) {
    return this.restaurantService.updateMenuItem(await this.getRestaurantId(), Number(id), body);
  }

  @Delete("menu/:id")
  async deleteMenu(@Param("id") id: string) {
    return this.restaurantService.deleteMenuItem(await this.getRestaurantId(), Number(id));
  }

  @Get("orders")
  async orders() {
    return this.restaurantService.getOrdersBoard(await this.getRestaurantId());
  }

  @Patch("orders/:orderId/items/:itemId")
  async updateOrderItem(
    @Param("orderId") orderId: string,
    @Param("itemId") itemId: string,
    @Body() body: { status: string }
  ) {
    return this.restaurantService.updateOrderItemStatus(
      await this.getRestaurantId(),
      Number(orderId),
      Number(itemId),
      body.status
    );
  }

  @Get("devices")
  async devices() {
    return this.restaurantService.getDevices(await this.getRestaurantId());
  }

  @Post("devices")
  async createDevice(
    @Body()
    body: {
      deviceCode: string;
      deviceName: string;
      deviceType: string;
      tableId?: number | null;
      batteryPercent?: number;
    }
  ) {
    return this.restaurantService.createDevice(await this.getRestaurantId(), body);
  }

  @Patch("devices/:id")
  async updateDevice(
    @Param("id") id: string,
    @Body()
    body: {
      deviceName?: string;
      deviceType?: string;
      status?: string;
      tableId?: number | null;
      batteryPercent?: number;
    }
  ) {
    return this.restaurantService.updateDevice(await this.getRestaurantId(), Number(id), body);
  }

  @Delete("devices/:id")
  async deleteDevice(@Param("id") id: string) {
    return this.restaurantService.deleteDevice(await this.getRestaurantId(), Number(id));
  }

  @Get("settings")
  async settings() {
    return this.restaurantService.getRestaurantSettings(await this.getRestaurantId());
  }

  @Patch("settings")
  async updateSettings(
    @Body()
    body: {
      name?: string;
      address?: string;
      phone?: string;
      qrBankName?: string;
      qrBankAccountName?: string;
      qrBankAccountNumber?: string;
      qrPaymentPrefix?: string;
    }
  ) {
    return this.restaurantService.updateRestaurantSettings(await this.getRestaurantId(), body);
  }
}
