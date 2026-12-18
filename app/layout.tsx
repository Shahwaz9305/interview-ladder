import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar.js"
import SyncProvider from '@/components/SyncProvider'
import DailyCards from '@/components/DailyCards'
import RegisterSW from '@/components/RegisterSW'
import InstallPrompt from '@/components/InstallPrompt'
import LastRead from '@/components/LastRead'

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
      suppressHydrationWarning 
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var t=localStorage.getItem('interview-ladder-theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.dataset.theme=t;var c=t==='light'?'#f7f8fc':'#0b0d1a';document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',c)})})}catch(e){document.documentElement.dataset.theme='dark'}})();`,
            }}
          />
        </head>
      <body className="min-h-full flex flex-col">
        <Navbar/>
        <SyncProvider />
        <DailyCards />
        <LastRead />
        <RegisterSW />
        <InstallPrompt />
        {children}</body>
    </html>
  );
}
