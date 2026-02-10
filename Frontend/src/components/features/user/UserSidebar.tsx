'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, CreditCard, ShoppingBag, Heart, LayoutDashboard, Zap, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { useLocale } from 'next-intl';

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

    return (
        <nav className="flex gap-1 lg:flex-col lg:gap-1 min-w-max lg:min-w-0">
            {navItems.map((item) => {
                const isActive = pathname.endsWith(item.href);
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
                    </Link>
                );
            })}
        </nav>
    );
}

