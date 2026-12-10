import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { coverageAreas, OFFICE, site } from "@/data/site";
import { phoneNumber, serviceArea, siteUrl, whatsappHref } from "@/lib/constants";
import { getMapsOpenUrl } from "@/lib/maps";
import { DebugHUD } from "@/components/providers/DebugHUD";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: "AC Service & Repair in Hyderabad | Expert Air Systems",
  description: "Trusted AC and home appliance repair, installation and maintenance in Himayatnagar, Hyderabad. Book reliable doorstep service with Expert Air Systems.",
  applicationName: site.brand,
  icons: { icon: "/favicon.svg" },
  keywords: ["AC service Hyderabad", "AC repair Himayatnagar", "home appliance service Hyderabad", "AC installation Hyderabad"],
  openGraph: {
    title: "AC Service & Repair in Hyderabad | Expert Air Systems",
    description: "Reliable AC and appliance service at your doorstep in Hyderabad.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "AC Service & Repair in Hyderabad | Expert Air Systems",
    description: "Reliable AC and appliance service at your doorstep in Hyderabad.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f7ff",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      name: site.brand,
      description: site.tagline,
      telephone: phoneNumber,
      areaServed: coverageAreas.map((name) => ({ "@type": "Place", name })),
      address: {
        "@type": "PostalAddress",
        ...(OFFICE.streetAddress ? { streetAddress: OFFICE.streetAddress } : {}),
        addressLocality: OFFICE.locality,
        addressRegion: OFFICE.region,
        addressCountry: OFFICE.country,
        ...(OFFICE.postalCode ? { postalCode: OFFICE.postalCode } : {}),
      },
      hasMap: getMapsOpenUrl(),
      ...(OFFICE.lat !== undefined && OFFICE.lng !== undefined ? { geo: { "@type": "GeoCoordinates", latitude: OFFICE.lat, longitude: OFFICE.lng } } : {}),
      contactPoint: [{ "@type": "ContactPoint", telephone: phoneNumber, contactType: "customer service", areaServed: "IN", availableLanguage: ["English", "Telugu", "Hindi"] }],
      sameAs: [whatsappHref],
      url: siteUrl,
    },
    {
      "@type": "Service",
      name: "AC and home appliance repair, installation and maintenance",
      provider: { "@type": "LocalBusiness", name: site.brand, telephone: phoneNumber },
      areaServed: serviceArea,
    },
    {
      "@type": "AggregateRating",
      itemReviewed: { "@type": "LocalBusiness", name: site.brand },
      ratingValue: "4.8",
      reviewCount: String(site.reviews.length),
      bestRating: "5",
    },
    {
      "@type": "FAQPage",
      mainEntity: site.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${jakarta.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">{site.accessibility.skip}</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <SmoothScrollProvider>
          {children}
          <DebugHUD />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
