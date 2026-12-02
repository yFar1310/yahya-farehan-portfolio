import type { Metadata } from "next";
import { BrandCreditsPage } from "@/components/brand-credits-page";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Crédits des marques",
  description: "Sources officielles et attributions des marques présentes dans le portfolio de Yahya Farehan.",
  alternates: { canonical: `${SITE_URL}/credits/` },
};

export default function Credits() { return <BrandCreditsPage />; }
