import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CryptoService } from '../../common/crypto/crypto.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CreateSkinDto } from './dto/create-skin.dto';
import { SkinTradeStatus } from '@prisma/client';

@Injectable()
export class SkinsService {
    constructor(
        private prisma: PrismaService,
        private cryptoService: CryptoService,
    ) { }

    // --- Admin ---
    async createSkin(dto: CreateSkinDto) {
        return this.prisma.cs2Skin.create({
            data: {
                ...dto,
                currency: 'VND',
                isAvailable: true,
            },
        });
    }

    async updateSkinAvailability(id: string, isAvailable: boolean) {
        return this.prisma.cs2Skin.update({
            where: { id },
            data: { isAvailable },
        });
    }

    async updateSkin(id: string, data: any) {
        return this.prisma.cs2Skin.update({
            where: { id },
            data,
        });
    }

    async deleteSkin(id: string) {
        return this.prisma.cs2Skin.delete({
            where: { id },
        });
    }

    async getTradeRequests() {
        return this.prisma.skinTradeRequest.findMany({
            where: {
                status: { in: [SkinTradeStatus.PENDING, SkinTradeStatus.PAID, 'WAITING_TRADE'] }
            },
            include: { skin: true, user: true },
            orderBy: { createdAt: 'asc' },
        });
    }

    async updateRequestStatus(id: string, status: SkinTradeStatus, adminId: string, note?: string) {
        const request = await this.prisma.skinTradeRequest.findUnique({
            where: { id },
            include: { skin: true },
        });

        if (!request) {
            throw new NotFoundException('Trade request not found');
        }

        const updated = await this.prisma.skinTradeRequest.update({
            where: { id },
            data: {
                status,
                processedBy: adminId,
                processedAt: new Date(),
                adminNote: note
            },
        });

        if (status === 'COMPLETED') {
            // Permanently sold — keep skin unavailable
            await this.prisma.cs2Skin.update({
                where: { id: request.skinId },
                data: { isAvailable: false },
            });
        }

        if (status === 'CANCELLED') {
            // Refund wallet + make skin available again
            await this.prisma.cs2Skin.update({
                where: { id: request.skinId },
                data: { isAvailable: true },
            });

            // Refund to wallet atomically
            const refundAmount = Number(request.price);
            await this.prisma.user.update({
                where: { id: request.userId },
                data: { walletBalance: { increment: refundAmount } },
            });

            await this.prisma.walletTransaction.create({
                data: {
                    userId: request.userId,
                    type: 'REFUND',
                    amount: refundAmount,
                    balanceBefore: 0,
                    balanceAfter: 0,
                    note: `Refund for cancelled skin trade: ${request.skin.name} (${request.requestNumber})`,
                },
            });
        }

        return updated;
    }

    // --- User ---
    async findAllAvailable(categoryId?: string) {
        return this.prisma.cs2Skin.findMany({
            where: {
                isAvailable: true,
                ...(categoryId && { categoryId }),
            },
            orderBy: { createdAt: 'desc' },
            include: {
                category: true,
            },
        });
    }

    async createTradeRequest(userId: string, dto: CreateTradeDto) {
        const skin = await this.prisma.cs2Skin.findUnique({
            where: { id: dto.skinId },
        });

        if (!skin) {
            throw new NotFoundException('Skin not found');
        }

        if (!skin.isAvailable) {
            throw new BadRequestException('Skin is no longer available');
        }

        const skinPrice = Number(skin.price);

        // Pre-check wallet balance
        const wallet = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { walletBalance: true },
        });

        if (!wallet || Number(wallet.walletBalance) < skinPrice) {
            throw new BadRequestException(
                `Insufficient wallet balance. Need ${skinPrice.toLocaleString()} VND`
            );
        }

        return this.prisma.$transaction(async (tx) => {
            // 1. Mark skin unavailable
            await tx.cs2Skin.update({
                where: { id: skin.id },
                data: { isAvailable: false },
            });

            // 2. Create trade request with PAID status
            const request = await tx.skinTradeRequest.create({
                data: {
                    requestNumber: this.generateRequestNumber(),
                    userId,
                    skinId: dto.skinId,
                    steamTradeLink: this.cryptoService.encrypt(dto.steamTradeLink),
                    price: skin.price,
                    status: SkinTradeStatus.PAID,
                },
            });

            // 3. Deduct wallet balance ATOMICALLY (same pattern as orders)
            const deductResult = await tx.user.updateMany({
                where: {
                    id: userId,
                    walletBalance: { gte: skinPrice },
                },
                data: { walletBalance: { decrement: skinPrice } },
            });

            if (deductResult.count === 0) {
                throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
            }

            // 4. Record wallet transaction
            await tx.walletTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount: skinPrice * -1,
                    balanceBefore: 0,
                    balanceAfter: 0,
                    note: `Skin trade: ${skin.name} (${request.requestNumber})`,
                },
            });

            return request;
        });
    }

    async findAllRequests(userId?: string) {
        const where = userId ? { userId } : {};
        return this.prisma.skinTradeRequest.findMany({
            where,
            include: { skin: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    private generateRequestNumber(): string {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `SK-${timestamp}-${random}`;
    }
}
