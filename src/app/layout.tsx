import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Showroom Mobil SPK | Solusi Mobil Bekas Berkualitas",
    template: "%s | Showroom Mobil SPK"
  },
  icons: {
    icon: "/LogoIcon.ico",
  },
  description: "Sistem Pendukung Keputusan cerdas untuk membantu Anda memilih mobil bekas terbaik dengan metode Fuzzy Tsukamoto.",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children, }: Readonly<{ children: React.ReactNode; }>) {
  return (
    <html lang="id" className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}>
      <body className="min-h-full flex flex-col bg-slate-100">

        {children}

      </body>
    </html>
  );
}
