
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
// import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
// import { Header } from '@/components/layout/Header';
// import { SidebarNav } from '@/components/layout/SidebarNav';
import { AppShell } from '@/components/layout/AppShell';
import { Toaster } from '@/components/ui/toaster';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'TruckNet India',
  description: 'Futuristic Transportation Management System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Ensure no leading/trailing whitespace for the <html> tag's children.
    // The <head> tag is automatically managed by Next.js.
    // The <body> tag should be the direct child here.
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AppShell>
          {children}
        </AppShell>
        <Toaster />
      </body>
    </html>
  );
}
