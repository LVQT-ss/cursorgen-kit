'use client';

import { useEffect, use, useState } from 'react';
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
import { ChevronDown, ChevronRight, Loader2, Languages } from 'lucide-react';
import { adminTranslationApi } from '@/lib/api/admin/translation.api';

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

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const queryClient = useQueryClient();
    const [translating, setTranslating] = useState<string | null>(null);

    const { register, handleSubmit, setValue, getValues, watch, reset, formState: { errors } } = useForm({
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

    // Fetch Categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: productsApi.getCategories
    });

    // Fetch Product Details
    const { data: productData, isLoading: isProductLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productsApi.getProductById(id),
        enabled: !!id
    });

    // Fetch parent product if this is a child/plan variant
    const parentId = (productData?.data || productData)?.parentProductId;
    const { data: parentData } = useQuery({
        queryKey: ['product', parentId],
        queryFn: () => productsApi.getProductById(parentId!),
        enabled: !!parentId,
    });

    useEffect(() => {
        // Handle different response formats from API
        const p = productData?.data || productData;
        if (p && p.id) {
            // Combine thumbnail and images array
            const existingImages: string[] = [];
            if (p.thumbnail) existingImages.push(p.thumbnail);
            if (p.images && Array.isArray(p.images)) {
                p.images.forEach((img: string) => {
                    if (!existingImages.includes(img)) existingImages.push(img);
                });
            }

            // For child products, fallback to parent description if empty
            const parent = parentData?.data || parentData;
            const descVi = p.descriptionVi || p.description || parent?.descriptionVi || '';
            const descEn = p.descriptionEn || p.description || parent?.descriptionEn || '';

            reset({
                nameVi: p.nameVi || p.name || '',
                nameEn: p.nameEn || p.name || '',
                price: p.price || 0,
                originalPrice: p.originalPrice || 0,
                categoryId: p.categoryId || '',
                type: p.type || 'GAME_ACCOUNT',
                status: p.status || 'ACTIVE',
                descriptionVi: descVi,
                descriptionEn: descEn,
                images: existingImages,
                stockCount: p.stockCount || 0,
                metaTitleVi: p.metaTitleVi || '',
                metaTitleEn: p.metaTitleEn || '',
                metaDescVi: p.metaDescVi || '',
                metaDescEn: p.metaDescEn || '',
                planType: p.planType || '',
                planNameVi: p.planNameVi || '',
                planNameEn: p.planNameEn || '',
                planPrice: p.planPrice || 0,
                parentProductId: p.parentProductId || '',
            });
        }
    }, [productData, parentData, reset]);


    const updateMutation = useMutation({
        mutationFn: (data: any) => productsApi.updateProduct(id, data),
        onSuccess: () => {
            toast.success('Product updated successfully');
            queryClient.invalidateQueries({ queryKey: ['product', id] });
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            router.push('/admin/products');
        },
        onError: (error: any) => {
            console.error(error);
            toast.error(error?.response?.data?.message || 'Failed to update product');
        }
    });

    const onSubmit = (data: any) => {
        const payload: any = {
            nameVi: data.nameVi,
            nameEn: data.nameEn,
            price: Number(data.price),
            categoryId: data.categoryId,
            type: data.type,
            status: data.status,
            descriptionVi: data.descriptionVi,
            descriptionEn: data.descriptionEn,
            images: data.images || [],
            thumbnail: data.images?.[0] || null,
            stockCount: Number(data.stockCount) || 0,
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

        updateMutation.mutate(payload);
    };

    const product = productData?.data || productData;

    if (isProductLoading) return <div className="p-8 text-center text-muted-foreground">Loading product...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h3 className="text-lg font-medium">Edit Product</h3>
                <p className="text-sm text-muted-foreground">
                    Update product details. Collapsible sections contain advanced fields.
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
                            <Label>Name (English)</Label>
                            <Input {...register('nameEn')} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select onValueChange={(val) => setValue('categoryId', val)} value={watch('categoryId')}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categoriesData?.data?.map((cat: any) => (
                                        <SelectItem key={cat.id} value={cat.id}>{cat.nameVi || cat.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select onValueChange={(val) => setValue('type', val)} value={watch('type')}>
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
                        <Select onValueChange={(val) => setValue('status', val)} value={watch('status')}>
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
                        <div className="flex items-center justify-between">
                            <Label>Description (Vietnamese)</Label>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                                disabled={translating === 'descVi'}
                                onClick={async () => {
                                    const enText = getValues('descriptionEn');
                                    if (!enText) { toast.error('Chưa có Description (English) để dịch'); return; }
                                    setTranslating('descVi');
                                    try {
                                        const res = await adminTranslationApi.translateText(enText, 'en', 'vi');
                                        setValue('descriptionVi', res.translated, { shouldDirty: true });
                                        toast.success('Đã dịch sang tiếng Việt');
                                    } catch { toast.error('Dịch thất bại'); }
                                    setTranslating(null);
                                }}
                            >
                                {translating === 'descVi' ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Languages className="h-3 w-3 mr-1" />}
                                Dịch từ EN
                            </Button>
                        </div>
                        <Textarea {...register('descriptionVi')} placeholder="Product details..." rows={4} />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label>Description (English)</Label>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                                disabled={translating === 'descEn'}
                                onClick={async () => {
                                    const viText = getValues('descriptionVi');
                                    if (!viText) { toast.error('Chưa có Description (Vietnamese) để dịch'); return; }
                                    setTranslating('descEn');
                                    try {
                                        const res = await adminTranslationApi.translateText(viText, 'vi', 'en');
                                        setValue('descriptionEn', res.translated, { shouldDirty: true });
                                        toast.success('Translated to English');
                                    } catch { toast.error('Translation failed'); }
                                    setTranslating(null);
                                }}
                            >
                                {translating === 'descEn' ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Languages className="h-3 w-3 mr-1" />}
                                Dịch từ VI
                            </Button>
                        </div>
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

                {/* ====== GAME INFO (read-only) ====== */}
                {product?.gameInfo && (
                    <Section title="🎮 Game Info (Auto-imported from Steam)">
                        <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                            {product.gameInfo.steamAppId && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Steam App ID</span>
                                    <span className="font-mono">{product.gameInfo.steamAppId}</span>
                                </div>
                            )}
                            {product.gameInfo.developers && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Developers</span>
                                    <span>{Array.isArray(product.gameInfo.developers) ? product.gameInfo.developers.join(', ') : product.gameInfo.developers}</span>
                                </div>
                            )}
                            {product.gameInfo.publishers && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Publishers</span>
                                    <span>{Array.isArray(product.gameInfo.publishers) ? product.gameInfo.publishers.join(', ') : product.gameInfo.publishers}</span>
                                </div>
                            )}
                            {product.gameInfo.genres && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Genres</span>
                                    <span className="italic">{Array.isArray(product.gameInfo.genres) ? product.gameInfo.genres.join(', ') : product.gameInfo.genres}</span>
                                </div>
                            )}
                            {product.gameInfo.releaseDate && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Release Date</span>
                                    <span>{product.gameInfo.releaseDate}</span>
                                </div>
                            )}
                            {(product.gameInfo.metacriticScore || product.gameInfo.metacritic) && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Metacritic</span>
                                    <span className="font-bold text-primary">{product.gameInfo.metacriticScore || product.gameInfo.metacritic}</span>
                                </div>
                            )}
                            {product.gameInfo.recommendations && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Recommendations</span>
                                    <span>{Number(product.gameInfo.recommendations).toLocaleString()}</span>
                                </div>
                            )}
                            {product.gameInfo.categories && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Steam Categories</span>
                                    <span className="text-right max-w-[60%]">{Array.isArray(product.gameInfo.categories) ? product.gameInfo.categories.join(', ') : product.gameInfo.categories}</span>
                                </div>
                            )}

                            {/* System Requirements Status */}
                            <div className="pt-2 border-t border-border">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">PC Requirements</span>
                                    <span>{product.gameInfo.pcRequirements ? '✅ Available' : '❌ Missing'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Mac Requirements</span>
                                    <span>{product.gameInfo.macRequirements ? '✅ Available' : '—'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Linux Requirements</span>
                                    <span>{product.gameInfo.linuxRequirements ? '✅ Available' : '—'}</span>
                                </div>
                            </div>

                            <p className="text-xs text-muted-foreground pt-2 border-t border-border">
                                This data is auto-synced from Steam. To update, use &quot;Refresh Game Info&quot; from the Import page.
                            </p>
                        </div>
                    </Section>
                )}

                {/* ====== SUBMIT ====== */}
                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? 'Updating...' : 'Update Product'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
