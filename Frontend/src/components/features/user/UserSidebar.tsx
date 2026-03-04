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

interface NavItem {
    titleVi: string;
    titleEn: string;
    href: string;
    icon: any;
}

interface NavGroup {
    labelVi: string;
    labelEn: string;
    items: NavItem[];
}

const navGroups: NavGroup[] = [
    {
        labelVi: '', // No label for top-level
        labelEn: '',
        items: [
            { titleVi: 'Dashboard', titleEn: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        ],
    },
    {
        labelVi: 'Tài khoản',
        labelEn: 'Account',
        items: [
            { titleVi: 'Hồ sơ', titleEn: 'Profile', href: '/profile', icon: User },
            { titleVi: 'Thông báo', titleEn: 'Notifications', href: '/notifications', icon: Bell },
        ],
    },
    {
        labelVi: 'Tài chính',
        labelEn: 'Finance',
        items: [
            { titleVi: 'Ví tiền', titleEn: 'Wallet', href: '/wallet', icon: CreditCard },
        ],
    },
    {
        labelVi: 'Đơn hàng',
        labelEn: 'Orders',
        items: [
            { titleVi: 'Đơn mua', titleEn: 'Orders', href: '/orders', icon: ShoppingBag },
            { titleVi: 'Dịch vụ Web', titleEn: 'Web Services', href: '/service-projects', icon: Briefcase },
            { titleVi: 'Nạp game', titleEn: 'Game Topup', href: '/topup-requests', icon: Zap },
            { titleVi: 'Trade Skin', titleEn: 'Skin Trades', href: '/skin-requests', icon: Gamepad2 },
            { titleVi: 'Hoàn tiền', titleEn: 'Refunds', href: '/refund-reports', icon: RotateCcw },
        ],
    },
    {
        labelVi: 'Khác',
        labelEn: 'Other',
        items: [
            { titleVi: 'Yêu thích', titleEn: 'Liked', href: '/liked', icon: Heart },
        ],
    },
];

// Flat list for mobile tabs (prioritized order)
const allItems = navGroups.flatMap(g => g.items);

export function UserSidebar() {
    const pathname = usePathname();
    const locale = useLocale();
    const { tokens } = useAuthStore();

    const { data: unreadData } = useQuery({
        queryKey: ['notifications-unread-count'],
        queryFn: () => notificationsApi.getUnreadCount(),
        staleTime: 60 * 1000,
        refetchInterval: 60 * 1000,
        enabled: !!tokens?.accessToken,
    });

    const unreadCount = unreadData?.count || 0;

    const renderLink = (item: NavItem) => {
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
    };

    return (
        <>
            {/* Desktop: Grouped vertical sidebar */}
            <nav className="hidden lg:flex lg:flex-col lg:gap-1">
                {navGroups.map((group, gi) => (
                    <div key={gi} className={cn(gi > 0 && 'mt-3')}>
                        {group.labelVi && (
                            <p className="px-4 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                                {locale === 'vi' ? group.labelVi : group.labelEn}
                            </p>
                        )}
                        <div className="flex flex-col gap-0.5">
                            {group.items.map(renderLink)}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Mobile/Tablet: Horizontal scrollable tabs */}
            <nav className="flex lg:hidden gap-1 min-w-max">
                {allItems.map(renderLink)}
            </nav>
        </>
    );
}
