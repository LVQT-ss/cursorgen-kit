'use client';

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

export default function CreateProductPage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            nameVi: '',
            nameEn: '',
            price: 0,
            categoryId: '',
            type: 'GAME_ACCOUNT',
            descriptionVi: '',
            descriptionEn: '',
            images: [] as string[],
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
        const payload = {
            nameVi: data.nameVi,
            nameEn: data.nameEn || data.nameVi,
            price: Number(data.price),
            categoryId: data.categoryId,
            type: data.type,
            descriptionVi: data.descriptionVi,
            descriptionEn: data.descriptionEn,
            images: data.images || [],
            image: data.images?.[0] || null,
            stockCount: 1,
            currency: 'VND'
        };
        createMutation.mutate(payload);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h3 className="text-lg font-medium">Create New Product</h3>
                <p className="text-sm text-muted-foreground">
                    Add a new item to your inventory.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 border p-6 rounded-lg bg-card text-card-foreground shadow-sm">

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
                        <Label>Name (Vietnamese)</Label>
                        <Input {...register('nameVi', { required: 'Name is required' })} />
                        {errors.nameVi && <span className="text-red-500 text-xs">{errors.nameVi.message as string}</span>}
                    </div>
                    <div className="space-y-2">
                        <Label>Name (English)</Label>
                        <Input {...register('nameEn', { required: 'Name is required' })} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Price (VND)</Label>
                        <Input type="number" {...register('price', { required: 'Price is required', min: 0 })} />
                    </div>

                    <div className="space-y-2">
                        <Label>Category</Label>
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

                <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea {...register('descriptionVi')} placeholder="Product details..." rows={5} />
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={createMutation.isPending}>
                        {createMutation.isPending ? 'Creating...' : 'Create Product'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
