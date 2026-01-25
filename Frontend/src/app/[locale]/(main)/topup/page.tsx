'use client';

import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { ServiceSelector } from '@/components/features/services/ServiceSelector';

export default function TopupPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['topup-services'],
        queryFn: servicesApi.getTopupServices,
    });

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Game Top-up</h1>
                <p className="text-muted-foreground">Instant delivery 24/7. Select a game to start.</p>
            </div>

            {isLoading ? (
                <div>Loading services...</div>
            ) : (
                <ServiceSelector services={data?.data || []} />
            )}
        </div>
    );
}
