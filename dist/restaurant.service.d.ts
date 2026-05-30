import { DatabaseService } from "./database.service";
import { OrdersGateway } from "./orders.gateway";
export declare class RestaurantService {
    private readonly db;
    private readonly gateway;
    constructor(db: DatabaseService, gateway: OrdersGateway);
    getRestaurantPublicInfo(slug: string): Promise<{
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
    getRestaurantIdBySlug(slug: string): Promise<number>;
    getWorkspaceContext(slug: string): Promise<{
        restaurantName: string;
        restaurantSlug: string;
        workspaceLabel: string;
    }>;
    getPublicMenu(slug: string, tableCode: string): Promise<{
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
    getAdminOverview(restaurantId: number): Promise<{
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
    getTables(restaurantId: number): Promise<{
        id: number;
        tableCode: string;
        displayName: string;
        seats: number;
        status: string;
        updatedAt: string;
    }[]>;
    createTable(restaurantId: number, body: {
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
    updateTable(restaurantId: number, tableId: number, body: {
        status?: string;
        displayName?: string;
        seats?: number;
    }): Promise<{
        ok: boolean;
    }>;
    getAdminMenu(restaurantId: number): Promise<{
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
    createMenuItem(restaurantId: number, body: {
        categoryId: number;
        name: string;
        description?: string;
        price: number;
        isAvailable: boolean;
    }): Promise<{
        id: any;
    }>;
    deleteMenuItem(restaurantId: number, itemId: number): Promise<{
        ok: boolean;
    }>;
    updateMenuItem(restaurantId: number, itemId: number, body: {
        categoryId?: number;
        name?: string;
        description?: string;
        price?: number;
        isAvailable?: boolean;
    }): Promise<{
        ok: boolean;
    }>;
    getOrdersBoard(restaurantId: number): Promise<{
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
    updateOrderItemStatus(restaurantId: number, orderId: number, itemId: number, status: string): Promise<{
        ok: boolean;
        alreadyServed: boolean;
    } | {
        ok: boolean;
        alreadyServed?: undefined;
    }>;
    getDevices(restaurantId: number): Promise<{
        id: number;
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        status: string;
        batteryPercent: number;
        tableCode: string | null;
        lastSeenAt: string | null;
    }[]>;
    createDevice(restaurantId: number, body: {
        deviceCode: string;
        deviceName: string;
        deviceType: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    updateDevice(restaurantId: number, deviceId: number, body: {
        deviceName?: string;
        deviceType?: string;
        status?: string;
        tableId?: number | null;
        batteryPercent?: number;
    }): Promise<{
        ok: boolean;
    }>;
    deleteDevice(restaurantId: number, deviceId: number): Promise<{
        ok: boolean;
    }>;
    getRestaurantSettings(restaurantId: number): Promise<{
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
    updateRestaurantSettings(restaurantId: number, body: {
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
    private getRestaurantBySlug;
    private getTableBySlugAndCode;
}
