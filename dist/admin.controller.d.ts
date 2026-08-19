import { CreateDeviceDto, CreateMenuDto, CreateTableDto, UpdateDeviceDto, UpdateMenuDto, UpdateSettingsDto, UpdateStatusDto, UpdateTableDto, UpgradePlanDto, ChangePasswordRequestDto, ChangePasswordVerifyDto, CreateStaffDto } from "./dto/auth.dto";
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
        plan: string;
    }>;
    getOverview(authorization?: string): Promise<{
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
    getTables(authorization?: string): Promise<{
        id: any;
        tableCode: any;
        displayName: any;
        seats: any;
        status: any;
    }[]>;
    createTable(authorization: string | undefined, body: CreateTableDto): Promise<import("pg").QueryResultRow>;
    updateTable(authorization: string | undefined, id: number, body: UpdateTableDto): Promise<{
        ok: boolean;
    }>;
    getMenu(authorization?: string): Promise<{
        items: {
            id: any;
            name: any;
            description: any;
            price: number;
            isAvailable: boolean;
        }[];
    }>;
    createMenuItem(authorization: string | undefined, body: CreateMenuDto): Promise<{
        id: any;
    }>;
    updateMenuItem(authorization: string | undefined, id: number, body: UpdateMenuDto): Promise<{
        ok: boolean;
    }>;
    deleteMenuItem(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
    }>;
    getOrders(authorization?: string): Promise<{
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
    updateOrderItemStatus(authorization: string | undefined, orderId: number, itemId: number, body: UpdateStatusDto): Promise<{
        ok: boolean;
    }>;
    payOrder(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
    }>;
    clearBillRequest(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
    }>;
    finishOrder(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
    }>;
    getDevices(authorization?: string): Promise<{
        batteryPercent: number;
    }[]>;
    createDevice(authorization: string | undefined, body: CreateDeviceDto): Promise<{
        ok: boolean;
    }>;
    updateDevice(authorization: string | undefined, id: number, body: UpdateDeviceDto): Promise<{
        ok: boolean;
    }>;
    deleteDevice(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
    }>;
    getSettings(authorization?: string): Promise<{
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
    updateSettings(authorization: string | undefined, body: UpdateSettingsDto): Promise<{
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
    logout(authorization: string | undefined): Promise<{
        ok: boolean;
    }>;
    revokeSession(authorization: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    getSubscriptionHistory(authorization?: string): Promise<{
        id: string;
        planName: string;
        startDate: string;
        endDate: string;
        price: string;
        status: string;
        type: string;
    }[]>;
    upgradePlan(authorization: string | undefined, body: UpgradePlanDto): Promise<{
        ok: boolean;
        plan: string;
        expiresAt: string;
    }>;
    getReports(authorization?: string): Promise<{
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
    getOrderHistory(authorization?: string): Promise<{
        id: number;
        tableCode: string;
        checkInTime: string;
        paymentTime: string;
        amount: number;
        transactionId: string;
        paymentMethod: string;
        items: any;
    }[]>;
    getActivityLogs(authorization?: string): Promise<{
        id: number;
        action: string;
        description: string;
        createdAt: string;
        userName: string;
    }[]>;
    getStaff(authorization?: string): Promise<import("pg").QueryResultRow[]>;
    createStaff(authorization: string | undefined, body: CreateStaffDto): Promise<{
        id: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    deleteStaff(authorization: string | undefined, id: string): Promise<{
        ok: boolean;
    }>;
    requestPasswordChange(authorization: string | undefined, body: ChangePasswordRequestDto): Promise<{
        ok: boolean;
    }>;
    verifyPasswordChange(authorization: string | undefined, body: ChangePasswordVerifyDto): Promise<{
        ok: boolean;
    }>;
}
