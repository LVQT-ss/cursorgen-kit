'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
      ArrowLeft, Send, Check, Clock, DollarSign, Loader2, User, Bot,
      FileText, Play, Eye, CreditCard, ExternalLink, RotateCcw, Star,
      Calendar, Layers, Globe, Code, Smartphone, Info
} from 'lucide-react';
import { serviceProjectsApi } from '@/lib/api/service-projects.api';
import { useAuthStore } from '@/stores/auth.store';

const STATUS_STEPS = [
      { key: 'PENDING', labelVi: 'Đã gửi', labelEn: 'Submitted', icon: FileText },
      { key: 'QUOTED', labelVi: 'Báo giá', labelEn: 'Quoted', icon: DollarSign },
      { key: 'DEPOSIT_PAID', labelVi: 'Đã cọc', labelEn: 'Deposit Paid', icon: CreditCard },
      { key: 'IN_PROGRESS', labelVi: 'Đang làm', labelEn: 'In Progress', icon: Play },
      { key: 'REVIEW', labelVi: 'Xem xét', labelEn: 'Review', icon: Eye },
      { key: 'FINAL_PAYMENT', labelVi: 'Thanh toán', labelEn: 'Payment', icon: DollarSign },
      { key: 'COMPLETED', labelVi: 'Hoàn thành', labelEn: 'Completed', icon: Check },
];

const STATUS_ORDER = ['PENDING', 'QUOTED', 'DEPOSIT_PAID', 'IN_PROGRESS', 'MILESTONE_REVIEW', 'REVIEW', 'REVISION', 'FINAL_PAYMENT', 'COMPLETED'];

const SERVICE_TYPE_MAP: Record<string, { labelVi: string; labelEn: string; icon: any; color: string }> = {
      CODE_FIX: { labelVi: 'Fix Code / AI', labelEn: 'Fix Code / AI', icon: Code, color: 'text-purple-600' },
      WEB_DEV: { labelVi: 'Làm Website', labelEn: 'Web Development', icon: Globe, color: 'text-blue-600' },
      MOBILE_APP: { labelVi: 'Làm App Mobile', labelEn: 'Mobile App', icon: Smartphone, color: 'text-green-600' },
};

const t = (locale: string, vi: string, en: string) => locale === 'vi' ? vi : en;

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

function formatShortDate(date: string) {
      return new Date(date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function ProjectWorkspacePage() {
      const params = useParams();
      const router = useRouter();
      const locale = useLocale();
      const queryClient = useQueryClient();
      const { user: currentUser } = useAuthStore();
      const chatContainerRef = useRef<HTMLDivElement>(null);

      const [messageText, setMessageText] = useState('');
      const [revisionDialogOpen, setRevisionDialogOpen] = useState(false);
      const [revisionNote, setRevisionNote] = useState('');
      const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
      const [rating, setRating] = useState(0);
      const [review, setReview] = useState('');
      const [confirmPayDeposit, setConfirmPayDeposit] = useState(false);
      const [confirmPayFinal, setConfirmPayFinal] = useState(false);

      const projectId = params.id as string;

      // Auto-polling every 10s for near-real-time updates
      const { data: projectData, isLoading } = useQuery({
            queryKey: ['my-service-project', projectId],
            queryFn: () => serviceProjectsApi.getProject(projectId),
            enabled: !!projectId,
            refetchInterval: 10_000,
      });

      const project: any = (projectData as any)?.data || projectData || null;

      // Scroll chat container to bottom (not the whole page)
      useEffect(() => {
            const el = chatContainerRef.current;
            if (el) el.scrollTop = el.scrollHeight;
      }, [project?.messages?.length]);

      const invalidate = () => {
            queryClient.invalidateQueries({ queryKey: ['my-service-project', projectId] });
            queryClient.invalidateQueries({ queryKey: ['my-service-projects'] });
      };

      const sendMessageMutation = useMutation({
            mutationFn: (content: string) => serviceProjectsApi.sendMessage(projectId, { content }),
            onSuccess: () => { setMessageText(''); invalidate(); },
            onError: () => toast.error(t(locale, 'Gửi tin nhắn thất bại', 'Failed to send message')),
      });

      const payDepositMutation = useMutation({
            mutationFn: () => serviceProjectsApi.payDeposit(projectId),
            onSuccess: () => { toast.success(t(locale, 'Thanh toán cọc thành công!', 'Deposit paid successfully!')); invalidate(); },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Thanh toán thất bại', 'Payment failed')),
      });

      const payFinalMutation = useMutation({
            mutationFn: () => serviceProjectsApi.payFinal(projectId),
            onSuccess: () => { toast.success(t(locale, 'Thanh toán hoàn tất! Dự án đã bàn giao.', 'Final payment completed! Project delivered.')); invalidate(); },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Thanh toán thất bại', 'Payment failed')),
      });

      const approveMutation = useMutation({
            mutationFn: () => serviceProjectsApi.approveDelivery(projectId),
            onSuccess: () => { toast.success(t(locale, 'Đã duyệt bàn giao!', 'Delivery approved!')); invalidate(); },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Thất bại', 'Failed')),
      });

      const revisionMutation = useMutation({
            mutationFn: () => serviceProjectsApi.requestRevision(projectId, { revisionNote }),
            onSuccess: () => { toast.success(t(locale, 'Đã yêu cầu chỉnh sửa', 'Revision requested')); setRevisionDialogOpen(false); setRevisionNote(''); invalidate(); },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Thất bại', 'Failed')),
      });

      const rateMutation = useMutation({
            mutationFn: () => serviceProjectsApi.rateProject(projectId, { rating, review: review || undefined }),
            onSuccess: () => { toast.success(t(locale, 'Đã gửi đánh giá! Cảm ơn bạn.', 'Review submitted! Thank you.')); setRatingDialogOpen(false); invalidate(); },
            onError: (err: any) => toast.error(err?.response?.data?.message || t(locale, 'Gửi đánh giá thất bại', 'Failed to submit review')),
      });

      if (isLoading || !project) {
            return (
                  <div className="flex items-center justify-center h-screen">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
            );
      }

      const isCancelled = project.status === 'CANCELLED';
      const isCompleted = project.status === 'COMPLETED';
      const svcInfo = SERVICE_TYPE_MAP[project.serviceType];
      const SvcIcon = svcInfo?.icon || Globe;

      const requirements = project.requirements && typeof project.requirements === 'object' ? project.requirements : {};

      return (
            <div className="min-h-screen bg-background">
                  {/* Top bar */}
                  <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b">
                        <div className="container flex items-center justify-between h-14 px-4">
                              <div className="flex items-center gap-3">
                                    <Button variant="ghost" size="sm" onClick={() => router.push(`/${locale}/service-projects`)}>
                                          <ArrowLeft className="h-4 w-4 mr-1" /> {t(locale, 'Quay lại', 'Back')}
                                    </Button>
                                    <Separator orientation="vertical" className="h-6" />
                                    <SvcIcon className={`h-5 w-5 ${svcInfo?.color || ''}`} />
                                    <div>
                                          <h1 className="text-sm font-bold font-mono">{project.projectNumber}</h1>
                                          <p className="text-xs text-muted-foreground">
                                                {locale === 'vi' ? svcInfo?.labelVi : svcInfo?.labelEn}
                                          </p>
                                    </div>
                              </div>
                              <div className="flex items-center gap-2">
                                    <Badge variant={isCancelled ? 'destructive' : isCompleted ? 'default' : 'secondary'}>
                                          {project.status.replace(/_/g, ' ')}
                                    </Badge>
                              </div>
                        </div>
                  </div>

                  {/* Timeline Stepper */}
                  <div className="container px-4 py-4">
                        <div className="flex items-center justify-between max-w-3xl mx-auto">
                              {STATUS_STEPS.map((step, i) => {
                                    const state = getStepState(step.key, project.status);
                                    const StepIcon = step.icon;
                                    return (
                                          <div key={step.key} className="flex items-center flex-1">
                                                <div className="flex flex-col items-center">
                                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${state === 'done' ? 'bg-green-500 border-green-500 text-white' :
                                                            state === 'current' ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/30' :
                                                                  'bg-muted border-muted-foreground/20 text-muted-foreground'
                                                            }`}>
                                                            {state === 'done' ? <Check className="h-3.5 w-3.5" /> : <StepIcon className="h-3.5 w-3.5" />}
                                                      </div>
                                                      <span className={`text-[10px] mt-1 text-center whitespace-nowrap ${state === 'current' ? 'font-semibold text-blue-600' :
                                                            state === 'done' ? 'text-green-600' : 'text-muted-foreground'
                                                            }`}>
                                                            {locale === 'vi' ? step.labelVi : step.labelEn}
                                                      </span>
                                                </div>
                                                {i < STATUS_STEPS.length - 1 && (
                                                      <div className={`flex-1 h-0.5 mx-1 mt-[-16px] transition-colors ${state === 'done' ? 'bg-green-500' : 'bg-muted'}`} />
                                                )}
                                          </div>
                                    );
                              })}
                        </div>
                        {isCancelled && (
                              <div className="mt-3 p-3 max-w-3xl mx-auto bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700">
                                    <p className="font-medium">{t(locale, 'Dự án đã bị huỷ', 'Project Cancelled')}</p>
                                    {project.cancelReason && <p className="mt-1">{project.cancelReason}</p>}
                              </div>
                        )}
                  </div>

                  {/* Action Banner */}
                  <div className="container px-4">
                        {project.status === 'QUOTED' && (
                              <Card className="border-blue-200 dark:border-blue-800 mb-4 max-w-5xl mx-auto">
                                    <CardContent className="p-4 flex items-center justify-between">
                                          <div>
                                                <p className="font-medium">{t(locale, 'Báo giá:', 'Quote Ready:')} {formatPrice(project.quotedPrice)}</p>
                                                <p className="text-sm text-muted-foreground">
                                                      {t(locale, 'Cọc:', 'Deposit:')} {formatPrice(project.depositAmount)} ({project.depositPercent}%)
                                                      {project.estimatedDays && ` · ${t(locale, 'Ước tính', 'Est.')} ${project.estimatedDays} ${t(locale, 'ngày', 'days')}`}
                                                </p>
                                          </div>
                                          <Button onClick={() => setConfirmPayDeposit(true)} disabled={payDepositMutation.isPending}>
                                                {payDepositMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
                                                {t(locale, 'Thanh toán cọc', 'Pay Deposit')}
                                          </Button>
                                    </CardContent>
                              </Card>
                        )}

                        {(project.status === 'REVIEW' || project.status === 'MILESTONE_REVIEW') && (
                              <Card className="border-amber-200 dark:border-amber-800 mb-4 max-w-5xl mx-auto">
                                    <CardContent className="p-4">
                                          <p className="font-medium mb-2">
                                                {project.status === 'MILESTONE_REVIEW'
                                                      ? t(locale, 'Milestone đã sẵn sàng để duyệt', 'Milestone Delivery Ready')
                                                      : t(locale, 'Bàn giao sẵn sàng để duyệt', 'Final Delivery Ready for Review')}
                                          </p>
                                          {project.deliveryUrl && (
                                                <a href={project.deliveryUrl} target="_blank" rel="noopener noreferrer"
                                                      className="text-sm text-blue-600 flex items-center gap-1 mb-3 hover:underline">
                                                      <ExternalLink className="h-3.5 w-3.5" /> Preview / Demo
                                                </a>
                                          )}
                                          {project.deliveryNote && <p className="text-sm text-muted-foreground mb-3">{project.deliveryNote}</p>}
                                          <div className="flex gap-2">
                                                <Button onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending}>
                                                      <Check className="h-4 w-4 mr-2" /> {t(locale, 'Duyệt', 'Approve')}
                                                </Button>
                                                {project.status === 'REVIEW' && (
                                                      <Button variant="outline" onClick={() => setRevisionDialogOpen(true)}>
                                                            <RotateCcw className="h-4 w-4 mr-2" /> {t(locale, 'Yêu cầu sửa', 'Request Revision')}
                                                            <Badge variant="outline" className="ml-2 text-xs">{project.revisionCount}/{project.maxFreeRevisions}</Badge>
                                                      </Button>
                                                )}
                                          </div>
                                    </CardContent>
                              </Card>
                        )}

                        {project.status === 'FINAL_PAYMENT' && (
                              <Card className="border-emerald-200 dark:border-emerald-800 mb-4 max-w-5xl mx-auto">
                                    <CardContent className="p-4 flex items-center justify-between">
                                          <div>
                                                <p className="font-medium">{t(locale, 'Thanh toán còn lại', 'Final Payment Required')}</p>
                                                <p className="text-sm text-muted-foreground">{t(locale, 'Số tiền:', 'Amount:')} {formatPrice(project.finalAmount)}</p>
                                          </div>
                                          <Button onClick={() => setConfirmPayFinal(true)} disabled={payFinalMutation.isPending}>
                                                {payFinalMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <DollarSign className="h-4 w-4 mr-2" />}
                                                {t(locale, 'Thanh toán & Hoàn thành', 'Pay & Complete')}
                                          </Button>
                                    </CardContent>
                              </Card>
                        )}

                        {isCompleted && !project.customerRating && (
                              <Card className="border-green-200 dark:border-green-800 mb-4 max-w-5xl mx-auto">
                                    <CardContent className="p-4 flex items-center justify-between">
                                          <div>
                                                <p className="font-medium text-green-700">✅ {t(locale, 'Dự án đã hoàn thành!', 'Project completed!')}</p>
                                                <p className="text-sm text-muted-foreground">{t(locale, 'Hãy đánh giá để giúp chúng tôi cải thiện', 'Please rate to help us improve')}</p>
                                          </div>
                                          <Button variant="outline" onClick={() => setRatingDialogOpen(true)}>
                                                <Star className="h-4 w-4 mr-2 text-yellow-500" /> {t(locale, 'Đánh giá ngay', 'Rate Now')}
                                          </Button>
                                    </CardContent>
                              </Card>
                        )}

                        {isCompleted && project.customerRating && (
                              <Card className="border-green-200 dark:border-green-800 mb-4 max-w-5xl mx-auto">
                                    <CardContent className="p-4">
                                          <p className="font-medium text-green-700 mb-2">✅ {t(locale, 'Dự án đã hoàn thành', 'Project completed')}</p>
                                          <div className="flex items-center gap-1 mb-1">
                                                {[1, 2, 3, 4, 5].map(i => (
                                                      <Star key={i} className={`h-4 w-4 ${i <= project.customerRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                                                ))}
                                                <span className="text-sm text-muted-foreground ml-2">{project.customerRating}/5</span>
                                          </div>
                                          {project.customerReview && <p className="text-sm text-muted-foreground">{project.customerReview}</p>}
                                    </CardContent>
                              </Card>
                        )}
                  </div>

                  {/* Main 2-Column Layout */}
                  <div className="container px-4 pb-8">
                        <div className="flex flex-col lg:flex-row gap-6 max-w-5xl mx-auto" style={{ height: 'calc(100vh - 200px)', minHeight: '600px' }}>

                              {/* Left: Chat */}
                              <div className="flex-1 flex flex-col min-w-0 border rounded-xl bg-card overflow-hidden">
                                    {/* Chat header */}
                                    <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between">
                                          <h3 className="text-sm font-semibold flex items-center gap-2">
                                                <Send className="h-4 w-4 text-muted-foreground" />
                                                {t(locale, 'Tin nhắn', 'Messages')}
                                          </h3>
                                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                                {t(locale, 'Tự động cập nhật', 'Auto-updating')}
                                          </span>
                                    </div>

                                    {/* Chat messages */}
                                    <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                                          {(project.messages || []).map((msg: any) => {
                                                const isMe = msg.senderType === 'CUSTOMER';
                                                const isSystem = msg.senderType === 'SYSTEM';

                                                if (isSystem) {
                                                      return (
                                                            <div key={msg.id} className="flex justify-center">
                                                                  <div className="bg-muted/60 rounded-full px-4 py-1.5 text-xs text-muted-foreground max-w-[80%] text-center">
                                                                        <span>{msg.content}</span>
                                                                        <span className="ml-2 opacity-60">{formatDate(msg.createdAt)}</span>
                                                                  </div>
                                                            </div>
                                                      );
                                                }

                                                return (
                                                      <div key={msg.id} className={`flex gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                            {!isMe && (
                                                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 text-white shadow-sm">
                                                                        <Bot className="h-4 w-4" />
                                                                  </div>
                                                            )}
                                                            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${isMe
                                                                  ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-md'
                                                                  : 'bg-muted rounded-bl-md'
                                                                  }`}>
                                                                  {!isMe && <p className="text-[10px] font-semibold mb-0.5 text-blue-600">Admin</p>}
                                                                  <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                                                                  <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-100' : 'text-muted-foreground'}`}>
                                                                        {formatDate(msg.createdAt)}
                                                                  </p>
                                                            </div>
                                                            {isMe && (
                                                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                                                                        <User className="h-4 w-4" />
                                                                  </div>
                                                            )}
                                                      </div>
                                                );
                                          })}

                                    </div>

                                    {/* Chat input - sticky at bottom */}
                                    <div className="border-t bg-background p-3">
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
                                                      placeholder={t(locale, 'Nhập tin nhắn...', 'Type a message...')}
                                                      disabled={isCancelled || isCompleted}
                                                      className="rounded-full bg-muted/50"
                                                />
                                                <Button type="submit" size="icon" className="rounded-full h-10 w-10"
                                                      disabled={!messageText.trim() || sendMessageMutation.isPending || isCancelled || isCompleted}>
                                                      {sendMessageMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                                </Button>
                                          </form>
                                    </div>
                              </div>

                              {/* Right: Project Info */}
                              <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 space-y-4 overflow-y-auto">
                                    {/* Price / Progress / Delivery */}
                                    <Card>
                                          <CardContent className="p-4 space-y-4">
                                                <div className="flex items-center justify-between">
                                                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                                                            <DollarSign className="h-4 w-4" /> {t(locale, 'Báo giá', 'Quoted Price')}
                                                      </span>
                                                      <span className="font-bold text-lg">
                                                            {Number(project.quotedPrice) > 0 ? formatPrice(project.quotedPrice) : 'TBD'}
                                                      </span>
                                                </div>
                                                <Separator />
                                                <div>
                                                      <div className="flex items-center justify-between mb-2">
                                                            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                                                                  <Layers className="h-4 w-4" /> {t(locale, 'Tiến độ', 'Progress')}
                                                            </span>
                                                            <span className="text-sm font-semibold">{project.progressPercent || 0}%</span>
                                                      </div>
                                                      <Progress value={project.progressPercent || 0} className="h-2" />
                                                </div>
                                                <Separator />
                                                <div className="flex items-center justify-between">
                                                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                                                            <Calendar className="h-4 w-4" /> {t(locale, 'Dự kiến bàn giao', 'Est. Delivery')}
                                                      </span>
                                                      <span className="text-sm font-semibold">
                                                            {project.estimatedDelivery ? formatShortDate(project.estimatedDelivery) : 'TBD'}
                                                      </span>
                                                </div>
                                                {project.depositPaidAt && (
                                                      <>
                                                            <Separator />
                                                            <div className="flex items-center justify-between">
                                                                  <span className="text-sm text-muted-foreground">{t(locale, 'Đã cọc', 'Deposit Paid')}</span>
                                                                  <span className="text-sm text-green-600 font-medium">{formatPrice(project.depositAmount)}</span>
                                                            </div>
                                                      </>
                                                )}
                                                {Number(project.finalAmount) > 0 && (
                                                      <>
                                                            <Separator />
                                                            <div className="flex items-center justify-between">
                                                                  <span className="text-sm text-muted-foreground">{t(locale, 'Còn lại', 'Remaining')}</span>
                                                                  <span className="text-sm font-medium">{formatPrice(project.finalAmount)}</span>
                                                            </div>
                                                      </>
                                                )}
                                          </CardContent>
                                    </Card>

                                    {/* Requirements Summary */}
                                    <Card>
                                          <CardContent className="p-4">
                                                <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
                                                      <Info className="h-4 w-4 text-muted-foreground" />
                                                      {t(locale, 'Yêu cầu', 'Requirements')}
                                                </h4>
                                                <div className="space-y-2 text-sm">
                                                      {Object.entries(requirements as Record<string, any>)
                                                            .filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false)
                                                            .map(([key, value]) => (
                                                                  <div key={key} className="flex justify-between gap-2">
                                                                        <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                                                        <span className="font-medium text-right max-w-[55%] break-words truncate">
                                                                              {Array.isArray(value) ? value.join(', ') : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                                                                        </span>
                                                                  </div>
                                                            ))}
                                                </div>
                                          </CardContent>
                                    </Card>

                                    {/* Delivery Files */}
                                    {project.deliveryUrl && (
                                          <Card>
                                                <CardContent className="p-4">
                                                      <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                                                            <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                                            {t(locale, 'Bàn giao', 'Delivery')}
                                                      </h4>
                                                      <a href={project.deliveryUrl} target="_blank" rel="noopener noreferrer"
                                                            className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                                            <ExternalLink className="h-3 w-3" /> {project.deliveryUrl}
                                                      </a>
                                                      {project.deliveryNote && <p className="text-xs text-muted-foreground mt-2">{project.deliveryNote}</p>}
                                                </CardContent>
                                          </Card>
                                    )}
                              </div>
                        </div>
                  </div>

                  {/* Dialogs */}
                  <Dialog open={revisionDialogOpen} onOpenChange={setRevisionDialogOpen}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>{t(locale, 'Yêu cầu chỉnh sửa', 'Request Revision')}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                    <p className="text-sm text-muted-foreground">
                                          {t(locale, `Đã dùng: ${project.revisionCount} / ${project.maxFreeRevisions} lần miễn phí.`,
                                                `Revisions used: ${project.revisionCount} / ${project.maxFreeRevisions} free.`)}
                                          {project.revisionCount >= project.maxFreeRevisions && ` ${t(locale, 'Các lần sửa thêm có thể tính phí.', 'Additional revisions may incur charges.')}`}
                                    </p>
                                    <Textarea
                                          value={revisionNote}
                                          onChange={(e) => setRevisionNote(e.target.value)}
                                          placeholder={t(locale, 'Mô tả những gì cần thay đổi...', 'Describe what needs to be changed...')}
                                          rows={4}
                                    />
                              </div>
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setRevisionDialogOpen(false)}>{t(locale, 'Hủy', 'Cancel')}</Button>
                                    <Button onClick={() => revisionMutation.mutate()} disabled={!revisionNote.trim() || revisionMutation.isPending}>
                                          {revisionMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t(locale, 'Gửi yêu cầu', 'Submit Request')}
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>

                  <Dialog open={confirmPayDeposit} onOpenChange={setConfirmPayDeposit}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>{t(locale, 'Xác nhận thanh toán cọc', 'Confirm Deposit Payment')}</DialogTitle>
                              </DialogHeader>
                              <p className="text-sm text-muted-foreground">
                                    {t(locale, 'Bạn có chắc muốn thanh toán', 'Are you sure you want to pay')} <span className="font-semibold text-foreground">{formatPrice(project.depositAmount)}</span> {t(locale, 'từ ví?', 'from your wallet?')}
                              </p>
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setConfirmPayDeposit(false)}>{t(locale, 'Hủy', 'Cancel')}</Button>
                                    <Button onClick={() => { payDepositMutation.mutate(); setConfirmPayDeposit(false); }} disabled={payDepositMutation.isPending}>
                                          {payDepositMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
                                          {t(locale, 'Xác nhận', 'Confirm')}
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>

                  <Dialog open={confirmPayFinal} onOpenChange={setConfirmPayFinal}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>{t(locale, 'Xác nhận thanh toán còn lại', 'Confirm Final Payment')}</DialogTitle>
                              </DialogHeader>
                              <p className="text-sm text-muted-foreground">
                                    {t(locale, 'Bạn có chắc muốn thanh toán', 'Are you sure you want to pay')} <span className="font-semibold text-foreground">{formatPrice(project.finalAmount)}</span> {t(locale, 'từ ví? Dự án sẽ được đánh dấu hoàn thành.', 'from your wallet? The project will be marked as completed.')}
                              </p>
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setConfirmPayFinal(false)}>{t(locale, 'Hủy', 'Cancel')}</Button>
                                    <Button onClick={() => { payFinalMutation.mutate(); setConfirmPayFinal(false); }} disabled={payFinalMutation.isPending}>
                                          {payFinalMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <DollarSign className="h-4 w-4 mr-2" />}
                                          {t(locale, 'Xác nhận', 'Confirm')}
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>

                  <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
                        <DialogContent>
                              <DialogHeader>
                                    <DialogTitle>{t(locale, 'Đánh giá dự án', 'Rate This Project')}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                    <div className="flex items-center justify-center gap-1">
                                          {[1, 2, 3, 4, 5].map(i => (
                                                <button key={i} onClick={() => setRating(i)} className="p-1 hover:scale-110 transition-transform">
                                                      <Star className={`h-8 w-8 ${i <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                                                </button>
                                          ))}
                                    </div>
                                    <Textarea
                                          value={review}
                                          onChange={(e) => setReview(e.target.value)}
                                          placeholder={t(locale, 'Chia sẻ trải nghiệm của bạn...', 'Share your experience...')}
                                          rows={3}
                                    />
                              </div>
                              <DialogFooter>
                                    <Button variant="outline" onClick={() => setRatingDialogOpen(false)}>{t(locale, 'Để sau', 'Later')}</Button>
                                    <Button disabled={rating === 0 || rateMutation.isPending} onClick={() => rateMutation.mutate()}>
                                          {rateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                          {t(locale, 'Gửi đánh giá', 'Submit Review')}
                                    </Button>
                              </DialogFooter>
                        </DialogContent>
                  </Dialog>
            </div>
      );
}
