'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';

interface PromoBanner {
    id: number;
    title: string;
    subtitleVi: string;
    subtitleEn: string;
    price?: string;
    illustration: string;
    gradient: string;
    href: string;
}

const promoBanners: PromoBanner[] = [
    {
        id: 1,
        title: 'Spotify',
        subtitleVi: '1 Tháng Premium',
        subtitleEn: '1 Month Premium',
        price: '29K',
        illustration: '/images/cards/promo_spotify.png',
        gradient: 'from-[#1DB954] to-[#191414]',
        href: '/services/spotify',
    },
    {
        id: 2,
        title: 'Netflix',
        subtitleVi: '4K Premium',
        subtitleEn: '4K Premium',
        price: '49K',
        illustration: '/images/cards/promo_netflix.png',
        gradient: 'from-[#E50914] to-[#831010]',
        href: '/services/netflix',
    },
    {
        id: 3,
        title: 'CS2 Boosting',
        subtitleVi: 'Armory Pass • Level • Coin',
        subtitleEn: 'Armory Pass • Level • Coin',
        price: 'New',
        illustration: '/images/cards/promo_chatgpt.png',
        gradient: 'from-[#DC2626] to-[#991B1B]',
        href: '/topup',
    },
    {
        id: 4,
        title: 'Facebook',
        subtitleVi: 'Like • Follow • Kháng Page',
        subtitleEn: 'Likes • Follows • Appeals',
        price: 'Hot',
        illustration: '/images/cards/promo_giftcard.png',
        gradient: 'from-[#1877F2] to-[#0C5DC9]',
        href: '/services',
    },
    {
        id: 5,
        title: 'ChatGPT',
        subtitleVi: 'Plus 1 Tháng',
        subtitleEn: 'Plus 1 Month',
        price: '99K',
        illustration: '/images/cards/promo_chatgpt.png',
        gradient: 'from-[#10A37F] to-[#0D8A6A]',
        href: '/services/chatgpt',
    },
    {
        id: 6,
        title: 'Gift Card',
        subtitleVi: 'Steam / Google',
        subtitleEn: 'Steam / Google',
        price: 'Hot',
        illustration: '/images/cards/promo_giftcard.png',
        gradient: 'from-[#6366F1] to-[#4F46E5]',
        href: '/gift-cards',
    },
];

export function PromoBanners() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-3">
            {promoBanners.map((banner, index) => {
                return (
                    <Link key={banner.id} href={banner.href}>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                            whileHover={{ y: -4, scale: 1.02 }}
                            className={`relative overflow-hidden rounded-xl lg:rounded-2xl bg-gradient-to-br ${banner.gradient} p-3 lg:p-5 shadow-lg cursor-pointer h-full min-h-[80px] lg:min-h-[120px]`}
                        >
                            {/* AI-Generated Illustration */}
                            <div className="absolute right-0 top-0 bottom-0 w-[45%] opacity-30">
                                <Image
                                    src={banner.illustration}
                                    alt=""
                                    fill
                                    className="object-cover object-center"
                                    sizes="120px"
                                />
                            </div>

                            {/* Glow effects */}
                            <div className="absolute -right-4 -top-4 w-20 lg:w-32 h-20 lg:h-32 bg-white/10 rounded-full blur-2xl" />
                            <div className="absolute -left-8 -bottom-8 w-16 lg:w-24 h-16 lg:h-24 bg-white/5 rounded-full blur-xl" />

                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div>
                                    <h3 className="text-white text-sm lg:text-xl font-extrabold">{banner.title}</h3>
                                    <p className="text-white/70 text-[9px] lg:text-sm">
                                        {isVi ? banner.subtitleVi : banner.subtitleEn}
                                    </p>
                                </div>
                                {banner.price && (
                                    <div className="mt-2 lg:mt-4">
                                        <span className="inline-flex items-center gap-1.5 px-3 lg:px-4 py-1 lg:py-2 bg-white/15 backdrop-blur-md rounded-xl text-white text-[11px] lg:text-sm font-bold border border-white/20 shadow-lg">
                                            <Sparkles className="w-3 h-3 lg:w-4 lg:h-4" />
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
