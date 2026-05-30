import { Injectable, UnauthorizedException } from "@nestjs/common";
import { createHash, randomUUID } from "crypto";
import { compare } from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { SignOptions } from "jsonwebtoken";
import { DatabaseService } from "./database.service";
import { appEnv } from "./env";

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
  userAgent?: string;
  ipAddress?: string;
};

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  async login(input: LoginInput) {
    const userResult = await this.db.query<{
      id: string;
      email: string;
      password_hash: string;
      full_name: string;
      role: string;
      restaurant_id: number;
      restaurant_name: string;
      restaurant_slug: string;
    }>(
      `select u.id,
              u.email,
              u.password_hash,
              u.full_name,
              u.role,
              r.id as restaurant_id,
              r.name as restaurant_name,
              r.slug as restaurant_slug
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

    return this.issueTokens({
      sessionId,
      userId: user.id,
      restaurantId: user.restaurant_id,
      email: user.email,
      role: user.role,
      fullName: user.full_name,
      restaurantName: user.restaurant_name,
      restaurantSlug: user.restaurant_slug,
      userAgent: input.userAgent,
      ipAddress: input.ipAddress
    });
  }

  async refresh(input: RefreshInput) {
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
    }>(
      `select st.id,
              st.revoked_at,
              st.expires_at,
              u.email,
              u.full_name,
              u.role,
              r.id as restaurant_id,
              r.name as restaurant_name,
              r.slug as restaurant_slug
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
      restaurantSlug: session.restaurant_slug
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
        slug: input.restaurantSlug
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
}
