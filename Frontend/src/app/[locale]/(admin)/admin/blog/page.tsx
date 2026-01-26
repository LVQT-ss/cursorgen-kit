"use client";

import { useEffect, useState } from 'react';
import { blogApi } from '@/lib/api/blog.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

export default function BlogAdminPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        titleVi: '', titleEn: '',
        slugVi: '', slugEn: '',
        excerptVi: '', excerptEn: '',
        contentVi: '', contentEn: '',
        categoryId: '',
        isPublished: false
    });
    const [categories, setCategories] = useState<any[]>([]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const res = await blogApi.getAdminPosts({ page, limit: 20 });
            const data = (res as any).data;
            setPosts(Array.isArray(data) ? data : (data?.data || []));
        } catch (error) {
            toast.error('Failed to load posts');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        const res = await blogApi.getCategories();
        const data = (res as any).data;
        setCategories(Array.isArray(data) ? data : (data?.data || []));
    };

    useEffect(() => {
        fetchPosts();
        fetchCategories();
    }, [page]);

    const resetForm = () => {
        setFormData({
            titleVi: '', titleEn: '',
            slugVi: '', slugEn: '',
            excerptVi: '', excerptEn: '',
            contentVi: '', contentEn: '',
            categoryId: categories[0]?.id || '',
            isPublished: false
        });
        setSelectedId(null);
        setIsEditing(false);
    };

    const handleOpenCreate = () => {
        resetForm();
        setIsSheetOpen(true);
    };

    const handleOpenEdit = (post: any) => {
        setFormData({
            titleVi: post.titleVi, titleEn: post.titleEn,
            slugVi: post.slugVi, slugEn: post.slugEn,
            excerptVi: post.excerptVi, excerptEn: post.excerptEn,
            contentVi: post.contentVi, contentEn: post.contentEn,
            categoryId: post.categoryId,
            isPublished: !!post.publishedAt
        });
        setSelectedId(post.id);
        setIsEditing(true);
        setIsSheetOpen(true);
    };

    const handleSubmit = async () => {
        try {
            if (isEditing && selectedId) {
                await blogApi.updatePost(selectedId, formData);
                toast.success('Post updated');
            } else {
                await blogApi.createPost(formData);
                toast.success('Post created');
            }
            setIsSheetOpen(false);
            fetchPosts();
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await blogApi.deletePost(id);
            toast.success('Post deleted');
            fetchPosts();
        } catch (error) {
            toast.error('Delete failed');
        }
    };

    // Auto-generate slug from title (simple version)
    const generateSlug = (text: string) => {
        return text.toString().toLowerCase()
            .replace(/\s+/g, '-')           // Replace spaces with -
            .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
            .replace(/\-\-+/g, '-')         // Replace multiple - with single -
            .replace(/^-+/, '')             // Trim - from start of text
            .replace(/-+$/, '');            // Trim - from end of text
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Blog Management</h2>
                <Button onClick={handleOpenCreate}>
                    <Plus className="mr-2 h-4 w-4" /> New Post
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title (VI)</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {posts.map((post: any) => (
                                    <TableRow key={post.id}>
                                        <TableCell className="font-medium">{post.titleVi}</TableCell>
                                        <TableCell>{post.category?.nameVi}</TableCell>
                                        <TableCell>
                                            {post.publishedAt ?
                                                <Badge className="bg-emerald-600">Published</Badge> :
                                                <Badge variant="outline">Draft</Badge>
                                            }
                                        </TableCell>
                                        <TableCell>{new Date(post.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(post)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => handleDelete(post.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="w-[800px] sm:w-[540px] overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>{isEditing ? 'Edit Post' : 'Create New Post'}</SheetTitle>
                    </SheetHeader>
                    <div className="space-y-6 py-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Title (VI)</Label>
                                <Input
                                    value={formData.titleVi}
                                    onChange={(e) => {
                                        setFormData({ ...formData, titleVi: e.target.value, slugVi: generateSlug(e.target.value) });
                                    }}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Slug (VI)</Label>
                                <Input value={formData.slugVi} onChange={(e) => setFormData({ ...formData, slugVi: e.target.value })} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Excerpt (VI)</Label>
                            <Textarea value={formData.excerptVi} onChange={(e) => setFormData({ ...formData, excerptVi: e.target.value })} rows={3} />
                        </div>

                        <div className="space-y-2">
                            <Label>Content (VI)</Label>
                            <Textarea value={formData.contentVi} onChange={(e) => setFormData({ ...formData, contentVi: e.target.value })} rows={10} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.categoryId}
                                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                >
                                    <option value="" disabled>Select category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.nameVi}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center space-x-2 pt-8">
                                <Checkbox
                                    id="published"
                                    checked={formData.isPublished}
                                    onCheckedChange={(c) => setFormData({ ...formData, isPublished: !!c })}
                                />
                                <Label htmlFor="published">Publish immediately</Label>
                            </div>
                        </div>

                        <Button className="w-full" onClick={handleSubmit}>
                            {isEditing ? 'Update Post' : 'Create Post'}
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
