'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Search, Clock, X, FolderOpen } from 'lucide-react';
import { useLocale } from 'next-intl';
import { db, type CachedProduct } from '@/lib/db';
import { useFormatPrice } from '@/hooks/useFormatPrice';

const PLACEHOLDER_IMAGE = '/images/product-placeholder.png';
const RECENT_KEY = 'search_recent';

// ─── Relevance scoring ───────────────────────────────────────────────────────
function scoreText(text: string, query: string, tokens: string[]): number {
      if (!text) return 0;
      const t = text.toLowerCase();
      let score = 0;
      if (t === query) score += 100;
      else if (t.startsWith(query)) score += 60;
      else if (t.includes(query)) score += 30;
      for (const tok of tokens) {
            if (t.startsWith(tok)) score += 15;
            else if (t.includes(tok)) score += 8;
      }
      return score;
}

function scoreProduct(p: CachedProduct, query: string, tokens: string[]): number {
      const vi = p.nameVi || p.name || '';
      const en = p.nameEn || p.name || '';
      const score = Math.max(scoreText(vi, query, tokens), scoreText(en, query, tokens));
      return score + Math.min((p.soldCount || 0) * 0.01, 10);
}

// ─── URL builders ─────────────────────────────────────────────────────────────
function buildProductUrl(p: CachedProduct, locale: string): string {
      const cat = p.category;
      const dt = cat?.domainType;
      if (dt && cat) {
            const domSlug = locale === 'vi' ? (dt.slugVi || dt.slugEn || '') : (dt.slugEn || dt.slugVi || '');
            const catSlug = locale === 'vi' ? (cat.slugVi || cat.slugEn || '') : (cat.slugEn || cat.slugVi || '');
            const pSlug = locale === 'vi' ? (p.slugVi || p.slugEn || p.slug) : (p.slugEn || p.slugVi || p.slug);
            if (domSlug && catSlug && pSlug) return `/${domSlug}/${catSlug}/${pSlug}`;
      }
      return `/accounts/${p.slugEn || p.slugVi || p.slug}`;
}

function buildCategoryUrl(cat: NonNullable<CachedProduct['category']>, locale: string): string {
      const dt = cat.domainType;
      const domSlug = dt ? (locale === 'vi' ? (dt.slugVi || dt.slugEn || '') : (dt.slugEn || dt.slugVi || '')) : '';
      const catSlug = locale === 'vi' ? (cat.slugVi || cat.slugEn || '') : (cat.slugEn || cat.slugVi || '');
      if (domSlug && catSlug) return `/${domSlug}/${catSlug}`;
      return '/';
}

// ─── Recent searches ──────────────────────────────────────────────────────────
function getRecent(): string[] {
      try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
}
function saveRecent(q: string) {
      try {
            const prev = getRecent().filter(x => x !== q);
            localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 6)));
      } catch { }
}

// ─── Category dedup from products ────────────────────────────────────────────
interface CatResult {
      id: string;
      nameVi?: string;
      nameEn?: string;
      name?: string;
      url: string;
      domainName?: string;
}

function extractCategories(products: CachedProduct[], locale: string): CatResult[] {
      const seen = new Set<string>();
      const out: CatResult[] = [];
      for (const p of products) {
            const cat = p.category;
            if (!cat || seen.has(cat.id)) continue;
            seen.add(cat.id);
            out.push({
                  id: cat.id,
                  nameVi: (cat as any).nameVi,
                  nameEn: (cat as any).nameEn,
                  name: (cat as any).name,
                  url: buildCategoryUrl(cat, locale),
                  domainName: locale === 'vi' ? cat.domainType?.nameVi : cat.domainType?.nameEn,
            });
      }
      return out;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function SearchBox() {
      const router = useRouter();
      const locale = useLocale();
      const { formatPrice } = useFormatPrice();

      const [query, setQuery] = useState('');
      const [products, setProducts] = useState<CachedProduct[]>([]);
      const [categories, setCategories] = useState<CatResult[]>([]);
      const [open, setOpen] = useState(false);
      const [recent, setRecent] = useState<string[]>([]);
      const [loading, setLoading] = useState(false);
      const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

      const formRef = useRef<HTMLFormElement>(null);
      const dropdownRef = useRef<HTMLDivElement>(null);

      const updatePos = useCallback(() => {
            if (formRef.current) {
                  const r = formRef.current.getBoundingClientRect();
                  setPos({ top: r.bottom + 4, left: r.left, width: Math.max(r.width, 380) });
            }
      }, []);

      // ── Search with relevance scoring, no limit ──
      useEffect(() => {
            const q = query.trim();
            if (!q) {
                  setProducts([]);
                  setCategories([]);
                  return;
            }
            setLoading(true);
            const lower = q.toLowerCase();
            const tokens = lower.split(/\s+/).filter(t => t.length >= 1);

            const timer = setTimeout(async () => {
                  if (!db) { setLoading(false); return; }
                  const raw = await db.products
                        .filter(p => {
                              if (p.parentProductId || p.status === 'INACTIVE') return false;
                              const haystack = `${p.nameVi || ''} ${p.nameEn || ''} ${p.name || ''}`.toLowerCase();
                              return tokens.some(t => haystack.includes(t));
                        })
                        .toArray();

                  const sorted = raw
                        .map(p => ({ p, score: scoreProduct(p, lower, tokens) }))
                        .filter(x => x.score > 0)
                        .sort((a, b) => b.score - a.score)
                        .map(x => x.p);

                  setProducts(sorted);
                  setCategories(extractCategories(sorted, locale));
                  setLoading(false);
                  updatePos();
            }, 200);
            return () => clearTimeout(timer);
      }, [query, locale, updatePos]);

      const handleFocus = () => {
            setRecent(getRecent());
            updatePos();
            setOpen(true);
      };

      // close on outside click
      useEffect(() => {
            if (!open) return;
            const fn = (e: MouseEvent) => {
                  if (formRef.current?.contains(e.target as Node) || dropdownRef.current?.contains(e.target as Node)) return;
                  setOpen(false);
            };
            document.addEventListener('mousedown', fn);
            return () => document.removeEventListener('mousedown', fn);
      }, [open]);

      const goProduct = (p: CachedProduct) => {
            saveRecent(query.trim());
            router.push(buildProductUrl(p, locale));
            setOpen(false);
            setQuery('');
      };
      const goCat = (cat: CatResult) => {
            router.push(cat.url);
            setOpen(false);
            setQuery('');
      };
      const goRecent = (q: string) => {
            setQuery(q);
            router.push(`/search?q=${encodeURIComponent(q)}`);
            setOpen(false);
      };
      const submitSearch = (e: React.FormEvent) => {
            e.preventDefault();
            if (!query.trim()) return;
            saveRecent(query.trim());
            router.push(`/search?q=${encodeURIComponent(query.trim())}`);
            setOpen(false);
      };

      const hasQuery = query.trim().length >= 1;
      const hasResults = products.length > 0 || categories.length > 0;
      const showDrop = open && (hasQuery ? hasResults || loading : recent.length > 0);

      return (
            <>
                  {/* Search bar */}
                  <form
                        ref={formRef}
                        onSubmit={submitSearch}
                        className="hidden md:flex items-center h-9 rounded-md border border-border bg-muted/40 hover:bg-muted/60 focus-within:bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all overflow-hidden"
                  >
                        <input
                              type="text"
                              value={query}
                              onChange={e => setQuery(e.target.value)}
                              onFocus={handleFocus}
                              placeholder={locale === 'vi' ? 'Tìm kiếm sản phẩm...' : 'Search products...'}
                              className="h-full bg-transparent pl-3 pr-1 text-sm outline-none w-[140px] lg:w-[180px] xl:w-[220px] placeholder:text-muted-foreground"
                        />
                        {query && (
                              <button
                                    type="button"
                                    onClick={() => { setQuery(''); setProducts([]); setCategories([]); }}
                                    className="text-muted-foreground hover:text-foreground p-1 shrink-0"
                              >
                                    <X className="h-3 w-3" />
                              </button>
                        )}
                        <button
                              type="submit"
                              className="flex items-center justify-center h-full px-2.5 bg-primary text-primary-foreground hover:brightness-110 transition-all shrink-0"
                        >
                              <Search className="h-3.5 w-3.5" />
                        </button>
                  </form>

                  {/* Portal dropdown */}
                  {showDrop && typeof document !== 'undefined' && createPortal(
                        <div
                              ref={dropdownRef}
                              style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width, zIndex: 9999, maxHeight: '75vh' }}
                              className="bg-background border border-border rounded-lg shadow-2xl flex flex-col overflow-hidden"
                        >
                              <div className="overflow-y-auto overscroll-contain">

                                    {/* Loading */}
                                    {loading && (
                                          <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                                                <div className="h-3.5 w-3.5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                                                {locale === 'vi' ? 'Đang tìm...' : 'Searching...'}
                                          </div>
                                    )}

                                    {/* ── Categories ── */}
                                    {!loading && categories.length > 0 && (
                                          <section>
                                                <p className="px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                                      <FolderOpen className="h-3 w-3" />
                                                      {locale === 'vi' ? 'Danh mục' : 'Categories'}
                                                </p>
                                                {categories.slice(0, 3).map(cat => (
                                                      <button
                                                            key={cat.id}
                                                            type="button"
                                                            onClick={() => goCat(cat)}
                                                            className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-accent transition-colors text-left"
                                                      >
                                                            <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                                                                  <FolderOpen className="h-3.5 w-3.5 text-primary" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                  <p className="text-sm font-medium text-foreground truncate">
                                                                        {locale === 'vi' ? (cat.nameVi || cat.nameEn || cat.name) : (cat.nameEn || cat.nameVi || cat.name)}
                                                                  </p>
                                                                  {cat.domainName && (
                                                                        <p className="text-[10px] text-muted-foreground">{cat.domainName}</p>
                                                                  )}
                                                            </div>
                                                      </button>
                                                ))}
                                                {products.length > 0 && <div className="border-t border-border my-1 mx-3" />}
                                          </section>
                                    )}

                                    {/* ── Products ── */}
                                    {!loading && products.length > 0 && (
                                          <section>
                                                <p className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                                      <Search className="h-3 w-3" />
                                                      {locale === 'vi' ? `Sản phẩm (${products.length})` : `Products (${products.length})`}
                                                </p>
                                                {products.map(p => {
                                                      const name = locale === 'vi' ? (p.nameVi || p.name) : (p.nameEn || p.name);
                                                      const thumb = p.thumbnail || p.image || PLACEHOLDER_IMAGE;
                                                      return (
                                                            <button
                                                                  key={p.id}
                                                                  type="button"
                                                                  onClick={() => goProduct(p)}
                                                                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent transition-colors text-left"
                                                            >
                                                                  <div className="w-9 h-9 rounded-md overflow-hidden shrink-0 bg-muted border border-border/40">
                                                                        <img
                                                                              src={thumb}
                                                                              alt=""
                                                                              className="w-full h-full object-cover"
                                                                              onError={e => { (e.target as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
                                                                        />
                                                                  </div>
                                                                  <div className="flex-1 min-w-0">
                                                                        <p className="text-sm font-medium truncate text-foreground">{name}</p>
                                                                        {p.price > 0 && (
                                                                              <p className="text-xs text-primary font-semibold">{formatPrice(p.price)}</p>
                                                                        )}
                                                                  </div>
                                                            </button>
                                                      );
                                                })}
                                          </section>
                                    )}

                                    {/* No results */}
                                    {!loading && hasQuery && !hasResults && (
                                          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                                                {locale === 'vi' ? `Không tìm thấy kết quả cho "${query}"` : `No results for "${query}"`}
                                          </div>
                                    )}

                                    {/* ── Recent searches ── */}
                                    {!hasQuery && recent.length > 0 && (
                                          <section>
                                                <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                                                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                                            <Clock className="h-3 w-3" />
                                                            {locale === 'vi' ? 'Tìm gần đây' : 'Recent searches'}
                                                      </p>
                                                      <button
                                                            type="button"
                                                            onClick={() => { localStorage.removeItem(RECENT_KEY); setRecent([]); }}
                                                            className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                                                      >
                                                            {locale === 'vi' ? 'Xóa' : 'Clear'}
                                                      </button>
                                                </div>
                                                {recent.map(q => (
                                                      <button
                                                            key={q}
                                                            type="button"
                                                            onClick={() => goRecent(q)}
                                                            className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-accent transition-colors text-left"
                                                      >
                                                            <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                                            <span className="text-sm text-foreground">{q}</span>
                                                      </button>
                                                ))}
                                          </section>
                                    )}

                                    {/* Bottom padding */}
                                    <div className="h-1" />
                              </div>
                        </div>,
                        document.body
                  )}
            </>
      );
}
