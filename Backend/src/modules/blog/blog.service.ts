import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { CreateBlogCategoryDto } from './dto/create-blog-category.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

@Injectable()
export class BlogService {
    constructor(private readonly prisma: PrismaService) { }

    // --- Public ---

    async findAllPosts(query: any) {
        const page = Number(query.page) || 1;
        const limit = Number(query.limit) || 10;
        const categorySlug = query.categorySlug;

        const skip = (page - 1) * limit;

        const where: any = { publishedAt: { not: null } };
        if (categorySlug) {
            where.category = { slugEn: categorySlug }; // or slugVi depending on locale? simplifying for now
            // Actually better to support both or filter by id if frontend resolves slug first
        }

        const [posts, total] = await Promise.all([
            this.prisma.blogPost.findMany({
                where,
                include: { category: true, author: { select: { fullName: true } } },
                orderBy: { publishedAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.blogPost.count({ where })
        ]);

        return {
            data: posts,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    }

    async findPostBySlug(slug: string) {
        const post = await this.prisma.blogPost.findFirst({
            where: {
                OR: [{ slugVi: slug }, { slugEn: slug }],
                publishedAt: { not: null }
            },
            include: { category: true, author: { select: { fullName: true } } }
        });
        if (!post) throw new NotFoundException('Post not found');

        // Increment view count in background (non-blocking)
        this.prisma.blogPost.update({
            where: { id: post.id },
            data: { viewCount: { increment: 1 } },
        }).catch(() => { /* silently fail */ });

        return post;
    }

    async findAllCategories() {
        return this.prisma.blogCategory.findMany({
            orderBy: { sortOrder: 'asc' }
        });
    }

    // --- Admin ---

    // --- Admin ---
    // --- Admin ---
    async createPost(userId: string, dto: CreateBlogPostDto) {
        const { status, tags, ...rest } = dto;

        // Map status to publishedAt logic
        let publishedAt = null;
        if (status === 'PUBLISHED') {
            publishedAt = new Date();
        }

        return this.prisma.blogPost.create({
            data: {
                ...rest,
                status: status || 'DRAFT', // Ensure status is set
                authorId: userId,
                publishedAt
            }
        });
    }

    async updatePost(id: string, dto: UpdateBlogPostDto) {
        const { status, tags, ...rest } = dto;

        const updateData: any = { ...rest };
        if (status) {
            updateData.status = status;
            if (status === 'PUBLISHED') {
                updateData.publishedAt = new Date();
            } else if (status === 'DRAFT' || status === 'ARCHIVED') {
                updateData.publishedAt = null;
            }
        }

        return this.prisma.blogPost.update({
            where: { id },
            data: updateData
        });
    }

    async deletePost(id: string) {
        return this.prisma.blogPost.delete({ where: { id } });
    }

    async getAdminPosts(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            this.prisma.blogPost.findMany({
                include: { category: true, author: { select: { fullName: true } } },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.blogPost.count()
        ]);
        return {
            data: posts,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    }
}
