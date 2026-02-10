'use client';

import { useState } from 'react';
import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import { categoriesApi } from '@/lib/api/categories.api';
import { productsApi } from '@/lib/api/products.api';
import { servicesApi } from '@/lib/api/services.api';
import { useRouteResolver } from '@/hooks/useRouteResolver';
import { TopupForm } from '@/components/features/services/TopupForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

/**
 * Product detail page at /[locale]/[domainSlug]/[categorySlug]/[productSlug]
 *
 * For ACCOUNT domain: renders the existing ProductPageContent
 * For SERVICE domain: renders a topup/service detail page
 * For SKIN domain: renders a skin detail page
 */
export default function ProductDetailPage() {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      // segments: [locale, domainSlug, categorySlug, productSlug]
      const domainSlug = segments[1] || '';
      const categorySlug = segments[2] || '';
      const productSlug = segments[3] || '';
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

      return (
            <>
                  {/* Breadcrumb - shown for all types */}
                  <div className="container pt-4 sm:pt-6">
                        <nav className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap mb-4">
                              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                              <ChevronRight className="w-4 h-4" />
                              <Link href={`/${domainSlug}`} className="hover:text-foreground transition-colors">
                                    {getName(domainType)}
                              </Link>
                              <ChevronRight className="w-4 h-4" />
                              <Link href={`/${domainSlug}/${categorySlug}`} className="hover:text-foreground transition-colors">
                                    {getName(category)}
                              </Link>
                              <ChevronRight className="w-4 h-4" />
                              <span className="text-foreground font-medium truncate max-w-[200px]">{productSlug}</span>
                        </nav>
                  </div>

                  {/* Render based on domain type */}
                  {domainCode === 'ACCOUNT' && <AccountDetailView slug={productSlug} />}
                  {domainCode === 'SERVICE' && <ServiceDetailView slug={productSlug} />}
                  {domainCode === 'SKIN' && <SkinDetailView slug={productSlug} />}
                  {!domainCode && <LoadingView />}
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

function AccountDetailView({ slug }: { slug: string }) {
      // Dynamically import existing ProductPageContent to reuse it
      const { data: product, isLoading, error } = useQuery({
            queryKey: ['product', 'slug', slug],
            queryFn: async () => {
                  const res = await productsApi.getProductBySlug(slug);
                  return (res as any)?.data || res;
            },
            retry: 1,
      });

      if (isLoading) return <LoadingView />;
      if (error || !product) {
            notFound();
            return null;
      }

      // Import and render the existing ProductPageContent
      const ProductPageContent = require('@/app/[locale]/(main)/accounts/[slug]/ProductPageContent').ProductPageContent;
      return <ProductPageContent slug={slug} initialData={product} />;
}

function ServiceDetailView({ slug }: { slug: string }) {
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
            notFound();
            return null;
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
            notFound();
            return null;
      }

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
