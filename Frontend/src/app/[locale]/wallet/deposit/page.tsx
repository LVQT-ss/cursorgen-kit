'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Wallet, CreditCard, QrCode, ArrowRight, ShieldCheck, Gift, Sparkles } from 'lucide-react';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { walletApi } from '@/lib/api/wallet.api';
import { depositPromotionsApi, type DepositPromotion } from '@/lib/api/admin/deposit-promotions.api';
import { toast } from 'sonner';

const DEPOSIT_AMOUNTS = [50000, 100000, 200000, 500000, 1000000];

export default function DepositPage() {
    const t = useTranslations('Wallet');
    const locale = useLocale();
    const [amount, setAmount] = useState<number>(100000);
    const [method, setMethod] = useState<'PAYOS' | 'PAYPAL'>('PAYOS');
    const [loading, setLoading] = useState(false);
    const [promotion, setPromotion] = useState<DepositPromotion | null>(null);
    const { formatPrice: formatCurrency } = useFormatPrice();

    useEffect(() => {
        loadActivePromotion();
    }, []);

    const loadActivePromotion = async () => {
        try {
            const promo = await depositPromotionsApi.getActive();
            setPromotion(promo);
        } catch (error) {
            console.error('Failed to load promotion:', error);
        }
    };

    // Calculate bonus based on promotion
    const bonusInfo = useMemo(() => {
        if (!promotion) return { bonus: 0, total: amount };

        // Check minimum amount
        if (promotion.minAmount && amount < promotion.minAmount) {
            return { bonus: 0, total: amount, meetsMinimum: false };
        }

        // Calculate bonus
        let bonus = Math.floor((amount * promotion.discountPercent) / 100);

        // Apply max bonus cap
        if (promotion.maxBonus && bonus > promotion.maxBonus) {
            bonus = promotion.maxBonus;
        }

        return {
            bonus,
            total: amount + bonus,
            meetsMinimum: true,
        };
    }, [amount, promotion]);

    const handleDeposit = async () => {
        if (amount < 10000) {
            toast.error('Minimum deposit is 10,000 VND');
            return;
        }

        try {
            setLoading(true);
            const response = await walletApi.createDeposit({
                amount,
                paymentMethod: method,
            });

            if (response.data.checkoutUrl) {
                window.location.href = response.data.checkoutUrl;
            } else {
                toast.error('Failed to create payment link');
            }
        } catch (error) {
            console.error(error);
            toast.error('Deposit failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container max-w-4xl py-10">
            {/* Promotion Banner */}
            {promotion && (
                <Card className="mb-6 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 border-amber-500/30">
                    <CardContent className="py-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                                <Gift className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-amber-500" />
                                    {locale === 'vi' ? promotion.nameVi : promotion.nameEn}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {locale === 'vi' ? promotion.descriptionVi : promotion.descriptionEn}
                                    {!promotion.descriptionVi && !promotion.descriptionEn && (
                                        <>
                                            Deposit and get <span className="font-bold text-amber-600">{promotion.discountPercent}% bonus</span>
                                            {promotion.minAmount && <span> (min {formatCurrency(promotion.minAmount)})</span>}
                                            {promotion.maxBonus && <span> - up to {formatCurrency(promotion.maxBonus)}</span>}
                                        </>
                                    )}
                                </p>
                            </div>
                            {promotion.endDate && (
                                <div className="text-right text-sm">
                                    <p className="text-muted-foreground">Ends</p>
                                    <p className="font-medium">{new Date(promotion.endDate).toLocaleDateString()}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-8 md:grid-cols-3">
                {/* Left Column: Input */}
                <div className="md:col-span-2 space-y-6">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight">Add Funds</h1>
                        <p className="text-muted-foreground">Top up your wallet balance instantly.</p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Select Amount</CardTitle>
                            <CardDescription>Choose an amount or enter a custom value</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {DEPOSIT_AMOUNTS.map((val) => (
                                    <Button
                                        key={val}
                                        variant={amount === val ? 'default' : 'outline'}
                                        onClick={() => setAmount(val)}
                                        className="h-16 text-lg relative"
                                    >
                                        {formatCurrency(val)}
                                        {amount === val && (
                                            <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1">
                                                <ShieldCheck className="w-3 h-3" />
                                            </div>
                                        )}
                                    </Button>
                                ))}
                            </div>

                            <div className="space-y-2">
                                <Label>Custom Amount (VND)</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        min={10000}
                                        value={amount}
                                        onChange={(e) => setAmount(Number(e.target.value))}
                                        className="pl-10 h-12 text-lg"
                                    />
                                    <span className="absolute left-3 top-3 text-muted-foreground">₫</span>
                                </div>
                                <p className="text-xs text-muted-foreground">Minimum deposit: 10,000₫</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <RadioGroup value={method} onValueChange={(v) => setMethod(v as any)} className="grid gap-4">
                                <Label className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 hover:bg-accent ${method === 'PAYOS' ? 'border-primary bg-accent/50' : ''}`}>
                                    <div className="flex items-center gap-4">
                                        <RadioGroupItem value="PAYOS" />
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                                <QrCode className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-semibold">PayOS (VietQR)</div>
                                                <div className="text-sm text-muted-foreground">Instant Bank Transfer</div>
                                            </div>
                                        </div>
                                    </div>
                                </Label>

                                <Label className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 hover:bg-accent ${method === 'PAYPAL' ? 'border-primary bg-accent/50' : ''}`}>
                                    <div className="flex items-center gap-4">
                                        <RadioGroupItem value="PAYPAL" disabled />
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600">
                                                <CreditCard className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-muted-foreground">PayPal (Coming Soon)</div>
                                                <div className="text-sm text-muted-foreground">Visa, Mastercard</div>
                                            </div>
                                        </div>
                                    </div>
                                </Label>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Summary */}
                <div className="md:col-span-1">
                    <Card className="sticky top-20">
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Deposit Amount</span>
                                <span className="font-medium">{formatCurrency(amount)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Fee</span>
                                <span className="text-green-600 font-medium">Free</span>
                            </div>

                            {/* Bonus Display */}
                            {promotion && bonusInfo.bonus > 0 && (
                                <div className="flex justify-between text-sm bg-amber-500/10 -mx-4 px-4 py-2 rounded">
                                    <span className="text-amber-700 font-medium flex items-center gap-1">
                                        <Gift className="h-3 w-3" />
                                        Bonus ({promotion.discountPercent}%)
                                    </span>
                                    <span className="text-amber-700 font-bold">+{formatCurrency(bonusInfo.bonus)}</span>
                                </div>
                            )}

                            {promotion && bonusInfo.meetsMinimum === false && (
                                <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                                    Deposit at least {formatCurrency(promotion.minAmount!)} to get {promotion.discountPercent}% bonus!
                                </div>
                            )}

                            <div className="border-t pt-4 flex justify-between items-center">
                                <span className="font-bold">Total</span>
                                <div className="text-right">
                                    <span className="font-bold text-xl text-primary">{formatCurrency(bonusInfo.total)}</span>
                                    {bonusInfo.bonus > 0 && (
                                        <p className="text-xs text-green-600">incl. {formatCurrency(bonusInfo.bonus)} bonus</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                className="w-full h-12 text-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
                                onClick={handleDeposit}
                                disabled={loading || amount < 10000}
                            >
                                {loading ? 'Processing...' : (
                                    <>
                                        Confirm Deposit <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>

                    <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground space-y-2">
                        <div className="flex gap-2">
                            <ShieldCheck className="w-4 h-4 mt-0.5 text-green-600" />
                            <p>Secure payment processed by PayOS/Bank.</p>
                        </div>
                        <div className="flex gap-2">
                            <Wallet className="w-4 h-4 mt-0.5 text-blue-600" />
                            <p>Balance is updated instantly after payment.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
