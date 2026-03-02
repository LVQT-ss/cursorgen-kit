'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, CreditCard, ShoppingBag, Heart, LayoutDashboard, Zap, Gamepad2, Bell, Briefcase, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLocale } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '@/lib/api/notifications.api';
import { useAuthStore } from '@/stores/auth.store';

const navItems = [
    {
        titleVi: 'Dashboard',
        titleEn: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        titleVi: 'Hồ sơ',
        titleEn: 'Profile',
        href: '/profile',
        icon: User,
    },
    {
        titleVi: 'Thông báo',
        titleEn: 'Notifications',
        href: '/notifications',
        icon: Bell,
    },
    {
        titleVi: 'Ví tiền',
        titleEn: 'Wallet',
        href: '/wallet',
        icon: CreditCard,
    },
    {
        titleVi: 'Đơn hàng',
        titleEn: 'Orders',
        href: '/orders',
        icon: ShoppingBag,
    },
    {
        titleVi: 'Yêu cầu hoàn tiền',
        titleEn: 'Refund Requests',
        href: '/refund-reports',
        icon: RotateCcw,
    },
    {
        titleVi: 'Đơn dịch vụ WEBAPP',
        titleEn: 'WEBAPP Orders',
        href: '/service-projects',
        icon: Briefcase,
    },
    {
        titleVi: 'Nạp tiền',
        titleEn: 'Topup Requests',
        href: '/topup-requests',
        icon: Zap,
    },
    {
        titleVi: 'Trade Skin',
        titleEn: 'Skin Trades',
        href: '/skin-requests',
        icon: Gamepad2,
    },
    {
        titleVi: 'Yêu thích',
        titleEn: 'Liked',
        href: '/liked',
        icon: Heart,
    },
];

export function UserSidebar() {
    const pathname = usePathname();
    const locale = useLocale();
    const { tokens } = useAuthStore();

    // Fetch unread notification count for badge
    const { data: unreadData } = useQuery({
        queryKey: ['notifications-unread-count'],
        queryFn: () => notificationsApi.getUnreadCount(),
        staleTime: 60 * 1000, // 1 minute
        refetchInterval: 60 * 1000, // Refetch every minute
        enabled: !!tokens?.accessToken,
    });

    const unreadCount = unreadData?.count || 0;

    return (
        <nav className="flex gap-1 lg:flex-col lg:gap-1 min-w-max lg:min-w-0">
            {navItems.map((item) => {
                const isActive = pathname.endsWith(item.href);
                const isNotification = item.href === '/notifications';

                return (
                    <Link
                        key={item.href}
                        href={`/${locale}${item.href}`}
                        className={cn(
                            buttonVariants({ variant: 'ghost', size: 'sm' }),
                            isActive
                                ? 'bg-muted hover:bg-muted font-medium'
                                : 'hover:bg-muted/50',
                            'justify-start whitespace-nowrap px-3 lg:px-4 lg:w-full'
                        )}
                    >
                        <item.icon className="mr-2 h-4 w-4 shrink-0" />
                        <span className="text-sm">{locale === 'vi' ? item.titleVi : item.titleEn}</span>
                        {isNotification && unreadCount > 0 && (
                            <Badge
                                variant="destructive"
                                className="ml-auto h-5 min-w-[20px] px-1.5 flex items-center justify-center text-[10px] font-bold"
                            >
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </Badge>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}

