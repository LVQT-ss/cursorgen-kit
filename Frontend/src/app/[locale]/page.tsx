import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Header } from '@/components/features/layouts/Header';
import { Footer } from '@/components/features/layouts/Footer';
import { ChatWidget } from '@/components/features/support/ChatWidget';
import { LeaderboardBanner } from '@/components/features/layouts/LeaderboardBanner';
import { useTranslations } from 'next-intl';

export default function HomePage() {
    const t = useTranslations('HomePage');

    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <LeaderboardBanner />
            <main className="flex-1">
                <div className="flex flex-col min-h-[calc(100vh-4rem)]">
                    {/* Hero Section */}
                    <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/40 px-4 md:px-6">
                        <div className="container flex flex-col items-center justify-center space-y-4 text-center">
                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                                    {t('heroTitle')}
                                </h1>
                                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                                    {t('heroDesc')}
                                </p>
                            </div>
                            <div className="space-x-4">
                                <Link href="/accounts">
                                    <Button size="lg" className="h-12 px-8">{t('ctaBuy')}</Button>
                                </Link>
                                <Link href="/topup">
                                    <Button size="lg" variant="outline" className="h-12 px-8">{t('ctaTopup')}</Button>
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
                                <h3 className="text-xl font-bold">{t('features.instant.title')}</h3>
                                <p className="text-muted-foreground">{t('features.instant.desc')}</p>
                            </div>

                            <div className="flex flex-col items-center space-y-4 text-center">
                                <div className="p-4 bg-primary/10 rounded-full">
                                    <span className="text-4xl">🛡️</span>
                                </div>
                                <h3 className="text-xl font-bold">{t('features.secure.title')}</h3>
                                <p className="text-muted-foreground">{t('features.secure.desc')}</p>
                            </div>

                            <div className="flex flex-col items-center space-y-4 text-center">
                                <div className="p-4 bg-primary/10 rounded-full">
                                    <span className="text-4xl">💬</span>
                                </div>
                                <h3 className="text-xl font-bold">{t('features.support.title')}</h3>
                                <p className="text-muted-foreground">{t('features.support.desc')}</p>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
            <Footer />
            <ChatWidget />
        </div>
    );
}
