import { Body, Controller, Get, Headers, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { Role, Roles } from "./roles.decorator";
import { RolesGuard } from "./roles.guard";
import { SystemAdminService } from "./system-admin.service";
import { AuthService } from "./auth.service";

@Controller("s-admin")
@UseGuards(RolesGuard)
export class SystemAdminController {
    constructor(
        private readonly systemAdminService: SystemAdminService,
        private readonly authService: AuthService
    ) { }

    @Get("stats")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SUPPORT)
    async getStats(@Headers("authorization") auth: string) {
        return this.systemAdminService.getDashboardStats();
    }

    @Get("customers")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SALES)
    async getCustomers() {
        return this.systemAdminService.getCustomers();
    }

    @Get("customers/:id")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SUPPORT)
    async getCustomerDetail(@Param("id", ParseIntPipe) id: number) {
        return this.systemAdminService.getCustomerDetail(id);
    }

    @Get("plans")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN)
    async getPlans() {
        return this.systemAdminService.getPlans();
    }

    @Post("plans")
    @Roles(Role.S_SUPER_ADMIN)
    async createPlan(@Body() body: any) {
        return this.systemAdminService.createPlan(body);
    }

    @Get("inventory")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SUPPORT)
    async getInventory() {
        return this.systemAdminService.getInventory();
    }

    @Post("inventory")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN)
    async addInventory(@Body() body: any) {
        return this.systemAdminService.addInventoryDevice(body);
    }

    @Patch("inventory/:id/assign")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN)
    async assignDevice(@Param("id", ParseIntPipe) id: number, @Body() body: { restaurantId: number }) {
        return this.systemAdminService.assignDeviceToRestaurant(id, body.restaurantId);
    }

    @Get("staff")
    @Roles(Role.S_SUPER_ADMIN)
    async getStaff() {
        return this.systemAdminService.getSystemStaff();
    }

    @Get("tickets")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SUPPORT)
    async getTickets() {
        return this.systemAdminService.getTickets();
    }

    @Patch("tickets/:id/status")
    @Roles(Role.S_SUPER_ADMIN, Role.S_ADMIN, Role.S_SUPPORT)
    async updateTicketStatus(@Param("id", ParseIntPipe) id: number, @Body() body: { status: string }) {
        return this.systemAdminService.updateTicketStatus(id, body.status);
    }
}
