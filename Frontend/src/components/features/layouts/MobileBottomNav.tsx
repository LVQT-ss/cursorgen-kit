'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ShoppingCart, Package, User } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

const navItems = {
      vi: [
            { name: 'Trang chủ', href: '/', icon: Home },
            { name: 'Giỏ hàng', href: '#cart', icon: ShoppingCart, isCart: true },
            { name: 'Đơn hàng', href: '/orders', icon: Package, requireAuth: true },
            { name: 'Tài khoản', href: '/profile', icon: User, requireAuth: true },
      ],
      en: [
            { name: 'Home', href: '/', icon: Home },
            { name: 'Cart', href: '#cart', icon: ShoppingCart, isCart: true },
            { name: 'Orders', href: '/orders', icon: Package, requireAuth: true },
            { name: 'Account', href: '/profile', icon: User, requireAuth: true },
      ]
};

export function MobileBottomNav() {
      const pathname = usePathname();
      const locale = useLocale() as 'vi' | 'en';
      const { isAuthenticated } = useAuthStore();
      const { openCart, items } = useCartStore();

      const itemCount = items.length;
      const navItemsList = navItems[locale] || navItems.en;

      // Check if current path matches (handles locale prefix)
      const isActive = (href: string) => {
            if (href === '/') {
                  return pathname === '/' || pathname === '/en' || pathname === '/vi';
            }
            if (href === '#cart') return false; // Cart is never "active" as a route
            return pathname.includes(href);
      };

      return (
            <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t md:hidden safe-area-pb">
                  <div className="flex items-center justify-around h-16">
                        {navItemsList.map((item) => {
                              // Handle cart button
                              if (item.isCart) {
                                    const Icon = item.icon;
                                    return (
                                          <button
                                                key={item.name}
                                                onClick={openCart}
                                                className="flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors text-muted-foreground hover:text-foreground relative"
                                          >
                                                <div className="relative">
                                                      <Icon className="h-5 w-5" />
                                                      {itemCount > 0 && (
                                                            <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                                                                  {itemCount > 9 ? '9+' : itemCount}
                                                            </span>
                                                      )}
                                                </div>
                                                <span className="text-[10px] font-medium">{item.name}</span>
                                          </button>
                                    );
                              }

                              // If requires auth and not authenticated, show login link for profile
                              const href = item.requireAuth && !isAuthenticated
                                    ? (item.href === '/profile' ? '/login' : item.href)
                                    : item.href;

                              const Icon = item.icon;
                              const active = isActive(item.href);

                              return (
                                    <Link
                                          key={item.name}
                                          href={href}
                                          className={cn(
                                                "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors",
                                                active
                                                      ? "text-primary"
                                                      : "text-muted-foreground hover:text-foreground"
                                          )}
                                    >
                                          <Icon className={cn("h-5 w-5", active && "fill-primary/20")} />
                                          <span className="text-[10px] font-medium">{item.name}</span>
                                    </Link>
                              );
                        })}
                  </div>
            </nav>
      );
}
