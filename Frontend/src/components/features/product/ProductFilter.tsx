'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { productsApi } from '@/lib/api/products.api';
import type { Category } from '@/types';
import { useQuery } from '@tanstack/react-query';

interface ProductFilterProps {
    onFilterApply?: () => void;
}

export function ProductFilter({ onFilterApply }: ProductFilterProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [priceRange, setPriceRange] = useState([0, 5000000]);

    // Fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: productsApi.getCategories
    });

    const categories: Category[] = categoriesData?.data || [];
    const currentCategory = searchParams.get('categoryId') || 'all';

    const handleCategoryChange = (val: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (val === 'all') params.delete('categoryId');
        else params.set('categoryId', val);
        params.set('page', '1'); // Reset page
        router.push(`?${params.toString()}`);
        onFilterApply?.();
    };

    const applyPriceFilter = () => {
        const params = new URLSearchParams(searchParams.toString());
        if (priceRange[0] > 0) params.set('minPrice', String(priceRange[0]));
        else params.delete('minPrice');

        if (priceRange[1] < 5000000) params.set('maxPrice', String(priceRange[1]));
        else params.delete('maxPrice');

        router.push(`?${params.toString()}`);
        onFilterApply?.();
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="mb-4 text-lg font-semibold">Danh mục</h3>
                <RadioGroup value={currentCategory} onValueChange={handleCategoryChange}>
                    <div className="flex items-center space-x-2 mb-2">
                        <RadioGroupItem value="all" id="cat-all" />
                        <Label htmlFor="cat-all" className="cursor-pointer">Tất cả</Label>
                    </div>
                    {categories.map((cat) => (
                        <div key={cat.id} className="flex items-center space-x-2 mb-2">
                            <RadioGroupItem value={cat.id} id={`cat-${cat.id}`} />
                            <Label htmlFor={`cat-${cat.id}`} className="cursor-pointer">{cat.name}</Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>

            <div>
                <h3 className="mb-4 text-lg font-semibold">Khoảng giá</h3>
                <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    min={0}
                    max={5000000}
                    step={50000}
                    className="mb-4"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(priceRange[0])}</span>
                    <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(priceRange[1])}</span>
                </div>
                <Button onClick={applyPriceFilter} className="w-full" variant="outline">
                    Áp dụng
                </Button>
            </div>
        </div>
    );
}
