import { Body, Controller, Delete, Get, Headers, Param, Patch, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RestaurantService } from "./restaurant.service";

@Controller("admin")
export class AdminController {
  constructor(
    private readonly authService: AuthService,
    private readonly restaurantService: RestaurantService
  ) {}

  @Get("me")
  async me(@Headers("authorization") authorization?: string) {
    return this.authService.requireUser(authorization);
  }

  @Get("overview")
  async getOverview(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getAdminOverview(current.restaurantId);
  }

  @Get("tables")
  async getTables(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getTables(current.restaurantId);
  }

  @Post("tables")
  async createTable(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: { tableCode: string; displayName: string; seats: number }
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createTable(current.restaurantId, body);
  }

  @Patch("tables/:id")
  async updateTable(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string,
    @Body() body: { status?: string; displayName?: string; seats?: number }
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateTable(current.restaurantId, Number(id), body);
  }

  @Get("menu")
  async getMenu(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getAdminMenu(current.restaurantId);
  }

  @Post("menu")
  async createMenuItem(
    @Headers("authorization") authorization: string | undefined,
    @Body()
    body: {
      categoryId: number;
      name: string;
      description?: string;
      price: number;
      isAvailable: boolean;
    }
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createMenuItem(current.restaurantId, body);
  }

  @Patch("menu/:id")
  async updateMenuItem(
    @Headers("authorization") authorization: string | undefined,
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
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateMenuItem(current.restaurantId, Number(id), body);
  }

  @Delete("menu/:id")
  async deleteMenuItem(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.deleteMenuItem(current.restaurantId, Number(id));
  }

  @Get("orders")
  async getOrders(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getOrdersBoard(current.restaurantId);
  }

  @Patch("orders/:orderId/items/:itemId")
  async updateOrderItemStatus(
    @Headers("authorization") authorization: string | undefined,
    @Param("orderId") orderId: string,
    @Param("itemId") itemId: string,
    @Body() body: { status: string }
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateOrderItemStatus(
      current.restaurantId,
      Number(orderId),
      Number(itemId),
      body.status
    );
  }

  @Get("devices")
  async getDevices(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getDevices(current.restaurantId);
  }

  @Post("devices")
  async createDevice(
    @Headers("authorization") authorization: string | undefined,
    @Body()
    body: {
      deviceCode: string;
      deviceName: string;
      deviceType: string;
      tableId?: number | null;
      batteryPercent?: number;
    }
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createDevice(current.restaurantId, body);
  }

  @Patch("devices/:id")
  async updateDevice(
    @Headers("authorization") authorization: string | undefined,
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
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateDevice(current.restaurantId, Number(id), body);
  }

  @Delete("devices/:id")
  async deleteDevice(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.deleteDevice(current.restaurantId, Number(id));
  }

  @Get("settings")
  async getSettings(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getRestaurantSettings(current.restaurantId);
  }

  @Patch("settings")
  async updateSettings(
    @Headers("authorization") authorization: string | undefined,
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
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateRestaurantSettings(current.restaurantId, body);
  }

  @Get("sessions")
  async sessions(@Headers("authorization") authorization?: string) {
    return this.authService.listSessions(authorization);
  }

  @Delete("sessions/:id")
  async revokeSession(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string
  ) {
    return this.authService.revokeSession(authorization, id);
  }
}
