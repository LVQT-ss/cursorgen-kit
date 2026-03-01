'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { TopSellingProducts } from '@/components/features/product/TopSellingProducts';


const texts = {
    vi: {
        heroTitle: 'Tài Khoản Game & Dịch Vụ Premium',
        heroDesc: 'Mua tài khoản an toàn, nạp game tức thì, và giao dịch skin CS2 với giá tốt nhất Việt Nam.',
        buyAccounts: 'Mua Tài Khoản',
        topUp: 'Nạp Game',
        instantDelivery: 'Giao Hàng Tức Thì',
        instantDeliveryDesc: 'Nhận tài khoản và nạp game ngay sau khi thanh toán. Tự động 24/7.',
        secureTransactions: 'Giao Dịch An Toàn',
        secureTransactionsDesc: 'Thanh toán và dữ liệu của bạn được bảo vệ với bảo mật cấp ngân hàng.',
        support: 'Hỗ Trợ 24/7',
        supportDesc: 'Đội ngũ hỗ trợ luôn sẵn sàng giúp bạn mọi lúc.',
        topAccounts: 'Tài Khoản Bán Chạy',
        topServices: 'Dịch Vụ Bán Chạy',
    },
    en: {
        heroTitle: 'Game Accounts & Premium Services',
        heroDesc: 'Buy secure accounts, top-up games instantly, and trade CS2 skins with the best rates in Vietnam.',
        buyAccounts: 'Buy Accounts',
        topUp: 'Top Up',
        instantDelivery: 'Instant Delivery',
        instantDeliveryDesc: 'Get your accounts and top-ups immediately after payment. Automated 24/7.',
        secureTransactions: 'Secure Transactions',
        secureTransactionsDesc: 'Your payments and data are protected with bank-grade security.',
        support: '24/7 Support',
        supportDesc: 'Our support team is always ready to help you with any issues.',
        topAccounts: 'Top Selling Accounts',
        topServices: 'Top Selling Services',
    },
};

export default function HomePage() {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;

    return (
        <div className="flex flex-col min-h-[calc(100vh-4rem)]">
            {/* Hero Section */}
            <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/40 px-4 md:px-6">
                <div className="container flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                            {t.heroTitle}
                        </h1>
                        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                            {t.heroDesc}
                        </p>
                    </div>
                    <div className="space-x-4">
                        <Link href="/accounts">
                            <Button size="lg" className="h-12 px-8">{t.buyAccounts}</Button>
                        </Link>
                        <Link href="/topup">
                            <Button size="lg" variant="outline" className="h-12 px-8">{t.topUp}</Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="w-full py-12 md:py-24 lg:py-32 bg-background px-4 md:px-6">
                <div className="container grid gap-8 md:grid-cols-3">
                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <span className="text-4xl">⚡</span>
                        </div>
                        <h3 className="text-xl font-bold">{t.instantDelivery}</h3>
                        <p className="text-muted-foreground">{t.instantDeliveryDesc}</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <span className="text-4xl">🛡️</span>
                        </div>
                        <h3 className="text-xl font-bold">{t.secureTransactions}</h3>
                        <p className="text-muted-foreground">{t.secureTransactionsDesc}</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <span className="text-4xl">💬</span>
                        </div>
                        <h3 className="text-xl font-bold">{t.support}</h3>
                        <p className="text-muted-foreground">{t.supportDesc}</p>
                    </div>
                </div>
            </section>

            {/* Top Selling Products by Domain */}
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
                </div>
            </section>
        </div>
    );
}
