import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../../database/prisma.service";
import { firstValueFrom, timeout } from "rxjs";

interface PayPalOrderRequest {
  intent: "CAPTURE";
  purchase_units: Array<{
    description: string; // Anti-dispute: Use clean description
    amount: {
      currency_code: "USD";
      value: string;
    };
  }>;
  application_context?: {
    return_url?: string;
    cancel_url?: string;
  };
}

interface PayPalOrderResponse {
  id: string;
  status: string;
  links: Array<{
    href: string;
    rel: string;
    method: string;
  }>;
}

interface PayPalWebhookPayload {
  id: string;
  event_type: string;
  resource: {
    id: string;
    status: string;
    amount: {
      currency_code: string;
      value: string;
    };
    // ... other PayPal webhook fields
  };
}

@Injectable()
export class PayPalService {
  private readonly logger = new Logger(PayPalService.name);
  private readonly baseUrl: string;
  private readonly maxRetries = 3;
  private readonly timeout = 15000; // 15 seconds

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const paypalConfig = this.configService.get("paypal");
    this.baseUrl =
      paypalConfig.mode === "sandbox"
        ? "https://api-m.sandbox.paypal.com"
        : "https://api-m.paypal.com";
  }

  async createOrder(dto: {
    orderId: string;
    amount: number;
    currency?: string;
    returnUrl?: string;
    cancelUrl?: string;
  }): Promise<{ orderId: string; checkoutUrl: string }> {
    const paypalConfig = this.configService.get("paypal");

    // Get access token
    const accessToken = await this.getAccessToken();

    // Anti-dispute: Use clean product description
    const orderRequest: PayPalOrderRequest = {
      intent: "CAPTURE",
      purchase_units: [
        {
          description: "Premium Digital Gaming Content", // Clean description
          amount: {
            currency_code: "USD",
            value: dto.amount.toFixed(2),
          },
        },
      ],
      application_context: {
        return_url: dto.returnUrl || "https://KeyHay.com/payment/success",
        cancel_url: dto.cancelUrl || "https://KeyHay.com/payment/cancel",
      },
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/checkout/orders`,
          orderRequest,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            timeout: this.timeout,
          },
        ),
      );

      const order = response.data;

      // Store PayPal order ID in payment record
      await this.prisma.payment.updateMany({
        where: { orderId: dto.orderId },
        data: {
          paypalOrderId: order.id,
        },
      });

      // Find approval URL
      const approvalLink = order.links.find((link) => link.rel === "approve");
      if (!approvalLink) {
        throw new InternalServerErrorException("PayPal approval URL not found");
      }

      return {
        orderId: order.id,
        checkoutUrl: approvalLink.href,
      };
    } catch (error) {
      this.logger.error(
        "PayPal createOrder failed:",
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException("Failed to create PayPal order");
    }
  }

  /**
   * Create a PayPal order for wallet deposit (no orderId needed)
   */
  async createDepositOrder(dto: {
    amount: number;
    depositId: string;
    returnUrl?: string;
    cancelUrl?: string;
  }): Promise<{ orderId: string; checkoutUrl: string }> {
    const accessToken = await this.getAccessToken();

    const orderRequest: PayPalOrderRequest = {
      intent: "CAPTURE",
      purchase_units: [
        {
          description: `KeyHay Wallet Deposit #${dto.depositId}`,
          amount: {
            currency_code: "USD",
            value: dto.amount.toFixed(2),
          },
        },
      ],
      application_context: {
        return_url:
          dto.returnUrl || "https://KeyHay.com/wallet?deposit=success",
        cancel_url:
          dto.cancelUrl || "https://KeyHay.com/wallet?deposit=cancelled",
      },
    };

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/checkout/orders`,
          orderRequest,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            timeout: this.timeout,
          },
        ),
      );

      const order = response.data;
      const approvalLink = order.links.find((link) => link.rel === "approve");
      if (!approvalLink) {
        throw new InternalServerErrorException("PayPal approval URL not found");
      }

      return {
        orderId: order.id,
        checkoutUrl: approvalLink.href,
      };
    } catch (error) {
      this.logger.error(
        "PayPal createDepositOrder failed:",
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        "Failed to create PayPal deposit order",
      );
    }
  }

  async captureOrder(paypalOrderId: string): Promise<any> {
    const accessToken = await this.getAccessToken();

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`,
          {},
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            timeout: this.timeout,
          },
        ),
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        "PayPal captureOrder failed:",
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        "Failed to capture PayPal payment",
      );
    }
  }

  async markAsShipped(
    paypalOrderId: string,
    trackingNumber: string,
  ): Promise<void> {
    const accessToken = await this.getAccessToken();

    // Find the captured payment
    const capture = await this.getOrderCaptures(paypalOrderId);

    if (!capture || capture.status !== "COMPLETED") {
      throw new BadRequestException("Payment not captured or not completed");
    }

    try {
      // Mark as shipped (anti-dispute measure)
      await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/payments/captures/${capture.id}/track`,
          {
            tracking_number: trackingNumber,
            carrier: "OTHER",
            notify_payer: true,
          },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          },
        ),
      );

      this.logger.log(
        `PayPal order ${paypalOrderId} marked as shipped with tracking: ${trackingNumber}`,
      );
    } catch (error) {
      // Log but don't throw - delivery should still proceed
      this.logger.error(
        "Failed to mark PayPal as shipped:",
        error.response?.data || error.message,
      );
    }
  }

  async handleWebhook(
    payload: PayPalWebhookPayload,
  ): Promise<{ processed: boolean; success: boolean }> {
    try {
      this.logger.log(
        `Processing PayPal webhook: ${payload.event_type} for ${payload.resource.id}`,
      );

      // Verify webhook signature (simplified - in production use proper verification)
      // TODO: Implement proper PayPal webhook signature verification

      if (payload.event_type === "PAYMENT.CAPTURE.COMPLETED") {
        await this.handlePaymentCompleted(payload.resource.id);
        return { processed: true, success: true };
      }

      return { processed: true, success: false };
    } catch (error) {
      this.logger.error("PayPal webhook processing failed:", error);
      return { processed: false, success: false };
    }
  }

  private async handlePaymentCompleted(captureId: string): Promise<void> {
    // Find payment by PayPal capture ID
    const payment = await this.prisma.payment.findFirst({
      where: { paypalOrderId: captureId },
      include: { order: true },
    });

    if (!payment) {
      this.logger.error(`Payment not found for PayPal capture: ${captureId}`);
      return;
    }

    if (payment.status === "SUCCESS") {
      this.logger.log(`Duplicate PayPal webhook for payment ${payment.id}`);
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      // Update payment status
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESS",
          gatewayTransId: captureId,
          paidAt: new Date(),
        },
      });

      // Update order status to PAID
      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: "PAID",
          paidAt: new Date(),
        },
      });

      // IMMEDIATELY mark as shipped (anti-dispute)
      await this.markAsShipped(
        payment.paypalOrderId!,
        payment.order.orderNumber,
      );

      // Create delivery log with anti-dispute evidence
      await tx.deliveryLog.create({
        data: {
          orderId: payment.orderId,
          paymentId: payment.id,
          deliveredAt: new Date(),
          deliveryType: "INSTANT",
          paypalShipped: true,
          paypalShippedAt: new Date(),
          paypalTrackingId: payment.order.orderNumber,
          userIp: "127.0.0.1", // Placeholder for webhook
          userAgent: "PayPal Webhook",
        },
      });
    });

    // TODO: Trigger auto-delivery
    // await this.orderDeliveryService.tryDeliverOrder(payment.orderId);

    // TODO: Send notification
    // await this.notificationService.sendPaymentSuccess(payment);

    this.logger.log(`PayPal payment completed: ${payment.order.orderNumber}`);
  }

  private async getAccessToken(): Promise<string> {
    const paypalConfig = this.configService.get("paypal");

    const auth = Buffer.from(
      `${paypalConfig.clientId}:${paypalConfig.clientSecret}`,
    ).toString("base64");

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v1/oauth2/token`,
          "grant_type=client_credentials",
          {
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
          },
        ),
      );

      return response.data.access_token;
    } catch (error) {
      this.logger.error(
        "Failed to get PayPal access token:",
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException("PayPal authentication failed");
    }
  }

  private async getOrderCaptures(orderId: string): Promise<any> {
    const accessToken = await this.getAccessToken();

    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/v2/checkout/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }),
      );

      return response.data.purchase_units[0].payments.captures[0];
    } catch (error) {
      this.logger.error(
        "Failed to get order captures:",
        error.response?.data || error.message,
      );
      return null;
    }
  }
}
