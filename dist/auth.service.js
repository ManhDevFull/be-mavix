"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const bcryptjs_1 = require("bcryptjs");
const jwt = require("jsonwebtoken");
const database_service_1 = require("./database.service");
const env_1 = require("./env");
const mail_service_1 = require("./mail.service");
let AuthService = class AuthService {
    constructor(db, mailService) {
        this.db = db;
        this.mailService = mailService;
    }
    async requestOtp(input) {
        const email = input.email;
        const cleanEmail = email.toLowerCase().trim();
        const existingUser = await this.db.query(`select id from users where lower(email) = lower($1) limit 1`, [cleanEmail]);
        if (existingUser.rows.length > 0) {
            throw new common_1.BadRequestException("Email này đã được đăng ký");
        }
        const existing = await this.db.query(`select code, attempts, last_sent_at from otp_requests where email = $1`, [cleanEmail]);
        const now = new Date();
        if (existing.rows.length > 0) {
            const row = existing.rows[0];
            const lastSent = new Date(row.last_sent_at);
            if (now.getTime() - lastSent.getTime() < 60000) {
                throw new common_1.BadRequestException("Vui lòng đợi 1 phút trước khi gửi lại mã mới");
            }
            if (row.attempts >= 5) {
                throw new common_1.BadRequestException("Bạn đã vượt quá số lần yêu cầu mã OTP (tối đa 5 lần)");
            }
        }
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 5);
        await this.db.query(`insert into otp_requests (email, code, attempts, last_sent_at, expires_at)
       values ($1, $2, 1, now(), $3)
       on conflict (email) do update
       set code = $2,
           attempts = otp_requests.attempts + 1,
           last_sent_at = now(),
           expires_at = $3`, [cleanEmail, code, expiresAt.toISOString()]);
        const mailResult = await this.mailService.sendOtp(cleanEmail, code);
        return {
            ok: true,
            message: "Mã OTP đã được gửi",
            ...mailResult
        };
    }
    async validateOtp(email, code) {
        const cleanEmail = email.toLowerCase().trim();
        const result = await this.db.query(`select code, expires_at from otp_requests where email = $1`, [cleanEmail]);
        const row = result.rows[0];
        if (!row)
            throw new common_1.BadRequestException("Không tìm thấy yêu cầu mã OTP");
        if (new Date(row.expires_at) < new Date()) {
            throw new common_1.BadRequestException("Mã OTP đã hết hạn");
        }
        if (row.code !== code) {
            throw new common_1.BadRequestException("Mã OTP không chính xác");
        }
        await this.db.query(`delete from otp_requests where email = $1`, [cleanEmail]);
        return true;
    }
    async register(input) {
        await this.validateOtp(input.email, input.otp);
        const existingUser = await this.db.query(`select id from users where lower(email) = lower($1) limit 1`, [input.email.toLowerCase().trim()]);
        if (existingUser.rows.length > 0) {
            throw new common_1.BadRequestException("Email này đã được đăng ký");
        }
        const { hash } = await Promise.resolve().then(() => require("bcryptjs"));
        const passwordHash = await hash(input.password, 10);
        const userId = (0, crypto_1.randomUUID)();
        await this.db.query(`insert into users (id, email, password_hash, full_name, role)
       values ($1, $2, $3, $4, 'owner')`, [userId, input.email.toLowerCase().trim(), passwordHash, input.restaurantName]);
        const slug = this.slugify(input.restaurantName) + "-" + Math.floor(Math.random() * 1000);
        const fullAddress = [input.address, input.city].filter(Boolean).join(", ");
        const resResult = await this.db.query(`insert into restaurants (owner_id, name, slug, address, phone, plan)
       values ($1, $2, $3, $4, $5, 'free')
       returning id`, [userId, input.restaurantName, slug, fullAddress, input.phone]);
        const restaurantId = resResult.rows[0].id;
        await this.db.query(`insert into restaurant_profiles (restaurant_id, business_type)
       values ($1, $2)`, [restaurantId, input.businessType]);
        const sessionId = (0, crypto_1.randomUUID)();
        await this.db.query(`insert into session_tokens (id, user_id, restaurant_id, refresh_token_hash, expires_at)
       values ($1, $2, $3, '__pending__', now() + interval '7 days')`, [sessionId, userId, restaurantId]);
        const response = await this.issueTokens({
            sessionId,
            userId,
            restaurantId,
            email: input.email,
            role: 'owner',
            fullName: input.restaurantName,
            restaurantName: input.restaurantName,
            restaurantSlug: slug,
            plan: 'free'
        });
        await this.db.query(`insert into activity_logs (restaurant_id, user_id, action, description)
       values ($1, $2, 'register', 'Đăng ký tài khoản và khởi tạo nhà hàng mới')`, [restaurantId, userId]);
        return response;
    }
    slugify(str) {
        return str
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, "")
            .replace(/[\s_-]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }
    async login(input) {
        const userResult = await this.db.query(`select u.id,
              u.email,
              u.password_hash,
              u.full_name,
              u.role,
              r.id as restaurant_id,
              r.name as restaurant_name,
              r.slug as restaurant_slug,
              r.plan
       from users u
       join restaurants r on r.owner_id = u.id
       where lower(u.email) = lower($1)
       limit 1`, [input.email]);
        const user = userResult.rows[0];
        if (!user) {
            throw new common_1.UnauthorizedException("Invalid credentials");
        }
        const passwordMatches = await (0, bcryptjs_1.compare)(input.password, user.password_hash);
        if (!passwordMatches) {
            throw new common_1.UnauthorizedException("Invalid credentials");
        }
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + env_1.appEnv.refreshTokenExpiresInDays);
        const sessionId = (0, crypto_1.randomUUID)();
        await this.db.query(`insert into session_tokens (
         id,
         user_id,
         restaurant_id,
         refresh_token_hash,
         user_agent,
         device_name,
         ip_address,
         expires_at
       )
       values ($1, $2, $3, $4, $5, $6, $7, $8)`, [
            sessionId,
            user.id,
            user.restaurant_id,
            "__pending__",
            input.userAgent ?? null,
            this.resolveDeviceName(input.userAgent),
            input.ipAddress ?? null,
            expiresAt.toISOString()
        ]);
        await this.db.query(`insert into activity_logs (restaurant_id, user_id, action, description, metadata)
       values ($1, $2, 'login', 'Đăng nhập vào hệ thống quản trị', $3)`, [user.restaurant_id, user.id, JSON.stringify({ ip: input.ipAddress, ua: input.userAgent })]);
        return this.issueTokens({
            sessionId,
            userId: user.id,
            restaurantId: user.restaurant_id,
            email: user.email,
            role: user.role,
            fullName: user.full_name,
            restaurantName: user.restaurant_name,
            restaurantSlug: user.restaurant_slug,
            plan: user.plan || "free",
            userAgent: input.userAgent,
            ipAddress: input.ipAddress
        });
    }
    async refresh(input) {
        const payload = this.verifyRefreshToken(input.refreshToken);
        const hashed = this.hashToken(input.refreshToken);
        const sessionResult = await this.db.query(`select st.id,
              st.user_id,
              st.restaurant_id,
              u.email,
              u.full_name,
              u.role,
              r.name as restaurant_name,
              r.slug as restaurant_slug,
              r.plan,
              st.expires_at,
              st.revoked_at
       from session_tokens st
       join users u on u.id = st.user_id
       join restaurants r on r.id = st.restaurant_id
       where st.id = $1
         and st.refresh_token_hash = $2
       limit 1`, [payload.sessionId, hashed]);
        const session = sessionResult.rows[0];
        if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
            throw new common_1.UnauthorizedException("Session expired");
        }
        return this.issueTokens({
            sessionId: session.id,
            userId: session.user_id,
            restaurantId: session.restaurant_id,
            email: session.email,
            role: session.role,
            fullName: session.full_name,
            restaurantName: session.restaurant_name,
            restaurantSlug: session.restaurant_slug,
            plan: session.plan || "free",
            userAgent: input.userAgent,
            ipAddress: input.ipAddress
        });
    }
    async requireUser(authorization) {
        if (!authorization?.startsWith("Bearer ")) {
            throw new common_1.UnauthorizedException("Missing access token");
        }
        const token = authorization.slice("Bearer ".length);
        let payload;
        try {
            payload = jwt.verify(token, env_1.appEnv.jwtAccessSecret);
        }
        catch {
            throw new common_1.UnauthorizedException("Invalid access token");
        }
        const sessionResult = await this.db.query(`select st.id,
              st.revoked_at,
              st.expires_at,
              u.email,
              u.full_name,
              u.role,
              r.id as restaurant_id,
              r.name as restaurant_name,
              r.slug as restaurant_slug,
              r.plan
       from session_tokens st
       join users u on u.id = st.user_id
       join restaurants r on r.id = st.restaurant_id
       where st.id = $1
         and st.user_id = $2
       limit 1`, [payload.sessionId, payload.sub]);
        const session = sessionResult.rows[0];
        if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
            throw new common_1.UnauthorizedException("Session expired");
        }
        return {
            userId: payload.sub,
            sessionId: payload.sessionId,
            email: session.email,
            fullName: session.full_name,
            role: session.role,
            restaurantId: session.restaurant_id,
            restaurantName: session.restaurant_name,
            restaurantSlug: session.restaurant_slug,
            plan: session.plan || "free"
        };
    }
    async listSessions(authorization) {
        const current = await this.requireUser(authorization);
        const result = await this.db.query(`select id, device_name, user_agent, ip_address, created_at, last_used_at, expires_at, revoked_at
       from session_tokens
       where user_id = $1
         and restaurant_id = $2
         and revoked_at is null
       order by last_used_at desc`, [current.userId, current.restaurantId]);
        return {
            currentSessionId: current.sessionId,
            sessions: result.rows
        };
    }
    async revokeSession(authorization, sessionId) {
        const current = await this.requireUser(authorization);
        await this.db.query(`update session_tokens
       set revoked_at = now()
       where id = $1
         and user_id = $2`, [sessionId, current.userId]);
        return { ok: true };
    }
    async requestPasswordChangeOtp(authorization, body) {
        const current = await this.requireUser(authorization);
        const user = await this.db.query(`select password_hash from users where id = $1`, [current.userId]);
        const isValid = await (0, bcryptjs_1.compare)(body.currentPassword, user.rows[0].password_hash);
        if (!isValid)
            throw new common_1.BadRequestException("Mật khẩu hiện tại không chính xác");
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 5);
        await this.db.query(`insert into otp_requests (email, code, attempts, last_sent_at, expires_at)
       values ($1, $2, 1, now(), $3)
       on conflict (email) 
       do update set code = $2, attempts = 1, last_sent_at = now(), expires_at = $3`, [current.email, code, expiresAt]);
        await this.mailService.sendOtp(current.email, code);
        return { ok: true };
    }
    async verifyPasswordChange(authorization, body) {
        const current = await this.requireUser(authorization);
        const otp = await this.db.query(`select code, expires_at from otp_requests where email = $1`, [current.email]);
        if (otp.rows.length === 0 || otp.rows[0].code !== body.otp) {
            throw new common_1.BadRequestException("Mã OTP không chính xác");
        }
        if (new Date(otp.rows[0].expires_at) < new Date()) {
            throw new common_1.BadRequestException("Mã OTP đã hết hạn");
        }
        const user = await this.db.query(`select password_hash from users where id = $1`, [current.userId]);
        const isValid = await (0, bcryptjs_1.compare)(body.currentPassword, user.rows[0].password_hash);
        if (!isValid)
            throw new common_1.BadRequestException("Xác thực thất bại");
        const { hash } = await Promise.resolve().then(() => require("bcryptjs"));
        const passwordHash = await hash(body.newPassword, 10);
        await this.db.query(`update users set password_hash = $2, updated_at = now() where id = $1`, [current.userId, passwordHash]);
        await this.db.query(`insert into activity_logs (restaurant_id, user_id, action, description)
       values ($1, $2, 'change_password', 'Thay đổi mật khẩu tài khoản')`, [current.restaurantId, current.userId]);
        await this.db.query(`delete from otp_requests where email = $1`, [current.email]);
        return { ok: true };
    }
    async revokeOtherSessions(authorization) {
        const current = await this.requireUser(authorization);
        await this.db.query(`update session_tokens
       set revoked_at = now()
       where user_id = $1
         and id <> $2
         and revoked_at is null`, [current.userId, current.sessionId]);
        return { ok: true };
    }
    async issueTokens(input) {
        const accessPayload = {
            sub: input.userId,
            restaurantId: input.restaurantId,
            sessionId: input.sessionId,
            email: input.email,
            role: input.role
        };
        const accessToken = jwt.sign(accessPayload, env_1.appEnv.jwtAccessSecret, {
            expiresIn: env_1.appEnv.accessTokenExpiresIn
        });
        const refreshToken = jwt.sign(accessPayload, env_1.appEnv.jwtRefreshSecret, {
            expiresIn: `${env_1.appEnv.refreshTokenExpiresInDays}d`
        });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + env_1.appEnv.refreshTokenExpiresInDays);
        await this.db.query(`update session_tokens
       set refresh_token_hash = $2,
           user_agent = $3,
           device_name = $4,
           ip_address = $5,
           last_used_at = now(),
           expires_at = $6
       where id = $1`, [
            input.sessionId,
            this.hashToken(refreshToken),
            input.userAgent ?? null,
            this.resolveDeviceName(input.userAgent),
            input.ipAddress ?? null,
            expiresAt.toISOString()
        ]);
        return {
            accessToken,
            refreshToken,
            expiresIn: env_1.appEnv.accessTokenExpiresIn,
            user: {
                id: input.userId,
                email: input.email,
                fullName: input.fullName,
                role: input.role
            },
            restaurant: {
                id: input.restaurantId,
                name: input.restaurantName,
                slug: input.restaurantSlug,
                plan: input.plan
            }
        };
    }
    verifyRefreshToken(token) {
        try {
            return jwt.verify(token, env_1.appEnv.jwtRefreshSecret);
        }
        catch {
            throw new common_1.UnauthorizedException("Invalid refresh token");
        }
    }
    hashToken(token) {
        return (0, crypto_1.createHash)("sha256").update(token).digest("hex");
    }
    resolveDeviceName(userAgent) {
        if (!userAgent) {
            return "Unknown device";
        }
        if (userAgent.includes("Mobile")) {
            return "Mobile browser";
        }
        if (userAgent.includes("Firefox")) {
            return "Firefox browser";
        }
        if (userAgent.includes("Chrome")) {
            return "Chrome browser";
        }
        return "Browser session";
    }
    async tempSetupAdmin() {
        const users = await this.db.query('SELECT id, email FROM users ORDER BY created_at ASC LIMIT 1');
        if (users.rows[0]) {
            await this.db.query("UPDATE users SET role = 's_super_admin', is_system_user = true WHERE id = $1", [users.rows[0].id]);
        }
        await this.db.query(`
      INSERT INTO system_plans (name, price_monthly, max_tables, max_devices, max_staff, features) 
      VALUES 
        ('Gói Dùng Thử', 0, 10, 5, 3, '["Menu điện tử", "Gọi món realtime"]'), 
        ('Gói Chuyên Nghiệp', 299000, 50, 20, 10, '["Menu điện tử", "Gọi món realtime", "Báo cáo doanh thu", "Quản lý kho"]')
      ON CONFLICT DO NOTHING;
    `);
        return { ok: true, message: `User ${users.rows[0]?.email} is now S-Super Admin` };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        mail_service_1.MailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map