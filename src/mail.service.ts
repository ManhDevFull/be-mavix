import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import { appEnv } from "./env";

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private readonly transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: appEnv.smtp.host,
            port: appEnv.smtp.port,
            secure: appEnv.smtp.port === 465,
            auth: {
                user: appEnv.smtp.user,
                pass: appEnv.smtp.pass,
            },
        });
    }

    async sendOtp(email: string, code: string) {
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
              Nếu bạn không yêu cầu mã này, hãy bỏ qua email này. Email được gửi tự động từ MAVIX Service &lt;ntmanh@ntmanh.io.vn&gt;.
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
                from: appEnv.smtp.from,
                to: email,
                subject,
                text,
                html,
            });
            return {
                deliveryMode: "smtp" as const
            };
        } catch (error) {
            this.logger.error(`Failed to send OTP to ${email}`, error as Error);
            throw new BadRequestException("Không thể gửi OTP qua email. Kiểm tra cấu hình SMTP.");
        }
    }
}
