import { DatabaseService } from "./database.service";
export declare class DashboardController {
    private readonly db;
    constructor(db: DatabaseService);
    getOverview(): Promise<{
        stats: {
            activeTables: number;
            pendingOrders: number;
            todayRevenue: number;
        };
        tables: {
            id: number;
            tableCode: string;
            status: string;
            updatedAt: string;
        }[];
        recentOrders: {
            id: number;
            tableCode: string;
            status: string;
            total: number;
            createdAt: string;
            customerNote: string | null;
            itemsSummary: string;
        }[];
    }>;
}
