import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function HomePage() {
    return (
        <div className="flex flex-col min-h-[calc(100vh-4rem)]">
            {/* Hero Section */}
            <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/40 px-4 md:px-6">
                <div className="container flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                            Game Accounts & Premium Services
                        </h1>
                        <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                            Buy secure accounts, top-up games instantly, and trade CS2 skins with the best rates in Vietnam.
                        </p>
                    </div>
                    <div className="space-x-4">
                        <Link href="/accounts">
                            <Button size="lg" className="h-12 px-8">Buy Accounts</Button>
                        </Link>
                        <Link href="/topup">
                            <Button size="lg" variant="outline" className="h-12 px-8">Top Up</Button>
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
                        <h3 className="text-xl font-bold">Instant Delivery</h3>
                        <p className="text-muted-foreground">Get your accounts and top-ups immediately after payment. Automated 24/7.</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <span className="text-4xl">🛡️</span>
                        </div>
                        <h3 className="text-xl font-bold">Secure Transactions</h3>
                        <p className="text-muted-foreground">Your payments and data are protected with bank-grade security.</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <span className="text-4xl">💬</span>
                        </div>
                        <h3 className="text-xl font-bold">24/7 Support</h3>
                        <p className="text-muted-foreground">Our support team is always ready to help you with any issues.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
