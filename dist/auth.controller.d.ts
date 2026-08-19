import { LoginDto, RefreshDto, RegisterDto, RequestOtpDto } from "./dto/auth.dto";
import { AuthService } from "./auth.service";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    requestOtp(body: RequestOtpDto): Promise<{
        deliveryMode: "smtp";
        ok: boolean;
        message: string;
    }>;
    register(body: RegisterDto): Promise<{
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
    login(body: LoginDto, request: {
        headers: Record<string, string | string[] | undefined>;
        ip?: string;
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
    refresh(body: RefreshDto, request: {
        headers: Record<string, string | string[] | undefined>;
        ip?: string;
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
    getSessions(authorization?: string): Promise<{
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
    revokeOthers(authorization?: string): Promise<{
        ok: boolean;
    }>;
    setupAdmin(): Promise<{
        ok: boolean;
        message: string;
    }>;
}
