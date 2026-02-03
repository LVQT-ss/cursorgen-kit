'use client';

import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function InstantTopUpCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-lg lg:rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] p-3 lg:p-4 h-full flex flex-col justify-between transition-colors"
        >
            {/* Icon */}
            <div className="w-8 h-8 lg:w-12 lg:h-12 rounded-lg lg:rounded-xl bg-[#10B981]/10 dark:bg-[#10B981]/20 flex items-center justify-center mb-2 lg:mb-3">
                <Zap className="w-4 h-4 lg:w-6 lg:h-6 text-[#10B981]" />
            </div>

            {/* Content */}
            <div className="flex-1">
                <h3 className="text-[#1A1A1A] dark:text-white text-[11px] lg:text-base font-semibold mb-0.5 lg:mb-1">Instant Top-up</h3>
                <p className="text-[#94A3B8] dark:text-[#71717A] text-[8px] lg:text-xs">Mobile, PC & Web games.</p>
            </div>

            {/* Start button */}
            <Link href="/topup" className="mt-2 lg:mt-3">
                <motion.div
                    whileHover={{ x: 4 }}
                    className="flex items-center justify-between text-[#1A1A1A] dark:text-white"
                >
                    <span className="text-[9px] lg:text-sm font-medium">Start</span>
                    <ArrowRight className="w-3 h-3 lg:w-4 lg:h-4 text-[#94A3B8] dark:text-[#71717A]" />
                </motion.div>
            </Link>
        </motion.div>
    );
}
