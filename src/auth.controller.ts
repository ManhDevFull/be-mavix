import { Body, Controller, Delete, Get, Headers, Post, Req } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { LoginDto, RefreshDto, RegisterDto, RequestOtpDto } from "./dto/auth.dto";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post("request-otp")
  @Throttle({ auth: { limit: 4, ttl: 60000 } })
  async requestOtp(@Body() body: RequestOtpDto) {
    return this.authService.requestOtp(body);
  }

  @Post("register")
  @Throttle({ auth: { limit: 4, ttl: 60000 } })
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post("login")
  @Throttle({ auth: { limit: 10, ttl: 60000 } })
  async login(
    @Body() body: LoginDto,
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
  @Throttle({ auth: { limit: 20, ttl: 60000 } })
  async refresh(
    @Body() body: RefreshDto,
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

  @Get("setup-admin")
  async setupAdmin() {
    return this.authService.tempSetupAdmin();
  }
}
