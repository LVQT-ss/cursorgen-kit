import {
  Injectable,
  NotFoundException,
  BadRequestException,
  forwardRef,
  Inject,
  Logger,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { PaymentsService } from "../payments/payments.service";
import { PayOSService } from "../payments/services/payos.service";
import { CreateDepositDto } from "./dto/create-deposit.dto";
import { CreateTransactionDto } from "./dto/create-transaction.dto";
import { WalletFilterDto } from "./dto/wallet-filter.dto";
import { WalletTransactionType } from "@prisma/client";

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => PaymentsService))
    private paymentsService: PaymentsService,
    @Inject(forwardRef(() => PayOSService))
    private payosService: PayOSService,
  ) {}

  async getWalletBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        walletBalance: true,
        _count: {
          select: {
            walletTransactions: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Calculate withdrawable amount (50% of balance)
    const withdrawableAmount = Math.floor(Number(user.walletBalance) * 0.5);

    return {
      balance: Number(user.walletBalance),
      withdrawableAmount,
      totalTransactions: user._count.walletTransactions,
    };
  }

  async getWalletTransactions(userId: string, filters: WalletFilterDto) {
    const where: any = {
      userId,
    };

    // Apply filters
    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const [transactions, total] = await Promise.all([
      this.prisma.walletTransaction.findMany({
        where,
        orderBy: {
          createdAt: filters.sortOrder || "desc",
        },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.walletTransaction.count({ where }),
    ]);

    // Calculate balance at each transaction (simplified)
    let runningBalance = 0;
    const transactionsWithBalance = transactions.map((tx) => {
      runningBalance += Number(tx.amount);
      return {
        ...tx,
        amount: Number(tx.amount),
        balanceAfter: Number(tx.balanceAfter),
        runningBalance,
      };
    });

    return {
      data: transactionsWithBalance,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async createDeposit(userId: string, dto: CreateDepositDto) {
    return this.paymentsService.createDepositPayment(
      userId,
      dto.amount,
      dto.paymentMethod,
      dto.returnUrl,
      dto.cancelUrl,
    );
  }

  async createTransaction(userId: string, dto: CreateTransactionDto) {
    // =============================================
    // ATOMIC WALLET TRANSACTION - prevents race condition
    // Pattern: atomic increment/decrement → fetch balance → record
    // =============================================
    const amount =
      dto.type === "PURCHASE" || dto.type === "WITHDRAW"
        ? -Math.abs(dto.amount)
        : Math.abs(dto.amount);
    const absAmount = Math.abs(dto.amount);
    const isDeduction = amount < 0;

    return this.prisma.$transaction(async (tx) => {
      // STEP 1: Atomic balance update at DB level
      if (isDeduction) {
        // For PURCHASE/WITHDRAW: atomic check + decrement (prevents double-spend)
        const result = await tx.user.updateMany({
          where: {
            id: userId,
            walletBalance: { gte: absAmount }, // Atomic WHERE: balance must be enough
          },
          data: { walletBalance: { decrement: absAmount } },
        });

        if (result.count === 0) {
          // Could be: user not found OR insufficient balance
          const user = await tx.user.findUnique({
            where: { id: userId },
            select: { id: true },
          });
          if (!user) throw new NotFoundException("User not found");
          throw new BadRequestException("Insufficient wallet balance");
        }
      } else {
        // For DEPOSIT/REFUND: atomic increment (always safe)
        try {
          await tx.user.update({
            where: { id: userId },
            data: { walletBalance: { increment: absAmount } },
          });
        } catch (e: any) {
          if (e.code === "P2025") throw new NotFoundException("User not found");
          throw e;
        }
      }

      // STEP 2: Fetch updated balance for accurate transaction record
      const updatedUser = await tx.user.findUnique({
        where: { id: userId },
        select: { walletBalance: true },
      });
      const balanceAfter = Number(updatedUser!.walletBalance);
      const balanceBefore = balanceAfter - amount; // Reverse-calculate from atomic result

      // STEP 3: Create transaction record with accurate balances
      const transaction = await tx.walletTransaction.create({
        data: {
          userId,
          type: dto.type,
          amount,
          balanceBefore,
          balanceAfter,
          orderId: dto.orderId,
          withdrawId: dto.withdrawId,
          note: dto.note,
        },
      });

      return transaction;
    });
  }

  async refundToWallet(
    userId: string,
    amount: number,
    orderId: string,
    note?: string,
  ) {
    return this.createTransaction(userId, {
      type: "REFUND",
      amount,
      orderId,
      note: note || `Refund for order ${orderId}`,
    });
  }

  async deductFromWallet(
    userId: string,
    amount: number,
    orderId: string,
    note?: string,
  ) {
    return this.createTransaction(userId, {
      type: "PURCHASE",
      amount,
      orderId,
      note: note || `Payment for order ${orderId}`,
    });
  }

  async addToWallet(userId: string, amount: number, note?: string) {
    return this.createTransaction(userId, {
      type: "DEPOSIT",
      amount,
      note,
    });
  }

  async processWithdrawal(userId: string, amount: number, withdrawId: string) {
    return this.createTransaction(userId, {
      type: "WITHDRAW",
      amount,
      withdrawId,
      note: `Withdrawal request ${withdrawId}`,
    });
  }

  // Helper method to get withdrawable amount
  async getWithdrawableAmount(userId: string): Promise<number> {
    const wallet = await this.getWalletBalance(userId);
    return wallet.withdrawableAmount;
  }

  // Get wallet statistics - OPTIMIZED with aggregate
  async getWalletStats(userId: string) {
    // Use aggregate query instead of fetching all transactions
    const [user, aggregateStats, recentCount] = await Promise.all([
      // 1. Get user balance
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { walletBalance: true, createdAt: true },
      }),

      // 2. Aggregate by type (1 query thay vì fetch tất cả)
      this.prisma.walletTransaction.groupBy({
        by: ["type"],
        where: { userId },
        _sum: { amount: true },
      }),

      // 3. Count recent transactions (last 30 days)
      this.prisma.walletTransaction.count({
        where: {
          userId,
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Parse aggregate results
    const statsMap = new Map(
      aggregateStats.map((s) => [s.type, Number(s._sum.amount) || 0]),
    );

    return {
      currentBalance: Number(user.walletBalance),
      totalDeposits: statsMap.get("DEPOSIT") || 0,
      totalPurchases: Math.abs(statsMap.get("PURCHASE") || 0),
      totalRefunds: statsMap.get("REFUND") || 0,
      totalWithdrawals: Math.abs(statsMap.get("WITHDRAW") || 0),
      recentTransactions: recentCount,
      memberSince: user.createdAt,
    };
  }

  // =============================================
  // PENDING DEPOSITS - show deposits awaiting webhook confirmation
  // =============================================
  async getPendingDeposits(userId: string) {
    const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000);

    const deposits = await this.prisma.payment.findMany({
      where: {
        userId,
        orderId: null, // Deposits have no orderId
        status: "PENDING",
        createdAt: { gte: thirtyMinAgo }, // Only show last 30 min
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        amount: true,
        method: true,
        status: true,
        payosOrderCode: true,
        payosCheckoutUrl: true,
        createdAt: true,
      },
    });

    return deposits.map((d) => ({
      ...d,
      amount: Number(d.amount),
    }));
  }

  // Cancel a pending deposit (mark as FAILED)
  async cancelDeposit(userId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        orderId: null,
        status: "PENDING",
      },
    });

    if (!payment) {
      throw new NotFoundException("Pending deposit not found");
    }

    // Mark as FAILED in DB first
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: "FAILED" },
    });

    // Also cancel on PayOS so the QR/checkout link is invalidated (best-effort)
    if (payment.payosOrderCode) {
      try {
        await this.payosService.cancelPaymentLink(payment.payosOrderCode);
      } catch (e) {
        this.logger.warn(
          `Failed to cancel PayOS link for ${payment.payosOrderCode}: ${e.message}`,
        );
        // Don't fail the request - DB is already updated
      }
    }

    return { success: true, message: "Deposit cancelled" };
  }
}
