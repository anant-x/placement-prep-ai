import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  applicationName: SITE.name,
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`
  },
  description: SITE.description,
  keywords: [
    "placement interview",
    "mock interview",
    "campus placement",
    "BTech interview",
    "TCS interview",
    "technical interview",
    "HR interview",
    "Indian engineering students"
  ],
  authors: [{ name: SITE.name }],
  referrer: "strict-origin-when-cross-origin",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
  colorScheme: "light"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/favicon.svg`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: `${SITE.url}/contact`,
        availableLanguage: ["English", "Hindi"]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE.name,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: SITE.url,
      description: SITE.description,
      offers: [
        { "@type": "Offer", price: "149", priceCurrency: "INR", name: "Interview in 2-3 Days" },
        { "@type": "Offer", price: "299", priceCurrency: "INR", name: "30-Day Practice" },
        { "@type": "Offer", price: "699", priceCurrency: "INR", name: "3-Month Sprint" }
      ]
    }
  ];

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
