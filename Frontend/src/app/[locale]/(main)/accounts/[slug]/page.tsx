'use client';

import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories.api';
import { ProductPageContent } from './ProductPageContent';
import CategoryPage from '@/app/[locale]/(main)/[domainSlug]/[categorySlug]/page';

/**
 * Smart resolver for /accounts/[slug]
 * 
 * This slug could be either:
 * - A CATEGORY slug (e.g., "game-accounts") → show category listing
 * - A PRODUCT slug (e.g., "chatgpt-plus") → show product detail
 * 
 * We try category first, then fall back to product.
 */
export default function AccountSlugPage() {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      const slug = segments[2] || '';

      // First, try to resolve as a category
      const { data: category, isLoading: categoryLoading, error: categoryError } = useQuery({
            queryKey: ['category', 'slug', slug],
            queryFn: async () => {
                  const res = await categoriesApi.getBySlug(slug);
                  return (res as any)?.data || res;
            },
            enabled: !!slug,
            retry: 0, // Don't retry — if not a category, try as product
      });

      // If category found → render category page
      if (category && category.id) {
            return <CategoryPage />;
      }

      // If category loading, show skeleton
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

      // Category not found → try as product
      return <ProductPageContent slug={slug} />;
}
