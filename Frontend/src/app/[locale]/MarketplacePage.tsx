'use client';

import { Suspense } from 'react';
import { motion } from 'framer-motion';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import {
    MarketplaceHeader,
    PremiumAccountsCard,
    CS2SkinsCard,
    PopularServicesCard,
    LicensedGamesCard,
    InstantTopUpCard,
    SoftwareKeysCard,
    SocialBoostCard,
    TrustBadges,
    PromoBanners,
    FilterTags,
    WebDevCard,
    ServiceShowcase,
} from '@/components/features/marketplace';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';
import { RecentlyViewedProducts } from '@/components/features/product/RecentlyViewedProducts';
import { BentoGrid } from '@/components/features/home/BentoGrid';

const HomeCategorySection = dynamic(
    () => import('@/components/features/home/HomeCategorySection').then(mod => mod.HomeCategorySection),
    { ssr: false }
);

const topSellingTexts = {
    vi: {
        topAccounts: 'Tài Khoản Bán Chạy',
        topReroll: 'Acc Reroll Bán Chạy',
        topAI: 'Tài Khoản AI Bán Chạy',
        topServices: 'Dịch Vụ Bán Chạy',
        topSkins: 'Skin Bán Chạy',
        topGiftCards: '🎁 Gift Card Nổi Bật',
        topFacebook: '📱 Dịch Vụ Facebook & MXH',
        topStreaming: '🎵 Streaming & Giải Trí',
    },
    en: {
        topAccounts: 'Top Selling Accounts',
        topReroll: 'Top Selling Reroll Accounts',
        topAI: 'Top Selling AI Accounts',
        topServices: 'Top Selling Services',
        topSkins: 'Top Selling Skins',
        topGiftCards: '🎁 Featured Gift Cards',
        topFacebook: '📱 Facebook & Social Services',
        topStreaming: '🎵 Streaming & Entertainment',
    },
};

export function MarketplacePage() {
    const locale = useLocale() as 'vi' | 'en';
    const t = topSellingTexts[locale] || topSellingTexts.en;

    return (
        <div className="min-h-screen bg-background flex flex-col transition-colors">
            {/* Marketplace Live Header - hidden */}
            {/* <MarketplaceHeader /> */}

            {/* Main Content */}
            <div className="container py-2 lg:py-4 flex-1">
                <motion.section
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="grid grid-cols-4 gap-2 lg:gap-4"
                >
                    {/* Left - Carousel (50%) */}
                    <div className="col-span-4 lg:col-span-2 lg:row-span-2">
                        <PremiumAccountsCard />
                    </div>

                    {/* Right Top - CS2 Skins */}
                    <div className="col-span-4 lg:col-span-2">
                        <CS2SkinsCard />
                    </div>

                    {/* Right Bottom - 4 cards in a row */}
                    <div className="col-span-2 lg:col-span-1">
                        <PopularServicesCard />
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                        <LicensedGamesCard />
                    </div>
                </motion.section>

                {/* Second Row - 4 cards */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="grid grid-cols-4 gap-2 lg:gap-4 mt-2 lg:mt-4"
                >
                    <div className="col-span-2 lg:col-span-1">
                        <InstantTopUpCard />
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                        <SoftwareKeysCard />
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                        <SocialBoostCard />
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                        <WebDevCard />
                    </div>
                </motion.section>

                {/* Promo Banners - Spotify, Netflix, CS2 Boosting, Facebook, ChatGPT, Gift Card */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    className="mt-2 lg:mt-4"
                >
                    <PromoBanners />
                </motion.section>

                {/* All Services Showcase */}
                <ServiceShowcase />

                {/* Bento Grid Categories */}
                <BentoGrid />

                {/* Category Section - Sidebar + 3 Columns */}
                <Suspense fallback={null}>
                    <HomeCategorySection />
                </Suspense>

                {/* Filter Tags - Quick access filters */}
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.4 }}
                    className="mt-4 lg:mt-6"
                >
                    <FilterTags />
                </motion.section>
            </div>

            {/* Top Selling Products by Domain & Category */}
            <div className="container pb-4 lg:pb-8">
                {/* Recently Viewed - shown first if user has history */}
                <RecentlyViewedProducts limit={10} />

                {/* Steam Wallet & Game Services are already under SERVICE domain */}

                {/* Facebook & Social Services — SOCIAL_SERVICE domain */}
                <TopSellingProducts
                    domainCode="SOCIAL_SERVICE"
                    title={t.topFacebook}
                    viewAllHref={`/${locale}/social-services`}
                />

                <TopSellingProducts
                    domainCode="ACCOUNT"
                    title={t.topAccounts}
                    viewAllHref={`/${locale}/accounts`}
                />
                <TopSellingProducts
                    domainCode="ACCOUNT"
                    categorySlug="reroll-accounts"
                    title={t.topReroll}
                    viewAllHref={`/${locale}/accounts/reroll-accounts`}
                />
                <TopSellingProducts
                    domainCode="DIGITAL_SERVICE"
                    categorySlug="ai-accounts"
                    title={t.topAI}
                    viewAllHref={`/${locale}/digital-services/ai-accounts`}
                />

                {/* Streaming — New! */}
                <TopSellingProducts
                    domainCode="DIGITAL_SERVICE"
                    categorySlug="streaming-accounts"
                    title={t.topStreaming}
                    viewAllHref={`/${locale}/digital-services/streaming-accounts`}
                />

                <TopSellingProducts
                    domainCode="SERVICE"
                    title={t.topServices}
                    viewAllHref={`/${locale}/services`}
                />
                <TopSellingProducts
                    domainCode="SKIN"
                    title={t.topSkins}
                    viewAllHref={`/${locale}/skins`}
                />
            </div>

            {/* Trust Badges Footer */}
            <TrustBadges />
        </div>
    );
}
