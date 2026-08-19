import { DatabaseService } from "./database.service";
import { SocketGateway } from "./socket.gateway";
export declare class RestaurantService {
    private readonly db;
    private readonly gateway;
    constructor(db: DatabaseService, gateway: SocketGateway);
    calculateUpgrade(restaurantId: number, targetPlan: string, durationMonths: number): Promise<{
        currentPlan: string;
        targetPlan: string;
        remainingMonths: number;
        remainingValue: number;
        totalNewCost: number;
        amountToPay: number;
        isUpgrade: boolean;
        startsAt: string;
        expiresAt: string;
    }>;
    upgradePlan(restaurantId: number, body: {
        planName: string;
        durationMonths: number;
    }): Promise<{
        ok: boolean;
        plan: string;
        expiresAt: string;
    }>;
    getSubscriptionHistory(restaurantId: number): Promise<{
        id: string;
        planName: string;
        startDate: string;
        endDate: string;
        price: string;
        status: string;
        type: string;
    }[]>;
    getRestaurantSettings(restaurantId: number): Promise<{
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
    updateRestaurantSettings(restaurantId: number, body: {
        name?: string;
        address?: string;
        phone?: string;
        qrBankName?: string;
        qrBankAccountName?: string;
        qrBankAccountNumber?: string;
        qrPaymentPrefix?: string;
        paymentMode?: string;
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
    getRestaurantIdBySlug(slug: string): Promise<number>;
    getWorkspaceContext(slug: string): Promise<{
        restaurantName: string;
        restaurantSlug: string;
        workspaceLabel: string;
    }>;
    getRestaurantPublicInfo(slug: string): Promise<{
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
    getPublicMenu(slug: string, tableCode: string): Promise<{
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
    createPublicOrder(slug: string, tableCode: string, body: {
        status?: 'pending' | 'paid';
        customerNote?: string;
        items: {
            menuItemId: number;
            quantity: number;
            note?: string;
        }[];
    }): Promise<{
        id: number;
        total: number;
        payment: {
            bankName: any;
            accountName: any;
            accountNumber: any;
            transferContent: string;
        };
    }>;
    getAdminOverview(restaurantId: number): Promise<{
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
    getTables(restaurantId: number): Promise<{
        id: any;
        tableCode: any;
        displayName: any;
        seats: any;
        status: any;
    }[]>;
    createTable(restaurantId: number, userId: string | null, body: any): Promise<import("pg").QueryResultRow>;
    updateTable(restaurantId: number, tableId: number, body: any): Promise<{
        ok: boolean;
    }>;
    getAdminMenu(restaurantId: number): Promise<{
        items: {
            id: any;
            name: any;
            description: any;
            price: number;
            isAvailable: boolean;
        }[];
    }>;
    createMenuItem(restaurantId: number, body: any): Promise<{
        id: any;
    }>;
    updateMenuItem(restaurantId: number, itemId: number, body: any): Promise<{
        ok: boolean;
    }>;
    deleteMenuItem(restaurantId: number, itemId: number): Promise<{
        ok: boolean;
    }>;
    getOrdersBoard(restaurantId: number): Promise<{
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
    updateOrderItemStatus(restaurantId: number, orderId: number, itemId: number, status: string): Promise<{
        ok: boolean;
    }>;
    payOrder(restaurantId: number, orderId: number): Promise<{
        ok: boolean;
    }>;
    clearBillRequest(restaurantId: number, orderId: number): Promise<{
        ok: boolean;
    }>;
    markSessionAvailable(restaurantId: number, orderId: number): Promise<{
        ok: boolean;
    }>;
    getDevices(restaurantId: number): Promise<{
        batteryPercent: number;
    }[]>;
    createDevice(restaurantId: number, body: any): Promise<{
        ok: boolean;
    }>;
    updateDevice(restaurantId: number, deviceId: number, body: any): Promise<{
        ok: boolean;
    }>;
    deleteDevice(restaurantId: number, deviceId: number): Promise<{
        ok: boolean;
    }>;
    getAdminReports(restaurantId: number): Promise<{
        dailyRevenue: {
            total: number;
            count: number;
            date: string;
        }[];
        topItems: {
            totalQuantity: number;
            name: string;
            total_quantity: number;
        }[];
    }>;
    getOrderHistory(restaurantId: number): Promise<{
        id: number;
        tableCode: string;
        checkInTime: string;
        paymentTime: string;
        amount: number;
        transactionId: string;
        paymentMethod: string;
        items: any;
    }[]>;
    getActivityLogs(restaurantId: number): Promise<{
        id: number;
        action: string;
        description: string;
        createdAt: string;
        userName: string;
    }[]>;
    logActivity(restaurantId: number, userId: string | null, action: string, description: string, metadata?: any): Promise<void>;
    private getRestaurantBySlug;
    private getTableBySlugAndCode;
    getStaff(restaurantId: number): Promise<import("pg").QueryResultRow[]>;
    createStaff(restaurantId: number, body: any): Promise<{
        id: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    getPublicTableBill(slug: string, tableCode: string): Promise<{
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
    deleteStaff(restaurantId: number, staffId: string): Promise<{
        ok: boolean;
    }>;
    resetTablePublic(slug: string, tableCode: string): Promise<{
        ok: boolean;
    }>;
}
