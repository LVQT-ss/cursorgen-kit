import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async updateProfile(userId: string, dto: UpdateProfileDto) {
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: {
                fullName: dto.fullName,
                phone: dto.phone,
            },
        });

        const { passwordHash, ...sanitizedUser } = user;
        return { data: sanitizedUser };
    }

    // --- Admin ---
    async getAllUsers(filters: { search?: string; role?: string; page?: number; limit?: number }) {
        const { search, role, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { fullName: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (role) {
            const roles = role.split(',').map(r => r.trim());
            where.role = roles.length === 1 ? roles[0] : { in: roles };
        }

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip: Number(skip),
                take: Number(limit),
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    fullName: true,
                    role: true,
                    status: true,
                    walletBalance: true,
                    permissions: true,
                    createdAt: true,
                },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            meta: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / Number(limit)),
            },
        };
    }

    async updateUserStatus(userId: string, status: 'ACTIVE' | 'BANNED' | 'INACTIVE') {
        return this.prisma.user.update({
            where: { id: userId },
            data: { status },
            select: { id: true, status: true },
        });
    }
    async updatePermissions(userId: string, permissions: string[]) {
        return this.prisma.user.update({
            where: { id: userId },
            data: { permissions },
            select: { id: true, permissions: true },
        });
    }
}
