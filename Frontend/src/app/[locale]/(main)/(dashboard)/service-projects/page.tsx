'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Briefcase, ArrowRight, Loader2, Clock, Check, DollarSign, Play, Plus } from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: 'Pending Review', color: 'text-orange-700', bg: 'bg-orange-100 dark:bg-orange-900/30' },
    QUOTED: { label: 'Quote Ready', color: 'text-blue-700', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    DEPOSIT_PAID: { label: 'Deposit Paid', color: 'text-cyan-700', bg: 'bg-cyan-100 dark:bg-cyan-900/30' },
    IN_PROGRESS: { label: 'In Progress', color: 'text-indigo-700', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
    MILESTONE_REVIEW: { label: 'Milestone Review', color: 'text-violet-700', bg: 'bg-violet-100 dark:bg-violet-900/30' },
    REVIEW: { label: 'Ready for Review', color: 'text-amber-700', bg: 'bg-amber-100 dark:bg-amber-900/30' },
    REVISION: { label: 'Revision In Progress', color: 'text-rose-700', bg: 'bg-rose-100 dark:bg-rose-900/30' },
    FINAL_PAYMENT: { label: 'Pay Remaining', color: 'text-emerald-700', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
    COMPLETED: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-100 dark:bg-green-900/30' },
    CANCELLED: { label: 'Cancelled', color: 'text-gray-700', bg: 'bg-gray-100 dark:bg-gray-900/30' },
};

function formatPrice(price: number | string) {
    return Number(price).toLocaleString('vi-VN') + ' VND';
}

const SERVICE_TYPE_LABELS: Record<string, string> = {
    CODE_FIX: 'Fix Code / AI',
    WEB_DEV: 'Làm Website',
    MOBILE_APP: 'Làm App Mobile',
};

function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
}

function getActionNeeded(status: string): { text: string; urgent: boolean } | null {
    switch (status) {
        case 'QUOTED': return { text: 'Review quote and pay deposit', urgent: true };
        case 'REVIEW': return { text: 'Review delivery and approve', urgent: true };
        case 'MILESTONE_REVIEW': return { text: 'Review milestone delivery', urgent: true };
        case 'FINAL_PAYMENT': return { text: 'Complete final payment', urgent: true };
        default: return null;
    }
}

export default function MyServiceProjectsPage() {
    const router = useRouter();
    const locale = useLocale();

    const { data, isLoading } = useQuery({
        queryKey: ['my-service-projects'],
        queryFn: () => serviceProjectsApi.getMyProjects(),
    });

    const projects: any[] = (data as any)?.data || data || [];

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Briefcase className="h-6 w-6" /> Đơn dịch vụ WEBAPP
                    </h1>
                    <p className="text-muted-foreground">Theo dõi các đơn đặt làm web, app, sửa code</p>
                </div>
                <Button onClick={() => router.push(`/${locale}/service-projects/new`)}>
                    <Plus className="h-4 w-4 mr-2" /> Đặt dịch vụ mới
                </Button>
            </div>

            {projects.length === 0 ? (
                <Card>
                    <CardContent className="py-16 text-center">
                        <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">Chưa có đơn dịch vụ nào</h3>
                        <p className="text-muted-foreground mb-4">Đặt dịch vụ đầu tiên để bắt đầu</p>
                        <Button onClick={() => router.push(`/${locale}/service-projects/new`)}>
                            <Plus className="h-4 w-4 mr-2" /> Đặt dịch vụ mới
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {projects.map((project: any) => {
                        const statusCfg = STATUS_CONFIG[project.status] || { label: project.status, color: '', bg: '' };
                        const action = getActionNeeded(project.status);

                        return (
                            <Card
                                key={project.id}
                                className="cursor-pointer hover:shadow-md transition-shadow"
                                onClick={() => router.push(`/${locale}/service-projects/${project.id}`)}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-mono text-sm font-medium">{project.projectNumber}</span>
                                                <Badge variant="outline" className={`${statusCfg.bg} ${statusCfg.color} border-0 text-xs`}>
                                                    {statusCfg.label}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {SERVICE_TYPE_LABELS[project.serviceType] || project.serviceType} &middot; {timeAgo(project.createdAt)}
                                            </p>
                                            {Number(project.quotedPrice) > 0 && (
                                                <p className="text-sm font-medium mt-1">{formatPrice(project.quotedPrice)}</p>
                                            )}
                                            {action && (
                                                <div className={`mt-2 text-xs font-medium ${action.urgent ? 'text-orange-600' : 'text-muted-foreground'}`}>
                                                    {action.urgent && '⚠ '}{action.text}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-24">
                                                <Progress value={project.progressPercent || 0} className="h-2" />
                                                <p className="text-xs text-muted-foreground text-center mt-1">{project.progressPercent || 0}%</p>
                                            </div>
                                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
