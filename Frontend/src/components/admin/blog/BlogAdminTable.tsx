'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminBlogApi } from '@/lib/api/admin/blog.api';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BlogPost } from '@/types';
import { Edit, Trash2, Plus, ExternalLink, Search, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import NextImage from 'next/image';
import { useLocale } from 'next-intl';

export function BlogAdminTable() {
    const queryClient = useQueryClient();
    const locale = useLocale();
    const [searchQuery, setSearchQuery] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['admin-blog-posts'],
        queryFn: () => adminBlogApi.getPosts(),
    });

    // Safely extract posts array from API response
    const responseData = data?.data as any;
    const allPosts: BlogPost[] = Array.isArray(responseData) ? responseData : (responseData?.data || []);

    // Filter posts by search query
    const posts = searchQuery.trim()
        ? allPosts.filter((p: BlogPost) =>
            p.titleVi?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.titleEn?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : allPosts;

    const deleteMutation = useMutation({
        mutationFn: adminBlogApi.deletePost,
        onSuccess: () => {
            toast.success('Post deleted');
            queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
        },
        onError: () => toast.error('Failed to delete post'),
    });

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this post?')) {
            deleteMutation.mutate(id);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PUBLISHED':
                return <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800">Published</Badge>;
            case 'DRAFT':
                return <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800">Draft</Badge>;
            case 'ARCHIVED':
                return <Badge className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700">Archived</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-4">
            {/* Top bar: Search + Create */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search posts by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <div className="flex gap-2 items-center">
                    <span className="text-sm text-muted-foreground">
                        {posts.length} {posts.length === 1 ? 'post' : 'posts'}
                    </span>
                    <Link href="/admin/blog/new">
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Create New Post
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="rounded-lg border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/30">
                            <TableHead className="w-[60px]">Thumb</TableHead>
                            <TableHead>Title (VI/EN)</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Views</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24">Loading...</TableCell>
                            </TableRow>
                        ) : posts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                    {searchQuery ? 'No posts match your search.' : 'No posts found.'}
                                </TableCell>
                            </TableRow>
                        ) : (
                            posts.map((post: BlogPost) => (
                                <TableRow key={post.id} className="hover:bg-muted/20 transition-colors">
                                    {/* Thumbnail */}
                                    <TableCell>
                                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-slate-200 dark:border-slate-700">
                                            {post.thumbnail ? (
                                                <NextImage
                                                    src={post.thumbnail}
                                                    alt={post.titleVi || ''}
                                                    width={48}
                                                    height={48}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                                    <ImageIcon className="h-5 w-5" />
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    {/* Title */}
                                    <TableCell>
                                        <div className="flex flex-col max-w-[300px]">
                                            <span className="font-medium truncate" title={post.titleVi}>{post.titleVi}</span>
                                            <span className="text-xs text-muted-foreground truncate" title={post.titleEn}>{post.titleEn}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-sm">{post.category?.nameVi || 'Uncategorized'}</span>
                                    </TableCell>
                                    <TableCell>
                                        {getStatusBadge(post.status)}
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-mono text-sm">{post.viewCount || 0}</span>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {format(new Date(post.createdAt), 'MMM dd, yyyy')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {/* View on site */}
                                            {post.status === 'PUBLISHED' && (
                                                <Link
                                                    href={`/${locale}/blog/${locale === 'vi' ? post.slugVi : post.slugEn}`}
                                                    target="_blank"
                                                >
                                                    <Button size="icon" variant="ghost" title="View on site" className="h-8 w-8">
                                                        <ExternalLink className="h-4 w-4 text-blue-500" />
                                                    </Button>
                                                </Link>
                                            )}
                                            {/* Edit */}
                                            <Link href={`/admin/blog/${post.id}`}>
                                                <Button size="icon" variant="ghost" title="Edit" className="h-8 w-8">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {/* Delete */}
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="text-destructive hover:text-destructive h-8 w-8"
                                                onClick={() => handleDelete(post.id)}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
