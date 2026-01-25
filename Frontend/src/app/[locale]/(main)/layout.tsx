import { Header } from '@/components/features/layouts/Header';
import { Footer } from '@/components/features/layouts/Footer';
import { ChatWidget } from '@/components/features/support/ChatWidget';

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">
                {children}
            </main>
            <Footer />
            <ChatWidget />
        </div>
    );
}
