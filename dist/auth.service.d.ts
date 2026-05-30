import { DatabaseService } from "./database.service";
type LoginInput = {
    email: string;
    password: string;
    userAgent?: string;
    ipAddress?: string;
};
type RefreshInput = {
    refreshToken: string;
    userAgent?: string;
    ipAddress?: string;
};
export declare class AuthService {
    private readonly db;
    constructor(db: DatabaseService);
    login(input: LoginInput): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: string;
        };
        restaurant: {
            id: number;
            name: string;
            slug: string;
        };
    }>;
    refresh(input: RefreshInput): Promise<{
        accessToken: string;
        refreshToken: string;
        expiresIn: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            role: string;
        };
        restaurant: {
            id: number;
            name: string;
            slug: string;
        };
    }>;
    requireUser(authorization?: string): Promise<{
        userId: string;
        sessionId: string;
        email: string;
        fullName: string;
        role: string;
        restaurantId: number;
        restaurantName: string;
        restaurantSlug: string;
    }>;
    listSessions(authorization?: string): Promise<{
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
    revokeSession(authorization: string | undefined, sessionId: string): Promise<{
        ok: boolean;
    }>;
    revokeOtherSessions(authorization?: string): Promise<{
        ok: boolean;
    }>;
    private issueTokens;
    private verifyRefreshToken;
    private hashToken;
    private resolveDeviceName;
}
export {};
