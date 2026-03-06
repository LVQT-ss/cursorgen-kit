'use client';

import { useEffect, useState } from 'react';
import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronRight, Package, Wrench, Palette } from 'lucide-react';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import { ServiceOrderForm } from '@/components/features/services/ServiceOrderForm';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';
import { useRouteResolver } from '@/hooks/useRouteResolver';

const topSellingTexts = {
      vi: 'Sản phẩm bán chạy',
      en: 'Best Sellers',
};

export default function DomainPage() {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      // segments: [locale, domainSlug, ...]
      const domainSlug = segments[1] || '';
      const { locale, getSlug, getName, getDescription } = useRouteResolver();

      const { data: domainType, isLoading, error } = useQuery({
            queryKey: ['domain-type', 'slug', domainSlug],
            queryFn: async () => {
                  const res = await domainTypesApi.getBySlug(domainSlug);
                  return (res as any)?.data || res;
            },
            enabled: !!domainSlug,
            retry: 1,
      });

      if (isLoading) {
            return (
                  <div className="container py-8">
                        <div className="animate-pulse space-y-6">
                              <div className="h-10 w-64 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                              <div className="h-6 w-96 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(6)].map((_, i) => (
                                          <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                                    ))}
                              </div>
                        </div>
                  </div>
            );
      }

      if (error || !domainType) {
            notFound();
            return null;
      }

      const categories = domainType.categories || [];
      const domainIcon = domainType.code === 'ACCOUNT' ? Package
            : (domainType.code === 'SERVICE' || domainType.code === 'SOCIAL_SERVICE') ? Wrench
                  : Palette;
      const DomainIcon = domainIcon;

      return (
            <div className="container py-4 sm:py-8">
                  {/* Breadcrumb */}
                  <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-foreground font-medium">{getName(domainType)}</span>
                  </nav>

                  {/* Header */}
                  <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mb-8"
                  >
                        <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 rounded-xl bg-primary/10">
                                    <DomainIcon className="w-7 h-7 text-primary" />
                              </div>
                              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{getName(domainType)}</h1>
                        </div>
                        {domainType.description && (
                              <p className="text-muted-foreground text-sm sm:text-base ml-14">
                                    {domainType.description}
                              </p>
                        )}
                  </motion.div>

                  {/* WEBAPP: Embedded Service Order Form */}
                  {domainType.code === 'WEBAPP' && (
                        <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 }}
                              className="mb-8"
                        >
                              <ServiceOrderForm />
                        </motion.div>
                  )}

                  {/* Categories Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {categories.map((category: any, index: number) => {
                              // Count items from this category + all child categories
                              const directCount = (category._count?.products || 0) +
                                    (category._count?.services || 0) +
                                    (category._count?.skins || 0);
                              const childrenCount = (category.children || []).reduce((sum: number, child: any) => {
                                    return sum + (child._count?.products || 0) +
                                          (child._count?.services || 0) +
                                          (child._count?.skins || 0);
                              }, 0);
                              const itemCount = directCount + childrenCount;

                              return (
                                    <motion.div
                                          key={category.id}
                                          initial={{ opacity: 0, y: 20 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          transition={{ delay: index * 0.05 }}
                                    >
                                          <Link
                                                href={`/${domainSlug}/${getSlug(category)}`}
                                                className="block group"
                                          >
                                                <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/30 hover:-translate-y-1">
                                                      {category.image && (
                                                            <img
                                                                  src={category.image}
                                                                  alt={getName(category)}
                                                                  className="w-12 h-12 rounded-lg object-cover mb-3"
                                                            />
                                                      )}
                                                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                                                            {getName(category)}
                                                      </h3>
                                                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                                            {getDescription(category)}
                                                      </p>
                                                      <div className="flex items-center justify-between mt-4">
                                                            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                                                                  {itemCount} items
                                                            </span>
                                                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                                      </div>

                                                      {/* Children categories */}
                                                      {category.children && category.children.length > 0 && (
                                                            <div className="mt-3 pt-3 border-t border-border">
                                                                  <div className="flex flex-wrap gap-1.5">
                                                                        {category.children.slice(0, 4).map((child: any) => (
                                                                              <span key={child.id} className="text-xs bg-primary/5 text-primary px-2 py-0.5 rounded-md">
                                                                                    {getName(child)}
                                                                              </span>
                                                                        ))}
                                                                        {category.children.length > 4 && (
                                                                              <span className="text-xs text-muted-foreground">
                                                                                    +{category.children.length - 4} more
                                                                              </span>
                                                                        )}
                                                                  </div>
                                                            </div>
                                                      )}
                                                </div>
                                          </Link>
                                    </motion.div>
                              );
                        })}
                  </div>

                  {categories.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                              <DomainIcon className="w-16 h-16 text-muted-foreground/30 mb-4" />
                              <p className="text-lg font-medium text-muted-foreground">No categories yet</p>
                              <p className="text-sm text-muted-foreground/70 mt-1">Check back later for new items.</p>
                        </div>
                  )}

                  {/* Top Selling Products for this domain */}
                  <TopSellingProducts
                        domainCode={domainType.code}
                        title={topSellingTexts[locale as 'vi' | 'en'] || topSellingTexts.en}
                  />
            </div>
      );
}
