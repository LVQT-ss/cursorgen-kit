import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CryptoService } from '../../common/crypto/crypto.service';
import { CreateTopupDto } from './dto/create-topup.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { UpdateTopupStatusDto } from './dto/update-topup-status.dto';
import { TopupStatus, PaymentMethod, PaymentStatus } from '@prisma/client';

@Injectable()
export class TopupService {
    constructor(
        private prisma: PrismaService,
        private cryptoService: CryptoService,
    ) { }

    async create(userId: string, dto: CreateTopupDto) {
        // Check service exists
        const service = await this.prisma.gameTopupService.findUnique({
            where: { id: dto.serviceId },
        });

        if (!service || !service.isActive) {
            throw new NotFoundException('Service not found or inactive');
        }

        const price = Number(dto.price);

        // Pre-check wallet balance
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { walletBalance: true },
        });

        if (!user || Number(user.walletBalance) < price) {
            throw new BadRequestException(
                `Insufficient wallet balance. Need ${price.toLocaleString()} VND`
            );
        }

        return this.prisma.$transaction(async (tx) => {
            // 1. Create Topup Request
            const request = await tx.topupRequest.create({
                data: {
                    requestNumber: this.generateRequestNumber(),
                    userId,
                    serviceId: dto.serviceId,
                    gameUsername: dto.gameUsername ? this.cryptoService.encrypt(dto.gameUsername) : null,
                    gamePassword: dto.gamePassword ? this.cryptoService.encrypt(dto.gamePassword) : null,
                    gameServer: dto.gameServer,
                    facebookLink: dto.facebookLink,
                    userNote: dto.userNote,
                    targetUid: dto.targetUid,
                    topupAmount: dto.topupAmount,
                    price: dto.price,
                    status: TopupStatus.PENDING,
                },
            });

            // 2. Deduct wallet balance ATOMICALLY
            const deductResult = await tx.user.updateMany({
                where: {
                    id: userId,
                    walletBalance: { gte: price },
                },
                data: { walletBalance: { decrement: price } },
            });

            if (deductResult.count === 0) {
                throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
            }

            // 3. Record wallet transaction
            await tx.walletTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount: price * -1,
                    balanceBefore: 0,
                    balanceAfter: 0,
                    note: `Topup: ${service.nameVi} (${request.requestNumber})`,
                },
            });

            return request;
        });
    }

    // --- Service Management (Admin) ---

    async createService(dto: CreateServiceDto) {
        // Ensure pricingOptions is passed as Json compatible, checking if it's undefined
        const data: any = { ...dto };
        if (!data.pricingOptions) data.pricingOptions = [];
        if (!data.inputType) data.inputType = 'UID_ONLY';

        return this.prisma.gameTopupService.create({
            data: data,
        });
    }

    async updateService(id: string, dto: UpdateServiceDto) {
        return this.prisma.gameTopupService.update({
            where: { id },
            data: dto,
        });
    }

    async deleteService(id: string) {
        // Soft delete or hard delete? Let's assume toggle active for now, or delete if no orders. 
        // For CRUD page typically delete is hard delete, but safer to check constraints.
        // Prisma will fail if related records exist. Let's try Delete.
        return this.prisma.gameTopupService.delete({
            where: { id },
        });
    }

    // --- Admin Portal Methods ---

    async getPendingRequests() {
        // Get requests that are PENDING or PAID (if we had paid status)
        // For now PENDING implies waiting for processing
        return this.prisma.topupRequest.findMany({
            where: { status: { in: [TopupStatus.PENDING, 'PROCESSING'] } }, // PROCESSING = Staff picked up
            orderBy: { createdAt: 'asc' },
            include: { service: true, user: true },
        });
    }

    async getRequestCredentials(id: string) {
        const request = await this.prisma.topupRequest.findUnique({ where: { id } });
        if (!request) throw new NotFoundException('Order not found');

        return {
            username: this.cryptoService.decrypt(request.gameUsername),
            password: this.cryptoService.decrypt(request.gamePassword),
        };
    }


    async findAllServices(categoryId?: string) {
        let categoryFilter: any = undefined;

        if (categoryId) {
            // Find all child category IDs (services may be assigned to sub-categories)
            const childCategories = await this.prisma.category.findMany({
                where: { parentId: categoryId },
                select: { id: true },
            });
            const childIds = childCategories.map(c => c.id);

            // Include services from this category AND all child categories
            const allCategoryIds = [categoryId, ...childIds];
            categoryFilter = { categoryId: { in: allCategoryIds } };
        }

        return this.prisma.gameTopupService.findMany({
            where: {
                isActive: true,
                ...categoryFilter,
            },
            orderBy: { sortOrder: 'asc' },
            include: {
                category: true,
            },
        });
    }

    async findServiceBySlug(slug: string) {
        const service = await this.prisma.gameTopupService.findFirst({
            where: {
                OR: [
                    { slugVi: slug },
                    { slugEn: slug },
                ],
                isActive: true,
            },
            include: {
                category: true,
            },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        return service;
    }

    async findAllServicesAdmin(categoryId?: string) {
        return this.prisma.gameTopupService.findMany({
            where: categoryId ? { categoryId } : {},
            orderBy: { sortOrder: 'asc' },
            include: {
                category: true,
            },
        });
    }

    async findAll(userId?: string) {
        const where = userId ? { userId } : {};
        return this.prisma.topupRequest.findMany({
            where,
            include: {
                service: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string, userId?: string) {
        const where: any = { id };
        if (userId) where.userId = userId;

        const request = await this.prisma.topupRequest.findUnique({
            where,
            include: { service: true },
        });

        if (!request) throw new NotFoundException('Topup request not found');
        return request;
    }

    async updateStatus(id: string, dto: UpdateTopupStatusDto, adminId: string) {
        const request = await this.prisma.topupRequest.findUnique({
            where: { id },
            include: { service: true },
        });

        if (!request) {
            throw new NotFoundException('Topup request not found');
        }

        const updated = await this.prisma.topupRequest.update({
            where: { id },
            data: {
                status: dto.status,
                processedBy: adminId,
                processedAt: new Date(),
                adminNote: dto.adminNote,
            },
        });

        // Refund wallet when cancelled
        if (dto.status === TopupStatus.FAILED) {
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
                    note: `Refund for failed topup: ${request.service.nameVi} (${request.requestNumber})`,
                },
            });
        }

        return updated;
    }

    private generateRequestNumber(): string {
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `TP-${timestamp}-${random}`;
    }
}
