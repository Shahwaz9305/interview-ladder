import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar.js"
import SyncProvider from '@/components/SyncProvider'
import DailyCards from '@/components/DailyCards'
import RegisterSW from '@/components/RegisterSW'
import InstallPrompt from '@/components/InstallPrompt'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Interview Ladder',
    template: '%s | Interview Ladder',
  },
  description:
    'Interview preparation from beginner to senior: theory with real-life examples, code examples, output questions, system design and quizzes.',
  openGraph: {
    title: 'Interview Ladder',
    description: 'Interview preparation from beginner to senior level.',
    type: 'website',
  },
};

export const viewport = { themeColor: '#0b0d1a' }
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar/>
        <SyncProvider />
        <DailyCards />
        <RegisterSW />
        <InstallPrompt />
        {children}</body>
    </html>
  );
}
