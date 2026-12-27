import type { Metadata } from "next";
import Link from "next/link";
import { DATA_AS_OF, READERSHIP, visitsText } from "@/lib/readership";
import { ReadershipTable } from "./ReadershipTable";
import base from "../get-featured-in/getfeatured.module.css";
import styles from "./readership.module.css";

const SITE = "https://www.digitalnetworkingagency.com";
const URL = `${SITE}/publication-readership`;
const TITLE = "Publication Readership: Monthly Visits Compared | DNA PR";
const DESCRIPTION = `Estimated monthly visits and domain ratings for ${READERSHIP.length} publications, ranked by country, with a free spreadsheet to download and compare.`;
const IMAGE = `${SITE}/get-featured-in/opengraph-image`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: "Digital Networking Agency", type: "website", locale: "en_US", images: [IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE] },
};

export default function ReadershipHub() {
  const countries = [...new Set(READERSHIP.map((r) => r.country))]
    .map((name) => ({ name, rows: READERSHIP.filter((r) => r.country === name) }))
    .sort((a, b) => b.rows.length - a.rows.length);
  const big = countries.filter((c) => c.rows.length >= 3);
  const rest = countries.filter((c) => c.rows.length < 3).flatMap((c) => c.rows).sort((a, b) => b.visits - a.visits);
  const top = READERSHIP[0];
  const median = READERSHIP[Math.floor(READERSHIP.length / 2)];
  const ranked = (rows: typeof READERSHIP) => rows.map((row, i) => ({ rank: i + 1, row }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "@id": `${URL}#dataset`,
      name: "Publication readership and domain ratings",
      description: DESCRIPTION,
      url: URL,
      isAccessibleForFree: true,
      creator: { "@id": `${SITE}/#organization` },
      variableMeasured: ["Estimated monthly visits", "Domain rating"],
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${URL}/data.csv` }],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Publication readership", item: URL },
      ],
    },
  ];

  return (
    <div className={base.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className={base.hero}>
        <div className="v-glow" aria-hidden="true" />
        <div className={base.heroInner}>
          <span className={base.kicker}>Free data</span>
          <h1 className={base.indexTitle}>
            Publication <span className="v-hl">readership.</span>
          </h1>
          <p className={base.value}>
            Estimated monthly visits for {READERSHIP.length} publications, ranked by country. Compare them before you
            decide where a story should run.
          </p>
          <div className={base.heroCtas}>
            <a className="v-btn v-btn--lg" href="/publication-readership/data.csv" download>
              Download the spreadsheet <span aria-hidden="true">&darr;</span>
            </a>
            <Link className="v-btn v-btn--ghost v-btn--lg" href="/get-featured-in">
              Browse publications
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.wide}>
        <section className={base.block}>
          <h2>What the figures show</h2>
          <p>
            {top.outlet.name} is the largest on the list at about {visitsText(top.visits)} visits a month. The publication
            in the middle, {median.outlet.name}, gets about {visitsText(median.visits)}. The gap is wide, which is why size
            alone is a poor way to choose: a national name brings recognition, a specialist title brings the right readers.
          </p>
          <p className={styles.note}>
            These are whole-site estimates from the placement catalogue DNA works from, as of {DATA_AS_OF}. They are not
            audited, the publishers did not supply them, and one article reaches a small share of the total. We leave a
            publication out when we have no figure we trust for that exact edition.
          </p>
        </section>

        {big.map((c) => (
          <section key={c.name} className={base.block}>
            <h2>{c.name === "International" ? "International titles" : `Most visited publications: ${c.name}`}</h2>
            <ReadershipTable caption={`${c.rows.length} publications, by estimated monthly visits`} rows={ranked(c.rows)} showTopic />
          </section>
        ))}
        {rest.length ? (
          <section className={base.block}>
            <h2>Other markets</h2>
            <ReadershipTable caption={`${rest.length} publications, by estimated monthly visits`} rows={ranked(rest)} showTopic />
          </section>
        ) : null}

        <section className={base.block}>
          <h2>Using this data</h2>
          <p>
            Quote any figure in an article, a deck or a report. Please credit Digital Networking Agency and link to this
            page, so readers can see the date and the limits of the numbers.
          </p>
        </section>
      </div>
    </div>
  );
}
