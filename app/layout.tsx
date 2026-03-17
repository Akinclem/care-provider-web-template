import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BackToTop } from "@/components/ui/BackToTop";
import { PageTransition } from "@/components/ui/PageTransition";
import { ChatWidget } from "@/components/ChatWidget";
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

export const metadata: Metadata = {
  title: {
    default: "Zenith Assure Care Group — Quality Home Care You Can Trust",
    template: "%s | Zenith Assure Care Group",
  },
  description:
    "Zenith Assure Care Group provides compassionate, professional domiciliary care, live-in care, and specialist nursing services. Care Inspectorate registered. Serving families across Scotland with dignity and respect.",
  keywords: [
    "home care", "domiciliary care", "live-in care", "nursing agency",
    "care at home", "elderly care", "dementia care", "Care Inspectorate registered",
    "SSSC", "Scottish Social Services Council", "care in Scotland",
  ],
  openGraph: {
    type: "website",
    siteName: "Zenith Assure Care Group",
  },
  icons: {
    icon: "/zenith_logo.png",
    apple: "/zenith_logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body antialiased">
        <SiteNav />
        <main className="min-h-screen">
          <PageTransition>
            {children}
          </PageTransition>
        </main>
        <SiteFooter />
        <BackToTop />
        <ChatWidget />
      </body>
    </html>
  );
}
