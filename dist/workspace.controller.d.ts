import { RestaurantService } from "./restaurant.service";
export declare class WorkspaceController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    private getRestaurantId;
    context(): Promise<{
        restaurantName: string;
        restaurantSlug: string;
        workspaceLabel: string;
    }>;
    overview(): Promise<{
        stats: {
            activeTables: number;
            totalTables: number;
            todayRevenue: number;
            pendingOrders: number;
        };
        hourlyRevenue: {
            hour: number;
            total: number;
        }[];
        orders: {
            orderId: any;
            tableCode: any;
            displayName: any;
            customerNote: any;
            total: number;
            orderStatus: any;
            paymentStatus: any;
            paymentMode: any;
            billRequested: boolean;
            items: any;
        }[];
        tables: {
            id: any;
            tableCode: any;
            displayName: any;
            seats: any;
            status: any;
        }[];
    }>;
    tables(): Promise<{
        id: any;
        tableCode: any;
        displayName: any;
        seats: any;
        status: any;
    }[]>;
    createTable(body: {
        tableCode: string;
        displayName: string;
        seats: number;
    }): Promise<import("pg").QueryResultRow>;
    updateTable(id: string, body: {
        status?: string;
        displayName?: string;
        seats?: number;
    }): Promise<{
        ok: boolean;
    }>;
    menu(): Promise<{
        items: {
            id: any;
            name: any;
            description: any;
            price: number;
            isAvailable: boolean;
        }[];
    }>;
    createMenu(body: {
        categoryId: number;
        name: string;
        description?: string;
        price: number;
        isAvailable: boolean;
    }): Promise<{
        id: any;
    }>;
    updateMenu(id: string, body: {
        categoryId?: number;
        name?: string;
        description?: string;
        price?: number;
        isAvailable?: boolean;
    }): Promise<{
        ok: boolean;
    }>;
    deleteMenu(id: string): Promise<{
        ok: boolean;
    }>;
    orders(): Promise<{
        orderId: any;
        tableCode: any;
        displayName: any;
        customerNote: any;
        total: number;
        orderStatus: any;
        paymentStatus: any;
        paymentMode: any;
        billRequested: boolean;
        items: any;
    }[]>;
    updateOrderItem(orderId: string, itemId: string, body: {
        status: string;
    }): Promise<{
        ok: boolean;
    }>;
    devices(): Promise<{
        batteryPercent: number;
    }[]>;
    createDevice(body: {
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    updateDevice(id: string, body: {
        deviceName?: string;
        deviceType?: string;
        status?: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    deleteDevice(id: string): Promise<{
        ok: boolean;
    }>;
    settings(): Promise<{
        id: number;
        name: string;
        slug: string;
        address: string | null;
        phone: string | null;
        plan: string;
        planExpiresAt: string | null;
        qrBankName: string | null;
        qrBankAccountName: string | null;
        qrBankAccountNumber: string | null;
        qrPaymentPrefix: string | null;
        paymentMode: string;
    }>;
    updateSettings(body: {
        name?: string;
        address?: string;
        phone?: string;
        qrBankName?: string;
        qrBankAccountName?: string;
        qrBankAccountNumber?: string;
        qrPaymentPrefix?: string;
    }): Promise<{
        id: number;
        name: string;
        slug: string;
        address: string | null;
        phone: string | null;
        plan: string;
        planExpiresAt: string | null;
        qrBankName: string | null;
        qrBankAccountName: string | null;
        qrBankAccountNumber: string | null;
        qrPaymentPrefix: string | null;
        paymentMode: string;
    }>;
}
