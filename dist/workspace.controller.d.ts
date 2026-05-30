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
            pendingOrders: number;
            todayRevenue: number;
        };
        revenueChart: {
            label: string;
            value: number;
        }[];
        orders: {
            orderId: number;
            tableId: number;
            tableCode: string;
            displayName: string;
            orderStatus: string;
            total: number;
            customerNote: string | null;
            createdAt: string;
            items: {
                id: number;
                itemName: string;
                quantity: number;
                unitPrice: number;
                status: string;
                note: string | null;
            }[];
        }[];
        tables: {
            id: number;
            tableCode: string;
            displayName: string;
            seats: number;
            status: string;
            updatedAt: string;
        }[];
    }>;
    tables(): Promise<{
        id: number;
        tableCode: string;
        displayName: string;
        seats: number;
        status: string;
        updatedAt: string;
    }[]>;
    createTable(body: {
        tableCode: string;
        displayName: string;
        seats: number;
    }): Promise<{
        id: number;
        table_code: string;
        display_name: string;
        seats: number;
        status: string;
    }>;
    updateTable(id: string, body: {
        status?: string;
        displayName?: string;
        seats?: number;
    }): Promise<{
        ok: boolean;
    }>;
    menu(): Promise<{
        categories: {
            id: number;
            name: string;
            sortOrder: number;
        }[];
        items: {
            id: number;
            categoryId: number;
            name: string;
            description: string | null;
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
        orderId: number;
        tableId: number;
        tableCode: string;
        displayName: string;
        orderStatus: string;
        total: number;
        customerNote: string | null;
        createdAt: string;
        items: {
            id: number;
            itemName: string;
            quantity: number;
            unitPrice: number;
            status: string;
            note: string | null;
        }[];
    }[]>;
    updateOrderItem(orderId: string, itemId: string, body: {
        status: string;
    }): Promise<{
        ok: boolean;
        alreadyServed: boolean;
    } | {
        ok: boolean;
        alreadyServed?: undefined;
    }>;
    devices(): Promise<{
        id: number;
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        status: string;
        batteryPercent: number;
        tableCode: string | null;
        lastSeenAt: string | null;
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
        qrBankName: string | null;
        qrBankAccountName: string | null;
        qrBankAccountNumber: string | null;
        qrPaymentPrefix: string | null;
        publicMenuUrl: string;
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
        qrBankName: string | null;
        qrBankAccountName: string | null;
        qrBankAccountNumber: string | null;
        qrPaymentPrefix: string | null;
        publicMenuUrl: string;
    }>;
}
