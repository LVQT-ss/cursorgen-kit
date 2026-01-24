import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../database/prisma.service';
import { firstValueFrom, timeout, retry, catchError } from 'rxjs';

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
  private readonly baseUrl = 'https://api-merchant-sandbox.payos.vn';
  private readonly maxRetries = 3;
  private readonly timeout = 10000; // 10 seconds

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) { }

  async createPaymentLink(dto: PayOSPaymentRequest): Promise<PayOSPaymentResponse> {
    const payosConfig = this.configService.get('payos');

    // Generate signature
    const signature = this.generateSignature({
      orderCode: dto.orderCode,
      amount: dto.amount,
      description: dto.description,
    });

    const payload = {
      orderCode: dto.orderCode,
      amount: dto.amount,
      description: dto.description,
      returnUrl: dto.returnUrl || 'https://dailyacc247.com/payment/success',
      cancelUrl: dto.cancelUrl || 'https://dailyacc247.com/payment/cancel',
      signature,
    };

    let lastError: Error;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        this.logger.log(`PayOS createPaymentLink attempt ${attempt}/${this.maxRetries}`);

        const response = await firstValueFrom(
          this.httpService.post(`${this.baseUrl}/v2/payment-requests`, payload, {
            headers: {
              'x-client-id': payosConfig.clientId,
              'x-api-key': payosConfig.apiKey,
              'Content-Type': 'application/json',
            },
            timeout: this.timeout,
          }).pipe(
            timeout(this.timeout),
            catchError((error) => {
              throw new BadRequestException(`PayOS API error: ${error.message}`);
            }),
          ),
        );

        if (response.data.code !== 200) {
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
        this.logger.error(`PayOS createPaymentLink failed (attempt ${attempt}):`, error.message);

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

    this.logger.error('PayOS createPaymentLink failed after all retries', lastError);
    throw new InternalServerErrorException('Payment gateway temporarily unavailable. Please try again later.');
  }

  async handleWebhook(payload: PayOSWebhookPayload): Promise<{ processed: boolean; success: boolean }> {
    try {
      this.logger.log(`Processing PayOS webhook for order: ${payload.data.orderCode}`);

      // 1. Verify webhook signature
      const isValidSignature = this.verifyWebhookSignature(payload);
      if (!isValidSignature) {
        throw new BadRequestException('Invalid webhook signature');
      }

      // 2. Check for duplicate processing (idempotency)
      const existingPayment = await this.prisma.payment.findFirst({
        where: { payosOrderCode: payload.data.orderCode },
        include: { order: true },
      });

      if (existingPayment?.status === 'SUCCESS') {
        this.logger.log(`Duplicate webhook for payment ${payload.data.orderCode}`);
        return { processed: true, success: true };
      }

      // 3. Update payment status
      await this.prisma.payment.updateMany({
        where: { payosOrderCode: payload.data.orderCode },
        data: {
          status: payload.data.code === '00' ? 'SUCCESS' : 'FAILED',
          gatewayTransId: payload.transactionId,
          gatewayResponse: payload as any,
          paidAt: payload.data.code === '00' ? new Date(payload.data.transactionDateTime) : null,
        },
      });

      // 4. Get payment and order info
      const payment = await this.prisma.payment.findFirst({
        where: { payosOrderCode: payload.data.orderCode },
        include: { order: true, user: true },
      });

      if (!payment) {
        this.logger.error(`Payment not found for orderCode: ${payload.data.orderCode}`);
        return { processed: false, success: false };
      }

      // 5. If payment successful, update order and trigger delivery
      if (payload.data.code === '00') {
        await this.handleSuccessfulPayment(payment);
      }

      this.logger.log(`PayOS webhook processed: ${payload.data.orderCode} - ${payload.data.code}`);
      return { processed: true, success: payload.data.code === '00' };

    } catch (error) {
      this.logger.error('PayOS webhook processing failed:', error);
      throw error;
    }
  }

  private async handleSuccessfulPayment(payment: any): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Update payment status
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'SUCCESS',
          paidAt: new Date(),
        },
      });

      // Update order status to PAID
      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'PAID',
          paidAt: new Date(),
        },
      });

      // Create delivery log for PayPal anti-dispute
      await tx.deliveryLog.create({
        data: {
          orderId: payment.orderId,
          paymentId: payment.id,
          deliveredAt: new Date(),
          deliveryType: 'INSTANT',
          paypalShipped: false, // PayOS doesn't need this
          userIp: '127.0.0.1', // Placeholder for webhook
          userAgent: 'PayOS Webhook',
        },
      });
    });

    // TODO: Trigger auto-delivery
    // await this.orderDeliveryService.tryDeliverOrder(payment.orderId);

    // TODO: Send notification
    // await this.notificationService.sendPaymentSuccess(payment);
  }

  private generateSignature(data: { orderCode: string; amount: number; description: string }): string {
    const payosConfig = this.configService.get('payos');
    const payload = `${data.orderCode}${data.amount}${payosConfig.checksumKey}`;
    return require('crypto').createHmac('sha256', payosConfig.checksumKey).update(payload).digest('hex');
  }

  private verifyWebhookSignature(payload: PayOSWebhookPayload): boolean {
    const payosConfig = this.configService.get('payos');
    const signature = payload.signature;
    const expectedSignature = require('crypto')
      .createHmac('sha256', payosConfig.checksumKey)
      .update(JSON.stringify(payload.data))
      .digest('hex');

    return signature === expectedSignature;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}