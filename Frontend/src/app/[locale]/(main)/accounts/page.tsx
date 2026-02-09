'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { FilterDrawer } from '@/components/features/product/FilterDrawer';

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
        <div className="container py-4 sm:py-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
            >
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Game Accounts</h1>
                    <p className="text-muted-foreground text-sm sm:text-base">
                        Premium game accounts with instant delivery and full warranty.
                    </p>
                </div>
                <Suspense fallback={null}>
                    <FilterDrawer />
                </Suspense>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
            >
                <Suspense fallback={<div>Loading products...</div>}>
                    <ProductContent />
                </Suspense>
            </motion.div>
        </div>
    );
}
