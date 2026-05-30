import { RestaurantService } from "./restaurant.service";
export declare class PublicController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    getRestaurantLanding(slug: string): Promise<{
        restaurant: {
            id: number;
            name: string;
            slug: string;
            address: string | null;
            phone: string | null;
            qrBankName: string | null;
            qrBankAccountName: string | null;
            qrBankAccountNumber: string | null;
            qrPaymentPrefix: string | null;
        };
        tables: {
            table_code: string;
            display_name: string;
            status: string;
        }[];
    }>;
    getTableMenu(slug: string, tableCode: string): Promise<{
        restaurant: {
            slug: string;
            name: string;
            address: string | null;
            phone: string | null;
            qrBankName: string | null;
            qrBankAccountName: string | null;
            qrBankAccountNumber: string | null;
            qrPaymentPrefix: string | null;
        };
        table: {
            code: string;
            displayName: string;
            status: string;
        };
        items: {
            id: number;
            categoryId: number;
            category: string;
            name: string;
            description: string | null;
            price: number;
            imageUrl: string | null;
            isAvailable: boolean;
        }[];
    }>;
    createPublicOrder(slug: string, tableCode: string, body: {
        customerNote?: string;
        items: Array<{
            menuItemId: number;
            quantity: number;
            note?: string;
        }>;
    }): Promise<{
        id: number;
        tableCode: string;
        total: number;
        payment: {
            bankName: string | null;
            accountName: string | null;
            accountNumber: string | null;
            transferContent: string;
        };
    }>;
}
