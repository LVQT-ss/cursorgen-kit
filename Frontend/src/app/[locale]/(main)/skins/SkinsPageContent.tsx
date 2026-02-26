'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCachedGroupedSkins, useCachedInfiniteScroll, useSkinFilters } from '@/hooks/useSkins';
import { Search, Loader2, Package, Database } from 'lucide-react';
import type { GroupedSkin } from '@/lib/api/skins.api';

// ─── Rarity Colors ───
const RARITY_OPTIONS = [
    { value: 'all', label: 'All Rarities', color: '' },
    { value: 'Contraband', label: '★ Contraband', color: '#e4ae39' },
    { value: 'Covert', label: 'Covert', color: '#eb4b4b' },
    { value: 'Classified', label: 'Classified', color: '#d32ce6' },
    { value: 'Restricted', label: 'Restricted', color: '#8847ff' },
    { value: 'Mil-Spec', label: 'Mil-Spec', color: '#4b69ff' },
    { value: 'Industrial Grade', label: 'Industrial', color: '#5e98d9' },
    { value: 'Consumer Grade', label: 'Consumer', color: '#b0c3d9' },
];

const getRarityColor = (rarity: string) => {
    const found = RARITY_OPTIONS.find(r => r.value === rarity);
    return found?.color || '#6b7280';
};

const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

export function SkinsPageContent() {
    const pathname = usePathname();
    const locale = pathname?.split('/')[1] || 'vi';

    // Filters
    const [search, setSearch] = useState('');
    const [searchDebounced, setSearchDebounced] = useState('');
    const [weapon, setWeapon] = useState<string>('');
    const [rarity, setRarity] = useState<string>('');

    // Debounced search
    const handleSearch = useCallback((value: string) => {
        setSearch(value);
        const timer = setTimeout(() => {
            setSearchDebounced(value);
        }, 400);
        return () => clearTimeout(timer);
    }, []);

    // ─── Dexie-Cached Data ───
    const {
        skins: allFilteredSkins,
        totalCount,
        isLoading,
        isFetching,
        isFromCache,
        error,
    } = useCachedGroupedSkins({
        weapon: weapon || undefined,
        rarity: rarity || undefined,
        search: searchDebounced || undefined,
    });

    // Client-side infinite scroll (no API calls!)
    const { visibleSkins: skins, hasMore, loadMore } = useCachedInfiniteScroll(allFilteredSkins, 24);

    const { data: filters } = useSkinFilters();

    // ─── Infinite Scroll Observer ───
    const loadMoreRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = loadMoreRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore) {
                    loadMore();
                }
            },
            { rootMargin: '200px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [hasMore, loadMore]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 via-gray-100 to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
            {/* ─── Hero Header ─── */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-transparent to-blue-500/5 dark:from-orange-500/10 dark:via-transparent dark:to-blue-500/10" />
                <div className="container mx-auto px-4 py-8 relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                            CS2 <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">Skins</span> Marketplace
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">
                            {totalCount > 0 ? `${totalCount.toLocaleString()} skin patterns available` : 'Browse CS2 skins'}
                            {isFromCache && (
                                <span className="inline-flex items-center gap-1 ml-2 text-xs text-emerald-600/60 dark:text-emerald-400/60">
                                    <Database className="h-3 w-3" /> cached
                                </span>
                            )}
                        </p>
                    </motion.div>

                    {/* ─── Filters Bar ─── */}
                    <div className="flex flex-col md:flex-row gap-3 max-w-4xl mx-auto">
                        {/* Search */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-400" />
                            <Input
                                placeholder="Search skins..."
                                className="pl-10 bg-white/80 border-gray-200 text-gray-900 placeholder:text-gray-400 dark:bg-gray-800/80 dark:border-gray-700 dark:text-white dark:placeholder:text-gray-500 h-11"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                            {isFetching && (
                                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-orange-500 dark:text-orange-400 animate-spin" />
                            )}
                        </div>

                        {/* Weapon Filter */}
                        <Select value={weapon} onValueChange={(v) => { setWeapon(v === 'all' ? '' : v); }}>
                            <SelectTrigger className="w-full md:w-[180px] bg-white/80 border-gray-200 text-gray-900 dark:bg-gray-800/80 dark:border-gray-700 dark:text-white h-11">
                                <SelectValue placeholder="All Weapons" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                                <SelectItem value="all">All Weapons</SelectItem>
                                {(filters?.weapons || []).map((w) => (
                                    <SelectItem key={w} value={w}>{w}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Rarity Filter */}
                        <Select value={rarity} onValueChange={(v) => { setRarity(v === 'all' ? '' : v); }}>
                            <SelectTrigger className="w-full md:w-[160px] bg-white/80 border-gray-200 text-gray-900 dark:bg-gray-800/80 dark:border-gray-700 dark:text-white h-11">
                                <SelectValue placeholder="All Rarities" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                                {RARITY_OPTIONS.map((r) => (
                                    <SelectItem key={r.value} value={r.value}>
                                        <span style={{ color: r.color || undefined }}>{r.label}</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {/* ─── Skins Grid ─── */}
            <div className="container mx-auto px-4 pb-12">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 text-orange-500 dark:text-orange-400 animate-spin" />
                        <span className="ml-3 text-gray-500 dark:text-gray-400">Loading skins...</span>
                    </div>
                ) : skins.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                    >
                        <Package className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400 text-lg">No skins found</p>
                        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Try adjusting your filters</p>
                    </motion.div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
                            <AnimatePresence mode="popLayout">
                                {skins.map((skin, index) => (
                                    <SkinGroupCard
                                        key={`${skin.weapon}-${skin.skinType}`}
                                        skin={skin}
                                        index={index}
                                        locale={locale}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* ─── Infinite Scroll Trigger ─── */}
                        <div ref={loadMoreRef} className="flex items-center justify-center py-8">
                            {hasMore ? (
                                <Button
                                    variant="outline"
                                    className="bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
                                    onClick={loadMore}
                                >
                                    Load More ({skins.length}/{totalCount})
                                </Button>
                            ) : skins.length > 0 ? (
                                <p className="text-gray-400 dark:text-gray-500 text-sm">
                                    Showing all {totalCount.toLocaleString()} skin patterns
                                </p>
                            ) : null}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Skin Group Card Component ───
function SkinGroupCard({ skin, index, locale }: { skin: GroupedSkin; index: number; locale: string }) {
    const rarityColor = skin.rarityColor || getRarityColor(skin.rarity);
    const href = `/${locale}/skins/${encodeURIComponent(skin.weapon)}/${encodeURIComponent(skin.skinType)}`;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: Math.min((index % 24) * 0.03, 0.5), duration: 0.3 }}
        >
            <Link href={href}>
                <div
                    className="group relative bg-white/80 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-200/80 hover:border-gray-300 dark:bg-gray-800/60 dark:border-gray-700/50 dark:hover:border-gray-600 transition-all duration-300 hover:shadow-lg hover:shadow-black/10 dark:hover:shadow-black/30 hover:-translate-y-1 cursor-pointer"
                    style={{ borderBottomColor: rarityColor, borderBottomWidth: '3px' }}
                >
                    {/* Image Area */}
                    <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 p-3 flex items-center justify-center overflow-hidden">
                        {/* Rarity glow */}
                        <div
                            className="absolute inset-0 opacity-5 group-hover:opacity-15 dark:opacity-10 dark:group-hover:opacity-20 transition-opacity"
                            style={{ background: `radial-gradient(circle at center, ${rarityColor}, transparent 70%)` }}
                        />

                        {skin.image ? (
                            <Image
                                src={skin.image}
                                alt={`${skin.weapon} | ${skin.skinType}`}
                                width={256}
                                height={192}
                                className="object-contain w-full h-full group-hover:scale-110 transition-transform duration-300"
                                unoptimized
                            />
                        ) : (
                            <div className="text-gray-400 dark:text-gray-600 text-xs flex flex-col items-center gap-1">
                                <Package className="h-8 w-8" />
                                <span>{skin.weapon}</span>
                            </div>
                        )}

                        {/* Badges */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1">
                            {skin.availableCount > 0 ? (
                                <span className="text-[10px] bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400 px-1.5 py-0.5 rounded-full border border-green-200 dark:border-green-500/30 font-medium">
                                    In Stock
                                </span>
                            ) : (
                                <span className="text-[10px] bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 px-1.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-600 font-medium">
                                    Order
                                </span>
                            )}
                            <span className="text-[10px] bg-white/70 backdrop-blur-sm text-gray-600 dark:bg-black/60 dark:text-gray-300 px-1.5 py-0.5 rounded-full">
                                {skin.variantCount} {skin.variantCount === 1 ? 'variant' : 'variants'}
                            </span>
                            {skin.hasStatTrak && (
                                <span className="text-[10px] bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 px-1.5 py-0.5 rounded-full border border-orange-200 dark:border-orange-500/30">
                                    ST™
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Info Area */}
                    <div className="p-3">
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{skin.weapon}</p>
                        <h3
                            className="font-semibold text-sm truncate mt-0.5"
                            style={{ color: rarityColor }}
                        >
                            {skin.skinType}
                        </h3>

                        {/* Price */}
                        <div className="mt-2">
                            {skin.minPrice === 0 && skin.maxPrice === 0 ? (
                                <span className="text-sm font-bold text-orange-500 dark:text-orange-400">
                                    Liên hệ
                                </span>
                            ) : skin.minPrice === skin.maxPrice ? (
                                <span className="text-sm font-bold text-gray-900 dark:text-white">
                                    {formatPrice(skin.minPrice)}
                                </span>
                            ) : (
                                <div className="flex flex-col">
                                    <span className="text-[11px] text-gray-400 dark:text-gray-400">from</span>
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                                        {formatPrice(skin.minPrice || skin.maxPrice)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
