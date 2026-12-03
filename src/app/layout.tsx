import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://8020.best"),
  applicationName: "8020.best",
  title: "8020 · Your important tabs, first",
  description:
    "Save, search, restore, and prioritize Chrome tabs locally with collections, tasks, a Your 20% focus queue, and optional AI triage.",
  alternates: {
    canonical: "/",
  },
  authors: [{ name: "Adam Pangelinan", url: "https://adampang.com" }],
  creator: "Adam Pangelinan",
  publisher: "Anchor Marianas LLC",
  icons: {
    icon: "/extension-icon.png",
  },
  openGraph: {
    title: "8020 · Your important tabs, first",
    description: "A free, local-first Chrome tab manager. Sort tabs into S to F priorities and keep your 20% in view.",
    url: "https://8020.best",
    siteName: "8020.best",
    type: "website",
    images: [
      {
        url: "/og.png?v=2",
        width: 1200,
        height: 630,
        alt: "8020: a pile of messy browser tabs sorted into S, A and B priority stacks",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "8020 · Your important tabs, first",
    description: "A free, local-first Chrome tab manager. Sort tabs into S to F priorities and keep your 20% in view.",
    images: ["/og.png?v=2"],
  },
  other: {
    "ai-summary":
      "8020 is a free, local-first Chrome extension for saving, searching, prioritizing, and restoring browser tabs.",
    "ai-facts":
      "Price: $0; no account required; saved-tab library stored in chrome.storage.local; optional AI sorting (500 free tab grades a month, no install) sends tab titles only after the user agrees to a disclosure, and nothing is stored.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://8020.best/#organization",
      name: "Anchor Marianas LLC",
      url: "https://anchormarianas.com/",
    },
    {
      "@type": "Person",
      "@id": "https://8020.best/#creator",
      name: "Adam Pangelinan",
      url: "https://adampang.com/",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://8020.best/#application",
      name: "8020 - Priority Tab Manager",
      url: "https://8020.best/",
      description:
        "A local-first Chrome extension for saving, searching, prioritizing, and restoring browser tabs.",
      applicationCategory: "ProductivityApplication",
      operatingSystem: "ChromeOS, macOS, Windows, Linux",
      browserRequirements: "Google Chrome with Manifest V3 support",
      downloadUrl: "https://8020.best/download",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      creator: { "@id": "https://8020.best/#creator" },
      publisher: { "@id": "https://8020.best/#organization" },
      featureList: [
        "Save and restore tabs and Chrome tab groups",
        "Searchable local collections and Quick list",
        "S-to-F priority tiers and Your 20% focus queue",
        "Recoverable Trash, Undo, import, and export",
        "Built-in AI tab triage: rank saved tabs S to F against your own goals",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://8020.best/#website",
      name: "8020.best",
      url: "https://8020.best/",
      publisher: { "@id": "https://8020.best/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script id="posthog-fleet" strategy="lazyOnload">{`(function(){if(window.__posthogFleet)return;window.__posthogFleet=1;var s=document.createElement('script');s.async=true;s.src='https://us-assets.i.posthog.com/static/array.js';s.onload=function(){if(!window.posthog||!window.posthog.init)return;window.posthog.init('phc_FCpCP9mIsb9IcxpX0Qqi6FmJ48sVvscAYIrZmtRHIq4',{api_host:'https://us.i.posthog.com',person_profiles:'identified_only',capture_pageview:'history_change',capture_pageleave:true,autocapture:false,disable_session_recording:true,disable_surveys:true,loaded:function(p){p.register({site:location.hostname})}});};document.head.appendChild(s);})();`}</Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <footer className="site-footer">
          <nav aria-label="Trust and support">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/support">Support</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/tasks">Task prioritizer</Link>
          </nav>
          <div>
            Built by <a href="https://adampang.com">Adam Pangelinan</a>
            {" · "}<a href="https://anchormarianas.com">Anchor Marianas LLC</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
