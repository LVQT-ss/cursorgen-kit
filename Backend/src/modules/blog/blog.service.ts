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
        return post;
    }

    async findAllCategories() {
        return this.prisma.blogCategory.findMany({
            orderBy: { sortOrder: 'asc' }
        });
    }

    // --- Admin ---

    async createPost(userId: string, dto: CreateBlogPostDto) {
        const { isPublished, tags, ...rest } = dto;
        return this.prisma.blogPost.create({
            data: {
                ...rest,
                authorId: userId,
                publishedAt: isPublished ? new Date() : null
            }
        });
    }

    // Additional admin methods (update, delete) could be added here
}
