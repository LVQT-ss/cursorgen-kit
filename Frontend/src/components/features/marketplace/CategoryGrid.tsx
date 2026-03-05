'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, Wrench, Palette, Globe, ChevronRight } from 'lucide-react';
import { useDomainTypes } from '@/hooks/useCachedCategories';

const domainIcons: Record<string, typeof Package> = {
    ACCOUNT: Package,
    SERVICE: Wrench,
    SOCIAL_SERVICE: Wrench,
    SKIN: Palette,
    WEBAPP: Globe,
};

const domainColors: Record<string, { color: string; bgColor: string }> = {
    ACCOUNT: { color: '#0EA5E9', bgColor: '#F0F9FF' },
    SERVICE: { color: '#F59E0B', bgColor: '#FFFBEB' },
    SOCIAL_SERVICE: { color: '#A855F7', bgColor: '#FAF5FF' },
    SKIN: { color: '#10B981', bgColor: '#ECFDF5' },
    WEBAPP: { color: '#06B6D4', bgColor: '#ECFEFF' },
};

export default function CategoryGrid() {
    const pathname = usePathname();
    const locale = pathname?.startsWith('/vi') ? 'vi' : 'en';
    const { data: domainTypes, isLoading } = useDomainTypes();

    const categories = useMemo(() => {
        const domains = Array.isArray(domainTypes) ? domainTypes : [];
        return domains
            .filter((dt: any) => dt.isActive)
            .flatMap((dt: any) => {
                const cats = dt.categories || [];
                return cats.map((cat: any) => ({
                    ...cat,
                    domainType: dt,
                    icon: domainIcons[dt.code] || Package,
                    colors: domainColors[dt.code] || domainColors.ACCOUNT,
                }));
            });
    }, [domainTypes]);

    if (isLoading) {
        return (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                        <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-100 dark:bg-gray-800">
                            <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-700" />
                            <div className="w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (categories.length === 0) return null;

    return (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat: any, index: number) => {
                const Icon = cat.icon;
                const name = locale === 'vi' ? (cat.nameVi || cat.nameEn) : (cat.nameEn || cat.nameVi);
                const dt = cat.domainType;
                const domainSlug = locale === 'vi' ? (dt.slugVi || dt.slugEn) : (dt.slugEn || dt.slugVi);
                const catSlug = locale === 'vi' ? (cat.slugVi || cat.slugEn) : (cat.slugEn || cat.slugVi);

                return (
                    <motion.div
                        key={cat.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                    >
                        <Link
                            href={`/${domainSlug}/${catSlug}`}
                            className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl transition-all hover:shadow-md hover:-translate-y-0.5 group"
                            style={{ backgroundColor: cat.colors.bgColor + '60' }}
                        >
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                                style={{ backgroundColor: cat.colors.bgColor }}
                            >
                                <Icon className="w-5 h-5" style={{ color: cat.colors.color }} />
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-center line-clamp-2">
                                {name}
                            </span>
                        </Link>
                    </motion.div>
                );
            })}
        </div>
    );
}
