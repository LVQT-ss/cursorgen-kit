'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MultiImageUpload } from '@/components/ui/MultiImageUpload';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { ChevronDown, ChevronRight } from 'lucide-react';

// Collapsible section component
function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="border rounded-lg bg-card">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-left hover:bg-muted/50 rounded-lg transition-colors"
            >
                {title}
                {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            {open && <div className="px-4 pb-4 space-y-4">{children}</div>}
        </div>
    );
}

export default function CreateProductPage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            nameVi: '',
            nameEn: '',
            price: 0,
            originalPrice: 0,
            categoryId: '',
            type: 'GAME_ACCOUNT',
            status: 'ACTIVE',
            descriptionVi: '',
            descriptionEn: '',
            images: [] as string[],
            stockCount: 0,
            // SEO
            metaTitleVi: '',
            metaTitleEn: '',
            metaDescVi: '',
            metaDescEn: '',
            // Plans
            planType: '',
            planNameVi: '',
            planNameEn: '',
            planPrice: 0,
            parentProductId: '',
        }
    });

    const images = watch('images');

    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: productsApi.getCategories
    });

    const createMutation = useMutation({
        mutationFn: productsApi.createProduct,
        onSuccess: () => {
            toast.success('Product created successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            router.push('/admin/products');
        },
        onError: (error: any) => {
            console.error(error);
            toast.error(error?.response?.data?.message || 'Failed to create product');
        }
    });

    const onSubmit = (data: any) => {
        const payload: any = {
            nameVi: data.nameVi,
            nameEn: data.nameEn || data.nameVi,
            price: Number(data.price),
            categoryId: data.categoryId,
            type: data.type,
            status: data.status,
            descriptionVi: data.descriptionVi,
            descriptionEn: data.descriptionEn,
            images: data.images || [],
            image: data.images?.[0] || null,
            thumbnail: data.images?.[0] || null,
            stockCount: Number(data.stockCount) || 0,
            currency: 'VND',
        };

        // Only include optional fields if they have values
        if (Number(data.originalPrice) > 0) payload.originalPrice = Number(data.originalPrice);
        if (data.metaTitleVi) payload.metaTitleVi = data.metaTitleVi;
        if (data.metaTitleEn) payload.metaTitleEn = data.metaTitleEn;
        if (data.metaDescVi) payload.metaDescVi = data.metaDescVi;
        if (data.metaDescEn) payload.metaDescEn = data.metaDescEn;
        if (data.planType) payload.planType = data.planType;
        if (data.planNameVi) payload.planNameVi = data.planNameVi;
        if (data.planNameEn) payload.planNameEn = data.planNameEn;
        if (Number(data.planPrice) > 0) payload.planPrice = Number(data.planPrice);
        if (data.parentProductId) payload.parentProductId = data.parentProductId;

        createMutation.mutate(payload);
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h3 className="text-lg font-medium">Create New Product</h3>
                <p className="text-sm text-muted-foreground">
                    Add a new item to your inventory. Expand sections for advanced fields.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                {/* ====== BASIC INFO (always open) ====== */}
                <Section title="📋 Basic Information" defaultOpen={true}>
                    {/* Multi Image Upload */}
                    <div className="space-y-2">
                        <Label>Product Images</Label>
                        <MultiImageUpload
                            value={images}
                            onChange={(urls) => setValue('images', urls)}
                            maxImages={5}
                            folder="products"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name (Vietnamese) *</Label>
                            <Input {...register('nameVi', { required: 'Name is required' })} />
                            {errors.nameVi && <span className="text-red-500 text-xs">{errors.nameVi.message as string}</span>}
                        </div>
                        <div className="space-y-2">
                            <Label>Name (English) *</Label>
                            <Input {...register('nameEn', { required: 'Name is required' })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category *</Label>
                            <Select onValueChange={(val) => setValue('categoryId', val)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.isArray(categoriesData?.data) && categoriesData.data.map((cat: any) => (
                                        <SelectItem key={cat.id} value={cat.id}>{cat.nameVi || cat.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select onValueChange={(val) => setValue('type', val)} defaultValue="GAME_ACCOUNT">
                                <SelectTrigger>
                                    <SelectValue placeholder="Product Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="GAME_ACCOUNT">Game Account</SelectItem>
                                    <SelectItem value="KEY">License Key</SelectItem>
                                    <SelectItem value="ITEM">In-Game Item</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Status</Label>
                        <Select onValueChange={(val) => setValue('status', val)} defaultValue="ACTIVE">
                            <SelectTrigger>
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ACTIVE">🟢 Active</SelectItem>
                                <SelectItem value="DRAFT">📝 Draft</SelectItem>
                                <SelectItem value="OUT_OF_STOCK">🔴 Out of Stock</SelectItem>
                                <SelectItem value="DISCONTINUED">⛔ Discontinued</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Description (Vietnamese)</Label>
                        <Textarea {...register('descriptionVi')} placeholder="Product details..." rows={4} />
                    </div>

                    <div className="space-y-2">
                        <Label>Description (English)</Label>
                        <Textarea {...register('descriptionEn')} placeholder="Product details in English..." rows={4} />
                    </div>
                </Section>

                {/* ====== PRICING ====== */}
                <Section title="💰 Pricing & Inventory">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>Price (VND) *</Label>
                            <Input type="number" {...register('price', { required: 'Price is required', min: 0 })} />
                        </div>
                        <div className="space-y-2">
                            <Label>Original Price</Label>
                            <Input type="number" {...register('originalPrice', { min: 0 })} />
                            <p className="text-xs text-muted-foreground">Show as strikethrough if higher than price</p>
                        </div>
                        <div className="space-y-2">
                            <Label>Stock Count</Label>
                            <Input type="number" {...register('stockCount', { min: 0 })} />
                        </div>
                    </div>
                </Section>

                {/* ====== SEO ====== */}
                <Section title="🔍 SEO & Meta Tags">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Meta Title (Vi)</Label>
                            <Input {...register('metaTitleVi')} placeholder="SEO title Vietnamese" />
                        </div>
                        <div className="space-y-2">
                            <Label>Meta Title (En)</Label>
                            <Input {...register('metaTitleEn')} placeholder="SEO title English" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Meta Description (Vi)</Label>
                            <Textarea {...register('metaDescVi')} placeholder="SEO description Vietnamese" rows={3} />
                        </div>
                        <div className="space-y-2">
                            <Label>Meta Description (En)</Label>
                            <Textarea {...register('metaDescEn')} placeholder="SEO description English" rows={3} />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Slugs are auto-generated from product names. Meta tags improve search rankings.
                    </p>
                </Section>

                {/* ====== PLAN INFO ====== */}
                <Section title="📦 Plan / Variant Info">
                    <p className="text-xs text-muted-foreground mb-2">
                        Only fill these if this product is a plan/variant of a parent product.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Plan Type</Label>
                            <Input {...register('planType')} placeholder="e.g. online, offline, challenger" />
                        </div>
                        <div className="space-y-2">
                            <Label>Plan Price</Label>
                            <Input type="number" {...register('planPrice', { min: 0 })} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Plan Name (Vi)</Label>
                            <Input {...register('planNameVi')} placeholder="Tên gói" />
                        </div>
                        <div className="space-y-2">
                            <Label>Plan Name (En)</Label>
                            <Input {...register('planNameEn')} placeholder="Plan name" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Parent Product ID</Label>
                        <Input {...register('parentProductId')} placeholder="UUID of parent product (if variant)" />
                    </div>
                </Section>

                {/* ====== SUBMIT ====== */}
                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={createMutation.isPending}>
                        {createMutation.isPending ? 'Creating...' : 'Create Product'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
