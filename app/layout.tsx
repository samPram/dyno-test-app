import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"

export const metadata: Metadata = {
  title: "DynoTest Pro - Professional Motor Performance Testing",
  description: "Advanced dyno testing platform for automotive engineers, technicians, and enthusiasts. Get precise power and torque measurements with comprehensive performance analysis.",
  keywords: [
    "dyno testing",
    "motor performance",
    "automotive testing",
    "horsepower measurement",
    "torque testing",
    "RPM analysis",
    "motor dyno",
    "performance testing",
    "automotive engineering",
    "motor optimization"
  ],
  authors: [{ name: "DynoTest Pro Team" }],
  creator: "DynoTest Pro",
  publisher: "DynoTest Pro",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://dynotestpro.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DynoTest Pro - Professional Motor Performance Testing",
    description: "Advanced dyno testing platform with real-time data collection, comprehensive performance analysis, and professional reporting for automotive engineers, technicians, and enthusiasts.",
    url: "https://dynotestpro.com",
    siteName: "DynoTest Pro",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "DynoTest Pro - Professional Motor Performance Testing",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DynoTest Pro - Professional Motor Performance Testing",
    description: "Advanced dyno testing platform with real-time data collection and comprehensive performance analysis.",
    images: ["/twitter-image.jpg"],
    creator: "@dynotestpro",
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
  verification: {
    google: "google-site-verification-code",
    yandex: "yandex-verification-code",
    yahoo: "yahoo-site-verification-code",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
