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
let AuthService = class AuthService {
    constructor(db) {
        this.db = db;
    }
    async login(input) {
        const userResult = await this.db.query(`select u.id,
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
              r.slug as restaurant_slug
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
            restaurantSlug: session.restaurant_slug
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
                slug: input.restaurantSlug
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], AuthService);
//# sourceMappingURL=auth.service.js.map