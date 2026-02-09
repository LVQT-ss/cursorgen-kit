import { Header } from '@/components/features/layouts/Header';
import { Footer } from '@/components/features/layouts/Footer';
import { ChatWidget } from '@/components/features/support/ChatWidget';
import { LeaderboardBanner } from '@/components/features/layouts/LeaderboardBanner';
import { MobileBottomNav } from '@/components/features/layouts/MobileBottomNav';

// v1.1 - Added mobile bottom navigation

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <LeaderboardBanner />
            <main className="flex-1">
                {children}
            </main>
            <Footer />
            <ChatWidget />
            <MobileBottomNav />
        </div>
    );
}
