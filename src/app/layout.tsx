import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import AdPixels from "@/components/AdPixels";
import { SITE_BRAND, SITE_BRAND_EN, SITE_DESCRIPTION, SITE_TITLE, TWITTER_CREATOR } from "@/lib/brand";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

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
    default: SITE_TITLE,
    template: `%s | ${SITE_BRAND}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["命理", "數字命理", "農曆", "陽曆", "生命數字", "天命", "性格分析", "流年運勢", "雙曆反差"],
  authors: [{ name: `${SITE_BRAND}團隊` }],
  creator: SITE_BRAND,
  publisher: SITE_BRAND,
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: `${SITE_URL}/`,
    siteName: SITE_BRAND,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${SITE_BRAND} - 30 秒看見內外反差`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
    creator: TWITTER_CREATOR,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0B0F19",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_BRAND,
  alternateName: SITE_BRAND_EN,
  description:
    "輸入陽曆生日，30 秒看見內外反差百分比，以及外在與內在的武俠水墨角色卡。僅供娛樂與自我探索參考。",
  url: `${SITE_URL}/`,
  applicationCategory: "EntertainmentApplication",
  operatingSystem: "Web",
  inLanguage: "zh-TW",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "TWD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-TW"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-navy text-foreground">
        {children}
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <AdPixels />
        <Analytics />
      </body>
    </html>
  );
}
