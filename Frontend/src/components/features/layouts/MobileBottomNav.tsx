'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Package, User, MessageCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

const navItems = {
      vi: [
            { name: 'Trang chủ', href: '/', icon: Home },
            { name: 'Đơn hàng', href: '/orders', icon: Package, requireAuth: true },
            { name: 'Hỗ trợ', href: '#chat', icon: MessageCircle, isChat: true },
            { name: 'Tài khoản', href: '/profile', icon: User, requireAuth: true },
      ],
      en: [
            { name: 'Home', href: '/', icon: Home },
            { name: 'Orders', href: '/orders', icon: Package, requireAuth: true },
            { name: 'Support', href: '#chat', icon: MessageCircle, isChat: true },
            { name: 'Account', href: '/profile', icon: User, requireAuth: true },
      ]
};

export function MobileBottomNav() {
      const pathname = usePathname();
      const locale = useLocale() as 'vi' | 'en';
      const { isAuthenticated } = useAuthStore();

      const navItemsList = navItems[locale] || navItems.en;

      const isActive = (href: string) => {
            if (href === '/') {
                  return pathname === '/' || pathname === '/en' || pathname === '/vi';
            }
            if (href === '#chat') return false;
            return pathname.includes(href);
      };

      return (
            <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
                  <div className="flex items-center justify-around h-16">
                        {navItemsList.map((item) => {
                              const Icon = item.icon;

                              // Handle chat button
                              if ((item as any).isChat) {
                                    return (
                                          <button
                                                key={item.name}
                                                onClick={() => {
                                                      window.dispatchEvent(new CustomEvent('open-chat-widget'));
                                                }}
                                                className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors text-muted-foreground active:text-primary min-w-[48px]"
                                          >
                                                <div className="relative flex items-center justify-center w-6 h-6">
                                                      <Icon className="h-5 w-5" />
                                                </div>
                                                <span className="text-[10px] font-medium">{item.name}</span>
                                          </button>
                                    );
                              }

                              // If requires auth and not authenticated, show login link
                              const href = item.requireAuth && !isAuthenticated
                                    ? (item.href === '/profile' ? '/login' : item.href)
                                    : item.href;

                              const active = isActive(item.href);

                              return (
                                    <Link
                                          key={item.name}
                                          href={href}
                                          className={cn(
                                                "flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors min-w-[48px]",
                                                active
                                                      ? "text-primary"
                                                      : "text-muted-foreground active:text-primary"
                                          )}
                                    >
                                          <div className="relative flex items-center justify-center w-6 h-6">
                                                <Icon className={cn("h-5 w-5", active && "fill-primary/20")} />
                                                {active && (
                                                      <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-primary" />
                                                )}
                                          </div>
                                          <span className={cn(
                                                "text-[10px] font-medium",
                                                active && "font-semibold"
                                          )}>{item.name}</span>
                                    </Link>
                              );
                        })}
                  </div>
            </nav>
      );
}
