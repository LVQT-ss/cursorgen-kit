'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Gamepad2, Flame, Key, CreditCard, Crosshair, Facebook, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';

interface CarouselItem {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    icon: typeof Gamepad2;
    iconColor: string;
    accentColor: string;
    gradientFrom: string;
    gradientTo: string;
    href: string;
    stats: string;
}

const carouselItems: CarouselItem[] = [
    {
        id: 1,
        title: 'Acc Game Gacha',
        subtitle: 'Premium Accounts',
        description: 'Genshin, HSR, Wuthering Waves & more',
        icon: Gamepad2,
        iconColor: '#0EA5E9',
        accentColor: '#0EA5E9',
        gradientFrom: '#0EA5E9',
        gradientTo: '#0284C7',
        href: '/accounts/game-accounts',
        stats: '10,000+',
    },
    {
        id: 2,
        title: 'Acc Steam',
        subtitle: 'Premium Games',
        description: 'CSGO Prime, GTA V, Rust & more',
        icon: Flame,
        iconColor: '#EF4444',
        accentColor: '#EF4444',
        gradientFrom: '#EF4444',
        gradientTo: '#DC2626',
        href: '/accounts/steam-accounts',
        stats: '3,200+',
    },
    {
        id: 3,
        title: 'Key Game',
        subtitle: 'Activation Keys',
        description: 'Steam, Origin, Epic Games keys',
        icon: Key,
        iconColor: '#F59E0B',
        accentColor: '#F59E0B',
        gradientFrom: '#F59E0B',
        gradientTo: '#D97706',
        href: '/accounts/game-keys',
        stats: '2,500+',
    },
    {
        id: 4,
        title: 'Nạp Gacha',
        subtitle: 'Top-up Services',
        description: 'Genesis Crystals, Stellar Jade',
        icon: CreditCard,
        iconColor: '#10B981',
        accentColor: '#10B981',
        gradientFrom: '#10B981',
        gradientTo: '#059669',
        href: '/services/topup',
        stats: 'Best Rate',
    },
    {
        id: 5,
        title: 'Skins CS2',
        subtitle: 'Trade & Buy',
        description: 'AWP, AK-47, Knife skins 0% fees',
        icon: Crosshair,
        iconColor: '#FBBF24',
        accentColor: '#FBBF24',
        gradientFrom: '#FBBF24',
        gradientTo: '#F59E0B',
        href: '/skins/cs2-skins',
        stats: '10,000+',
    },
    {
        id: 6,
        title: 'Facebook Services',
        subtitle: 'Social Boost',
        description: 'Followers, likes, shares boost',
        icon: Facebook,
        iconColor: '#3B82F6',
        accentColor: '#3B82F6',
        gradientFrom: '#3B82F6',
        gradientTo: '#2563EB',
        href: '/services/social',
        stats: 'Fast',
    },
];

export function PremiumAccountsCard() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const startAutoSlide = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
        }, 4000);
    }, []);

    useEffect(() => {
        if (!isPaused) {
            startAutoSlide();
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isPaused, startAutoSlide]);

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
        // Reset timer
        if (!isPaused) startAutoSlide();
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
        // Reset timer
        if (!isPaused) startAutoSlide();
    };

    const currentItem = carouselItems[currentIndex];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl bg-card border border-border h-full min-h-[140px] lg:min-h-[280px] transition-colors"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent z-20">
                {!isPaused && (
                    <motion.div
                        key={currentIndex}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 4, ease: "linear" }}
                        className="h-full"
                        style={{ backgroundColor: currentItem.accentColor }}
                    />
                )}
            </div>

            {/* Background gradient */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -right-20 -top-20 w-40 lg:w-64 h-40 lg:h-64 rounded-full blur-3xl opacity-20" style={{ backgroundColor: currentItem.accentColor }} />
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col h-full p-3 lg:p-6 pt-4 lg:pt-7">
                {/* Badge */}
                <motion.div
                    key={`badge-${currentItem.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="inline-flex w-fit items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-0.5 lg:py-1 rounded-full bg-primary/10 text-primary text-[8px] lg:text-xs font-semibold uppercase tracking-wider mb-2 lg:mb-4"
                >
                    <span className="w-1 lg:w-1.5 h-1 lg:h-1.5 rounded-full bg-primary animate-pulse" />
                    {currentItem.subtitle}
                </motion.div>

                {/* Main content */}
                <div className="flex-1 flex flex-col justify-center min-h-[60px] lg:min-h-[120px]">
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                            key={`content-${currentItem.id}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20, position: 'absolute' }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-foreground text-lg lg:text-3xl font-bold leading-tight mb-1 lg:mb-2">
                                Dominate Your<br />
                                <span style={{ color: currentItem.accentColor }}>Next Match</span>
                            </h2>

                            {/* Icons row */}
                            <div className="flex items-center gap-1 lg:gap-2 mb-1 lg:mb-3">
                                {[Gamepad2, Flame, Key, CreditCard].map((Icon, idx) => (
                                    <div key={idx} className="w-5 h-5 lg:w-8 lg:h-8 rounded-full bg-muted flex items-center justify-center">
                                        <Icon className="w-2.5 h-2.5 lg:w-4 lg:h-4 text-muted-foreground" />
                                    </div>
                                ))}
                            </div>

                            <p className="text-muted-foreground text-[9px] lg:text-sm">
                                <span className="text-foreground font-semibold">{currentItem.stats}</span> Accounts
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-2 lg:mt-4">
                    <Link href={currentItem.href}>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="group flex items-center gap-1 lg:gap-2 px-3 lg:px-5 py-1.5 lg:py-2.5 bg-primary text-primary-foreground text-[9px] lg:text-sm font-semibold rounded-md lg:rounded-lg"
                        >
                            View Accounts
                            <ArrowRight className="w-3 h-3 lg:w-4 lg:h-4 transition-transform group-hover:translate-x-0.5" />
                        </motion.button>
                    </Link>

                    <div className="flex items-center gap-1 lg:gap-2">
                        <button onClick={prevSlide} className="w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors">
                            <ChevronLeft className="w-3 h-3 lg:w-4 lg:h-4 text-muted-foreground" />
                        </button>
                        <button onClick={nextSlide} className="w-6 h-6 lg:w-8 lg:h-8 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors">
                            <ChevronRight className="w-3 h-3 lg:w-4 lg:h-4 text-muted-foreground" />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
