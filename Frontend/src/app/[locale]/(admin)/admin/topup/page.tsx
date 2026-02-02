'use client';

import { useSearchParams } from 'next/navigation';
import { TopupAdminTable } from '@/components/admin/topup/TopupAdminTable';

export default function TopupAdminPage() {
    const searchParams = useSearchParams();
    const initialTypeFilter = searchParams.get('type') || 'ALL';

    // Get title based on filter
    const getTitle = () => {
        switch (initialTypeFilter) {
            case 'UID_ONLY': return 'Game Topup Orders';
            case 'LINK_ONLY': return 'Social Media Orders';
            case 'CREDENTIALS': return 'Boosting Orders';
            default: return 'Services Order Management';
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">{getTitle()}</h2>
                <p className="text-muted-foreground">
                    Manage pending service requests. Process credentials and approve securely.
                </p>
            </div>

            <TopupAdminTable initialTypeFilter={initialTypeFilter} />
        </div>
    );
}
