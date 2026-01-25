'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { TopupForm } from '@/components/features/services/TopupForm';

export default function GameTopupPage() {
    const params = useParams();
    const game = params.game as string;

    const { data, isLoading } = useQuery({
        queryKey: ['topup-service', game],
        queryFn: () => servicesApi.getTopupServiceBySlug(game),
    });

    if (isLoading) return <div className="container py-8">Loading...</div>;

    if (!data?.data) {
        return <div className="container py-8 text-center pt-20">Service not found</div>;
    }

    const service = data.data;

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Top Up {service.name}</h1>
                <p className="text-muted-foreground">Safe, secure, and instant delivery.</p>
            </div>

            <TopupForm service={service} />
        </div>
    );
}
