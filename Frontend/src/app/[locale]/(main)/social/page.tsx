import { servicesApi } from '@/lib/api/services.api';
import { TopupPageContent } from '../topup/TopupPageContent';

export const revalidate = 86400; // 24 hours

export default async function SocialServicesPage() {
    let initialData = null;

    try {
        const res = await servicesApi.getTopupServices();
        initialData = res?.data || res;
    } catch (error) {
        console.error('[ISR] Failed to fetch services:', error);
    }

    return (
        <TopupPageContent
            initialData={initialData || undefined}
            title="Social Media Services"
            description="Boost your social media presence with our instant delivery services."
            basePath="/social"
            filterInputType="LINK_ONLY"
        />
    );
}
