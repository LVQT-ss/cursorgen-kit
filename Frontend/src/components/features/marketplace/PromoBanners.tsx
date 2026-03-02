'use client';

import { motion } from 'framer-motion';
import { Zap, Crown, Music, Tv, Bot, Sparkles, Gift, TrendingUp } from 'lucide-react';
import Link from 'next/link';

interface PromoBanner {
    id: number;
    title: string;
    subtitle: string;
    price?: string;
    icon: typeof Zap;
    gradient: string;
    href: string;
}

const promoBanners: PromoBanner[] = [
    {
        id: 1,
        title: 'Spotify',
        subtitle: '1 Tháng',
        price: '29K',
        icon: Music,
        gradient: 'from-[#1DB954] to-[#191414]',
        href: '/services/spotify',
    },
    {
        id: 2,
        title: 'Netflix',
        subtitle: '4K Premium',
        price: '49K',
        icon: Tv,
        gradient: 'from-[#E50914] to-[#831010]',
        href: '/services/netflix',
    },
    {
        id: 3,
        title: 'ChatGPT',
        subtitle: 'Plus 1 Month',
        price: '99K',
        icon: Bot,
        gradient: 'from-[#10A37F] to-[#0D8A6A]',
        href: '/services/chatgpt',
    },
    {
        id: 4,
        title: 'Gift Card',
        subtitle: 'Steam/Google',
        price: 'Hot',
        icon: Gift,
        gradient: 'from-[#0EA5E9] to-[#0284C7]',
        href: '/giftcard',
    },
];

export function PromoBanners() {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4">
            {promoBanners.map((banner, index) => {
                const Icon = banner.icon;
                return (
                    <Link key={banner.id} href={banner.href}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                            whileHover={{ y: -4, scale: 1.02 }}
                            className={`relative overflow-hidden rounded-xl lg:rounded-2xl bg-gradient-to-br ${banner.gradient} p-3 lg:p-5 shadow-lg cursor-pointer h-full min-h-[80px] lg:min-h-[120px]`}
                        >
                            {/* Glow effect */}
                            <div className="absolute -right-4 -top-4 w-20 lg:w-32 h-20 lg:h-32 bg-white/10 rounded-full blur-2xl" />

                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="text-white text-sm lg:text-xl font-bold">{banner.title}</h3>
                                        <p className="text-white/70 text-[9px] lg:text-sm">{banner.subtitle}</p>
                                    </div>
                                    <Icon className="w-5 h-5 lg:w-8 lg:h-8 text-white/80" />
                                </div>
                                {banner.price && (
                                    <div className="mt-2 lg:mt-4">
                                        <span className="inline-flex items-center gap-1 px-2 lg:px-3 py-0.5 lg:py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-[10px] lg:text-sm font-bold">
                                            <Sparkles className="w-2.5 h-2.5 lg:w-4 lg:h-4" />
                                            {banner.price}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </Link>
                );
            })}
        </div>
    );
}
