'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { SearchBox } from './SearchBox';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, X, Wallet, ArrowLeft, Plus, ChevronDown } from 'lucide-react';

function BrandLogo({ className = 'h-5 w-5' }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" className="fill-primary" />
            <path d="M8 12.5C8 10.567 9.567 9 11.5 9H16L12 16H16L10 23L12 17H8V12.5Z" fill="white" opacity="0.9" />
            <path d="M16 9H20.5C22.433 9 24 10.567 24 12.5V17H20L24 10L20 20H24L18 23L16 16L20 16L16 9Z" fill="white" opacity="0.6" />
        </svg>
    );
}

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenu } from './UserMenu';
import { CartDrawer } from '@/components/features/cart/CartDrawer';
import { NotificationDropdown } from '@/components/features/support/NotificationDropdown';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import { useAuthStore } from '@/stores/auth.store';
import { useDomainTypes } from '@/hooks/useCachedCategories';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { usePendingDepositStore } from '@/stores/pending-deposit.store';

export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [moreOpen, setMoreOpen] = useState(false);
    const moreRef = useRef<HTMLDivElement>(null);
    const [morePos, setMorePos] = useState({ top: 0, left: 0 });

    const handleMoreEnter = () => {
        if (moreRef.current) {
            const rect = moreRef.current.getBoundingClientRect();
            setMorePos({ top: rect.bottom + 4, left: rect.left });
        }
        setMoreOpen(true);
    };
    const openDepositDialog = usePendingDepositStore((s) => s.openDialog);

    const { user, isAuthenticated, wallet, refreshUser } = useAuthStore();
    // Use user.walletBalance (persisted) as primary, wallet.balance (session-only) as fallback
    const walletBalance = user?.walletBalance ?? wallet?.balance ?? 0;

    // Auto-refresh user on mount to sync wallet balance from DB
    const hasRefreshed = useRef(false);
    useEffect(() => {
        if (isAuthenticated && !hasRefreshed.current) {
            hasRefreshed.current = true;
            refreshUser();
        }
    }, [isAuthenticated, refreshUser]);

    // Dynamic navigation from domain types
    const { data: domainTypes } = useDomainTypes();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';

    const navigation = useMemo(() => {
        // Override display names for specific domain slugs
        const NAV_NAME_OVERRIDES: Record<string, { vi: string; en: string }> = {
            'tai-khoan': { vi: 'Trò Chơi', en: 'Game' },
            'accounts': { vi: 'Trò Chơi', en: 'Game' },
            'dich-vu': { vi: 'Nạp Game', en: 'Top Up Game' },
            'services': { vi: 'Nạp Game', en: 'Top Up Game' },
            'giai-tri-hoc-tap': { vi: 'Giải Trí & Học Tập', en: 'Apps & Tools' },
            'digital-services': { vi: 'Giải Trí & Học Tập', en: 'Apps & Tools' },
            'dich-vu-mxh': { vi: 'Dịch Vụ MXH', en: 'Social Media' },
            'social-services': { vi: 'Dịch Vụ MXH', en: 'Social Media' },
        };

        const domains = Array.isArray(domainTypes) ? domainTypes : [];
        const dynamicLinks = domains
            .filter((dt: any) => dt.isActive)
            .map((dt: any) => {
                const slugVi = dt.slugVi || '';
                const slugEn = dt.slugEn || '';
                const overrideKey = slugVi || slugEn;
                const override = NAV_NAME_OVERRIDES[slugVi] || NAV_NAME_OVERRIDES[slugEn];
                return {
                    name: override
                        ? (locale === 'vi' ? override.vi : override.en)
                        : (locale === 'vi' ? dt.nameVi : dt.nameEn),
                    href: `/${locale === 'vi' ? slugVi : slugEn}`,
                };
            });
        return [...dynamicLinks, { name: 'Blog', href: '/blog' }];
    }, [domainTypes, locale]);

    // Show all nav items — no "More" dropdown needed
    const MAX_VISIBLE_NAV = 99;
    const visibleNav = navigation;
    const overflowNav: typeof navigation = [];

    // Check if we're on a product detail page (3+ segments after locale)
    const pathSegments = pathname?.split('/').filter(Boolean) || [];
    const isProductDetailPage = pathSegments.length >= 4; // locale/domain/category/product

    const { formatPrice: formatBalance } = useFormatPrice();

    const handleSearch = () => {
        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchOpen(false);
            setSearchQuery('');
        } else {
            // Go to search page even without query
            router.push('/search');
            setSearchOpen(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center gap-2 justify-between">
                {/* Left: Back button (product detail) or Logo */}
                <div className="flex items-center gap-2 shrink-0">
                    {/* Mobile: Back button on product detail, nothing otherwise */}
                    {isProductDetailPage ? (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden shrink-0"
                            onClick={handleBack}
                        >
                            <ArrowLeft className="h-5 w-5" />
                            <span className="sr-only">Back</span>
                        </Button>
                    ) : null}

                    {/* Desktop: Menu Trigger */}
                    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden shrink-0">
                                <Menu className="h-5 w-5" />
                                <span className="sr-only">Menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
                            <SheetHeader className="border-b px-4 py-3">
                                <SheetTitle className="text-left">Menu</SheetTitle>
                            </SheetHeader>

                            <div className="flex-1 overflow-y-auto px-4 py-4">
                                {/* Logo in sidebar */}
                                <Link
                                    href="/"
                                    className="flex items-center gap-2 font-bold text-xl mb-6"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    <BrandLogo className="h-7 w-7" />
                                    <span className="font-heading">DailyAcc247</span>
                                </Link>

                                {/* Navigation */}
                                <nav className="flex flex-col gap-1">
                                    {navigation.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileMenuOpen(false)}
                                            className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${pathname === item.href
                                                ? 'bg-accent text-accent-foreground'
                                                : 'text-muted-foreground'
                                                }`}
                                        >
                                            {item.name}
                                        </Link>
                                    ))}
                                </nav>
                            </div>

                            {/* Footer with toggles */}
                            <div className="border-t px-4 py-3 flex items-center gap-2 bg-muted/30">
                                <ThemeToggle />
                                <LanguageToggle />
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Logo - Always visible on desktop, hidden on mobile product detail */}
                    <Link
                        href="/"
                        className={`flex items-center gap-1.5 font-bold shrink-0 ${isProductDetailPage ? 'hidden md:flex' : ''}`}
                    >
                        <BrandLogo className="h-6 w-6" />
                        <span className="hidden sm:inline text-lg font-heading tracking-tight">DailyAcc247</span>
                    </Link>
                </div>

                {/* Center: Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 text-xs lg:text-sm shrink-0">
                    {visibleNav.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`transition-colors hover:text-foreground/80 whitespace-nowrap px-1.5 py-1 rounded-md hover:bg-accent/50 ${pathname === item.href ? 'text-foreground font-medium' : 'text-foreground/60'
                                }`}
                        >
                            {item.name}
                        </Link>
                    ))}
                    {overflowNav.length > 0 && (
                        <div
                            ref={moreRef}
                            onMouseEnter={handleMoreEnter}
                            onMouseLeave={() => setMoreOpen(false)}
                        >
                            <button className="flex items-center gap-0.5 transition-colors hover:text-foreground/80 whitespace-nowrap px-1.5 py-1 rounded-md hover:bg-accent/50 text-foreground/60">
                                {locale === 'vi' ? 'Thêm' : 'More'}
                                <ChevronDown className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                    {/* Portal dropdown - renders outside header to avoid clip */}
                    {moreOpen && typeof document !== 'undefined' && createPortal(
                        <div
                            style={{ position: 'fixed', top: morePos.top, left: morePos.left, zIndex: 9999 }}
                            onMouseEnter={() => setMoreOpen(true)}
                            onMouseLeave={() => setMoreOpen(false)}
                            className="min-w-[160px] rounded-md border border-border bg-popover shadow-lg py-1"
                        >
                            {overflowNav.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMoreOpen(false)}
                                    className={`block w-full px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${pathname === item.href ? 'font-medium text-primary' : 'text-foreground/80'
                                        }`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </div>,
                        document.body
                    )}
                </nav>

                {/* Right: Actions */}
                <div className="flex items-center gap-1 shrink-0 ml-auto">
                    {/* Mobile only: Search icon → go to search page */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden shrink-0"
                        onClick={() => router.push('/search')}
                    >
                        <Search className="h-5 w-5" />
                    </Button>

                    {/* Desktop: SearchBox with autocomplete dropdown */}
                    <SearchBox />

                    {/* Mobile: Wallet Balance + Deposit button */}
                    {isAuthenticated && (
                        <button
                            onClick={openDepositDialog}
                            className="flex items-center gap-1 text-xs font-medium text-primary md:hidden px-2 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors group"
                        >
                            <Wallet className="h-3.5 w-3.5" />
                            <span>{formatBalance(walletBalance)}</span>
                            <div className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-primary/20 group-hover:bg-primary group-hover:text-white text-primary transition-colors">
                                <Plus className="h-2.5 w-2.5" />
                            </div>
                        </button>
                    )}

                    {/* Language Toggle - Always visible */}
                    <LanguageToggle />

                    {/* Theme Toggle - Always visible */}
                    <ThemeToggle />

                    {/* Notifications - Only shown when authenticated */}
                    {isAuthenticated && (
                        <div className="hidden sm:block">
                            <NotificationDropdown />
                        </div>
                    )}

                    {/* Cart - Now controlled via store, desktop only trigger */}
                    <CartDrawer />

                    {/* User Menu - Hidden on mobile, shown on desktop */}
                    <div className="hidden md:block">
                        <UserMenu />
                    </div>
                </div>
            </div>
        </header>
    );
}
