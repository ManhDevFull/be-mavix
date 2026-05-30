import { AuthService } from "./auth.service";
import { RestaurantService } from "./restaurant.service";
export declare class AdminController {
    private readonly authService;
    private readonly restaurantService;
    constructor(authService: AuthService, restaurantService: RestaurantService);
    me(authorization?: string): Promise<{
        userId: string;
        sessionId: string;
        email: string;
        fullName: string;
        role: string;
        restaurantId: number;
        restaurantName: string;
        restaurantSlug: string;
    }>;
    getOverview(authorization?: string): Promise<{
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
    getTables(authorization?: string): Promise<{
        id: number;
        tableCode: string;
        displayName: string;
        seats: number;
        status: string;
        updatedAt: string;
    }[]>;
    createTable(authorization: string | undefined, body: {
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
    updateTable(authorization: string | undefined, id: string, body: {
        status?: string;
        displayName?: string;
        seats?: number;
    }): Promise<{
        ok: boolean;
    }>;
    getMenu(authorization?: string): Promise<{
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
    createMenuItem(authorization: string | undefined, body: {
        categoryId: number;
        name: string;
        description?: string;
        price: number;
        isAvailable: boolean;
    }): Promise<{
        id: any;
    }>;
    updateMenuItem(authorization: string | undefined, id: string, body: {
        categoryId?: number;
        name?: string;
        description?: string;
        price?: number;
        isAvailable?: boolean;
    }): Promise<{
        ok: boolean;
    }>;
    deleteMenuItem(authorization: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    getOrders(authorization?: string): Promise<{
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
    updateOrderItemStatus(authorization: string | undefined, orderId: string, itemId: string, body: {
        status: string;
    }): Promise<{
        ok: boolean;
        alreadyServed: boolean;
    } | {
        ok: boolean;
        alreadyServed?: undefined;
    }>;
    getDevices(authorization?: string): Promise<{
        id: number;
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        status: string;
        batteryPercent: number;
        tableCode: string | null;
        lastSeenAt: string | null;
    }[]>;
    createDevice(authorization: string | undefined, body: {
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    updateDevice(authorization: string | undefined, id: string, body: {
        deviceName?: string;
        deviceType?: string;
        status?: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    deleteDevice(authorization: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    getSettings(authorization?: string): Promise<{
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
    updateSettings(authorization: string | undefined, body: {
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
    sessions(authorization?: string): Promise<{
        currentSessionId: string;
        sessions: {
            id: string;
            device_name: string | null;
            user_agent: string | null;
            ip_address: string | null;
            created_at: string;
            last_used_at: string;
            expires_at: string;
            revoked_at: string | null;
        }[];
    }>;
    revokeSession(authorization: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
}
