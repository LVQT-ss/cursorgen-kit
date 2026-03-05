'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X, SlidersHorizontal, ChevronDown, ChevronRight, ArrowLeft, TrendingUp } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { useCachedProducts } from '@/hooks/useCachedProducts';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

// ─── i18n ────────────────────────────────────────────────────────────────────
const t = {
      vi: {
            searchPlaceholder: 'Tìm kiếm sản phẩm...',
            allProducts: 'Tất cả sản phẩm',
            categories: 'Danh mục',
            filter: 'Bộ lọc',
            sort: 'Sắp xếp',
            sortNewest: 'Mới nhất',
            sortBestSelling: 'Bán chạy',
            sortPriceAsc: 'Giá tăng dần',
            sortPriceDesc: 'Giá giảm dần',
            noResults: 'Không tìm thấy kết quả',
            results: 'kết quả',
            noResultsFor: 'Không tìm thấy sản phẩm nào cho',
            clearFilter: 'Xóa bộ lọc',
            allCategories: 'Tất cả',
            from: 'Từ',
            sold: 'Đã bán',
            back: 'Quay lại',
            popularSearches: 'Tìm kiếm phổ biến',
            recentSearches: 'Tìm kiếm gần đây',
            searchIn: 'Tìm trong',
      },
      en: {
            searchPlaceholder: 'Search products...',
            allProducts: 'All Products',
            categories: 'Categories',
            filter: 'Filter',
            sort: 'Sort',
            sortNewest: 'Newest',
            sortBestSelling: 'Best Selling',
            sortPriceAsc: 'Price: Low to High',
            sortPriceDesc: 'Price: High to Low',
            noResults: 'No results found',
            results: 'results',
            noResultsFor: 'No products found for',
            clearFilter: 'Clear filters',
            allCategories: 'All',
            from: 'From',
            sold: 'Sold',
            back: 'Back',
            popularSearches: 'Popular searches',
            recentSearches: 'Recent searches',
            searchIn: 'Search in',
      },
};

const SORT_OPTIONS = [
      { value: 'sold' as const, labelKey: 'sortBestSelling' },
      { value: 'newest' as const, labelKey: 'sortNewest' },
      { value: 'price-asc' as const, labelKey: 'sortPriceAsc' },
      { value: 'price-desc' as const, labelKey: 'sortPriceDesc' },
] as const;

type SortValue = typeof SORT_OPTIONS[number]['value'];

const PLACEHOLDER = '/images/product-placeholder.png';
const RECENT_KEY = 'search_recent';

function getRecent() {
      try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') as string[]; } catch { return []; }
}
function saveRecent(q: string) {
      try {
            const prev = getRecent().filter(x => x !== q);
            localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 6)));
      } catch { }
}

// ─── Product Card (search result row) ────────────────────────────────────────
function SearchProductCard({ product, locale }: { product: any; locale: string }) {
      const { formatPrice } = useFormatPrice();
      const tx = t[locale as 'vi' | 'en'] || t.en;

      const name = locale === 'vi' ? (product.nameVi || product.name) : (product.nameEn || product.name);
      const thumb = product.thumbnail || product.image || PLACEHOLDER;

      const cat = product.category;
      const dt = cat?.domainType;
      let href = `/accounts/${product.slugEn || product.slugVi || product.slug}`;
      if (dt && cat) {
            const domSlug = locale === 'vi' ? (dt.slugVi || dt.slugEn || '') : (dt.slugEn || dt.slugVi || '');
            const catSlug = locale === 'vi' ? (cat.slugVi || cat.slugEn || '') : (cat.slugEn || cat.slugVi || '');
            const pSlug = locale === 'vi' ? (product.slugVi || product.slugEn || product.slug) : (product.slugEn || product.slugVi || product.slug);
            if (domSlug && catSlug && pSlug) href = `/${domSlug}/${catSlug}/${pSlug}`;
      }

      const hasPlans = product.children && product.children.length > 0;
      const displayPrice = hasPlans
            ? Math.min(...product.children.map((c: any) => c.price).filter(Boolean))
            : product.price;

      const discount = product.originalPrice && product.originalPrice > displayPrice
            ? Math.round((1 - displayPrice / product.originalPrice) * 100) : 0;

      const sold = product.soldCount || 0;

      return (
            <Link href={href} className="group flex gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors border border-transparent hover:border-border">
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                        <img src={thumb} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER; }} />
                        {discount > 0 && (
                              <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-1 rounded-bl">
                                    -{discount}%
                              </span>
                        )}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="text-sm font-medium line-clamp-2 text-foreground group-hover:text-primary transition-colors">{name}</p>
                        <div className="flex items-baseline gap-2 mt-1">
                              <span className="text-primary font-bold text-sm">
                                    {hasPlans ? `${tx.from} ` : ''}{formatPrice(displayPrice)}
                              </span>
                              {product.originalPrice && product.originalPrice > displayPrice && (
                                    <span className="text-muted-foreground text-xs line-through">{formatPrice(product.originalPrice)}</span>
                              )}
                        </div>
                        {sold > 0 && (
                              <span className="text-xs text-muted-foreground mt-0.5">{tx.sold} {sold.toLocaleString()}</span>
                        )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
      );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SearchPage() {
      const searchParams = useSearchParams();
      const router = useRouter();
      const locale = useLocale() as 'vi' | 'en';
      const tx = t[locale] || t.en;
      const inputRef = useRef<HTMLInputElement>(null);

      const initialQuery = searchParams.get('q') || '';

      const [searchQuery, setSearchQuery] = useState(initialQuery);
      const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
      const [selectedCategoryId, setSelectedCategoryId] = useState('');
      const [sort, setSort] = useState<SortValue>('sold');
      const [sidebarOpen, setSidebarOpen] = useState(false); // mobile sidebar
      const [recent, setRecent] = useState<string[]>([]);
      const [showRecent, setShowRecent] = useState(false);

      // Sync query param → state
      useEffect(() => {
            const q = searchParams.get('q') || '';
            setSearchQuery(q);
            setDebouncedQuery(q);
      }, [searchParams]);

      useEffect(() => {
            setRecent(getRecent());
      }, []);

      // Debounce
      useEffect(() => {
            const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
            return () => clearTimeout(timer);
      }, [searchQuery]);

      // Load domain types for sidebar from IndexedDB
      const cachedCategories = useLiveQuery(async () => {
            if (!db) return [];
            return db.categories.toArray();
      }, []);

      // Group categories by domain name (extracted from products)
      const domainGroups = useLiveQuery(async () => {
            if (!db) return [];
            // Get unique domains from products
            const allProds = await db.products.filter(p => !p.parentProductId && p.status !== 'INACTIVE').toArray();
            const domainMap = new Map<string, { name: string; slug: string; categories: any[] }>();
            for (const p of allProds) {
                  const cat = p.category;
                  const dt = cat?.domainType;
                  if (!dt || !cat) continue;
                  const domKey = dt.id || dt.code || '';
                  if (!domainMap.has(domKey)) {
                        domainMap.set(domKey, {
                              name: locale === 'vi' ? (dt.nameVi || dt.nameEn || '') : (dt.nameEn || dt.nameVi || ''),
                              slug: locale === 'vi' ? (dt.slugVi || dt.slugEn || '') : (dt.slugEn || dt.slugVi || ''),
                              categories: [],
                        });
                  }
                  const dom = domainMap.get(domKey)!;
                  const catId = cat.id;
                  const already = dom.categories.find((c: any) => c.id === catId);
                  if (!already) {
                        dom.categories.push({
                              id: catId,
                              name: locale === 'vi' ? (cat.slugVi || cat.slugEn || '') : (cat.slugEn || cat.slugVi || ''),
                              nameVi: (cat as any).nameVi,
                              nameEn: (cat as any).nameEn,
                        });
                  }
            }
            return Array.from(domainMap.values());
      }, [locale]);

      // Products
      const { data: products, isLoading } = useCachedProducts({
            search: debouncedQuery || undefined,
            categoryId: selectedCategoryId || undefined,
            sort: sort === 'sold' ? 'newest' : sort, // fallback; we manually sort by sold below
      });

      // Manual sort by soldCount when sort='sold'
      const sortedProducts = useMemo(() => {
            if (!products) return [];
            if (sort === 'sold') {
                  return [...products].sort((a, b) => ((b as any).soldCount || 0) - ((a as any).soldCount || 0));
            }
            return products;
      }, [products, sort]);

      const handleSearch = (q: string) => {
            if (q.trim()) {
                  saveRecent(q.trim());
                  setRecent(getRecent());
            }
            router.push(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search');
            setShowRecent(false);
      };

      // ─── MOBILE LAYOUT (full screen) ─────────────────────────────────────────
      const MobileSearch = (
            <div className="fixed inset-0 z-50 bg-background flex flex-col md:hidden">
                  {/* Header */}
                  <div className="flex items-center gap-2 px-3 py-2 border-b bg-background shrink-0">
                        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-accent transition-colors">
                              <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div className="flex-1 relative">
                              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <input
                                    ref={inputRef}
                                    type="text"
                                    placeholder={tx.searchPlaceholder}
                                    value={searchQuery}
                                    autoFocus
                                    onChange={e => setSearchQuery(e.target.value)}
                                    onFocus={() => setShowRecent(true)}
                                    onKeyDown={e => { if (e.key === 'Enter') handleSearch(searchQuery); }}
                                    className="w-full h-10 pl-9 pr-8 rounded-lg bg-muted/50 text-sm outline-none border border-transparent focus:border-primary transition-colors"
                              />
                              {searchQuery && (
                                    <button onClick={() => { setSearchQuery(''); setDebouncedQuery(''); inputRef.current?.focus(); }}
                                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                                          <X className="h-4 w-4" />
                                    </button>
                              )}
                        </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 overflow-y-auto">
                        {/* Recent + suggestions */}
                        {showRecent && !debouncedQuery && recent.length > 0 && (
                              <div className="px-4 py-3 border-b">
                                    <div className="flex items-center justify-between mb-2">
                                          <p className="text-sm font-semibold text-muted-foreground">{tx.recentSearches}</p>
                                          <button onClick={() => { localStorage.removeItem(RECENT_KEY); setRecent([]); }}
                                                className="text-xs text-muted-foreground hover:text-foreground">
                                                {locale === 'vi' ? 'Xóa' : 'Clear'}
                                          </button>
                                    </div>
                                    {recent.map(q => (
                                          <button key={q} onClick={() => handleSearch(q)}
                                                className="w-full flex items-center gap-2 py-2 hover:bg-accent rounded-lg px-2 transition-colors text-left">
                                                <TrendingUp className="h-4 w-4 text-muted-foreground shrink-0" />
                                                <span className="text-sm">{q}</span>
                                          </button>
                                    ))}
                              </div>
                        )}

                        {/* Category pills */}
                        {((domainGroups && domainGroups.length > 0) || (cachedCategories && cachedCategories.length > 0)) && (
                              <div className="px-4 py-3 border-b">
                                    <p className="text-sm font-semibold text-muted-foreground mb-2">{tx.categories}</p>
                                    <div className="flex flex-wrap gap-2">
                                          <button onClick={() => setSelectedCategoryId('')}
                                                className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${!selectedCategoryId ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted border-border'}`}>
                                                {tx.allCategories}
                                          </button>
                                          {domainGroups?.flatMap(d => d.categories).slice(0, 15).map((cat: any) => (
                                                <button key={cat.id} onClick={() => setSelectedCategoryId(cat.id === selectedCategoryId ? '' : cat.id)}
                                                      className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${selectedCategoryId === cat.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted border-border'}`}>
                                                      {locale === 'vi' ? (cat.nameVi || cat.nameEn || cat.name) : (cat.nameEn || cat.nameVi || cat.name)}
                                                </button>
                                          ))}
                                    </div>
                              </div>
                        )}

                        {/* Results */}
                        <div className="divide-y divide-border/50">
                              {isLoading ? (
                                    Array.from({ length: 6 }).map((_, i) => (
                                          <div key={i} className="flex gap-3 p-3">
                                                <div className="w-20 h-20 rounded-lg bg-muted animate-pulse shrink-0" />
                                                <div className="flex-1 space-y-2 py-1">
                                                      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
                                                      <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
                                                </div>
                                          </div>
                                    ))
                              ) : sortedProducts.length > 0 ? (
                                    sortedProducts.map(p => <SearchProductCard key={(p as any).id} product={p} locale={locale} />)
                              ) : (
                                    <div className="py-16 text-center text-muted-foreground">
                                          <Search className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                          <p className="font-medium">{debouncedQuery ? `${tx.noResultsFor} "${debouncedQuery}"` : tx.noResults}</p>
                                    </div>
                              )}
                        </div>
                  </div>
            </div>
      );

      // ─── DESKTOP LAYOUT ───────────────────────────────────────────────────────
      const DesktopSearch = (
            <div className="hidden md:block min-h-screen bg-background">
                  <div className="container py-6 lg:py-8">
                        {/* Page header */}
                        <div className="flex items-center justify-between mb-6">
                              <div>
                                    <h1 className="text-2xl font-bold">
                                          {debouncedQuery ? (
                                                <span>
                                                      {locale === 'vi' ? `Kết quả cho` : `Results for`}{' '}
                                                      <span className="text-primary">"{debouncedQuery}"</span>
                                                </span>
                                          ) : tx.allProducts}
                                    </h1>
                                    {!isLoading && (
                                          <p className="text-sm text-muted-foreground mt-0.5">
                                                {sortedProducts.length.toLocaleString()} {tx.results}
                                                {selectedCategoryId && (
                                                      <button onClick={() => setSelectedCategoryId('')}
                                                            className="ml-2 text-primary hover:underline text-sm">
                                                            · {tx.clearFilter}
                                                      </button>
                                                )}
                                          </p>
                                    )}
                              </div>

                              {/* Sort */}
                              <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">{tx.sort}:</span>
                                    <div className="flex gap-1.5">
                                          {SORT_OPTIONS.map(opt => (
                                                <button
                                                      key={opt.value}
                                                      onClick={() => setSort(opt.value)}
                                                      className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${sort === opt.value
                                                            ? 'bg-primary text-primary-foreground border-primary'
                                                            : 'bg-background hover:bg-muted border-border text-foreground'}`}
                                                >
                                                      {tx[opt.labelKey as keyof typeof tx]}
                                                </button>
                                          ))}
                                    </div>
                              </div>
                        </div>

                        <div className="flex gap-6">
                              {/* ── Sidebar ── */}
                              <aside className="w-56 shrink-0">
                                    <div className="sticky top-20 space-y-1">
                                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-3">{tx.categories}</p>

                                          {/* All */}
                                          <button
                                                onClick={() => setSelectedCategoryId('')}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedCategoryId ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-accent text-foreground'}`}
                                          >
                                                {tx.allCategories}
                                          </button>

                                          {/* Domain groups */}
                                          {domainGroups?.map(domain => (
                                                <div key={domain.slug} className="mt-3">
                                                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-3 py-1">{domain.name}</p>
                                                      {domain.categories.map((cat: any) => (
                                                            <button
                                                                  key={cat.id}
                                                                  onClick={() => setSelectedCategoryId(cat.id === selectedCategoryId ? '' : cat.id)}
                                                                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedCategoryId === cat.id ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-accent text-foreground'}`}
                                                            >
                                                                  {locale === 'vi' ? (cat.nameVi || cat.nameEn || cat.name) : (cat.nameEn || cat.nameVi || cat.name)}
                                                            </button>
                                                      ))}
                                                </div>
                                          ))}
                                    </div>
                              </aside>

                              {/* ── Product list ── */}
                              <main className="flex-1 min-w-0">
                                    {isLoading ? (
                                          <div className="space-y-2">
                                                {Array.from({ length: 8 }).map((_, i) => (
                                                      <div key={i} className="flex gap-3 p-3 rounded-lg border border-border animate-pulse">
                                                            <div className="w-24 h-24 rounded-lg bg-muted shrink-0" />
                                                            <div className="flex-1 space-y-2 py-1">
                                                                  <div className="h-4 bg-muted rounded w-3/4" />
                                                                  <div className="h-4 bg-muted rounded w-1/2" />
                                                                  <div className="h-3 bg-muted rounded w-1/4" />
                                                            </div>
                                                      </div>
                                                ))}
                                          </div>
                                    ) : sortedProducts.length > 0 ? (
                                          <div className="space-y-1">
                                                {sortedProducts.map(p => (
                                                      <SearchProductCard key={(p as any).id} product={p} locale={locale} />
                                                ))}
                                          </div>
                                    ) : (
                                          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
                                                <Search className="h-16 w-16 mb-4 opacity-20" />
                                                <p className="text-lg font-medium">
                                                      {debouncedQuery ? `${tx.noResultsFor} "${debouncedQuery}"` : tx.noResults}
                                                </p>
                                                {(debouncedQuery || selectedCategoryId) && (
                                                      <button onClick={() => { setSearchQuery(''); setDebouncedQuery(''); setSelectedCategoryId(''); }}
                                                            className="mt-3 text-sm text-primary hover:underline">
                                                            {tx.clearFilter}
                                                      </button>
                                                )}
                                          </div>
                                    )}
                              </main>
                        </div>
                  </div>
            </div>
      );

      return (
            <>
                  {MobileSearch}
                  {DesktopSearch}
            </>
      );
}
