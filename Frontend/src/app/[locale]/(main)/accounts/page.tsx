'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { ProductFilter } from '@/components/features/product/ProductFilter';

// Separate component to use searchParams
function ProductContent() {
    const searchParams = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const categoryId = searchParams.get('categoryId') || undefined;
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const search = searchParams.get('search') || undefined;

    const { data: products, isLoading } = useCachedProducts({ page, categoryId, minPrice, maxPrice, search });

    return (
        <ProductGrid
            products={
                Array.isArray(products)
                    ? products
                    : (Array.isArray((products as any)?.data)
                        ? (products as any).data
                        : ((products as any)?.data?.data || []))
            }
            isLoading={isLoading}
        />
    );
}

export default function AccountsPage() {
    return (
        <div className="container py-8">
            <div className="flex flex-col gap-4 mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Game Accounts</h1>
                <p className="text-muted-foreground">
                    Premium game accounts with instant delivery and full warranty.
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
                <aside className="hidden lg:block">
                    <Suspense fallback={<div>Loading filters...</div>}>
                        <ProductFilter />
                    </Suspense>
                </aside>

                <main>
                    <Suspense fallback={<div>Loading products...</div>}>
                        <ProductContent />
                    </Suspense>
                </main>
            </div>
        </div>
    );
}
