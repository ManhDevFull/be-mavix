import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CreatePublicOrderDto } from "./dto/auth.dto";
import { RestaurantService } from "./restaurant.service";

@Controller("public")
export class PublicController {
  constructor(private readonly restaurantService: RestaurantService) { }

  @Get("restaurants/:slug/menu")
  async getRestaurantLanding(@Param("slug") slug: string) {
    return this.restaurantService.getRestaurantPublicInfo(slug);
  }

  @Get("restaurants/:slug/tables/:tableCode/menu")
  async getTableMenu(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string
  ) {
    return this.restaurantService.getPublicMenu(slug, tableCode);
  }

  @Post("restaurants/:slug/tables/:tableCode/orders")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async createPublicOrder(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string,
    @Body() body: CreatePublicOrderDto
  ) {
    return this.restaurantService.createPublicOrder(slug, tableCode, body);
  }

  @Get("restaurants/:slug/tables/:tableCode/bill")
  async getTableBill(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string
  ) {
    return this.restaurantService.getPublicTableBill(slug, tableCode);
  }

  @Post("restaurants/:slug/tables/:tableCode/request-bill")
  async requestBill(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string
  ) {
    return this.restaurantService.requestBill(slug, tableCode);
  }

  @Post("restaurants/:slug/tables/:tableCode/reset-table")
  async resetTable(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string
  ) {
    return this.restaurantService.resetTablePublic(slug, tableCode);
  }
}
