'use client';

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
import { BlogPost } from '@/types';
import { Edit, Trash2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

export function BlogAdminTable() {
    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-blog-posts'],
        queryFn: () => adminBlogApi.getPosts(),
    });

    // Safely extract posts array from API response
    const responseData = data?.data as any;
    const posts: BlogPost[] = Array.isArray(responseData) ? responseData : (responseData?.data || []);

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

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Link href="/admin/blog/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Create New Post
                    </Button>
                </Link>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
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
                                <TableCell colSpan={6} className="text-center h-24">Loading...</TableCell>
                            </TableRow>
                        ) : posts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">No posts found.</TableCell>
                            </TableRow>
                        ) : (
                            posts.map((post: BlogPost) => (
                                <TableRow key={post.id}>
                                    <TableCell>
                                        <div className="flex flex-col max-w-[300px]">
                                            <span className="font-medium truncate" title={post.titleVi}>{post.titleVi}</span>
                                            <span className="text-xs text-muted-foreground truncate" title={post.titleEn}>{post.titleEn}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{post.category?.nameVi || 'Uncategorized'}</TableCell>
                                    <TableCell>
                                        <Badge variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                                            {post.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{post.viewCount}</TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {format(new Date(post.createdAt), 'MMM dd, yyyy')}
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Link href={`/admin/blog/${post.id}`}>
                                            <Button size="icon" variant="ghost">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDelete(post.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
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
