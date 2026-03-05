'use client';

import { memo } from 'react';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useLocale } from 'next-intl';
import { Gamepad2, Bot, Palette, Music, ShieldCheck, GraduationCap, Tv, Wrench, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

/* ─── Domain config: gradient + icon + link ─── */
const DOMAIN_CONFIG: Record<string, {
      icon: any;
      gradient: string;
      glow: string;
      border: string;
}> = {
      ACCOUNT: {
            icon: Gamepad2,
            gradient: 'from-indigo-600/80 via-blue-700/60 to-purple-800/80',
            glow: 'shadow-indigo-500/20',
            border: 'border-indigo-500/30',
      },
      DIGITAL_SERVICE: {
            icon: Sparkles,
            gradient: 'from-violet-600/80 via-purple-700/60 to-fuchsia-800/80',
            glow: 'shadow-violet-500/20',
            border: 'border-violet-500/30',
      },
      SERVICE: {
            icon: Wrench,
            gradient: 'from-emerald-600/80 via-teal-700/60 to-cyan-800/80',
            glow: 'shadow-emerald-500/20',
            border: 'border-emerald-500/30',
      },
      SOCIAL_SERVICE: {
            icon: Tv,
            gradient: 'from-pink-600/80 via-rose-700/60 to-red-800/80',
            glow: 'shadow-pink-500/20',
            border: 'border-pink-500/30',
      },
      WEBAPP: {
            icon: Bot,
            gradient: 'from-sky-600/80 via-blue-700/60 to-indigo-800/80',
            glow: 'shadow-sky-500/20',
            border: 'border-sky-500/30',
      },
};

/* ─── Category-specific overrides for visual variety ─── */
const CATEGORY_OVERRIDES: Record<string, { icon: any; gradient: string; glow: string; border: string; bgImage: string }> = {
      'tai-khoan-ai': { icon: Bot, gradient: 'from-emerald-500/80 via-green-600/60 to-teal-700/80', glow: 'shadow-emerald-500/20', border: 'border-emerald-500/30', bgImage: '/images/bento/ai-tools.png' },
      'cong-cu-ban-quyen': { icon: Palette, gradient: 'from-purple-500/80 via-fuchsia-600/60 to-pink-700/80', glow: 'shadow-purple-500/20', border: 'border-purple-500/30', bgImage: '/images/bento/design-tools.png' },
      'tai-khoan-streaming': { icon: Music, gradient: 'from-red-500/80 via-rose-600/60 to-orange-700/80', glow: 'shadow-red-500/20', border: 'border-red-500/30', bgImage: '/images/bento/streaming.png' },
      'vpn-bao-mat': { icon: ShieldCheck, gradient: 'from-blue-500/80 via-cyan-600/60 to-sky-700/80', glow: 'shadow-blue-500/20', border: 'border-blue-500/30', bgImage: '/images/bento/vpn.png' },
      'tai-khoan-giao-duc': { icon: GraduationCap, gradient: 'from-amber-500/80 via-orange-600/60 to-yellow-700/80', glow: 'shadow-amber-500/20', border: 'border-amber-500/30', bgImage: '/images/bento/education.png' },
};

interface BentoItem {
      id: string;
      name: string;
      slug: string;
      domainSlug: string;
      productCount: number;
      icon: any;
      gradient: string;
      glow: string;
      border: string;
      bgImage?: string;
      large?: boolean;
}

function BentoGridSkeleton() {
      return (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                  <div className="col-span-2 row-span-2">
                        <Skeleton className="w-full h-full min-h-[200px] rounded-2xl" />
                  </div>
                  {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-[96px] rounded-2xl" />
                  ))}
            </div>
      );
}

export const BentoGrid = memo(function BentoGrid() {
      const locale = useLocale() as 'vi' | 'en';

      const items = useLiveQuery(async () => {
            if (!db) return null;

            const [allProducts, allCategories] = await Promise.all([
                  db.products.toArray(),
                  db.categories.toArray(),
            ]);

            // Count products per category (parent products only)
            const parentProducts = allProducts.filter(p => !p.parentProductId);
            const countByCat = new Map<string, number>();
            for (const p of parentProducts) {
                  countByCat.set(p.categoryId, (countByCat.get(p.categoryId) || 0) + 1);
            }

            // Group categories by domain and get counts
            const domainCounts = new Map<string, number>();
            const catsByDomain = new Map<string, any[]>();

            for (const cat of allCategories) {
                  const domainCode = (cat as any).domainType?.code;
                  if (!domainCode || domainCode === 'SKIN' || domainCode === 'GIFTCARD') continue;
                  if (!(cat as any).isActive && (cat as any).isActive !== undefined) continue;

                  const catCount = countByCat.get(cat.id) || 0;
                  domainCounts.set(domainCode, (domainCounts.get(domainCode) || 0) + catCount);

                  if (!catsByDomain.has(domainCode)) catsByDomain.set(domainCode, []);
                  catsByDomain.get(domainCode)!.push({ ...cat, productCount: catCount });
            }

            // Build bento items - one per important category
            const result: BentoItem[] = [];

            // Find the category with most products for the large card
            const steamCats = allCategories.filter((c: any) =>
                  (c.slugVi || '').startsWith('steam-') && (c as any).domainType?.code === 'ACCOUNT'
            );
            const steamCount = steamCats.reduce((sum, c) => sum + (countByCat.get(c.id) || 0), 0);

            // Large: Game Steam (combine all steam-* categories)
            if (steamCount > 0) {
                  result.push({
                        id: 'game-steam',
                        name: locale === 'vi' ? 'Game Steam' : 'Steam Games',
                        slug: 'tai-khoan',
                        domainSlug: locale === 'vi' ? 'tai-khoan' : 'accounts',
                        productCount: steamCount,
                        icon: Gamepad2,
                        gradient: 'from-indigo-600/90 via-blue-800/70 to-slate-900/90',
                        glow: 'shadow-indigo-500/30',
                        border: 'border-indigo-400/40',
                        bgImage: '/images/bento/game-steam.png',
                        large: true,
                  });
            }

            // Important categories to show
            const importantSlugs = [
                  'tai-khoan-ai',
                  'cong-cu-ban-quyen',
                  'tai-khoan-streaming',
                  'vpn-bao-mat',
                  'tai-khoan-giao-duc',
            ];

            for (const slugVi of importantSlugs) {
                  const cat = allCategories.find((c: any) => c.slugVi === slugVi) as any;
                  if (!cat) continue;

                  const override = CATEGORY_OVERRIDES[slugVi];
                  const domainConfig = DOMAIN_CONFIG[cat.domainType?.code || ''] || DOMAIN_CONFIG.DIGITAL_SERVICE;
                  const config = override || domainConfig;

                  // Count = products in this cat + its children
                  const childCats = allCategories.filter((c: any) => c.parentId === cat.id);
                  const totalCount = [cat.id, ...childCats.map(c => c.id)]
                        .reduce((sum, id) => sum + (countByCat.get(id) || 0), 0);

                  result.push({
                        id: cat.id,
                        name: locale === 'vi' ? (cat.nameVi || cat.name) : (cat.nameEn || cat.name),
                        slug: locale === 'vi' ? (cat.slugVi || cat.slug) : (cat.slugEn || cat.slug),
                        domainSlug: locale === 'vi'
                              ? (cat.domainType?.slugVi || cat.domainType?.slugEn || '')
                              : (cat.domainType?.slugEn || cat.domainType?.slugVi || ''),
                        productCount: totalCount,
                        icon: config.icon,
                        gradient: config.gradient,
                        glow: config.glow,
                        border: config.border,
                        bgImage: (config as any).bgImage,
                  });
            }

            return result;
      }, [locale]);

      if (!items) return <BentoGridSkeleton />;
      if (items.length === 0) return null;

      const large = items.find(i => i.large);
      const small = items.filter(i => !i.large);

      return (
            <section className="w-full px-4 md:px-6 py-6">
                  <div className="container">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 auto-rows-[100px] sm:auto-rows-[110px]">
                              {/* Large card — Game Steam (1 col, 3 rows on desktop) */}
                              {large && (
                                    <Link
                                          href={`/${large.domainSlug}`}
                                          className={`
                                        group relative col-span-2 md:col-span-1 row-span-2 md:row-span-3 rounded-2xl overflow-hidden
                                        bg-gradient-to-br ${large.gradient}
                                        border ${large.border}
                                        shadow-lg ${large.glow}
                                        hover:shadow-xl hover:scale-[1.01] transition-all duration-300
                                        backdrop-blur-sm
                                    `}
                                    >
                                          {/* Background image */}
                                          {large.bgImage && (
                                                <img
                                                      src={large.bgImage}
                                                      alt=""
                                                      className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-500"
                                                />
                                          )}

                                          {/* Dark gradient overlay for text readability */}
                                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                                          {/* Noise texture overlay */}
                                          <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4xNSIvPjwvc3ZnPg==')]" />

                                          {/* Glow orb */}
                                          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors duration-500" />

                                          <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-6">
                                                <div>
                                                      <large.icon className="w-8 h-8 sm:w-10 sm:h-10 text-white/80 mb-3" />
                                                      <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                                                            {large.name}
                                                      </h3>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                      <span className="text-sm font-medium text-white/60 bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm">
                                                            {large.productCount}+ {locale === 'vi' ? 'sản phẩm' : 'products'}
                                                      </span>
                                                      <span className="text-white/40 text-sm group-hover:text-white/70 transition-colors">
                                                            →
                                                      </span>
                                                </div>
                                          </div>
                                    </Link>
                              )}

                              {/* Small cards — AI, Design, Streaming, VPN, Education */}
                              {small.map((item, idx) => (
                                    <Link
                                          key={item.id}
                                          href={`/${item.domainSlug}/${item.slug}`}
                                          className={`
                                        group relative rounded-2xl overflow-hidden
                                        bg-gradient-to-br ${item.gradient}
                                        border ${item.border}
                                        shadow-md ${item.glow}
                                        hover:shadow-lg hover:scale-[1.02] transition-all duration-300
                                        backdrop-blur-sm
                                        ${idx === small.length - 1 && small.length % 2 !== 0 ? 'col-span-2 md:col-span-2' : ''}
                                    `}
                                    >
                                          {/* Background image */}
                                          {item.bgImage && (
                                                <img
                                                      src={item.bgImage}
                                                      alt=""
                                                      className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-35 transition-opacity duration-500"
                                                />
                                          )}

                                          {/* Dark gradient overlay */}
                                          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />

                                          {/* Noise */}
                                          <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjMwMCIgaGVpZ2h0PSIzMDAiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4xNSIvPjwvc3ZnPg==')]" />

                                          {/* Glow orb */}
                                          <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors duration-500" />

                                          <div className="relative z-10 h-full flex flex-col justify-between p-3 sm:p-4">
                                                <div className="flex items-center gap-2">
                                                      <item.icon className="w-5 h-5 text-white/80" />
                                                      <h3 className="text-sm sm:text-base font-bold text-white tracking-tight line-clamp-1">
                                                            {item.name}
                                                      </h3>
                                                </div>
                                                <span className="text-xs font-medium text-white/50 bg-white/10 px-2 py-0.5 rounded-full backdrop-blur-sm w-fit">
                                                      {item.productCount} {locale === 'vi' ? 'sản phẩm' : 'products'}
                                                </span>
                                          </div>
                                    </Link>
                              ))}
                        </div>
                  </div>
            </section>
      );
});
