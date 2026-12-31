import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OUTLETS, getOutlet } from "@/content/outlets";
import { CASE_STUDIES } from "@/content/caseStudies";
import { OutletForm } from "@/components/OutletForm";
import styles from "../getfeatured.module.css";
import { clampDescription, clampTitle } from "@/lib/meta";
import { getGuide } from "@/content/guides";
import { REGIONS } from "@/content/regions";
import { SERVICES } from "@/content/services";
import { extractFaq } from "@/lib/faq";
import { autoLink } from "@/lib/autolink";
import { DATA_AS_OF, getReader, visitsText } from "@/lib/readership";
import { stripFaqSection, unwrapSelfLinks } from "@/lib/merged";
import gstyles from "../../guides/guides.module.css";

const SITE = "https://www.digitalnetworkingagency.com";

export const dynamicParams = false;

export function generateStaticParams() {
  return OUTLETS.map((o) => ({ outlet: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ outlet: string }>;
}): Promise<Metadata> {
  const { outlet } = await params;
  const o = getOutlet(outlet);
  if (!o) return {};
  const url = `${SITE}/get-featured-in/${o.slug}`;
  const description = clampDescription(o.metaDescription ?? `Get featured ${o.prep ?? "in"} ${o.name}. ${o.value}`);
  return {
    title: clampTitle(o.title),
    description,
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: url },
    openGraph: {
      title: clampTitle(o.title),
      description,
      url,
      siteName: "Digital Networking Agency",
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title: clampTitle(o.title), description },
  };
}

// A real client placement in this outlet, when we have one. Only genuine
// published work appears here — outlets with no placement show nothing.
const PROOF_ALIAS: Record<string, string> = {
  "ny weekly": "new york weekly",
  "new york weekly": "ny weekly",
};

function proofFor(outletName: string) {
  const want = outletName.toLowerCase();
  const alias = PROOF_ALIAS[want];
  return CASE_STUDIES.filter((c) => {
    const o = c.outlet.toLowerCase();
    return o === want || o === alias;
  });
}

export default async function OutletLanding({
  params,
}: {
  params: Promise<{ outlet: string }>;
}) {
  const { outlet } = await params;
  const o = getOutlet(outlet);
  if (!o) notFound();

  const url = `${SITE}/get-featured-in/${o.slug}`;
  const proof = proofFor(o.name);
  const others = OUTLETS.filter((x) => x.slug !== o.slug);

  const faqs = [
    {
      q: `How do I get featured ${o.prep ?? "in"} ${o.name}?`,
      a: o.answer ? o.answer : o.pitched
        ? `We develop your story and pitch it to ${o.name} on your behalf. The editors decide what runs, and you approve every word before anything is submitted.`
        : `We develop your story, write the feature to editorial standard, and manage the placement. You approve every word before anything goes live.`,
    },
    {
      q: `Is the ${o.name} coverage a real, published feature?`,
      a: o.pitched
        ? `If an editor takes the story, yes: it is the publication's own coverage, and nobody can buy or promise it. If they pass, we tell you and look at where else the story fits.`
        : o.labelled
          ? `It is a real article published on the outlet, written about you and your work. ${o.name} may mark it as sponsored or partner content under its own policy, and we tell you that before you commit.`
          : `Yes. It is a genuine article published on the outlet, written about you and your work — not an ad you design yourself.`,
    },
    {
      q: `How long does it take?`,
      a: `Most placements take weeks rather than days. We give you a realistic timeline for ${o.name} before we start, and never promise a date we cannot control.`,
    },
    {
      q: `What if I am not happy with the draft?`,
      a: `You review and revise until it is right. Nothing publishes without your approval.`,
    },
  ];

  // This outlet's long guide used to live at its own URL and compete with this
  // page for the same searches. It now lives here (see src/lib/merged.ts).
  const self = `/get-featured-in/${o.slug}`;
  const guide = o.guideSlug ? getGuide(o.guideSlug) : undefined;
  const guideBody = guide ? unwrapSelfLinks(autoLink(stripFaqSection(guide.body), self), self) : "";
  const reader = getReader(o.slug);
  const seenQ = new Set(faqs.map((f) => f.q.toLowerCase()));
  const allFaqs = [
    ...faqs,
    ...(o.faqs ?? []),
    ...(guide ? extractFaq(guide.body).filter((f) => !seenQ.has(f.q.toLowerCase())) : []),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: `Get featured ${o.prep ?? "in"} ${o.name}`,
      description: o.value,
      serviceType: "Public relations and media placement",
      provider: { "@id": `${SITE}/#organization` },
      areaServed: "US",
      url,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: allFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Get Featured", item: `${SITE}/get-featured-in` },
        { "@type": "ListItem", position: 3, name: o.name, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${SITE}/#organization`,
      name: "Digital Networking Agency",
      alternateName: "DNA PR",
      url: `${SITE}/`,
      logo: `${SITE}/black_logo.png`,
      telephone: "+1-330-227-6337",
      email: "sam@digitalnetworkingagency.com",
      sameAs: ["https://www.instagram.com/dnateams/"],
    },
  ];

  const steps = [
    { n: "01", t: "Choose your outlet", d: `You want ${o.name}. We confirm it fits your goals.` },
    { n: "02", t: "Share your story", d: "A short call or brief — we do the heavy lifting from there." },
    { n: "03", t: "We write your feature", d: "Written to editorial standard, built around your positioning." },
    o.pitched
      ? { n: "04", t: "Approve and pitch", d: "You approve every word, then we take it to the editors and report back." }
      : { n: "04", t: "Approve and go live", d: "You approve every word, then we place it and send the link." },
  ];

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className={styles.hero}>
        <div className="v-glow" aria-hidden="true" />
        <div className={styles.heroInner}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/get-featured-in">Get Featured</Link>
            <span aria-hidden="true">/</span>
            <span>{o.name}</span>
          </nav>
          {/* The full "Get featured in <Outlet>" phrase lives inside the H1 so
              the target query is in the heading; the kicker is styled, not split out. */}
          <h1>
            <span className={styles.kicker}>Get featured {o.prep ?? "in"}</span>{" "}
            <span className={styles.name}>{o.name}</span>
          </h1>
          <p className={styles.subhead}>{o.subhead}</p>
          <p className={styles.value}>{o.value}</p>
          <div className={styles.heroCtas}>
            {/* Scrolls to the form on this page. It used to open /contact in a
                new tab, which took ad traffic away from the form it had landed on. */}
            <a className="v-btn v-btn--lg" href="#enquire">
              Get featured {o.prep ?? "in"} {o.name} <span aria-hidden="true">&darr;</span>
            </a>
            {o.guideSlug ? (
              <a className="v-btn v-btn--ghost v-btn--lg" href="#guide">
                Read the full guide
              </a>
            ) : (
              <Link className="v-btn v-btn--ghost v-btn--lg" href="/case-studies">
                See client work
              </Link>
            )}
          </div>
          <ul className={styles.badges}>
            <li>You approve every word</li>
            <li>Unlimited revisions</li>
            <li>Reply within 24 hours</li>
          </ul>
        </div>
      </section>

      <div className={styles.layout}>
        <div className={styles.main}>
          {/* The generated card, shown in-content so it is indexable by Google
              Images with descriptive alt text. */}
          <figure className={styles.cover}>
            <img
              src={`/get-featured-in/${o.slug}/opengraph-image`}
              alt={`Get featured ${o.prep ?? "in"} ${o.name} — Digital Networking Agency`}
              width={1200}
              height={630}
              loading="lazy"
              decoding="async"
            />
          </figure>

        {/* The query itself, answered immediately. Competitors win this snippet
            with a direct Q&A high on the page; ours was buried in the FAQ. */}
        <section className={styles.block}>
          <h2>How do I get featured {o.prep ?? "in"} {o.name}?</h2>
          <p>{faqs[0].a}</p>
        </section>

        {/* About */}
        <section className={styles.block}>
          <h2>About {o.name}</h2>
          <p>{o.about}</p>
        </section>

        {/* Why */}
        <section className={styles.block}>
          <h2>Why a feature here matters</h2>
          <p>{o.why}</p>
          <p className={styles.audience}>
            <strong>Best for:</strong> {o.audience}
          </p>
        </section>

        {/* Estimated audience, linked to the comparison page */}
        {reader ? (
          <section className={styles.block}>
            <h2>How many people read {o.name}</h2>
            <p>
              {o.name} gets about {visitsText(reader.visits)} visits a month across the whole site, by the estimate in
              our placement catalogue ({DATA_AS_OF}). One article reaches a share of that. See{" "}
              <Link className={styles.link} href={`/publication-readership/${o.slug}`}>{o.name} readership compared with similar publications</Link>.
            </p>
          </section>
        ) : null}

        {/* How coverage actually happens here */}
        {o.routes ? (
          <section className={styles.block}>
            <h2>How coverage happens at {o.name}</h2>
            <p>{o.routes}</p>
          </section>
        ) : null}

        {/* What kind of story lands */}
        {o.story ? (
          <section className={styles.block}>
            <h2>The kind of story that lands</h2>
            <p>{o.story}</p>
          </section>
        ) : null}

        {/* Proof: a real placement in this outlet */}
        {proof.length ? (
          <section className={styles.block}>
            <h2>A client we placed in {o.name}</h2>
            {proof.slice(0, 2).map((c) => (
              <Link key={c.slug} href={`/case-studies/${c.slug}`} className={styles.proofCard}>
                <img
                  src={c.image}
                  alt={`${c.name} featured in ${c.outlet}`}
                  width={900}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <span className={styles.proofKind}>Published in {c.outlet}</span>
                  <span className={styles.proofHead}>{c.quote}</span>
                  <span className={styles.proofWho}>
                    {c.name} &mdash; {c.role}
                  </span>
                </span>
              </Link>
            ))}
          </section>
        ) : null}

        {/* The full guide, merged in from its old URL */}
        {guide ? (
          <section className={styles.block} id="guide">
            <span className="v-label">The full guide</span>
            <h2>{guide.h1}</h2>
            <div className={gstyles.body} dangerouslySetInnerHTML={{ __html: guideBody }} />
          </section>
        ) : null}

        {/* How it works */}
        <section className={styles.block}>
          <h2>How we get you in {o.name}</h2>
          <div className={styles.steps}>
            {steps.map((s) => (
              <div key={s.n} className={styles.step}>
                <span className={styles.stepNum}>{s.n}</span>
                <span className={styles.stepTitle}>{s.t}</span>
                <span className={styles.stepDesc}>{s.d}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className={styles.block}>
          <h2>Questions about {o.name}</h2>
          <div className={styles.faqs}>
            {allFaqs.slice(1).map((f) => (
              <details key={f.q} className={styles.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Location pages that list this outlet: city first, then state, then country */}
        {(() => {
          const rank = { city: 0, state: 1, country: 2 } as const;
          const places = REGIONS.filter((r) => r.outlets.includes(o.slug)).sort(
            (a, b) => rank[a.kind ?? "country"] - rank[b.kind ?? "country"],
          );
          return places.length ? (
            <section className={styles.block}>
              <h2>PR where {o.name} is read</h2>
              <div className={styles.outletGrid}>
                {places.map((r) => (
                  <Link key={r.slug} href={`/pr-in/${r.slug}`}>
                    {r.h1}
                  </Link>
                ))}
              </div>
            </section>
          ) : null;
        })()}

        {/* Industry pages that place clients in this outlet */}
        {(() => {
          const industries = SERVICES.filter((s) =>
            s.body.includes(`href="/get-featured-in/${o.slug}"`),
          );
          return industries.length ? (
            <section className={styles.block}>
              <h2>Industries that read {o.name}</h2>
              <div className={styles.outletGrid}>
                {industries.map((s) => (
                  <Link key={s.slug} href={`/pr-for/${s.slug}`}>
                    {s.h1}
                  </Link>
                ))}
              </div>
            </section>
          ) : null;
        })()}

        {/* Other outlets */}
        <section className={styles.block}>
          <h2>Get featured in other publications</h2>
          <div className={styles.outletGrid}>
            {others.map((x) => (
              <Link key={x.slug} href={`/get-featured-in/${x.slug}`}>
                {x.name}
              </Link>
            ))}
          </div>
        </section>
        </div>

        {/* Enquiry form — sticky beside the article */}
        <aside className={styles.aside}>
          <section className={styles.formSection} id="enquire">
            <span className="v-label">Ask about {o.name}</span>
            <h2>Is {o.name} right for you?</h2>
            <p className={styles.formLede}>
              Tell us the story in a sentence. We reply within 24 hours and say plainly
              whether {o.name} is realistic, and which route it would take.
            </p>
            <OutletForm outlet={o.name} />
          </section>
        </aside>
      </div>
    </div>
  );
}
