import { DATA_AS_OF, READERSHIP } from "@/lib/readership";

export const dynamic = "force-static";

const cell = (v: string | number | null) => {
  const s = v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function GET() {
  const head = ["publication", "website", "country", "covers", "estimated_monthly_visits", "domain_rating", "as_of", "source"];
  const lines = READERSHIP.map((r) =>
    [r.outlet.name, r.domain, r.country, r.topic, r.visits, r.dr, DATA_AS_OF, "digitalnetworkingagency.com/publication-readership"].map(cell).join(","),
  );
  return new Response([head.join(","), ...lines].join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="publication-readership.csv"',
    },
  });
}
