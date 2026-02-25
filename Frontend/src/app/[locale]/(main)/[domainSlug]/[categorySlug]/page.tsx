'use client';

import { Suspense, useState, useMemo } from 'react';
import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { FilterDrawer } from '@/components/features/product/FilterDrawer';
import { useRouteResolver } from '@/hooks/useRouteResolver';

export default function CategoryPage() {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      const domainSlug = segments[1] || '';
      const categorySlug = segments[2] || '';
      const { locale, getName, getSlug } = useRouteResolver();

      // ---- Filter State ----
      const [selectedGenreIds, setSelectedGenreIds] = useState<string[]>([]);
      const [sortBy, setSortBy] = useState<string>('newest');
      const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000000]);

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
      const { data: category, isLoading: categoryLoading, error: categoryError } = useQuery({
            queryKey: ['category', 'slug', categorySlug],
            queryFn: async () => {
                  const res = await categoriesApi.getBySlug(categorySlug);
                  return (res as any)?.data || res;
            },
            enabled: !!categorySlug,
            retry: 1,
      });

      // Fetch products with filters
      const { data: products, isLoading: productsLoading } = useCachedProducts({
            categoryId: selectedGenreIds.length === 0 ? category?.id : undefined,
            categoryIds: selectedGenreIds.length > 0 ? selectedGenreIds : undefined,
            minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
            maxPrice: priceRange[1] < 10000000 ? priceRange[1] : undefined,
            sort: sortBy as any,
            page: 1,
      });

      // Fetch services for this category (SERVICE domain)
      const { data: services, isLoading: servicesLoading } = useQuery({
            queryKey: ['services', 'category', category?.id],
            queryFn: async () => {
                  const { apiClient } = await import('@/lib/api/client');
                  const res = await apiClient.get('/topup/services', {
                        params: { categoryId: category?.id },
                  });
                  const data = (res as any)?.data || res;
                  return Array.isArray(data) ? data : (data?.data || []);
            },
            enabled: !!category?.id && domainType?.code === 'SERVICE',
      });

      // Fetch skins for this category (SKIN domain)
      const { data: skins, isLoading: skinsLoading } = useQuery({
            queryKey: ['skins', 'category', category?.id],
            queryFn: async () => {
                  const { apiClient } = await import('@/lib/api/client');
                  const res = await apiClient.get('/skins', {
                        params: { categoryId: category?.id },
                  });
                  const data = (res as any)?.data || res;
                  return Array.isArray(data) ? data : (data?.data || []);
            },
            enabled: !!category?.id && domainType?.code === 'SKIN',
      });

      if (categoryLoading) {
            return (
                  <div className="container py-8">
                        <div className="animate-pulse space-y-6">
                              <div className="h-10 w-64 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {[...Array(8)].map((_, i) => (
                                          <div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                                    ))}
                              </div>
                        </div>
                  </div>
            );
      }

      if (categoryError || !category) {
            notFound();
            return null;
      }

      const domainCode = domainType?.code || category?.domainType?.code;
      const subCategories: any[] = category.children || [];

      // Normalize product data
      const productList = Array.isArray(products)
            ? products
            : (Array.isArray((products as any)?.data)
                  ? (products as any).data
                  : ((products as any)?.data?.data || []));

      // Active filter count for badge
      const activeFilterCount =
            selectedGenreIds.length +
            (sortBy !== 'newest' ? 1 : 0) +
            (priceRange[0] > 0 || priceRange[1] < 10000000 ? 1 : 0);

      const handleFilterReset = () => {
            setSelectedGenreIds([]);
            setSortBy('newest');
            setPriceRange([0, 10000000]);
      };

      return (
            <div className="container py-4 sm:py-8">
                  {/* Breadcrumb */}
                  <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 flex-wrap">
                        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link href={`/${domainSlug}`} className="hover:text-foreground transition-colors">
                              {getName(domainType)}
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-foreground font-medium">{getName(category)}</span>
                  </nav>

                  {/* Header + Filter Button + Sort (inline) */}
                  <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex flex-col gap-4 mb-6"
                  >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div>
                                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                          {getName(category)}
                                    </h1>
                                    {category.descriptionVi && (
                                          <p className="text-muted-foreground text-sm sm:text-base mt-1">
                                                {locale === 'vi' ? category.descriptionVi : (category.descriptionEn || category.descriptionVi)}
                                          </p>
                                    )}
                              </div>

                              {/* Filter + Sort row */}
                              {domainCode === 'ACCOUNT' && (
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                          {/* Product count */}
                                          <span className="text-sm text-muted-foreground hidden sm:inline">
                                                {productList.length} {locale === 'vi' ? 'sản phẩm' : 'products'}
                                          </span>

                                          {/* Filter Drawer */}
                                          <Suspense fallback={null}>
                                                <FilterDrawer
                                                      subCategories={subCategories}
                                                      selectedGenreIds={selectedGenreIds}
                                                      onGenreIdsChange={setSelectedGenreIds}
                                                      sortBy={sortBy}
                                                      onSortChange={setSortBy}
                                                      priceRange={priceRange}
                                                      onPriceRangeChange={setPriceRange}
                                                      onFilterReset={handleFilterReset}
                                                      activeFilterCount={activeFilterCount}
                                                />
                                          </Suspense>
                                    </div>
                              )}
                        </div>

                        {/* Active Filter Tags (shown below header) */}
                        {domainCode === 'ACCOUNT' && activeFilterCount > 0 && (
                              <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="flex flex-wrap gap-2 items-center"
                              >
                                    {selectedGenreIds.map(id => {
                                          const sub = subCategories.find((s: any) => s.id === id);
                                          if (!sub) return null;
                                          return (
                                                <span
                                                      key={id}
                                                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                                                >
                                                      {getName(sub)}
                                                      <button
                                                            onClick={() => setSelectedGenreIds(prev => prev.filter(i => i !== id))}
                                                            className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
                                                      >
                                                            <span className="sr-only">Remove</span>
                                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                      </button>
                                                </span>
                                          );
                                    })}
                                    {sortBy !== 'newest' && (
                                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                                {sortBy === 'oldest' ? (locale === 'vi' ? 'Cũ nhất' : 'Oldest') :
                                                      sortBy === 'price-asc' ? (locale === 'vi' ? 'Giá tăng' : 'Price ↑') :
                                                            sortBy === 'price-desc' ? (locale === 'vi' ? 'Giá giảm' : 'Price ↓') :
                                                                  (locale === 'vi' ? 'Đánh giá' : 'Rating')}
                                                <button
                                                      onClick={() => setSortBy('newest')}
                                                      className="hover:bg-blue-100 dark:hover:bg-blue-900 rounded-full p-0.5 transition-colors"
                                                >
                                                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                      </svg>
                                                </button>
                                          </span>
                                    )}
                                    {(priceRange[0] > 0 || priceRange[1] < 10000000) && (
                                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800">
                                                {new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(priceRange[0])} - {new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(priceRange[1])}đ
                                                <button
                                                      onClick={() => setPriceRange([0, 10000000])}
                                                      className="hover:bg-green-100 dark:hover:bg-green-900 rounded-full p-0.5 transition-colors"
                                                >
                                                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                      </svg>
                                                </button>
                                          </span>
                                    )}
                                    <button
                                          onClick={handleFilterReset}
                                          className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
                                    >
                                          {locale === 'vi' ? 'Xóa tất cả' : 'Clear all'}
                                    </button>
                              </motion.div>
                        )}
                  </motion.div>

                  {/* Content based on domain type */}
                  <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                  >
                        {/* ACCOUNT domain: Show products */}
                        {domainCode === 'ACCOUNT' && (
                              <ProductGrid products={productList} isLoading={productsLoading} />
                        )}

                        {/* SERVICE domain: Show services */}
                        {domainCode === 'SERVICE' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {servicesLoading ? (
                                          [...Array(6)].map((_, i) => (
                                                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                                          ))
                                    ) : (services || []).length > 0 ? (
                                          (services || []).map((service: any) => (
                                                <Link
                                                      key={service.id}
                                                      href={`/${domainSlug}/${categorySlug}/${getSlug(service)}`}
                                                      className="block group"
                                                >
                                                      <div className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1">
                                                            {service.image && (
                                                                  <div className="aspect-video bg-muted overflow-hidden">
                                                                        <img
                                                                              src={service.image}
                                                                              alt={getName(service)}
                                                                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                                        />
                                                                  </div>
                                                            )}
                                                            <div className="p-4">
                                                                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                                                                        {getName(service)}
                                                                  </h3>
                                                                  <p className="text-sm text-muted-foreground mt-1">
                                                                        {service.pricingOptions?.length || 0} options available
                                                                  </p>
                                                            </div>
                                                      </div>
                                                </Link>
                                          ))
                                    ) : (
                                          <div className="col-span-full text-center py-12 text-muted-foreground">
                                                No services available in this category yet.
                                          </div>
                                    )}
                              </div>
                        )}

                        {/* SKIN domain: Show skins */}
                        {domainCode === 'SKIN' && (
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {skinsLoading ? (
                                          [...Array(10)].map((_, i) => (
                                                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                                          ))
                                    ) : (skins || []).length > 0 ? (
                                          (skins || []).map((skin: any) => (
                                                <div
                                                      key={skin.id}
                                                      className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30"
                                                >
                                                      {skin.image && (
                                                            <div className="aspect-square bg-muted overflow-hidden">
                                                                  <img
                                                                        src={skin.image}
                                                                        alt={skin.name}
                                                                        className="w-full h-full object-cover"
                                                                  />
                                                            </div>
                                                      )}
                                                      <div className="p-3">
                                                            <h3 className="font-medium text-sm truncate">{skin.name}</h3>
                                                            <p className="text-xs text-muted-foreground">{skin.weapon} · {skin.exterior}</p>
                                                            <p className="text-sm font-bold mt-1 text-primary">
                                                                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(skin.price)}
                                                            </p>
                                                      </div>
                                                </div>
                                          ))
                                    ) : (
                                          <div className="col-span-full text-center py-12 text-muted-foreground">
                                                No skins available in this category yet.
                                          </div>
                                    )}
                              </div>
                        )}
                  </motion.div>
            </div>
      );
}
