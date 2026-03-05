'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';
import { BentoGrid } from '@/components/features/home/BentoGrid';
import { Zap, ShieldCheck, Headphones, ArrowRight, Package, Users, Clock } from 'lucide-react';

const texts = {
    vi: {
        tagline: '🔥 #1 Digital Marketplace Việt Nam',
        heroTitle1: 'Tài Khoản',
        heroTitleAccent: 'Premium',
        heroTitle2: 'Chính Hãng',
        heroDesc: 'Mua tài khoản an toàn, giao hàng tức thì, bảo hành trọn đời. ChatGPT, Spotify, Netflix, Canva và hơn 200+ sản phẩm.',
        cta1: 'Mua Ngay',
        cta2: 'Xem Sản Phẩm',
        statOrders: 'Đơn hàng',
        statCustomers: 'Khách hàng',
        statDelivery: 'Giao hàng',
        statDeliveryValue: '<5 phút',
        instantDelivery: 'Giao Hàng Tức Thì',
        instantDeliveryDesc: 'Nhận tài khoản ngay sau khi thanh toán. Tự động 24/7.',
        secureTransactions: 'Giao Dịch An Toàn',
        secureTransactionsDesc: 'Thanh toán được bảo vệ với bảo mật cấp ngân hàng.',
        support: 'Hỗ Trợ 24/7',
        supportDesc: 'Đội ngũ hỗ trợ luôn sẵn sàng giúp bạn mọi lúc.',
        topAccounts: 'Tài Khoản Bán Chạy',
        topServices: 'Dịch Vụ Bán Chạy',
    },
    en: {
        tagline: '🔥 #1 Digital Marketplace Vietnam',
        heroTitle1: 'Premium',
        heroTitleAccent: 'Accounts',
        heroTitle2: '& Services',
        heroDesc: 'Buy secure accounts, instant delivery, lifetime warranty. ChatGPT, Spotify, Netflix, Canva and 200+ products.',
        cta1: 'Buy Now',
        cta2: 'Browse Products',
        statOrders: 'Orders',
        statCustomers: 'Customers',
        statDelivery: 'Delivery',
        statDeliveryValue: '<5 min',
        instantDelivery: 'Instant Delivery',
        instantDeliveryDesc: 'Get your accounts immediately after payment. Automated 24/7.',
        secureTransactions: 'Secure Transactions',
        secureTransactionsDesc: 'Your payments are protected with bank-grade security.',
        support: '24/7 Support',
        supportDesc: 'Our support team is always ready to help you.',
        topAccounts: 'Top Selling Accounts',
        topServices: 'Top Selling Services',
    },
};

const CYCLING_WORDS_VI = ['ChatGPT Plus', 'Spotify Premium', 'Netflix', 'Canva Pro', 'NordVPN', 'YouTube Premium', 'Adobe CC', 'Duolingo'];
const CYCLING_WORDS_EN = ['ChatGPT Plus', 'Spotify Premium', 'Netflix', 'Canva Pro', 'NordVPN', 'YouTube Premium', 'Adobe CC', 'Duolingo'];

const FLOATING_LOGOS = [
    { name: 'ChatGPT', emoji: '🤖', color: 'from-green-400 to-emerald-500' },
    { name: 'Spotify', emoji: '🎵', color: 'from-green-500 to-green-600' },
    { name: 'Netflix', emoji: '🎬', color: 'from-red-500 to-red-600' },
    { name: 'Canva', emoji: '🎨', color: 'from-blue-400 to-purple-500' },
    { name: 'VPN', emoji: '🔒', color: 'from-blue-500 to-blue-600' },
    { name: 'YouTube', emoji: '▶️', color: 'from-red-500 to-red-700' },
];

function TypewriterText({ words }: { words: string[] }) {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [displayText, setDisplayText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = words[currentWordIndex];
        const timeout = setTimeout(() => {
            if (!isDeleting) {
                setDisplayText(currentWord.slice(0, displayText.length + 1));
                if (displayText.length === currentWord.length) {
                    setTimeout(() => setIsDeleting(true), 2000);
                }
            } else {
                setDisplayText(currentWord.slice(0, displayText.length - 1));
                if (displayText.length === 0) {
                    setIsDeleting(false);
                    setCurrentWordIndex((prev) => (prev + 1) % words.length);
                }
            }
        }, isDeleting ? 50 : 100);

        return () => clearTimeout(timeout);
    }, [displayText, isDeleting, currentWordIndex, words]);

    return (
        <span className="typewriter-cursor inline-block min-w-[200px] sm:min-w-[280px]">
            {displayText}
        </span>
    );
}

function AnimatedCounter({ target, label }: { target: number; label: string }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        const duration = 2000;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(current));
            }
        }, duration / steps);
        return () => clearInterval(timer);
    }, [target]);

    return (
        <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold gradient-text">
                {count.toLocaleString()}+
            </div>
            <div className="text-xs sm:text-sm text-muted-foreground mt-1">{label}</div>
        </div>
    );
}

export default function HomePage() {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const cyclingWords = locale === 'vi' ? CYCLING_WORDS_VI : CYCLING_WORDS_EN;

    return (
        <div className="flex flex-col min-h-[calc(100vh-4rem)]">
            {/* ═══ Hero Section ═══ */}
            <section className="relative w-full overflow-hidden hero-gradient">
                <div className="absolute inset-0 hero-dots" />
                <div className="relative container py-12 md:py-20 lg:py-28">
                    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                        {/* Left: Content */}
                        <div className="flex flex-col space-y-6">
                            {/* Tagline */}
                            <div className="animate-fade-in-up">
                                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20">
                                    {t.tagline}
                                </span>
                            </div>

                            {/* Main Heading */}
                            <div className="animate-fade-in-up animation-delay-100">
                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                                    {t.heroTitle1}{' '}
                                    <span className="gradient-text">{t.heroTitleAccent}</span>
                                    <br />
                                    {t.heroTitle2}
                                </h1>
                            </div>

                            {/* Typewriter */}
                            <div className="animate-fade-in-up animation-delay-200">
                                <div className="flex items-center gap-2 text-lg sm:text-xl text-muted-foreground">
                                    <Package className="h-5 w-5 text-primary flex-shrink-0" />
                                    <TypewriterText words={cyclingWords} />
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-base sm:text-lg text-muted-foreground max-w-lg animate-fade-in-up animation-delay-300">
                                {t.heroDesc}
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-3 animate-fade-in-up animation-delay-400">
                                <Link href="/accounts">
                                    <Button size="lg" className="h-12 px-8 text-base font-semibold glow-button">
                                        {t.cta1}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </Link>
                                <Link href="/accounts">
                                    <Button size="lg" variant="outline" className="h-12 px-8 text-base font-semibold hover:bg-primary/5">
                                        {t.cta2}
                                    </Button>
                                </Link>
                            </div>

                            {/* Stats Bar */}
                            <div className="flex gap-6 sm:gap-10 pt-4 animate-fade-in-up animation-delay-500">
                                <AnimatedCounter target={5000} label={t.statOrders} />
                                <AnimatedCounter target={2000} label={t.statCustomers} />
                                <div className="text-center">
                                    <div className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-1">
                                        <Clock className="h-5 w-5 sm:h-6 sm:w-6" style={{ WebkitTextFillColor: 'initial' }} />
                                        {t.statDeliveryValue}
                                    </div>
                                    <div className="text-xs sm:text-sm text-muted-foreground mt-1">{t.statDelivery}</div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Floating Logo Grid */}
                        <div className="hidden lg:grid grid-cols-3 gap-4 relative">
                            {FLOATING_LOGOS.map((logo, i) => (
                                <div
                                    key={logo.name}
                                    className={`logo-card p-6 flex flex-col items-center gap-3 ${i % 2 === 0 ? 'animate-float' : 'animate-float-delayed'
                                        }`}
                                    style={{ animationDelay: `${i * 0.3}s` }}
                                >
                                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${logo.color} flex items-center justify-center text-2xl shadow-lg`}>
                                        {logo.emoji}
                                    </div>
                                    <span className="text-sm font-semibold text-foreground/80">{logo.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ Bento Grid Categories ═══ */}
            <BentoGrid />

            {/* ═══ Features Grid ═══ */}
            <section className="w-full py-16 md:py-24 bg-background px-4 md:px-6">
                <div className="container grid gap-6 md:grid-cols-3">
                    {[
                        { icon: Zap, title: t.instantDelivery, desc: t.instantDeliveryDesc, accent: 'border-l-amber-500' },
                        { icon: ShieldCheck, title: t.secureTransactions, desc: t.secureTransactionsDesc, accent: 'border-l-emerald-500' },
                        { icon: Headphones, title: t.support, desc: t.supportDesc, accent: 'border-l-blue-500' },
                    ].map((feature) => (
                        <div
                            key={feature.title}
                            className={`flex items-start gap-4 p-6 rounded-xl border border-border/50 bg-card hover:shadow-md transition-all duration-300 border-l-4 ${feature.accent}`}
                        >
                            <div className="p-3 bg-primary/10 rounded-xl flex-shrink-0">
                                <feature.icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">{feature.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{feature.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ═══ Top Selling Products ═══ */}
            <section className="w-full bg-muted/20 px-4 md:px-6 pb-8">
                <div className="container">
                    <TopSellingProducts
                        domainCode="ACCOUNT"
                        title={t.topAccounts}
                        viewAllHref={`/${locale}/accounts`}
                    />
                    <TopSellingProducts
                        domainCode="SERVICE"
                        title={t.topServices}
                        viewAllHref={`/${locale}/services`}
                    />
                    <TopSellingProducts
                        domainCode="SOCIAL_SERVICE"
                        title={locale === 'vi' ? 'Dịch Vụ MXH Bán Chạy' : 'Top Social Media Services'}
                        viewAllHref={`/${locale}/social-services`}
                    />
                </div>
            </section>
        </div>
    );
}
