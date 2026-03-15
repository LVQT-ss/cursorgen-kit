import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { Transporter } from "nodemailer";

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private readonly isEnabled: boolean;

  constructor(private configService: ConfigService) {
    const smtpHost = this.configService.get<string>("SMTP_HOST");
    const smtpUser = this.configService.get<string>("SMTP_USER");
    const smtpPass = this.configService.get<string>("SMTP_PASS");

    this.isEnabled = !!(smtpHost && smtpUser && smtpPass);

    if (this.isEnabled) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: this.configService.get<number>("SMTP_PORT") || 587,
        secure: false, // true for 465, false for 587
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      this.logger.log("Mail service initialized with SMTP");
    } else {
      this.logger.warn(
        "Mail service disabled - SMTP credentials not configured",
      );
    }
  }

  async sendMail(options: SendMailOptions): Promise<boolean> {
    if (!this.isEnabled || !this.transporter) {
      this.logger.warn(`Mail not sent (disabled): ${options.subject}`);
      return false;
    }

    try {
      const fromName =
        this.configService.get<string>("SMTP_FROM_NAME") || "KeyHay";
      const fromEmail = this.configService.get<string>("SMTP_USER");

      await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`Email sent: ${options.subject} -> ${options.to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
      return false;
    }
  }

  // =============================================
  // ORDER EMAILS
  // =============================================

  async sendOrderCreatedEmail(
    email: string,
    data: {
      orderNumber: string;
      total: string;
      itemCount: number;
      locale?: string;
    },
  ): Promise<boolean> {
    const isVi = data.locale === "vi";

    return this.sendMail({
      to: email,
      subject: isVi
        ? `[KeyHay] Đơn hàng ${data.orderNumber} đã được tạo`
        : `[KeyHay] Order ${data.orderNumber} Created`,
      html: this.getOrderCreatedTemplate(data, isVi),
    });
  }

  async sendPaymentSuccessEmail(
    email: string,
    data: {
      orderNumber: string;
      total: string;
      paymentMethod: string;
      locale?: string;
    },
  ): Promise<boolean> {
    const isVi = data.locale === "vi";

    return this.sendMail({
      to: email,
      subject: isVi
        ? `[KeyHay] Thanh toán thành công - ${data.orderNumber}`
        : `[KeyHay] Payment Successful - ${data.orderNumber}`,
      html: this.getPaymentSuccessTemplate(data, isVi),
    });
  }

  async sendOrderCompletedEmail(
    email: string,
    data: {
      orderNumber: string;
      locale?: string;
      items?: Array<{
        productName: string;
        productSku: string;
        accounts: Array<{
          username: string;
          password: string;
          extraInfo?: string | null;
        }>;
      }>;
    },
  ): Promise<boolean> {
    const isVi = data.locale === "vi";
    const brandName =
      this.configService.get<string>("SMTP_FROM_NAME") || "DailyAcc247";

    return this.sendMail({
      to: email,
      subject: isVi
        ? `[${brandName}] Đơn hàng ${data.orderNumber} đã giao — Tài khoản kèm theo`
        : `[${brandName}] Order ${data.orderNumber} Delivered — Accounts Included`,
      html: this.getOrderCompletedTemplate(data, isVi),
    });
  }

  async sendRefundProcessedEmail(
    email: string,
    data: {
      orderNumber: string;
      refundAmount: string;
      locale?: string;
    },
  ): Promise<boolean> {
    const isVi = data.locale === "vi";

    return this.sendMail({
      to: email,
      subject: isVi
        ? `[KeyHay] Hoàn tiền đã xử lý - ${data.orderNumber}`
        : `[KeyHay] Refund Processed - ${data.orderNumber}`,
      html: this.getRefundTemplate(data, isVi),
    });
  }

  // =============================================
  // EMAIL TEMPLATES
  // =============================================

  private getBaseTemplate(content: string, isVi: boolean): string {
    const brandName =
      this.configService.get<string>("SMTP_FROM_NAME") || "DailyAcc247";
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
    .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 24px; }
    .content { padding: 30px; color: #333; line-height: 1.6; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
    .btn { display: inline-block; padding: 12px 24px; background: #6366f1; color: #fff; text-decoration: none; border-radius: 6px; margin: 10px 0; }
    .highlight { background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
    .order-number { font-size: 18px; font-weight: bold; color: #6366f1; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎮 ${brandName}</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>${isVi ? `Cảm ơn bạn đã mua sắm tại ${brandName}!` : `Thank you for shopping at ${brandName}!`}</p>
      <p>© 2026 ${brandName}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private getOrderCreatedTemplate(
    data: { orderNumber: string; total: string; itemCount: number },
    isVi: boolean,
  ): string {
    const content = isVi
      ? `
      <h2>Đơn hàng đã được tạo!</h2>
      <div class="highlight">
        <p>Mã đơn hàng: <span class="order-number">${data.orderNumber}</span></p>
        <p>Số sản phẩm: ${data.itemCount}</p>
        <p>Tổng tiền: <strong>${data.total}</strong></p>
      </div>
      <p>Vui lòng hoàn tất thanh toán để nhận tài khoản.</p>
      <a href="https://KeyHay.com/orders" class="btn">Xem đơn hàng</a>
    `
      : `
      <h2>Order Created!</h2>
      <div class="highlight">
        <p>Order Number: <span class="order-number">${data.orderNumber}</span></p>
        <p>Items: ${data.itemCount}</p>
        <p>Total: <strong>${data.total}</strong></p>
      </div>
      <p>Please complete your payment to receive your accounts.</p>
      <a href="https://KeyHay.com/orders" class="btn">View Order</a>
    `;
    return this.getBaseTemplate(content, isVi);
  }

  private getPaymentSuccessTemplate(
    data: { orderNumber: string; total: string; paymentMethod: string },
    isVi: boolean,
  ): string {
    const content = isVi
      ? `
      <h2>✅ Thanh toán thành công!</h2>
      <div class="highlight">
        <p>Mã đơn hàng: <span class="order-number">${data.orderNumber}</span></p>
        <p>Số tiền: <strong>${data.total}</strong></p>
        <p>Phương thức: ${data.paymentMethod}</p>
      </div>
      <p>Đơn hàng của bạn đang được xử lý. Bạn sẽ nhận được tài khoản trong giây lát.</p>
      <a href="https://KeyHay.com/orders" class="btn">Xem đơn hàng</a>
    `
      : `
      <h2>✅ Payment Successful!</h2>
      <div class="highlight">
        <p>Order Number: <span class="order-number">${data.orderNumber}</span></p>
        <p>Amount: <strong>${data.total}</strong></p>
        <p>Method: ${data.paymentMethod}</p>
      </div>
      <p>Your order is being processed. You will receive your accounts shortly.</p>
      <a href="https://KeyHay.com/orders" class="btn">View Order</a>
    `;
    return this.getBaseTemplate(content, isVi);
  }

  private getOrderCompletedTemplate(
    data: {
      orderNumber: string;
      items?: Array<{
        productName: string;
        productSku: string;
        accounts: Array<{
          username: string;
          password: string;
          extraInfo?: string | null;
        }>;
      }>;
    },
    isVi: boolean,
  ): string {
    const frontendUrl =
      this.configService.get<string>("FRONTEND_URL") ||
      "https://dailyacc247.com";
    const base = frontendUrl.replace(/\/$/, "");
    const ordersUrl = `${base}/vi/orders`; // default locale

    let itemsHtml = "";
    if (data.items && data.items.length > 0) {
      itemsHtml = data.items
        .map(
          (item) => `
        <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #6366f1;">
          <p style="margin: 0 0 10px 0; font-weight: 600; color: #1e293b;">${item.productName}</p>
          ${item.accounts
            .map(
              (acc, idx) => `
            <div style="margin-top: 10px; padding: 12px; background: #fff; border-radius: 6px; font-family: monospace; font-size: 14px;">
              ${item.accounts.length > 1 ? `<p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">${isVi ? "Tài khoản" : "Account"} ${idx + 1}</p>` : ""}
              <p style="margin: 4px 0;"><strong>${isVi ? "Tên đăng nhập" : "Username"}:</strong> ${acc.username}</p>
              <p style="margin: 4px 0;"><strong>${isVi ? "Mật khẩu" : "Password"}:</strong> ${acc.password}</p>
              ${acc.extraInfo ? `<p style="margin: 4px 0; font-size: 13px; color: #475569;"><strong>${isVi ? "Ghi chú" : "Note"}:</strong> ${acc.extraInfo}</p>` : ""}
            </div>
          `,
            )
            .join("")}
        </div>
      `,
        )
        .join("");
    }

    const content = isVi
      ? `
      <h2>🎉 Đơn hàng đã được giao!</h2>
      <div class="highlight">
        <p>Mã đơn hàng: <span class="order-number">${data.orderNumber}</span></p>
      </div>
      ${itemsHtml || `<p>Tài khoản của bạn đã sẵn sàng. Vui lòng đăng nhập và kiểm tra trong mục "Đơn hàng của tôi".</p>`}
      <a href="${ordersUrl}" class="btn">${isVi ? "Xem đơn hàng" : "View Order"}</a>
      <p style="margin-top: 20px; font-size: 14px; color: #666;">
        ${isVi ? "Lưu ý: Vui lòng đổi mật khẩu ngay sau khi nhận tài khoản để đảm bảo an toàn." : "Note: Please change your password immediately after receiving the account for security."}
      </p>
    `
      : `
      <h2>🎉 Order Delivered!</h2>
      <div class="highlight">
        <p>Order Number: <span class="order-number">${data.orderNumber}</span></p>
      </div>
      ${itemsHtml || `<p>Your accounts are ready. Please login and check "My Orders" section.</p>`}
      <a href="${ordersUrl}" class="btn">View Order</a>
      <p style="margin-top: 20px; font-size: 14px; color: #666;">
        Note: Please change your password immediately after receiving the account for security.
      </p>
    `;
    return this.getBaseTemplate(content, isVi);
  }

  private getRefundTemplate(
    data: { orderNumber: string; refundAmount: string },
    isVi: boolean,
  ): string {
    const content = isVi
      ? `
      <h2>💰 Hoàn tiền đã xử lý</h2>
      <div class="highlight">
        <p>Mã đơn hàng: <span class="order-number">${data.orderNumber}</span></p>
        <p>Số tiền hoàn: <strong>${data.refundAmount}</strong></p>
      </div>
      <p>Số tiền đã được hoàn vào ví của bạn. Cảm ơn bạn đã sử dụng dịch vụ.</p>
      <a href="https://KeyHay.com/wallet" class="btn">Xem ví</a>
    `
      : `
      <h2>💰 Refund Processed</h2>
      <div class="highlight">
        <p>Order Number: <span class="order-number">${data.orderNumber}</span></p>
        <p>Refund Amount: <strong>${data.refundAmount}</strong></p>
      </div>
      <p>The amount has been refunded to your wallet. Thank you for using our service.</p>
      <a href="https://KeyHay.com/wallet" class="btn">View Wallet</a>
    `;
    return this.getBaseTemplate(content, isVi);
  }
}
