'use client';

import { Suspense, useState, useMemo } from 'react';
import { usePathname, notFound, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronRight, Check, Star, Zap, Clock, Shield, MessageCircle, ArrowRight } from 'lucide-react';
import { categoriesApi } from '@/lib/api/categories.api';
import { domainTypesApi } from '@/lib/api/domain-types.api';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import { ProductGrid } from '@/components/features/product/ProductGrid';
import { FilterDrawer } from '@/components/features/product/FilterDrawer';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';
import { CrossDomainPromotion } from '@/components/features/product/CrossDomainPromotion';
import { useRouteResolver } from '@/hooks/useRouteResolver';
import { Button } from '@/components/ui/button';

export default function CategoryPage() {
      const pathname = usePathname();
      const router = useRouter();
      const segments = pathname?.split('/').filter(Boolean) || [];
      const domainSlug = segments[1] || '';
      const categorySlug = segments[2] || '';
      const { locale, getName, getSlug, getDescription } = useRouteResolver();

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

      // Fetch services for this category (SERVICE or WEBAPP domain)
      const domainCode = domainType?.code || category?.domainType?.code;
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
            enabled: !!category?.id && (domainCode === 'SERVICE' || domainCode === 'WEBAPP'),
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
            enabled: !!category?.id && domainCode === 'SKIN',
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

      const formatPrice = (price: number) =>
            new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

      // ─── WEBAPP DOMAIN: Beautiful Service Detail Page ───
      if (domainCode === 'WEBAPP') {
            const service = (services || [])[0]; // Each category has 1 main service
            const pricingOptions = service?.pricingOptions || [];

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

                        {/* Hero Section */}
                        <motion.div
                              initial={{ opacity: 0, y: -20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.5 }}
                              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-700 p-8 sm:p-12 mb-10"
                        >
                              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTMwVjBoLTEydjRoMTJ6TTI0IDI0aDEydi0ySDI0djJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
                              <div className="relative z-10">
                                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
                                          {getName(service || category)}
                                    </h1>
                                    <p className="text-cyan-100 text-base sm:text-lg max-w-2xl mb-6">
                                          {getDescription(category)}
                                    </p>
                                    <div className="flex flex-wrap gap-3">
                                          {[
                                                { icon: Zap, text: locale === 'vi' ? 'Giao hàng nhanh' : 'Fast Delivery' },
                                                { icon: Shield, text: locale === 'vi' ? 'Bảo hành code' : 'Code Warranty' },
                                                { icon: Clock, text: locale === 'vi' ? 'Hỗ trợ 24/7' : '24/7 Support' },
                                                { icon: Star, text: locale === 'vi' ? 'Đội ngũ chuyên nghiệp' : 'Professional Team' },
                                          ].map((item, i) => (
                                                <div key={i} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-white text-sm">
                                                      <item.icon className="w-4 h-4" />
                                                      <span>{item.text}</span>
                                                </div>
                                          ))}
                                    </div>
                              </div>
                        </motion.div>

                        {/* Instructions / How it works */}
                        {service && (service.instructionsVi || service.instructionsEn) && (
                              <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="mb-10 p-6 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800"
                              >
                                    <h2 className="text-lg font-bold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                                          <MessageCircle className="w-5 h-5" />
                                          {locale === 'vi' ? '📋 Quy trình đặt dịch vụ' : '📋 How to Order'}
                                    </h2>
                                    <p className="text-blue-700 dark:text-blue-300 text-sm whitespace-pre-line leading-relaxed">
                                          {locale === 'vi' ? service.instructionsVi : service.instructionsEn}
                                    </p>
                              </motion.div>
                        )}

                        {/* Pricing Section */}
                        <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 }}
                              className="mb-10"
                        >
                              <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2">
                                    {locale === 'vi' ? '💰 Bảng Giá Dịch Vụ' : '💰 Service Pricing'}
                              </h2>
                              <p className="text-center text-muted-foreground mb-8">
                                    {locale === 'vi'
                                          ? 'Chọn gói phù hợp với nhu cầu của bạn'
                                          : 'Choose the package that fits your needs'}
                              </p>

                              {servicesLoading ? (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                          {[...Array(3)].map((_, i) => (
                                                <div key={i} className="h-96 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />
                                          ))}
                                    </div>
                              ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                          {pricingOptions.map((pkg: any, index: number) => {
                                                const pkgName = locale === 'vi' ? (pkg.nameVi || pkg.name) : pkg.name;
                                                const features: string[] = locale === 'vi'
                                                      ? (pkg.features || [])
                                                      : (pkg.featuresEn || pkg.features || []);
                                                const isPopular = index === 1; // Middle tier is "popular"

                                                return (
                                                      <motion.div
                                                            key={pkg.id}
                                                            initial={{ opacity: 0, y: 30 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: 0.3 + index * 0.1 }}
                                                            className={`relative rounded-2xl border-2 p-6 sm:p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${isPopular
                                                                        ? 'border-primary bg-primary/[0.02] shadow-lg scale-[1.02]'
                                                                        : 'border-border bg-card hover:border-primary/50'
                                                                  }`}
                                                      >
                                                            {/* Popular badge */}
                                                            {isPopular && (
                                                                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-lg">
                                                                        🔥 {locale === 'vi' ? 'PHỔ BIẾN NHẤT' : 'MOST POPULAR'}
                                                                  </div>
                                                            )}

                                                            {/* Package name */}
                                                            <h3 className="text-xl font-bold mb-4">{pkgName}</h3>

                                                            {/* Price */}
                                                            <div className="mb-6">
                                                                  <div className="text-3xl sm:text-4xl font-extrabold text-primary">
                                                                        {formatPrice(pkg.price)}
                                                                  </div>
                                                                  {pkg.priceUsd && (
                                                                        <p className="text-sm text-muted-foreground mt-1">
                                                                              ≈ ${pkg.priceUsd} USD
                                                                        </p>
                                                                  )}
                                                                  {pkg.period && (
                                                                        <p className="text-xs text-muted-foreground mt-1">
                                                                              / {pkg.period === 'monthly'
                                                                                    ? (locale === 'vi' ? 'tháng' : 'month')
                                                                                    : pkg.period}
                                                                        </p>
                                                                  )}
                                                            </div>

                                                            {/* Features */}
                                                            <ul className="space-y-3 mb-8">
                                                                  {features.map((feature: string, i: number) => (
                                                                        <li key={i} className="flex items-start gap-3 text-sm">
                                                                              <div className="mt-0.5 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                                                                                    <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                                                                              </div>
                                                                              <span className="text-muted-foreground">{feature}</span>
                                                                        </li>
                                                                  ))}
                                                            </ul>

                                                            {/* CTA */}
                                                            <Button
                                                                  className="w-full group"
                                                                  size="lg"
                                                                  variant={isPopular ? 'default' : 'outline'}
                                                                  onClick={() => {
                                                                        if (service) {
                                                                              const serviceSlug = locale === 'vi' ? service.slugVi : service.slugEn;
                                                                              router.push(`/topup/${serviceSlug}`);
                                                                        }
                                                                  }}
                                                            >
                                                                  {locale === 'vi' ? 'Đặt dịch vụ ngay' : 'Order Now'}
                                                                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                                            </Button>
                                                      </motion.div>
                                                );
                                          })}
                                    </div>
                              )}
                        </motion.div>

                        {/* Why Choose Us */}
                        <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.5 }}
                              className="mb-10"
                        >
                              <h2 className="text-2xl font-bold text-center mb-8">
                                    {locale === 'vi' ? '✨ Tại sao chọn chúng tôi?' : '✨ Why Choose Us?'}
                              </h2>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {[
                                          {
                                                emoji: '🚀',
                                                titleVi: 'Giao hàng nhanh',
                                                titleEn: 'Fast Delivery',
                                                descVi: 'Bàn giao đúng deadline cam kết, không trễ hẹn',
                                                descEn: 'On-time delivery as committed, never late',
                                          },
                                          {
                                                emoji: '💎',
                                                titleVi: 'Chất lượng cao',
                                                titleEn: 'Premium Quality',
                                                descVi: 'Code sạch, tối ưu, theo tiêu chuẩn quốc tế',
                                                descEn: 'Clean, optimized code following international standards',
                                          },
                                          {
                                                emoji: '🔒',
                                                titleVi: 'Bảo hành miễn phí',
                                                titleEn: 'Free Warranty',
                                                descVi: 'Hỗ trợ sửa lỗi miễn phí trong thời gian bảo hành',
                                                descEn: 'Free bug fixes during warranty period',
                                          },
                                          {
                                                emoji: '💬',
                                                titleVi: 'Hỗ trợ 24/7',
                                                titleEn: '24/7 Support',
                                                descVi: 'Đội ngũ hỗ trợ luôn sẵn sàng giúp đỡ bạn',
                                                descEn: 'Support team always ready to help you',
                                          },
                                    ].map((item, index) => (
                                          <motion.div
                                                key={index}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.6 + index * 0.05 }}
                                                className="text-center p-6 rounded-xl border border-border bg-card hover:shadow-md transition-shadow"
                                          >
                                                <div className="text-4xl mb-3">{item.emoji}</div>
                                                <h3 className="font-bold mb-1.5">
                                                      {locale === 'vi' ? item.titleVi : item.titleEn}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                      {locale === 'vi' ? item.descVi : item.descEn}
                                                </p>
                                          </motion.div>
                                    ))}
                              </div>
                        </motion.div>

                        {/* CTA Bottom */}
                        <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.7 }}
                              className="text-center py-8 px-6 rounded-2xl bg-gradient-to-r from-cyan-50 via-blue-50 to-indigo-50 dark:from-cyan-950/30 dark:via-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800"
                        >
                              <h2 className="text-xl sm:text-2xl font-bold mb-2">
                                    {locale === 'vi' ? '🎯 Bạn cần tư vấn thêm?' : '🎯 Need More Consultation?'}
                              </h2>
                              <p className="text-muted-foreground mb-4">
                                    {locale === 'vi'
                                          ? 'Liên hệ để được tư vấn MIỄN PHÍ và nhận báo giá chi tiết'
                                          : 'Contact us for FREE consultation and detailed quotation'}
                              </p>
                              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Button size="lg" className="group" onClick={() => router.push('/support/chat')}>
                                          <MessageCircle className="w-4 h-4 mr-2" />
                                          {locale === 'vi' ? 'Chat với chúng tôi' : 'Chat with Us'}
                                    </Button>
                                    <Button size="lg" variant="outline" onClick={() => router.push('/contact')}>
                                          {locale === 'vi' ? 'Liên hệ tư vấn' : 'Contact Us'}
                                    </Button>
                              </div>
                        </motion.div>
                  </div>
            );
      }

      // ─── NON-WEBAPP DOMAINS (original logic) ───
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

                  {/* Top Selling in this category - shown above product grid */}
                  {domainCode && (
                        <div className="mb-6">
                              <TopSellingProducts
                                    domainCode={domainCode}
                                    categorySlug={categorySlug}
                                    title={locale === 'vi' ? 'Bán chạy trong danh mục này' : 'Best Sellers in This Category'}
                                    limit={10}
                              />
                        </div>
                  )}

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

                  {/* Cross-domain promotion */}
                  {domainCode && (
                        <CrossDomainPromotion currentDomainCode={domainCode} limit={5} />
                  )}
            </div>
      );
}
