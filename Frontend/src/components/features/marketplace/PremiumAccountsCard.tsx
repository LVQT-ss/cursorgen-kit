'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Package, Shield, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocale } from 'next-intl';

interface CarouselItem {
    id: number;
    titleVi: string;
    titleEn: string;
    descVi: string;
    descEn: string;
    emoji: string;
    accentColor: string;
    gradientFrom: string;
    gradientTo: string;
    href: string;
    statsVi: string;
    statsEn: string;
    bgImage: string;
}

const carouselItems: CarouselItem[] = [
    {
        id: 1,
        titleVi: 'Tài Khoản AI',
        titleEn: 'AI Accounts',
        descVi: 'ChatGPT Plus, Claude Pro, Gemini, Perplexity',
        descEn: 'ChatGPT Plus, Claude Pro, Gemini, Perplexity',
        emoji: '🤖',
        accentColor: '#10B981',
        gradientFrom: '#10B981',
        gradientTo: '#059669',
        href: '/accounts',
        statsVi: '200+ sản phẩm',
        statsEn: '200+ products',
        bgImage: '/images/cards/hero_ai.png',
    },
    {
        id: 2,
        titleVi: 'Streaming & Giải Trí',
        titleEn: 'Streaming & Entertainment',
        descVi: 'Spotify, Netflix, YouTube Premium, Disney+',
        descEn: 'Spotify, Netflix, YouTube Premium, Disney+',
        emoji: '🎵',
        accentColor: '#8B5CF6',
        gradientFrom: '#8B5CF6',
        gradientTo: '#7C3AED',
        href: '/accounts',
        statsVi: 'Giá tốt nhất',
        statsEn: 'Best price',
        bgImage: '/images/cards/hero_streaming.png',
    },
    {
        id: 3,
        titleVi: 'Game & Reroll',
        titleEn: 'Games & Reroll',
        descVi: 'Genshin, HSR, Wuthering Waves & hơn 20 game',
        descEn: 'Genshin, HSR, Wuthering Waves & 20+ games',
        emoji: '🎮',
        accentColor: '#0EA5E9',
        gradientFrom: '#0EA5E9',
        gradientTo: '#0284C7',
        href: '/accounts/game-accounts',
        statsVi: '10,000+ acc',
        statsEn: '10,000+ accounts',
        bgImage: '/images/cards/hero_games.png',
    },
    {
        id: 4,
        titleVi: 'Phần Mềm & VPN',
        titleEn: 'Software & VPN',
        descVi: 'NordVPN, Office 365, Adobe CC, Canva Pro',
        descEn: 'NordVPN, Office 365, Adobe CC, Canva Pro',
        emoji: '🔒',
        accentColor: '#F59E0B',
        gradientFrom: '#F59E0B',
        gradientTo: '#D97706',
        href: '/accounts',
        statsVi: 'Bảo hành',
        statsEn: 'Warranty',
        bgImage: '/images/cards/hero_software.png',
    },
    {
        id: 5,
        titleVi: 'Nạp Game',
        titleEn: 'Game Top-up',
        descVi: 'Genesis Crystals, Stellar Jade, UC, Diamond',
        descEn: 'Genesis Crystals, Stellar Jade, UC, Diamond',
        emoji: '💎',
        accentColor: '#EF4444',
        gradientFrom: '#EF4444',
        gradientTo: '#DC2626',
        href: '/services/topup',
        statsVi: 'Tức thì',
        statsEn: 'Instant',
        bgImage: '/images/cards/hero_topup.png',
    },
];

const TYPING_PRODUCTS = ['ChatGPT Plus', 'Spotify Premium', 'Netflix 4K', 'NordVPN', 'Canva Pro', 'YouTube Premium'];

export function PremiumAccountsCard() {
    const locale = useLocale() as 'vi' | 'en';
    const isVi = locale === 'vi';
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [typingText, setTypingText] = useState('');
    const [typingIndex, setTypingIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Auto-slide
    const startAutoSlide = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
        }, 5000);
    }, []);

    useEffect(() => {
        if (!isPaused) startAutoSlide();
        else if (intervalRef.current) clearInterval(intervalRef.current);
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [isPaused, startAutoSlide]);

    // Typewriter effect
    useEffect(() => {
        const word = TYPING_PRODUCTS[typingIndex];
        const timer = setTimeout(() => {
            if (!isDeleting) {
                setTypingText(word.slice(0, typingText.length + 1));
                if (typingText.length === word.length) {
                    setTimeout(() => setIsDeleting(true), 1800);
                }
            } else {
                setTypingText(word.slice(0, typingText.length - 1));
                if (typingText.length === 0) {
                    setIsDeleting(false);
                    setTypingIndex((prev) => (prev + 1) % TYPING_PRODUCTS.length);
                }
            }
        }, isDeleting ? 40 : 80);
        return () => clearTimeout(timer);
    }, [typingText, isDeleting, typingIndex]);

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % carouselItems.length);
        if (!isPaused) startAutoSlide();
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
        if (!isPaused) startAutoSlide();
    };

    const currentItem = carouselItems[currentIndex];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-lg lg:rounded-2xl h-full min-h-[180px] lg:min-h-[300px] transition-colors hero-gradient"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* AI-Generated Background Image */}
            <AnimatePresence mode="popLayout">
                <motion.div
                    key={`bg-${currentItem.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.80 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 z-0"
                >
                    <Image
                        src={currentItem.bgImage}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority
                    />
                </motion.div>
            </AnimatePresence>

            {/* Dot Pattern Overlay */}
            <div className="absolute inset-0 hero-dots pointer-events-none z-[1]" />

            {/* Dark Scrim for text readability */}
            <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/60 via-black/30 to-black/20 pointer-events-none" />

            {/* Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-transparent z-20">
                {!isPaused && (
                    <motion.div
                        key={currentIndex}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 5, ease: "linear" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: currentItem.accentColor }}
                    />
                )}
            </div>

            {/* Animated Background Orb */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    key={`orb-${currentItem.id}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.15, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="absolute -right-10 -top-10 w-48 lg:w-80 h-48 lg:h-80 rounded-full blur-3xl"
                    style={{ backgroundColor: currentItem.accentColor }}
                />
                <div className="absolute -left-10 -bottom-10 w-32 lg:w-48 h-32 lg:h-48 rounded-full blur-3xl opacity-10"
                    style={{ backgroundColor: currentItem.gradientTo }} />
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col h-full p-4 lg:p-8 pt-5 lg:pt-8">
                {/* Top: Brand badge */}
                <div className="flex items-center justify-between mb-3 lg:mb-5">
                    <motion.div
                        key={`badge-${currentItem.id}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-4 py-1 lg:py-1.5 rounded-full text-[9px] lg:text-xs font-bold uppercase tracking-wider backdrop-blur-md"
                        style={{
                            backgroundColor: `${currentItem.accentColor}30`,
                            color: '#ffffff',
                            border: `1px solid ${currentItem.accentColor}50`,
                            textShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        }}
                    >
                        <span className="text-sm lg:text-base">{currentItem.emoji}</span>
                        {isVi ? currentItem.titleVi : currentItem.titleEn}
                    </motion.div>

                    <div className="hidden lg:flex items-center gap-1.5">
                        {carouselItems.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => { setCurrentIndex(i); if (!isPaused) startAutoSlide(); }}
                                className="transition-all duration-300"
                            >
                                <div className={`rounded-full transition-all duration-300 ${i === currentIndex ? 'w-6 h-2' : 'w-2 h-2'}`}
                                    style={{ backgroundColor: i === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.4)' }}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Middle: Main content */}
                <div className="flex-1 flex flex-col justify-center">
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                            key={`content-${currentItem.id}`}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30, position: 'absolute' }}
                            transition={{ duration: 0.35 }}
                        >
                            <h2 className="text-xl lg:text-4xl font-extrabold leading-tight mb-1.5 lg:mb-3 text-white tracking-tight" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                                {isVi ? 'Mua ' : 'Buy '}
                                <span className="typewriter-cursor inline-block min-w-[100px] lg:min-w-[220px]" style={{ borderColor: '#ffffff' }}>
                                    {typingText}
                                </span>
                                <br />
                                <span style={{ background: `linear-gradient(135deg, ${currentItem.gradientFrom}, #ffffff)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    {isVi ? 'Chính Hãng — Giá Tốt' : 'Authentic — Best Price'}
                                </span>
                            </h2>

                            <p className="text-white/80 text-[10px] lg:text-sm max-w-md" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                                {isVi ? currentItem.descVi : currentItem.descEn}
                            </p>

                            {/* Mini features */}
                            <div className="flex items-center gap-3 lg:gap-5 mt-2 lg:mt-4">
                                {[
                                    { icon: Zap, textVi: 'Giao tức thì', textEn: 'Instant' },
                                    { icon: Shield, textVi: 'Bảo hành', textEn: 'Warranty' },
                                    { icon: Sparkles, textVi: currentItem.statsVi, textEn: currentItem.statsEn },
                                ].map((feat, idx) => (
                                    <div key={idx} className="flex items-center gap-1 text-[8px] lg:text-xs text-white/70" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>
                                        <feat.icon className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-white/80" />
                                        <span>{isVi ? feat.textVi : feat.textEn}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Footer: CTA + Nav */}
                <div className="flex items-center justify-between mt-3 lg:mt-5">
                    <Link href={currentItem.href}>
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className="group flex items-center gap-1.5 lg:gap-2.5 px-5 lg:px-8 py-2.5 lg:py-3 text-white text-[10px] lg:text-sm font-bold font-heading rounded-xl lg:rounded-2xl shadow-lg tracking-wide uppercase"
                            style={{
                                background: `linear-gradient(135deg, ${currentItem.gradientFrom}, ${currentItem.gradientTo})`,
                                boxShadow: `0 4px 15px ${currentItem.gradientFrom}40, 0 8px 30px ${currentItem.gradientFrom}20`,
                            }}
                        >
                            {isVi ? 'Mua Ngay' : 'Buy Now'}
                            <ArrowRight className="w-3 h-3 lg:w-4 lg:h-4 transition-transform group-hover:translate-x-1" />
                        </motion.button>
                    </Link>

                    <div className="flex items-center gap-1 lg:gap-2">
                        <button onClick={prevSlide} className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white/10 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-all duration-200 border border-white/15 hover:border-white/30 hover:scale-105 active:scale-95">
                            <ChevronLeft className="w-3.5 h-3.5 lg:w-4.5 lg:h-4.5 text-white" />
                        </button>
                        <button onClick={nextSlide} className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white/10 hover:bg-white/25 backdrop-blur-md flex items-center justify-center transition-all duration-200 border border-white/15 hover:border-white/30 hover:scale-105 active:scale-95">
                            <ChevronRight className="w-3.5 h-3.5 lg:w-4.5 lg:h-4.5 text-white" />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
