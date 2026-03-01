'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    ArrowLeft, Send, Paperclip, Check, X, Clock, DollarSign,
    Loader2, User, Bot, AlertCircle, FileText, ExternalLink,
    Play, Eye, RotateCcw, CreditCard, Ban, Star
} from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';
import { useAuthStore } from '@/stores/auth.store';

const STATUS_STEPS = [
    { key: 'PENDING', label: 'Đã gửi', icon: FileText },
    { key: 'QUOTED', label: 'Báo giá', icon: DollarSign },
    { key: 'DEPOSIT_PAID', label: 'Đã cọc', icon: CreditCard },
    { key: 'IN_PROGRESS', label: 'Đang làm', icon: Play },
    { key: 'REVIEW', label: 'Xem xét', icon: Eye },
    { key: 'FINAL_PAYMENT', label: 'Thanh toán', icon: DollarSign },
    { key: 'COMPLETED', label: 'Hoàn thành', icon: Check },
];

const STATUS_ORDER = ['PENDING', 'QUOTED', 'DEPOSIT_PAID', 'IN_PROGRESS', 'MILESTONE_REVIEW', 'REVIEW', 'REVISION', 'FINAL_PAYMENT', 'COMPLETED'];

function getStepState(step: string, currentStatus: string) {
    const currentIdx = STATUS_ORDER.indexOf(currentStatus);
    const stepIdx = STATUS_ORDER.indexOf(step);
    if (currentStatus === 'CANCELLED') return 'cancelled';
    if (step === currentStatus || (step === 'REVIEW' && ['REVISION', 'MILESTONE_REVIEW'].includes(currentStatus))) return 'current';
    if (stepIdx < currentIdx) return 'done';
    return 'pending';
}

function formatPrice(price: number | string) {
    return Number(price).toLocaleString('vi-VN') + ' VND';
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const SERVICE_TYPE_LABELS: Record<string, string> = {
    CODE_FIX: 'Fix Code / AI',
    WEB_DEV: 'Web Development',
    MOBILE_APP: 'Mobile App',
};

const FIELD_LABELS: Record<string, string> = {
    purpose: 'Mục đích website',
    numberOfPages: 'Số lượng trang',
    domainHosting: 'Domain / Hosting',
    designReference: 'Website tham khảo',
    contentReady: 'Đã có nội dung sẵn',
    repositoryUrl: 'Link Repository',
    problemDescription: 'Mô tả vấn đề',
    expectedOutcome: 'Kết quả mong muốn',
    currentStack: 'Tech Stack hiện tại',
    platform: 'Nền tảng',
    appType: 'Loại ứng dụng',
    coreFeatures: 'Tính năng cốt lõi',
    deadline: 'Thời hạn',
    priority: 'Ưu tiên',
    additionalNotes: 'Ghi chú thêm',
};

const VALUE_LABELS: Record<string, Record<string, string>> = {
    purpose: {
        ecommerce: 'E-commerce / Bán hàng',
        portfolio: 'Portfolio / Giới thiệu',
        landing_page: 'Landing Page',
        blog: 'Blog / Tin tức',
        saas: 'SaaS / Web App',
        social: 'Mạng xã hội',
        other: 'Khác',
    },
    domainHosting: {
        have: 'Đã có sẵn',
        need_buy: 'Cần mua',
        need_help: 'Cần tư vấn',
    },
    priority: {
        normal: 'Bình thường',
        urgent: 'Gấp',
        flexible: 'Linh hoạt',
    },
    platform: {
        ios: 'iOS',
        android: 'Android',
        both: 'Cả hai (iOS & Android)',
        cross_platform: 'Cross-platform',
    },
    appType: {
        native: 'Native',
        hybrid: 'Hybrid',
        pwa: 'PWA',
    },
};

function getFieldLabel(key: string): string {
    return FIELD_LABELS[key] || key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim();
}

function getValueLabel(key: string, value: any): string {
    if (typeof value === 'boolean') return value ? 'Có' : 'Không';
    if (Array.isArray(value)) return value.join(', ');
    const strVal = String(value);
    if (VALUE_LABELS[key]?.[strVal]) return VALUE_LABELS[key][strVal];
    return strVal;
}

function getServiceLabel(serviceType: string) {
    return SERVICE_TYPE_LABELS[serviceType] || serviceType;
}

export default function ServiceProjectDetailPage() {
    const params = useParams();
    const router = useRouter();
    const locale = useLocale();
    const queryClient = useQueryClient();
    const { user: currentUser } = useAuthStore();
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const [messageText, setMessageText] = useState('');
    const [quoteDialogOpen, setQuoteDialogOpen] = useState(false);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [quotePrice, setQuotePrice] = useState('');
    const [quoteDays, setQuoteDays] = useState('');
    const [quoteNote, setQuoteNote] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [cancelRefund, setCancelRefund] = useState('');
    const [progressPercent, setProgressPercent] = useState(0);
    const [progressNote, setProgressNote] = useState('');
    const [deliveryUrl, setDeliveryUrl] = useState('');
    const [deliveryNote, setDeliveryNote] = useState('');

    const projectId = params.id as string;

    const { data: projectData, isLoading } = useQuery({
        queryKey: ['service-project-admin', projectId],
        queryFn: () => serviceProjectsApi.adminGetProject(projectId),
        enabled: !!projectId,
        refetchInterval: 10_000,
    });

    const project: any = (projectData as any)?.data || projectData || null;

    useEffect(() => {
        if (project) {
            setProgressPercent(project.progressPercent || 0);
            setProgressNote(project.progressNote || '');
            setDeliveryUrl(project.deliveryUrl || '');
            setDeliveryNote(project.deliveryNote || '');
        }
    }, [project]);

    // Scroll chat container to bottom (not the whole page)
    useEffect(() => {
        const el = chatContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [project?.messages?.length]);
    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: ['service-project-admin', projectId] });
        queryClient.invalidateQueries({ queryKey: ['service-projects-stats'] });
    };

    const sendMessageMutation = useMutation({
        mutationFn: (content: string) => serviceProjectsApi.adminSendMessage(projectId, { content }),
        onSuccess: () => { setMessageText(''); invalidate(); },
        onError: () => toast.error('Failed to send message'),
    });

    const sendQuoteMutation = useMutation({
        mutationFn: () => serviceProjectsApi.adminSendQuote(projectId, {
            quotedPrice: Number(quotePrice),
            estimatedDays: quoteDays ? Number(quoteDays) : undefined,
            adminNote: quoteNote || undefined,
        }),
        onSuccess: () => { toast.success('Quote sent!'); setQuoteDialogOpen(false); invalidate(); },
        onError: () => toast.error('Failed to send quote'),
    });

    const updateStatusMutation = useMutation({
        mutationFn: (data: { status: string; adminNote?: string }) => serviceProjectsApi.adminUpdateStatus(projectId, data),
        onSuccess: () => { toast.success('Status updated!'); invalidate(); },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Failed to update status'),
    });

    const updateProgressMutation = useMutation({
        mutationFn: () => serviceProjectsApi.adminUpdateProgress(projectId, { progressPercent, progressNote }),
        onSuccess: () => { toast.success('Progress saved!'); invalidate(); },
        onError: () => toast.error('Failed to update progress'),
    });

    const updateDeliveryMutation = useMutation({
        mutationFn: () => serviceProjectsApi.adminUploadDelivery(projectId, { deliveryUrl, deliveryNote }),
        onSuccess: () => { toast.success('Delivery info saved!'); invalidate(); },
        onError: () => toast.error('Failed to update delivery'),
    });

    const cancelMutation = useMutation({
        mutationFn: () => serviceProjectsApi.adminCancel(projectId, {
            cancelReason,
            refundAmount: cancelRefund ? Number(cancelRefund) : undefined,
        }),
        onSuccess: () => { toast.success('Project cancelled'); setCancelDialogOpen(false); invalidate(); },
        onError: () => toast.error('Failed to cancel project'),
    });

    if (isLoading || !project) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const requirements = project.requirements as Record<string, any> || {};
    const isCancelled = project.status === 'CANCELLED';
    const isCompleted = project.status === 'COMPLETED';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.push(`/${locale}/admin/service-projects`)}>
                    <ArrowLeft className="h-4 w-4 mr-1" /> Quay lại
                </Button>
                <div className="flex-1">
                    <h1 className="text-xl font-bold font-mono">{project.projectNumber}</h1>
                    <p className="text-sm text-muted-foreground">
                        {getServiceLabel(project.serviceType)} &middot; Created {formatDate(project.createdAt)}
                    </p>
                </div>
                {!isCancelled && !isCompleted && (
                    <Button variant="destructive" size="sm" onClick={() => setCancelDialogOpen(true)}>
                        <Ban className="h-4 w-4 mr-1" /> Cancel
                    </Button>
                )}
            </div>

            {/* Timeline Stepper */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                        {STATUS_STEPS.map((step, i) => {
                            const state = getStepState(step.key, project.status);
                            const StepIcon = step.icon;
                            return (
                                <div key={step.key} className="flex items-center flex-1">
                                    <div className="flex flex-col items-center">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${state === 'done' ? 'bg-green-500 border-green-500 text-white' :
                                            state === 'current' ? 'bg-blue-500 border-blue-500 text-white animate-pulse' :
                                                state === 'cancelled' ? 'bg-red-200 border-red-300 text-red-500' :
                                                    'bg-muted border-muted-foreground/20 text-muted-foreground'
                                            }`}>
                                            {state === 'done' ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                                        </div>
                                        <span className={`text-xs mt-1.5 text-center ${state === 'current' ? 'font-semibold text-blue-600' :
                                            state === 'done' ? 'text-green-600' : 'text-muted-foreground'
                                            }`}>
                                            {step.label}
                                        </span>
                                    </div>
                                    {i < STATUS_STEPS.length - 1 && (
                                        <div className={`flex-1 h-0.5 mx-2 mt-[-20px] ${state === 'done' ? 'bg-green-500' : 'bg-muted'
                                            }`} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    {isCancelled && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-700 font-medium">Project Cancelled</p>
                            {project.cancelReason && <p className="text-sm text-red-600 mt-1">{project.cancelReason}</p>}
                            {project.refundAmount && <p className="text-sm text-red-600">Refunded: {formatPrice(project.refundAmount)}</p>}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Main Content: 2 columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Chat */}
                <div className="lg:col-span-2 space-y-4">
                    <Card className="flex flex-col overflow-hidden" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
                        <div className="px-6 py-4 border-b flex-shrink-0">
                            <h3 className="text-base font-semibold">Chat dự án</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3" ref={chatContainerRef}>
                            {(project.messages || []).map((msg: any) => {
                                const isAdmin = msg.senderType === 'ADMIN';
                                const isSystem = msg.senderType === 'SYSTEM';

                                if (isSystem) {
                                    return (
                                        <div key={msg.id} className="flex justify-center">
                                            <div className="bg-muted/60 rounded-full px-4 py-1.5 text-xs text-muted-foreground max-w-[85%] text-center">
                                                {msg.content}
                                                <span className="ml-2 opacity-60">{formatDate(msg.createdAt)}</span>
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div key={msg.id} className={`flex gap-2 ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                                        {!isAdmin && (
                                            <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                                                <User className="h-3.5 w-3.5" />
                                            </div>
                                        )}
                                        <div className={`max-w-[75%] rounded-2xl px-3 py-2 shadow-sm ${isAdmin ? 'bg-blue-500 text-white rounded-br-md' : 'bg-muted rounded-bl-md'
                                            }`}>
                                            {!isAdmin && <p className="text-[10px] font-semibold mb-0.5 text-blue-600">Customer</p>}
                                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                            <p className={`text-[10px] mt-1 ${isAdmin ? 'text-blue-100' : 'text-muted-foreground'}`}>
                                                {formatDate(msg.createdAt)}
                                            </p>
                                        </div>
                                        {isAdmin && (
                                            <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 text-white">
                                                <Bot className="h-3.5 w-3.5" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}


                        </div>
                        <div className="border-t px-6 py-3 flex-shrink-0">
                            <form
                                className="flex gap-2"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    if (messageText.trim()) sendMessageMutation.mutate(messageText.trim());
                                }}
                            >
                                <Input
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Nhập tin nhắn..."
                                    disabled={isCancelled || isCompleted}
                                />
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={!messageText.trim() || sendMessageMutation.isPending || isCancelled || isCompleted}
                                >
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </Card>
                </div>

                {/* Right: Info Panel */}
                <div className="space-y-4">
                    {/* Customer Info */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Khách hàng</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium">
                                    {project.user?.fullName?.[0] || '?'}
                                </div>
                                <div>
                                    <p className="font-medium">{project.user?.fullName || 'N/A'}</p>
                                    <p className="text-sm text-muted-foreground">{project.user?.email}</p>
                                </div>
                            </div>
                            {project.user?.phone && (
                                <p className="text-sm text-muted-foreground">Phone: {project.user.phone}</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Requirements */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Yêu cầu</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm">
                                {Object.entries(requirements).map(([key, value]) => (
                                    <div key={key} className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">{getFieldLabel(key)}:</span>
                                        <span className="font-medium text-right max-w-[60%] break-words">
                                            {getValueLabel(key, value)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pricing & Payment */}
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Giá & Thanh toán</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Quoted Price</span>
                                <span className="font-semibold">{Number(project.quotedPrice) > 0 ? formatPrice(project.quotedPrice) : '-'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Deposit ({project.depositPercent}%)</span>
                                <div className="flex items-center gap-1.5">
                                    <span className="font-medium">{formatPrice(project.depositAmount)}</span>
                                    {project.depositPaidAt ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Clock className="h-4 w-4 text-orange-500" />
                                    )}
                                </div>
                            </div>
                            {project.milestoneAmount && Number(project.milestoneAmount) > 0 && (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Milestone (40%)</span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-medium">{formatPrice(project.milestoneAmount)}</span>
                                        {project.milestonePaidAt ? (
                                            <Check className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <Clock className="h-4 w-4 text-orange-500" />
                                        )}
                                    </div>
                                </div>
                            )}
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Final</span>
                                <div className="flex items-center gap-1.5">
                                    <span className="font-medium">{formatPrice(project.finalAmount)}</span>
                                    {project.finalPaidAt ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Clock className="h-4 w-4 text-orange-500" />
                                    )}
                                </div>
                            </div>
                            {project.tier && (
                                <Badge variant="outline" className="w-fit">{project.tierLabel || project.tier}</Badge>
                            )}
                        </CardContent>
                    </Card>

                    {/* Progress (editable) */}
                    {!isCancelled && !isCompleted && ['IN_PROGRESS', 'MILESTONE_REVIEW', 'REVIEW', 'REVISION', 'DEPOSIT_PAID'].includes(project.status) && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Tiến độ</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <Input
                                        type="number" min={0} max={100}
                                        value={progressPercent}
                                        onChange={(e) => setProgressPercent(Number(e.target.value))}
                                        className="w-20"
                                    />
                                    <Progress value={progressPercent} className="flex-1 h-2" />
                                    <span className="text-sm font-medium w-10">{progressPercent}%</span>
                                </div>
                                <Textarea
                                    value={progressNote}
                                    onChange={(e) => setProgressNote(e.target.value)}
                                    placeholder="Ghi chú tiến độ..."
                                    rows={2}
                                />
                                <Button
                                    size="sm" className="w-full"
                                    onClick={() => updateProgressMutation.mutate()}
                                    disabled={updateProgressMutation.isPending}
                                >
                                    {updateProgressMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lưu tiến độ'}
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {/* Delivery */}
                    {['IN_PROGRESS', 'REVIEW', 'REVISION', 'MILESTONE_REVIEW'].includes(project.status) && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Bàn giao</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <Label className="text-xs">Preview/Demo URL</Label>
                                    <Input
                                        value={deliveryUrl}
                                        onChange={(e) => setDeliveryUrl(e.target.value)}
                                        placeholder="https://..."
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs">Ghi chú bàn giao</Label>
                                    <Textarea
                                        value={deliveryNote}
                                        onChange={(e) => setDeliveryNote(e.target.value)}
                                        placeholder="Hướng dẫn, ghi chú..."
                                        rows={2}
                                    />
                                </div>
                                <Button
                                    size="sm" className="w-full"
                                    onClick={() => updateDeliveryMutation.mutate()}
                                    disabled={updateDeliveryMutation.isPending}
                                >
                                    {updateDeliveryMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lưu thông tin bàn giao'}
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {/* Completed: Show rating */}
                    {isCompleted && project.customerRating && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm">Đánh giá của khách</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-1 mb-2">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <Star key={i} className={`h-4 w-4 ${i <= project.customerRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                                    ))}
                                </div>
                                {project.customerReview && <p className="text-sm text-muted-foreground">{project.customerReview}</p>}
                            </CardContent>
                        </Card>
                    )}

                    {/* Admin Actions - contextual */}
                    {!isCancelled && !isCompleted && (
                        <Card className="border-blue-200 dark:border-blue-800">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm text-blue-600">Hành động</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {project.status === 'PENDING' && (
                                    <Button className="w-full" onClick={() => setQuoteDialogOpen(true)}>
                                        <DollarSign className="h-4 w-4 mr-2" /> Gửi báo giá
                                    </Button>
                                )}
                                {project.status === 'DEPOSIT_PAID' && (
                                    <Button className="w-full" onClick={() => updateStatusMutation.mutate({ status: 'IN_PROGRESS' })}>
                                        <Play className="h-4 w-4 mr-2" /> Bắt đầu làm
                                    </Button>
                                )}
                                {project.status === 'IN_PROGRESS' && (
                                    <>
                                        <Button className="w-full" onClick={() => updateStatusMutation.mutate({ status: 'REVIEW' })}>
                                            <Eye className="h-4 w-4 mr-2" /> Gửi xem xét
                                        </Button>
                                        {project.milestoneAmount && Number(project.milestoneAmount) > 0 && !project.milestonePaidAt && (
                                            <Button variant="outline" className="w-full" onClick={() => updateStatusMutation.mutate({ status: 'MILESTONE_REVIEW' })}>
                                                <Eye className="h-4 w-4 mr-2" /> Gửi Milestone
                                            </Button>
                                        )}
                                    </>
                                )}
                                {project.status === 'REVISION' && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Revisions used</span>
                                            <Badge variant={project.revisionCount >= project.maxFreeRevisions ? 'destructive' : 'outline'}>
                                                {project.revisionCount} / {project.maxFreeRevisions} free
                                            </Badge>
                                        </div>
                                        <Button className="w-full" onClick={() => updateStatusMutation.mutate({ status: 'REVIEW' })}>
                                            <RotateCcw className="h-4 w-4 mr-2" /> Gửi lại bàn giao
                                        </Button>
                                    </div>
                                )}
                                {project.status === 'FINAL_PAYMENT' && (
                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-center">
                                        <Clock className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                                        <p className="text-sm font-medium text-emerald-700">Đang chờ thanh toán cuối</p>
                                        <p className="text-xs text-muted-foreground mt-1">{formatPrice(project.finalAmount)}</p>
                                    </div>
                                )}
                                {['QUOTED', 'MILESTONE_REVIEW', 'REVIEW'].includes(project.status) && (
                                    <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-center">
                                        <Clock className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                                        <p className="text-sm font-medium text-amber-700">Đang chờ khách hàng</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Quote Dialog */}
            <Dialog open={quoteDialogOpen} onOpenChange={setQuoteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Gửi báo giá</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label>Giá báo (VND)</Label>
                            <Input
                                type="number" value={quotePrice}
                                onChange={(e) => setQuotePrice(e.target.value)}
                                placeholder="5000000"
                            />
                            {quotePrice && Number(quotePrice) > 0 && (
                                <p className="text-xs text-muted-foreground mt-1">
                                    {Number(quotePrice) < 5_000_000
                                        ? `Basic tier: 100% upfront (${formatPrice(quotePrice)})`
                                        : Number(quotePrice) <= 30_000_000
                                            ? `Standard tier: 30% deposit (${formatPrice(Math.round(Number(quotePrice) * 0.3))})`
                                            : `Premium tier: 20% deposit (${formatPrice(Math.round(Number(quotePrice) * 0.2))})`
                                    }
                                </p>
                            )}
                        </div>
                        <div>
                            <Label>Số ngày dự kiến</Label>
                            <Input type="number" value={quoteDays} onChange={(e) => setQuoteDays(e.target.value)} placeholder="7" />
                        </div>
                        <div>
                            <Label>Ghi chú cho khách</Label>
                            <Textarea value={quoteNote} onChange={(e) => setQuoteNote(e.target.value)} placeholder="Thông tin thêm..." rows={3} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setQuoteDialogOpen(false)}>Hủy</Button>
                        <Button onClick={() => sendQuoteMutation.mutate()} disabled={!quotePrice || sendQuoteMutation.isPending}>
                            {sendQuoteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Gửi báo giá'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Cancel Dialog */}
            <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hủy dự án</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label>Lý do hủy</Label>
                            <Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Lý do hủy dự án..." rows={3} />
                        </div>
                        {project.depositPaidAt && (
                            <div>
                                <Label>Số tiền hoàn (VND)</Label>
                                <Input type="number" value={cancelRefund} onChange={(e) => setCancelRefund(e.target.value)} placeholder="0" />
                                <p className="text-xs text-muted-foreground mt-1">Deposit paid: {formatPrice(project.depositAmount)}</p>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>Quay lại</Button>
                        <Button variant="destructive" onClick={() => cancelMutation.mutate()} disabled={!cancelReason || cancelMutation.isPending}>
                            {cancelMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Xác nhận hủy'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
