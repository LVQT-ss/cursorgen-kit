'use client';

import { useState } from 'react';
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
import { Loader2, Eye, ImageIcon } from 'lucide-react';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { useLocale } from 'next-intl';
import NextImage from 'next/image';

interface Props {
    initialData?: BlogPost; // If provided, edit mode
    mode: 'CREATE' | 'EDIT';
}

export function BlogEditorForm({ initialData, mode }: Props) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const locale = useLocale();
    const [thumbnailPreview, setThumbnailPreview] = useState(initialData?.thumbnail || '');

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

    const handleThumbnailChange = (url: string) => {
        setValue('thumbnail', url);
        setThumbnailPreview(url);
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

    // Get preview URL
    const getPreviewUrl = () => {
        const slug = locale === 'vi' ? watch('slugVi') : watch('slugEn');
        if (!slug) return null;
        return `/${locale}/blog/${slug}`;
    };

    // Character count helper
    const CharCount = ({ value, max }: { value: string; max: number }) => {
        const len = value?.length || 0;
        const isOver = len > max;
        return (
            <span className={`text-xs ${isOver ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                {len}/{max}
            </span>
        );
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">{mode === 'CREATE' ? 'Create Post' : 'Edit Post'}</h2>
                <div className="flex gap-2">
                    {/* Preview button */}
                    {mode === 'EDIT' && getPreviewUrl() && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.open(getPreviewUrl()!, '_blank')}
                        >
                            <Eye className="mr-2 h-4 w-4" />
                            Preview
                        </Button>
                    )}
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
                            <TabsTrigger value="vi" className="flex-1">🇻🇳 Vietnamese</TabsTrigger>
                            <TabsTrigger value="en" className="flex-1">🇬🇧 English</TabsTrigger>
                        </TabsList>

                        {/* VIETNAMESE TAB */}
                        <TabsContent value="vi" className="space-y-4 border rounded-lg p-4 mt-2">
                            <div className="grid gap-2">
                                <Label>Title (VI) <span className="text-red-500">*</span></Label>
                                <Input {...register('titleVi', { required: true })} onChange={(e) => handleTitleChange('Vi', e.target.value)} />
                                {errors.titleVi && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Slug (VI)</Label>
                                <Input {...register('slugVi', { required: true })} className="font-mono text-sm" />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex justify-between items-center">
                                    <Label>Excerpt (VI)</Label>
                                    <CharCount value={watch('excerptVi') || ''} max={160} />
                                </div>
                                <Textarea {...register('excerptVi')} rows={3} placeholder="Short description for SEO and preview cards..." />
                            </div>
                            <div className="grid gap-2">
                                <Label>Content (VI) <span className="text-red-500">*</span></Label>
                                <RichTextEditor
                                    value={watch('contentVi')}
                                    onChange={(value) => setValue('contentVi', value, { shouldValidate: true, shouldDirty: true })}
                                />
                                {errors.contentVi && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="border-t pt-4 mt-4">
                                <h4 className="mb-3 font-medium text-sm text-muted-foreground uppercase tracking-wider">SEO Settings (VI)</h4>
                                <div className="grid gap-3">
                                    <div className="grid gap-1">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm">Meta Title</Label>
                                            <CharCount value={watch('metaTitleVi') || ''} max={60} />
                                        </div>
                                        <Input {...register('metaTitleVi')} placeholder="Leave blank to use post title" />
                                    </div>
                                    <div className="grid gap-1">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm">Meta Description</Label>
                                            <CharCount value={watch('metaDescVi') || ''} max={160} />
                                        </div>
                                        <Textarea {...register('metaDescVi')} rows={2} placeholder="Leave blank to use excerpt" />
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        {/* ENGLISH TAB */}
                        <TabsContent value="en" className="space-y-4 border rounded-lg p-4 mt-2">
                            <div className="grid gap-2">
                                <Label>Title (EN) <span className="text-red-500">*</span></Label>
                                <Input {...register('titleEn', { required: true })} onChange={(e) => handleTitleChange('En', e.target.value)} />
                                {errors.titleEn && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Slug (EN)</Label>
                                <Input {...register('slugEn', { required: true })} className="font-mono text-sm" />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex justify-between items-center">
                                    <Label>Excerpt (EN)</Label>
                                    <CharCount value={watch('excerptEn') || ''} max={160} />
                                </div>
                                <Textarea {...register('excerptEn')} rows={3} placeholder="Short description for SEO and preview cards..." />
                            </div>
                            <div className="grid gap-2">
                                <Label>Content (EN) <span className="text-red-500">*</span></Label>
                                <RichTextEditor
                                    value={watch('contentEn')}
                                    onChange={(value) => setValue('contentEn', value, { shouldValidate: true, shouldDirty: true })}
                                />
                                {errors.contentEn && <span className="text-red-500 text-xs">Required</span>}
                            </div>
                            <div className="border-t pt-4 mt-4">
                                <h4 className="mb-3 font-medium text-sm text-muted-foreground uppercase tracking-wider">SEO Settings (EN)</h4>
                                <div className="grid gap-3">
                                    <div className="grid gap-1">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm">Meta Title</Label>
                                            <CharCount value={watch('metaTitleEn') || ''} max={60} />
                                        </div>
                                        <Input {...register('metaTitleEn')} placeholder="Leave blank to use post title" />
                                    </div>
                                    <div className="grid gap-1">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm">Meta Description</Label>
                                            <CharCount value={watch('metaDescEn') || ''} max={160} />
                                        </div>
                                        <Textarea {...register('metaDescEn')} rows={2} placeholder="Leave blank to use excerpt" />
                                    </div>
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
                                    <SelectItem value="DRAFT">📝 Draft</SelectItem>
                                    <SelectItem value="PUBLISHED">✅ Published</SelectItem>
                                    <SelectItem value="ARCHIVED">📦 Archived</SelectItem>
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
                    </div>

                    {/* Thumbnail with preview */}
                    <div className="border rounded-lg p-4 space-y-3">
                        <h3 className="font-medium">Thumbnail</h3>
                        
                        {/* Preview */}
                        <div className="w-full h-28 rounded-lg overflow-hidden border border-dashed border-slate-300 dark:border-slate-700 bg-muted/30 flex items-center justify-center">
                            {thumbnailPreview ? (
                                <NextImage
                                    src={thumbnailPreview}
                                    alt="Thumbnail preview"
                                    width={400}
                                    height={225}
                                    className="w-full h-full object-cover"
                                    onError={() => setThumbnailPreview('')}
                                />
                            ) : (
                                <div className="text-center text-muted-foreground p-4">
                                    <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                    <p className="text-xs">Enter URL below to preview</p>
                                </div>
                            )}
                        </div>

                        <Input
                            {...register('thumbnail')}
                            placeholder="https://..."
                            onChange={(e) => handleThumbnailChange(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                            Recommended: 1200×630px for optimal display
                        </p>
                    </div>
                </div>
            </div>
        </form>
    );
}
