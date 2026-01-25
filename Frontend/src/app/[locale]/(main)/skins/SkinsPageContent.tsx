'use client';

import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { SkinCard } from '@/components/features/services/SkinCard';
import type { Skin } from '@/types';

interface Props {
    initialData?: Skin[];
}

export function SkinsPageContent({ initialData }: Props) {
    const { data, isLoading } = useQuery({
        queryKey: ['skins'],
        queryFn: servicesApi.getSkins,
        initialData: initialData ? { success: true, message: 'Initial ISR', data: initialData } : undefined,
    });

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">CS2 Skins Market</h1>
                <p className="text-muted-foreground">Trade, buy and sell skins instantly.</p>
            </div>

            {isLoading ? (
                <div>Loading skins...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {(data?.data || []).map((skin) => (
                        <SkinCard key={skin.id} skin={skin} />
                    ))}
                </div>
            )}
        </div>
    );
}
