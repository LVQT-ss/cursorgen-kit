'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Users } from 'lucide-react';
import Link from 'next/link';

export function SocialBoostCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            whileHover={{ y: -2 }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-4 h-full transition-colors"
        >
            <div className="absolute -right-4 -bottom-4 w-16 lg:w-24 h-16 lg:h-24 bg-primary/10 rounded-full blur-xl pointer-events-none" />

            <Link href="/social" className="relative flex flex-col h-full justify-between">
                <div className="flex items-center gap-0.5 lg:gap-1 mb-1 lg:mb-2">
                    <Users className="w-2 h-2 lg:w-3 lg:h-3 text-primary" />
                    <span className="text-[7px] lg:text-[10px] font-bold text-primary uppercase">Boost</span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2 flex-1">
                    <div className="w-6 h-6 lg:w-10 lg:h-10 rounded-lg bg-muted flex items-center justify-center">
                        <TrendingUp className="w-3 h-3 lg:w-5 lg:h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-[9px] lg:text-sm font-bold text-foreground">Social</h3>
                        <p className="text-[7px] lg:text-xs text-muted-foreground">Boost</p>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
