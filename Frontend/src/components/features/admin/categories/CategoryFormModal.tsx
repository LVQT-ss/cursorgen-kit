'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi, type DomainType } from '@/lib/api/domain-types.api';
import type { Category } from '@/types';

const categorySchema = z.object({
    nameVi: z.string().min(1, 'Name (VI) is required'),
    nameEn: z.string().min(1, 'Name (EN) is required'),
    slugVi: z.string().min(1, 'Slug (VI) is required'),
    slugEn: z.string().min(1, 'Slug (EN) is required'),
    image: z.string().optional(),
    parentId: z.string().optional().nullable(),
    domainTypeId: z.string().optional().nullable(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    category?: Category | null;
    categories: Category[]; // For Parent Selection
}

export function CategoryFormModal({ open, onClose, onSuccess, category, categories }: CategoryFormModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [domainTypes, setDomainTypes] = useState<DomainType[]>([]);

    // Fetch domain types
    useEffect(() => {
        domainTypesApi.getAll().then(res => {
            const data = (res as any).data || res;
            setDomainTypes(Array.isArray(data) ? data : (data?.data || []));
        }).catch(console.error);
    }, []);

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<CategoryFormData>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            nameVi: '',
            nameEn: '',
            slugVi: '',
            slugEn: '',
            image: '',
            parentId: null,
            domainTypeId: null,
        }
    });

    useEffect(() => {
        if (category) {
            reset({
                nameVi: category.nameVi,
                nameEn: category.nameEn,
                slugVi: category.slugVi,
                slugEn: category.slugEn,
                image: category.image || '',
                parentId: category.parentId || null,
                domainTypeId: (category as any).domainTypeId || null,
            });
        } else {
            reset({
                nameVi: '',
                nameEn: '',
                slugVi: '',
                slugEn: '',
                image: '',
                parentId: null,
                domainTypeId: null,
            });
        }
    }, [category, reset, open]);

    // Auto-generate slug
    const nameVi = watch('nameVi');
    const nameEn = watch('nameEn');

    const generateSlug = (text: string) => {
        return text.toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/[đĐ]/g, "d")
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-");
    };

    useEffect(() => {
        if (!category && nameVi) {
            setValue('slugVi', generateSlug(nameVi));
        }
    }, [nameVi, category, setValue]);

    useEffect(() => {
        if (!category && nameEn) {
            setValue('slugEn', generateSlug(nameEn));
        }
    }, [nameEn, category, setValue]);


    const onSubmit = async (data: CategoryFormData) => {
        try {
            setIsLoading(true);
            if (category) {
                await categoriesApi.update(category.id, data);
                toast.success('Category updated successfully');
            } else {
                await categoriesApi.create(data);
                toast.success('Category created successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to save category');
        } finally {
            setIsLoading(false);
        }
    };

    // Filter out self and children to prevent circular parent (simple check)
    const availableParents = categories.filter(c => c.id !== category?.id);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{category ? 'Edit Category' : 'Create New Category'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <Tabs defaultValue="vi" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="vi">Tiếng Việt</TabsTrigger>
                            <TabsTrigger value="en">English</TabsTrigger>
                        </TabsList>

                        <TabsContent value="vi" className="space-y-4 py-2">
                            <div className="space-y-2">
                                <Label htmlFor="nameVi">Name (VI)</Label>
                                <Input id="nameVi" {...register('nameVi')} placeholder="Tên danh mục" />
                                {errors.nameVi && <p className="text-sm text-red-500">{errors.nameVi.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slugVi">Slug (VI)</Label>
                                <Input id="slugVi" {...register('slugVi')} placeholder="ten-danh-muc" />
                                {errors.slugVi && <p className="text-sm text-red-500">{errors.slugVi.message}</p>}
                            </div>
                        </TabsContent>

                        <TabsContent value="en" className="space-y-4 py-2">
                            <div className="space-y-2">
                                <Label htmlFor="nameEn">Name (EN)</Label>
                                <Input id="nameEn" {...register('nameEn')} placeholder="Category Name" />
                                {errors.nameEn && <p className="text-sm text-red-500">{errors.nameEn.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slugEn">Slug (EN)</Label>
                                <Input id="slugEn" {...register('slugEn')} placeholder="category-name" />
                                {errors.slugEn && <p className="text-sm text-red-500">{errors.slugEn.message}</p>}
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label className="flex items-center gap-1">
                                Domain Type
                                <span className="text-orange-500 text-xs">(recommended)</span>
                            </Label>
                            <Select
                                onValueChange={(value) => setValue('domainTypeId', value === 'none' ? null : value)}
                                defaultValue={(category as any)?.domainTypeId || 'none'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select domain" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">— Select —</SelectItem>
                                    {domainTypes.map((d) => (
                                        <SelectItem key={d.id} value={d.id}>
                                            {d.icon} {d.nameVi}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-[10px] text-muted-foreground">Chọn loại domain để phân loại danh mục</p>
                        </div>
                        <div className="space-y-2">
                            <Label>Parent Category</Label>
                            <Select
                                onValueChange={(value) => setValue('parentId', value === 'none' ? null : value)}
                                defaultValue={category?.parentId || 'none'}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="None" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None (Root)</SelectItem>
                                    {availableParents.map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            {c.nameVi} / {c.nameEn}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="image">Image URL</Label>
                            <Input id="image" {...register('image')} placeholder="https://..." />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {category ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
