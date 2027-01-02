import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private fromAddress: string;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST', 'smtp.gmail.com');
    const port = Number(this.config.get<number>('SMTP_PORT', 465));
    const user = this.config.get<string>('SMTP_USER', '');
    const pass = this.config.get<string>('SMTP_PASS', '');

    this.fromAddress =
      this.config.get<string>('SMTP_FROM') ||
      (user ? `"Seva International Pvt. Ltd." <${user}>` : '');

    if (user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log(`SMTP mail transport initialized (${host}:${port})`);
    } else {
      this.logger.warn(
        'SMTP_USER / SMTP_PASS not set in .env — emails will be logged to console until configured.',
      );
    }
  }

  async sendPasswordResetCode(toEmail: string, resetCode: string): Promise<boolean> {
    const subject = 'Password Reset Code — Seva International Pvt. Ltd.';
    const text = [
      `Hello,`,
      ``,
      `Your 6-digit password reset code for Seva International Pvt. Ltd. is:`,
      ``,
      `${resetCode}`,
      ``,
      `This code expires in 15 minutes. If you did not request a password reset, you can safely ignore this email.`,
      ``,
      `Regards,`,
      `Seva International Pvt. Ltd.`,
      `Nagpur, Maharashtra, India`,
    ].join('\n');

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;border:1px solid #E2E8EE;border-radius:12px;">
        <h2 style="color:#102B46;margin:0 0 10px;">Seva International Pvt. Ltd.</h2>
        <p style="color:#1D2B3A;font-size:15px;">Your 6-digit password reset code is:</p>
        <div style="background:#F5F7F9;border:1.5px solid #147D64;border-radius:8px;padding:18px;text-align:center;font-size:32px;font-weight:800;letter-spacing:8px;color:#102B46;margin:18px 0;">
          ${resetCode}
        </div>
        <p style="color:#5B6B7C;font-size:13.5px;">This code is valid for <strong>15 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
      </div>
    `;

    return this.sendMail(toEmail, subject, text, html);
  }

  async sendMail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn(`[MAIL NOT SENT — SMTP NOT CONFIGURED] To: ${to} | Subject: ${subject}\n${text}`);
      return false;
    }
    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to,
        subject,
        text,
        html,
      });
      this.logger.log(`[EMAIL SENT] To: ${to} | Subject: ${subject}`);
      return true;
    } catch (err: any) {
      this.logger.error(`[EMAIL FAILED] To: ${to} | ${err?.message || err}`);
      return false;
    }
  }
}
