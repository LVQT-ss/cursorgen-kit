import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../entities/post.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  private estimateReadTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  async create(
    createPostDto: {
      title: string;
      content: string;
      excerpt?: string;
      coverImage?: string;
      published?: boolean;
      category?: string;
      tags?: string[];
    },
    userId: number,
  ) {
    const author = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!author) throw new NotFoundException('User not found');

    const slug = this.generateSlug(createPostDto.title);
    const readTime = this.estimateReadTime(createPostDto.content);

    const post = this.postRepository.create({
      ...createPostDto,
      slug,
      readTime,
      author,
    });

    return this.postRepository.save(post);
  }

  async findAll(query: { page?: number; limit?: number; category?: string; published?: boolean }) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.category) where.category = query.category;
    if (query.published !== undefined) where.published = query.published;

    const [posts, total] = await this.postRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
      relations: ['author'],
    });

    return {
      data: posts.map((p) => ({
        ...p,
        author: p.author
          ? { id: p.author.id, name: p.author.name, email: p.author.email }
          : null,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findPublished(query: { page?: number; limit?: number; category?: string }) {
    return this.findAll({ ...query, published: true });
  }

  async findBySlug(slug: string) {
    const post = await this.postRepository.findOne({
      where: { slug },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return {
      ...post,
      author: post.author
        ? { id: post.author.id, name: post.author.name, email: post.author.email }
        : null,
    };
  }

  async findOne(id: number) {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async update(id: number, updatePostDto: Partial<Post>) {
    const post = await this.findOne(id);
    if (updatePostDto.title) {
      updatePostDto.slug = this.generateSlug(updatePostDto.title);
    }
    if (updatePostDto.content) {
      updatePostDto.readTime = this.estimateReadTime(updatePostDto.content);
    }
    Object.assign(post, updatePostDto);
    return this.postRepository.save(post);
  }

  async remove(id: number) {
    const post = await this.findOne(id);
    await this.postRepository.remove(post);
    return { deleted: true };
  }

  async getCategories() {
    const result = await this.postRepository
      .createQueryBuilder('post')
      .select('DISTINCT post.category', 'category')
      .where('post.category IS NOT NULL')
      .getRawMany();
    return result.map((r) => r.category).filter(Boolean);
  }
}
