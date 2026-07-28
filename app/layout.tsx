import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { LazyClientComponents } from "@/components/layout/LazyClientComponents";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageTransition } from "@/components/ui/PageTransition";
import { JsonLd } from "@/components/seo/JsonLd";
import { getOrganizationSchema, getAiTargetedFaqSchema, getWebsiteSchema } from "@/lib/seo/schema";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0056b3",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Care Business Group — Premier Home Care & Live-In Care in Scotland & Glasgow",
    template: "%s | Care Business Group",
  },
  description:
    "Care Business Group is Scotland's leading home care provider. Offering 24/7 live-in care, domiciliary care, dementia care, and specialist nursing in Glasgow, Edinburgh, and across Scotland, UK.",
  keywords: [
    "best care company in Scotland",
    "best home care company Glasgow",
    "top care company UK",
    "domiciliary care Scotland",
    "24/7 live-in care Glasgow",
    "care at home Scotland",
    "elderly home care Glasgow",
    "dementia care specialists Scotland",
    "respite care provider Glasgow",
    "complex clinical nursing care Scotland",
    "home care services Scotland",
    "Care Business Group",
  ],
  metadataBase: new URL("https://www.carebusiness.com"),
  alternates: {
    canonical: "https://www.carebusiness.com/",
  },
  openGraph: {
    type: "website",
    siteName: "Care Business Group",
    locale: "en_GB",
    title: "Care Business Group — Best Home Care Provider in Scotland & UK",
    description:
      "High-grade home care, domiciliary care, 24/7 live-in care, and complex nursing support across Glasgow and Scotland.",
    url: "https://www.carebusiness.com",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "Care Business Group — Premier Care Provider in Scotland",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Care Business Group — Best Home Care Provider in Scotland & UK",
    description:
      "Compassionate domiciliary care, 24/7 live-in care, and specialist nursing across Scotland.",
    images: ["/images/og-default.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/care_logo.png",
    apple: "/care_logo.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CareBusiness Care",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = getOrganizationSchema();
  const faqSchema = getAiTargetedFaqSchema();
  const websiteSchema = getWebsiteSchema();

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
      </head>
      <body className="font-body antialiased overflow-x-hidden w-full max-w-full">
        <JsonLd data={orgSchema} />
        <JsonLd data={faqSchema} />
        <JsonLd data={websiteSchema} />
        <SiteNav />
        <main className="min-h-screen overflow-x-hidden w-full max-w-full">
          <PageTransition>
            {children}
          </PageTransition>
        </main>
        <SiteFooter />
        <LazyClientComponents />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function(err) {
                    console.error('ServiceWorker registration failed: ', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

