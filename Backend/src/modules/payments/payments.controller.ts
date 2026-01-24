import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePayOSPaymentDto } from './dto/create-payos-payment.dto';
import { CreatePayPalPaymentDto } from './dto/create-paypal-payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  @Post('payos')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create PayOS payment' })
  @ApiResponse({ status: 200, description: 'PayOS payment created' })
  async createPayOSPayment(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePayOSPaymentDto,
  ) {
    return this.paymentsService.createPayOSPayment(
      dto.orderId,
      userId,
      dto.returnUrl,
      dto.cancelUrl,
    );
  }

  @Post('paypal')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create PayPal payment' })
  @ApiResponse({ status: 200, description: 'PayPal payment created' })
  async createPayPalPayment(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePayPalPaymentDto,
  ) {
    return this.paymentsService.createPayPalPayment(
      dto.orderId,
      userId,
      dto.returnUrl,
      dto.cancelUrl,
    );
  }

  @Post('paypal/capture/:paypalOrderId')
  @ApiOperation({ summary: 'Capture PayPal payment' })
  @ApiResponse({ status: 200, description: 'PayPal payment captured' })
  async capturePayPalPayment(@Param('paypalOrderId') paypalOrderId: string) {
    return this.paymentsService.capturePayPalPayment(paypalOrderId);
  }

  @Get('status/:orderId')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get payment status' })
  @ApiResponse({ status: 200, description: 'Payment status' })
  async getPaymentStatus(
    @Param('orderId') orderId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentsService.getPaymentStatus(orderId, userId);
  }

  // Webhook endpoints (no auth required)
  @Post('payos/webhook')
  @Public()
  async handlePayOSWebhook(@Body() payload: any) {
    return this.paymentsService.handlePayOSWebhook(payload);
  }

  @Post('paypal/webhook')
  @Public()
  async handlePayPalWebhook(@Body() payload: any) {
    return this.paymentsService.handlePayPalWebhook(payload);
  }
}