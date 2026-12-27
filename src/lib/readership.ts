import data from "@/content/readership.json";
import { OUTLETS, type Outlet } from "@/content/outlets";

// Built by scripts/build-readership.py from the catalogue DNA places from.
// Figures are third-party style estimates of whole-site traffic, so every page
// that shows one says so. Bump DATA_AS_OF when the JSON is rebuilt.
export const DATA_AS_OF = "October 2026";

type Row = { visits: number; dr: number | null; country: string; topic: string; domain: string };
export type Reader = Row & { outlet: Outlet };

const rows = data as Record<string, Row>;

/** Every outlet with a usable figure, largest first. */
export const READERSHIP: Reader[] = OUTLETS.filter((o) => rows[o.slug] && !o.noindex)
  .map((o) => ({ ...rows[o.slug], outlet: o }))
  .sort((a, b) => b.visits - a.visits);

export const getReader = (slug: string) => READERSHIP.find((r) => r.outlet.slug === slug);

/** 15367441 → "15.4 million"; 876874 → "877,000". */
export function visitsText(n: number): string {
  if (n >= 999_500) return `${trim(n / 1e6)} million`;
  return (n >= 100_000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100).toLocaleString("en-US");
}
/** Short form for titles and tables: "15.4M", "877K". */
export function visitsShort(n: number): string {
  if (n >= 999_500) return `${trim(n / 1e6)}M`;
  return `${n >= 100_000 ? Math.round(n / 1000) : trim(n / 1000)}K`;
}
const trim = (x: number) => (x >= 100 ? Math.round(x).toString() : x.toFixed(1).replace(/\.0$/, ""));

export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** The rows either side of `slug` in an already sorted list. */
export function neighbours(list: Reader[], slug: string, size = 7): { rank: number; row: Reader }[] {
  const i = list.findIndex((r) => r.outlet.slug === slug);
  const from = Math.max(0, Math.min(i - Math.floor(size / 2), list.length - size));
  return list.slice(from, from + size).map((row, k) => ({ rank: from + k + 1, row }));
}

export const countryLabel = (c: string) =>
  c === "International" ? "international" : c === "United States" ? "US" : c === "United Kingdom" ? "UK" : c;
