'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, CreditCard, ShoppingBag, Heart, LayoutDashboard } from 'lucide-react';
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
        <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1">
            {navItems.map((item) => {
                const isActive = pathname.endsWith(item.href);
                return (
                    <Link
                        key={item.href}
                        href={`/${locale}${item.href}`}
                        className={cn(
                            buttonVariants({ variant: 'ghost' }),
                            isActive
                                ? 'bg-muted hover:bg-muted'
                                : 'hover:bg-transparent hover:underline',
                            'justify-start'
                        )}
                    >
                        <item.icon className="mr-2 h-4 w-4" />
                        {locale === 'vi' ? item.titleVi : item.titleEn}
                    </Link>
                );
            })}
        </nav>
    );
}
