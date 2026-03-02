'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, X, Clock, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { productsApi } from '@/lib/api/products.api';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import type { Category, Product } from '@/types';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { getImageAlt } from '@/lib/utils';

const texts = {
      vi: {
            searchPlaceholder: 'Tìm kiếm sản phẩm...',
            categories: 'Danh mục',
            popularSearches: 'Tìm kiếm phổ biến',
            recentSearches: 'Tìm kiếm gần đây',
            noResults: 'Không tìm thấy kết quả',
            searchIn: 'Tìm trong',
            sold: 'Đã bán',
            from: 'Từ',
      },
      en: {
            searchPlaceholder: 'Search products...',
            categories: 'Categories',
            popularSearches: 'Popular searches',
            recentSearches: 'Recent searches',
            noResults: 'No results found',
            searchIn: 'Search in',
            sold: 'Sold',
            from: 'From',
      }
};

// Product List Item Component
function ProductListItem({ product, locale }: { product: Product; locale: 'vi' | 'en' }) {
      const t = texts[locale];

      const hasPlans = product.children && product.children.length > 0;
      const displayPrice = useMemo(() => {
            if (hasPlans && product.children) {
                  const prices = product.children.map((p: any) => p.price).filter(Boolean);
                  if (prices.length > 0) return Math.min(...prices);
            }
            return product.price;
      }, [hasPlans, product.children, product.price]);

      const { formatPrice } = useFormatPrice();

      const formatPriceLocal = (price: number) => formatPrice(price);

      const discountPercent = product.originalPrice && product.originalPrice > displayPrice
            ? Math.round((1 - displayPrice / product.originalPrice) * 100)
            : 0;

      const soldCount = product.soldCount || product._count?.orderItems || 0;

      const PLACEHOLDER_IMAGE = '/images/product-placeholder.png';

      return (
            <Link href={`/accounts/${product.slug}`} className="block">
                  <div className="flex gap-3 p-3 hover:bg-muted/50 transition-colors border-b">
                        {/* Image */}
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                              <Image
                                    src={product.thumbnail || product.image || product.images?.[0] || PLACEHOLDER_IMAGE}
                                    alt={getImageAlt(product, locale as 'vi' | 'en')}
                                    fill
                                    className="object-cover"
                              />
                              {discountPercent > 0 && (
                                    <div className="absolute top-0 right-0 bg-[#E11D48] text-white text-[10px] font-bold px-1">
                                          -{discountPercent}%
                                    </div>
                              )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                              <h3 className="text-sm font-normal line-clamp-2 mb-1">
                                    {product.name}
                              </h3>

                              {/* Price Row */}
                              <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-[#E11D48] font-bold text-sm">
                                          {hasPlans ? `${t.from} ` : ''}{formatPrice(displayPrice)}
                                    </span>
                                    {product.originalPrice && product.originalPrice > displayPrice && (
                                          <span className="text-muted-foreground text-xs line-through">
                                                {formatPrice(product.originalPrice)}
                                          </span>
                                    )}
                              </div>

                              {/* Stats */}
                              {soldCount > 0 && (
                                    <span className="text-xs text-muted-foreground">
                                          {t.sold} {soldCount}
                                    </span>
                              )}
                        </div>
                  </div>
            </Link>
      );
}

export default function SearchPage() {
      const searchParams = useSearchParams();
      const router = useRouter();
      const locale = useLocale() as 'vi' | 'en';
      const t = texts[locale];
      const inputRef = useRef<HTMLInputElement>(null);

      const initialQuery = searchParams.get('q') || '';
      const initialCategoryId = searchParams.get('categoryId') || '';

      const [searchQuery, setSearchQuery] = useState(initialQuery);
      const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
      const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategoryId);

      // Focus input on mount
      useEffect(() => {
            inputRef.current?.focus();
      }, []);

      // Debounce search
      useEffect(() => {
            const timer = setTimeout(() => {
                  setDebouncedQuery(searchQuery);
            }, 300);
            return () => clearTimeout(timer);
      }, [searchQuery]);

      // Fetch categories
      const { data: categoriesData } = useQuery({
            queryKey: ['categories'],
            queryFn: productsApi.getCategories
      });
      const categories: Category[] = categoriesData?.data || [];

      // Fetch products
      const { data: productsData, isLoading: isLoadingProducts } = useCachedProducts({
            search: debouncedQuery || undefined,
            categoryId: selectedCategoryId || undefined,
            limit: 50,
      });

      const products: Product[] = useMemo(() => {
            if (Array.isArray(productsData)) return productsData;
            if (Array.isArray((productsData as any)?.data)) return (productsData as any).data;
            return (productsData as any)?.data?.data || [];
      }, [productsData]);

      // Filter categories by search
      const filteredCategories = useMemo(() => {
            if (!debouncedQuery) return categories;
            const q = debouncedQuery.toLowerCase();
            return categories.filter(cat =>
                  cat.name?.toLowerCase().includes(q) ||
                  cat.nameVi?.toLowerCase().includes(q) ||
                  cat.nameEn?.toLowerCase().includes(q)
            );
      }, [categories, debouncedQuery]);

      const handleBack = () => {
            router.back();
      };

      const handleCategoryClick = (categoryId: string) => {
            setSelectedCategoryId(categoryId === selectedCategoryId ? '' : categoryId);
      };

      const handleClearSearch = () => {
            setSearchQuery('');
            inputRef.current?.focus();
      };

      return (
            <div className="fixed inset-0 z-50 bg-background flex flex-col">
                  {/* Search Header */}
                  <div className="flex items-center gap-2 px-3 py-2 border-b bg-background">
                        {/* Back Button */}
                        <Button
                              variant="ghost"
                              size="icon"
                              className="shrink-0"
                              onClick={handleBack}
                        >
                              <ArrowLeft className="h-5 w-5" />
                        </Button>

                        {/* Search Input */}
                        <div className="flex-1 relative">
                              <Input
                                    ref={inputRef}
                                    type="text"
                                    placeholder={t.searchPlaceholder}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="h-10 pr-8 rounded-lg bg-muted/50 border-0 focus-visible:ring-1"
                              />
                              {searchQuery && (
                                    <Button
                                          variant="ghost"
                                          size="icon"
                                          className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                                          onClick={handleClearSearch}
                                    >
                                          <X className="h-4 w-4" />
                                    </Button>
                              )}
                        </div>
                  </div>

                  {/* Main Content - Scrollable */}
                  <div className="flex-1 overflow-y-auto">
                        {/* Categories Section */}
                        <div className="border-b">
                              <div className="px-4 py-3">
                                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                                          {t.categories}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                          {filteredCategories.slice(0, 12).map((cat) => (
                                                <button
                                                      key={cat.id}
                                                      onClick={() => handleCategoryClick(cat.id)}
                                                      className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${selectedCategoryId === cat.id
                                                            ? 'bg-primary text-primary-foreground border-primary'
                                                            : 'bg-background hover:bg-muted border-border'
                                                            }`}
                                                >
                                                      {locale === 'vi' ? cat.nameVi || cat.name : cat.nameEn || cat.name}
                                                </button>
                                          ))}
                                    </div>
                              </div>
                        </div>

                        {/* Search Suggestion - when typing but no results yet */}
                        {debouncedQuery && categories.length > 0 && (
                              <div className="border-b">
                                    {filteredCategories.slice(0, 5).map((cat) => (
                                          <button
                                                key={cat.id}
                                                onClick={() => {
                                                      setSelectedCategoryId(cat.id);
                                                }}
                                                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-muted/50 transition-colors text-left"
                                          >
                                                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                                                <span className="text-sm">
                                                      {t.searchIn} <span className="font-medium">{locale === 'vi' ? cat.nameVi || cat.name : cat.nameEn || cat.name}</span>
                                                </span>
                                          </button>
                                    ))}
                              </div>
                        )}

                        {/* Products List */}
                        <div>
                              {isLoadingProducts ? (
                                    // Loading skeleton
                                    <div className="divide-y">
                                          {Array.from({ length: 6 }).map((_, i) => (
                                                <div key={i} className="flex gap-3 p-3">
                                                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-muted animate-pulse" />
                                                      <div className="flex-1 space-y-2">
                                                            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                                                            <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
                                                            <div className="h-3 bg-muted rounded animate-pulse w-1/4" />
                                                      </div>
                                                </div>
                                          ))}
                                    </div>
                              ) : products.length > 0 ? (
                                    <div>
                                          {products.map((product) => (
                                                <ProductListItem key={product.id} product={product} locale={locale} />
                                          ))}
                                    </div>
                              ) : debouncedQuery || selectedCategoryId ? (
                                    <div className="text-center py-12 text-muted-foreground">
                                          {t.noResults}
                                    </div>
                              ) : (
                                    // Popular searches when no query
                                    <div className="px-4 py-3">
                                          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                                                <TrendingUp className="h-4 w-4" />
                                                {t.popularSearches}
                                          </h3>
                                          <div className="flex flex-wrap gap-2">
                                                {['ChatGPT Plus', 'Netflix', 'Spotify', 'Midjourney', 'Game Account'].map((term) => (
                                                      <button
                                                            key={term}
                                                            onClick={() => setSearchQuery(term)}
                                                            className="px-3 py-1.5 text-sm bg-muted/50 rounded-full hover:bg-muted transition-colors"
                                                      >
                                                            {term}
                                                      </button>
                                                ))}
                                          </div>
                                    </div>
                              )}
                        </div>
                  </div>
            </div>
      );
}
