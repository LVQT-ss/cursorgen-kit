'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { useLocale } from 'next-intl';

const badgesVi = [
    { image: '/images/cards/badge_delivery.png', title: 'Giao Hàng Tức Thì', description: 'Tự động 24/7' },
    { image: '/images/cards/badge_security.png', title: 'Thanh Toán An Toàn', description: 'SSL bảo vệ' },
    { image: '/images/cards/badge_support.png', title: 'Hỗ Trợ Trực Tuyến', description: 'Online 24/7' },
    { image: '/images/cards/badge_bestprice.png', title: 'Giá Tốt Nhất', description: 'Cam kết' },
];

const badgesEn = [
    { image: '/images/cards/badge_delivery.png', title: 'Instant Delivery', description: '24/7 Auto' },
    { image: '/images/cards/badge_security.png', title: 'Secure Payment', description: 'SSL Protected' },
    { image: '/images/cards/badge_support.png', title: 'Live Support', description: '24/7 Online' },
    { image: '/images/cards/badge_bestprice.png', title: 'Best Rates', description: 'Guaranteed' },
];

export function TrustBadges() {
    const locale = useLocale();
    const badges = locale === 'vi' ? badgesVi : badgesEn;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="w-full bg-card border-t border-border py-4 lg:py-6 transition-colors"
        >
            <div className="container">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-6">
                    {badges.map((badge, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + index * 0.05 }}
                            className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 rounded-xl hover:bg-accent/50 transition-colors"
                        >
                            <div className="w-8 h-8 lg:w-11 lg:h-11 rounded-xl overflow-hidden shrink-0 shadow-md">
                                <Image
                                    src={badge.image}
                                    alt={badge.title}
                                    width={44}
                                    height={44}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="min-w-0">
                                <h4 className="text-[9px] lg:text-sm font-bold text-foreground truncate">{badge.title}</h4>
                                <div className="flex items-center gap-0.5 lg:gap-1 text-[8px] lg:text-xs text-muted-foreground">
                                    <CheckCircle2 className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-emerald-500 shrink-0" />
                                    <span className="truncate">{badge.description}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}
