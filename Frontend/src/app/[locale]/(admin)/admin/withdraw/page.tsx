import { WithdrawAdminTable } from '@/components/admin/withdraw/WithdrawAdminTable';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
    const t = await getTranslations({ locale, namespace: 'Admin' });
    return {
        title: 'Withdrawals | Admin',
    };
}

export default function WithdrawAdminPage() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Withdrawal Requests</h2>
                <p className="text-muted-foreground">
                    Manage payout requests. Approve to lock funds, then Mark as Paid after transferring.
                </p>
            </div>

            <WithdrawAdminTable />
        </div>
    );
}
