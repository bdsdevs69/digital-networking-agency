import type { Metadata } from "next";
import { ArticlesPage } from "@/components/landing/ArticlesPage";
import { STANDARD } from "@/content/planPubs";

export const metadata: Metadata = {
  title: "Momentum Publications — DNA PR",
  robots: { index: false, follow: false }
};

export default function MomentumArticlesPage() {
  return (
    <ArticlesPage
      plan="Momentum"
      tagline="2 Standard features every month, 6 in your first three months, on the Standard outlets below."
      tiers={[{ name: "Standard", detail: "2 features every month", groups: STANDARD }]}
      perMonth={{ value: "2/mo", label: "Standard features" }}
    />
  );
}
