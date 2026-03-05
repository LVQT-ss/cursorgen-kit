import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/providers/QueryProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { GoogleAuthProvider } from '@/providers/GoogleAuthProvider';
import { Toaster } from 'sonner';
import { locales } from '@/navigation';
import { notFound } from 'next/navigation';
import { getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { InitSync } from '@/components/layout/InitSync';
import { FloatingDepositBadge } from '@/components/features/wallet/FloatingDepositBadge';
import { GlobalDepositDialog } from '@/components/features/wallet/GlobalDepositDialog';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-heading', weight: ['500', '600', '700', '800'] });

export const metadata: Metadata = {
  title: {
    template: '%s | DailyAcc247',
    default: 'DailyAcc247 - Premium Game Accounts & Services',
  },
  description: 'The #1 trusted marketplace for game accounts, skins, and topups. Instant delivery, lifetime warranty.',
  keywords: ['game accounts', 'genshin impact', 'valorant', 'skins', 'topup', 'gaming marketplace'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://dailyacc247.com',
    siteName: 'DailyAcc247',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'DailyAcc247 Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DailyAcc247 - Premium Game Gaming Marketplace',
    description: 'Buy & Sell Game Accounts, Skins, and Topups instantly.',
    creator: '@dailyacc247',
  },
};



// export function generateStaticParams() {
//   return locales.map((locale) => ({ locale }));
// }

export default async function LocalizedLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${inter.className} ${jakarta.variable} antialiased`} suppressHydrationWarning>
        <ThemeProvider>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <QueryProvider>
              <GoogleAuthProvider>
                <InitSync />
                {children}
                <FloatingDepositBadge />
                <GlobalDepositDialog />
                <Toaster position="top-center" duration={3000} closeButton richColors />
              </GoogleAuthProvider>
            </QueryProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
