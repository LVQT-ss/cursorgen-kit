import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { WalletService } from "../wallet/wallet.service";
import { CreateWithdrawDto } from "./dto/create-withdraw.dto";
import { WithdrawFilterDto } from "./dto/withdraw-filter.dto";
import { WithdrawStatus } from "@prisma/client";

@Injectable()
export class WithdrawService {
  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
  ) {}

  async createWithdrawRequest(userId: string, dto: CreateWithdrawDto) {
    // Check if user has any pending withdrawals
    const pendingRequest = await this.prisma.withdrawRequest.findFirst({
      where: {
        userId,
        status: WithdrawStatus.PENDING,
      },
    });

    if (pendingRequest) {
      throw new ConflictException("You have a pending withdrawal request");
    }

    // Get wallet balance and check withdrawable amount
    const wallet = await this.walletService.getWalletBalance(userId);
    const withdrawableAmount = wallet.withdrawableAmount;

    if (dto.amount > withdrawableAmount) {
      throw new BadRequestException({
        message: `Insufficient withdrawable balance. Maximum: ${withdrawableAmount.toLocaleString()} VND`,
        maxWithdrawable: withdrawableAmount,
        requested: dto.amount,
      });
    }

    // Generate request number
    const requestNumber = await this.generateRequestNumber();

    return this.prisma.withdrawRequest.create({
      data: {
        requestNumber,
        userId,
        amount: dto.amount,
        bankName: dto.bankName,
        bankAccount: dto.bankAccount,
        bankHolder: dto.bankHolder,
        status: WithdrawStatus.PENDING,
      },
    });
  }

  async getUserWithdrawRequests(userId: string, filters: WithdrawFilterDto) {
    const where: any = {
      userId,
    };

    if (filters.status) {
      where.status = filters.status;
    }

    const [requests, total] = await Promise.all([
      this.prisma.withdrawRequest.findMany({
        where,
        include: {
          // processedByUser relation does not exist in schema
        },
        orderBy: {
          createdAt: filters.sortOrder || "desc",
        },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.withdrawRequest.count({ where }),
    ]);

    return {
      data: requests,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async getAllWithdrawRequests(filters: WithdrawFilterDto) {
    const where: any = {};

    if (filters.status) {
      where.status = filters.status;
    }

    const [requests, total] = await Promise.all([
      this.prisma.withdrawRequest.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },

        orderBy: {
          createdAt: filters.sortOrder || "desc",
        },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.withdrawRequest.count({ where }),
    ]);

    return {
      data: requests,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async approveWithdrawRequest(
    requestId: string,
    adminId: string,
    adminNote?: string,
  ) {
    const request = await this.prisma.withdrawRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });

    if (!request) {
      throw new NotFoundException("Withdrawal request not found");
    }

    if (request.status !== WithdrawStatus.PENDING) {
      throw new BadRequestException("Request has already been processed");
    }

    // Double-check balance (in case it changed)
    const wallet = await this.walletService.getWalletBalance(request.userId);
    if (request.amount.toNumber() > wallet.withdrawableAmount) {
      throw new BadRequestException("User balance insufficient for withdrawal");
    }

    // =============================================
    // SINGLE ATOMIC TRANSACTION - no nested transactions
    // Inline wallet deduction to share same tx connection
    // =============================================
    await this.prisma.$transaction(async (tx) => {
      // 1. Update request status
      await tx.withdrawRequest.update({
        where: { id: requestId },
        data: {
          status: WithdrawStatus.APPROVED,
          processedBy: adminId,
          processedAt: new Date(),
          adminNote,
        },
      });

      // 2. Atomic wallet deduction (same tx - ensures atomicity)
      const absAmount = request.amount.toNumber();
      const deductResult = await tx.user.updateMany({
        where: {
          id: request.userId,
          walletBalance: { gte: absAmount },
        },
        data: { walletBalance: { decrement: absAmount } },
      });

      if (deductResult.count === 0) {
        throw new BadRequestException(
          "Insufficient wallet balance for withdrawal",
        );
      }

      // 3. Fetch updated balance for accurate record
      const updatedUser = await tx.user.findUnique({
        where: { id: request.userId },
        select: { walletBalance: true },
      });
      const balanceAfter = Number(updatedUser!.walletBalance);
      const balanceBefore = balanceAfter + absAmount;

      // 4. Create wallet transaction record
      await tx.walletTransaction.create({
        data: {
          userId: request.userId,
          type: "WITHDRAW",
          amount: -absAmount,
          balanceBefore,
          balanceAfter,
          withdrawId: requestId,
          note: `Withdrawal request ${request.requestNumber}`,
        },
      });
    });

    return {
      message: "Withdrawal request approved successfully",
      requestId,
      amount: request.amount,
    };
  }

  async rejectWithdrawRequest(
    requestId: string,
    adminId: string,
    adminNote: string,
  ) {
    const request = await this.prisma.withdrawRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException("Withdrawal request not found");
    }

    if (request.status !== WithdrawStatus.PENDING) {
      throw new BadRequestException("Request has already been processed");
    }

    await this.prisma.withdrawRequest.update({
      where: { id: requestId },
      data: {
        status: WithdrawStatus.REJECTED,
        processedBy: adminId,
        processedAt: new Date(),
        adminNote,
      },
    });

    return {
      message: "Withdrawal request rejected",
      requestId,
    };
  }

  async completeWithdrawRequest(requestId: string, adminId: string) {
    const request = await this.prisma.withdrawRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException("Withdrawal request not found");
    }

    if (request.status !== WithdrawStatus.APPROVED) {
      throw new BadRequestException("Request must be approved first");
    }

    await this.prisma.withdrawRequest.update({
      where: { id: requestId },
      data: {
        status: WithdrawStatus.COMPLETED,
        processedBy: adminId,
        processedAt: new Date(),
      },
    });

    return {
      message: "Withdrawal completed",
      requestId,
    };
  }

  async getWithdrawStats() {
    const [pending, approved, completed, rejected] = await Promise.all([
      this.prisma.withdrawRequest.count({
        where: { status: WithdrawStatus.PENDING },
      }),
      this.prisma.withdrawRequest.count({
        where: { status: WithdrawStatus.APPROVED },
      }),
      this.prisma.withdrawRequest.count({
        where: { status: WithdrawStatus.COMPLETED },
      }),
      this.prisma.withdrawRequest.count({
        where: { status: WithdrawStatus.REJECTED },
      }),
    ]);

    const totalAmount = await this.prisma.withdrawRequest.aggregate({
      where: { status: WithdrawStatus.COMPLETED },
      _sum: { amount: true },
    });

    return {
      pending,
      approved,
      completed,
      rejected,
      totalCompletedAmount: Number(totalAmount._sum.amount) || 0,
    };
  }

  private async generateRequestNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    // Find the last request number for today
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const lastRequest = await this.prisma.withdrawRequest.findFirst({
      where: {
        createdAt: {
          gte: today,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        requestNumber: true,
      },
    });

    let sequence = 1;
    if (lastRequest) {
      const lastSequence = parseInt(lastRequest.requestNumber.split("-")[1]);
      sequence = lastSequence + 1;
    }

    return `WD-${year}${month}${day}-${String(sequence).padStart(4, "0")}`;
  }
}
