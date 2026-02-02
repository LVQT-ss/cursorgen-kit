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
        const request = await this.prisma.skinTradeRequest.update({
            where: { id },
            data: {
                status,
                processedBy: adminId,
                processedAt: new Date(),
                adminNote: note
            },
        });

        if (status === 'COMPLETED') {
            // Permanently sold
            await this.prisma.cs2Skin.update({
                where: { id: request.skinId },
                data: { isAvailable: false },
            });
        }

        return request;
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

        // Lock skin creation in translation usually, but here simple flow:
        // Mark skin unavailable immediately? Or waiting for payment?
        // BUSINESS_FLOWS says: "Mark skin as unavailable"
        return this.prisma.$transaction(async (tx) => {
            // 1. Mark unavailable
            await tx.cs2Skin.update({
                where: { id: skin.id },
                data: { isAvailable: false },
            });

            // 2. Create Request
            const request = await tx.skinTradeRequest.create({
                data: {
                    requestNumber: this.generateRequestNumber(),
                    userId,
                    skinId: dto.skinId,
                    steamTradeLink: this.cryptoService.encrypt(dto.steamTradeLink),
                    price: skin.price,
                    status: SkinTradeStatus.PENDING,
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
