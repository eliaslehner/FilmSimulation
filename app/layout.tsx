import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: "filmsim",
    template: "%s | filmsim",
  },
  description:
    "Simulate classic film stocks like Portra 400, Kodak Gold, and Velvia directly in your browser. No uploads, no accounts - your photos stay on your device.",
  keywords: [
    "film simulation",
    "film recipe",
    "photo editor",
    "Fujifilm recipes",
    "Portra 400",
    "Kodak Gold",
    "film emulation",
    "browser photo editor",
  ],
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    title: "filmsim - Browser-based Film Recipe Simulator",
    description:
      "Simulate classic film stocks directly in your browser. No uploads, no accounts.",
    url: siteUrl,
    siteName: "filmsim",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "filmsim - Browser-based Film Recipe Simulator",
    description:
      "Simulate classic film stocks directly in your browser. No uploads, no accounts.",
  },
  robots: {
    index: Boolean(siteUrl),
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "filmsim",
  url: siteUrl,
  description:
    "A free, browser-based film recipe simulator. Apply classic film stock emulations like Portra 400, Kodak Gold, Velvia, and more to your photos. No uploads, no accounts - your images never leave your device.",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
