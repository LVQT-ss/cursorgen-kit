import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateDepositPromotionDto } from './dto/create-deposit-promotion.dto';
import { UpdateDepositPromotionDto } from './dto/update-deposit-promotion.dto';
import { Decimal } from '@prisma/client/runtime/library';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { DepositPromotion } from '@prisma/client';

@Injectable()
export class DepositPromotionsService {
    private readonly CACHE_KEY = 'deposit_promotion:active';
    private readonly CACHE_TTL = 300; // 5 minutes

    constructor(
        private readonly prisma: PrismaService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    async create(dto: CreateDepositPromotionDto, createdBy: string) {
        const promotion = await this.prisma.depositPromotion.create({
            data: {
                nameVi: dto.nameVi,
                nameEn: dto.nameEn,
                descriptionVi: dto.descriptionVi,
                descriptionEn: dto.descriptionEn,
                discountPercent: new Decimal(dto.discountPercent),
                minAmount: dto.minAmount ? new Decimal(dto.minAmount) : null,
                maxBonus: dto.maxBonus ? new Decimal(dto.maxBonus) : null,
                startDate: new Date(dto.startDate),
                endDate: dto.endDate ? new Date(dto.endDate) : null,
                isActive: dto.isActive ?? true,
                createdBy,
            },
        });

        // Clear cache
        await this.cacheManager.del(this.CACHE_KEY);

        return promotion;
    }

    async findAll() {
        return this.prisma.depositPromotion.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const promotion = await this.prisma.depositPromotion.findUnique({
            where: { id },
        });

        if (!promotion) {
            throw new NotFoundException('Promotion not found');
        }

        return promotion;
    }

    async findActive(): Promise<DepositPromotion | null> {
        // Try cache first
        const cached = await this.cacheManager.get<DepositPromotion>(this.CACHE_KEY);
        if (cached) {
            return cached;
        }

        const now = new Date();
        const promotion = await this.prisma.depositPromotion.findFirst({
            where: {
                isActive: true,
                startDate: { lte: now },
                OR: [
                    { endDate: null },
                    { endDate: { gte: now } },
                ],
            },
            orderBy: { createdAt: 'desc' },
        });

        // Cache for 5 minutes
        if (promotion) {
            await this.cacheManager.set(this.CACHE_KEY, promotion, this.CACHE_TTL * 1000);
        }

        return promotion;
    }

    async update(id: string, dto: UpdateDepositPromotionDto) {
        await this.findOne(id); // Check exists

        const promotion = await this.prisma.depositPromotion.update({
            where: { id },
            data: {
                ...(dto.nameVi && { nameVi: dto.nameVi }),
                ...(dto.nameEn && { nameEn: dto.nameEn }),
                ...(dto.descriptionVi !== undefined && { descriptionVi: dto.descriptionVi }),
                ...(dto.descriptionEn !== undefined && { descriptionEn: dto.descriptionEn }),
                ...(dto.discountPercent !== undefined && { discountPercent: new Decimal(dto.discountPercent) }),
                ...(dto.minAmount !== undefined && { minAmount: dto.minAmount ? new Decimal(dto.minAmount) : null }),
                ...(dto.maxBonus !== undefined && { maxBonus: dto.maxBonus ? new Decimal(dto.maxBonus) : null }),
                ...(dto.startDate && { startDate: new Date(dto.startDate) }),
                ...(dto.endDate !== undefined && { endDate: dto.endDate ? new Date(dto.endDate) : null }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
            },
        });

        // Clear cache
        await this.cacheManager.del(this.CACHE_KEY);

        return promotion;
    }

    async deactivate(id: string) {
        await this.findOne(id); // Check exists

        const promotion = await this.prisma.depositPromotion.update({
            where: { id },
            data: { isActive: false },
        });

        // Clear cache
        await this.cacheManager.del(this.CACHE_KEY);

        return promotion;
    }

    /**
     * Calculate bonus amount for a deposit
     */
    async calculateBonus(depositAmount: number): Promise<{ bonus: number; promotion: any | null }> {
        const promotion = await this.findActive();

        if (!promotion) {
            return { bonus: 0, promotion: null };
        }

        // Check minimum amount
        if (promotion.minAmount && depositAmount < promotion.minAmount.toNumber()) {
            return { bonus: 0, promotion: null };
        }

        // Calculate bonus
        let bonus = (depositAmount * promotion.discountPercent.toNumber()) / 100;

        // Apply max bonus cap
        if (promotion.maxBonus && bonus > promotion.maxBonus.toNumber()) {
            bonus = promotion.maxBonus.toNumber();
        }

        return {
            bonus: Math.floor(bonus), // Round down to avoid fractional currency
            promotion: {
                id: promotion.id,
                nameVi: promotion.nameVi,
                nameEn: promotion.nameEn,
                discountPercent: promotion.discountPercent.toNumber(),
            },
        };
    }
}
