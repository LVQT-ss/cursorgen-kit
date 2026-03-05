'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Music2, Tv, Bot } from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';

interface ServiceItem {
    nameVi: string;
    nameEn: string;
    volume: string;
    icon: typeof Music2;
    iconColor: string;
    dotColor: string;
}

const services: ServiceItem[] = [
    { nameVi: 'Spotify Premium', nameEn: 'Spotify Premium', volume: '1.2k', icon: Music2, iconColor: '#1DB954', dotColor: '#1DB954' },
    { nameVi: 'Netflix 4K', nameEn: 'Netflix 4K', volume: '892', icon: Tv, iconColor: '#E50914', dotColor: '#EF4444' },
    { nameVi: 'ChatGPT Plus', nameEn: 'ChatGPT Plus', volume: '654', icon: Bot, iconColor: '#10A37F', dotColor: '#F59E0B' },
];

export function PopularServicesCard() {
    const locale = useLocale();
    const isVi = locale === 'vi';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            whileHover={{ y: -2, boxShadow: '0 6px 20px hsla(160, 84%, 39%, 0.1)' }}
            className="rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-5 h-full transition-all duration-300"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-2 lg:mb-3">
                <div className="flex items-center gap-1.5 lg:gap-2">
                    <div className="w-5 h-5 lg:w-7 lg:h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                        <TrendingUp className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 text-white" />
                    </div>
                    <h3 className="text-foreground text-[10px] lg:text-sm font-bold font-heading">
                        {isVi ? 'Dịch Vụ Hot' : 'Popular Services'}
                    </h3>
                </div>
                <span className="text-muted-foreground text-[8px] lg:text-xs">
                    {isVi ? 'Lượt mua 24h' : '24h Volume'}
                </span>
            </div>

            {/* Service List */}
            <div className="space-y-1 lg:space-y-1.5">
                {services.map((service) => (
                    <Link key={service.nameEn} href="/services">
                        <motion.div
                            whileHover={{ backgroundColor: 'var(--accent)', x: 2 }}
                            className="flex items-center justify-between py-1.5 lg:py-2 px-2 lg:px-2.5 rounded-lg cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-2 lg:gap-2.5">
                                <span className="w-2 h-2 lg:w-2.5 lg:h-2.5 rounded-full shadow-sm" style={{ backgroundColor: service.dotColor }} />
                                <span className="text-foreground text-[9px] lg:text-sm font-medium">
                                    {isVi ? service.nameVi : service.nameEn}
                                </span>
                            </div>
                            <span className="text-emerald-600 dark:text-emerald-400 text-[8px] lg:text-xs font-semibold">{service.volume}</span>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </motion.div>
    );
}
