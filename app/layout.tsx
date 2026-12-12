import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { siteUrl } from "@/lib/site";

const description =
  "Edit a photo locally in your browser, compare film looks and download a copy. No account or photo upload required.";

export const metadata: Metadata = {
  title: {
    default: "filmsim",
    template: "%s | filmsim",
  },
  description,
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
    title: "filmsim | Local photo editor",
    description,
    url: siteUrl,
    siteName: "filmsim",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "filmsim | Local photo editor",
    description,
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
  description,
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
