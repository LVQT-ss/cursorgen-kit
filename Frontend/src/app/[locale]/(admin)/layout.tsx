'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/features/admin/AdminSidebar';
import { Separator } from '@/components/ui/separator';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, isAuthenticated, isLoading, isHydrated } = useAuthStore();

    useEffect(() => {
        if (isHydrated && !isLoading) {
            if (!isAuthenticated) {
                toast.error('Admin access required');
                router.push('/login?redirect=/admin');
            } else if (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
                toast.error('Unauthorized access');
                router.push('/');
            }
        }
    }, [isAuthenticated, user, isLoading, isHydrated, router]);

    if (!isHydrated || isLoading || !user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="container py-8">
            <div className="flex items-center space-x-2 mb-8">
                <ShieldAlert className="h-6 w-6 text-destructive" />
                <div className="space-y-0.5">
                    <h2 className="text-2xl font-bold tracking-tight">Admin Portal</h2>
                    <p className="text-muted-foreground">
                        Platform Management & Statistics
                    </p>
                </div>
            </div>
            <Separator className="my-6" />
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                <aside className="-mx-4 lg:w-1/5">
                    <AdminSidebar />
                </aside>
                <div className="flex-1 lg:max-w-4xl border rounded-lg p-6 bg-card">
                    {children}
                </div>
            </div>
        </div>
    );
}
