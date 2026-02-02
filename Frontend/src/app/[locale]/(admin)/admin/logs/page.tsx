'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronLeft, ChevronRight, Eye, Activity, Filter } from 'lucide-react';
import { activityLogsApi, type ActivityLog, type ActivityLogsResponse, type AdminAction, type ResourceType } from '@/lib/api/activity-logs.api';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ExportButton } from '@/components/admin/ExportButton';
import { activityLogsColumns } from '@/lib/utils/export';

const actionColors: Record<AdminAction, string> = {
    CREATE: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    UPDATE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    READ: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
    EXPORT: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    BULK_UPDATE: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
};

const resourceLabels: Record<ResourceType, string> = {
    USER: 'Người dùng',
    PRODUCT: 'Sản phẩm',
    ORDER: 'Đơn hàng',
    PAYMENT: 'Thanh toán',
    CATEGORY: 'Danh mục',
    BLOG_POST: 'Blog',
    SETTING: 'Cài đặt',
    WITHDRAW_REQUEST: 'Rút tiền',
    REFUND_REPORT: 'Hoàn tiền',
    TOPUP_REQUEST: 'Nạp game',
    SKIN_TRADE_REQUEST: 'Mua skin',
};

// Helper to map logs for export
const mapLogsForExport = (logs: ActivityLog[]) => logs.map(log => ({
    timestamp: log.timestamp,
    adminEmail: log.admin?.email || 'Unknown',
    action: log.action,
    resourceType: log.resourceType,
    resourceId: log.resourceId,
    ipAddress: log.ipAddress,
}));

export default function AdminLogsPage() {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [actionFilter, setActionFilter] = useState<string>('ALL');
    const [resourceFilter, setResourceFilter] = useState<string>('ALL');
    const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);

    const fetchLogs = async (page = 1) => {
        try {
            setIsLoading(true);
            const res = await activityLogsApi.getLogs({
                page,
                limit: 20,
                action: actionFilter !== 'ALL' ? actionFilter as AdminAction : undefined,
                resourceType: resourceFilter !== 'ALL' ? resourceFilter as ResourceType : undefined,
            });
            const data = (res as any).data || res;
            if (data.data) {
                setLogs(data.data);
                setMeta(data.meta);
            }
        } catch (error) {
            console.error('Failed to fetch logs', error);
            toast.error('Không thể tải nhật ký hoạt động');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [actionFilter, resourceFilter]);

    const renderChanges = (log: ActivityLog) => {
        if (!log.oldValues && !log.newValues) return null;

        const changes: { field: string; old: any; new: any }[] = [];
        const allKeys = new Set([
            ...Object.keys(log.oldValues || {}),
            ...Object.keys(log.newValues || {})
        ]);

        allKeys.forEach(key => {
            if (['createdAt', 'updatedAt', 'passwordHash'].includes(key)) return;
            const oldVal = log.oldValues?.[key];
            const newVal = log.newValues?.[key];
            if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
                changes.push({ field: key, old: oldVal, new: newVal });
            }
        });

        if (changes.length === 0) return null;

        return (
            <div className="space-y-2">
                <h4 className="font-medium text-sm">Thay đổi chi tiết:</h4>
                <div className="space-y-1">
                    {changes.map((change, i) => (
                        <div key={i} className="text-xs bg-muted p-2 rounded">
                            <span className="font-medium">{change.field}:</span>
                            <div className="flex gap-2 mt-1">
                                <span className="text-red-500 line-through">{JSON.stringify(change.old)}</span>
                                <span>→</span>
                                <span className="text-green-500">{JSON.stringify(change.new)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Nhật ký hoạt động</h2>
                    <p className="text-muted-foreground">Theo dõi mọi hành động của Admin trong hệ thống</p>
                </div>
                <ExportButton
                    data={mapLogsForExport(logs)}
                    columns={activityLogsColumns}
                    filename={`activity-logs-${new Date().toISOString().split('T')[0]}`}
                    title="Báo cáo nhật ký hoạt động"
                    subtitle={`Tổng cộng: ${meta.total} bản ghi`}
                    disabled={logs.length === 0}
                />
            </div>

            {/* Filters */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Filter className="h-4 w-4" />
                        Bộ lọc
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-4">
                        <Select value={actionFilter} onValueChange={setActionFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Loại hành động" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">Tất cả hành động</SelectItem>
                                <SelectItem value="CREATE">Tạo mới</SelectItem>
                                <SelectItem value="UPDATE">Cập nhật</SelectItem>
                                <SelectItem value="DELETE">Xóa</SelectItem>
                                <SelectItem value="READ">Xem</SelectItem>
                                <SelectItem value="EXPORT">Xuất</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={resourceFilter} onValueChange={setResourceFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Loại tài nguyên" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">Tất cả</SelectItem>
                                {Object.entries(resourceLabels).map(([key, label]) => (
                                    <SelectItem key={key} value={key}>{label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Logs Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Thời gian</TableHead>
                                <TableHead>Admin</TableHead>
                                <TableHead>Hành động</TableHead>
                                <TableHead>Tài nguyên</TableHead>
                                <TableHead>IP</TableHead>
                                <TableHead className="text-right">Chi tiết</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <div className="flex justify-center">
                                            <div className="animate-spin h-6 w-6 border-2 border-primary border-r-transparent rounded-full" />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : logs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        Không có nhật ký hoạt động
                                    </TableCell>
                                </TableRow>
                            ) : (
                                logs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="text-sm">
                                            {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true, locale: vi })}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                                    {log.admin.fullName?.[0] || log.admin.email[0].toUpperCase()}
                                                </div>
                                                <span className="text-sm">{log.admin.fullName || log.admin.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={actionColors[log.action]}>
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{resourceLabels[log.resourceType]}</span>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {log.ipAddress}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button variant="ghost" size="sm" onClick={() => setSelectedLog(log)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-lg">
                                                    <DialogHeader>
                                                        <DialogTitle>Chi tiết hoạt động</DialogTitle>
                                                    </DialogHeader>
                                                    {selectedLog && (
                                                        <ScrollArea className="max-h-[60vh]">
                                                            <div className="space-y-4">
                                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                                    <div>
                                                                        <span className="text-muted-foreground">Admin:</span>
                                                                        <p className="font-medium">{selectedLog.admin.fullName || selectedLog.admin.email}</p>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Hành động:</span>
                                                                        <p><Badge className={actionColors[selectedLog.action]}>{selectedLog.action}</Badge></p>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Tài nguyên:</span>
                                                                        <p className="font-medium">{resourceLabels[selectedLog.resourceType]}</p>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">ID:</span>
                                                                        <p className="font-mono text-xs">{selectedLog.resourceId}</p>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">IP:</span>
                                                                        <p>{selectedLog.ipAddress}</p>
                                                                    </div>
                                                                    <div>
                                                                        <span className="text-muted-foreground">Thời gian:</span>
                                                                        <p>{new Date(selectedLog.timestamp).toLocaleString('vi-VN')}</p>
                                                                    </div>
                                                                </div>
                                                                {renderChanges(selectedLog)}
                                                            </div>
                                                        </ScrollArea>
                                                    )}
                                                </DialogContent>
                                            </Dialog>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Pagination */}
            {meta.totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Trang {meta.page} / {meta.totalPages} ({meta.total} bản ghi)
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchLogs(meta.page - 1)}
                            disabled={meta.page <= 1}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchLogs(meta.page + 1)}
                            disabled={meta.page >= meta.totalPages}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
