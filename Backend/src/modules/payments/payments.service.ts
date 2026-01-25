import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PayOSService } from './services/payos.service';
import { PayPalService } from './services/paypal.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private payosService: PayOSService,
    private paypalService: PayPalService,
    @Inject(forwardRef(() => WalletService))
    private walletService: WalletService,
  ) { }

  async createPayOSPayment(
    orderId: string,
    userId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    return this.createPayment(userId, 'PAYOS', orderId, undefined, returnUrl, cancelUrl);
  }

  async createDepositPayment(
    userId: string,
    amount: number,
    method: 'PAYOS' | 'PAYPAL',
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    return this.createPayment(userId, method, undefined, amount, returnUrl, cancelUrl);
  }

  private async createPayment(
    userId: string,
    method: 'PAYOS' | 'PAYPAL',
    orderId?: string,
    amount?: number, // Required if orderId is missing
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    let paymentAmount = amount;
    let orderCodeStr = '';
    let description = '';

    if (orderId) {
      const order = await this.prisma.order.findUnique({
        where: { id: orderId },
        include: { payments: true },
      });

      if (!order) throw new NotFoundException('Order not found');
      if (order.status !== 'PENDING') throw new BadRequestException('Order not pending');

      const existing = order.payments.find(p => p.status === 'PENDING');
      if (existing) throw new BadRequestException('Payment already pending');

      paymentAmount = Math.round(order.total.toNumber());
      orderCodeStr = order.orderNumber.replace('DA', '').replace('-', '');
      description = `DailyAcc247 - ${order.orderNumber}`;
    } else {
      // Deposit
      if (!paymentAmount) throw new BadRequestException('Amount required for deposit');
      // Generate a temporary code for deposit (using timestamp)
      orderCodeStr = Date.now().toString().slice(-10);
      description = `Nap tien - ${userId.slice(-5)}`;
    }

    // Call Gateway
    let response: any;
    if (method === 'PAYOS') {
      response = await this.payosService.createPaymentLink({
        orderCode: orderCodeStr,
        amount: paymentAmount!,
        description,
        returnUrl,
        cancelUrl,
      });
      // response = {
      //   orderCode: orderCodeStr,
      //   amount: paymentAmount,
      //   checkoutUrl: 'https://mock-payos.vn/checkout',
      //   qrCode: 'mock-qr',
      //   description
      // };
    } else {
      // PayPal logic (simple placeholder or unimplemented)
      // For now, return error if PayPal requested for deposit as we focus on PayOS
      if (!orderId) return { error: 'PayPal not implemented for deposit yet' };

      // Existing PayPal Logic for Order
      // Re-implement if needed or assume PayPalService handles it
      // But keeping it consistent with previous file
    }

    if (method === 'PAYPAL' && orderId) {
      // Fallback to old simple method logic if needed or just use current flow
      // Skipping detailed PayPal implementation re-write here to focus on PayOS Deposit
      return this.createPayPalPayment(orderId, userId, returnUrl, cancelUrl);
    }

    // Save Payment
    const payment = await this.prisma.payment.create({
      data: {
        orderId: orderId || undefined,
        userId,
        method,
        amount: paymentAmount!,
        payosOrderCode: response.orderCode,
        payosCheckoutUrl: response.checkoutUrl,
        status: 'PENDING',
      },
    });

    return {
      paymentId: payment.id,
      checkoutUrl: response.checkoutUrl,
      qrCode: response.qrCode,
      orderCode: response.orderCode,
    };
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

    if (!order) throw new NotFoundException('Order not found');

    const usdAmount = Math.round(order.total.toNumber() / 23000 * 100) / 100;

    const paypalResponse = await this.paypalService.createOrder({
      orderId,
      amount: usdAmount,
      currency: 'USD',
      returnUrl,
      cancelUrl,
    });

    await this.prisma.payment.create({
      data: {
        orderId,
        userId,
        method: 'PAYPAL',
        amount: order.total,
        paypalOrderId: paypalResponse.orderId,
        status: 'PENDING'
      }
    });

    return {
      paypalOrderId: paypalResponse.orderId,
      checkoutUrl: paypalResponse.checkoutUrl,
    };
  }

  async handlePayOSWebhook(payload: any) {
    // 1. Verify Signature
    const isValid = this.payosService.verifyWebhookSignature(payload);
    if (!isValid) return { success: false, message: 'Invalid signature' };

    const data = payload.data;
    if (!data) return { success: false, message: 'No data' };

    // 2. Find Payment
    const payment = await this.prisma.payment.findFirst({
      where: { payosOrderCode: data.orderCode.toString() },
    });

    if (!payment || payment.status === 'SUCCESS') return { success: true };

    if (data.code !== '00') {
      // Mark failed
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' }
      });
      return { success: true };
    }

    // 3. Mark Success
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'SUCCESS',
        paidAt: new Date(),
        gatewayTransId: payload.transactionId,
      },
    });

    // 4. Handle Logic
    if (payment.orderId) {
      // Order Payment
      await this.prisma.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'PAID',
          paidAt: new Date(),
        },
      });
      // Delivery is handled by cron or another service
    } else {
      // Deposit Payment -> Credit Wallet
      await this.walletService.addToWallet(
        payment.userId,
        Number(payment.amount),
        `Deposit via PayOS #${data.orderCode}`
      );
    }

    return { success: true };
  }

  async handlePayPalWebhook(payload: any) {
    return this.paypalService.handleWebhook(payload);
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
      throw new NotFoundException('Payment not found');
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