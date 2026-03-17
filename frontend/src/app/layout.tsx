import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Neo Blog | Tutorial Blog with Neo-Brutalism Design',
  description:
    'A modern tutorial blog built with Next.js, featuring bold neo-brutalism design.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-neo-bg antialiased">{children}</body>
    </html>
  );
}
