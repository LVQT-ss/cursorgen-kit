import { Injectable, NotFoundException, BadRequestException, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { PaymentsService } from '../payments/payments.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { WalletFilterDto } from './dto/wallet-filter.dto';
import { WalletTransactionType } from '@prisma/client';

@Injectable()
export class WalletService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => PaymentsService))
    private paymentsService: PaymentsService,
  ) { }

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
      throw new NotFoundException('User not found');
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
          createdAt: filters.sortOrder || 'desc',
        },
        skip: filters.skip,
        take: filters.take,
      }),
      this.prisma.walletTransaction.count({ where }),
    ]);

    // Calculate balance at each transaction (simplified)
    let runningBalance = 0;
    const transactionsWithBalance = transactions.map(tx => {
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
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        walletBalance: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const balanceBefore = Number(user.walletBalance);
    const amount = dto.type === 'PURCHASE' || dto.type === 'WITHDRAW'
      ? -Math.abs(dto.amount)
      : dto.amount;

    const balanceAfter = balanceBefore + amount;

    // Prevent negative balance for purchases
    if (dto.type === 'PURCHASE' && balanceAfter < 0) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create transaction record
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

      // Update user balance
      await tx.user.update({
        where: { id: userId },
        data: {
          walletBalance: balanceAfter,
        },
      });

      return transaction;
    });
  }

  async refundToWallet(userId: string, amount: number, orderId: string, note?: string) {
    return this.createTransaction(userId, {
      type: 'REFUND',
      amount,
      orderId,
      note: note || `Refund for order ${orderId}`,
    });
  }

  async deductFromWallet(userId: string, amount: number, orderId: string, note?: string) {
    return this.createTransaction(userId, {
      type: 'PURCHASE',
      amount,
      orderId,
      note: note || `Payment for order ${orderId}`,
    });
  }

  async addToWallet(userId: string, amount: number, note?: string) {
    return this.createTransaction(userId, {
      type: 'DEPOSIT',
      amount,
      note,
    });
  }

  async processWithdrawal(userId: string, amount: number, withdrawId: string) {
    return this.createTransaction(userId, {
      type: 'WITHDRAW',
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

  // Get wallet statistics
  async getWalletStats(userId: string) {
    const [transactions, user] = await Promise.all([
      this.prisma.walletTransaction.findMany({
        where: { userId },
        select: {
          type: true,
          amount: true,
          createdAt: true,
        },
      }),
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          walletBalance: true,
          createdAt: true,
        },
      }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate stats
    const totalDeposits = transactions
      .filter(tx => tx.type === 'DEPOSIT')
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const totalPurchases = transactions
      .filter(tx => tx.type === 'PURCHASE')
      .reduce((sum, tx) => sum + Math.abs(Number(tx.amount)), 0);

    const totalRefunds = transactions
      .filter(tx => tx.type === 'REFUND')
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const totalWithdrawals = transactions
      .filter(tx => tx.type === 'WITHDRAW')
      .reduce((sum, tx) => sum + Math.abs(Number(tx.amount)), 0);

    // Recent transactions (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentTransactions = transactions.filter(
      tx => tx.createdAt >= thirtyDaysAgo
    ).length;

    return {
      currentBalance: Number(user.walletBalance),
      totalDeposits,
      totalPurchases,
      totalRefunds,
      totalWithdrawals,
      recentTransactions,
      memberSince: user.createdAt,
    };
  }
}