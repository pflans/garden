import type { Metadata } from 'next';
import { TRPCProvider } from '@/lib/trpc/client';
import './globals.css';

export const metadata: Metadata = {
  title: 'Garden Tracker',
  description: 'Plan and track your garden',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#16a34a" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
