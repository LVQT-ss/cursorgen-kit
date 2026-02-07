'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import type { Product } from '@/types';
import { useCartStore } from '@/stores/cart.store';
import { ProductLikeButton } from '@/components/features/products/ProductLikeButton';
import { ProductComments } from '@/components/features/products/ProductComments';
import { productReactionsApi } from '@/lib/api/reactions.api';
import { Eye, ShoppingBag } from 'lucide-react';

interface ProductDetailProps {
    product: Product;
}

export function ProductDetail({ product }: ProductDetailProps) {
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [likeInfo, setLikeInfo] = useState({
        likeCount: product.likeCount || 0,
        userHasLiked: false
    });

    const addItem = useCartStore((state) => state.addItem);

    // Fetch like info on mount
    useEffect(() => {
        const fetchLikeInfo = async () => {
            try {
                const info = await productReactionsApi.getLikeInfo(product.id);
                setLikeInfo(info);
            } catch (error) {
                // Use initial values from product
            }
        };
        fetchLikeInfo();
    }, [product.id]);

    // Auto-select first plan if available
    useEffect(() => {
        if (product.children && product.children.length > 0 && !selectedPlanId) {
            setSelectedPlanId(product.children[0].id);
        }
    }, [product.children, selectedPlanId]);

    // Determine current display info
    const selectedPlan = product.children?.find(c => c.id === selectedPlanId);

    // Use plan images if available, otherwise fallback to parent product images
    const planImages = selectedPlan?.thumbnail
        ? [selectedPlan.thumbnail, ...(selectedPlan.images || [])].filter(Boolean)
        : null;
    const parentImages = [product.thumbnail, ...(product.images || [])].filter(Boolean);
    const images = planImages && planImages.length > 0 ? planImages : parentImages;

    // Reset selected image when plan changes
    useEffect(() => {
        setSelectedImage(0);
    }, [selectedPlanId]);

    const currentPrice = selectedPlan ? selectedPlan.price : product.price;
    const currentName = selectedPlan ? `${product.name} - ${selectedPlan.planNameVi || selectedPlan.name}` : product.name;

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="space-y-8">
            <div className="grid gap-8 lg:grid-cols-2">
                {/* Gallery */}
                <div className="space-y-4">
                    <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                        <Image
                            src={images[selectedImage] || '/images/product-placeholder.png'}
                            alt={product.name}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setSelectedImage(i)}
                                className={`relative aspect-video w-32 flex-shrink-0 overflow-hidden rounded-md border-2 transition-colors ${i === selectedImage ? 'border-primary' : 'border-transparent'
                                    }`}
                            >
                                <Image src={img} alt="" fill className="object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">{product.name}</h1>
                        <div className="mt-4 flex items-baseline gap-4">
                            <span className="text-4xl font-bold text-primary">
                                {formatPrice(currentPrice)}
                            </span>
                            {product.originalPrice && product.originalPrice > currentPrice && (
                                <span className="text-xl text-muted-foreground line-through">
                                    {formatPrice(product.originalPrice)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Stats & Like Button */}
                    <div className="flex items-center gap-4 flex-wrap">
                        {product.status !== 'SOLD' ? (
                            <Badge className="bg-green-500 hover:bg-green-600">Available</Badge>
                        ) : (
                            <Badge variant="destructive">Sold Out</Badge>
                        )}

                        {/* View Count */}
                        {product.viewCount !== undefined && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Eye className="h-4 w-4" />
                                <span>{product.viewCount.toLocaleString()}</span>
                            </div>
                        )}

                        {/* Sold Count */}
                        {product.soldCount !== undefined && product.soldCount > 0 && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <ShoppingBag className="h-4 w-4" />
                                <span>{product.soldCount.toLocaleString()} sold</span>
                            </div>
                        )}

                        {/* Like Button */}
                        <ProductLikeButton
                            productId={product.id}
                            initialLikeCount={likeInfo.likeCount}
                            initialLiked={likeInfo.userHasLiked}
                            size="sm"
                        />
                    </div>

                    {/* Plan Selector */}
                    {product.children && product.children.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="font-semibold text-sm">Select Plan (Gói/Phiên bản)</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {product.children.map((plan) => (
                                    <div
                                        key={plan.id}
                                        onClick={() => setSelectedPlanId(plan.id)}
                                        className={`cursor-pointer rounded-lg border p-3 transition-all hover:bg-muted/50 ${selectedPlanId === plan.id
                                            ? 'border-primary ring-1 ring-primary bg-muted/20'
                                            : 'border-border'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium">{plan.planNameVi || plan.name}</span>
                                            {selectedPlanId === plan.id && <Badge className="text-[10px] h-5">Selected</Badge>}
                                        </div>
                                        <div className="font-bold text-primary">
                                            {formatPrice(plan.price)}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {plan.planType}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <Card className="p-4 bg-muted/50">
                        <h3 className="font-semibold mb-2">Highlights</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            <li>Full Access (Email & Password change)</li>
                            <li>Lifetime Warranty</li>
                            <li>24/7 Support</li>
                        </ul>
                    </Card>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                            size="lg"
                            className="flex-1"
                            disabled={product.status === 'SOLD'}
                            onClick={() => {
                                if (selectedPlan) {
                                    // Add plan as product
                                    addItem(selectedPlan);
                                } else {
                                    addItem(product);
                                }
                            }}
                        >
                            Add to Cart
                        </Button>
                        <Button size="lg" variant="secondary" className="flex-1">
                            Buy Now
                        </Button>
                    </div>

                    <Tabs defaultValue="description">
                        <TabsList>
                            <TabsTrigger value="description">Description</TabsTrigger>
                            <TabsTrigger value="info">Account Info</TabsTrigger>
                        </TabsList>
                        <TabsContent value="description" className="mt-4 prose dark:prose-invert">
                            <p>{product.description}</p>
                        </TabsContent>
                        <TabsContent value="info" className="mt-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {product.attributes && Object.entries(product.attributes).map(([key, value]) => (
                                    <div key={key} className="flex justify-between border-b py-2">
                                        <span className="text-muted-foreground capitalize">{key}</span>
                                        <span className="font-medium">{String(value)}</span>
                                    </div>
                                ))}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Comments Section */}
            <ProductComments productId={product.id} />
        </div>
    );
}
