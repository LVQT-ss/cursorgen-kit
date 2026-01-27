'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminBlogApi, CreateBlogPostDto } from '@/lib/api/admin/blog.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BlogPost, BlogCategory } from '@/types';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface Props {
    initialData?: BlogPost; // If provided, edit mode
    mode: 'CREATE' | 'EDIT';
}

export function BlogEditorForm({ initialData, mode }: Props) {
    const router = useRouter();
    const queryClient = useQueryClient();

    // Fetch categories
    const { data: categoriesResponse } = useQuery<any>({
        queryKey: ['blog-categories'],
        queryFn: adminBlogApi.getCategories
    });
    const categories = Array.isArray(categoriesResponse?.data) ? categoriesResponse.data : (categoriesResponse?.data?.data || []);

    const form = useForm<CreateBlogPostDto>({
        defaultValues: {
            titleVi: initialData?.titleVi || '',
            titleEn: initialData?.titleEn || '',
            slugVi: initialData?.slugVi || '',
            slugEn: initialData?.slugEn || '',
            excerptVi: initialData?.excerptVi || '',
            excerptEn: initialData?.excerptEn || '',
            contentVi: initialData?.contentVi || '',
            contentEn: initialData?.contentEn || '',
            categoryId: initialData?.categoryId || '',
            status: initialData?.status || 'DRAFT',
            thumbnail: initialData?.thumbnail || '',
            metaTitleVi: initialData?.metaTitleVi || '',
            metaTitleEn: initialData?.metaTitleEn || '',
            metaDescVi: initialData?.metaDescVi || '',
            metaDescEn: initialData?.metaDescEn || '',
        }
    });

    const { register, handleSubmit, setValue, watch, formState: { errors } } = form;

    // Simple auto-slug generator
    const generateSlug = (text: string) => {
        return text.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    };

    const handleTitleChange = (lang: 'Vi' | 'En', value: string) => {
        setValue(`title${lang}` as any, value);
        if (mode === 'CREATE') {
            setValue(`slug${lang}` as any, generateSlug(value));
        }
    };

    const mutation = useMutation({
        mutationFn: (data: CreateBlogPostDto) => {
            if (mode === 'CREATE') return adminBlogApi.createPost(data);
            return adminBlogApi.updatePost(initialData!.id, data);
        },
        onSuccess: () => {
            toast.success(`Post ${mode === 'CREATE' ? 'Created' : 'Updated'} Successfully`);
            queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
            router.push('/admin/blog');
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to save post');
        }
    });

    const onSubmit = (data: CreateBlogPostDto) => {
        mutation.mutate(data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">{mode === 'CREATE' ? 'Create Post' : 'Edit Post'}</h2>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <Tabs defaultValue="vi">
                        <TabsList className="w-full">
                            <TabsTrigger value="vi" className="flex-1">Vietnamese</TabsTrigger>
                            <TabsTrigger value="en" className="flex-1">English</TabsTrigger>
                        </TabsList>

                        {/* VIETNAMESE TAB */}
                        <TabsContent value="vi" className="space-y-4 border rounded p-4">
                            <div className="grid gap-2">
                                <Label>Title (VI)</Label>
                                <Input {...register('titleVi', { required: true })} onChange={(e) => handleTitleChange('Vi', e.target.value)} />
                                {errors.titleVi && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Slug (VI)</Label>
                                <Input {...register('slugVi', { required: true })} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Excerpt (VI)</Label>
                                <Textarea {...register('excerptVi')} rows={3} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Content (VI) - HTML/Markdown Supported</Label>
                                <Textarea {...register('contentVi', { required: true })} className="font-mono min-h-[400px]" />
                                {errors.contentVi && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="border-t pt-4 mt-4">
                                <h4 className="mb-2 font-medium">SEO (VI)</h4>
                                <div className="grid gap-2">
                                    <Label>Meta Title</Label>
                                    <Input {...register('metaTitleVi')} />
                                    <Label>Meta Description</Label>
                                    <Textarea {...register('metaDescVi')} rows={2} />
                                </div>
                            </div>
                        </TabsContent>

                        {/* ENGLISH TAB */}
                        <TabsContent value="en" className="space-y-4 border rounded p-4">
                            <div className="grid gap-2">
                                <Label>Title (EN)</Label>
                                <Input {...register('titleEn', { required: true })} onChange={(e) => handleTitleChange('En', e.target.value)} />
                                {errors.titleEn && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Slug (EN)</Label>
                                <Input {...register('slugEn', { required: true })} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Excerpt (EN)</Label>
                                <Textarea {...register('excerptEn')} rows={3} />
                            </div>
                            <div className="grid gap-2">
                                <Label>Content (EN) - HTML/Markdown Supported</Label>
                                <Textarea {...register('contentEn', { required: true })} className="font-mono min-h-[400px]" />
                                {errors.contentEn && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="border-t pt-4 mt-4">
                                <h4 className="mb-2 font-medium">SEO (EN)</h4>
                                <div className="grid gap-2">
                                    <Label>Meta Title</Label>
                                    <Input {...register('metaTitleEn')} />
                                    <Label>Meta Description</Label>
                                    <Textarea {...register('metaDescEn')} rows={2} />
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Sidebar Settings */}
                <div className="space-y-6">
                    <div className="border rounded-lg p-4 space-y-4">
                        <h3 className="font-medium">Publishing</h3>

                        <div className="grid gap-2">
                            <Label>Status</Label>
                            <Select
                                onValueChange={(val: any) => setValue('status', val)}
                                defaultValue={initialData?.status || 'DRAFT'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="DRAFT">Draft</SelectItem>
                                    <SelectItem value="PUBLISHED">Published</SelectItem>
                                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label>Category</Label>
                            <Select
                                onValueChange={(val) => setValue('categoryId', val)}
                                defaultValue={initialData?.categoryId || ''}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat: BlogCategory) => (
                                        <SelectItem key={cat.id} value={cat.id}>
                                            {cat.nameVi} ({cat.nameEn})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label>Thumbnail URL</Label>
                            <Input {...register('thumbnail')} placeholder="https://..." />
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
