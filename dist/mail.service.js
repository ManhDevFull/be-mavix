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
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = require("nodemailer");
const env_1 = require("./env");
let MailService = MailService_1 = class MailService {
    constructor() {
        this.logger = new common_1.Logger(MailService_1.name);
        this.transporter = nodemailer.createTransport({
            host: env_1.appEnv.smtp.host,
            port: env_1.appEnv.smtp.port,
            secure: env_1.appEnv.smtp.port === 465,
            auth: {
                user: env_1.appEnv.smtp.user,
                pass: env_1.appEnv.smtp.pass,
            },
        });
    }
    async sendOtp(email, code) {
        const subject = "[MAVIX] Mã xác thực tài khoản";
        const text = `Mã OTP của bạn là: ${code}. Có hiệu lực trong 5 phút. Vui lòng không chia sẻ mã này với bất kỳ ai.`;
        const html = `
      <div style="margin:0;padding:0;background:#f4f6fb;font-family:Inter,Segoe UI,Arial,sans-serif;color:#111;">
        <div style="max-width:640px;margin:0 auto;padding:32px 18px;">
          <div style="background:#0f2d89;color:#fff;padding:18px 22px;border:2px solid #081a4d;box-shadow:8px 8px 0 #081a4d;">
            <div style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;opacity:.9;">MAVIX Service</div>
            <div style="font-size:28px;font-weight:900;line-height:1.1;margin-top:6px;">Mã OTP xác thực</div>
          </div>

          <div style="background:#fff;border:2px solid #111;box-shadow:8px 8px 0 #111;margin-top:18px;padding:28px 24px;">
            <p style="margin:0 0 14px;font-size:16px;line-height:1.6;">
              Chào bạn, đây là mã xác thực dùng để hoàn tất thao tác đăng ký hoặc xác minh tài khoản trên hệ thống MAVIX.
            </p>

            <div style="margin:22px 0;padding:18px 16px;background:#f7f9ff;border:2px dashed #0f2d89;text-align:center;">
              <div style="font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#0f2d89;margin-bottom:8px;">Mã OTP của bạn</div>
              <div style="font-size:40px;font-weight:900;letter-spacing:10px;color:#111;">${code}</div>
            </div>

            <div style="background:#fff8e7;border-left:5px solid #f2b705;padding:14px 16px;margin:18px 0 0;">
              <p style="margin:0;font-size:14px;line-height:1.7;">
                Mã này có hiệu lực trong <strong>5 phút</strong>. Vui lòng không chia sẻ mã cho bất kỳ ai, kể cả người tự xưng là nhân viên hỗ trợ.
              </p>
            </div>

            <p style="margin:18px 0 0;font-size:13px;line-height:1.7;color:#5b6478;">
              Nếu bạn không yêu cầu mã này, hãy bỏ qua email này. Email được gửi tự động từ ${env_1.appEnv.smtp.from.replace(/</g, "&lt;").replace(/>/g, "&gt;")}.
            </p>
          </div>

          <p style="margin:14px 2px 0;font-size:12px;color:#7c869a;text-align:center;">
            © 2026 MAVIX. All rights reserved.
          </p>
        </div>
      </div>
        `;
        try {
            await this.transporter.sendMail({
                from: env_1.appEnv.smtp.from,
                to: email,
                subject,
                text,
                html,
            });
            return {
                deliveryMode: "smtp"
            };
        }
        catch (error) {
            this.logger.error(`Failed to send OTP to ${email}`, error);
            throw new common_1.BadRequestException("Không thể gửi OTP qua email. Kiểm tra cấu hình SMTP.");
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], MailService);
//# sourceMappingURL=mail.service.js.map