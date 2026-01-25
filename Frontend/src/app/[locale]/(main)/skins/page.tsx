import { servicesApi } from '@/lib/api/services.api';
import { SkinsPageContent } from './SkinsPageContent';

export const revalidate = 86400; // 24 hours

export default async function SkinsPage() {
    let initialData = null;

    try {
        const res = await servicesApi.getSkins();
        initialData = res?.data || res;
    } catch (error) {
        console.error('[ISR] Failed to fetch skins:', error);
    }

    return <SkinsPageContent initialData={initialData || undefined} />;
}
