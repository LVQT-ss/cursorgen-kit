'use client';

import { motion } from 'framer-motion';
import { Flame, Star, Clock, TrendingUp, Zap, Gift, Tag } from 'lucide-react';
import { useLocale } from 'next-intl';

interface FilterTag {
    icon: typeof Flame;
    nameVi: string;
    nameEn: string;
    active?: boolean;
}

const filterTags: FilterTag[] = [
    { icon: Flame, nameVi: 'Bán chạy', nameEn: 'Best Sellers', active: true },
    { icon: Star, nameVi: 'Gợi ý cho bạn', nameEn: 'For You' },
    { icon: Clock, nameVi: 'Hôm nay có gì?', nameEn: "Today's Picks" },
    { icon: Tag, nameVi: 'Dưới 100k', nameEn: 'Under 100k' },
    { icon: Zap, nameVi: 'Deal siêu hot', nameEn: 'Hot Deals' },
    { icon: TrendingUp, nameVi: 'Đánh giá cao', nameEn: 'Top Rated' },
    { icon: Gift, nameVi: 'Xem tất cả', nameEn: 'View All' },
];

export function FilterTags() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="flex items-center gap-2 lg:gap-3 overflow-x-auto pb-2 scrollbar-hide"
        >
            {filterTags.map((tag, index) => {
                const Icon = tag.icon;
                return (
                    <motion.button
                        key={tag.nameEn}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + index * 0.03 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`flex items-center gap-1.5 lg:gap-2 px-3 lg:px-5 py-1.5 lg:py-2.5 rounded-full text-[10px] lg:text-sm font-medium whitespace-nowrap transition-all ${tag.active
                            ? 'bg-gradient-to-r from-primary to-[#F97316] text-white shadow-lg shadow-primary/25'
                            : 'bg-card border border-border text-muted-foreground hover:border-primary hover:text-primary'
                            }`}
                    >
                        <Icon className="w-3 h-3 lg:w-4 lg:h-4" />
                        {isVi ? tag.nameVi : tag.nameEn}
                    </motion.button>
                );
            })}
        </motion.div>
    );
}
