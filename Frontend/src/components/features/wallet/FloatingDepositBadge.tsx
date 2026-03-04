'use client';

import { useEffect, useState, useRef } from 'react';
import { usePendingDepositStore } from '@/stores/pending-deposit.store';
import { useAuthStore } from '@/stores/auth.store';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { walletApi } from '@/lib/api/wallet.api';
import { X, QrCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

const EXPIRY_MS = 30 * 60 * 1000; // 30 minutes (matches backend window)
const POLL_INTERVAL = 10_000; // 10 seconds

export function FloatingDepositBadge() {
      const { pending, clearPending, openDialog, closeDialog } = usePendingDepositStore();
      const refreshUser = useAuthStore((s) => s.refreshUser);
      const { formatPrice: formatCurrency } = useFormatPrice();
      const [timeLeft, setTimeLeft] = useState('');
      const [isVisible, setIsVisible] = useState(false);
      const queryClient = useQueryClient();
      const locale = useLocale();
      const hasPolledOnce = useRef(false);

      // =============================================
      // GLOBAL POLLING: check deposit status from ANY page
      // Calls confirmDeposits to verify against PayOS API
      // When confirmed → update balance, show toast, clear pending
      // =============================================
      useEffect(() => {
            if (!pending) {
                  hasPolledOnce.current = false;
                  return;
            }

            const checkDeposit = async () => {
                  try {
                        const result = await walletApi.confirmDeposits();
                        const anyConfirmed = (result as any)?.data?.results?.some((r: any) => r.confirmed);
                        if (anyConfirmed) {
                              // Deposit confirmed! Update everything
                              refreshUser(); // Update header balance
                              queryClient.invalidateQueries({ queryKey: ['wallet'] });
                              queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
                              queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                              queryClient.invalidateQueries({ queryKey: ['wallet-stats'] });
                              clearPending(); // Clear floating badge
                              closeDialog(); // Close QR dialog if open
                              toast.success(
                                    locale === 'vi'
                                          ? '🎉 Nạp tiền thành công! Số dư đã được cập nhật.'
                                          : '🎉 Deposit successful! Balance updated.'
                              );
                        }
                  } catch {
                        // Silently fail, will retry next poll
                  }
            };

            // Immediate check on first mount with pending deposit
            if (!hasPolledOnce.current) {
                  hasPolledOnce.current = true;
                  checkDeposit();
            }

            const interval = setInterval(checkDeposit, POLL_INTERVAL);
            return () => clearInterval(interval);
      }, [pending, refreshUser, queryClient, locale, clearPending, closeDialog]);

      // Countdown timer + expiry
      useEffect(() => {
            if (!pending) {
                  setIsVisible(false);
                  return;
            }

            const elapsed = Date.now() - pending.createdAt;
            if (elapsed >= EXPIRY_MS) {
                  clearPending();
                  return;
            }

            setIsVisible(true);

            const interval = setInterval(() => {
                  const remaining = EXPIRY_MS - (Date.now() - pending.createdAt);
                  if (remaining <= 0) {
                        clearPending();
                        return;
                  }
                  const mins = Math.floor(remaining / 60000);
                  const secs = Math.floor((remaining % 60000) / 1000);
                  setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
            }, 1000);

            return () => clearInterval(interval);
      }, [pending, clearPending]);

      if (!pending || !isVisible) return null;

      return (
            <div
                  className={cn(
                        'fixed bottom-6 right-6 z-50',
                        'animate-in slide-in-from-bottom-4 fade-in duration-300',
                  )}
            >
                  <div className="relative group">
                        {/* Close button */}
                        <button
                              onClick={(e) => {
                                    e.stopPropagation();
                                    clearPending();
                              }}
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-muted border shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-destructive hover:text-white"
                        >
                              <X className="h-3 w-3" />
                        </button>

                        {/* Main badge */}
                        <button
                              onClick={openDialog}
                              className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-105 transition-all cursor-pointer"
                        >
                              {/* Pulsing dot */}
                              <div className="relative">
                                    <div className="absolute inset-0 rounded-full bg-yellow-400 animate-ping opacity-75" />
                                    <div className="relative p-2 rounded-full bg-white/20 backdrop-blur-sm">
                                          <QrCode className="h-5 w-5" />
                                    </div>
                              </div>

                              <div className="text-left">
                                    <p className="text-xs font-medium opacity-80">Đang chờ thanh toán</p>
                                    <p className="text-sm font-bold">{formatCurrency(pending.amount)}</p>
                              </div>

                              {/* Timer */}
                              <div className="ml-1 px-2 py-1 rounded-lg bg-white/15 text-xs font-mono font-bold">
                                    {timeLeft}
                              </div>
                        </button>
                  </div>
            </div>
      );
}
