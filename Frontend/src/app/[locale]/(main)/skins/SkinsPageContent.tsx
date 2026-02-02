'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { SkinCard } from '@/components/features/services/SkinCard';
import { useCategoriesByDomain } from '@/hooks/useCachedCategories';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Skin } from '@/types';

interface Props {
    initialData?: Skin[];
}

export function SkinsPageContent({ initialData }: Props) {
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
    const { data: categories = [] } = useCategoriesByDomain('SKIN');

    const allData = useLiveQuery(() => db.skins.toArray()) || [];
    const isLoading = false;

    // Filter by category if selected
    const data = allData.filter(skin => {
        if (selectedCategoryId !== 'all' && (skin as any).categoryId !== selectedCategoryId) return false;
        return true;
    });

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">CS2 Skins Market</h1>
                <p className="text-muted-foreground">Trade, buy and sell skins instantly.</p>
            </div>

            {/* Category Tabs */}
            {categories.length > 0 && (
                <div className="mb-6">
                    <Tabs value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                        <TabsList className="flex flex-wrap h-auto gap-1">
                            <TabsTrigger value="all" className="px-4">
                                🎮 Tất cả
                            </TabsTrigger>
                            {categories.map((cat: any) => (
                                <TabsTrigger key={cat.id} value={cat.id} className="px-4">
                                    {cat.nameVi}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            )}

            {isLoading ? (
                <div>Loading skins...</div>
            ) : data.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    Không có skin nào trong danh mục này.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {data.map((skin) => (
                        <SkinCard key={skin.id} skin={skin} />
                    ))}
                </div>
            )}
        </div>
    );
}
