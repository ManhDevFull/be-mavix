import { DatabaseService } from "./database.service";
import { MailService } from "./mail.service";
import { LoginDto, RefreshDto, RegisterDto, RequestOtpDto } from "./dto/auth.dto";
export declare class AuthService {
    private readonly db;
    private readonly mailService;
    constructor(db: DatabaseService, mailService: MailService);
    requestOtp(input: RequestOtpDto): Promise<{
        deliveryMode: "smtp";
        ok: boolean;
        message: string;
    }>;
    validateOtp(email: string, code: string): Promise<boolean>;
    register(input: RegisterDto): Promise<{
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
            plan: string;
        };
    }>;
    private slugify;
    login(input: LoginDto & {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<{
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
            plan: string;
        };
    }>;
    refresh(input: RefreshDto & {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<{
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
            plan: string;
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
        plan: string;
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
    requestPasswordChangeOtp(authorization: string | undefined, body: {
        currentPassword: string;
    }): Promise<{
        ok: boolean;
    }>;
    verifyPasswordChange(authorization: string | undefined, body: {
        otp: string;
        currentPassword: string;
        newPassword: string;
    }): Promise<{
        ok: boolean;
    }>;
    revokeOtherSessions(authorization?: string): Promise<{
        ok: boolean;
    }>;
    private issueTokens;
    private verifyRefreshToken;
    private hashToken;
    private resolveDeviceName;
    tempSetupAdmin(): Promise<{
        ok: boolean;
        message: string;
    }>;
}
