'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Shield, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { apiClient } from '@/lib/api/client';
import type { User } from '@/types';

// Must match keys in AdminSidebar (plus chat specifics)
const BASE_PERMISSIONS = [
    { key: 'orders', label: 'Orders' },
    { key: 'products', label: 'Products' },
    { key: 'domain_types', label: 'Domain Types' },
    { key: 'categories', label: 'Categories' },
    { key: 'services:game_topup', label: 'Services: Game Top-up' },
    { key: 'services:social_media', label: 'Services: Social Media' },
    { key: 'services:boosting', label: 'Services: Boosting' },
    { key: 'skins', label: 'Skins' },
    { key: 'topup_orders', label: 'Topup Orders' },
    { key: 'withdrawals', label: 'Withdrawals' },
    { key: 'users', label: 'User Management' },
    { key: 'blog', label: 'Blog / News' },
    { key: 'logs', label: 'Activity Logs' },
    // Chat permissions will be handled separately in a section
    { key: 'settings', label: 'Settings' },
];

export default function AccessControlPage() {
    const { user: currentUser } = useAuthStore();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');

    // Fetch Users
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        queryKey: ['admin-users', search],
        queryFn: async () => {
            const res = await apiClient.get<any>(`/users/admin/list?role=ADMIN&search=${search}`);
            return res.data;
        },
    });

    // Fetch Domain Types for Dynamic Chat Permissions
    const { data: domainTypes } = useQuery({
        queryKey: ['domain-types-simple'],
        queryFn: async () => {
            // Assuming this endpoint exists and returns list of domains
            // If not, we might need to use the public one.
            // Let's use /domain-types (public)
            const res = await apiClient.get<any>('/domain-types');
            return res.data;
        }
    });

    const updatePermissions = useMutation({
        mutationFn: async ({ userId, permissions }: { userId: string; permissions: string[] }) => {
            await apiClient.patch(`/users/admin/${userId}/permissions`, { permissions });
        },
        onSuccess: () => {
            toast.success('Permissions updated successfully');
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        },
        onError: () => {
            toast.error('Failed to update permissions');
        },
    });

    const handlePermissionToggle = (user: User, permissionKey: string) => {
        const currentPermissions = user.permissions || [];
        const newPermissions = currentPermissions.includes(permissionKey)
            ? currentPermissions.filter((p) => p !== permissionKey)
            : [...currentPermissions, permissionKey];

        updatePermissions.mutate({ userId: user.id, permissions: newPermissions });
    };

    const handleGrantAll = (user: User) => {
        let allKeys = BASE_PERMISSIONS.map(p => p.key);
        allKeys.push('chat:general', 'chat:order');
        allKeys.push('chat:service:game_topup', 'chat:service:social_media', 'chat:service:boosting');
        if (domainTypes) {
            domainTypes.forEach((d: any) => allKeys.push(`chat:domain:${d.code}`));
        }
        updatePermissions.mutate({ userId: user.id, permissions: allKeys });
    };

    const handleRevokeAll = (user: User) => {
        updatePermissions.mutate({ userId: user.id, permissions: [] });
    };

    if (currentUser?.role !== 'SUPER_ADMIN') {
        return (
            <div className="p-8">
                <div className="flex items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    <div>
                        <h4 className="font-medium tracking-tight">Access Denied</h4>
                        <div className="text-sm opacity-90">
                            Only Super Admin can access this page.
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Shield className="h-6 w-6 text-primary" />
                    Access Control
                </h1>
                <div className="w-[300px]">
                    <Input
                        placeholder="Search admins..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="border rounded-lg bg-background">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px]">Admin User</TableHead>
                            <TableHead>Permissions</TableHead>
                            <TableHead className="w-[150px] text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoadingUsers ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center py-8">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : usersData?.data?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center py-8">
                                    No admins found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            usersData?.data?.map((adminUser: User) => (
                                <TableRow key={adminUser.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span>{adminUser.fullName}</span>
                                            <span className="text-xs text-muted-foreground">{adminUser.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-4">
                                            {/* General Permissions */}
                                            <div>
                                                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Modules</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {BASE_PERMISSIONS.map((perm) => {
                                                        const hasPermission = adminUser.permissions?.includes(perm.key);
                                                        return (
                                                            <div key={perm.key} className="flex items-center space-x-2 border rounded p-2 min-w-[140px]">
                                                                <Checkbox
                                                                    id={`${adminUser.id}-${perm.key}`}
                                                                    checked={hasPermission}
                                                                    onCheckedChange={() => handlePermissionToggle(adminUser, perm.key)}
                                                                />
                                                                <label
                                                                    htmlFor={`${adminUser.id}-${perm.key}`}
                                                                    className="text-sm font-medium leading-none cursor-pointer"
                                                                >
                                                                    {perm.label}
                                                                </label>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Chat Permissions */}
                                            <div>
                                                <h4 className="text-xs font-semibold text-muted-foreground mb-2">Chat Support</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {/* Static Chat Perms */}
                                                    {[
                                                        { key: 'chat:general', label: 'General / Consultation' },
                                                        { key: 'chat:order', label: 'Order Support' },
                                                        { key: 'chat:service:game_topup', label: 'Service: Game Top-up' },
                                                        { key: 'chat:service:social_media', label: 'Service: Social Media' },
                                                        { key: 'chat:service:boosting', label: 'Service: Boosting' },
                                                    ].map(p => (
                                                        <div key={p.key} className="flex items-center space-x-2 border rounded p-2 min-w-[170px] bg-blue-50/50">
                                                            <Checkbox
                                                                id={`${adminUser.id}-${p.key}`}
                                                                checked={adminUser.permissions?.includes(p.key)}
                                                                onCheckedChange={() => handlePermissionToggle(adminUser, p.key)}
                                                            />
                                                            <label htmlFor={`${adminUser.id}-${p.key}`} className="text-sm font-medium cursor-pointer">{p.label}</label>
                                                        </div>
                                                    ))}

                                                    {/* Dynamic Domain Chat Perms */}
                                                    {domainTypes?.map((dt: any) => {
                                                        const pKey = `chat:domain:${dt.code}`;
                                                        return (
                                                            <div key={pKey} className="flex items-center space-x-2 border rounded p-2 min-w-[170px] bg-purple-50/50">
                                                                <Checkbox
                                                                    id={`${adminUser.id}-${pKey}`}
                                                                    checked={adminUser.permissions?.includes(pKey)}
                                                                    onCheckedChange={() => handlePermissionToggle(adminUser, pKey)}
                                                                />
                                                                <label htmlFor={`${adminUser.id}-${pKey}`} className="text-sm font-medium cursor-pointer">{dt.nameEn}</label>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right align-top pt-4">
                                        <div className="flex flex-col gap-2">
                                            <Button variant="outline" size="sm" onClick={() => handleGrantAll(adminUser)}>Grant All</Button>
                                            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleRevokeAll(adminUser)}>Revoke All</Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
