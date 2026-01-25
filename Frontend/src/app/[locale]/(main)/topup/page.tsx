import { servicesApi } from '@/lib/api/services.api';
import { TopupPageContent } from './TopupPageContent';

export const revalidate = 86400; // 24 hours

export default async function TopupPage() {
    let initialData = null;

    try {
        const res = await servicesApi.getTopupServices();
        initialData = res?.data || res;
    } catch (error) {
        console.error('[ISR] Failed to fetch topup services:', error);
    }

    return <TopupPageContent initialData={initialData || undefined} />;
}
