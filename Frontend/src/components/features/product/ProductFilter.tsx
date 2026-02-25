'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useLocale } from 'next-intl';
import { X, RotateCcw } from 'lucide-react';

const texts = {
    vi: {
        quickFilter: 'Lọc nhanh',
        sortBy: 'Sắp xếp',
        genres: 'Thể loại',
        priceRange: 'Khoảng giá',
        apply: 'Áp dụng bộ lọc',
        reset: 'Xóa bộ lọc',
        all: 'Tất cả',
        newest: 'Mới nhất',
        oldest: 'Cũ nhất',
        priceAsc: 'Giá tăng dần',
        priceDesc: 'Giá giảm dần',
        rating: 'Đánh giá cao',
        from: 'Từ',
        to: 'Đến',
        selected: 'đã chọn',
        noGenres: 'Không có thể loại con',
    },
    en: {
        quickFilter: 'Quick Filter',
        sortBy: 'Sort By',
        genres: 'Genres',
        priceRange: 'Price Range',
        apply: 'Apply Filters',
        reset: 'Reset Filters',
        all: 'All',
        newest: 'Newest',
        oldest: 'Oldest',
        priceAsc: 'Price: Low to High',
        priceDesc: 'Price: High to Low',
        rating: 'Highest Rated',
        from: 'From',
        to: 'To',
        selected: 'selected',
        noGenres: 'No sub-genres',
    }
};

// Hot/popular quick filter tags
const QUICK_TAGS_VI = ['Hành Động', 'Nhập Vai', 'FPS', 'Phiêu Lưu', 'Chiến Thuật', 'Thể Thao', 'Kinh Dị', 'Nhiều Người Chơi'];
const QUICK_TAGS_EN = ['Action', 'RPG', 'FPS', 'Adventure', 'Strategy', 'Sports', 'Horror', 'Multiplayer'];

interface SubCategory {
    id: string;
    nameVi?: string;
    nameEn?: string;
    name?: string;
}

interface ProductFilterProps {
    subCategories?: SubCategory[];
    selectedGenreIds?: string[];
    onGenreIdsChange?: (ids: string[]) => void;
    sortBy?: string;
    onSortChange?: (sort: string) => void;
    priceRange?: [number, number];
    onPriceRangeChange?: (range: [number, number]) => void;
    onFilterApply?: () => void;
    onFilterReset?: () => void;
}

const formatVND = (value: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export function ProductFilter({
    subCategories = [],
    selectedGenreIds = [],
    onGenreIdsChange,
    sortBy = 'newest',
    onSortChange,
    priceRange = [0, 10000000],
    onPriceRangeChange,
    onFilterApply,
    onFilterReset,
}: ProductFilterProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const quickTags = locale === 'vi' ? QUICK_TAGS_VI : QUICK_TAGS_EN;

    const [localPriceMin, setLocalPriceMin] = useState(priceRange[0]);
    const [localPriceMax, setLocalPriceMax] = useState(priceRange[1]);

    useEffect(() => {
        setLocalPriceMin(priceRange[0]);
        setLocalPriceMax(priceRange[1]);
    }, [priceRange]);

    const getName = (cat: SubCategory) => {
        if (locale === 'vi') return cat.nameVi || cat.nameEn || cat.name || '';
        return cat.nameEn || cat.nameVi || cat.name || '';
    };

    const handleGenreToggle = (id: string) => {
        const newIds = selectedGenreIds.includes(id)
            ? selectedGenreIds.filter(i => i !== id)
            : [...selectedGenreIds, id];
        onGenreIdsChange?.(newIds);
    };

    const handleQuickTag = (tag: string) => {
        // Find matching sub-category by name
        const matched = subCategories.find(c => {
            const name = getName(c).toLowerCase();
            return name === tag.toLowerCase() || name.includes(tag.toLowerCase());
        });
        if (matched) {
            handleGenreToggle(matched.id);
        }
    };

    const handleApply = () => {
        onPriceRangeChange?.([localPriceMin, localPriceMax]);
        onFilterApply?.();
    };

    const handleReset = () => {
        onGenreIdsChange?.([]);
        onSortChange?.('newest');
        setLocalPriceMin(0);
        setLocalPriceMax(10000000);
        onPriceRangeChange?.([0, 10000000]);
        onFilterReset?.();
    };

    const activeFilterCount =
        selectedGenreIds.length +
        (sortBy !== 'newest' ? 1 : 0) +
        (localPriceMin > 0 || localPriceMax < 10000000 ? 1 : 0);

    // Filter quick tags to only those matching an actual sub-category
    const availableQuickTags = quickTags.filter(tag =>
        subCategories.some(c => {
            const name = getName(c).toLowerCase();
            return name === tag.toLowerCase() || name.includes(tag.toLowerCase());
        })
    );

    return (
        <div className="space-y-6">
            {/* Quick Filter Tags */}
            {availableQuickTags.length > 0 && (
                <div>
                    <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
                        {t.quickFilter}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {availableQuickTags.map(tag => {
                            const matched = subCategories.find(c => {
                                const name = getName(c).toLowerCase();
                                return name === tag.toLowerCase() || name.includes(tag.toLowerCase());
                            });
                            const isActive = matched ? selectedGenreIds.includes(matched.id) : false;
                            return (
                                <button
                                    key={tag}
                                    onClick={() => handleQuickTag(tag)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${isActive
                                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                        : 'bg-muted/50 text-muted-foreground border-transparent hover:bg-muted hover:text-foreground'
                                        }`}
                                >
                                    {tag}
                                    {isActive && <X className="inline-block w-3 h-3 ml-1" />}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Sort By */}
            <div>
                <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
                    {t.sortBy}
                </h3>
                <Select value={sortBy} onValueChange={(v) => onSortChange?.(v)}>
                    <SelectTrigger className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">{t.newest}</SelectItem>
                        <SelectItem value="oldest">{t.oldest}</SelectItem>
                        <SelectItem value="price-asc">{t.priceAsc}</SelectItem>
                        <SelectItem value="price-desc">{t.priceDesc}</SelectItem>
                        <SelectItem value="rating">{t.rating}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Genre Checkboxes (multi-select) */}
            {subCategories.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                            {t.genres}
                        </h3>
                        {selectedGenreIds.length > 0 && (
                            <span className="text-xs text-primary font-medium">
                                {selectedGenreIds.length} {t.selected}
                            </span>
                        )}
                    </div>
                    <div className="space-y-1 max-h-[240px] overflow-y-auto pr-1">
                        {subCategories.map(cat => (
                            <div
                                key={cat.id}
                                className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-colors ${selectedGenreIds.includes(cat.id)
                                    ? 'bg-primary/10'
                                    : 'hover:bg-muted/50'
                                    }`}
                                onClick={() => handleGenreToggle(cat.id)}
                            >
                                <Checkbox
                                    id={`genre-${cat.id}`}
                                    checked={selectedGenreIds.includes(cat.id)}
                                    onCheckedChange={() => handleGenreToggle(cat.id)}
                                    className="pointer-events-none"
                                />
                                <Label
                                    htmlFor={`genre-${cat.id}`}
                                    className="text-sm cursor-pointer flex-1 pointer-events-none"
                                >
                                    {getName(cat)}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Price Range */}
            <div>
                <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
                    {t.priceRange}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs text-muted-foreground mb-1 block">{t.from}</label>
                        <input
                            type="number"
                            value={localPriceMin}
                            onChange={(e) => setLocalPriceMin(Number(e.target.value))}
                            min={0}
                            step={50000}
                            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                            placeholder="0"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-muted-foreground mb-1 block">{t.to}</label>
                        <input
                            type="number"
                            value={localPriceMax}
                            onChange={(e) => setLocalPriceMax(Number(e.target.value))}
                            min={0}
                            step={50000}
                            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                            placeholder="10,000,000"
                        />
                    </div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                    <span>{formatVND(localPriceMin)}</span>
                    <span className="text-muted-foreground/50">—</span>
                    <span>{formatVND(localPriceMax)}</span>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-border">
                <Button onClick={handleApply} className="w-full" size="sm">
                    {t.apply}
                    {activeFilterCount > 0 && (
                        <span className="ml-2 bg-primary-foreground/20 text-primary-foreground px-1.5 py-0.5 rounded-full text-xs">
                            {activeFilterCount}
                        </span>
                    )}
                </Button>
                {activeFilterCount > 0 && (
                    <Button onClick={handleReset} variant="ghost" className="w-full gap-2" size="sm">
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t.reset}
                    </Button>
                )}
            </div>
        </div>
    );
}
