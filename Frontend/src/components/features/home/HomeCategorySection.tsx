'use client';

import { memo, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useLocale } from 'next-intl';
import { ChevronRight, Gamepad2, Bot, CreditCard } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useFormatPrice } from '@/hooks/useFormatPrice';

const texts = {
    vi: {
        category: 'Danh mục',
        gameAccounts: 'Tài khoản Game',
        aiAccounts: 'Tài khoản AI',
        topupServices: 'Dịch vụ nạp',
        viewAll: 'Xem tất cả',
    },
    en: {
        category: 'Category',
        gameAccounts: 'Game Accounts',
        aiAccounts: 'AI Accounts',
        topupServices: 'Top-up Services',
        viewAll: 'View All',
    },
};

const PLACEHOLDER = '/images/product-placeholder.png';



interface CompactProductItemProps {
    product: any;
    locale: 'vi' | 'en';
}

function CompactProductItem({ product, locale }: CompactProductItemProps) {
    const { formatPrice } = useFormatPrice();
    const name = product.nameVi || product.nameEn || product.name || '';
    const slug = product.slugVi || product.slugEn || product.slug || '';
    const catName = locale === 'vi'
        ? (product.category?.nameVi || product.category?.name || '')
        : (product.category?.nameEn || product.category?.name || '');
    const thumb = product.thumbnail || product.image || PLACEHOLDER;

    const domainType = product.category?.domainType;
    const domainSlug = domainType
        ? (locale === 'vi' ? (domainType.slugVi || domainType.slugEn) : (domainType.slugEn || domainType.slugVi))
        : '';
    const catSlug = product.category
        ? (locale === 'vi' ? (product.category.slugVi || product.category.slugEn) : (product.category.slugEn || product.category.slugVi))
        : '';
    const href = domainSlug && catSlug ? `/${domainSlug}/${catSlug}/${slug}` : `/accounts/${slug}`;

    const displayPrice = useMemo(() => {
        if (product.children && product.children.length > 0) {
            const prices = product.children.map((p: any) => p.price).filter(Boolean);
            if (prices.length > 0) return Math.min(...prices);
        }
        if ((!product.price || product.price === 0) && product.originalPrice) return product.originalPrice;
        return product.price;
    }, [product]);

    return (
        <Link href={href} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition-colors group">
            <div className="relative w-14 h-14 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                <Image
                    src={thumb}
                    alt={name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                    sizes="56px"
                />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                    {name}
                </p>
                <p className="text-xs text-muted-foreground line-clamp-1">{catName}</p>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-sm font-bold text-[#E11D48]">
                        {displayPrice > 0 ? formatPrice(displayPrice) : (locale === 'vi' ? 'Liên hệ' : 'Contact')}
                    </span>
                    {product.originalPrice && displayPrice > 0 && product.originalPrice > displayPrice && (
                        <span className="text-[10px] text-muted-foreground line-through">
                            {formatPrice(product.originalPrice)}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

function ColumnSkeleton() {
    return (
        <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                    <Skeleton className="w-14 h-14 rounded-md flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-4 w-1/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export const HomeCategorySection = memo(function HomeCategorySection() {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const { formatPrice } = useFormatPrice();

    const data = useLiveQuery(async () => {
        if (!db) return null;

        const [allProducts, allCategories] = await Promise.all([
            db.products.toArray(),
            db.categories.toArray(),
        ]);

        const categoryDomainMap = new Map<string, string>();
        const categorySlugMap = new Map<string, string>();
        for (const cat of allCategories) {
            const code = (cat as any).domainType?.code;
            if (code) categoryDomainMap.set(cat.id, code);
            const slugVi = (cat as any).slugVi || '';
            const slugEn = (cat as any).slugEn || '';
            categorySlugMap.set(cat.id, `${slugVi} ${slugEn}`.toLowerCase());
        }

        const parentProducts = allProducts.filter(p => !p.parentProductId);

        const sortBySold = (list: any[]) =>
            list.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0) || (b.viewCount || 0) - (a.viewCount || 0));

        // Game Accounts: ACCOUNT domain, exclude AI categories
        const gameAccounts = sortBySold(
            parentProducts.filter(p => {
                const domain = p.category?.domainType?.code || categoryDomainMap.get(p.categoryId);
                if (domain !== 'ACCOUNT') return false;
                const slugs = categorySlugMap.get(p.categoryId) || '';
                return !slugs.includes('ai') && !slugs.includes('ban-quyen') && !slugs.includes('licensed');
            })
        ).slice(0, 4);

        // AI Accounts: ACCOUNT domain, AI categories
        const aiAccounts = sortBySold(
            parentProducts.filter(p => {
                const domain = p.category?.domainType?.code || categoryDomainMap.get(p.categoryId);
                if (domain !== 'ACCOUNT') return false;
                const slugs = categorySlugMap.get(p.categoryId) || '';
                return slugs.includes('ai') || slugs.includes('ban-quyen') || slugs.includes('licensed');
            })
        ).slice(0, 4);

        // Top-up services from Dexie
        const topupServices = await db.topupServices.toArray();

        // Parent categories (top-level) for sidebar, exclude SKIN domain
        const topCategories = allCategories
            .filter((c: any) => !c.parentId && (c as any).domainType && (c as any).domainType?.code !== 'SKIN')
            .map((c: any) => ({
                ...c,
                name: locale === 'vi' ? (c.nameVi || c.name) : (c.nameEn || c.name),
                slug: locale === 'vi' ? (c.slugVi || c.slug) : (c.slugEn || c.slug),
                domainSlug: locale === 'vi'
                    ? ((c as any).domainType?.slugVi || (c as any).domainType?.slugEn)
                    : ((c as any).domainType?.slugEn || (c as any).domainType?.slugVi),
                childCount: allCategories.filter((ch: any) => ch.parentId === c.id).length,
            }));

        return { gameAccounts, aiAccounts, topupServices, topCategories };
    }, [locale]);

    const isLoading = !data;

    return (
        <section className="w-full bg-background px-4 md:px-6 py-6 sm:py-10">
            <div className="container">
                <div className="flex gap-6">
                    {/* Left Sidebar - Categories (hidden on mobile) */}
                    <div className="hidden lg:block w-56 flex-shrink-0">
                        <div className="bg-card rounded-xl border border-border p-4">
                            <h3 className="font-bold text-sm uppercase tracking-wide text-foreground mb-3">
                                {t.category}
                            </h3>
                            <nav className="space-y-0.5">
                                {isLoading ? (
                                    Array.from({ length: 8 }).map((_, i) => (
                                        <Skeleton key={i} className="h-9 w-full rounded-lg" />
                                    ))
                                ) : (
                                    data.topCategories.map((cat: any) => (
                                        <Link
                                            key={cat.id}
                                            href={`/${cat.domainSlug}/${cat.slug}`}
                                            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-colors group"
                                        >
                                            <span className="truncate">{cat.name}</span>
                                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                                        </Link>
                                    ))
                                )}
                            </nav>
                        </div>
                    </div>

                    {/* Right Content - 3 Columns */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                        {/* Column 1: Game Accounts */}
                        <div className="bg-card rounded-xl border border-border overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <Gamepad2 className="w-4 h-4 text-primary" />
                                    <h3 className="font-bold text-sm">{t.gameAccounts}</h3>
                                </div>
                                <Link href="/accounts" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                                    {t.viewAll} <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                            <div className="p-1">
                                {isLoading ? <ColumnSkeleton /> : (
                                    data.gameAccounts.length > 0
                                        ? data.gameAccounts.map((p: any) => (
                                            <CompactProductItem key={p.id} product={p} locale={locale} />
                                        ))
                                        : <p className="text-sm text-muted-foreground text-center py-6">—</p>
                                )}
                            </div>
                        </div>

                        {/* Column 2: AI Accounts */}
                        <div className="bg-card rounded-xl border border-border overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <Bot className="w-4 h-4 text-violet-500" />
                                    <h3 className="font-bold text-sm">{t.aiAccounts}</h3>
                                </div>
                                <Link href="/accounts" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                                    {t.viewAll} <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                            <div className="p-1">
                                {isLoading ? <ColumnSkeleton /> : (
                                    data.aiAccounts.length > 0
                                        ? data.aiAccounts.map((p: any) => (
                                            <CompactProductItem key={p.id} product={p} locale={locale} />
                                        ))
                                        : <p className="text-sm text-muted-foreground text-center py-6">—</p>
                                )}
                            </div>
                        </div>

                        {/* Column 3: Top-up Services */}
                        <div className="bg-card rounded-xl border border-border overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
                                <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-emerald-500" />
                                    <h3 className="font-bold text-sm">{t.topupServices}</h3>
                                </div>
                                <Link href="/topup" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                                    {t.viewAll} <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                            <div className="p-1">
                                {isLoading ? <ColumnSkeleton /> : (
                                    data.topupServices.length > 0
                                        ? data.topupServices.slice(0, 4).map((svc: any) => {
                                            const name = locale === 'vi' ? (svc.nameVi || svc.nameEn) : (svc.nameEn || svc.nameVi);
                                            const slug = locale === 'vi' ? svc.slugVi : svc.slugEn;
                                            const minPrice = svc.pricingOptions?.length > 0
                                                ? Math.min(...svc.pricingOptions.map((o: any) => o.price || Infinity))
                                                : 0;
                                            return (
                                                <Link
                                                    key={svc.id}
                                                    href={`/topup/${slug}`}
                                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition-colors group"
                                                >
                                                    <div className="relative w-14 h-14 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                                                        {svc.image ? (
                                                            <Image
                                                                src={svc.image}
                                                                alt={name}
                                                                fill
                                                                className="object-cover group-hover:scale-105 transition-transform duration-200"
                                                                sizes="56px"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-2xl">🎮</div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                                                            {name}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">{svc.gameCode}</p>
                                                        {minPrice > 0 && minPrice < Infinity && (
                                                            <span className="text-sm font-bold text-[#E11D48]">
                                                                {locale === 'vi' ? 'Từ ' : 'From '}{formatPrice(minPrice)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </Link>
                                            );
                                        })
                                        : <p className="text-sm text-muted-foreground text-center py-6">—</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
});
