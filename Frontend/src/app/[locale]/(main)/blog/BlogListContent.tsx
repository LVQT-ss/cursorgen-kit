'use client';

import { useQuery } from '@tanstack/react-query';
import { blogApi } from '@/lib/api/blog.api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/types';
import { format } from 'date-fns';

interface Props {
    initialPosts?: BlogPost[];
    initialMeta?: any;
}

export function BlogListContent({ initialPosts, initialMeta }: Props) {
    const { data, isLoading } = useQuery({
        queryKey: ['blog-posts', { page: 1 }],
        queryFn: () => blogApi.getPosts({ page: 1 }),
        initialData: initialPosts ? { data: { data: initialPosts, meta: initialMeta }, success: true, message: 'Initial ISR' } as any : undefined,
    });

    const posts = data?.data?.data || [];

    return (
        <div className="container py-8">
            <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold mb-4">Blog</h1>
                <p className="text-muted-foreground text-lg">Latest news, guides, and updates.</p>
            </div>

            {isLoading ? (
                <div>Loading posts...</div>
            ) : posts.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">No posts found.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post: BlogPost) => (
                        <Link key={post.id} href={`/blog/${post.slugVi || post.slugEn}`}>
                            <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
                                <div className="relative aspect-video w-full bg-muted">
                                    <Image
                                        src={post.thumbnail || '/images/product-placeholder.png'}
                                        alt={post.titleVi || post.titleEn}
                                        fill
                                        className="object-cover"
                                    />
                                    <Badge className="absolute top-2 right-2">{post.status}</Badge>
                                </div>
                                <CardHeader>
                                    <div className="text-sm text-muted-foreground mb-2">
                                        {format(new Date(post.publishedAt || post.createdAt), 'MMM dd, yyyy')}
                                    </div>
                                    <CardTitle className="line-clamp-2">{post.titleVi || post.titleEn}</CardTitle>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <CardDescription className="line-clamp-3">
                                        {post.excerptVi || post.excerptEn}
                                    </CardDescription>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
