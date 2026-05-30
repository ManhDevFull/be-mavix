import { DatabaseService } from "./database.service";
export declare class MenuController {
    private readonly db;
    constructor(db: DatabaseService);
    getMenu(tableCode: string): Promise<{
        message: string;
        table?: undefined;
        items?: undefined;
    } | {
        table: {
            code: string;
            status: string;
            restaurantName: string;
        };
        items: {
            id: number;
            category: string;
            name: string;
            description: string | null;
            price: number;
            imageUrl: string | null;
            isAvailable: boolean;
        }[];
        message?: undefined;
    }>;
}
