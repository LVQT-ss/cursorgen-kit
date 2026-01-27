'use client';

import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { ProductDetail } from '@/components/features/product/ProductDetail';
import { Skeleton } from '@/components/ui/skeleton';

export function ProductPageContent({ slug, initialData }: { slug: string; initialData?: any }) {
    const { data, isLoading } = useQuery({
        queryKey: ['product', slug],
        queryFn: () => productsApi.getProductBySlug(slug),
        initialData: initialData ? { data: initialData } : undefined
    });

    if (isLoading) {
        return (
            <div className="container py-8">
                <div className="grid gap-8 lg:grid-cols-2">
                    <Skeleton className="aspect-video w-full rounded-lg" />
                    <div className="space-y-4">
                        <Skeleton className="h-10 w-3/4" />
                        <Skeleton className="h-8 w-1/4" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    // Handle potential double wrapping from API response or ISR initial data
    const product = data?.data?.data ? data.data.data : (data?.data || data);

    if (!product || !product.name) {
        return (
            <div className="container py-20 text-center">
                <h1 className="text-2xl font-bold">Product Not Found</h1>
            </div>
        )
    }

    return (
        <div className="container py-8">
            <ProductDetail product={product} />
        </div>
    );
}
