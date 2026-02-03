'use client';

import { motion } from 'framer-motion';
import { Zap, Shield, MessageCircle, Percent, CheckCircle2 } from 'lucide-react';

const badges = [
    { icon: Zap, iconColor: '#FBBF24', title: 'Instant Delivery', description: '24/7 Auto' },
    { icon: Shield, iconColor: '#EF4444', title: 'Secure Payment', description: 'SSL Protected' },
    { icon: MessageCircle, iconColor: '#6366F1', title: 'Live Support', description: '24/7 Online' },
    { icon: Percent, iconColor: '#10B981', title: 'Best Rates', description: 'Guaranteed' },
];

export function TrustBadges() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="w-full bg-white dark:bg-[#18181B] border-t border-[#E2E8F0] dark:border-[#27272A] py-2 lg:py-4 transition-colors"
        >
            <div className="container">
                <div className="grid grid-cols-4 gap-2 lg:gap-6">
                    {badges.map((badge, index) => {
                        const Icon = badge.icon;
                        return (
                            <motion.div
                                key={badge.title}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + index * 0.05 }}
                                className="flex items-center gap-1.5 lg:gap-3"
                            >
                                <div className="w-6 h-6 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl bg-[#F1F5F9] dark:bg-[#27272A] flex items-center justify-center shrink-0">
                                    <Icon className="w-3 h-3 lg:w-5 lg:h-5" style={{ color: badge.iconColor }} />
                                </div>
                                <div className="hidden sm:block min-w-0">
                                    <h4 className="text-[8px] lg:text-xs font-semibold text-[#1A1A1A] dark:text-white truncate">{badge.title}</h4>
                                    <div className="flex items-center gap-0.5 lg:gap-1 text-[7px] lg:text-[10px] text-[#94A3B8] dark:text-[#71717A]">
                                        <CheckCircle2 className="w-2 h-2 lg:w-3 lg:h-3 text-[#10B981]" />
                                        <span className="truncate">{badge.description}</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
}
