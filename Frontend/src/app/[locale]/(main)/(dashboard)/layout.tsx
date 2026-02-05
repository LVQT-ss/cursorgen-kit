'use client';

import { UserSidebar } from '@/components/features/user/UserSidebar';
import { Separator } from '@/components/ui/separator';
import { useLocale } from 'next-intl';
import { useAuthStore } from '@/stores/auth.store';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const locale = useLocale();
    const { user } = useAuthStore();

    return (
        <div className="container px-4 sm:px-6 py-6 sm:py-8">
            <div className="space-y-0.5 mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {locale === 'vi'
                        ? `Xin chào, ${user?.fullName || 'Khách'}`
                        : `Hello, ${user?.fullName || 'Guest'}`}
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                    {locale === 'vi'
                        ? 'Quản lý tài khoản, đơn hàng và ví tiền của bạn'
                        : 'Manage your account, orders and wallet'}
                </p>
            </div>
            <Separator className="my-4 sm:my-6" />
            <div className="flex flex-col lg:flex-row lg:gap-8 xl:gap-12">
                {/* Sidebar - horizontal scroll on mobile, vertical on desktop */}
                <aside className="w-full lg:w-48 xl:w-56 flex-shrink-0 mb-6 lg:mb-0 overflow-x-auto pb-2 lg:pb-0">
                    <UserSidebar />
                </aside>
                {/* Main content */}
                <div className="flex-1 min-w-0">
                    {children}
                </div>
            </div>
        </div>
    );
}

