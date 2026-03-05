'use client';

import { memo } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Sparkles, ChevronRight } from 'lucide-react';
import { useTopProducts } from '@/hooks/useTopProducts';
import { ProductCard } from './ProductCard';

const texts = {
    vi: {
        viewAll: 'Xem tất cả',
        accountsTitle: 'Có thể bạn cần: Tài Khoản Game',
        digitalTitle: 'Có thể bạn cần: Giải Trí & Học Tập',
        servicesTitle: 'Có thể bạn cần: Dịch Vụ Nạp',
        socialTitle: 'Có thể bạn cần: Dịch Vụ MXH',
        skinsTitle: 'Có thể bạn cần: CS2 Skins',
    },
    en: {
        viewAll: 'View All',
        accountsTitle: 'You May Also Need: Game Accounts',
        digitalTitle: 'You May Also Need: Entertainment & Learning',
        servicesTitle: 'You May Also Need: Top-up Services',
        socialTitle: 'You May Also Need: Social Media Services',
        skinsTitle: 'You May Also Need: CS2 Skins',
    },
};

interface CrossDomainPromotionProps {
    /** Current domain to EXCLUDE from recommendations */
    currentDomainCode: string;
    limit?: number;
}

/**
 * Shows top-selling products from OTHER domains.
 * E.g., on an Account detail page, show top Services & Skins.
 */
export const CrossDomainPromotion = memo(function CrossDomainPromotion({
    currentDomainCode,
    limit = 5,
}: CrossDomainPromotionProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;

    // Show other domains (not the current one)
    const showAccounts = currentDomainCode !== 'ACCOUNT';
    const showDigital = currentDomainCode !== 'DIGITAL_SERVICE';
    const showServices = currentDomainCode !== 'SERVICE';
    const showSocial = currentDomainCode !== 'SOCIAL_SERVICE';
    const showSkins = currentDomainCode !== 'SKIN';

    const { data: accounts } = useTopProducts(showAccounts ? 'ACCOUNT' : null, limit);
    const { data: digital } = useTopProducts(showDigital ? 'DIGITAL_SERVICE' : null, limit);
    const { data: services } = useTopProducts(showServices ? 'SERVICE' : null, limit);
    const { data: socialServices } = useTopProducts(showSocial ? 'SOCIAL_SERVICE' : null, limit);
    const { data: skins } = useTopProducts(showSkins ? 'SKIN' : null, limit);

    const sections = [
        { show: showAccounts && accounts.length > 0, title: t.accountsTitle, data: accounts, href: `/${locale}/accounts` },
        { show: showDigital && digital.length > 0, title: t.digitalTitle, data: digital, href: `/${locale}/digital-services` },
        { show: showServices && services.length > 0, title: t.servicesTitle, data: services, href: `/${locale}/services` },
        { show: showSocial && socialServices.length > 0, title: t.socialTitle, data: socialServices, href: `/${locale}/social-services` },
        { show: showSkins && skins.length > 0, title: t.skinsTitle, data: skins, href: `/${locale}/skins` },
    ].filter(s => s.show);

    if (sections.length === 0) return null;

    // Only show the first matching cross-domain to avoid page being too long
    const section = sections[0];

    return (
        <section className="py-6 sm:py-8">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-500" />
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                        {section.title}
                    </h2>
                </div>
                <Link
                    href={section.href}
                    className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
                >
                    {t.viewAll}
                    <ChevronRight className="w-4 h-4" />
                </Link>
            </div>

            {/* Mobile: Horizontal scroll */}
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory md:hidden">
                {section.data.map((product) => (
                    <div
                        key={product.id}
                        className="flex-shrink-0 w-[45vw] sm:w-[35vw] snap-start"
                    >
                        <ProductCard product={product as any} />
                    </div>
                ))}
            </div>

            {/* Desktop: Grid */}
            <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                {section.data.map((product) => (
                    <ProductCard key={product.id} product={product as any} />
                ))}
            </div>
        </section>
    );
});
