'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { type CachedSkin } from '@/lib/db';
import { useCartStore } from '@/stores/cart.store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth.store';

interface Props {
    skin: CachedSkin;
}

export function SkinCard({ skin }: Props) {
    const addItem = useCartStore((state) => state.addItem);
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [tradeLink, setTradeLink] = useState('');

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const getRarityColor = (rarity: string) => {
        switch (rarity) {
            case 'Covert': return 'text-red-500 border-red-500';
            case 'Classified': return 'text-pink-500 border-pink-500';
            case 'Restricted': return 'text-purple-500 border-purple-500';
            case 'Mil-Spec': return 'text-blue-500 border-blue-500';
            case 'Contraband': return 'text-yellow-500 border-yellow-500';
            default: return 'text-gray-500 border-gray-500';
        }
    };

    const handleAddToCart = () => {
        // Convert Skin to Product compatible shape
        const cartProduct = {
            id: skin.id,
            slug: skin.id,
            name: skin.name,
            description: `${skin.rarity} | ${skin.wear} | Float: ${skin.float}`,
            price: skin.price,
            thumbnail: skin.image || '/placeholder.png',
            images: [],
            status: 'ACTIVE' as const,
            categoryId: 'skins',
            sku: `SKIN-${skin.id}`,
            createdAt: new Date().toISOString(),
        };
        addItem(cartProduct);
        toast.success("Added to cart");
    };

    const tradeMutation = useMutation({
        mutationFn: servicesApi.createTrade,
        onSuccess: () => {
            toast.success("Trade request pushed successfully! Wallet balance deducted.");
            setOpen(false);
            // Refresh wallet balance & stats immediately
            queryClient.invalidateQueries({ queryKey: ['wallet'] });
            queryClient.invalidateQueries({ queryKey: ['wallet-stats'] });
            // Also refresh auth store so header balance updates
            useAuthStore.getState().refreshUser();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Trade request failed");
        }
    });

    const handleTradeSubmit = () => {
        if (!tradeLink) {
            toast.error("Please enter Steam Trade Link");
            return;
        }
        tradeMutation.mutate({
            skinId: skin.id,
            steamTradeLink: tradeLink
        });
    };

    return (
        <Card className="group overflow-hidden hover:shadow-lg transition-all">
            <div className={`relative aspect-[4/3] bg-gradient-to-br from-gray-900 to-gray-800 p-4 border-b-4 ${getRarityColor(skin.rarity).split(' ')[1]}`}>
                <div className="absolute top-2 left-2 flex gap-1">
                    <Badge variant="outline" className="text-[10px] bg-background/50 border-0">{skin.wear}</Badge>
                    <Badge variant="outline" className="text-[10px] bg-background/50 border-0">Float: {skin.float}</Badge>
                </div>
                <div className="w-full h-full flex items-center justify-center relative">
                    {/* Fallback text if image missing */}
                    <div className="text-xs text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        [Image]
                    </div>
                </div>
            </div>

            <CardContent className="p-4">
                <h3 className={`font-bold truncate ${getRarityColor(skin.rarity).split(' ')[0]}`}>
                    {skin.name}
                </h3>
                <p className="text-sm text-muted-foreground">{skin.weapon}</p>
                <div className="mt-2 text-lg font-bold">
                    {formatPrice(skin.price)}
                </div>
            </CardContent>

            <CardFooter className="p-4 pt-0 gap-2">
                <Button className="flex-1" variant="secondary" onClick={handleAddToCart}>
                    Add to Cart
                </Button>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="flex-1" variant="default">Trade</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Trade Request</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="trade-link" className="text-right">
                                    Steam Link
                                </Label>
                                <Input
                                    id="trade-link"
                                    placeholder="https://steamcommunity.com/tradeoffer/..."
                                    className="col-span-3"
                                    value={tradeLink}
                                    onChange={(e) => setTradeLink(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleTradeSubmit} disabled={tradeMutation.isPending}>
                                {tradeMutation.isPending ? "Sending..." : "Send Request"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>
    );
}
