import { DatabaseService } from "./database.service";
import { OrdersGateway } from "./orders.gateway";
type CreateOrderItem = {
    menuItemId: number;
    quantity: number;
};
type CreateOrderInput = {
    tableCode: string;
    customerNote?: string;
    items: CreateOrderItem[];
};
export declare class OrdersService {
    private readonly db;
    private readonly gateway;
    constructor(db: DatabaseService, gateway: OrdersGateway);
    createOrder(input: CreateOrderInput): Promise<{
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
