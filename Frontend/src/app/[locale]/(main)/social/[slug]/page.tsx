'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { TopupForm } from '@/components/features/services/TopupForm';
import { useLocale } from 'next-intl';

export default function SocialServiceDetailPage() {
    const params = useParams();
    const slug = params.slug as string;
    const locale = useLocale();

    const { data, isLoading } = useQuery({
        queryKey: ['service', slug],
        queryFn: () => servicesApi.getTopupServiceBySlug(slug),
    });

    if (isLoading) return <div className="container py-8">Loading...</div>;

    if (!data?.data) {
        return <div className="container py-8 text-center pt-20">Service not found</div>;
    }

    const service = data.data;
    const name = locale === 'vi' ? service.nameVi : service.nameEn;

    return (
        <div className="container py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">{name}</h1>
                <p className="text-muted-foreground">{locale === 'vi' ? 'Tăng tương tác nhanh chóng - an toàn.' : 'Boost your presence instantly and securely.'}</p>
            </div>

            <TopupForm service={service} />
        </div>
    );
}
