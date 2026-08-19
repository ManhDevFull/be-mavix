import { CreatePublicOrderDto } from "./dto/auth.dto";
import { RestaurantService } from "./restaurant.service";
export declare class PublicController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    getRestaurantLanding(slug: string): Promise<{
        restaurant: {
            paymentMode: string;
            id: number;
            name: string;
            slug: string;
            plan: string | null;
            payment_mode: string | null;
        };
        tables: {
            table_code: string;
            display_name: string;
            status: string;
        }[];
    }>;
    getTableMenu(slug: string, tableCode: string): Promise<{
        restaurant: {
            slug: any;
            name: any;
            address: any;
            phone: any;
            plan: any;
            qrBankName: any;
            qrBankAccountName: any;
            qrBankAccountNumber: any;
            qrPaymentPrefix: any;
            paymentMode: any;
        };
        table: {
            code: any;
            displayName: any;
            status: any;
        };
        items: {
            id: number;
            name: string;
            description: string | null;
            price: number;
            imageUrl: string | null;
            isAvailable: boolean;
        }[];
    }>;
    createPublicOrder(slug: string, tableCode: string, body: CreatePublicOrderDto): Promise<{
        id: number;
        total: number;
        payment: {
            bankName: any;
            accountName: any;
            accountNumber: any;
            transferContent: string;
        };
    }>;
    getTableBill(slug: string, tableCode: string): Promise<{
        restaurant: {
            name: any;
            qrBankName: any;
            qrBankAccountName: any;
            qrBankAccountNumber: any;
            qrPaymentPrefix: any;
            slug: any;
            paymentMode: any;
        };
        table: {
            code: any;
            displayName: any;
        };
        orders: {
            id: number;
            status: string;
            total: number;
            createdAt: string;
        }[];
        items: {
            name: any;
            quantity: any;
            price: number;
        }[];
        total: number;
        transferContent: string;
    }>;
    requestBill(slug: string, tableCode: string): Promise<{
        ok: boolean;
    }>;
    resetTable(slug: string, tableCode: string): Promise<{
        ok: boolean;
    }>;
}
