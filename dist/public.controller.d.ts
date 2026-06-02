import { CreatePublicOrderDto } from "./dto/auth.dto";
import { RestaurantService } from "./restaurant.service";
export declare class PublicController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    getRestaurantLanding(slug: string): Promise<{
        restaurant: {
            id: number;
            name: string;
            slug: string;
            plan: string | null;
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
        };
        table: {
            code: any;
            displayName: any;
            status: any;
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
}
