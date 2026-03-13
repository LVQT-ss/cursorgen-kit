'use client';

import { useState, useEffect } from 'react';
import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { productsApi } from '@/lib/api/products.api';
import { servicesApi } from '@/lib/api/services.api';
import { useRouteResolver } from '@/hooks/useRouteResolver';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { TopupForm } from '@/components/features/services/TopupForm';
import { ProductDetail } from '@/components/features/product/ProductDetail';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';
import { RecentlyViewedProducts } from '@/components/features/product/RecentlyViewedProducts';
import { CrossDomainPromotion } from '@/components/features/product/CrossDomainPromotion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useFormatPrice } from '@/hooks/useFormatPrice';

interface ProductDetailClientProps {
      productSlug: string;
      initialProduct?: any;
}

export function ProductDetailClient({ productSlug, initialProduct }: ProductDetailClientProps) {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      // segments: [locale, domainSlug, categorySlug, productSlug]
      const domainSlug = segments[1] || '';
      const categorySlug = segments[2] || '';
      const { locale, getName } = useRouteResolver();

      // Resolve domain type
      const { data: domainType } = useQuery({
            queryKey: ['domain-type', 'slug', domainSlug],
            queryFn: async () => {
                  const res = await domainTypesApi.getBySlug(domainSlug);
                  return (res as any)?.data || res;
            },
            enabled: !!domainSlug,
      });

      // Resolve category
      const { data: category } = useQuery({
            queryKey: ['category', 'slug', categorySlug],
            queryFn: async () => {
                  const res = await categoriesApi.getBySlug(categorySlug);
                  return (res as any)?.data || res;
            },
            enabled: !!categorySlug,
      });

      const domainCode = domainType?.code || category?.domainType?.code;

      const crossDomainTexts = {
            vi: { topSelling: 'Sản phẩm bán chạy cùng danh mục' },
            en: { topSelling: 'Best Sellers in This Category' },
      };
      const ct = crossDomainTexts[locale as 'vi' | 'en'] || crossDomainTexts.en;

      return (
            <>
                  {/* Breadcrumb - shown for all types */}
                  <div className="container pt-2 sm:pt-3">
                        <nav className="flex items-center gap-1 text-sm text-muted-foreground flex-wrap mb-2">
                              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                              <ChevronRight className="w-3.5 h-3.5" />
                              <Link href={`/${domainSlug}`} className="hover:text-foreground transition-colors">
                                    {getName(domainType)}
                              </Link>
                              <ChevronRight className="w-3.5 h-3.5" />
                              <Link href={`/${domainSlug}/${categorySlug}`} className="hover:text-foreground transition-colors">
                                    {getName(category)}
                              </Link>
                              <ChevronRight className="w-3.5 h-3.5" />
                              <span className="text-foreground font-medium truncate max-w-[200px]">{productSlug}</span>
                        </nav>
                  </div>


                  {/* Render based on domain type */}
                  {(domainCode === 'ACCOUNT' || domainCode === 'DIGITAL_SERVICE') && <AccountDetailView slug={productSlug} initialProduct={initialProduct} />}
                  {(domainCode === 'SERVICE' || domainCode === 'SOCIAL_SERVICE') && (
                        <ServiceDetailView slug={productSlug} fallback={<AccountDetailView slug={productSlug} initialProduct={initialProduct} />} />
                  )}
                  {domainCode === 'SKIN' && <SkinDetailView slug={productSlug} />}
                  {!domainCode && <LoadingView />}

                  {/* Bottom sections: Recently Viewed + Cross-domain */}
                  {domainCode && (
                        <div className="container">
                              {/* Recently viewed products */}
                              <RecentlyViewedProducts excludeId={productSlug} limit={10} />

                              {/* Best selling in same category */}
                              <TopSellingProducts
                                    domainCode={domainCode}
                                    categorySlug={categorySlug}
                                    title={ct.topSelling}
                                    limit={5}
                              />

                              {/* Cross-domain promotion */}
                              <CrossDomainPromotion currentDomainCode={domainCode} limit={5} />
                        </div>
                  )}
            </>
      );
}

function LoadingView() {
      return (
            <div className="container py-8">
                  <div className="animate-pulse space-y-6">
                        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
                        <div className="h-4 w-96 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
            </div>
      );
}

function AccountDetailView({ slug, initialProduct }: { slug: string; initialProduct?: any }) {
      const { trackView } = useRecentlyViewed();

      // Map raw SSR product data to include computed fields (name, slug, description)
      const mapProduct = (p: any) => {
            if (!p) return p;
            return {
                  ...p,
                  name: p.name || p.nameVi || p.nameEn || '',
                  slug: p.slug || p.slugVi || p.slugEn || '',
                  description: p.description || p.descriptionVi || p.descriptionEn || '',
                  thumbnail: p.thumbnail || '/images/product-placeholder.png',
                  relatedProducts: p.relatedProducts ? p.relatedProducts.map(mapProduct) : [],
                  children: p.children ? p.children.map(mapProduct) : [],
                  siblingVariants: p.siblingVariants ? p.siblingVariants.map(mapProduct) : [],
            };
      };

      const mappedInitial = initialProduct ? mapProduct(initialProduct) : undefined;

      const { data, isLoading } = useQuery({
            queryKey: ['product', slug],
            queryFn: () => productsApi.getProductBySlug(slug),
            initialData: mappedInitial ? { data: mappedInitial } : undefined,
            retry: 1,
      });

      if (isLoading && !mappedInitial) {
            return (
                  <div className="container py-8">
                        <div className="grid gap-8 lg:grid-cols-2">
                              <Skeleton className="aspect-video w-full rounded-lg" />
                              <div className="space-y-4">
                                    <Skeleton className="h-10 w-3/4" />
                                    <Skeleton className="h-8 w-1/4" />
                                    <Skeleton className="h-32 w-full" />
                              </div>
                        </div>
                  </div>
            );
      }

      // Handle potential double wrapping from API response or ISR initial data
      const product = data?.data?.data ? data.data.data : (data?.data || data);

      // Track this product as recently viewed
      useEffect(() => {
            if (product?.id) {
                  trackView(product.id);
            }
      }, [product?.id, trackView]);

      if (!product || (!product.name && !product.nameVi && !product.nameEn)) {
            return (
                  <div className="container py-20 text-center">
                        <h1 className="text-2xl font-bold">Product Not Found</h1>
                  </div>
            );
      }

      // Ensure name is always populated for ProductDetail
      const normalizedProduct = product.name ? product : mapProduct(product);

      return (
            <div className="container py-8">
                  <ProductDetail product={normalizedProduct} />
            </div>
      );
}

function ServiceDetailView({ slug, fallback }: { slug: string; fallback?: React.ReactNode }) {
      const { locale } = useRouteResolver();

      const { data: service, isLoading, error } = useQuery({
            queryKey: ['service', 'slug', slug],
            queryFn: async () => {
                  const { apiClient } = await import('@/lib/api/client');
                  const res = await apiClient.get(`/topup/services/slug/${slug}`);
                  return (res as any)?.data || res;
            },
            retry: 1,
      });

      if (isLoading) return <LoadingView />;

      if (error || !service) {
            // If fallback provided (e.g. AccountDetailView for regular products under SERVICE domain), use it
            if (fallback) return <>{fallback}</>;
            return (
                  <div className="container py-20 text-center">
                        <h1 className="text-2xl font-bold">Service Not Found</h1>
                  </div>
            );
      }

      const name = locale === 'vi' ? (service.nameVi || service.name) : (service.nameEn || service.name);
      const instructions = locale === 'vi' ? service.instructionsVi : service.instructionsEn;

      return (
            <div className="container py-4 sm:py-8">
                  {service.image && (
                        <div className="aspect-video rounded-xl overflow-hidden mb-6 bg-muted max-w-2xl">
                              <img src={service.image} alt={name} className="w-full h-full object-cover" />
                        </div>
                  )}
                  <h1 className="text-2xl sm:text-3xl font-bold mb-2">{name}</h1>

                  {instructions && (
                        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 my-4 max-w-2xl">
                              <p className="text-sm text-blue-800 dark:text-blue-200 whitespace-pre-line">{instructions}</p>
                        </div>
                  )}

                  {/* TopupForm handles input fields, package selection, and submission */}
                  <div className="mt-6">
                        <TopupForm service={service} />
                  </div>
            </div>
      );
}

function SkinDetailView({ slug }: { slug: string }) {
      const { locale } = useRouteResolver();
      const [tradeOpen, setTradeOpen] = useState(false);
      const [tradeLink, setTradeLink] = useState('');

      // Fetch skin by ID (skins use ID as slug in URL)
      const { data: skin, isLoading, error } = useQuery({
            queryKey: ['skin', slug],
            queryFn: async () => {
                  const { apiClient } = await import('@/lib/api/client');
                  const res = await apiClient.get(`/skins/${slug}`);
                  return (res as any)?.data || res;
            },
            retry: 1,
      });

      const tradeMutation = useMutation({
            mutationFn: servicesApi.createTrade,
            onSuccess: () => {
                  toast.success('Trade request submitted successfully!');
                  setTradeOpen(false);
                  setTradeLink('');
            },
            onError: (error: any) => {
                  toast.error(error?.response?.data?.message || 'Trade request failed');
            },
      });

      const handleTradeSubmit = () => {
            if (!tradeLink) {
                  toast.error('Please enter your Steam Trade Link');
                  return;
            }
            tradeMutation.mutate({
                  skinId: skin.id,
                  steamTradeLink: tradeLink,
            });
      };

      if (isLoading) return <LoadingView />;

      if (error || !skin) {
            return (
                  <div className="container py-20 text-center">
                        <h1 className="text-2xl font-bold">Skin Not Found</h1>
                  </div>
            );
      }

      const { formatPrice } = useFormatPrice();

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

      return (
            <div className="container py-4 sm:py-8">
                  <div className="max-w-3xl mx-auto">
                        <div className="grid md:grid-cols-2 gap-8">
                              {/* Skin Image */}
                              <div className={`aspect-square bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-8 flex items-center justify-center border-b-4 ${getRarityColor(skin.rarity).split(' ')[1]}`}>
                                    {skin.image ? (
                                          <img src={skin.image} alt={skin.name} className="w-full h-full object-contain" />
                                    ) : (
                                          <span className="text-muted-foreground">[Image]</span>
                                    )}
                              </div>

                              {/* Skin Info */}
                              <div className="space-y-4">
                                    <div>
                                          <h1 className={`text-2xl font-bold ${getRarityColor(skin.rarity).split(' ')[0]}`}>
                                                {skin.name}
                                          </h1>
                                          <p className="text-muted-foreground mt-1">{skin.weapon}</p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                          <Badge variant="outline">{skin.rarity}</Badge>
                                          <Badge variant="outline">{skin.exterior || skin.wear}</Badge>
                                          {skin.statTrak && <Badge variant="destructive">StatTrak™</Badge>}
                                          {skin.float && <Badge variant="outline">Float: {Number(skin.float).toFixed(4)}</Badge>}
                                    </div>

                                    <div className="text-3xl font-bold text-primary">
                                          {formatPrice(Number(skin.price))}
                                          {skin.originalPrice && Number(skin.originalPrice) > Number(skin.price) && (
                                                <span className="text-lg text-muted-foreground line-through ml-3">
                                                      {formatPrice(Number(skin.originalPrice))}
                                                </span>
                                          )}
                                    </div>

                                    {skin.inspectLink && (
                                          <a
                                                href={skin.inspectLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-blue-500 hover:underline"
                                          >
                                                🔍 Inspect in-game
                                          </a>
                                    )}

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 pt-4">
                                          <Dialog open={tradeOpen} onOpenChange={setTradeOpen}>
                                                <DialogTrigger asChild>
                                                      <Button size="lg" className="flex-1">Trade Request</Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                      <DialogHeader>
                                                            <DialogTitle>Trade Request - {skin.name}</DialogTitle>
                                                      </DialogHeader>
                                                      <div className="grid gap-4 py-4">
                                                            <div className="flex items-center justify-between text-sm">
                                                                  <span className="text-muted-foreground">Price</span>
                                                                  <span className="font-bold text-primary">{formatPrice(Number(skin.price))}</span>
                                                            </div>
                                                            <div className="space-y-2">
                                                                  <Label htmlFor="steam-trade-link">Steam Trade Link</Label>
                                                                  <Input
                                                                        id="steam-trade-link"
                                                                        placeholder="https://steamcommunity.com/tradeoffer/new/?partner=...&token=..."
                                                                        value={tradeLink}
                                                                        onChange={(e) => setTradeLink(e.target.value)}
                                                                  />
                                                                  <p className="text-xs text-muted-foreground">
                                                                        Find your trade link at Steam → Settings → Account → Trade URL
                                                                  </p>
                                                            </div>
                                                      </div>
                                                      <DialogFooter>
                                                            <Button onClick={handleTradeSubmit} disabled={tradeMutation.isPending}>
                                                                  {tradeMutation.isPending ? 'Submitting...' : 'Send Trade Request'}
                                                            </Button>
                                                      </DialogFooter>
                                                </DialogContent>
                                          </Dialog>
                                    </div>
                              </div>
                        </div>
                  </div>
            </div>
      );
}
