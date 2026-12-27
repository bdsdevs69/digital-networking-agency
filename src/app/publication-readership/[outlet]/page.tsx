import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DATA_AS_OF, READERSHIP, countryLabel, getReader, neighbours, ordinal, visitsShort, visitsText, type Reader,
} from "@/lib/readership";
import { clampDescription } from "@/lib/meta";
import { ReadershipTable } from "../ReadershipTable";
import base from "../../get-featured-in/getfeatured.module.css";
import styles from "../readership.module.css";

const SITE = "https://www.digitalnetworkingagency.com";

export const dynamicParams = false;

export function generateStaticParams() {
  return READERSHIP.map((r) => ({ outlet: r.outlet.slug }));
}

function titleFor(r: Reader) {
  const n = visitsShort(r.visits);
  return (
    [
      `${r.outlet.name} Monthly Visitors and Readership: ${n} | DNA PR`,
      `${r.outlet.name} Readership: ${n} Monthly Visits | DNA PR`,
      `${r.outlet.name} Readership: ${n} Monthly Visits`,
    ].find((t) => t.length <= 60) ?? `${r.outlet.name} Readership: ${n}`
  );
}

export async function generateMetadata({ params }: { params: Promise<{ outlet: string }> }): Promise<Metadata> {
  const r = getReader((await params).outlet);
  if (!r) return {};
  const url = `${SITE}/publication-readership/${r.outlet.slug}`;
  const title = titleFor(r);
  const description = clampDescription(
    `${r.outlet.name} gets about ${visitsText(r.visits)} visits a month. See how that ranks against similar publications and what it means for a feature.`,
  );
  const image = `${SITE}/get-featured-in/${r.outlet.slug}/opengraph-image`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Digital Networking Agency", type: "website", locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** A plain-English comparison with the next publications up and down. */
function comparison(list: Reader[], r: Reader, group: string) {
  const i = list.indexOf(r);
  const up = list[i - 1];
  const down = list[i + 1];
  const times = (a: number, b: number) => {
    const x = a / b;
    return x < 1.1 ? "about the same as" : x < 1.95 ? `about ${Math.round((x - 1) * 100)}% more than` : `about ${x.toFixed(1).replace(/\.0$/, "")} times`;
  };
  if (!up && !down) return "";
  if (!up) return `It is the most visited of the ${list.length} ${group} we hold figures for, with ${times(r.visits, down.visits)} ${down.outlet.name}.`;
  if (!down) return `It is the smallest of the ${list.length} ${group} we hold figures for. The next one up, ${up.outlet.name}, gets ${times(up.visits, r.visits)} it.`;
  return `It ranks ${ordinal(i + 1)} of the ${list.length} ${group} we hold figures for. ${up.outlet.name}, one place above, gets ${times(up.visits, r.visits)} ${r.outlet.name}, which in turn gets ${times(r.visits, down.visits)} ${down.outlet.name}.`;
}

export default async function ReadershipPage({ params }: { params: Promise<{ outlet: string }> }) {
  const r = getReader((await params).outlet);
  if (!r) notFound();
  const o = r.outlet;
  const url = `${SITE}/publication-readership/${o.slug}`;
  const prep = o.prep ?? "in";

  const sameCountry = READERSHIP.filter((x) => x.country === r.country);
  const sameTopic = READERSHIP.filter((x) => x.topic === r.topic);
  const overall = READERSHIP.indexOf(r) + 1;
  const market = `${countryLabel(r.country)} publications`;
  const topic = `${r.topic.toLowerCase()} publications`;
  const useMarket = sameCountry.length >= 3;

  const faqs = [
    {
      q: `How many monthly visitors does ${o.name} have?`,
      a: `${o.name} (${r.domain}) gets about ${visitsText(r.visits)} visits a month. That is the estimate in the placement catalogue DNA works from, as of ${DATA_AS_OF}. Visits count sessions, so the number of individual people is lower.`,
    },
    {
      q: `Will everyone who visits ${o.name} see my article?`,
      a: `No. The figure covers the whole site for a month. One article is read by a small share of that audience. Its longer-term use is that it stays searchable under your name and can be linked to from your own site and profiles.`,
    },
    {
      q: `Where does the ${o.name} traffic figure come from?`,
      a: `From the catalogue we use to plan placements, last synced in ${DATA_AS_OF}. It is an estimate, not an audited circulation figure and not a number published by ${o.name}. Traffic moves month to month, so treat it as a guide to scale.`,
    },
    {
      q: `How do I get featured ${prep} ${o.name}?`,
      a: `Start with the story rather than the number. Our ${o.name} page sets out how coverage happens there, what kind of story fits and how we work with you on it. You approve every word before anything goes out.`,
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": url,
      url,
      name: titleFor(r),
      about: { "@type": "Organization", name: o.name, url: `https://${r.domain}/` },
      isPartOf: { "@id": `${SITE}/publication-readership#dataset` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Publication readership", item: `${SITE}/publication-readership` },
        { "@type": "ListItem", position: 3, name: o.name, item: url },
      ],
    },
  ];

  return (
    <div className={base.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className={base.hero}>
        <div className="v-glow" aria-hidden="true" />
        <div className={base.heroInner}>
          <nav className={base.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/publication-readership">Readership</Link>
            <span aria-hidden="true">/</span>
            <span>{o.name}</span>
          </nav>
          <h1>
            <span className={base.name}>{o.name}</span>{" "}
            <span className={base.kicker}>monthly visitors</span>
          </h1>
          <p className={base.value}>
            {o.name} gets about <strong>{visitsText(r.visits)} visits a month</strong>, by the estimate in our
            placement catalogue ({DATA_AS_OF}).
          </p>
          <div className={base.heroCtas}>
            <Link className="v-btn v-btn--lg" href={`/get-featured-in/${o.slug}`}>
              Get featured {prep} {o.name} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.wide}>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statNum}>{visitsShort(r.visits)}</span>
            <span className={styles.statCap}>Estimated visits a month to {r.domain}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNum}>{ordinal(overall)}</span>
            <span className={styles.statCap}>By visits, of the {READERSHIP.length} publications we hold figures for</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNum}>{r.dr ?? "Not listed"}</span>
            <span className={styles.statCap}>Domain rating out of 100, a measure of how strongly other sites link to it</span>
          </div>
        </div>

        <section className={base.block}>
          <h2>How {o.name} compares</h2>
          {useMarket ? (
            <>
              <p>{comparison(sameCountry, r, market)}</p>
              <ReadershipTable caption={`${o.name} and the ${market} closest to it in size`} rows={neighbours(sameCountry, o.slug)} here={o.slug} />
            </>
          ) : null}
          {sameTopic.length >= 3 ? (
            <>
              <p>By subject, across every market: {lowerFirst(comparison(sameTopic, r, topic))}</p>
              <ReadershipTable caption={`${o.name} and the ${topic} closest to it in size`} rows={neighbours(sameTopic, o.slug)} here={o.slug} />
            </>
          ) : null}
        </section>

        <section className={base.block}>
          <h2>Who reads {o.name}</h2>
          <p>{o.why}</p>
          <p className={base.audience}>
            <strong>Best for:</strong> {o.audience}
          </p>
        </section>

        <section className={base.block}>
          <h2>What the number does and does not tell you</h2>
          <p>
            It describes the whole of {r.domain} for a month. It does not predict how many people will read one article,
            and it says nothing about whether they are your customers. Use it to compare scale, then choose on fit: a
            smaller title your buyers trust usually does more for you than a larger one they skim.
          </p>
          <p>
            <Link className={base.link} href={`/get-featured-in/${o.slug}`}>How to get featured {prep} {o.name}</Link>
            {" · "}
            <Link className={base.link} href="/guides/how-to-choose-the-right-publication">How to choose the right publication</Link>
            {" · "}
            <Link className={base.link} href="/publication-readership">All publication readership figures</Link>
          </p>
        </section>

        <section className={base.block}>
          <h2>Questions about {o.name} readership</h2>
          <div className={base.faqs}>
            {faqs.map((f) => (
              <details key={f.q} className={base.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
