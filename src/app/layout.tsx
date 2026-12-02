import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const manrope = localFont({
  src: [
    { path: "../../public/fonts/manrope-latin.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
  fallback: ["Arial"],
});

const title = "Yahya Farehan | Technical Product Manager & Software Engineer";
const description = "Portfolio de Yahya Farehan : management de produit technique, ingénierie logicielle et Science des Données. Expériences, réalisations et double cursus ENSIIE – Université Évry Paris-Saclay, diplômes attendus en 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: title, template: "%s | Yahya Farehan" },
  description,
  authors: [{ name: "Yahya Farehan" }],
  creator: "Yahya Farehan",
  openGraph: { type: "profile", title, description, url: `${SITE_URL}/`, siteName: "Yahya Farehan", locale: "fr_FR", alternateLocale: ["en_GB"] },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/` },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html data-scroll-behavior="smooth" lang="fr" suppressHydrationWarning className={manrope.variable}><body><ThemeProvider>{children}</ThemeProvider></body></html>;
}
