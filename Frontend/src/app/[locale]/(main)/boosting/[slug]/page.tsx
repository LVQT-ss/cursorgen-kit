'use client';

import { usePathname, notFound } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { categoriesApi } from '@/lib/api/categories.api';
import { useRouteResolver } from '@/hooks/useRouteResolver';
import { TopupForm } from '@/components/features/services/TopupForm';

/**
 * Boosting detail page at /boosting/[slug]
 * Tries the slug as a category (shows service listing) or service (shows TopupForm)
 */
export default function BoostingDetailPage() {
      const pathname = usePathname();
      const segments = pathname?.split('/').filter(Boolean) || [];
      const slug = segments[2] || '';
      const { locale, getName, getSlug } = useRouteResolver();

      // Try as category first
      const { data: category, isLoading: categoryLoading } = useQuery({
            queryKey: ['category', 'slug', slug],
            queryFn: async () => {
                  const res = await categoriesApi.getBySlug(slug);
                  return (res as any)?.data || res;
            },
            enabled: !!slug,
            retry: 0,
      });

      // Fetch services for category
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
            enabled: !!category?.id,
      });

      // Try as service if not a category
      const { data: service, isLoading: serviceLoading } = useQuery({
            queryKey: ['service', 'slug', slug],
            queryFn: async () => {
                  const { apiClient } = await import('@/lib/api/client');
                  const res = await apiClient.get(`/topup/services/slug/${slug}`);
                  return (res as any)?.data || res;
            },
            enabled: !!slug && !category && !categoryLoading,
            retry: 0,
      });

      if (categoryLoading || serviceLoading) {
            return (
                  <div className="container py-8">
                        <div className="animate-pulse space-y-6">
                              <div className="h-10 w-64 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {[...Array(4)].map((_, i) => (
                                          <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                                    ))}
                              </div>
                        </div>
                  </div>
            );
      }

      // Category found — show services listing
      if (category && category.id) {
            return (
                  <div className="container py-4 sm:py-8">
                        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 flex-wrap">
                              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                              <ChevronRight className="w-4 h-4" />
                              <Link href="/services" className="hover:text-foreground transition-colors">Services</Link>
                              <ChevronRight className="w-4 h-4" />
                              <span className="text-foreground font-medium">{getName(category)}</span>
                        </nav>
                        <h1 className="text-2xl sm:text-3xl font-bold mb-6">{getName(category)}</h1>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {servicesLoading ? (
                                    [...Array(4)].map((_, i) => (
                                          <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
                                    ))
                              ) : (services || []).length > 0 ? (
                                    (services || []).map((svc: any) => (
                                          <Link key={svc.id} href={`/services/${getSlug(category)}/${getSlug(svc)}`} className="block group">
                                                <div className="rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                                                      {svc.image && (
                                                            <div className="aspect-video bg-muted overflow-hidden">
                                                                  <img src={svc.image} alt={getName(svc)} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                                            </div>
                                                      )}
                                                      <div className="p-4">
                                                            <h3 className="font-semibold group-hover:text-primary transition-colors">{getName(svc)}</h3>
                                                      </div>
                                                </div>
                                          </Link>
                                    ))
                              ) : (
                                    <p className="text-muted-foreground col-span-full text-center py-12">No services available</p>
                              )}
                        </div>
                  </div>
            );
      }

      // Service found — show TopupForm
      if (service && service.id) {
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
                        <div className="mt-6">
                              <TopupForm service={service} />
                        </div>
                  </div>
            );
      }

      notFound();
      return null;
}
