'use client';

import { useQuery } from '@tanstack/react-query';
import { blogApi } from '@/lib/api/blog.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { format } from 'date-fns';
import type { BlogPost } from '@/types';
import { useLocale } from 'next-intl';

interface Props {
    slug: string;
    initialPost?: BlogPost;
}

export function BlogPostContent({ slug, initialPost }: Props) {
    const locale = useLocale();
    const { data, isLoading } = useQuery({
        queryKey: ['blog-post', slug],
        queryFn: () => blogApi.getPostBySlug(slug),
        initialData: initialPost ? { data: initialPost, success: true, message: 'Initial ISR' } as any : undefined,
    });

    const post = data?.data;

    if (isLoading) {
        return (
            <div className="container py-8 max-w-4xl">
                <Skeleton className="w-full aspect-video rounded-lg mb-8" />
                <Skeleton className="h-10 w-3/4 mb-4" />
                <Skeleton className="h-6 w-1/4 mb-8" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
            </div>
        );
    }

    if (!post) {
        return <div className="container py-20 text-center">Post Not Found</div>;
    }

    // Locale selection
    const title = locale === 'vi' ? post.titleVi : post.titleEn;
    const content = locale === 'vi' ? post.contentVi : post.contentEn;
    const publishedAt = post.publishedAt || post.createdAt;

    return (
        <div className="container py-8 max-w-4xl">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl mb-8 bg-muted">
                <Image
                    src={post.thumbnail || '/images/product-placeholder.png'}
                    alt={title}
                    fill
                    className="object-cover"
                    priority
                />
            </div>

            <div className="mb-8">
                <div className="flex items-center gap-4 text-muted-foreground text-sm mb-4">
                    <Badge variant="secondary">{post.category?.nameEn || 'News'}</Badge>
                    <span>{format(new Date(publishedAt), 'MMMM dd, yyyy')}</span>
                    {post.author?.fullName && <span>By {post.author.fullName}</span>}
                </div>

                <h1 className="text-4xl font-bold mb-6 leading-tight">{title}</h1>
            </div>

            <article
                className="prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: content }}
            />
        </div>
    );
}
