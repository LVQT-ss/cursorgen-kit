'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { User, LogOut, ShoppingBag, Wallet, ShieldAlert, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { cn } from '@/lib/utils';
import { DepositDialog } from '@/components/features/wallet/DepositDialog';

export function UserMenu() {
    const { user, isAuthenticated, isHydrated, logout, refreshUser } = useAuthStore();
    const router = useRouter();
    const { formatPrice: formatCurrency, formatPriceCompact } = useFormatPrice();
    const [depositOpen, setDepositOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    // Show skeleton while Zustand is rehydrating from localStorage
    // This prevents "flash" of Login/Register buttons on page refresh
    if (!isHydrated) {
        return (
            <div className="flex items-center gap-3 animate-pulse">
                {/* Balance skeleton - hidden on mobile */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                </div>
                {/* Avatar skeleton */}
                <Skeleton className="h-8 w-8 rounded-full" />
            </div>
        );
    }

    // After hydration, show Login/Register if not authenticated
    if (!isAuthenticated || !user) {
        return (
            <div className={cn(
                "flex items-center gap-1",
                "animate-in fade-in duration-200"
            )}>
                <Link href="/login">
                    <Button variant="ghost" size="sm" className="px-2 text-xs sm:text-sm sm:px-3">
                        Login
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex items-center gap-1 sm:gap-2",
            "animate-in fade-in duration-200"
        )}>
            {/* Wallet Balance Badge - Visible on ALL screen sizes */}
            <button
                onClick={() => setDepositOpen(true)}
                title="Click to deposit"
                className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors cursor-pointer group"
            >
                <Wallet className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold text-primary">
                    {formatPriceCompact(user.walletBalance || 0)}
                </span>
                <div className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/20 group-hover:bg-primary group-hover:text-white text-primary transition-colors">
                    <Plus className="h-3 w-3" />
                </div>
            </button>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src="/avatars/01.png" alt={user.fullName} />
                            <AvatarFallback>{user.fullName.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{user.fullName}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {/* Wallet Balance in dropdown for mobile */}
                    <DropdownMenuItem onClick={() => setDepositOpen(true)} className="sm:hidden">
                        <Wallet className="mr-2 h-4 w-4 text-primary" />
                        <span className="font-semibold text-primary">{formatCurrency(user.walletBalance || 0)}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setDepositOpen(true)} className="hidden sm:flex">
                        <Wallet className="mr-2 h-4 w-4" />
                        <span>Add Funds</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="sm:hidden" />
                    <DropdownMenuItem onClick={() => router.push('/profile')}>
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/orders')}>
                        <ShoppingBag className="mr-2 h-4 w-4" />
                        <span>My Orders</span>
                    </DropdownMenuItem>
                    {/* Admin Portal - only for admin users */}
                    {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => router.push('/admin')} className="text-destructive">
                                <ShieldAlert className="mr-2 h-4 w-4" />
                                <span>Admin Portal</span>
                            </DropdownMenuItem>
                        </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Deposit Dialog */}
            <DepositDialog
                open={depositOpen}
                onOpenChange={setDepositOpen}
                onDepositSuccess={() => refreshUser()}
            />
        </div>
    );
}
