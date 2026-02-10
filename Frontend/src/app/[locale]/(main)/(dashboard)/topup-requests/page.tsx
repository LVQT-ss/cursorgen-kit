'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocale } from 'next-intl';
import { Zap, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; labelVi: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: any }> = {
      PENDING: { label: 'Pending', labelVi: 'Chờ xử lý', variant: 'secondary', icon: Clock },
      PROCESSING: { label: 'Processing', labelVi: 'Đang xử lý', variant: 'default', icon: AlertCircle },
      COMPLETED: { label: 'Completed', labelVi: 'Hoàn thành', variant: 'outline', icon: CheckCircle },
      REJECTED: { label: 'Rejected', labelVi: 'Từ chối', variant: 'destructive', icon: XCircle },
      CANCELLED: { label: 'Cancelled', labelVi: 'Đã hủy', variant: 'destructive', icon: XCircle },
};

export default function TopupRequestsPage() {
      const locale = useLocale();

      const { data, isLoading } = useQuery({
            queryKey: ['my-topup-requests'],
            queryFn: async () => {
                  const res = await servicesApi.getMyTopupRequests();
                  const d = (res as any)?.data || res;
                  return Array.isArray(d) ? d : (d?.data || []);
            },
      });

      const requests = data || [];

      const formatPrice = (price: number) =>
            new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

      const formatDate = (date: string) =>
            new Date(date).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US', {
                  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            });

      if (isLoading) {
            return (
                  <div className="space-y-6">
                        <div>
                              <h3 className="text-lg font-medium">
                                    {locale === 'vi' ? 'Yêu cầu nạp tiền' : 'Topup Requests'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                    {locale === 'vi' ? 'Lịch sử các yêu cầu nạp tiền game' : 'Your game topup request history'}
                              </p>
                        </div>
                        <div className="space-y-4">
                              {[...Array(4)].map((_, i) => (
                                    <Skeleton key={i} className="h-24 w-full" />
                              ))}
                        </div>
                  </div>
            );
      }

      return (
            <div className="space-y-6">
                  <div>
                        <h3 className="text-lg font-medium">
                              {locale === 'vi' ? 'Yêu cầu nạp tiền' : 'Topup Requests'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                              {locale === 'vi'
                                    ? 'Lịch sử các yêu cầu nạp tiền game và dịch vụ'
                                    : 'Your game topup and service request history'}
                        </p>
                  </div>

                  {requests.length === 0 ? (
                        <Card className="p-8 text-center">
                              <Zap className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
                              <p className="text-muted-foreground">
                                    {locale === 'vi' ? 'Chưa có yêu cầu nào' : 'No requests yet'}
                              </p>
                        </Card>
                  ) : (
                        <div className="space-y-3">
                              {requests.map((req: any) => {
                                    const status = STATUS_MAP[req.status] || STATUS_MAP.PENDING;
                                    const StatusIcon = status.icon;
                                    const serviceName = locale === 'vi'
                                          ? (req.service?.nameVi || req.service?.name || 'Service')
                                          : (req.service?.nameEn || req.service?.name || 'Service');

                                    return (
                                          <Card key={req.id} className="p-4">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                      <div className="flex items-start gap-3 min-w-0">
                                                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                                                  <Zap className="h-5 w-5 text-primary" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                  <div className="font-medium truncate">{serviceName}</div>
                                                                  <div className="text-xs text-muted-foreground mt-0.5">
                                                                        {req.requestNumber || req.id?.slice(0, 8)}
                                                                        {' · '}
                                                                        {formatDate(req.createdAt)}
                                                                  </div>
                                                                  {req.targetUid && (
                                                                        <div className="text-xs text-muted-foreground mt-0.5">
                                                                              UID: {req.targetUid}
                                                                              {req.gameServer && ` · Server: ${req.gameServer}`}
                                                                        </div>
                                                                  )}
                                                                  {req.gameUsername && (
                                                                        <div className="text-xs text-muted-foreground mt-0.5">
                                                                              Account: {req.gameUsername}
                                                                        </div>
                                                                  )}
                                                                  {req.facebookLink && (
                                                                        <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[250px]">
                                                                              Link: {req.facebookLink}
                                                                        </div>
                                                                  )}
                                                                  {req.adminNote && (
                                                                        <div className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                                                                              {locale === 'vi' ? 'Ghi chú admin' : 'Admin note'}: {req.adminNote}
                                                                        </div>
                                                                  )}
                                                            </div>
                                                      </div>
                                                      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                                                            <span className="font-bold text-primary whitespace-nowrap">
                                                                  {formatPrice(req.price || req.topupAmount || 0)}
                                                            </span>
                                                            <Badge variant={status.variant} className="gap-1">
                                                                  <StatusIcon className="h-3 w-3" />
                                                                  {locale === 'vi' ? status.labelVi : status.label}
                                                            </Badge>
                                                      </div>
                                                </div>
                                          </Card>
                                    );
                              })}
                        </div>
                  )}
            </div>
      );
}
