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
    const { formatPrice: formatCurrency } = useFormatPrice();
    const [depositOpen, setDepositOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    // Show skeleton while Zustand is rehydrating from localStorage
    // This prevents "flash" of Login/Register buttons on page refresh
    if (!isHydrated) {
        return (
            <div className="flex items-center animate-pulse">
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
                    {/* Wallet Balance — Compact row */}
                    <div
                        onClick={() => setDepositOpen(true)}
                        className="flex items-center justify-between mx-1 my-1 px-2.5 py-2 rounded-md cursor-pointer hover:bg-accent transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Wallet className="h-4 w-4 text-primary" />
                            <span className="text-sm font-semibold text-primary">
                                {formatCurrency(user.walletBalance || 0)}
                            </span>
                        </div>
                        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/15 hover:bg-primary hover:text-white text-primary transition-colors">
                            <Plus className="h-3 w-3" />
                        </div>
                    </div>
                    <DropdownMenuSeparator />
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
