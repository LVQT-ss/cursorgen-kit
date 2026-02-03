'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db, type CachedBlogPost } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/types';
import { format } from 'date-fns';

interface Props {
    initialPosts?: BlogPost[];
    initialMeta?: any;
}

export function BlogListContent({ initialPosts, initialMeta }: Props) {
    // Use IndexedDB
    const data = useLiveQuery(() => db.blogPosts.toArray()) || [];
    const isLoading = false;

    return (
        <div className="container py-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-8 text-center"
            >
                <h1 className="text-4xl font-bold mb-4">Blog</h1>
                <p className="text-muted-foreground text-lg">Latest news, guides, and updates.</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
            >
                {isLoading ? (
                    <div>Loading posts...</div>
                ) : data.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground">No posts found.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {data.map((post: CachedBlogPost, index: number) => (
                            <motion.div
                                key={post.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                            >
                                <Link href={`/blog/${post.slug}`}>
                                    <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
                                        <div className="relative aspect-video w-full bg-muted">
                                            <Image
                                                src={post.thumbnail || '/images/product-placeholder.png'}
                                                alt={post.title || 'Blog post image'}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <CardHeader>
                                            <div className="text-sm text-muted-foreground mb-2">
                                                {format(new Date(post.publishedAt), 'MMM dd, yyyy')}
                                            </div>
                                            <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex-grow">
                                            <p className="text-muted-foreground line-clamp-3">
                                                Click to read more...
                                            </p>
                                        </CardContent>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
