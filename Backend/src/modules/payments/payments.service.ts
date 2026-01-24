import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PayOSService } from './services/payos.service';
import { PayPalService } from './services/paypal.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private payosService: PayOSService,
    private paypalService: PayPalService,
  ) { }

  async createPayOSPayment(
    orderId: string,
    userId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    // Find order and validate
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Order does not belong to user');
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('Order is not in pending status');
    }

    // Check if payment already exists
    const existingPayment = order.payments.find(p => p.status === 'PENDING');
    if (existingPayment) {
      throw new BadRequestException('Payment already initiated for this order');
    }

    // Generate order code for PayOS
    const orderCode = parseInt(order.orderNumber.replace('DA', '').replace('-', ''));

    // Create PayOS payment link
    const payosResponse = await this.payosService.createPaymentLink({
      orderCode: orderCode.toString(),
      amount: Math.round(order.total.toNumber()), // PayOS expects integer VND
      description: `DailyAcc247 - ${order.orderNumber}`,
      returnUrl,
      cancelUrl,
    });

    // Create new payment record
    await this.prisma.payment.create({
      data: {
        orderId,
        userId,
        method: 'PAYOS',
        amount: Math.round(order.total.toNumber()),
        payosOrderCode: orderCode.toString(),
        payosCheckoutUrl: payosResponse.checkoutUrl,
        status: 'PENDING',
      },
    });

    return {
      paymentId: payosResponse.id,
      orderCode: payosResponse.orderCode,
      checkoutUrl: payosResponse.checkoutUrl,
      qrCode: payosResponse.qrCode,
    };
  }

  async createPayPalPayment(
    orderId: string,
    userId: string,
    returnUrl?: string,
    cancelUrl?: string,
  ) {
    // Find order and validate
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Order does not belong to user');
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('Order is not in pending status');
    }

    // Check if payment already exists
    const existingPayment = order.payments.find(p => p.status === 'PENDING');
    if (existingPayment) {
      throw new BadRequestException('Payment already initiated for this order');
    }

    // Convert VND to USD (simplified conversion)
    const usdAmount = Math.round(order.total.toNumber() / 23000 * 100) / 100; // Rough VND to USD

    // Create PayPal order
    const paypalResponse = await this.paypalService.createOrder({
      orderId,
      amount: usdAmount,
      currency: 'USD',
      returnUrl,
      cancelUrl,
    });

    // Update payment record with PayPal info
    await this.prisma.payment.updateMany({
      where: { orderId },
      data: {
        paypalOrderId: paypalResponse.orderId,
        status: 'PENDING',
      },
    });

    return {
      paypalOrderId: paypalResponse.orderId,
      checkoutUrl: paypalResponse.checkoutUrl,
    };
  }

  async handlePayOSWebhook(payload: any) {
    return this.payosService.handleWebhook(payload);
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