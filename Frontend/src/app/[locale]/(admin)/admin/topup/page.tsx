import { TopupAdminTable } from '@/components/admin/topup/TopupAdminTable';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
    const t = await getTranslations({ locale, namespace: 'Admin' });
    return {
        title: 'Topup Management | Admin',
    };
}

export default function TopupAdminPage() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Top-up Requests</h2>
                <p className="text-muted-foreground">
                    Manage pending game top-up requests. Process credentials and approve securely.
                </p>
            </div>

            <TopupAdminTable />
        </div>
    );
}
