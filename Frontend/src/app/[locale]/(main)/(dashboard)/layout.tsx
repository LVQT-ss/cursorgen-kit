import { UserSidebar } from '@/components/features/user/UserSidebar';
import { Separator } from '@/components/ui/separator';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="container py-8">
            <div className="space-y-0.5 mb-8">
                <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">
                    Manage your account settings and view your orders.
                </p>
            </div>
            <Separator className="my-6" />
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                <aside className="-mx-4 lg:w-1/5">
                    <UserSidebar />
                </aside>
                <div className="flex-1 lg:max-w-4xl">
                    {children}
                </div>
            </div>
        </div>
    );
}
