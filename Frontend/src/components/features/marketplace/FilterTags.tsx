'use client';

import { motion } from 'framer-motion';
import { Flame, Star, Clock, TrendingUp, Zap, Gift, Tag } from 'lucide-react';

interface FilterTag {
    icon: typeof Flame;
    name: string;
    active?: boolean;
}

const filterTags: FilterTag[] = [
    { icon: Flame, name: 'Bán chạy', active: true },
    { icon: Star, name: 'Gợi ý cho bạn' },
    { icon: Clock, name: 'Hôm nay có gì?' },
    { icon: Tag, name: 'Dưới 100k' },
    { icon: Zap, name: 'Deal siêu hot' },
    { icon: TrendingUp, name: 'Đánh giá cao' },
    { icon: Gift, name: 'Xem tất cả' },
];

export function FilterTags() {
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
                        key={tag.name}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + index * 0.03 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`flex items-center gap-1.5 lg:gap-2 px-3 lg:px-5 py-1.5 lg:py-2.5 rounded-full text-[10px] lg:text-sm font-medium whitespace-nowrap transition-all ${tag.active
                                ? 'bg-gradient-to-r from-[#EF4444] to-[#F97316] text-white shadow-lg'
                                : 'bg-white dark:bg-gray-800 border border-[#E2E8F0] dark:border-gray-700 text-[#64748B] hover:border-[#6366F1] hover:text-[#6366F1]'
                            }`}
                    >
                        <Icon className="w-3 h-3 lg:w-4 lg:h-4" />
                        {tag.name}
                    </motion.button>
                );
            })}
        </motion.div>
    );
}
