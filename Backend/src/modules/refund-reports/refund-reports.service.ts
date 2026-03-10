import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { WalletService } from "../wallet/wallet.service";
import { NotificationService } from "../notification/notification.service";
import { CreateRefundReportDto } from "./dto/create-refund-report.dto";
import { ApproveRefundDto } from "./dto/approve-refund.dto";
import { RefundFilterDto } from "./dto/refund-filter.dto";
import { RefundReportStatus, OrderStatus } from "@prisma/client";

@Injectable()
export class RefundReportsService {
  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
    private notificationService: NotificationService,
  ) {}

  async create(userId: string, dto: CreateRefundReportDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: {
        payments: true,
        refundReports: true,
      },
    });

    if (!order) throw new NotFoundException("Đơn hàng không tồn tại");
    if (order.userId !== userId)
      throw new ForbiddenException(
        "Bạn không có quyền yêu cầu hoàn tiền cho đơn này",
      );
    if (order.status !== OrderStatus.COMPLETED) {
      throw new BadRequestException(
        "Chỉ được yêu cầu hoàn tiền cho đơn hàng đã giao (COMPLETED)",
      );
    }

    const hasPending = order.refundReports.some(
      (r) => r.status === RefundReportStatus.PENDING,
    );
    if (hasPending) {
      throw new BadRequestException(
        "Đơn hàng này đã có yêu cầu hoàn tiền đang chờ xử lý",
      );
    }

    const payment = order.payments.find((p) => p.id === dto.paymentId);
    if (!payment)
      throw new BadRequestException("Payment không thuộc đơn hàng này");
    if (payment.status !== "SUCCESS") {
      throw new BadRequestException(
        "Chỉ được yêu cầu hoàn tiền cho giao dịch đã thanh toán thành công",
      );
    }

    const reportNumber = await this.generateReportNumber();

    const report = await this.prisma.refundReport.create({
      data: {
        reportNumber,
        orderId: dto.orderId,
        paymentId: dto.paymentId,
        userId,
        reason: dto.reason,
        description: dto.description,
        evidenceUrls: dto.evidenceUrls || [],
        status: RefundReportStatus.PENDING,
        refundAmount: 0,
      },
      include: {
        order: { select: { orderNumber: true } },
      },
    });

    const deadline = new Date(report.createdAt);
    deadline.setDate(deadline.getDate() + 3);

    return {
      id: report.id,
      reportNumber: report.reportNumber,
      status: report.status,
      deadline,
      createdAt: report.createdAt,
    };
  }

  async getUserReports(userId: string, filters: RefundFilterDto) {
    const where: any = { userId };
    if (filters.status) where.status = filters.status;

    const [reports, total] = await Promise.all([
      this.prisma.refundReport.findMany({
        where,
        include: {
          order: { select: { orderNumber: true, total: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.refundReport.count({ where }),
    ]);

    return {
      data: reports.map((r) => ({
        id: r.id,
        reportNumber: r.reportNumber,
        orderNumber: r.order.orderNumber,
        reason: r.reason,
        description: r.description,
        evidenceUrls: r.evidenceUrls,
        status: r.status,
        refundAmount: Number(r.refundAmount),
        createdAt: r.createdAt,
        reviewedAt: r.reviewedAt,
        adminNote: r.adminNote,
      })),
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / (filters.limit ?? 20)),
      },
    };
  }

  async getById(id: string, userId: string) {
    const report = await this.prisma.refundReport.findUnique({
      where: { id },
      include: {
        order: { select: { orderNumber: true, total: true, status: true } },
      },
    });

    if (!report) throw new NotFoundException("Yêu cầu hoàn tiền không tồn tại");
    if (report.userId !== userId)
      throw new ForbiddenException("Bạn không có quyền xem yêu cầu này");

    return {
      ...report,
      refundAmount: Number(report.refundAmount),
      orderNumber: report.order.orderNumber,
      orderTotal: Number(report.order.total),
    };
  }

  async getStaffReports(filters: RefundFilterDto) {
    const where: any = {};
    if (filters.status) where.status = filters.status;
    else where.status = RefundReportStatus.PENDING;

    const [reports, total] = await Promise.all([
      this.prisma.refundReport.findMany({
        where,
        include: {
          order: {
            select: {
              orderNumber: true,
              total: true,
              status: true,
              customerEmail: true,
            },
          },
          user: { select: { id: true, email: true, fullName: true } },
        },
        orderBy: { createdAt: "asc" },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.refundReport.count({ where }),
    ]);

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 3);

    return {
      data: reports.map((r) => ({
        id: r.id,
        reportNumber: r.reportNumber,
        orderNumber: r.order.orderNumber,
        customerEmail: r.order.customerEmail,
        reason: r.reason,
        description: r.description,
        evidenceUrls: r.evidenceUrls,
        status: r.status,
        refundAmount: Number(r.refundAmount),
        createdAt: r.createdAt,
        deadline: new Date(r.createdAt.getTime() + 3 * 24 * 60 * 60 * 1000),
        order: r.order,
        user: r.user,
      })),
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / (filters.limit ?? 20)),
      },
    };
  }

  async approve(id: string, staffId: string, dto: ApproveRefundDto) {
    const report = await this.prisma.refundReport.findUnique({
      where: { id },
      include: {
        order: true,
        user: true,
      },
    });

    if (!report) throw new NotFoundException("Yêu cầu hoàn tiền không tồn tại");
    if (report.status !== RefundReportStatus.PENDING) {
      throw new BadRequestException("Yêu cầu đã được xử lý");
    }

    const orderTotal = Number(report.order.total);
    if (dto.refundAmount > orderTotal) {
      throw new BadRequestException(
        `Số tiền hoàn không được vượt quá tổng đơn (${orderTotal.toLocaleString("vi-VN")} VND)`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.refundReport.update({
        where: { id },
        data: {
          status: RefundReportStatus.COMPLETED,
          refundAmount: dto.refundAmount,
          refundedAt: new Date(),
          reviewedBy: staffId,
          reviewedAt: new Date(),
          adminNote: dto.adminNote,
        },
      });

      await tx.order.update({
        where: { id: report.orderId },
        data: { status: OrderStatus.REFUNDED },
      });
    });

    await this.walletService.refundToWallet(
      report.userId,
      dto.refundAmount,
      report.orderId,
      `Hoàn tiền đơn ${report.order.orderNumber} - Yêu cầu ${report.reportNumber}`,
    );

    const [user] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: report.userId },
        select: { preferredLanguage: true },
      }),
      this.notificationService.create(report.userId, {
        titleVi: `Yêu cầu hoàn tiền ${report.reportNumber} đã được duyệt`,
        titleEn: `Refund request ${report.reportNumber} has been approved`,
        messageVi: `Đơn ${report.order.orderNumber} đã được hoàn tiền ${dto.refundAmount.toLocaleString("vi-VN")} VND vào ví.`,
        messageEn: `Order ${report.order.orderNumber} has been refunded ${dto.refundAmount.toLocaleString()} VND to your wallet.`,
        type: "REFUND",
        data: {
          reportId: id,
          orderId: report.orderId,
          refundAmount: dto.refundAmount,
        },
      }),
    ]);

    return {
      id: report.id,
      status: RefundReportStatus.COMPLETED,
      refundAmount: dto.refundAmount,
      reviewedBy: staffId,
      reviewedAt: new Date(),
      adminNote: dto.adminNote,
    };
  }

  async reject(id: string, staffId: string, dto: { adminNote?: string }) {
    const report = await this.prisma.refundReport.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!report) throw new NotFoundException("Yêu cầu hoàn tiền không tồn tại");
    if (report.status !== RefundReportStatus.PENDING) {
      throw new BadRequestException("Yêu cầu đã được xử lý");
    }

    await this.prisma.refundReport.update({
      where: { id },
      data: {
        status: RefundReportStatus.REJECTED,
        reviewedBy: staffId,
        reviewedAt: new Date(),
        adminNote: dto.adminNote,
      },
    });

    await this.notificationService.create(report.userId, {
      titleVi: `Yêu cầu hoàn tiền ${report.reportNumber} đã bị từ chối`,
      titleEn: `Refund request ${report.reportNumber} has been rejected`,
      messageVi: dto.adminNote
        ? `Đơn ${report.order.orderNumber}: ${dto.adminNote}`
        : `Yêu cầu hoàn tiền đơn ${report.order.orderNumber} đã bị từ chối.`,
      messageEn: dto.adminNote
        ? `Order ${report.order.orderNumber}: ${dto.adminNote}`
        : `Refund request for order ${report.order.orderNumber} has been rejected.`,
      type: "REFUND",
      data: { reportId: id, orderId: report.orderId },
    });

    return {
      id: report.id,
      status: RefundReportStatus.REJECTED,
      reviewedBy: staffId,
      reviewedAt: new Date(),
      adminNote: dto.adminNote,
    };
  }

  private async generateReportNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const count = await this.prisma.refundReport.count({
      where: { createdAt: { gte: today } },
    });

    const seq = String(count + 1).padStart(4, "0");
    return `RR-${dateStr}-${seq}`;
  }
}
