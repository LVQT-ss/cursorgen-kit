'use client';

import { motion } from 'framer-motion';
import { Crosshair } from 'lucide-react';
import Link from 'next/link';

export function CS2SkinsCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            whileHover={{ scale: 1.01 }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border h-full min-h-[100px] lg:min-h-[140px] transition-colors"
        >
            {/* Background image placeholder */}
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-muted to-transparent" />

            <div className="relative z-10 flex items-center justify-between h-full p-3 lg:p-5">
                {/* Left content */}
                <div className="flex-1">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-1 px-2 lg:px-2.5 py-0.5 lg:py-1 rounded-md bg-[#FBBF24]/10 text-[#D97706] dark:text-[#FBBF24] text-[7px] lg:text-xs font-semibold uppercase mb-2 lg:mb-3">
                        New Hub
                    </div>

                    {/* Title */}
                    <h3 className="text-foreground text-sm lg:text-xl font-bold mb-1 lg:mb-2">CS2 Skins & Trading</h3>
                    <p className="text-muted-foreground text-[8px] lg:text-sm mb-2 lg:mb-4">
                        Buy, sell & trade skins with <span className="text-[#10B981] font-medium">0% fees</span><br />
                        on direct trades.
                    </p>

                    {/* Buttons */}
                    <div className="flex items-center gap-1.5 lg:gap-2">
                        <Link href="/skins/marketplace">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="px-2.5 lg:px-4 py-1 lg:py-2 bg-primary text-primary-foreground text-[8px] lg:text-xs font-semibold rounded-md"
                            >
                                Marketplace
                            </motion.button>
                        </Link>
                        <Link href="/skins/trade">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="px-2.5 lg:px-4 py-1 lg:py-2 bg-secondary text-secondary-foreground text-[8px] lg:text-xs font-medium rounded-md border border-border"
                            >
                                Trade Bot
                            </motion.button>
                        </Link>
                    </div>
                </div>

                {/* Right - Avatar/Image placeholder */}
                <div className="w-16 h-16 lg:w-28 lg:h-28 rounded-full bg-gradient-to-br from-[#FBBF24]/10 to-[#F59E0B]/5 flex items-center justify-center overflow-hidden shrink-0">
                    <div className="w-14 h-14 lg:w-24 lg:h-24 rounded-full bg-muted flex items-center justify-center">
                        <Crosshair className="w-6 h-6 lg:w-10 lg:h-10 text-[#FBBF24]" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
