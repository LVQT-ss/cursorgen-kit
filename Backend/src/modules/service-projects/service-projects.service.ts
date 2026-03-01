import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ServiceProjectStatus } from '@prisma/client';
import { CreateProjectDto } from './dto/create-project.dto';
import { SendQuoteDto, UpdateProgressDto, UpdateDeliveryDto, CancelProjectDto, CustomerRevisionDto } from './dto/update-project.dto';
import { ProjectFilterDto } from './dto/project-filter.dto';
import { CreateProjectMessageDto } from './dto/create-message.dto';

const VALID_SERVICE_TYPES = ['CODE_FIX', 'WEB_DEV', 'MOBILE_APP'];

const SUBMISSION_FEE: Record<string, number> = {
    Basic: 50_000,
    Standard: 100_000,
    Premium: 200_000,
};

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
    PENDING: ['QUOTED', 'CANCELLED'],
    QUOTED: ['DEPOSIT_PAID', 'CANCELLED'],
    DEPOSIT_PAID: ['IN_PROGRESS'],
    IN_PROGRESS: ['MILESTONE_REVIEW', 'REVIEW', 'CANCELLED'],
    MILESTONE_REVIEW: ['IN_PROGRESS'],
    REVIEW: ['REVISION', 'FINAL_PAYMENT'],
    REVISION: ['REVIEW'],
    FINAL_PAYMENT: ['COMPLETED'],
    COMPLETED: [],
    CANCELLED: [],
};

@Injectable()
export class ServiceProjectsService {
    constructor(private prisma: PrismaService) { }

    // ========== Customer Methods ==========

    async create(userId: string, dto: CreateProjectDto) {
        if (!VALID_SERVICE_TYPES.includes(dto.serviceType)) {
            throw new BadRequestException(`Invalid serviceType. Must be one of: ${VALID_SERVICE_TYPES.join(', ')}`);
        }

        const tierLabel = dto.tierLabel || 'Basic';
        const fee = SUBMISSION_FEE[tierLabel];
        if (!fee) {
            throw new BadRequestException(`Invalid tier. Must be one of: ${Object.keys(SUBMISSION_FEE).join(', ')}`);
        }

        return this.prisma.$transaction(async (tx) => {
            // Check wallet balance
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: { walletBalance: true },
            });

            if (!user) throw new NotFoundException('User not found');

            const balance = Number(user.walletBalance);
            if (balance < fee) {
                throw new BadRequestException(
                    `Số dư ví không đủ. Cần ${fee.toLocaleString('vi-VN')}đ, hiện có ${balance.toLocaleString('vi-VN')}đ`
                );
            }

            // Deduct fee
            const deductResult = await tx.user.updateMany({
                where: { id: userId, walletBalance: { gte: fee } },
                data: { walletBalance: { decrement: fee } },
            });
            if (deductResult.count === 0) {
                throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
            }

            // Create project
            const project = await tx.serviceProject.create({
                data: {
                    projectNumber: this.generateProjectNumber(),
                    userId,
                    serviceType: dto.serviceType,
                    tier: 'BASIC',
                    tierLabel,
                    quotedPrice: 0,
                    depositPercent: 0,
                    depositAmount: 0,
                    finalAmount: 0,
                    requirements: dto.requirements,
                    status: ServiceProjectStatus.PENDING,
                },
                include: { user: { select: { id: true, fullName: true, email: true } } },
            });

            // Record wallet transaction
            await tx.walletTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount: fee * -1,
                    balanceBefore: balance,
                    balanceAfter: balance - fee,
                    note: `Phí gửi yêu cầu dịch vụ ${tierLabel}: ${project.projectNumber}`,
                },
            });

            await tx.serviceProjectMessage.create({
                data: {
                    projectId: project.id,
                    senderId: 'SYSTEM',
                    senderType: 'SYSTEM',
                    content: `Project submitted by customer. Submission fee: ${fee.toLocaleString('vi-VN')} VND (${tierLabel})`,
                    contentType: 'STATUS_UPDATE',
                    statusFrom: null,
                    statusTo: 'PENDING',
                },
            });

            return project;
        });
    }

    async findUserProjects(userId: string) {
        return this.prisma.serviceProject.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findUserProject(id: string, userId: string) {
        const project = await this.prisma.serviceProject.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, fullName: true, email: true, avatar: true } },
                messages: { orderBy: { createdAt: 'asc' } },
                payments: true,
            },
        });

        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');

        return project;
    }

    async customerSendMessage(projectId: string, userId: string, dto: CreateProjectMessageDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id: projectId } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');

        return this.prisma.serviceProjectMessage.create({
            data: {
                projectId,
                senderId: userId,
                senderType: 'CUSTOMER',
                content: dto.content,
                contentType: dto.contentType || 'TEXT',
                attachments: dto.attachments as any,
            },
        });
    }

    async customerApprove(id: string, userId: string) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');

        if (project.status === ServiceProjectStatus.REVIEW) {
            const updated = await this.prisma.serviceProject.update({
                where: { id },
                data: { status: ServiceProjectStatus.FINAL_PAYMENT },
            });
            await this.createSystemMessage(id, 'REVIEW', 'FINAL_PAYMENT', 'Customer approved delivery');
            return updated;
        }
        if (project.status === ServiceProjectStatus.MILESTONE_REVIEW) {
            const updated = await this.prisma.serviceProject.update({
                where: { id },
                data: { status: ServiceProjectStatus.IN_PROGRESS },
            });
            await this.createSystemMessage(id, 'MILESTONE_REVIEW', 'IN_PROGRESS', 'Customer approved milestone');
            return updated;
        }

        throw new BadRequestException('Project is not in a reviewable state');
    }

    async customerRequestRevision(id: string, userId: string, dto: CustomerRevisionDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');
        if (project.status !== ServiceProjectStatus.REVIEW) {
            throw new BadRequestException('Project is not in REVIEW state');
        }

        const updated = await this.prisma.serviceProject.update({
            where: { id },
            data: {
                status: ServiceProjectStatus.REVISION,
                revisionCount: { increment: 1 },
            },
        });

        await this.createSystemMessage(id, 'REVIEW', 'REVISION', `Customer requested revision #${updated.revisionCount}: ${dto.revisionNote}`);

        return updated;
    }

    async customerPayFinal(id: string, userId: string) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');
        if (project.status !== ServiceProjectStatus.FINAL_PAYMENT) {
            throw new BadRequestException('Project is not awaiting final payment');
        }

        const finalAmount = Number(project.finalAmount);

        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: { walletBalance: true },
            });

            if (!user || Number(user.walletBalance) < finalAmount) {
                throw new BadRequestException(`Insufficient wallet balance. Need ${finalAmount.toLocaleString()} VND`);
            }

            const deductResult = await tx.user.updateMany({
                where: { id: userId, walletBalance: { gte: finalAmount } },
                data: { walletBalance: { decrement: finalAmount } },
            });

            if (deductResult.count === 0) {
                throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
            }

            await tx.walletTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount: finalAmount * -1,
                    balanceBefore: 0,
                    balanceAfter: 0,
                    note: `Service Project final payment: ${project.projectNumber}`,
                },
            });

            const updated = await tx.serviceProject.update({
                where: { id },
                data: {
                    status: ServiceProjectStatus.COMPLETED,
                    finalPaidAt: new Date(),
                    actualDelivery: new Date(),
                    progressPercent: 100,
                },
            });

            await tx.serviceProjectMessage.create({
                data: {
                    projectId: id,
                    senderId: 'SYSTEM',
                    senderType: 'SYSTEM',
                    content: 'Final payment completed. Project delivered!',
                    contentType: 'STATUS_UPDATE',
                    statusFrom: 'FINAL_PAYMENT',
                    statusTo: 'COMPLETED',
                },
            });

            return updated;
        });
    }

    // ========== Admin Methods ==========

    async adminGetAll(filters: ProjectFilterDto) {
        const where: any = {};

        if (filters.status) {
            where.status = filters.status;
        }

        if (filters.search) {
            where.OR = [
                { projectNumber: { contains: filters.search, mode: 'insensitive' } },
                { user: { fullName: { contains: filters.search, mode: 'insensitive' } } },
                { user: { email: { contains: filters.search, mode: 'insensitive' } } },
            ];
        }

        if (filters.serviceType) {
            where.serviceType = filters.serviceType;
        }

        if (filters.dateFrom || filters.dateTo) {
            where.createdAt = {};
            if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
            if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
        }

        const [data, total] = await Promise.all([
            this.prisma.serviceProject.findMany({
                where,
                include: {
                    user: { select: { id: true, fullName: true, email: true, avatar: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip: filters.skip,
                take: filters.take,
            }),
            this.prisma.serviceProject.count({ where }),
        ]);

        return {
            data,
            meta: {
                page: filters.page,
                limit: filters.limit,
                total,
                totalPages: Math.ceil(total / filters.take),
            },
        };
    }

    async adminGetStats() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [
            pendingCount,
            inProgressCount,
            awaitingPaymentCount,
            completedThisMonth,
            revenueThisMonth,
            totalActive,
        ] = await Promise.all([
            this.prisma.serviceProject.count({ where: { status: ServiceProjectStatus.PENDING } }),
            this.prisma.serviceProject.count({
                where: { status: { in: [ServiceProjectStatus.IN_PROGRESS, ServiceProjectStatus.MILESTONE_REVIEW, ServiceProjectStatus.DEPOSIT_PAID] } },
            }),
            this.prisma.serviceProject.count({ where: { status: ServiceProjectStatus.FINAL_PAYMENT } }),
            this.prisma.serviceProject.count({
                where: { status: ServiceProjectStatus.COMPLETED, actualDelivery: { gte: startOfMonth } },
            }),
            this.prisma.serviceProject.aggregate({
                where: { status: ServiceProjectStatus.COMPLETED, actualDelivery: { gte: startOfMonth } },
                _sum: { quotedPrice: true },
            }),
            this.prisma.serviceProject.count({
                where: { status: { notIn: [ServiceProjectStatus.COMPLETED, ServiceProjectStatus.CANCELLED] } },
            }),
        ]);

        return {
            pendingCount,
            inProgressCount,
            awaitingPaymentCount,
            completedThisMonth,
            revenueThisMonth: revenueThisMonth._sum.quotedPrice || 0,
            totalActive,
        };
    }

    async adminGetProject(id: string) {
        const project = await this.prisma.serviceProject.findUnique({
            where: { id },
            include: {
                user: { select: { id: true, fullName: true, email: true, phone: true, avatar: true } },
                messages: { orderBy: { createdAt: 'asc' } },
                payments: true,
            },
        });

        if (!project) throw new NotFoundException('Project not found');
        return project;
    }

    async adminSendQuote(id: string, dto: SendQuoteDto, adminId: string) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.status !== ServiceProjectStatus.PENDING) {
            throw new BadRequestException('Can only send quote for PENDING projects');
        }

        const pricing = this.calculatePaymentTier(dto.quotedPrice);
        const estimatedDelivery = dto.estimatedDays
            ? new Date(Date.now() + dto.estimatedDays * 24 * 60 * 60 * 1000)
            : null;

        const updated = await this.prisma.serviceProject.update({
            where: { id },
            data: {
                status: ServiceProjectStatus.QUOTED,
                quotedPrice: dto.quotedPrice,
                tier: pricing.tier as any,
                tierLabel: pricing.tierLabel,
                depositPercent: pricing.depositPercent,
                depositAmount: pricing.depositAmount,
                milestoneAmount: pricing.milestoneAmount,
                finalAmount: pricing.finalAmount,
                estimatedDays: dto.estimatedDays,
                estimatedDelivery: estimatedDelivery,
                assignedTo: adminId,
                adminNote: dto.adminNote,
            },
        });

        const priceFormatted = dto.quotedPrice.toLocaleString('vi-VN');
        await this.createSystemMessage(id, 'PENDING', 'QUOTED',
            `Admin sent quotation: ${priceFormatted} VND (Deposit: ${pricing.depositPercent}% = ${pricing.depositAmount.toLocaleString('vi-VN')} VND)${dto.estimatedDays ? `, estimated ${dto.estimatedDays} days` : ''}`);

        return updated;
    }

    async adminUpdateProgress(id: string, dto: UpdateProgressDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');

        return this.prisma.serviceProject.update({
            where: { id },
            data: {
                progressPercent: dto.progressPercent,
                progressNote: dto.progressNote,
            },
        });
    }

    async adminUpdateDelivery(id: string, dto: UpdateDeliveryDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');

        return this.prisma.serviceProject.update({
            where: { id },
            data: {
                deliveryUrl: dto.deliveryUrl,
                deliveryFiles: dto.deliveryFiles as any,
                deliveryNote: dto.deliveryNote,
            },
        });
    }

    async adminUpdateStatus(id: string, newStatus: string, adminId: string, adminNote?: string) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');

        const allowed = ALLOWED_TRANSITIONS[project.status] || [];
        if (!allowed.includes(newStatus)) {
            throw new BadRequestException(`Cannot transition from ${project.status} to ${newStatus}`);
        }

        const data: any = { status: newStatus };

        if (newStatus === 'IN_PROGRESS' && !project.startedAt) {
            data.startedAt = new Date();
        }

        if (adminNote) {
            data.adminNote = adminNote;
        }

        const updated = await this.prisma.serviceProject.update({ where: { id }, data });

        await this.createSystemMessage(id, project.status, newStatus,
            `Status updated to ${newStatus}${adminNote ? `: ${adminNote}` : ''}`);

        return updated;
    }

    async adminSendMessage(projectId: string, adminId: string, dto: CreateProjectMessageDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id: projectId } });
        if (!project) throw new NotFoundException('Project not found');

        return this.prisma.serviceProjectMessage.create({
            data: {
                projectId,
                senderId: adminId,
                senderType: 'ADMIN',
                content: dto.content,
                contentType: dto.contentType || 'TEXT',
                attachments: dto.attachments as any,
            },
        });
    }

    async adminCancel(id: string, adminId: string, dto: CancelProjectDto) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');

        if (project.status === ServiceProjectStatus.COMPLETED || project.status === ServiceProjectStatus.CANCELLED) {
            throw new BadRequestException('Cannot cancel a completed or already cancelled project');
        }

        const data: any = {
            status: ServiceProjectStatus.CANCELLED,
            cancelledAt: new Date(),
            cancelReason: dto.cancelReason,
        };

        if (dto.refundAmount && dto.refundAmount > 0 && project.depositPaidAt) {
            // Validate refund does not exceed total paid
            const totalPaid = Number(project.depositAmount || 0) + (project.milestonePaidAt ? Number(project.milestoneAmount || 0) : 0);
            if (dto.refundAmount > totalPaid) {
                throw new BadRequestException(`Số tiền hoàn không được vượt quá tổng đã thanh toán: ${totalPaid.toLocaleString('vi-VN')} VND`);
            }

            data.refundAmount = dto.refundAmount;

            const user = await this.prisma.user.findUnique({ where: { id: project.userId } });
            const balanceBefore = Number(user?.walletBalance || 0);
            const balanceAfter = balanceBefore + dto.refundAmount;

            await this.prisma.user.update({
                where: { id: project.userId },
                data: { walletBalance: { increment: dto.refundAmount } },
            });

            await this.prisma.walletTransaction.create({
                data: {
                    userId: project.userId,
                    type: 'REFUND',
                    amount: dto.refundAmount,
                    balanceBefore,
                    balanceAfter,
                    note: `Refund for cancelled service project: ${project.projectNumber}`,
                },
            });
        }

        const updated = await this.prisma.serviceProject.update({ where: { id }, data });

        await this.createSystemMessage(id, project.status, 'CANCELLED',
            `Project cancelled: ${dto.cancelReason}${dto.refundAmount ? ` (Refund: ${dto.refundAmount.toLocaleString('vi-VN')} VND)` : ''}`);

        return updated;
    }

    // ========== Deposit Payment ==========

    async payDeposit(id: string, userId: string) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new ForbiddenException('Access denied');
        if (project.status !== ServiceProjectStatus.QUOTED) {
            throw new BadRequestException('Project is not in QUOTED state');
        }

        const depositAmount = Number(project.depositAmount);

        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: { walletBalance: true },
            });

            if (!user || Number(user.walletBalance) < depositAmount) {
                throw new BadRequestException(`Insufficient wallet balance. Need ${depositAmount.toLocaleString()} VND`);
            }

            const deductResult = await tx.user.updateMany({
                where: { id: userId, walletBalance: { gte: depositAmount } },
                data: { walletBalance: { decrement: depositAmount } },
            });

            if (deductResult.count === 0) {
                throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
            }

            await tx.walletTransaction.create({
                data: {
                    userId,
                    type: 'PURCHASE',
                    amount: depositAmount * -1,
                    balanceBefore: 0,
                    balanceAfter: 0,
                    note: `Service Project deposit: ${project.projectNumber}`,
                },
            });

            const updated = await tx.serviceProject.update({
                where: { id },
                data: {
                    status: ServiceProjectStatus.DEPOSIT_PAID,
                    depositPaidAt: new Date(),
                },
            });

            await tx.serviceProjectMessage.create({
                data: {
                    projectId: id,
                    senderId: 'SYSTEM',
                    senderType: 'SYSTEM',
                    content: `Deposit of ${depositAmount.toLocaleString('vi-VN')} VND paid successfully`,
                    contentType: 'STATUS_UPDATE',
                    statusFrom: 'QUOTED',
                    statusTo: 'DEPOSIT_PAID',
                },
            });

            return updated;
        });
    }

    // ========== Helpers ==========

    private calculatePaymentTier(quotedPrice: number) {
        if (quotedPrice < 5_000_000) {
            return {
                tier: 'BASIC',
                tierLabel: 'Basic',
                depositPercent: 100,
                depositAmount: quotedPrice,
                milestoneAmount: null,
                finalAmount: 0,
            };
        }

        if (quotedPrice <= 30_000_000) {
            const deposit = Math.round(quotedPrice * 0.3);
            return {
                tier: 'STANDARD',
                tierLabel: 'Standard',
                depositPercent: 30,
                depositAmount: deposit,
                milestoneAmount: null,
                finalAmount: quotedPrice - deposit,
            };
        }

        const deposit = Math.round(quotedPrice * 0.2);
        const milestone = Math.round(quotedPrice * 0.4);
        return {
            tier: 'PREMIUM',
            tierLabel: 'Premium',
            depositPercent: 20,
            depositAmount: deposit,
            milestoneAmount: milestone,
            finalAmount: quotedPrice - deposit - milestone,
        };
    }

    private async createSystemMessage(projectId: string, statusFrom: string | null, statusTo: string, content: string) {
        return this.prisma.serviceProjectMessage.create({
            data: {
                projectId,
                senderId: 'SYSTEM',
                senderType: 'SYSTEM',
                content,
                contentType: 'STATUS_UPDATE',
                statusFrom: statusFrom,
                statusTo: statusTo,
            },
        });
    }

    async customerRate(id: string, userId: string, dto: { rating: number; review?: string }) {
        const project = await this.prisma.serviceProject.findUnique({ where: { id } });
        if (!project) throw new NotFoundException('Project not found');
        if (project.userId !== userId) throw new BadRequestException('Not your project');
        if (project.status !== 'COMPLETED') throw new BadRequestException('Project must be completed before rating');
        if (project.customerRating) throw new BadRequestException('Already rated');
        if (dto.rating < 1 || dto.rating > 5) throw new BadRequestException('Rating must be 1-5');

        return this.prisma.serviceProject.update({
            where: { id },
            data: {
                customerRating: dto.rating,
                customerReview: dto.review || null,
            },
        });
    }

    private generateProjectNumber(): string {
        const now = new Date();
        const date = now.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `WP-${date}-${random}`;
    }
}
