'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    Shield,
    AlertTriangle,
    Search,
    ChevronDown,
    ChevronRight,
    LayoutDashboard,
    Package,
    ShoppingBag,
    Users,
    Settings,
    MessageCircle,
    FileText,
    Palette,
    Layers,
    Gift,
    Download,
    CheckCircle2,
    XCircle,
    UserCheck,
    ShieldCheck,
    Eye,
    Pencil,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { apiClient } from '@/lib/api/client';
import type { User } from '@/types';

// =============================================
// PERMISSION GROUPS — Synced with AdminSidebar
// =============================================

interface Permission {
    key: string;
    label: string;
    description: string;
    icon: any;
}

interface PermissionGroup {
    id: string;
    title: string;
    icon: any;
    color: string;
    bgColor: string;
    borderColor: string;
    permissions: Permission[];
}

const PERMISSION_GROUPS: PermissionGroup[] = [
    {
        id: 'dashboard',
        title: '📊 Dashboard & Analytics',
        icon: LayoutDashboard,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50 dark:bg-blue-950/30',
        borderColor: 'border-blue-200 dark:border-blue-800',
        permissions: [
            { key: 'dashboard', label: 'Dashboard', description: 'Xem tổng quan, thống kê doanh thu, đơn hàng', icon: LayoutDashboard },
            { key: 'logs', label: 'Activity Logs', description: 'Xem log hoạt động của admin/staff', icon: FileText },
        ],
    },
    {
        id: 'products',
        title: '📦 Products & Catalog',
        icon: Package,
        color: 'text-green-600',
        bgColor: 'bg-green-50 dark:bg-green-950/30',
        borderColor: 'border-green-200 dark:border-green-800',
        permissions: [
            { key: 'products', label: 'Products', description: 'Quản lý sản phẩm game accounts', icon: Package },
            { key: 'inventory', label: 'Inventory', description: 'Quản lý kho hàng, tồn kho', icon: Package },
            { key: 'domain_types', label: 'Domain Types', description: 'Quản lý loại domain (Account, Service, Skin)', icon: Layers },
            { key: 'categories', label: 'Categories', description: 'Quản lý danh mục sản phẩm', icon: LayoutDashboard },
            { key: 'skins', label: 'CS2 Skins', description: 'Quản lý skin CS2, giá, pattern', icon: Palette },
            { key: 'import', label: 'Import Games', description: 'Import game từ Steam API, reroll accounts', icon: Download },
        ],
    },
    {
        id: 'orders',
        title: '🛒 Orders & Finance',
        icon: ShoppingBag,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50 dark:bg-orange-950/30',
        borderColor: 'border-orange-200 dark:border-orange-800',
        permissions: [
            { key: 'orders', label: 'Orders', description: 'Xem và xử lý đơn hàng game accounts', icon: ShoppingBag },
            { key: 'topup_orders', label: 'Service Orders', description: 'Xem và xử lý đơn topup/boosting/social', icon: ShoppingBag },
            { key: 'withdrawals', label: 'Withdrawals', description: 'Xử lý yêu cầu rút tiền từ ví', icon: ShoppingBag },
            { key: 'service_projects', label: 'Service Projects', description: 'Quản lý dự án WEBAPP (Fix Code, Web, App)', icon: ShoppingBag },
            { key: 'deposit_promotions', label: 'Promotions', description: 'Quản lý khuyến mãi nạp tiền', icon: Gift },
        ],
    },
    {
        id: 'users_content',
        title: '👥 Users & Content',
        icon: Users,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50 dark:bg-purple-950/30',
        borderColor: 'border-purple-200 dark:border-purple-800',
        permissions: [
            { key: 'users', label: 'User Management', description: 'Xem, ban/unban user, xem thông tin chi tiết', icon: Users },
            { key: 'blog', label: 'Blog / News', description: 'Tạo, sửa, xóa bài viết blog', icon: FileText },
            { key: 'comments', label: 'Reviews', description: 'Quản lý đánh giá sản phẩm', icon: MessageCircle },
        ],
    },
    {
        id: 'system',
        title: '⚙️ System',
        icon: Settings,
        color: 'text-gray-600',
        bgColor: 'bg-gray-50 dark:bg-gray-950/30',
        borderColor: 'border-gray-200 dark:border-gray-800',
        permissions: [
            { key: 'settings', label: 'Settings', description: 'Cài đặt hệ thống (SEO, thanh toán, email...)', icon: Settings },
        ],
    },
];

const CHAT_STATIC_PERMISSIONS: Permission[] = [
    { key: 'chat:general', label: 'General / Consultation', description: 'Chat tư vấn chung', icon: MessageCircle },
    { key: 'chat:order', label: 'Order Support', description: 'Hỗ trợ đơn hàng', icon: MessageCircle },
    { key: 'chat:service:game_topup', label: 'Game Top-up', description: 'Hỗ trợ nạp game', icon: MessageCircle },
    { key: 'chat:service:social_media', label: 'Social Media', description: 'Hỗ trợ dịch vụ MXH', icon: MessageCircle },
    { key: 'chat:service:boosting', label: 'Boosting', description: 'Hỗ trợ dịch vụ cày thuê', icon: MessageCircle },
];

function getAllPermissionKeys(domainTypes?: any[]): string[] {
    const keys: string[] = [];
    PERMISSION_GROUPS.forEach(g => g.permissions.forEach(p => {
        keys.push(`${p.key}:view`);
        keys.push(`${p.key}:edit`);
    }));
    CHAT_STATIC_PERMISSIONS.forEach(p => keys.push(p.key));
    if (domainTypes) {
        domainTypes.forEach(d => keys.push(`chat:domain:${d.code}`));
    }
    return keys;
}

function countActivePermissions(userPerms: string[], domainTypes?: any[]): number {
    let count = 0;
    PERMISSION_GROUPS.forEach(g => g.permissions.forEach(p => {
        if (userPerms.includes(`${p.key}:view`) || userPerms.includes(p.key)) count++;
        if (userPerms.includes(`${p.key}:edit`) || userPerms.includes(p.key)) count++;
    }));
    CHAT_STATIC_PERMISSIONS.forEach(p => {
        if (userPerms.includes(p.key)) count++;
    });
    if (domainTypes) {
        domainTypes.forEach(d => {
            if (userPerms.includes(`chat:domain:${d.code}`)) count++;
        });
    }
    return count;
}

function migratePermissions(perms: string[]): string[] {
    const result = new Set<string>();
    for (const p of perms) {
        if (p.endsWith(':view') || p.endsWith(':edit') || p.startsWith('chat:') || p.startsWith('chat/')) {
            result.add(p);
        } else {
            result.add(`${p}:view`);
            result.add(`${p}:edit`);
        }
    }
    return Array.from(result);
}

// =============================================
// MAIN COMPONENT
// =============================================

export default function AccessControlPage() {
    const { user: currentUser } = useAuthStore();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('ALL');
    const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(PERMISSION_GROUPS.map(g => g.id).concat(['chat'])));

    const { data: usersData, isLoading } = useQuery({
        queryKey: ['admin-users-ac', search, roleFilter],
        queryFn: async () => {
            const roleParam = roleFilter === 'ALL' ? 'ADMIN,STAFF' : roleFilter;
            const res = await apiClient.get<any>(`/users/admin/list?role=${roleParam}&search=${search}`);
            return res.data;
        },
    });

    const { data: domainTypes } = useQuery({
        queryKey: ['domain-types-ac'],
        queryFn: async () => {
            const res = await apiClient.get<any>('/domain-types');
            return res.data;
        },
    });

    const updatePermissions = useMutation({
        mutationFn: async ({ userId, permissions }: { userId: string; permissions: string[] }) => {
            await apiClient.patch(`/users/admin/${userId}/permissions`, { permissions });
        },
        onSuccess: () => {
            toast.success('Quyền truy cập đã được cập nhật');
            queryClient.invalidateQueries({ queryKey: ['admin-users-ac'] });
        },
        onError: () => {
            toast.error('Không thể cập nhật quyền truy cập');
        },
    });

    const handleToggle = useCallback((user: User, permKey: string) => {
        const current = new Set(user.permissions || []);
        if (current.has(permKey)) {
            current.delete(permKey);
        } else {
            current.add(permKey);
        }
        removeLegacyKey(current, permKey);
        updatePermissions.mutate({ userId: user.id, permissions: Array.from(current) });
    }, [updatePermissions]);

    const handleViewEditToggle = useCallback((user: User, baseKey: string, mode: 'view' | 'edit') => {
        const current = new Set(user.permissions || []);
        const viewKey = `${baseKey}:view`;
        const editKey = `${baseKey}:edit`;

        if (current.has(baseKey)) {
            current.delete(baseKey);
            current.add(viewKey);
            current.add(editKey);
        }

        if (mode === 'view') {
            if (current.has(viewKey)) {
                current.delete(viewKey);
                current.delete(editKey);
            } else {
                current.add(viewKey);
            }
        } else {
            if (current.has(editKey)) {
                current.delete(editKey);
            } else {
                current.add(editKey);
                current.add(viewKey);
            }
        }
        updatePermissions.mutate({ userId: user.id, permissions: Array.from(current) });
    }, [updatePermissions]);

    const handleGrantAll = useCallback((user: User) => {
        const allKeys = getAllPermissionKeys(domainTypes);
        updatePermissions.mutate({ userId: user.id, permissions: allKeys });
    }, [updatePermissions, domainTypes]);

    const handleRevokeAll = useCallback((user: User) => {
        updatePermissions.mutate({ userId: user.id, permissions: [] });
    }, [updatePermissions]);

    const handleGroupToggle = useCallback((user: User, group: PermissionGroup, grant: boolean) => {
        const current = new Set(user.permissions || []);
        group.permissions.forEach(p => {
            current.delete(p.key);
            if (grant) {
                current.add(`${p.key}:view`);
                current.add(`${p.key}:edit`);
            } else {
                current.delete(`${p.key}:view`);
                current.delete(`${p.key}:edit`);
            }
        });
        updatePermissions.mutate({ userId: user.id, permissions: Array.from(current) });
    }, [updatePermissions]);

    const toggleUserExpand = (userId: string) => {
        const newSet = new Set(expandedUsers);
        if (newSet.has(userId)) newSet.delete(userId);
        else newSet.add(userId);
        setExpandedUsers(newSet);
    };

    const toggleGroupExpand = (groupId: string) => {
        const newSet = new Set(expandedGroups);
        if (newSet.has(groupId)) newSet.delete(groupId);
        else newSet.add(groupId);
        setExpandedGroups(newSet);
    };

    if (currentUser?.role !== 'SUPER_ADMIN') {
        return (
            <div className="p-8">
                <div className="flex items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    <div>
                        <h4 className="font-medium tracking-tight">Access Denied</h4>
                        <div className="text-sm opacity-90">Only Super Admin can access this page.</div>
                    </div>
                </div>
            </div>
        );
    }

    const users: User[] = usersData?.data || [];
    const totalPermissionKeys = getAllPermissionKeys(domainTypes).length;

    const adminCount = users.filter(u => u.role === 'ADMIN').length;
    const staffCount = users.filter(u => u.role === 'STAFF').length;

    return (
        <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Shield className="h-6 w-6 text-primary" />
                        Access Control
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Quản lý quyền truy cập cho Admin và Staff
                    </p>
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
                <div className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-blue-500" />
                    <span><strong>View</strong> — Chỉ xem, không sửa</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Pencil className="h-3.5 w-3.5 text-orange-500" />
                    <span><strong>Edit</strong> — Xem + Thêm/Sửa/Xóa</span>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <ShieldCheck className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{adminCount}</p>
                        <p className="text-xs text-muted-foreground">Admin</p>
                    </div>
                </div>
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <UserCheck className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{staffCount}</p>
                        <p className="text-xs text-muted-foreground">Staff</p>
                    </div>
                </div>
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{totalPermissionKeys}</p>
                        <p className="text-xs text-muted-foreground">Permissions Available</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Tìm theo tên hoặc email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <div className="flex items-center gap-2">
                    {['ALL', 'ADMIN', 'STAFF'].map(role => (
                        <Button
                            key={role}
                            variant={roleFilter === role ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setRoleFilter(role)}
                        >
                            {role === 'ALL' ? 'Tất cả' : role}
                        </Button>
                    ))}
                </div>
            </div>

            {/* User Cards */}
            {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading...</div>
            ) : users.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    Không tìm thấy admin/staff nào.
                </div>
            ) : (
                <div className="space-y-4">
                    {users.map((adminUser: User) => {
                        const isExpanded = expandedUsers.has(adminUser.id);
                        const permCount = countActivePermissions(adminUser.permissions || [], domainTypes);
                        const percentage = totalPermissionKeys > 0 ? Math.round((permCount / totalPermissionKeys) * 100) : 0;

                        return (
                            <div key={adminUser.id} className="rounded-xl border bg-card overflow-hidden">
                                <button
                                    onClick={() => toggleUserExpand(adminUser.id)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center font-bold text-primary">
                                            {adminUser.fullName?.charAt(0)?.toUpperCase() || '?'}
                                        </div>
                                        <div className="text-left">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{adminUser.fullName}</span>
                                                <Badge variant={adminUser.role === 'ADMIN' ? 'default' : 'secondary'} className="text-xs">
                                                    {adminUser.role}
                                                </Badge>
                                            </div>
                                            <span className="text-xs text-muted-foreground">{adminUser.email}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <span className="text-sm font-medium">{permCount}/{totalPermissionKeys}</span>
                                                <span className="text-xs text-muted-foreground ml-1">permissions</span>
                                            </div>
                                            <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all ${percentage === 100 ? 'bg-green-500' : percentage > 50 ? 'bg-blue-500' : percentage > 0 ? 'bg-orange-500' : 'bg-gray-300'}`}
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                    </div>
                                </button>

                                {isExpanded && (
                                    <div className="border-t p-4 space-y-4">
                                        {/* Quick Actions */}
                                        <div className="flex items-center gap-2 pb-2 border-b">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="outline" size="sm" className="text-green-600 border-green-200 hover:bg-green-50">
                                                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                                        Grant All
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Cấp tất cả quyền?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Bạn sẽ cấp <strong>tất cả {totalPermissionKeys} quyền</strong> cho <strong>{adminUser.fullName}</strong>.
                                                            Người này sẽ có toàn quyền truy cập vào admin panel.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleGrantAll(adminUser)}>
                                                            Xác nhận
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>

                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10">
                                                        <XCircle className="h-3.5 w-3.5 mr-1" />
                                                        Revoke All
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Thu hồi tất cả quyền?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            <strong>{adminUser.fullName}</strong> sẽ mất toàn bộ quyền truy cập.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleRevokeAll(adminUser)} className="bg-destructive hover:bg-destructive/90">
                                                            Thu hồi tất cả
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>

                                        {/* Permission Groups */}
                                        <div className="space-y-3">
                                            {PERMISSION_GROUPS.map(group => {
                                                const isGroupExpanded = expandedGroups.has(group.id);
                                                const userPerms = adminUser.permissions || [];
                                                const groupViewCount = group.permissions.filter(p =>
                                                    userPerms.includes(`${p.key}:view`) || userPerms.includes(`${p.key}:edit`) || userPerms.includes(p.key)
                                                ).length;
                                                const groupEditCount = group.permissions.filter(p =>
                                                    userPerms.includes(`${p.key}:edit`) || userPerms.includes(p.key)
                                                ).length;
                                                const allGroupGranted = groupViewCount === group.permissions.length && groupEditCount === group.permissions.length;

                                                return (
                                                    <div key={group.id} className={`rounded-lg border ${group.borderColor} overflow-hidden`}>
                                                        <div
                                                            role="button"
                                                            tabIndex={0}
                                                            onClick={() => toggleGroupExpand(group.id)}
                                                            className={`w-full flex items-center justify-between p-3 ${group.bgColor} transition-colors hover:opacity-90 cursor-pointer select-none`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-sm">{group.title}</span>
                                                                <Badge variant="outline" className="text-xs gap-1">
                                                                    <Eye className="h-3 w-3" /> {groupViewCount}
                                                                    <span className="mx-0.5">|</span>
                                                                    <Pencil className="h-3 w-3" /> {groupEditCount}
                                                                    <span className="mx-0.5">/</span>
                                                                    {group.permissions.length}
                                                                </Badge>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-6 text-xs px-2"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleGroupToggle(adminUser, group, !allGroupGranted);
                                                                    }}
                                                                >
                                                                    {allGroupGranted ? 'Revoke Group' : 'Grant Group'}
                                                                </Button>
                                                                {isGroupExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                                            </div>
                                                        </div>

                                                        {isGroupExpanded && (
                                                            <div className="p-3 space-y-2">
                                                                {/* Column headers */}
                                                                <div className="flex items-center gap-3 px-3 pb-1 border-b text-xs text-muted-foreground">
                                                                    <div className="flex-1">Permission</div>
                                                                    <div className="w-16 text-center flex items-center justify-center gap-1"><Eye className="h-3 w-3" /> View</div>
                                                                    <div className="w-16 text-center flex items-center justify-center gap-1"><Pencil className="h-3 w-3" /> Edit</div>
                                                                </div>
                                                                {group.permissions.map(perm => {
                                                                    const hasLegacy = userPerms.includes(perm.key);
                                                                    const hasView = hasLegacy || userPerms.includes(`${perm.key}:view`) || userPerms.includes(`${perm.key}:edit`);
                                                                    const hasEdit = hasLegacy || userPerms.includes(`${perm.key}:edit`);
                                                                    return (
                                                                        <div
                                                                            key={perm.key}
                                                                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${hasView ? 'bg-primary/5 border-primary/20' : 'bg-card border-transparent'}`}
                                                                        >
                                                                            <div className="flex-1 min-w-0">
                                                                                <div className="text-sm font-medium">{perm.label}</div>
                                                                                <div className="text-xs text-muted-foreground mt-0.5">{perm.description}</div>
                                                                            </div>
                                                                            <div className="w-16 flex justify-center">
                                                                                <Checkbox
                                                                                    id={`${adminUser.id}-${perm.key}-view`}
                                                                                    checked={hasView}
                                                                                    onCheckedChange={() => handleViewEditToggle(adminUser, perm.key, 'view')}
                                                                                    className="border-blue-400 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                                                                                />
                                                                            </div>
                                                                            <div className="w-16 flex justify-center">
                                                                                <Checkbox
                                                                                    id={`${adminUser.id}-${perm.key}-edit`}
                                                                                    checked={hasEdit}
                                                                                    onCheckedChange={() => handleViewEditToggle(adminUser, perm.key, 'edit')}
                                                                                    className="border-orange-400 data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                            {/* Chat Support Group */}
                                            {(() => {
                                                const isGroupExpanded = expandedGroups.has('chat');
                                                const allChatPerms = [
                                                    ...CHAT_STATIC_PERMISSIONS,
                                                    ...(domainTypes || []).map((d: any) => ({
                                                        key: `chat:domain:${d.code}`,
                                                        label: d.nameEn || d.code,
                                                        description: `Hỗ trợ chat cho ${d.nameVi || d.nameEn}`,
                                                        icon: MessageCircle,
                                                    })),
                                                ];
                                                const userPerms = adminUser.permissions || [];
                                                const chatPermCount = allChatPerms.filter(p => userPerms.includes(p.key)).length;

                                                return (
                                                    <div className="rounded-lg border border-cyan-200 dark:border-cyan-800 overflow-hidden">
                                                        <div
                                                            role="button"
                                                            tabIndex={0}
                                                            onClick={() => toggleGroupExpand('chat')}
                                                            className="w-full flex items-center justify-between p-3 bg-cyan-50 dark:bg-cyan-950/30 transition-colors hover:opacity-90 cursor-pointer select-none"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium text-sm">💬 Chat Support</span>
                                                                <Badge variant="outline" className="text-xs">{chatPermCount}/{allChatPerms.length}</Badge>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {isGroupExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                                                            </div>
                                                        </div>
                                                        {isGroupExpanded && (
                                                            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                                                {allChatPerms.map(perm => {
                                                                    const hasPerm = userPerms.includes(perm.key);
                                                                    return (
                                                                        <label
                                                                            key={perm.key}
                                                                            htmlFor={`${adminUser.id}-${perm.key}`}
                                                                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${hasPerm ? 'bg-primary/5 border-primary/30' : 'bg-card hover:bg-muted/50 border-transparent'}`}
                                                                        >
                                                                            <Checkbox
                                                                                id={`${adminUser.id}-${perm.key}`}
                                                                                checked={hasPerm}
                                                                                onCheckedChange={() => handleToggle(adminUser, perm.key)}
                                                                                className="mt-0.5"
                                                                            />
                                                                            <div className="flex-1 min-w-0">
                                                                                <div className="text-sm font-medium">{perm.label}</div>
                                                                                <div className="text-xs text-muted-foreground mt-0.5">{perm.description}</div>
                                                                            </div>
                                                                        </label>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function removeLegacyKey(perms: Set<string>, key: string) {
    const base = key.replace(/:view$|:edit$/, '');
    if (base !== key && perms.has(base)) {
        perms.delete(base);
        perms.add(`${base}:view`);
        perms.add(`${base}:edit`);
    }
}
