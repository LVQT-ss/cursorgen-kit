'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/features/admin/AdminSidebar';
import { Separator } from '@/components/ui/separator';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, isAuthenticated, isLoading, isHydrated } = useAuthStore();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
        <div className="w-full px-4 lg:px-8 py-8">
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
            <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-8 lg:space-y-0">
                <aside className={cn(
                    "transition-all duration-300",
                    sidebarCollapsed ? "lg:w-16" : "lg:w-56"
                )}>
                    <AdminSidebar
                        collapsed={sidebarCollapsed}
                        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
                    />
                </aside>
                <div className="flex-1 border rounded-lg p-6 bg-card">
                    {children}
                </div>
            </div>
        </div>
    );
}
