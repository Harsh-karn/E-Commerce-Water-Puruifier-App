import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Califnco Admin | Water Purifier Operations',
  description: 'Real-time Orders, Dealer Approvals, Service Desk & Catalog Dashboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#07090E] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
