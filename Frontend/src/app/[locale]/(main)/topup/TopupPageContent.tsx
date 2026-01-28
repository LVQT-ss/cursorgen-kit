'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { ServiceSelector } from '@/components/features/services/ServiceSelector';
import type { TopupService } from '@/types';

interface Props {
    initialData?: TopupService[];
    title?: string;
    description?: string;
    basePath?: string;
    filterInputType?: 'CREDENTIALS' | 'LINK_ONLY' | 'UID_ONLY' | 'OTHER';
    filterSlugKeywords?: string[]; // Optional additional filter by keywords
}

export function TopupPageContent({ initialData, title, description, basePath, filterInputType, filterSlugKeywords }: Props) {
    const allData = useLiveQuery(() => db.topupServices.toArray()) || [];

    const data = allData.filter(service => {
        if (filterInputType && service.inputType !== filterInputType) return false;
        if (filterSlugKeywords && !filterSlugKeywords.some(k => service.slugEn.includes(k) || service.slugVi.includes(k))) return false;
        return true;
    });

    const isLoading = false;

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">{title || 'Game Top-up'}</h1>
                <p className="text-muted-foreground">{description || 'Instant delivery 24/7. Select a service to start.'}</p>
            </div>

            {isLoading ? (
                <div>Loading services...</div>
            ) : (
                <ServiceSelector services={data} basePath={basePath} />
            )}
        </div>
    );
}
