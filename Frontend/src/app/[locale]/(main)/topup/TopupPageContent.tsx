'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { ServiceSelector } from '@/components/features/services/ServiceSelector';
import type { TopupService } from '@/types';

interface Props {
    initialData?: TopupService[];
}

export function TopupPageContent({ initialData }: Props) {
    const data = useLiveQuery(() => db.topupServices.toArray()) || [];
    const isLoading = false; // LiveQuery is always "loading" until data appears, or we can assume hydration from SyncManager

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Game Top-up</h1>
                <p className="text-muted-foreground">Instant delivery 24/7. Select a game to start.</p>
            </div>

            {isLoading ? (
                <div>Loading services...</div>
            ) : (
                <ServiceSelector services={data} />
            )}
        </div>
    );
}
