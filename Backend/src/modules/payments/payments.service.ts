import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
  Logger,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { PayOSService } from "./services/payos.service";
import { PayPalService } from "./services/paypal.service";
import { WalletService } from "../wallet/wallet.service";
import { SettingsService } from "../settings/settings.service";
import * as crypto from "crypto";

const DEFAULT_DEPOSIT_RATE = 10000; // 1 USD = 10,000 VND

// Constants
const DEPOSIT_WINDOW_MS = 30 * 60 * 1000; // 30 minutes (extended from 15 for late payments)
const MAX_DEPOSITS_PER_WINDOW = 5; // Max deposits (PENDING + recently FAILED) per window
const MAX_DEPOSIT_AMOUNT = 50_000_000; // 50M VND max per deposit

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private payosService: PayOSService,
    private paypalService: PayPalService,
    @Inject(forwardRef(() => WalletService))
    private walletService: WalletService,
    private settingsService: SettingsService,
  ) {}

  async createPayOSPayment(
    orderId: string,
    userId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    return this.createPayment(
      userId,
      "PAYOS",
      orderId,
      undefined,
      returnUrl,
      cancelUrl,
    );
  }

  async createDepositPayment(
    userId: string,
    amount: number,
    method: "PAYOS" | "PAYPAL",
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    return this.createPayment(
      userId,
      method,
      undefined,
      amount,
      returnUrl,
      cancelUrl,
    );
  }

  private async createPayment(
    userId: string,
    method: "PAYOS" | "PAYPAL",
    orderId?: string,
    amount?: number, // Required if orderId is missing
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    let paymentAmount = amount;
    let orderCodeStr = "";
    let description = "";

    if (orderId) {
      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
        include: { payments: true },
      });

      if (!order) throw new NotFoundException("Order not found");
      if (order.status !== "PENDING")
        throw new BadRequestException("Order not pending");

      const existing = order.payments.find((p) => p.status === "PENDING");
      if (existing) throw new BadRequestException("Payment already pending");

      paymentAmount = Math.round(order.total.toNumber());
      orderCodeStr = order.orderNumber.replace("DA", "").replace("-", "");
      description = `KeyHay - ${order.orderNumber}`;
    } else {
      // Deposit
      if (!paymentAmount)
        throw new BadRequestException("Amount required for deposit");

      // Validate max amount
      if (paymentAmount > MAX_DEPOSIT_AMOUNT) {
        throw new BadRequestException(
          `Maximum deposit is ${MAX_DEPOSIT_AMOUNT.toLocaleString()} VND`,
        );
      }

      const windowAgo = new Date(Date.now() - DEPOSIT_WINDOW_MS);

      // Anti-spam: check for existing PENDING deposit first
      const existingPending = await this.prisma.payment.findFirst({
        where: {
          userId,
          orderId: null,
          status: "PENDING",
          createdAt: { gte: windowAgo },
        },
        orderBy: { createdAt: "desc" },
      });

      if (existingPending) {
        return {
          paymentId: existingPending.id,
          checkoutUrl: existingPending.payosCheckoutUrl || "",
          qrCode: "",
          orderCode: existingPending.payosOrderCode,
          existing: true,
        };
      }

      // Anti-spam: count ALL deposits (PENDING + FAILED) in window to prevent cancel→create spam
      const recentDepositCount = await this.prisma.payment.count({
        where: {
          userId,
          orderId: null,
          createdAt: { gte: windowAgo },
        },
      });

      if (recentDepositCount >= MAX_DEPOSITS_PER_WINDOW) {
        throw new BadRequestException(
          `Too many deposit attempts. Please wait before trying again. (max ${MAX_DEPOSITS_PER_WINDOW} per ${DEPOSIT_WINDOW_MS / 60000} minutes)`,
        );
      }

      // Generate unique orderCode using crypto (avoids collision)
      orderCodeStr = crypto.randomInt(1_000_000_000, 9_999_999_999).toString();

      // Fetch username for description (max 25 chars total)
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { fullName: true, email: true },
      });
      const userName = (
        user?.fullName ||
        user?.email?.split("@")[0] ||
        ""
      ).substring(0, 10);
      description = `VibeSSR Nap tien ${userName}`.trim().substring(0, 25);
    }

    // Call Gateway
    if (method === "PAYOS") {
      const response = await this.payosService.createPaymentLink({
        orderCode: orderCodeStr,
        amount: paymentAmount!,
        description,
        returnUrl,
        cancelUrl,
      });

      // Save Payment
      const payment = await this.prisma.payment.create({
        data: {
          orderId: orderId || undefined,
          userId,
          method,
          amount: paymentAmount!,
          payosOrderCode: String(response.orderCode),
          payosCheckoutUrl: response.checkoutUrl,
          status: "PENDING",
        },
      });

      return {
        paymentId: payment.id,
        checkoutUrl: response.checkoutUrl,
        qrCode: response.qrCode,
        orderCode: response.orderCode,
      };
    }

    // ===== PAYPAL =====
    if (method === "PAYPAL" && orderId) {
      return this.createPayPalPayment(orderId, userId, returnUrl, cancelUrl);
    }

    // PayPal Deposit (no orderId)
    if (method === "PAYPAL" && !orderId) {
      // Get deposit rate from settings
      const depositRate = await this.settingsService.getValue<number>(
        "currency.depositRate",
        DEFAULT_DEPOSIT_RATE,
      );
      const usdAmount = Math.round((paymentAmount! / depositRate) * 100) / 100; // Round to 2 decimals

      if (usdAmount < 1) {
        throw new BadRequestException("Minimum PayPal deposit is $1.00 USD");
      }

      // Create PayPal order for deposit
      const paypalResponse = await this.paypalService.createDepositOrder({
        amount: usdAmount,
        depositId: orderCodeStr,
        returnUrl:
          returnUrl ||
          `${process.env.FRONTEND_URL || "http://localhost:3000"}/wallet?deposit=success`,
        cancelUrl:
          cancelUrl ||
          `${process.env.FRONTEND_URL || "http://localhost:3000"}/wallet?deposit=cancelled`,
      });

      // Save Payment record (amount stored in VND)
      const payment = await this.prisma.payment.create({
        data: {
          userId,
          method: "PAYPAL",
          amount: paymentAmount!,
          paypalOrderId: paypalResponse.orderId,
          status: "PENDING",
        },
      });

      return {
        paymentId: payment.id,
        checkoutUrl: paypalResponse.checkoutUrl,
        paypalOrderId: paypalResponse.orderId,
      };
    }

    throw new BadRequestException("Invalid payment method");
  }

  async createPayPalPayment(
    orderId: string,
    userId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) throw new NotFoundException("Order not found");

    const usdAmount = Math.round((order.total.toNumber() / 23000) * 100) / 100;

    const paypalResponse = await this.paypalService.createOrder({
      orderId,
      amount: usdAmount,
      currency: "USD",
      returnUrl,
      cancelUrl,
    });

    await this.prisma.payment.create({
      data: {
        orderId,
        userId,
        method: "PAYPAL",
        amount: order.total,
        paypalOrderId: paypalResponse.orderId,
        status: "PENDING",
      },
    });

    return {
      paypalOrderId: paypalResponse.orderId,
      checkoutUrl: paypalResponse.checkoutUrl,
    };
  }

  async handlePayOSWebhook(payload: any) {
    // 1. Verify Signature
    const isValid = this.payosService.verifyWebhookSignature(payload);
    if (!isValid) return { success: false, message: "Invalid signature" };

    const data = payload.data;
    if (!data) return { success: false, message: "No data" };

    // 2. Find Payment
    const payment = await this.prisma.payment.findFirst({
      where: { payosOrderCode: data.orderCode.toString() },
    });

    if (!payment || payment.status === "SUCCESS") return { success: true };

    if (data.code !== "00") {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });
      return { success: true };
    }

    // 3. OPTIMISTIC LOCKING: Only update if still PENDING
    // This prevents double-credit when webhook + polling race
    const updated = await this.prisma.payment.updateMany({
      where: {
        id: payment.id,
        status: "PENDING", // ← Optimistic lock: only succeed if still PENDING
      },
      data: {
        status: "SUCCESS",
        paidAt: new Date(),
        gatewayTransId: payload.transactionId,
      },
    });

    // If count === 0, another process already handled this payment
    if (updated.count === 0) {
      this.logger.warn(
        `Webhook: Payment ${payment.id} already processed (race avoided)`,
      );
      return { success: true };
    }

    // 4. Handle Logic (only reached by the winner of the race)
    if (payment.orderId) {
      await this.prisma.order.update({
        where: { id: payment.orderId },
        data: {
          status: "PAID",
          paidAt: new Date(),
        },
      });
    } else {
      // Deposit Payment -> Credit Wallet
      await this.walletService.addToWallet(
        payment.userId,
        Number(payment.amount),
        `Deposit via PayOS #${data.orderCode}`,
      );
    }

    return { success: true };
  }

  /**
   * Confirm a single pending deposit by querying the payment gateway API.
   * Supports both PayOS and PayPal. This is the FALLBACK when webhook doesn't arrive.
   */
  async confirmPendingDeposit(
    paymentId: string,
    userId: string,
  ): Promise<{ confirmed: boolean; status: string }> {
    // 1. Find the pending payment
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        orderId: null, // deposits only
        status: "PENDING",
      },
    });

    if (!payment) {
      return { confirmed: false, status: "NOT_FOUND" };
    }

    // 2. Route to the correct gateway
    if (payment.method === "PAYPAL") {
      return this.confirmPayPalDeposit(payment);
    }

    // PayOS flow (existing)
    if (!payment.payosOrderCode) {
      return { confirmed: false, status: "NO_ORDER_CODE" };
    }

    const payosInfo = await this.payosService.getPaymentInfo(
      payment.payosOrderCode,
    );
    if (!payosInfo) {
      return { confirmed: false, status: "PAYOS_ERROR" };
    }

    if (payosInfo.status === "PAID") {
      const updated = await this.prisma.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: {
          status: "SUCCESS",
          paidAt: new Date(),
          gatewayTransId: `payos-confirm-${payment.payosOrderCode}`,
        },
      });

      if (updated.count === 0) {
        this.logger.warn(
          `Polling: Payment ${payment.id} already processed (race avoided)`,
        );
        return { confirmed: true, status: "ALREADY_PROCESSED" };
      }

      await this.walletService.addToWallet(
        payment.userId,
        Number(payment.amount),
        `Deposit via PayOS #${payment.payosOrderCode}`,
      );

      return { confirmed: true, status: "SUCCESS" };
    } else if (
      payosInfo.status === "CANCELLED" ||
      payosInfo.status === "EXPIRED"
    ) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });
      return { confirmed: false, status: payosInfo.status };
    }

    return { confirmed: false, status: payosInfo.status };
  }

  /**
   * Confirm a PayPal deposit by capturing the approved order.
   * PayPal flow: createOrder → user approves → CAPTURE → money received.
   */
  private async confirmPayPalDeposit(
    payment: any,
  ): Promise<{ confirmed: boolean; status: string }> {
    if (!payment.paypalOrderId) {
      return { confirmed: false, status: "NO_PAYPAL_ORDER" };
    }

    try {
      // Capture the PayPal order (this actually charges the buyer)
      const captureResult = await this.paypalService.captureOrder(
        payment.paypalOrderId,
      );

      if (captureResult?.status === "COMPLETED") {
        // Optimistic lock
        const updated = await this.prisma.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: {
            status: "SUCCESS",
            paidAt: new Date(),
            gatewayTransId: `paypal-capture-${payment.paypalOrderId}`,
          },
        });

        if (updated.count === 0) {
          this.logger.warn(
            `PayPal polling: Payment ${payment.id} already processed`,
          );
          return { confirmed: true, status: "ALREADY_PROCESSED" };
        }

        // Credit wallet (amount is stored in VND)
        await this.walletService.addToWallet(
          payment.userId,
          Number(payment.amount),
          `Deposit via PayPal #${payment.paypalOrderId}`,
        );

        this.logger.log(
          `PayPal deposit confirmed: ${payment.id}, amount: ${payment.amount} VND`,
        );
        return { confirmed: true, status: "SUCCESS" };
      }

      return { confirmed: false, status: captureResult?.status || "UNKNOWN" };
    } catch (error: any) {
      // If capture fails with "ORDER_ALREADY_CAPTURED", it was already processed
      const errorDetails = error?.response?.data?.details?.[0];
      if (errorDetails?.issue === "ORDER_ALREADY_CAPTURED") {
        this.logger.warn(
          `PayPal order ${payment.paypalOrderId} already captured`,
        );
        // Mark as success if still pending
        await this.prisma.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: { status: "SUCCESS", paidAt: new Date() },
        });
        return { confirmed: true, status: "ALREADY_CAPTURED" };
      }

      // If the order hasn't been approved yet by the user
      if (errorDetails?.issue === "ORDER_NOT_APPROVED") {
        return { confirmed: false, status: "AWAITING_APPROVAL" };
      }

      this.logger.error(
        `PayPal capture failed for ${payment.paypalOrderId}:`,
        error.message,
      );
      return { confirmed: false, status: "CAPTURE_ERROR" };
    }
  }

  /**
   * Batch-confirm all pending deposits for a user.
   * Called by frontend during polling to catch any missed webhooks.
   */
  async confirmAllPendingDeposits(userId: string): Promise<{
    results: Array<{ paymentId: string; status: string; confirmed: boolean }>;
  }> {
    const windowAgo = new Date(Date.now() - DEPOSIT_WINDOW_MS);

    const pendingPayments = await this.prisma.payment.findMany({
      where: {
        userId,
        orderId: null,
        status: "PENDING",
        createdAt: { gte: windowAgo },
      },
    });

    const results = [];
    for (const payment of pendingPayments) {
      try {
        const result = await this.confirmPendingDeposit(payment.id, userId);
        results.push({ paymentId: payment.id, ...result });
      } catch (error) {
        results.push({
          paymentId: payment.id,
          confirmed: false,
          status: "ERROR",
        });
      }
    }

    return { results };
  }

  async handlePayPalWebhook(payload: any) {
    // handleWebhook already handles both orders and deposits
    // via handlePaymentCompleted which checks for orderId
    return this.handlePayPalPaymentCompleted(payload);
  }

  /**
   * Handle PayPal payment completed — supports both Orders and Deposits
   */
  private async handlePayPalPaymentCompleted(payload: any) {
    try {
      const eventType = payload.event_type;
      if (
        eventType !== "PAYMENT.CAPTURE.COMPLETED" &&
        eventType !== "CHECKOUT.ORDER.APPROVED"
      ) {
        return { processed: true, success: false };
      }

      const resourceId = payload.resource?.id;
      if (!resourceId) return { processed: false, success: false };

      // Find payment by PayPal order ID
      const payment = await this.prisma.payment.findFirst({
        where: { paypalOrderId: resourceId },
        include: { order: true },
      });

      if (!payment || payment.status === "SUCCESS") {
        return { processed: true, success: true };
      }

      // Optimistic lock: only update if still PENDING
      const updated = await this.prisma.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: {
          status: "SUCCESS",
          paidAt: new Date(),
          gatewayTransId: resourceId,
        },
      });

      if (updated.count === 0) {
        this.logger.warn(
          `PayPal webhook: Payment ${payment.id} already processed`,
        );
        return { processed: true, success: true };
      }

      if (payment.orderId) {
        // Order payment
        await this.prisma.order.update({
          where: { id: payment.orderId },
          data: { status: "PAID", paidAt: new Date() },
        });
      } else {
        // Deposit → credit wallet
        await this.walletService.addToWallet(
          payment.userId,
          Number(payment.amount),
          `Deposit via PayPal #${resourceId}`,
        );
      }

      return { processed: true, success: true };
    } catch (error) {
      this.logger.error("PayPal webhook processing failed:", error);
      return { processed: false, success: false };
    }
  }

  async capturePayPalPayment(paypalOrderId: string) {
    return this.paypalService.captureOrder(paypalOrderId);
  }

  async getPaymentStatus(orderId: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        orderId,
        user: { id: userId },
      },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    return {
      id: payment.id,
      status: payment.status,
      method: payment.method,
      amount: payment.amount,
      paidAt: payment.paidAt,
      gatewayTransId: payment.gatewayTransId,
    };
  }
}
