'use client';

import { motion } from 'framer-motion';
import {
    MarketplaceHeader,
    PremiumAccountsCard,
    CS2SkinsCard,
    PopularServicesCard,
    InstantTopUpCard,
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
                    className="grid grid-cols-2 lg:grid-cols-2 gap-2 lg:gap-4"
                >
                    {/* Left - Carousel (50%) */}
                    <div className="col-span-2 lg:col-span-1 lg:row-span-2">
                        <PremiumAccountsCard />
                    </div>

                    {/* Right Top - CS2 Skins */}
                    <div className="col-span-2 lg:col-span-1">
                        <CS2SkinsCard />
                    </div>

                    {/* Right Bottom - 2 cards side by side */}
                    <div className="col-span-1">
                        <PopularServicesCard />
                    </div>
                    <div className="col-span-1">
                        <InstantTopUpCard />
                    </div>
                </motion.section>
            </div>

            {/* Trust Badges Footer */}
            <TrustBadges />
        </div>
    );
}
