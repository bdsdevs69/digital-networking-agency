import type { Metadata } from "next";
import { ArticlesPage } from "@/components/landing/ArticlesPage";
import { FLAGSHIP, PREMIER, STANDARD } from "@/content/planPubs";

export const metadata: Metadata = {
  title: "Authority Publications — DNA PR",
  robots: { index: false, follow: false }
};

export default function AuthorityArticlesPage() {
  return (
    <ArticlesPage
      plan="Authority"
      tagline="2 Premier and 2 Standard features every month, 1 Flagship feature within three months and cover features on Times Square Journal, ICON USA and Fluenciaga: 15 features and 3 covers in three months."
      tiers={[
        { name: "Flagship", detail: "1 feature within 3 months", groups: FLAGSHIP },
        { name: "Premier", detail: "2 features every month", groups: PREMIER },
        { name: "Standard", detail: "2 features every month", groups: STANDARD },
      ]}
      perMonth={{ value: "4/mo", label: "+ 1 Flagship within 3 months" }}
    />
  );
}
