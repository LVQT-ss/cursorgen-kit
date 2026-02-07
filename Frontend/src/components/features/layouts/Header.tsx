'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { UserMenu } from './UserMenu';
import { CartDrawer } from '@/components/features/cart/CartDrawer';
import { NotificationDropdown } from '@/components/features/support/NotificationDropdown';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';

const navigation = [
    { name: 'Accounts', href: '/accounts' },
    { name: 'Topup', href: '/topup' },
    { name: 'Social', href: '/social' },
    { name: 'Boosting', href: '/boosting' },
    { name: 'Skins', href: '/skins' },
    { name: 'Blog', href: '/blog' },
];

export function Header() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center">
                {/* Mobile Menu */}
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden">
                            <Menu className="h-6 w-6" />
                            <span className="sr-only">Toggle Menu</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
                        <SheetHeader className="border-b px-4 py-3">
                            <SheetTitle className="text-left">Menu</SheetTitle>
                        </SheetHeader>

                        <div className="flex-1 overflow-y-auto px-4 py-4">
                            {/* Logo */}
                            <Link
                                href="/"
                                className="flex items-center gap-2 font-bold text-xl mb-6"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <ShieldCheck className="h-6 w-6" /> DailyAcc247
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

                {/* Desktop Logo */}
                <div className="mr-4 hidden md:flex">
                    <Link href="/" className="mr-6 flex items-center gap-2 font-bold text-xl">
                        <ShieldCheck className="h-6 w-6" /> DailyAcc247
                    </Link>
                    <nav className="flex items-center gap-6 text-sm">
                        {navigation.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`transition-colors hover:text-foreground/80 ${pathname === item.href ? 'text-foreground' : 'text-foreground/60'
                                    }`}
                            >
                                {item.name}
                            </Link>
                        ))}
                    </nav>
                </div>

                {/* Actions */}
                <div className="flex flex-1 items-center justify-end space-x-2">
                    <div className="w-full flex-1 md:w-auto md:flex-none">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search..."
                                className="h-9 w-full rounded-md border border-input bg-background pl-8 sm:w-[300px] md:w-[200px]"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        const query = e.currentTarget.value;
                                        window.location.href = `/accounts?search=${encodeURIComponent(query)}`;
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Language Toggle */}
                    <LanguageToggle />

                    {/* Theme Toggle */}
                    <ThemeToggle />

                    <NotificationDropdown />

                    <CartDrawer />

                    <UserMenu />
                </div>
            </div>
        </header>
    );
}
