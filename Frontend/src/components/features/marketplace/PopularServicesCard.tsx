'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Music2, Tv, Bot } from 'lucide-react';
import Link from 'next/link';

interface ServiceItem {
    name: string;
    volume: string;
    icon: typeof Music2;
    iconColor: string;
    dotColor: string;
}

const services: ServiceItem[] = [
    { name: 'Spotify Premium', volume: '1.2k', icon: Music2, iconColor: '#1DB954', dotColor: '#1DB954' },
    { name: 'Netflix 4K', volume: '892', icon: Tv, iconColor: '#E50914', dotColor: '#EF4444' },
    { name: 'ChatGPT Plus', volume: '654', icon: Bot, iconColor: '#10A37F', dotColor: '#F59E0B' },
];

export function PopularServicesCard() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="rounded-lg lg:rounded-2xl bg-card border border-border p-3 lg:p-4 h-full transition-colors"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-2 lg:mb-3">
                <div className="flex items-center gap-1.5 lg:gap-2">
                    <TrendingUp className="w-3 h-3 lg:w-4 lg:h-4 text-[#10B981]" />
                    <h3 className="text-foreground text-[10px] lg:text-sm font-semibold">Popular Services</h3>
                </div>
                <span className="text-muted-foreground text-[8px] lg:text-xs">24h Volume</span>
            </div>

            {/* Service List */}
            <div className="space-y-1.5 lg:space-y-2">
                {services.map((service) => {
                    return (
                        <Link key={service.name} href="/services">
                            <motion.div
                                whileHover={{ backgroundColor: 'var(--accent)' }}
                                className="flex items-center justify-between py-1 lg:py-1.5 px-1.5 lg:px-2 rounded-md cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-1.5 lg:gap-2">
                                    <span className="w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full" style={{ backgroundColor: service.dotColor }} />
                                    <span className="text-foreground text-[9px] lg:text-sm">{service.name}</span>
                                </div>
                                <span className="text-muted-foreground text-[8px] lg:text-xs">{service.volume}</span>
                            </motion.div>
                        </Link>
                    );
                })}
            </div>
        </motion.div>
    );
}
