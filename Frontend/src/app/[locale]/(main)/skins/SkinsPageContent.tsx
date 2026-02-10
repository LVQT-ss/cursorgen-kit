'use client';

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/db';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { servicesApi } from '@/lib/api/services.api';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth.store';
import { Search, SlidersHorizontal, X, ArrowUpDown, ShoppingCart } from 'lucide-react';
import type { Skin } from '@/types';

// ─── CS2 Weapon Categories ───
const WEAPON_CATEGORIES = [
    { id: 'all', label: 'All', icon: '🎯' },
    { id: 'knife', label: 'Knives', icon: '🔪' },
    { id: 'gloves', label: 'Gloves', icon: '🧤' },
    { id: 'rifle', label: 'Rifles', icon: '🔫' },
    { id: 'pistol', label: 'Pistols', icon: '🔫' },
    { id: 'smg', label: 'SMGs', icon: '💨' },
    { id: 'heavy', label: 'Heavy', icon: '💣' },
    { id: 'agent', label: 'Agent', icon: '🕵️' },
    { id: 'other', label: 'Others', icon: '📦' },
];

// Map weapon names to categories
const WEAPON_TO_CATEGORY: Record<string, string> = {
    // Knives
    'Butterfly Knife': 'knife', 'Karambit': 'knife', 'M9 Bayonet': 'knife',
    'Bayonet': 'knife', 'Kukri Knife': 'knife', 'Skeleton Knife': 'knife',
    'Talon Knife': 'knife', 'Nomad Knife': 'knife', 'Flip Knife': 'knife',
    'Stiletto Knife': 'knife', 'Classic Knife': 'knife', 'Ursus Knife': 'knife',
    'Huntsman Knife': 'knife', 'Paracord Knife': 'knife', 'Survival Knife': 'knife',
    'Falchion Knife': 'knife', 'Shadow Daggers': 'knife', 'Bowie Knife': 'knife',
    'Gut Knife': 'knife', 'Navaja Knife': 'knife',
    // Gloves
    'Sport Gloves': 'gloves', 'Specialist Gloves': 'gloves', 'Driver Gloves': 'gloves',
    'Hand Wraps': 'gloves', 'Moto Gloves': 'gloves', 'Hydra Gloves': 'gloves',
    'Broken Fang Gloves': 'gloves',
    // Rifles
    'AK-47': 'rifle', 'M4A4': 'rifle', 'M4A1-S': 'rifle', 'AWP': 'rifle',
    'AUG': 'rifle', 'SG 553': 'rifle', 'FAMAS': 'rifle', 'Galil AR': 'rifle',
    'SSG 08': 'rifle', 'SCAR-20': 'rifle', 'G3SG1': 'rifle',
    // Pistols
    'Desert Eagle': 'pistol', 'USP-S': 'pistol', 'Glock-18': 'pistol',
    'P250': 'pistol', 'Five-SeveN': 'pistol', 'Tec-9': 'pistol',
    'CZ75-Auto': 'pistol', 'Dual Berettas': 'pistol', 'P2000': 'pistol', 'R8 Revolver': 'pistol',
    // SMGs
    'MP9': 'smg', 'MP7': 'smg', 'MP5-SD': 'smg', 'UMP-45': 'smg',
    'P90': 'smg', 'PP-Bizon': 'smg', 'MAC-10': 'smg',
    // Heavy
    'MAG-7': 'heavy', 'Nova': 'heavy', 'Sawed-Off': 'heavy',
    'XM1014': 'heavy', 'Negev': 'heavy', 'M249': 'heavy',
};

const EXTERIORS = [
    { value: 'all', label: 'All Exteriors' },
    { value: 'Factory New', label: 'Factory New', shortLabel: 'FN', color: 'text-green-500' },
    { value: 'Minimal Wear', label: 'Minimal Wear', shortLabel: 'MW', color: 'text-cyan-500' },
    { value: 'Field-Tested', label: 'Field-Tested', shortLabel: 'FT', color: 'text-yellow-500' },
    { value: 'Well-Worn', label: 'Well-Worn', shortLabel: 'WW', color: 'text-orange-500' },
    { value: 'Battle-Scarred', label: 'Battle-Scarred', shortLabel: 'BS', color: 'text-red-500' },
];

const RARITIES = [
    { value: 'all', label: 'All Rarities', color: '' },
    { value: 'Contraband', label: '★ Contraband', color: '#e4ae39' },
    { value: 'Covert', label: 'Covert', color: '#eb4b4b' },
    { value: 'Classified', label: 'Classified', color: '#d32ce6' },
    { value: 'Restricted', label: 'Restricted', color: '#8847ff' },
    { value: 'Mil-Spec', label: 'Mil-Spec', color: '#4b69ff' },
    { value: 'Industrial Grade', label: 'Industrial', color: '#5e98d9' },
    { value: 'Consumer Grade', label: 'Consumer', color: '#b0c3d9' },
];

const SORT_OPTIONS = [
    { value: 'price-asc', label: 'Price: Low → High' },
    { value: 'price-desc', label: 'Price: High → Low' },
    { value: 'name-asc', label: 'Name: A → Z' },
    { value: 'newest', label: 'Newest First' },
];

interface Props {
    initialData?: Skin[];
}

export function SkinsPageContent({ initialData }: Props) {
    const queryClient = useQueryClient();
    // State
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [search, setSearch] = useState('');
    const [exterior, setExterior] = useState('all');
    const [rarity, setRarity] = useState('all');
    const [statTrakOnly, setStatTrakOnly] = useState(false);
    const [sortBy, setSortBy] = useState('price-asc');
    const [priceMin, setPriceMin] = useState('');
    const [priceMax, setPriceMax] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Trade dialog state
    const [tradeOpen, setTradeOpen] = useState(false);
    const [tradeSkin, setTradeSkin] = useState<any>(null);
    const [tradeLink, setTradeLink] = useState('');

    // Data
    const allSkins = useLiveQuery(() => db.skins.toArray()) || [];

    const tradeMutation = useMutation({
        mutationFn: servicesApi.createTrade,
        onSuccess: () => {
            toast.success('Trade request submitted! Wallet balance deducted.');
            setTradeOpen(false);
            setTradeLink('');
            setTradeSkin(null);
            // Refresh wallet balance & stats immediately
            queryClient.invalidateQueries({ queryKey: ['wallet'] });
            queryClient.invalidateQueries({ queryKey: ['wallet-stats'] });
            // Also refresh auth store so header balance updates
            useAuthStore.getState().refreshUser();
        },
        onError: (err: any) => toast.error(err?.response?.data?.message || 'Trade request failed'),
    });

    const handleTradeSubmit = () => {
        if (!tradeLink) { toast.error('Please enter Steam Trade Link'); return; }
        if (!tradeSkin) return;
        tradeMutation.mutate({ skinId: tradeSkin.id, steamTradeLink: tradeLink });
    };

    // Filtered + sorted data
    const filteredSkins = useMemo(() => {
        let result = [...allSkins];

        // Category filter
        if (selectedCategory !== 'all') {
            result = result.filter(s => {
                const weaponCat = WEAPON_TO_CATEGORY[s.weapon] || 'other';
                return weaponCat === selectedCategory;
            });
        }

        // Search
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(s =>
                s.name.toLowerCase().includes(q) ||
                s.weapon.toLowerCase().includes(q)
            );
        }

        // Exterior filter
        if (exterior !== 'all') {
            result = result.filter(s => (s.wear || s.skinType) === exterior);
        }

        // Rarity filter
        if (rarity !== 'all') {
            result = result.filter(s => s.rarity === rarity);
        }

        // StatTrak
        if (statTrakOnly) {
            result = result.filter(s => (s as any).statTrak === true);
        }

        // Price range
        const min = parseFloat(priceMin);
        const max = parseFloat(priceMax);
        if (!isNaN(min)) result = result.filter(s => s.price >= min);
        if (!isNaN(max)) result = result.filter(s => s.price <= max);

        // Sort
        switch (sortBy) {
            case 'price-asc': result.sort((a, b) => a.price - b.price); break;
            case 'price-desc': result.sort((a, b) => b.price - a.price); break;
            case 'name-asc': result.sort((a, b) => a.name.localeCompare(b.name)); break;
            case 'newest': result.sort((a, b) => (b as any).cachedAt - (a as any).cachedAt); break;
        }

        return result;
    }, [allSkins, selectedCategory, search, exterior, rarity, statTrakOnly, priceMin, priceMax, sortBy]);

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const getExteriorColor = (ext: string) => {
        const found = EXTERIORS.find(e => e.value === ext);
        return found?.color || 'text-muted-foreground';
    };

    const getRarityColor = (r: string) => {
        const found = RARITIES.find(e => e.value === r);
        return found?.color || '#b0c3d9';
    };

    const getRarityBorderStyle = (r: string): string => {
        switch (r) {
            case 'Contraband': return '#e4ae39';
            case 'Covert': return '#eb4b4b';
            case 'Classified': return '#d32ce6';
            case 'Restricted': return '#8847ff';
            case 'Mil-Spec': return '#4b69ff';
            case 'Industrial Grade': return '#5e98d9';
            default: return 'transparent';
        }
    };

    const activeFilterCount = [
        exterior !== 'all',
        rarity !== 'all',
        statTrakOnly,
        priceMin !== '',
        priceMax !== '',
    ].filter(Boolean).length;

    return (
        <div className="min-h-screen bg-background">
            {/* ─── Header ─── */}
            <div className="border-b border-border bg-card">
                <div className="container py-6">
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-3xl font-bold text-foreground">CS2 Skins Market</h1>
                        <p className="text-muted-foreground mt-1">Trade, buy and sell Counter-Strike 2 skins</p>
                    </motion.div>
                </div>
            </div>

            {/* ─── Weapon Category Bar ─── */}
            <div className="border-b border-border bg-card/80 sticky top-0 z-20 backdrop-blur-sm">
                <div className="container">
                    <div className="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
                        {WEAPON_CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg whitespace-nowrap transition-all text-sm min-w-[72px] ${selectedCategory === cat.id
                                    ? 'bg-primary/15 text-primary border border-primary/40 shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
                                    }`}
                            >
                                <span className="text-xl">{cat.icon}</span>
                                <span className="text-xs font-medium">{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ─── Search & Filter Bar ─── */}
            <div className="border-b border-border bg-card/60">
                <div className="container py-3">
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search */}
                        <div className="relative flex-1 min-w-[200px] max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search skins..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                            {search && (
                                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                                </button>
                            )}
                        </div>

                        {/* Exterior */}
                        <Select value={exterior} onValueChange={setExterior}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Exterior" />
                            </SelectTrigger>
                            <SelectContent>
                                {EXTERIORS.map((e) => (
                                    <SelectItem key={e.value} value={e.value}>
                                        {e.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Rarity */}
                        <Select value={rarity} onValueChange={setRarity}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Rarity" />
                            </SelectTrigger>
                            <SelectContent>
                                {RARITIES.map((r) => (
                                    <SelectItem key={r.value} value={r.value}>
                                        <span style={r.color ? { color: r.color } : undefined}>{r.label}</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Sort */}
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="w-[170px]">
                                <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {SORT_OPTIONS.map((s) => (
                                    <SelectItem key={s.value} value={s.value}>
                                        {s.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* More filters toggle */}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFilters(!showFilters)}
                            className={showFilters ? 'border-primary/50 text-primary' : ''}
                        >
                            <SlidersHorizontal className="h-4 w-4 mr-1.5" />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="ml-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                        </Button>
                    </div>

                    {/* Extended Filters */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-wrap items-center gap-4 pt-3 pb-1">
                                    {/* Price range */}
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">Price:</span>
                                        <Input
                                            type="number"
                                            placeholder="Min"
                                            value={priceMin}
                                            onChange={(e) => setPriceMin(e.target.value)}
                                            className="w-24 h-8 text-sm"
                                        />
                                        <span className="text-muted-foreground">→</span>
                                        <Input
                                            type="number"
                                            placeholder="Max"
                                            value={priceMax}
                                            onChange={(e) => setPriceMax(e.target.value)}
                                            className="w-24 h-8 text-sm"
                                        />
                                        <span className="text-xs text-muted-foreground">VND</span>
                                    </div>

                                    {/* StatTrak */}
                                    <button
                                        onClick={() => setStatTrakOnly(!statTrakOnly)}
                                        className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${statTrakOnly
                                            ? 'bg-orange-500/15 border-orange-500/50 text-orange-500'
                                            : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
                                            }`}
                                    >
                                        StatTrak™ Only
                                    </button>

                                    {/* Clear */}
                                    {activeFilterCount > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-muted-foreground hover:text-foreground text-xs"
                                            onClick={() => {
                                                setExterior('all');
                                                setRarity('all');
                                                setStatTrakOnly(false);
                                                setPriceMin('');
                                                setPriceMax('');
                                            }}
                                        >
                                            <X className="h-3 w-3 mr-1" /> Clear All
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* ─── Results Count ─── */}
            <div className="container pt-4 pb-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                        {filteredSkins.length} {filteredSkins.length === 1 ? 'skin' : 'skins'} found
                    </span>
                </div>
            </div>

            {/* ─── Skins Grid ─── */}
            <div className="container pb-12">
                {filteredSkins.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-5xl mb-4">🔍</div>
                        <p className="text-foreground text-lg">No skins found</p>
                        <p className="text-muted-foreground text-sm mt-1">Try adjusting your filters</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                        {filteredSkins.map((skin, index) => (
                            <motion.div
                                key={skin.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.5) }}
                            >
                                <div
                                    className="group relative rounded-lg overflow-hidden bg-card hover:bg-accent/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer border border-border"
                                    style={{ borderBottomWidth: '3px', borderBottomColor: getRarityBorderStyle(skin.rarity) }}
                                >
                                    {/* StatTrak badge */}
                                    {(skin as any).statTrak && (
                                        <div className="absolute top-2 left-2 z-10">
                                            <span className="text-[10px] font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded">
                                                ST™
                                            </span>
                                        </div>
                                    )}

                                    {/* Image */}
                                    <div className="aspect-[4/3] p-4 flex items-center justify-center relative bg-muted/30">
                                        {skin.image ? (
                                            <img
                                                src={skin.image}
                                                alt={skin.name}
                                                className="w-full h-full object-contain drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
                                                loading="lazy"
                                                onError={(e) => {
                                                    // If Steam CDN fails, hide the broken image
                                                    (e.target as HTMLImageElement).style.display = 'none';
                                                    const parent = (e.target as HTMLImageElement).parentElement;
                                                    if (parent) {
                                                        const fallback = document.createElement('div');
                                                        fallback.className = 'text-4xl opacity-30';
                                                        fallback.textContent = '🔫';
                                                        parent.appendChild(fallback);
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <div className="text-4xl opacity-30">🔫</div>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="px-3 pt-2 pb-3">
                                        {/* Exterior */}
                                        <div className={`text-[10px] font-semibold uppercase tracking-wider ${getExteriorColor(skin.wear || skin.skinType)}`}>
                                            {skin.wear || skin.skinType}
                                        </div>

                                        {/* Name */}
                                        <div className="text-sm font-medium text-foreground truncate mt-0.5" title={skin.name}>
                                            {skin.name}
                                        </div>

                                        {/* Price & Float */}
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-primary font-bold text-sm">
                                                {formatPrice(skin.price)}
                                            </span>
                                            {skin.float > 0 && (
                                                <span className="text-[10px] text-muted-foreground">
                                                    {Number(skin.float).toFixed(4)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Trade button */}
                                        <button
                                            onClick={() => { setTradeSkin(skin); setTradeOpen(true); }}
                                            className="w-full mt-2 py-1.5 text-xs font-semibold rounded bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 hover:border-primary/50 transition-all"
                                        >
                                            <ShoppingCart className="inline h-3 w-3 mr-1 -mt-0.5" />
                                            Trade
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* ─── Trade Dialog ─── */}
            <Dialog open={tradeOpen} onOpenChange={setTradeOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Trade Request</DialogTitle>
                    </DialogHeader>
                    {tradeSkin && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 border border-border">
                                {tradeSkin.image && (
                                    <img src={tradeSkin.image} alt={tradeSkin.name} className="w-16 h-12 object-contain" />
                                )}
                                <div className="min-w-0">
                                    <div className="font-medium text-foreground truncate">{tradeSkin.name}</div>
                                    <div className="text-xs text-muted-foreground">{tradeSkin.weapon} · {tradeSkin.wear || tradeSkin.skinType}</div>
                                </div>
                                <div className="ml-auto font-bold text-primary whitespace-nowrap">
                                    {formatPrice(tradeSkin.price)}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Steam Trade Link</Label>
                                <Input
                                    placeholder="https://steamcommunity.com/tradeoffer/new/?partner=...&token=..."
                                    value={tradeLink}
                                    onChange={(e) => setTradeLink(e.target.value)}
                                />
                                <p className="text-[11px] text-muted-foreground">
                                    Steam → Settings → Account → Trade URL
                                </p>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setTradeOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleTradeSubmit} disabled={tradeMutation.isPending}>
                            {tradeMutation.isPending ? 'Submitting...' : 'Send Trade Request'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
