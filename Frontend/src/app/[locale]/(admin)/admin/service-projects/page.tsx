'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import {
    Clock, Briefcase, DollarSign, CheckCircle2, Search,
    ArrowRight, AlertCircle, Loader2, LayoutGrid, List
} from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: 'Pending Review', color: 'text-orange-700', bg: 'bg-orange-100 dark:bg-orange-900/30' },
    QUOTED: { label: 'Quoted', color: 'text-blue-700', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    DEPOSIT_PAID: { label: 'Deposit Paid', color: 'text-cyan-700', bg: 'bg-cyan-100 dark:bg-cyan-900/30' },
    IN_PROGRESS: { label: 'In Progress', color: 'text-indigo-700', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
    MILESTONE_REVIEW: { label: 'Milestone Review', color: 'text-violet-700', bg: 'bg-violet-100 dark:bg-violet-900/30' },
    REVIEW: { label: 'Under Review', color: 'text-amber-700', bg: 'bg-amber-100 dark:bg-amber-900/30' },
    REVISION: { label: 'Revision', color: 'text-rose-700', bg: 'bg-rose-100 dark:bg-rose-900/30' },
    FINAL_PAYMENT: { label: 'Awaiting Payment', color: 'text-emerald-700', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    COMPLETED: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-100 dark:bg-green-900/30' },
    CANCELLED: { label: 'Cancelled', color: 'text-gray-700', bg: 'bg-gray-100 dark:bg-gray-900/30' },
};

const SERVICE_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
    CODE_FIX: { label: 'Fix Code', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30' },
    WEB_DEV: { label: 'Web Dev', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30' },
    MOBILE_APP: { label: 'Mobile App', color: 'bg-green-100 text-green-700 dark:bg-green-900/30' },
};

function StatusBadge({ status }: { status: string }) {
    const config = STATUS_CONFIG[status] || { label: status, color: 'text-gray-700', bg: 'bg-gray-100' };
    return <Badge variant="outline" className={`${config.bg} ${config.color} border-0 font-medium`}>{config.label}</Badge>;
}

function ServiceTypeBadge({ serviceType }: { serviceType: string }) {
    const config = SERVICE_TYPE_CONFIG[serviceType] || { label: serviceType, color: 'bg-gray-100 text-gray-700' };
    return <Badge variant="outline" className={`${config.color} border-0 text-xs`}>{config.label}</Badge>;
}

function formatPrice(price: number | string) {
    return Number(price).toLocaleString('vi-VN') + ' VND';
}

function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

export default function ServiceProjectsAdminPage() {
    const router = useRouter();
    const locale = useLocale();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
    const [page, setPage] = useState(1);

    const { data: statsData } = useQuery({
        queryKey: ['service-projects-stats'],
        queryFn: () => serviceProjectsApi.adminGetStats(),
    });

    const { data: projectsData, isLoading } = useQuery({
        queryKey: ['service-projects-admin', page, search, statusFilter, serviceTypeFilter],
        queryFn: () => serviceProjectsApi.adminGetAll({
            page,
            limit: 20,
            search: search || undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            serviceType: serviceTypeFilter !== 'all' ? serviceTypeFilter : undefined,
        }),
    });

    const stats = (statsData as any)?.data || statsData || {};
    const projects = (projectsData as any)?.data?.data || (projectsData as any)?.data || [];
    const meta = (projectsData as any)?.data?.meta || (projectsData as any)?.meta || {};

    const KANBAN_COLUMNS = ['PENDING', 'QUOTED', 'DEPOSIT_PAID', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Dự án Dịch vụ</h1>
                    <p className="text-muted-foreground">Quản lý đơn dịch vụ WEBAPP (Fix Code, Web Dev, Mobile App)</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-orange-200 dark:border-orange-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Pending Review</CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{stats.pendingCount || 0}</div>
                        <p className="text-xs text-muted-foreground mt-1">Need your action</p>
                    </CardContent>
                </Card>

                <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
                        <Briefcase className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.inProgressCount || 0}</div>
                        <p className="text-xs text-muted-foreground mt-1">Active projects</p>
                    </CardContent>
                </Card>

                <Card className="border-emerald-200 dark:border-emerald-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Awaiting Payment</CardTitle>
                        <DollarSign className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">{stats.awaitingPaymentCount || 0}</div>
                        <p className="text-xs text-muted-foreground mt-1">Pending collection</p>
                    </CardContent>
                </Card>

                <Card className="border-purple-200 dark:border-purple-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Revenue This Month</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">{formatPrice(stats.revenueThisMonth || 0)}</div>
                        <p className="text-xs text-muted-foreground mt-1">{stats.completedThisMonth || 0} completed</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-3 items-center">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by project #, customer name, email..."
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                className="pl-9"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                                    <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={serviceTypeFilter} onValueChange={(v) => { setServiceTypeFilter(v); setPage(1); }}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="CODE_FIX">Fix Code</SelectItem>
                                <SelectItem value="WEB_DEV">Web Dev</SelectItem>
                                <SelectItem value="MOBILE_APP">Mobile App</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex gap-1 border rounded-md p-1">
                            <Button
                                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('table')}
                            >
                                <List className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'kanban' ? 'secondary' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('kanban')}
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Content */}
            {isLoading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : viewMode === 'table' ? (
                /* Table View */
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[140px]">Project #</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Service</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[120px]">Progress</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="w-[80px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                                        No projects found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                projects.map((project: any) => (
                                    <TableRow
                                        key={project.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => router.push(`/${locale}/admin/service-projects/${project.id}`)}
                                    >
                                        <TableCell className="font-mono text-sm font-medium">
                                            {project.projectNumber}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                                    {project.user?.fullName?.[0] || project.user?.email?.[0] || '?'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium">{project.user?.fullName || 'N/A'}</p>
                                                    <p className="text-xs text-muted-foreground">{project.user?.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <ServiceTypeBadge serviceType={project.serviceType || ''} />
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            {Number(project.quotedPrice) > 0 ? formatPrice(project.quotedPrice) : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={project.status} />
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Progress value={project.progressPercent || 0} className="h-2 flex-1" />
                                                <span className="text-xs text-muted-foreground w-8">{project.progressPercent || 0}%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {timeAgo(project.createdAt)}
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="sm">
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    {meta.totalPages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t">
                            <p className="text-sm text-muted-foreground">
                                Page {meta.page} of {meta.totalPages} ({meta.total} total)
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline" size="sm"
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline" size="sm"
                                    disabled={page >= meta.totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            ) : (
                /* Kanban View */
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                    {KANBAN_COLUMNS.map(col => {
                        const colProjects = projects.filter((p: any) => p.status === col);
                        const config = STATUS_CONFIG[col];
                        return (
                            <div key={col} className="space-y-2">
                                <div className={`p-2 rounded-lg ${config.bg} text-center`}>
                                    <p className={`text-xs font-semibold ${config.color}`}>{config.label}</p>
                                    <p className="text-lg font-bold">{colProjects.length}</p>
                                </div>
                                <div className="space-y-2">
                                    {colProjects.map((project: any) => (
                                        <Card
                                            key={project.id}
                                            className="cursor-pointer hover:shadow-md transition-shadow"
                                            onClick={() => router.push(`/${locale}/admin/service-projects/${project.id}`)}
                                        >
                                            <CardContent className="p-3 space-y-2">
                                                <p className="font-mono text-xs font-medium">{project.projectNumber}</p>
                                                <p className="text-sm truncate">{project.user?.fullName || project.user?.email}</p>
                                                <ServiceTypeBadge serviceType={project.serviceType || ''} />
                                                {Number(project.quotedPrice) > 0 && (
                                                    <p className="text-sm font-semibold">{formatPrice(project.quotedPrice)}</p>
                                                )}
                                                <Progress value={project.progressPercent || 0} className="h-1.5" />
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
