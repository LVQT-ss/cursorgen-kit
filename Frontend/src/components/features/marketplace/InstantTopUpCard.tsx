'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';

export function InstantTopUpCard() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -3, boxShadow: '0 8px 25px hsla(160, 84%, 39%, 0.15)' }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-5 h-full flex flex-col justify-between transition-all duration-300"
        >
            {/* Gradient corner */}
            <div className="absolute -right-6 -top-6 w-20 lg:w-28 h-20 lg:h-28 rounded-full blur-2xl opacity-20 bg-emerald-400 pointer-events-none" />

            {/* Icon */}
            <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-xl overflow-hidden mb-2 lg:mb-3 shadow-lg shadow-emerald-500/20">
                <Image
                    src="/images/cards/topup.png"
                    alt="Top-up"
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Content */}
            <div className="flex-1">
                <h3 className="text-foreground text-[11px] lg:text-base font-bold font-heading mb-0.5 lg:mb-1">
                    {isVi ? 'Nạp Game Tức Thì' : 'Instant Top-up'}
                </h3>
                <p className="text-muted-foreground text-[8px] lg:text-xs">
                    {isVi ? 'Mobile, PC & Web games' : 'Mobile, PC & Web games'}
                </p>
            </div>

            {/* CTA */}
            <Link href="/topup" className="mt-2 lg:mt-3 group">
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                    <span className="text-[10px] lg:text-sm font-bold font-heading tracking-wide group-hover:underline underline-offset-4">
                        {isVi ? 'Bắt đầu' : 'Start'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform group-hover:translate-x-1.5" />
                </div>
            </Link>
        </motion.div>
    );
}
