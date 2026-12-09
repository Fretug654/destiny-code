import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
    default: "天命密碼 | 雙曆命理解碼 · 發現真實的你",
    template: "%s | 天命密碼",
  },
  description: "唯一結合陽曆/陰曆雙曆命理的數字解碼工具。輸入陽曆生日，自動換算農曆，揭示外在性格與內在天命的反差指數。免費測試，付費解鎖深度報告。",
  keywords: ["命理", "數字命理", "農曆", "陽曆", "生命數字", "天命", "性格分析", "流年運勢"],
  authors: [{ name: "天命密碼團隊" }],
  creator: "天命密碼",
  publisher: "天命密碼",
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  metadataBase: new URL("https://destiny-code.app"),
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: "https://destiny-code.app",
    siteName: "天命密碼",
    title: "天命密碼 | 雙曆命理解碼 · 發現真實的你",
    description: "輸入陽曆生日，自動換算農曆，揭示外在性格與內在天命的反差指數。",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "天命密碼 - 雙曆命理解碼",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "天命密碼 | 雙曆命理解碼",
    description: "發現你的外在面具與內在真我，解碼雙曆命運密碼。",
    images: ["/og-image.png"],
    creator: "@destinycode",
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
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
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
      </head>
      <body className="min-h-full flex flex-col bg-navy text-foreground">
        {children}
      </body>
    </html>
  );
}