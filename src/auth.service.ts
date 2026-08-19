import { Injectable, UnauthorizedException, BadRequestException } from "@nestjs/common";
import { createHash, randomUUID } from "crypto";
import { compare } from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { SignOptions } from "jsonwebtoken";
import { DatabaseService } from "./database.service";
import { appEnv } from "./env";
import { MailService } from "./mail.service";
import { LoginDto, RefreshDto, RegisterDto, RequestOtpDto } from "./dto/auth.dto";

type JwtPayload = {
  sub: string;
  restaurantId: number;
  sessionId: string;
  email: string;
  role: string;
};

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

type SessionIssueInput = {
  sessionId: string;
  userId: string;
  restaurantId: number;
  email: string;
  role: string;
  fullName: string;
  restaurantName: string;
  restaurantSlug: string;
  plan: string;
  userAgent?: string;
  ipAddress?: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly mailService: MailService
  ) { }

  async requestOtp(input: RequestOtpDto) {
    const email = input.email;
    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await this.db.query<{ id: string }>(
      `select id from users where lower(email) = lower($1) limit 1`,
      [cleanEmail]
    );

    if (existingUser.rows.length > 0) {
      throw new BadRequestException("Email này đã được đăng ký");
    }

    // 1. Check existing request
    const existing = await this.db.query<{
      code: string;
      attempts: number;
      last_sent_at: string;
    }>(
      `select code, attempts, last_sent_at from otp_requests where email = $1`,
      [cleanEmail]
    );

    const now = new Date();

    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      const lastSent = new Date(row.last_sent_at);

      // Check 1 minute cooldown
      if (now.getTime() - lastSent.getTime() < 60000) {
        throw new BadRequestException("Vui lòng đợi 1 phút trước khi gửi lại mã mới");
      }

      // Check max 5 attempts
      if (row.attempts >= 5) {
        throw new BadRequestException("Bạn đã vượt quá số lần yêu cầu mã OTP (tối đa 5 lần)");
      }
    }

    // 2. Generate new OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);

    // 3. Upsert into DB
    await this.db.query(
      `insert into otp_requests (email, code, attempts, last_sent_at, expires_at)
       values ($1, $2, 1, now(), $3)
       on conflict (email) do update
       set code = $2,
           attempts = otp_requests.attempts + 1,
           last_sent_at = now(),
           expires_at = $3`,
      [cleanEmail, code, expiresAt.toISOString()]
    );

    // 4. Send Email
    const mailResult = await this.mailService.sendOtp(cleanEmail, code);

    return {
      ok: true,
      message: "Mã OTP đã được gửi",
      ...mailResult
    };
  }

  async validateOtp(email: string, code: string) {
    const cleanEmail = email.toLowerCase().trim();
    const result = await this.db.query<{ code: string; expires_at: string }>(
      `select code, expires_at from otp_requests where email = $1`,
      [cleanEmail]
    );

    const row = result.rows[0];
    if (!row) throw new BadRequestException("Không tìm thấy yêu cầu mã OTP");

    if (new Date(row.expires_at) < new Date()) {
      throw new BadRequestException("Mã OTP đã hết hạn");
    }

    if (row.code !== code) {
      throw new BadRequestException("Mã OTP không chính xác");
    }

    // Success -> Delete OTP to prevent reuse
    await this.db.query(`delete from otp_requests where email = $1`, [cleanEmail]);
    return true;
  }

  async register(input: RegisterDto) {
    // 1. Validate OTP
    await this.validateOtp(input.email, input.otp);

    const existingUser = await this.db.query<{ id: string }>(
      `select id from users where lower(email) = lower($1) limit 1`,
      [input.email.toLowerCase().trim()]
    );

    if (existingUser.rows.length > 0) {
      throw new BadRequestException("Email này đã được đăng ký");
    }

    // 2. Hash Password
    const { hash } = await import("bcryptjs");
    const passwordHash = await hash(input.password, 10);

    // 3. Create User
    const userId = randomUUID();
    await this.db.query(
      `insert into users (id, email, password_hash, full_name, role)
       values ($1, $2, $3, $4, 'owner')`,
      [userId, input.email.toLowerCase().trim(), passwordHash, input.restaurantName]
    );

    // 4. Create Restaurant
    const slug = this.slugify(input.restaurantName) + "-" + Math.floor(Math.random() * 1000);
    const fullAddress = [input.address, input.city].filter(Boolean).join(", ");
    const resResult = await this.db.query<{ id: number }>(
      `insert into restaurants (owner_id, name, slug, address, phone, plan)
       values ($1, $2, $3, $4, $5, 'free')
       returning id`,
      [userId, input.restaurantName, slug, fullAddress, input.phone]
    );
    const restaurantId = resResult.rows[0].id;

    // 5. Create Profile
    await this.db.query(
      `insert into restaurant_profiles (restaurant_id, business_type)
       values ($1, $2)`,
      [restaurantId, input.businessType]
    );

    // 6. Issue Tokens (Auto-login)
    const sessionId = randomUUID();
    await this.db.query(
      `insert into session_tokens (id, user_id, restaurant_id, refresh_token_hash, expires_at)
       values ($1, $2, $3, '__pending__', now() + interval '7 days')`,
      [sessionId, userId, restaurantId]
    );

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

    await this.db.query(
      `insert into activity_logs (restaurant_id, user_id, action, description)
       values ($1, $2, 'register', 'Đăng ký tài khoản và khởi tạo nhà hàng mới')`,
      [restaurantId, userId]
    );

    return response;
  }

  private slugify(str: string) {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  async login(input: LoginDto & { userAgent?: string; ipAddress?: string }) {
    const userResult = await this.db.query<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: string;
      restaurant_id: number;
      restaurant_name: string;
      restaurant_slug: string;
      plan: string;
    }>(
      `select u.id,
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
       limit 1`,
      [input.email]
    );

    const user = userResult.rows[0];

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const passwordMatches = await compare(input.password, user.password_hash);

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + appEnv.refreshTokenExpiresInDays);

    const sessionId = randomUUID();

    await this.db.query(
      `insert into session_tokens (
         id,
         user_id,
         restaurant_id,
         refresh_token_hash,
         user_agent,
         device_name,
         ip_address,
         expires_at
       )
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        sessionId,
        user.id,
        user.restaurant_id,
        "__pending__",
        input.userAgent ?? null,
        this.resolveDeviceName(input.userAgent),
        input.ipAddress ?? null,
        expiresAt.toISOString()
      ]
    );

    await this.db.query(
      `insert into activity_logs (restaurant_id, user_id, action, description, metadata)
       values ($1, $2, 'login', 'Đăng nhập vào hệ thống quản trị', $3)`,
      [user.restaurant_id, user.id, JSON.stringify({ ip: input.ipAddress, ua: input.userAgent })]
    );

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

  async refresh(input: RefreshDto & { userAgent?: string; ipAddress?: string }) {
    const payload = this.verifyRefreshToken(input.refreshToken);
    const hashed = this.hashToken(input.refreshToken);

    const sessionResult = await this.db.query<{
      id: string;
      user_id: string;
      restaurant_id: number;
      email: string;
      full_name: string;
      role: string;
      restaurant_name: string;
      restaurant_slug: string;
      plan: string;
      expires_at: string;
      revoked_at: string | null;
    }>(
      `select st.id,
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
       limit 1`,
      [payload.sessionId, hashed]
    );

    const session = sessionResult.rows[0];

    if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
      throw new UnauthorizedException("Session expired");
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

  async requireUser(authorization?: string) {
    if (!authorization?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing access token");
    }

    const token = authorization.slice("Bearer ".length);
    let payload: JwtPayload;

    try {
      payload = jwt.verify(token, appEnv.jwtAccessSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedException("Invalid access token");
    }

    const sessionResult = await this.db.query<{
      id: string;
      revoked_at: string | null;
      expires_at: string;
      email: string;
      full_name: string;
      role: string;
      restaurant_id: number;
      restaurant_name: string;
      restaurant_slug: string;
      plan: string;
    }>(
      `select st.id,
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
       limit 1`,
      [payload.sessionId, payload.sub]
    );

    const session = sessionResult.rows[0];

    if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
      throw new UnauthorizedException("Session expired");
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

  async listSessions(authorization?: string) {
    const current = await this.requireUser(authorization);
    const result = await this.db.query<{
      id: string;
      device_name: string | null;
      user_agent: string | null;
      ip_address: string | null;
      created_at: string;
      last_used_at: string;
      expires_at: string;
      revoked_at: string | null;
    }>(
      `select id, device_name, user_agent, ip_address, created_at, last_used_at, expires_at, revoked_at
       from session_tokens
       where user_id = $1
         and restaurant_id = $2
         and revoked_at is null
       order by last_used_at desc`,
      [current.userId, current.restaurantId]
    );

    return {
      currentSessionId: current.sessionId,
      sessions: result.rows
    };
  }

  async revokeSession(authorization: string | undefined, sessionId: string) {
    const current = await this.requireUser(authorization);
    await this.db.query(
      `update session_tokens
       set revoked_at = now()
       where id = $1
         and user_id = $2`,
      [sessionId, current.userId]
    );
    return { ok: true };
  }

  async requestPasswordChangeOtp(authorization: string | undefined, body: { currentPassword: string }) {
    const current = await this.requireUser(authorization);

    // 1. Verify current password
    const user = await this.db.query<{ password_hash: string }>(
      `select password_hash from users where id = $1`,
      [current.userId]
    );

    const isValid = await compare(body.currentPassword, user.rows[0].password_hash);
    if (!isValid) throw new BadRequestException("Mật khẩu hiện tại không chính xác");

    // 2. Generate and Send OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);

    await this.db.query(
      `insert into otp_requests (email, code, attempts, last_sent_at, expires_at)
       values ($1, $2, 1, now(), $3)
       on conflict (email) 
       do update set code = $2, attempts = 1, last_sent_at = now(), expires_at = $3`,
      [current.email, code, expiresAt]
    );

    await this.mailService.sendOtp(current.email, code);
    return { ok: true };
  }

  async verifyPasswordChange(authorization: string | undefined, body: { otp: string; currentPassword: string; newPassword: string }) {
    const current = await this.requireUser(authorization);

    // 1. Verify OTP
    const otp = await this.db.query<{ code: string; expires_at: string }>(
      `select code, expires_at from otp_requests where email = $1`,
      [current.email]
    );

    if (otp.rows.length === 0 || otp.rows[0].code !== body.otp) {
      throw new BadRequestException("Mã OTP không chính xác");
    }

    if (new Date(otp.rows[0].expires_at) < new Date()) {
      throw new BadRequestException("Mã OTP đã hết hạn");
    }

    // 2. Verify current password again
    const user = await this.db.query<{ password_hash: string }>(
      `select password_hash from users where id = $1`,
      [current.userId]
    );

    const isValid = await compare(body.currentPassword, user.rows[0].password_hash);
    if (!isValid) throw new BadRequestException("Xác thực thất bại");

    // 3. Update password
    const { hash } = await import("bcryptjs");
    const passwordHash = await hash(body.newPassword, 10);

    await this.db.query(
      `update users set password_hash = $2, updated_at = now() where id = $1`,
      [current.userId, passwordHash]
    );

    // 4. Log activity
    await this.db.query(
      `insert into activity_logs (restaurant_id, user_id, action, description)
       values ($1, $2, 'change_password', 'Thay đổi mật khẩu tài khoản')`,
      [current.restaurantId, current.userId]
    );

    // 5. Clean up OTP
    await this.db.query(`delete from otp_requests where email = $1`, [current.email]);

    return { ok: true };
  }


  async revokeOtherSessions(authorization?: string) {
    const current = await this.requireUser(authorization);
    await this.db.query(
      `update session_tokens
       set revoked_at = now()
       where user_id = $1
         and id <> $2
         and revoked_at is null`,
      [current.userId, current.sessionId]
    );
    return { ok: true };
  }

  private async issueTokens(input: SessionIssueInput) {
    const accessPayload: JwtPayload = {
      sub: input.userId,
      restaurantId: input.restaurantId,
      sessionId: input.sessionId,
      email: input.email,
      role: input.role
    };

    const accessToken = jwt.sign(accessPayload, appEnv.jwtAccessSecret, {
      expiresIn: appEnv.accessTokenExpiresIn as SignOptions["expiresIn"]
    });

    const refreshToken = jwt.sign(accessPayload, appEnv.jwtRefreshSecret, {
      expiresIn: `${appEnv.refreshTokenExpiresInDays}d` as SignOptions["expiresIn"]
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + appEnv.refreshTokenExpiresInDays);

    await this.db.query(
      `update session_tokens
       set refresh_token_hash = $2,
           user_agent = $3,
           device_name = $4,
           ip_address = $5,
           last_used_at = now(),
           expires_at = $6
       where id = $1`,
      [
        input.sessionId,
        this.hashToken(refreshToken),
        input.userAgent ?? null,
        this.resolveDeviceName(input.userAgent),
        input.ipAddress ?? null,
        expiresAt.toISOString()
      ]
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: appEnv.accessTokenExpiresIn,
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

  private verifyRefreshToken(token: string) {
    try {
      return jwt.verify(token, appEnv.jwtRefreshSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  private hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  private resolveDeviceName(userAgent?: string) {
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
    // 1. Promote first user
    const users = await this.db.query('SELECT id, email FROM users ORDER BY created_at ASC LIMIT 1');
    if (users.rows[0]) {
      await this.db.query(
        "UPDATE users SET role = 's_super_admin', is_system_user = true WHERE id = $1",
        [users.rows[0].id]
      );
    }

    // 2. Add sample plans
    await this.db.query(`
      INSERT INTO system_plans (name, price_monthly, max_tables, max_devices, max_staff, features) 
      VALUES 
        ('Gói Dùng Thử', 0, 10, 5, 3, '["Menu điện tử", "Gọi món realtime"]'), 
        ('Gói Chuyên Nghiệp', 299000, 50, 20, 10, '["Menu điện tử", "Gọi món realtime", "Báo cáo doanh thu", "Quản lý kho"]')
      ON CONFLICT DO NOTHING;
    `);

    return { ok: true, message: `User ${users.rows[0]?.email} is now S-Super Admin` };
  }
}
