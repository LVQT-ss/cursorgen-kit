import { RefundReportsAdminTable } from '@/components/admin/refund-reports/RefundReportsAdminTable';

export default function RefundReportsAdminPage() {
    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Yêu cầu hoàn tiền</h2>
                <p className="text-muted-foreground">
                    Duyệt hoặc từ chối yêu cầu hoàn tiền từ khách hàng. Deadline 3 ngày.
                </p>
            </div>

            <RefundReportsAdminTable />
        </div>
    );
}
