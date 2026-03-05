'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export function CS2SkinsCard() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            whileHover={{ y: -2 }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border h-full min-h-[100px] lg:min-h-[140px] transition-all duration-300"
        >
            {/* Animated gradient background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -right-10 -top-10 w-32 lg:w-48 h-32 lg:h-48 rounded-full blur-3xl opacity-10 bg-amber-400" />
                <div className="absolute -left-10 -bottom-10 w-24 lg:w-36 h-24 lg:h-36 rounded-full blur-3xl opacity-5 bg-orange-400" />
            </div>

            <div className="relative z-10 flex items-center justify-between h-full p-3 lg:p-6">
                {/* Left content */}
                <div className="flex-1">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-1 px-2 lg:px-3 py-0.5 lg:py-1 rounded-full text-[7px] lg:text-xs font-bold uppercase tracking-wider mb-2 lg:mb-3"
                        style={{ backgroundColor: 'hsla(45, 93%, 55%, 0.12)', color: '#D97706' }}>
                        <span className="w-1 h-1 lg:w-1.5 lg:h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        {isVi ? 'Mới ra mắt' : 'New Hub'}
                    </div>

                    {/* Title */}
                    <h3 className="text-foreground text-sm lg:text-xl font-extrabold font-heading mb-1 lg:mb-2">
                        CS2 Skins & Trading
                    </h3>
                    <p className="text-muted-foreground text-[8px] lg:text-sm mb-2 lg:mb-4 max-w-xs">
                        {isVi ? (
                            <>Mua, bán & giao dịch skin <span className="text-emerald-500 font-semibold">0% phí</span></>
                        ) : (
                            <>Buy, sell & trade skins with <span className="text-emerald-500 font-semibold">0% fees</span></>
                        )}
                    </p>

                    {/* Buttons */}
                    <div className="flex items-center gap-1.5 lg:gap-2">
                        <Link href="/skins/marketplace">
                            <motion.button
                                whileHover={{ scale: 1.05, y: -1 }}
                                whileTap={{ scale: 0.95 }}
                                className="group flex items-center gap-1.5 px-4 lg:px-6 py-2 lg:py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] lg:text-sm font-bold font-heading rounded-xl shadow-lg shadow-amber-500/25 tracking-wide"
                            >
                                Marketplace
                                <ArrowRight className="w-3 h-3 lg:w-4 lg:h-4 transition-transform group-hover:translate-x-1" />
                            </motion.button>
                        </Link>
                        <Link href="/skins/trade">
                            <motion.button
                                whileHover={{ scale: 1.05, y: -1 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-4 lg:px-6 py-2 lg:py-2.5 bg-card/80 backdrop-blur-sm text-foreground text-[9px] lg:text-sm font-semibold font-heading rounded-xl border-2 border-border hover:border-amber-400/50 hover:shadow-[0_0_15px_rgba(245,158,11,0.15)] transition-all duration-200"
                            >
                                Trade Bot
                            </motion.button>
                        </Link>
                    </div>
                </div>

                {/* Right - Illustration */}
                <div className="w-16 h-16 lg:w-28 lg:h-28 rounded-2xl overflow-hidden shrink-0 shadow-lg shadow-amber-500/20">
                    <Image
                        src="/images/cards/cs2skins.png"
                        alt="CS2 Skins"
                        width={112}
                        height={112}
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>
        </motion.div>
    );
}
