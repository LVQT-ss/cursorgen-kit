'use client';

import { motion } from 'framer-motion';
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
} from '@/components/features/marketplace';

export function MarketplacePage() {
    return (
        <div className="min-h-screen bg-background flex flex-col transition-colors">
            {/* Marketplace Live Header */}
            <MarketplaceHeader />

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
                        {/* Placeholder for future card */}
                        <div className="rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-4 h-full flex items-center justify-center">
                            <span className="text-muted-foreground text-xs lg:text-sm">More coming soon...</span>
                        </div>
                    </div>
                </motion.section>
            </div>

            {/* Trust Badges Footer */}
            <TrustBadges />
        </div>
    );
}
