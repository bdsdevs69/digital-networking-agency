import type { Metadata } from "next";
import { ArticlesPage } from "@/components/landing/ArticlesPage";
import { PREMIER, STANDARD } from "@/content/planPubs";

export const metadata: Metadata = {
  title: "Spotlight Publications — DNA PR",
  robots: { index: false, follow: false }
};

export default function SpotlightArticlesPage() {
  return (
    <ArticlesPage
      plan="Spotlight"
      tagline="2 Premier and 2 Standard features every month, plus cover features on Times Square Journal and ICON USA: 13 features and 2 covers in three months."
      tiers={[
        { name: "Premier", detail: "2 features every month", groups: PREMIER },
        { name: "Standard", detail: "2 features every month", groups: STANDARD },
      ]}
      perMonth={{ value: "4/mo", label: "Premier + Standard features" }}
    />
  );
}
