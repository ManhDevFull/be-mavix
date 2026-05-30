import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { RestaurantService } from "./restaurant.service";

@Controller("public")
export class PublicController {
  constructor(private readonly restaurantService: RestaurantService) {}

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
  async createPublicOrder(
    @Param("slug") slug: string,
    @Param("tableCode") tableCode: string,
    @Body()
    body: {
      customerNote?: string;
      items: Array<{
        menuItemId: number;
        quantity: number;
        note?: string;
      }>;
    }
  ) {
    return this.restaurantService.createPublicOrder(slug, tableCode, body);
  }
}

