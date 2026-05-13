import type { Metadata } from 'next';
import { TRPCProvider } from '@/lib/trpc/client';
import { fraunces, inter } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Garden Tracker',
  description: 'Plan and track your garden',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <meta name="theme-color" content="#FAF8F3" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
