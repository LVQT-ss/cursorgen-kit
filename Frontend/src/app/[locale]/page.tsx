import { Header } from '@/components/features/layouts/Header';
import { Footer } from '@/components/features/layouts/Footer';
import { ChatWidget } from '@/components/features/support/ChatWidget';
import { LeaderboardBanner } from '@/components/features/layouts/LeaderboardBanner';
import { MobileBottomNav } from '@/components/features/layouts/MobileBottomNav';
import { MarketplacePage } from './MarketplacePage';

export default function HomePage() {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <LeaderboardBanner />
            <main className="flex-1">
                <MarketplacePage />
            </main>
            <Footer />
            <ChatWidget />
            <MobileBottomNav />
        </div>
    );
}
