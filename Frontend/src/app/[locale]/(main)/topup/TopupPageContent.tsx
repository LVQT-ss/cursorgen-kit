'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion } from 'framer-motion';
import { db } from '@/lib/db';
import { ServiceSelector } from '@/components/features/services/ServiceSelector';
import { useCategoriesByDomain } from '@/hooks/useCachedCategories';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { TopupService } from '@/types';

interface Props {
    initialData?: TopupService[];
    title?: string;
    description?: string;
    basePath?: string;
    filterInputType?: 'CREDENTIALS' | 'LINK_ONLY' | 'UID_ONLY' | 'OTHER';
    filterSlugKeywords?: string[];
}

export function TopupPageContent({ initialData, title, description, basePath, filterInputType, filterSlugKeywords }: Props) {
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
    const { data: categories = [] } = useCategoriesByDomain('SERVICE');

    const allData = useLiveQuery(() => db.topupServices.toArray()) || [];

    const data = allData.filter(service => {
        // Filter by input type if specified
        if (filterInputType && service.inputType !== filterInputType) return false;
        // Filter by slug keywords if specified  
        if (filterSlugKeywords && !filterSlugKeywords.some(k => service.slugEn.includes(k) || service.slugVi.includes(k))) return false;
        // Filter by category if selected
        if (selectedCategoryId !== 'all' && (service as any).categoryId !== selectedCategoryId) return false;
        return true;
    });

    const isLoading = false;

    return (
        <div className="container py-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-bold">{title || 'Game Top-up'}</h1>
                <p className="text-muted-foreground">{description || 'Instant delivery 24/7. Select a service to start.'}</p>
            </motion.div>

            {/* Category Tabs */}
            {categories.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="mb-6"
                >
                    <Tabs value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                        <TabsList className="flex flex-wrap h-auto gap-1">
                            <TabsTrigger value="all" className="px-4">
                                📋 Tất cả
                            </TabsTrigger>
                            {categories.map((cat: any) => (
                                <TabsTrigger key={cat.id} value={cat.id} className="px-4">
                                    {cat.nameVi}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </motion.div>
            )}

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
            >
                {isLoading ? (
                    <div>Loading services...</div>
                ) : data.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        Không có dịch vụ nào trong danh mục này.
                    </div>
                ) : (
                    <ServiceSelector services={data} basePath={basePath} />
                )}
            </motion.div>
        </div>
    );
}
