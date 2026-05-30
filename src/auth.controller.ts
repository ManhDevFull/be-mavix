import { Body, Controller, Delete, Get, Headers, Post, Req } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  async login(
    @Body() body: { email: string; password: string },
    @Req()
    request: {
      headers: Record<string, string | string[] | undefined>;
      ip?: string;
    }
  ) {
    return this.authService.login({
      email: body.email,
      password: body.password,
      userAgent: Array.isArray(request.headers["user-agent"])
        ? request.headers["user-agent"][0]
        : request.headers["user-agent"],
      ipAddress: request.ip
    });
  }

  @Post("refresh")
  async refresh(
    @Body() body: { refreshToken: string },
    @Req()
    request: {
      headers: Record<string, string | string[] | undefined>;
      ip?: string;
    }
  ) {
    return this.authService.refresh({
      refreshToken: body.refreshToken,
      userAgent: Array.isArray(request.headers["user-agent"])
        ? request.headers["user-agent"][0]
        : request.headers["user-agent"],
      ipAddress: request.ip
    });
  }

  @Get("sessions")
  async getSessions(@Headers("authorization") authorization?: string) {
    return this.authService.listSessions(authorization);
  }

  @Delete("sessions/others")
  async revokeOthers(@Headers("authorization") authorization?: string) {
    return this.authService.revokeOtherSessions(authorization);
  }
}
