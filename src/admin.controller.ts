import { Body, Controller, Delete, Get, Headers, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import {
  CreateDeviceDto,
  CreateMenuDto,
  CreateTableDto,
  UpdateDeviceDto,
  UpdateMenuDto,
  UpdateSettingsDto,
  UpdateStatusDto,
  UpdateTableDto,
  UpgradePlanDto,
  ChangePasswordRequestDto,
  ChangePasswordVerifyDto,
  CreateStaffDto
} from "./dto/auth.dto";
import { AuthService } from "./auth.service";
import { RestaurantService } from "./restaurant.service";

import { RolesGuard } from "./roles.guard";
import { Role, Roles } from "./roles.decorator";
import { UseGuards } from "@nestjs/common";

@Controller("admin")
@UseGuards(RolesGuard)
export class AdminController {
  constructor(
    private readonly authService: AuthService,
    private readonly restaurantService: RestaurantService
  ) { }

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
    @Body() body: CreateTableDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createTable(current.restaurantId, current.userId, body);
  }

  @Patch("tables/:id")
  async updateTable(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateTableDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateTable(current.restaurantId, id, body);
  }

  @Get("menu")
  async getMenu(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getAdminMenu(current.restaurantId);
  }

  @Post("menu")
  async createMenuItem(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: CreateMenuDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createMenuItem(current.restaurantId, body);
  }

  @Patch("menu/:id")
  async updateMenuItem(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateMenuDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateMenuItem(current.restaurantId, id, body);
  }

  @Delete("menu/:id")
  async deleteMenuItem(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.deleteMenuItem(current.restaurantId, id);
  }

  @Get("orders")
  async getOrders(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getOrdersBoard(current.restaurantId);
  }

  @Patch("orders/:orderId/items/:itemId")
  async updateOrderItemStatus(
    @Headers("authorization") authorization: string | undefined,
    @Param("orderId", ParseIntPipe) orderId: number,
    @Param("itemId", ParseIntPipe) itemId: number,
    @Body() body: UpdateStatusDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateOrderItemStatus(
      current.restaurantId,
      orderId,
      itemId,
      body.status
    );
  }

  @Patch("orders/:id/pay")
  async payOrder(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.payOrder(current.restaurantId, id);
  }

  @Post("orders/:id/clear-bill-request")
  async clearBillRequest(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.clearBillRequest(current.restaurantId, id);
  }

  @Post("orders/:id/finish")
  async finishOrder(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.markSessionAvailable(current.restaurantId, id);
  }

  @Get("devices")
  async getDevices(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getDevices(current.restaurantId);
  }

  @Post("devices")
  async createDevice(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: CreateDeviceDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createDevice(current.restaurantId, body);
  }

  @Patch("devices/:id")
  async updateDevice(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number,
    @Body() body: UpdateDeviceDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateDevice(current.restaurantId, id, body);
  }

  @Delete("devices/:id")
  async deleteDevice(
    @Headers("authorization") authorization: string | undefined,
    @Param("id", ParseIntPipe) id: number
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.deleteDevice(current.restaurantId, id);
  }

  @Get("settings")
  async getSettings(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getRestaurantSettings(current.restaurantId);
  }

  @Patch("settings")
  @Roles(Role.OWNER, Role.MANAGER)
  async updateSettings(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: UpdateSettingsDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.updateRestaurantSettings(current.restaurantId, body);
  }

  @Get("sessions")
  async sessions(@Headers("authorization") authorization?: string) {
    return this.authService.listSessions(authorization);
  }

  @Post("sessions/logout")
  async logout(@Headers("authorization") authorization: string | undefined) {
    const current = await this.authService.requireUser(authorization);
    return this.authService.revokeSession(authorization, current.sessionId);
  }

  @Delete("sessions/:id")
  async revokeSession(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string
  ) {
    return this.authService.revokeSession(authorization, id);
  }

  @Get("subscriptions/history")
  async getSubscriptionHistory(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getSubscriptionHistory(current.restaurantId);
  }

  @Post("subscriptions/upgrade")
  @Roles(Role.OWNER)
  async upgradePlan(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: UpgradePlanDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.upgradePlan(current.restaurantId, body);
  }

  @Get("reports")
  async getReports(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getAdminReports(current.restaurantId);
  }

  @Get("order-history")
  async getOrderHistory(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getOrderHistory(current.restaurantId);
  }

  @Get("activity-logs")
  async getActivityLogs(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getActivityLogs(current.restaurantId);
  }

  @Get("staff")
  @Roles(Role.OWNER, Role.MANAGER)
  async getStaff(@Headers("authorization") authorization?: string) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.getStaff(current.restaurantId);
  }

  @Post("staff")
  @Roles(Role.OWNER)
  async createStaff(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: CreateStaffDto
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.createStaff(current.restaurantId, body);
  }

  @Delete("staff/:id")
  @Roles(Role.OWNER)
  async deleteStaff(
    @Headers("authorization") authorization: string | undefined,
    @Param("id") id: string
  ) {
    const current = await this.authService.requireUser(authorization);
    return this.restaurantService.deleteStaff(current.restaurantId, id);
  }

  @Post("change-password/request")
  async requestPasswordChange(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: ChangePasswordRequestDto
  ) {
    return this.authService.requestPasswordChangeOtp(authorization, body);
  }

  @Post("change-password/verify")
  async verifyPasswordChange(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: ChangePasswordVerifyDto
  ) {
    return this.authService.verifyPasswordChange(authorization, body);
  }
}
