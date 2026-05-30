import { OrdersService } from "./orders.service";
type CreateOrderBody = {
    tableCode: string;
    customerNote?: string;
    items: Array<{
        menuItemId: number;
        quantity: number;
    }>;
};
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    createOrder(body: CreateOrderBody): Promise<{
        id: number;
        tableCode: string;
        total: number;
        status: string;
        createdAt: string;
        items: {
            menuItemId: number;
            name: string;
            quantity: number;
            unitPrice: number;
        }[];
    }>;
}
export {};
