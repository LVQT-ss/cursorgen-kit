'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import {
      Dialog,
      DialogContent,
      DialogDescription,
      DialogHeader,
      DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
      Wallet,
      CreditCard,
      QrCode,
      ArrowRight,
      ShieldCheck,
      Gift,
      Sparkles,
      Loader2,
      ExternalLink,
      XCircle,
} from 'lucide-react';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { walletApi } from '@/lib/api/wallet.api';
import { depositPromotionsApi, type DepositPromotion } from '@/lib/api/admin/deposit-promotions.api';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import { usePendingDepositStore } from '@/stores/pending-deposit.store';

const DEPOSIT_AMOUNTS_VND = [50000, 100000, 200000, 500000, 1000000];
const DEPOSIT_AMOUNTS_USD = [5, 10, 20, 50, 100];

interface DepositDialogProps {
      open: boolean;
      onOpenChange: (open: boolean) => void;
      onDepositSuccess?: () => void;
}

type DepositStep = 'select' | 'qr' | 'success';

export function DepositDialog({ open, onOpenChange, onDepositSuccess }: DepositDialogProps) {
      const t = useTranslations('Wallet');
      const locale = useLocale();
      const queryClient = useQueryClient();
      const [amount, setAmount] = useState<number>(100000);
      const [method, setMethod] = useState<'PAYOS' | 'PAYPAL'>('PAYOS');
      const [loading, setLoading] = useState(false);
      const [cancelLoading, setCancelLoading] = useState(false);
      const [promotion, setPromotion] = useState<DepositPromotion | null>(null);
      const { formatAsVnd, formatAsUsd, depositRate } = useFormatPrice();

      // Currency formatting based on selected method
      const fmt = (amountVnd: number) => method === 'PAYPAL' ? formatAsUsd(amountVnd) : formatAsVnd(amountVnd);

      // QR Code state
      const [step, setStep] = useState<DepositStep>('select');
      const [qrCode, setQrCode] = useState<string>('');
      const [checkoutUrl, setCheckoutUrl] = useState<string>('');
      const [paymentId, setPaymentId] = useState<string>('');

      const { pending, setPending, clearPending, closeDialog } = usePendingDepositStore();

      useEffect(() => {
            if (open) {
                  loadActivePromotion();
                  // Restore pending deposit if exists
                  if (pending) {
                        setQrCode(pending.qrCode);
                        setCheckoutUrl(pending.checkoutUrl);
                        setPaymentId(pending.paymentId);
                        setAmount(pending.amount);
                        setStep('qr');
                  } else {
                        setStep('select');
                        setQrCode('');
                        setCheckoutUrl('');
                  }
            }
      }, [open]);

      // Auto-close dialog when pending deposit is cleared (confirmed or expired)
      useEffect(() => {
            if (step === 'qr' && !pending && open) {
                  // Deposit was confirmed externally (by polling) → close dialog
                  setStep('select');
                  setQrCode('');
                  setCheckoutUrl('');
                  setPaymentId('');
                  onOpenChange(false);
            }
      }, [pending, step, open, onOpenChange]);

      const loadActivePromotion = async () => {
            try {
                  const promo = await depositPromotionsApi.getActive();
                  setPromotion(promo);
            } catch (error) {
                  // Silently fail - promotion is optional
            }
      };

      // Calculate bonus based on promotion
      const bonusInfo = useMemo(() => {
            if (!promotion) return { bonus: 0, total: amount };

            if (promotion.minAmount && amount < promotion.minAmount) {
                  return { bonus: 0, total: amount, meetsMinimum: false };
            }

            let bonus = Math.floor((amount * promotion.discountPercent) / 100);

            if (promotion.maxBonus && bonus > promotion.maxBonus) {
                  bonus = promotion.maxBonus;
            }

            return { bonus, total: amount + bonus, meetsMinimum: true };
      }, [amount, promotion]);

      const handleDeposit = async () => {
            // If pending deposit exists, show it instead of creating new
            if (pending) {
                  setQrCode(pending.qrCode);
                  setCheckoutUrl(pending.checkoutUrl);
                  setAmount(pending.amount);
                  setStep('qr');
                  toast.info('Bạn đã có giao dịch đang chờ thanh toán');
                  return;
            }

            if (method === 'PAYOS' && amount < 10000) {
                  toast.error('Minimum deposit is 10,000 VND');
                  return;
            }
            if (method === 'PAYPAL' && amount < 10000) {
                  // Check minimum $1 USD
                  const usdCheck = amount / depositRate;
                  if (usdCheck < 1) {
                        toast.error('Minimum PayPal deposit is $1.00 USD');
                        return;
                  }
            }

            try {
                  setLoading(true);

                  const depositData: any = {
                        amount,
                        paymentMethod: method,
                  };

                  // For PayPal, add return/cancel URLs
                  if (method === 'PAYPAL') {
                        const baseUrl = window.location.origin;
                        depositData.returnUrl = `${baseUrl}/wallet?deposit=success`;
                        depositData.cancelUrl = `${baseUrl}/wallet?deposit=cancelled`;
                  }

                  const response = await walletApi.createDeposit(depositData);
                  const data = response.data;

                  if (method === 'PAYPAL' && data.checkoutUrl) {
                        // PayPal: redirect to PayPal checkout
                        window.open(data.checkoutUrl, '_blank');
                        toast.info(locale === 'vi'
                              ? 'Trang PayPal đã mở trong tab mới. Hoàn tất thanh toán để nạp tiền.'
                              : 'PayPal checkout opened in a new tab. Complete payment to deposit.');
                        // Save pending state
                        setPending({
                              amount,
                              qrCode: '',
                              checkoutUrl: data.checkoutUrl,
                              paymentId: data.paymentId || '',
                              createdAt: Date.now(),
                        });
                        queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                        onOpenChange(false);
                  } else if (data.qrCode) {
                        // PayOS: Show QR code inline
                        setQrCode(data.qrCode);
                        setCheckoutUrl(data.checkoutUrl || '');
                        setPaymentId(data.paymentId || '');
                        setStep('qr');
                        setPending({
                              amount,
                              qrCode: data.qrCode,
                              checkoutUrl: data.checkoutUrl || '',
                              paymentId: data.paymentId || '',
                              createdAt: Date.now(),
                        });
                        queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                  } else if (data.checkoutUrl) {
                        window.open(data.checkoutUrl, '_blank');
                        toast.info('Trang thanh toán đã mở trong tab mới');
                        queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                  } else {
                        toast.error('Không thể tạo link thanh toán');
                  }
            } catch (error) {
                  console.error(error);
                  toast.error('Nạp tiền thất bại. Vui lòng thử lại.');
            } finally {
                  setLoading(false);
            }
      };

      const handleOpenCheckoutUrl = () => {
            if (checkoutUrl) {
                  window.open(checkoutUrl, '_blank');
            }
      };

      // Cancel the pending deposit
      const handleCancelDeposit = async () => {
            if (!paymentId) return;
            try {
                  setCancelLoading(true);
                  await walletApi.cancelDeposit(paymentId);
                  setStep('select');
                  setQrCode('');
                  setCheckoutUrl('');
                  setPaymentId('');
                  clearPending();
                  // Refresh pending list
                  queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                  toast.success(locale === 'vi' ? 'Đã hủy đơn nạp tiền' : 'Deposit cancelled');
            } catch (error) {
                  toast.error(locale === 'vi' ? 'Không thể hủy đơn nạp' : 'Failed to cancel');
            } finally {
                  setCancelLoading(false);
            }
      };

      const handleClose = () => {
            // Just close the dialog, keep pending state for floating badge
            closeDialog();
            onOpenChange(false);
      };

      return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                  <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                              <DialogTitle className="flex items-center gap-2 text-xl">
                                    <div className="p-2 rounded-lg bg-primary/10">
                                          <Wallet className="h-5 w-5 text-primary" />
                                    </div>
                                    {step === 'qr' ? 'Quét QR để thanh toán' : 'Nạp tiền vào ví'}
                              </DialogTitle>
                              <DialogDescription>
                                    {step === 'qr'
                                          ? 'Mở app ngân hàng và quét mã QR bên dưới'
                                          : 'Chọn số tiền và phương thức thanh toán'}
                              </DialogDescription>
                        </DialogHeader>

                        {/* Step 1: Select Amount & Method */}
                        {step === 'select' && (
                              <div className="space-y-5 mt-2">
                                    {/* Promotion Banner */}
                                    {promotion && (
                                          <div className="p-3 rounded-lg bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 border border-amber-500/30">
                                                <div className="flex items-center gap-3">
                                                      <div className="p-2 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shrink-0">
                                                            <Gift className="h-4 w-4" />
                                                      </div>
                                                      <div className="flex-1 min-w-0">
                                                            <p className="font-semibold text-sm flex items-center gap-1">
                                                                  <Sparkles className="h-3 w-3 text-amber-500" />
                                                                  {locale === 'vi' ? promotion.nameVi : promotion.nameEn}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground truncate">
                                                                  Bonus <span className="font-bold text-amber-600">{promotion.discountPercent}%</span>
                                                                  {promotion.maxBonus && <span> (max {formatAsVnd(promotion.maxBonus)})</span>}
                                                            </p>
                                                      </div>
                                                </div>
                                          </div>
                                    )}

                                    {/* Amount Selection */}
                                    <div className="space-y-3">
                                          <Label className="text-sm font-medium">Chọn số tiền</Label>
                                          <div className="grid grid-cols-3 gap-2">
                                                {(method === 'PAYPAL' ? DEPOSIT_AMOUNTS_USD : DEPOSIT_AMOUNTS_VND).map((val) => {
                                                      const vndAmount = method === 'PAYPAL' ? val * depositRate : val;
                                                      const isSelected = amount === vndAmount;
                                                      return (
                                                            <Button
                                                                  key={val}
                                                                  variant={isSelected ? 'default' : 'outline'}
                                                                  onClick={() => setAmount(vndAmount)}
                                                                  className="h-11 text-sm relative"
                                                                  size="sm"
                                                            >
                                                                  {method === 'PAYPAL'
                                                                        ? `$${val}`
                                                                        : formatAsVnd(val)
                                                                  }
                                                            </Button>
                                                      );
                                                })}
                                          </div>
                                          <div className="space-y-1.5">
                                                <Label className="text-xs text-muted-foreground">
                                                      {method === 'PAYPAL'
                                                            ? (locale === 'vi' ? 'Hoặc nhập số USD khác' : 'Or enter custom USD amount')
                                                            : (locale === 'vi' ? 'Hoặc nhập số tiền khác' : 'Or enter custom amount')
                                                      }
                                                </Label>
                                                <div className="relative">
                                                      {method === 'PAYPAL' ? (
                                                            <Input
                                                                  type="number"
                                                                  min={1}
                                                                  step={0.5}
                                                                  value={Math.round((amount / depositRate) * 100) / 100}
                                                                  onChange={(e) => {
                                                                        const usd = Number(e.target.value);
                                                                        setAmount(Math.round(usd * depositRate));
                                                                  }}
                                                                  className="pl-8 h-10"
                                                            />
                                                      ) : (
                                                            <Input
                                                                  type="number"
                                                                  min={10000}
                                                                  value={amount}
                                                                  onChange={(e) => setAmount(Number(e.target.value))}
                                                                  className="pl-8 h-10"
                                                            />
                                                      )}
                                                      <span className="absolute left-3 top-2.5 text-sm text-muted-foreground">
                                                            {method === 'PAYPAL' ? '$' : '₫'}
                                                      </span>
                                                </div>
                                          </div>
                                    </div>

                                    {/* Payment Method */}
                                    <div className="space-y-3">
                                          <Label className="text-sm font-medium">Phương thức</Label>
                                          <RadioGroup value={method} onValueChange={(v) => setMethod(v as any)} className="grid gap-2">
                                                <Label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-accent transition-colors ${method === 'PAYOS' ? 'border-primary bg-accent/50 ring-1 ring-primary/20' : ''}`}>
                                                      <RadioGroupItem value="PAYOS" />
                                                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                                                            <QrCode className="h-4 w-4" />
                                                      </div>
                                                      <div>
                                                            <div className="font-medium text-sm">PayOS (VietQR)</div>
                                                            <div className="text-xs text-muted-foreground">Quét QR - Chuyển khoản ngay</div>
                                                      </div>
                                                </Label>

                                                <Label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-accent transition-colors ${method === 'PAYPAL' ? 'border-primary bg-accent/50 ring-1 ring-primary/20' : ''}`}>
                                                      <RadioGroupItem value="PAYPAL" />
                                                      <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 shrink-0">
                                                            <CreditCard className="h-4 w-4" />
                                                      </div>
                                                      <div>
                                                            <div className="font-medium text-sm">PayPal</div>
                                                            <div className="text-xs text-muted-foreground">Visa, Mastercard, PayPal Balance</div>
                                                      </div>
                                                </Label>
                                          </RadioGroup>
                                    </div>

                                    {/* Summary */}
                                    <div className="rounded-lg bg-muted/50 p-4 space-y-2">
                                          <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                      {method === 'PAYPAL' ? 'Deposit amount' : 'Số tiền nạp'}
                                                </span>
                                                <div className="text-right">
                                                      <span className="font-medium">{fmt(amount)}</span>
                                                      {method === 'PAYPAL' && (
                                                            <p className="text-[10px] text-muted-foreground">≈ {formatAsVnd(amount)} credited</p>
                                                      )}
                                                </div>
                                          </div>
                                          <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">
                                                      {method === 'PAYPAL' ? 'Fee' : 'Phí'}
                                                </span>
                                                <span className="text-green-600 font-medium">
                                                      {method === 'PAYPAL' ? 'Free' : 'Miễn phí'}
                                                </span>
                                          </div>

                                          {promotion && bonusInfo.bonus > 0 && (
                                                <div className="flex justify-between text-sm bg-amber-500/10 -mx-4 px-4 py-1.5 rounded">
                                                      <span className="text-amber-700 font-medium flex items-center gap-1">
                                                            <Gift className="h-3 w-3" />
                                                            Bonus ({promotion.discountPercent}%)
                                                      </span>
                                                      <span className="text-amber-700 font-bold">+{formatAsVnd(bonusInfo.bonus)}</span>
                                                </div>
                                          )}

                                          {promotion && bonusInfo.meetsMinimum === false && (
                                                <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                                                      Nạp tối thiểu {fmt(promotion.minAmount!)} để nhận bonus {promotion.discountPercent}%
                                                </div>
                                          )}

                                          <div className="border-t pt-2 flex justify-between items-center">
                                                <span className="font-bold text-sm">
                                                      {method === 'PAYPAL' ? 'Total credited' : 'Tổng nhận'}
                                                </span>
                                                <div className="text-right">
                                                      <span className="font-bold text-lg text-primary">{formatAsVnd(bonusInfo.total)}</span>
                                                      {bonusInfo.bonus > 0 && (
                                                            <p className="text-[10px] text-green-600">gồm {formatAsVnd(bonusInfo.bonus)} bonus</p>
                                                      )}
                                                </div>
                                          </div>
                                    </div>

                                    {/* Confirm Button */}
                                    <Button
                                          className="w-full h-11 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
                                          onClick={handleDeposit}
                                          disabled={loading || (method === 'PAYOS' && amount < 10000) || (method === 'PAYPAL' && amount / depositRate < 1)}
                                    >
                                          {loading ? (
                                                <>
                                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                      Đang xử lý...
                                                </>
                                          ) : (
                                                <>
                                                      {method === 'PAYPAL'
                                                            ? `Pay ${formatAsUsd(amount)} via PayPal`
                                                            : `Xác nhận nạp ${formatAsVnd(amount)}`
                                                      }
                                                      <ArrowRight className="ml-2 h-4 w-4" />
                                                </>
                                          )}
                                    </Button>

                                    {/* Security note */}
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                          <ShieldCheck className="w-3.5 h-3.5 text-green-600 shrink-0" />
                                          <span>
                                                {method === 'PAYPAL'
                                                      ? 'Secure payment via PayPal. Balance updated after confirmation.'
                                                      : 'Thanh toán bảo mật qua PayOS. Số dư cập nhật tức thì.'
                                                }
                                          </span>
                                    </div>
                              </div>
                        )}

                        {/* Step 2: QR Code Display */}
                        {step === 'qr' && (
                              <div className="space-y-4 mt-2">
                                    {/* QR Code */}
                                    <div className="flex flex-col items-center">
                                          <div className="bg-white p-4 rounded-xl shadow-md border">
                                                {qrCode ? (
                                                      <QRCodeSVG
                                                            value={qrCode}
                                                            size={240}
                                                            level="M"
                                                            includeMargin={true}
                                                            className="rounded-lg"
                                                      />
                                                ) : (
                                                      <div className="w-[240px] h-[240px] flex items-center justify-center">
                                                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                                      </div>
                                                )}
                                          </div>
                                    </div>

                                    {/* Transfer Details */}
                                    <div className="rounded-lg bg-muted/50 p-4 space-y-2.5">
                                          <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Nội dung CK</span>
                                                <span className="text-sm font-semibold text-primary">VibeSSR Nap tien</span>
                                          </div>
                                          <div className="flex justify-between items-center border-t pt-2">
                                                <span className="text-sm text-muted-foreground">Số tiền</span>
                                                <span className="text-xl font-bold text-primary">{formatAsVnd(amount)}</span>
                                          </div>
                                    </div>

                                    {/* Instructions */}
                                    <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                                          <QrCode className="h-5 w-5 text-blue-600 shrink-0" />
                                          <p className="text-xs text-blue-700">
                                                Mở app ngân hàng → Quét mã QR → Xác nhận thanh toán
                                          </p>
                                    </div>

                                    {/* Fallback link */}
                                    {checkoutUrl && (
                                          <Button
                                                variant="outline"
                                                className="w-full"
                                                onClick={handleOpenCheckoutUrl}
                                          >
                                                <ExternalLink className="mr-2 h-4 w-4" />
                                                Mở trang thanh toán PayOS
                                          </Button>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="grid grid-cols-2 gap-3">
                                          <Button
                                                variant="outline"
                                                onClick={handleClose}
                                          >
                                                Đóng
                                          </Button>
                                          <Button
                                                variant="destructive"
                                                onClick={handleCancelDeposit}
                                                disabled={cancelLoading}
                                          >
                                                {cancelLoading ? (
                                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : (
                                                      <XCircle className="mr-2 h-4 w-4" />
                                                )}
                                                Hủy thanh toán
                                          </Button>
                                    </div>

                                    <p className="text-xs text-center text-muted-foreground">
                                          ✅ Số dư cập nhật tự động sau khi ngân hàng xác nhận (1-2 phút)
                                    </p>
                              </div>
                        )}
                  </DialogContent>
            </Dialog>
      );
}
