import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../../database/prisma.service";
import { firstValueFrom, timeout, catchError } from "rxjs";
import * as crypto from "crypto";

interface PayOSPaymentRequest {
  orderCode: string;
  amount: number;
  description: string;
  returnUrl?: string;
  cancelUrl?: string;
}

interface PayOSPaymentResponse {
  id: string;
  orderCode: string;
  amount: number;
  description: string;
  checkoutUrl: string;
  qrCode: string;
}

interface PayOSWebhookPayload {
  orderCode: string;
  amount: number;
  description: string;
  transactionId: string;
  signature: string;
  data: {
    orderCode: string;
    amount: number;
    description: string;
    accountNumber: string;
    reference: string;
    transactionDateTime: string;
    currency: string;
    paymentLinkId: string;
    code: string;
    desc: string;
  };
}

@Injectable()
export class PayOSService {
  private readonly logger = new Logger(PayOSService.name);
  private readonly baseUrl = "https://api-merchant.payos.vn";
  private readonly maxRetries = 3;
  private readonly timeout = 10000; // 10 seconds

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async createPaymentLink(
    dto: PayOSPaymentRequest,
  ): Promise<PayOSPaymentResponse> {
    const payosConfig = this.configService.get("payos");

    // OrderCode must be a positive integer for PayOS
    const orderCodeNum =
      parseInt(dto.orderCode, 10) || Math.floor(Date.now() / 1000);

    const frontendUrl =
      this.configService.get("frontend.url") ||
      this.configService.get("FRONTEND_URL") ||
      "http://localhost:3000";
    const returnUrl = dto.returnUrl || `${frontendUrl}/wallet?status=success`;
    const cancelUrl = dto.cancelUrl || `${frontendUrl}/wallet?status=cancel`;

    // PayOS signature = HMAC-SHA256 of: amount={}&cancelUrl={}&description={}&orderCode={}&returnUrl={}
    const signatureData = {
      amount: dto.amount,
      cancelUrl,
      description: dto.description,
      orderCode: orderCodeNum,
      returnUrl,
    };
    const signature = this.generateSignature(signatureData);

    const payload = {
      orderCode: orderCodeNum,
      amount: dto.amount,
      description: dto.description,
      returnUrl,
      cancelUrl,
      signature,
      expiredAt: Math.floor(Date.now() / 1000) + 15 * 60, // 15 minutes from now
    };

    this.logger.log(`PayOS payload: ${JSON.stringify(payload)}`);

    let lastError: Error;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        this.logger.log(
          `PayOS createPaymentLink attempt ${attempt}/${this.maxRetries}`,
        );

        const response = await firstValueFrom(
          this.httpService
            .post(`${this.baseUrl}/v2/payment-requests`, payload, {
              headers: {
                "x-client-id": payosConfig.clientId,
                "x-api-key": payosConfig.apiKey,
                "Content-Type": "application/json",
              },
              timeout: this.timeout,
            })
            .pipe(
              timeout(this.timeout),
              catchError((error) => {
                // Log full error details from PayOS
                const errorData = error.response?.data || error.message;
                this.logger.error(
                  `PayOS API raw error: ${JSON.stringify(errorData)}`,
                );
                throw new BadRequestException(
                  `PayOS API error: ${JSON.stringify(errorData)}`,
                );
              }),
            ),
        );

        this.logger.log(`PayOS response: ${JSON.stringify(response.data)}`);

        if (response.data.code !== "00" && response.data.code !== 200) {
          throw new BadRequestException(`PayOS error: ${response.data.desc}`);
        }

        return {
          id: response.data.data.id,
          orderCode: response.data.data.orderCode,
          amount: response.data.data.amount,
          description: response.data.data.description,
          checkoutUrl: response.data.data.checkoutUrl,
          qrCode: response.data.data.qrCode,
        };
      } catch (error) {
        lastError = error;
        this.logger.error(
          `PayOS createPaymentLink failed (attempt ${attempt}): ${error.message}`,
        );

        // Don't retry on client errors (4xx)
        if (error.response?.status >= 400 && error.response?.status < 500) {
          throw error;
        }

        // Wait before retry (exponential backoff)
        if (attempt < this.maxRetries) {
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    this.logger.error(
      "PayOS createPaymentLink failed after all retries",
      lastError,
    );
    throw new InternalServerErrorException(
      "Payment gateway temporarily unavailable. Please try again later.",
    );
  }

  /**
   * Query PayOS API to get payment status for a specific order code.
   * This is the FALLBACK mechanism when webhook doesn't arrive
   * (e.g., ngrok expired, network issue, etc.)
   */
  async getPaymentInfo(
    orderCode: string,
  ): Promise<{ status: string; amount: number; orderCode: string } | null> {
    const payosConfig = this.configService.get("payos");

    try {
      this.logger.log(`PayOS getPaymentInfo for orderCode: ${orderCode}`);

      const response = await firstValueFrom(
        this.httpService
          .get(`${this.baseUrl}/v2/payment-requests/${orderCode}`, {
            headers: {
              "x-client-id": payosConfig.clientId,
              "x-api-key": payosConfig.apiKey,
              "Content-Type": "application/json",
            },
            timeout: this.timeout,
          })
          .pipe(
            timeout(this.timeout),
            catchError((error) => {
              const errorData = error.response?.data || error.message;
              this.logger.error(
                `PayOS getPaymentInfo error: ${JSON.stringify(errorData)}`,
              );
              throw error;
            }),
          ),
      );

      this.logger.log(
        `PayOS getPaymentInfo response: ${JSON.stringify(response.data)}`,
      );

      if (response.data.code === "00" && response.data.data) {
        const data = response.data.data;
        // PayOS status: PAID, PENDING, PROCESSING, CANCELLED, EXPIRED
        return {
          status: data.status,
          amount: data.amount,
          orderCode: String(data.orderCode),
        };
      }

      return null;
    } catch (error) {
      this.logger.error(
        `PayOS getPaymentInfo failed for ${orderCode}: ${error.message}`,
      );
      return null;
    }
  }

  // Expose for PaymentsService if needed, or keep private if logic stays here.
  public verifyWebhookSignature(payload: PayOSWebhookPayload): boolean {
    const payosConfig = this.configService.get("payos");
    const signature = payload.signature;
    const expectedSignature = crypto
      .createHmac("sha256", payosConfig.checksumKey)
      .update(JSON.stringify(payload.data))
      .digest("hex");

    return signature === expectedSignature;
  }

  private generateSignature(data: Record<string, string | number>): string {
    const payosConfig = this.configService.get("payos");
    const sortedData = Object.keys(data)
      .sort()
      .reduce((acc: Record<string, string | number>, key) => {
        acc[key] = data[key];
        return acc;
      }, {});

    const queryString = Object.keys(sortedData)
      .map((key) => `${key}=${sortedData[key]}`)
      .join("&");

    this.logger.log(`PayOS signature queryString: ${queryString}`);
    this.logger.log(
      `PayOS checksumKey (first 8): ${payosConfig.checksumKey?.substring(0, 8)}...`,
    );

    const signature = crypto
      .createHmac("sha256", payosConfig.checksumKey)
      .update(queryString)
      .digest("hex");

    this.logger.log(`PayOS generated signature: ${signature}`);

    return signature;
  }

  /**
   * Cancel a PayOS payment link by orderCode.
   * This invalidates the checkout URL and QR code so the user cannot pay.
   */
  async cancelPaymentLink(orderCode: string): Promise<boolean> {
    const payosConfig = this.configService.get("payos");

    try {
      this.logger.log(`PayOS cancelPaymentLink for orderCode: ${orderCode}`);

      const response = await firstValueFrom(
        this.httpService
          .post(
            `${this.baseUrl}/v2/payment-requests/${orderCode}/cancel`,
            { cancellationReason: "User cancelled" },
            {
              headers: {
                "x-client-id": payosConfig.clientId,
                "x-api-key": payosConfig.apiKey,
                "Content-Type": "application/json",
              },
              timeout: this.timeout,
            },
          )
          .pipe(
            timeout(this.timeout),
            catchError((error) => {
              const errorData = error.response?.data || error.message;
              this.logger.error(
                `PayOS cancelPaymentLink error: ${JSON.stringify(errorData)}`,
              );
              throw error;
            }),
          ),
      );

      this.logger.log(
        `PayOS cancelPaymentLink response: ${JSON.stringify(response.data)}`,
      );
      return response.data.code === "00";
    } catch (error) {
      this.logger.error(
        `PayOS cancelPaymentLink failed for ${orderCode}: ${error.message}`,
      );
      return false; // Don't throw - cancel is best-effort
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
