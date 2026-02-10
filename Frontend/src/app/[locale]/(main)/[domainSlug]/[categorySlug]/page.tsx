'use client';

import { Suspense } from 'react';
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
      // segments: [locale, domainSlug, categorySlug, ...]
      const domainSlug = segments[1] || '';
      const categorySlug = segments[2] || '';
      const { locale, getName, getSlug } = useRouteResolver();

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

      // Fetch products for this category (ACCOUNT domain)
      const { data: products, isLoading: productsLoading } = useCachedProducts({
            categoryId: category?.id,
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

      // Normalize product data
      const productList = Array.isArray(products)
            ? products
            : (Array.isArray((products as any)?.data)
                  ? (products as any).data
                  : ((products as any)?.data?.data || []));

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

                  {/* Header */}
                  <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
                  >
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
                        {domainCode === 'ACCOUNT' && (
                              <Suspense fallback={null}>
                                    <FilterDrawer />
                              </Suspense>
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
