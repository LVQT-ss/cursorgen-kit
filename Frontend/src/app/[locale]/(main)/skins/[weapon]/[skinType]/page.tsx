'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useOrderPricing, useCreateSkinOrder } from '@/hooks/useSkins';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Package, ShoppingCart, Shield, Check, Clock } from 'lucide-react';
import type { OrderPricingOption } from '@/lib/api/skins.api';
import { useFormatPrice } from '@/hooks/useFormatPrice';

// ─── Exterior colors ───
const EXTERIOR_COLORS: Record<string, string> = {
    'Factory New': '#4ade80',
    'Minimal Wear': '#22d3ee',
    'Field-Tested': '#facc15',
    'Well-Worn': '#f97316',
    'Battle-Scarred': '#ef4444',
};

const EXTERIOR_SHORT: Record<string, string> = {
    'Factory New': 'FN',
    'Minimal Wear': 'MW',
    'Field-Tested': 'FT',
    'Well-Worn': 'WW',
    'Battle-Scarred': 'BS',
};



const stripHtml = (html: string) =>
    html.replace(/<[^>]*>/g, '').replace(/\\n/g, ' ').trim();

export default function SkinDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const { formatPrice } = useFormatPrice();

    const weapon = decodeURIComponent(params.weapon as string);
    const skinType = decodeURIComponent(params.skinType as string);

    // Order dialog state
    const [orderOpen, setOrderOpen] = useState(false);
    const [selectedOption, setSelectedOption] = useState<OrderPricingOption | null>(null);
    const [tradeLink, setTradeLink] = useState('');

    // Data
    const { data: pricing, isLoading } = useOrderPricing(weapon, skinType);
    const orderMutation = useCreateSkinOrder();

    // Separate normal and StatTrak options
    const normalOptions = pricing?.options.filter(o => !o.statTrak) || [];
    const statTrakOptions = pricing?.options.filter(o => o.statTrak) || [];

    const handleSelectOption = (option: OrderPricingOption) => {
        setSelectedOption(option);
        setOrderOpen(true);
    };

    const handleOrder = () => {
        if (!selectedOption || !tradeLink) return;
        if (!tradeLink.startsWith('https://steamcommunity.com/tradeoffer/new/')) {
            toast.error('Invalid Steam Trade Link');
            return;
        }
        orderMutation.mutate(
            {
                weapon,
                skinType,
                exterior: selectedOption.exterior,
                statTrak: selectedOption.statTrak,
                steamTradeLink: tradeLink,
            },
            {
                onSuccess: (data) => {
                    const status = data.inStock
                        ? 'Skin in stock! Trade will be sent shortly.'
                        : 'Order placed! We will source this skin for you.';
                    toast.success(status);
                    setOrderOpen(false);
                    setTradeLink('');
                    setSelectedOption(null);
                },
                onError: (err: any) => {
                    const message = err.response?.data?.message || 'Failed to create order';
                    toast.error(message);
                },
            },
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 via-gray-100 to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
            {/* ─── Header ─── */}
            <div className="relative overflow-hidden border-b border-gray-200 dark:border-gray-800">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-transparent to-blue-500/5" />
                <div className="container mx-auto px-4 py-6 relative">
                    <Button
                        variant="ghost"
                        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-4"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Marketplace
                    </Button>

                    <div className="flex items-start gap-6">
                        {/* Hero Image */}
                        <div className="hidden md:flex w-48 h-36 bg-gray-200/60 dark:bg-gray-800/60 rounded-xl items-center justify-center overflow-hidden flex-shrink-0">
                            {pricing?.image ? (
                                <Image
                                    src={pricing.image}
                                    alt={`${weapon} | ${skinType}`}
                                    width={384}
                                    height={288}
                                    className="object-contain w-full h-full"
                                    unoptimized
                                />
                            ) : (
                                <Package className="h-12 w-12 text-gray-400 dark:text-gray-600" />
                            )}
                        </div>

                        <div>
                            <p className="text-gray-500 dark:text-gray-400">{weapon}</p>
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white">
                                {skinType}
                            </h1>
                            {pricing?.rarity && (
                                <span
                                    className="inline-block mt-2 text-sm px-3 py-1 rounded-full font-medium"
                                    style={{
                                        color: pricing.rarityColor || '#6b7280',
                                        backgroundColor: `${pricing.rarityColor || '#6b7280'}20`,
                                        borderColor: `${pricing.rarityColor || '#6b7280'}40`,
                                        borderWidth: '1px',
                                    }}
                                >
                                    {pricing.rarity}
                                </span>
                            )}
                            {pricing?.collection && (
                                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">{pricing.collection}</p>
                            )}
                            {pricing?.description && (
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 max-w-lg">{stripHtml(pricing.description)}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Pricing Grid ─── */}
            <div className="container mx-auto px-4 py-8">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 text-orange-500 dark:text-orange-400 animate-spin" />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Loading pricing...</span>
                    </div>
                ) : !pricing || pricing.options.length === 0 ? (
                    <div className="text-center py-20">
                        <Package className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400 text-lg">No pricing data available</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Normal variants */}
                        {normalOptions.length > 0 && (
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Normal</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                    {normalOptions.map((option, idx) => (
                                        <PricingCard
                                            key={`normal-${option.exterior}`}
                                            option={option}
                                            index={idx}
                                            onOrder={() => handleSelectOption(option)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* StatTrak variants */}
                        {statTrakOptions.length > 0 && (
                            <div>
                                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                    <span className="text-orange-500 dark:text-orange-400">StatTrak™</span>
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                    {statTrakOptions.map((option, idx) => (
                                        <PricingCard
                                            key={`st-${option.exterior}`}
                                            option={option}
                                            index={idx}
                                            onOrder={() => handleSelectOption(option)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Markup info */}
                        <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-4">
                            Prices include {pricing.markupPercent}% service fee · Updated {new Date(pricing.updatedAt).toLocaleString('vi-VN')}
                        </p>
                    </div>
                )}
            </div>

            {/* ─── Order Dialog ─── */}
            <Dialog open={orderOpen} onOpenChange={setOrderOpen}>
                <DialogContent className="bg-white border-gray-200 text-gray-900 dark:bg-gray-900 dark:border-gray-700 dark:text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl">Order Skin</DialogTitle>
                    </DialogHeader>

                    {selectedOption && (
                        <div className="space-y-4">
                            {/* Skin Preview */}
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-4">
                                {selectedOption.image && (
                                    <Image
                                        src={selectedOption.image}
                                        alt={`${weapon} | ${skinType}`}
                                        width={80}
                                        height={60}
                                        className="object-contain"
                                        unoptimized
                                    />
                                )}
                                <div>
                                    <p className="font-semibold">
                                        {selectedOption.statTrak && <span className="text-orange-500 dark:text-orange-400">StatTrak™ </span>}
                                        {weapon} | {skinType}
                                    </p>
                                    <p className="text-sm" style={{ color: EXTERIOR_COLORS[selectedOption.exterior] }}>
                                        {selectedOption.exterior}
                                    </p>
                                    <p className="text-orange-500 dark:text-orange-400 font-bold mt-1 text-lg">
                                        {formatPrice(selectedOption.sellingPrice)}
                                    </p>
                                </div>
                            </div>

                            {/* Stock status */}
                            <div className={`rounded-lg p-3 text-sm flex items-center gap-2 ${selectedOption.inStock
                                ? 'bg-green-50 border border-green-200 text-green-700 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-300'
                                : 'bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-300'
                                }`}>
                                {selectedOption.inStock ? (
                                    <><Check className="h-4 w-4" /> In stock — trade will be sent within 24h</>
                                ) : (
                                    <><Clock className="h-4 w-4" /> Out of stock — we will source this for you (1-3 days)</>
                                )}
                            </div>

                            {/* Warning */}
                            <div className="bg-yellow-50 border border-yellow-200 dark:bg-yellow-500/10 dark:border-yellow-500/30 rounded-lg p-3 text-sm text-yellow-700 dark:text-yellow-200">
                                <Shield className="h-4 w-4 inline mr-1" />
                                Amount will be deducted from your wallet immediately.
                            </div>

                            {/* Steam Trade Link */}
                            <div>
                                <Label className="text-gray-600 dark:text-gray-300">Steam Trade Link</Label>
                                <Input
                                    className="mt-1 bg-gray-50 border-gray-200 text-gray-900 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                    placeholder="https://steamcommunity.com/tradeoffer/new/?partner=..."
                                    value={tradeLink}
                                    onChange={(e) => setTradeLink(e.target.value)}
                                />
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    Find your trade link in Steam → Inventory → Trade Offers → Who can send me Trade Offers?
                                </p>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOrderOpen(false)} className="border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleOrder}
                            disabled={!tradeLink || orderMutation.isPending}
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            {orderMutation.isPending ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <ShoppingCart className="h-4 w-4 mr-2" />
                                    Confirm Order — {selectedOption && formatPrice(selectedOption.sellingPrice)}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

// ─── Pricing Card ───
function PricingCard({
    option,
    index,
    onOrder,
}: {
    option: OrderPricingOption;
    index: number;
    onOrder: () => void;
}) {
    const extColor = EXTERIOR_COLORS[option.exterior] || '#6b7280';
    const extShort = EXTERIOR_SHORT[option.exterior] || option.exterior;
    const { formatPrice } = useFormatPrice();

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.25 }}
            className="group bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/80 hover:border-gray-300 dark:bg-gray-800/60 dark:border-gray-700/50 dark:hover:border-gray-600 transition-all duration-200 overflow-hidden"
        >
            {/* Image */}
            <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 p-4 flex items-center justify-center">
                {option.image ? (
                    <Image
                        src={option.image}
                        alt={option.exterior}
                        width={256}
                        height={192}
                        className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-200"
                        unoptimized
                    />
                ) : (
                    <Package className="h-10 w-10 text-gray-400 dark:text-gray-600" />
                )}

                {/* Exterior badge */}
                <span
                    className="absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full font-bold"
                    style={{
                        color: extColor,
                        backgroundColor: `${extColor}20`,
                        borderColor: `${extColor}40`,
                        borderWidth: '1px',
                    }}
                >
                    {extShort}
                </span>

                {/* Stock badge */}
                <span className={`absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${option.inStock
                    ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400 border border-green-200 dark:border-green-500/30'
                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-600'
                    }`}>
                    {option.inStock ? `${option.availableCount} in stock` : 'Order'}
                </span>
            </div>

            {/* Info */}
            <div className="p-3">
                <p className="text-xs font-medium mb-1" style={{ color: extColor }}>
                    {option.exterior}
                </p>

                {/* Price */}
                <div className="mb-3">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatPrice(option.sellingPrice)}
                    </span>
                    {option.marketPriceVnd && (
                        <p className="text-[10px] text-gray-400 dark:text-gray-500">
                            Market: {formatPrice(option.marketPriceVnd)}
                        </p>
                    )}
                </div>

                <Button
                    size="sm"
                    className={`w-full text-xs h-8 ${option.inStock
                        ? 'bg-orange-500/90 hover:bg-orange-500 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200'
                        }`}
                    onClick={onOrder}
                >
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    {option.inStock ? 'Buy Now' : 'Place Order'}
                </Button>
            </div>
        </motion.div>
    );
}
