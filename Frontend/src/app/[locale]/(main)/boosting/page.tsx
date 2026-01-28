import { servicesApi } from '@/lib/api/services.api';
import { TopupPageContent } from '../topup/TopupPageContent';

export const revalidate = 86400; // 24 hours

export default async function BoostingServicesPage() {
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
            title="Game Boosting Services"
            description="Professional rank boosting by top players."
            basePath="/boosting"
            filterInputType="CREDENTIALS"
            filterSlugKeywords={['boost', 'thue']}
        />
    );
}
