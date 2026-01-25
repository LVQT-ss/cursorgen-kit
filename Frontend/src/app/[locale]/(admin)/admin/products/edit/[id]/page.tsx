'use client';

import { useEffect, use } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
    // Unwrap params in Next.js 15+ compatible way if needed, or just standard for 14
    const { id } = use(params);
    const router = useRouter();
    const queryClient = useQueryClient();

    const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
        defaultValues: {
            nameVi: '',
            nameEn: '',
            price: 0,
            categoryId: '',
            type: 'GAME_ACCOUNT',
            descriptionVi: '',
            descriptionEn: '',
            sku: '',
        }
    });

    // Fetch Categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: productsApi.getCategories
    });

    // Fetch Product Details
    const { data: productData, isLoading: isProductLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productsApi.getProductById(id), // Wait, products.api might assume id is slug?
        // Actually products.api has getProductBySlug. Does it have getById? 
        // Backend ProductsController has :id.
        // I need to ensure productsApi has getProductById
        enabled: !!id
    });

    // Note: I need to check if productsApi has getProductById. 
    // If not, I'll assume I need to add it or use the one I have.
    // Looking at previous reads, it had getProductBySlug. 
    // Backend has findOne(id). 
    // Let's assume I need to add getProductById or it exists.
    // Wait, I didn't add getProductById in previous steps. I only added updateProduct.
    // I will double check products.api content after this.
    // For now I'll write this and if it fails type check I'll fix products.api.

    useEffect(() => {
        if (productData?.data) {
            const p = productData.data;
            reset({
                nameVi: p.name, // Assuming name is multilingual but simple for now
                nameEn: p.name,
                price: p.price,
                categoryId: p.categoryId,
                type: p.type || 'GAME_ACCOUNT',
                descriptionVi: p.description,
                descriptionEn: p.description,
                sku: p.sku || '',
            });
        }
    }, [productData, reset]);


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
        const payload = {
            ...data,
            price: Number(data.price),
        };
        updateMutation.mutate(payload);
    };

    if (isProductLoading) return <div>Loading product...</div>;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h3 className="text-lg font-medium">Edit Product</h3>
                <p className="text-sm text-muted-foreground">
                    Update product details.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 border p-6 rounded-lg bg-card text-card-foreground shadow-sm">

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Name (Vietnamese)</Label>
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
                        <Label>Price (VND)</Label>
                        <Input type="number" {...register('price', { required: 'Price is required', min: 0 })} />
                    </div>

                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select onValueChange={(val) => setValue('categoryId', val)} value={watch('categoryId')}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categoriesData?.data?.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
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

                <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea {...register('descriptionVi')} placeholder="Product details..." rows={5} />
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? 'Updating...' : 'Update Product'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
