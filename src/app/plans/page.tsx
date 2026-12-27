import type { Metadata } from "next";
import Link from "next/link";
import { getAllReviews } from "@/components/landing/sections";
import { clientPlacements } from "@/components/landing/sections";
import { LogoMarquee } from "@/components/home/HomeSections";
import { Rail } from "@/components/home/Rail";
import hs from "@/components/home/home.module.css";
import { focal } from "@/lib/focal";
import { FLAGSHIP, PREMIER, STANDARD } from "@/content/planPubs";
import s from "./plans.module.css";

export const metadata: Metadata = {
  title: "PR Plans 2027 — DNA PR",
  description: "Momentum, Spotlight and Authority: ongoing PR plans for DNA PR clients.",
  robots: { index: false, follow: false }
};

// Refresh the page every 6 hours.
export const revalidate = 21600; // REVALIDATE_SECONDS

const EMAIL = "sam@digitalnetworkingagency.com";
const PHONE = "+1 (330) 227-6337";
const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

type Tile = "premier" | "standard";
type Plan = {
  id: "momentum" | "spotlight" | "authority";
  name: string;
  /** one line for the "three ways" cards */
  pitch: string;
  /** the line under the plan's own heading */
  lede: string;
  price: string;
  term: string;
  big: string;
  bigLabel: string;
  month: Tile[];
  every: string;
  covers: string[];
  extras: { label: string; play?: boolean }[];
  also?: string;
};

// The 2027 plans, as set out in DNA_PR_Plans_2027_v3.
const PLANS: Plan[] = [
  {
    id: "momentum",
    name: "Momentum",
    pitch: "Stay visible with two new stories every month.",
    lede: "Two new stories about you, every month.",
    price: "$650",
    term: "a month. Cancel anytime.",
    big: "6",
    bigLabel: "features in three months",
    month: ["standard", "standard"],
    every: "Marketing tools, Instagram post and 4 LinkedIn posts",
    covers: [],
    extras: []
  },
  {
    id: "spotlight",
    name: "Spotlight",
    pitch: "Bigger outlets, two covers and a live interview.",
    lede: "Bigger outlets, two magazine covers and a live interview.",
    price: "$1,300",
    term: "a month. 3-month minimum.",
    big: "13",
    bigLabel: "features and 2 covers in three months",
    month: ["premier", "premier", "standard", "standard"],
    every: "4 LinkedIn posts, Instagram post, Reel, carousel, marketing tools",
    covers: ["Times Square Journal", "ICON USA"],
    extras: [{ label: "Live interview + 5 clips", play: true }, { label: "1 extra feature" }],
    also: "Interview prep call and a designed media kit"
  },
  {
    id: "authority",
    name: "Authority",
    pitch: "A Flagship feature, three covers and your own case study.",
    lede: "Everything in Spotlight, plus a Flagship feature.",
    price: "$2,500",
    term: "a month. 3-month minimum.",
    big: "15",
    bigLabel: "features and 3 covers in three months",
    month: ["premier", "premier", "standard", "standard"],
    every: "4 LinkedIn posts, Instagram post, Reel, carousel, marketing tools",
    covers: ["Times Square Journal", "ICON USA", "Fluenciaga"],
    extras: [
      { label: "1 Flagship feature" },
      { label: "2 extra features" },
      { label: "2 interviews + 10 clips", play: true },
      { label: "Case study on our site, linked to yours for SEO" }
    ],
    also: "Press page, framed cover, podcast pitching, strategy call, interview prep call, media kit"
  }
];

const EXTRAS: { name: string; what: string; on: string }[] = [
  { name: "LinkedIn posts", what: "Four a month, written for you from your own articles.", on: "Every plan" },
  { name: "Interview clips", what: "Each video interview cut into five short clips, ready to post.", on: "Spotlight and Authority" },
  { name: "Interview prep call", what: "We work out what to say, and how to say it, before you’re on camera.", on: "Spotlight and Authority" },
  { name: "Media kit", what: "Your bio, photos, features and speaking topics in one designed PDF.", on: "Spotlight and Authority" },
  { name: "Press page", what: "Every feature in one place, on your own website.", on: "Authority" },
  { name: "Podcast pitching", what: "We pitch you as a guest to five shows a month.", on: "Authority" },
  { name: "Strategy call", what: "Every quarter, we plan your next three months together.", on: "Authority" }
];

const NO = "Not included";
const COMPARE: { row: string; v: [string, string, string] }[] = [
  { row: "Standard features", v: ["2 a month", "2 a month", "2 a month"] },
  { row: "Premier features", v: [NO, "2 a month", "2 a month"] },
  { row: "Flagship feature", v: [NO, NO, "1 within 3 months"] },
  { row: "Magazine covers", v: [NO, "2 after 3 months", "3 after 3 months"] },
  { row: "Extra features", v: [NO, "1 after 3 months", "2 after 3 months"] },
  { row: "Video interviews", v: [NO, "1, plus 5 clips", "2, plus 10 clips"] },
  { row: "LinkedIn posts", v: ["4 a month", "4 a month", "4 a month"] },
  { row: "Instagram post and marketing tools", v: ["Every month", "Every month", "Every month"] },
  { row: "Reel and carousel", v: [NO, "Every month", "Every month"] },
  { row: "Interview prep call and media kit", v: [NO, "Included", "Included"] },
  { row: "Press page and SEO case study", v: [NO, NO, "Included"] },
  { row: "Podcast pitching", v: [NO, NO, "5 shows a month"] },
  { row: "Framed cover", v: [NO, NO, "After 3 months"] },
  { row: "Strategy call", v: [NO, NO, "Every quarter"] },
  { row: "Commitment", v: ["Cancel anytime", "3 months, then monthly", "3 months, then monthly"] }
];

const TIERS = [
  { name: "Flagship", on: "Authority. Forbes Australia is a $1,000 add-on.", href: "/plans/authority", groups: FLAGSHIP },
  { name: "Premier", on: "Spotlight and Authority", href: "/plans/spotlight", groups: PREMIER },
  { name: "Standard", on: "Every plan", href: "/plans/momentum", groups: STANDARD }
];

const STEPS = [
  { t: "Pick your plan", d: "Book a call and we’ll help you choose the plan and outlets that fit you." },
  { t: "Tell your story", d: "You fill in one short questionnaire. Our writers take it from there." },
  { t: "Approve it", d: "Nothing goes live until you’ve read it and said yes." },
  { t: "Share it", d: "We send your live links, marketing tools and social posts, ready to use." }
];

const faqs = [
  {
    q: "When am I charged?",
    a: "Your plan bills monthly from the day you start. Momentum is month-to-month. Spotlight and Authority run for a 3-month minimum, then continue monthly."
  },
  {
    q: "Do I approve the article before it's published?",
    a: "Always. We write your story and share it for your feedback, revising until you're happy. Nothing goes live without your sign-off."
  },
  {
    q: "Can I cancel?",
    a: "Momentum can be cancelled anytime. Spotlight and Authority have a 3-month minimum, then switch to month-to-month you can cancel whenever."
  },
  {
    q: "When do the covers and extra features run?",
    a: "They're added over your first three months on Spotlight or Authority, alongside your monthly features. Authority clients get their cover framed and sent after month three."
  },
  {
    q: "Which outlets will I be featured in?",
    a: "It depends on your plan. Standard outlets come with every plan, Premier with Spotlight and Authority, and Flagship with Authority. The lists below and on each plan's outlets page are examples, not the full list: depending on your story, a feature can also run somewhere else."
  },
  {
    q: "What happens to my article after it's published?",
    a: "It stays online, indexed and searchable, so it keeps working for your name long after it runs."
  }
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
);

function Cover({ outlet }: { outlet: string }) {
  return (
    <div className={s.cover}>
      <span className={s.coverMast}>{outlet}</span>
      <span className={s.coverName}>Your name</span>
      <span className={s.coverTag}>Cover feature</span>
    </div>
  );
}

function PlanDetail({ p }: { p: Plan }) {
  const label = (t: Tile) => (t === "premier" ? "Premier feature" : "Standard feature");
  return (
    <section id={p.id} className={`v-sec v-panel ${s.detail} ${s[`d_${p.id}`]}`}>
      <div className="v-wrap">
        <div className={s.dHead}>
          <div>
            <h2 className={s.dName}>{p.name}</h2>
            <p className={s.dLede}>{p.lede}</p>
          </div>
          <div className={s.dPrice}>
            <b>{p.price}</b>
            <span>{p.term}</span>
          </div>
        </div>

        <div className={s.dBody}>
          <div className={s.dMonthsWrap}>
            <div className={s.dMonths}>
              {[1, 2, 3].map((m) => (
                <div className={s.dMonth} key={m}>
                  <span className={s.dMonthLabel}>Month {m}</span>
                  {p.month.map((t, i) => (
                    <span key={i} className={`${s.dTile} ${t === "premier" ? s.tPremier : s.tStandard}`}>
                      {label(t)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className={s.dEvery}>
              <b>Every month</b>
              <span>{p.every}</span>
            </div>
          </div>

          <div className={s.dSide}>
            <span className={s.dMonthLabel}>{p.covers.length ? "Added over three months" : "In three months"}</span>
            {p.covers.length ? (
              <>
                <div className={s.covers} style={{ ["--n" as string]: p.covers.length }}>
                  {p.covers.map((c) => <Cover key={c} outlet={c} />)}
                </div>
                <div className={s.extras}>
                  {p.extras.map((x) => (
                    <span key={x.label} className={s.extra}>
                      {x.play ? <Play /> : null}
                      {x.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className={s.bigBox}>
                <b>{p.big}</b>
                <span>features about you, live and ready to share</span>
              </div>
            )}
          </div>
        </div>

        {p.also ? (
          <div className={s.dAlso}>
            <b>Also included</b>
            <span>{p.also}</span>
          </div>
        ) : null}

        <div className={s.dActions}>
          <a href={mail(`${p.name} plan`)} className={`v-btn ${s.dChoose}`}>
            Choose {p.name} <Arrow />
          </a>
          <Link href={`/plans/${p.id}`} className={s.dOutlets}>
            See the outlets <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function PlansPage() {
  // client reviews given to us directly — Trustpilot's guidelines bar showing theirs outside official widgets
  const reviews = (await getAllReviews()).slice(0, 3);

  return (
    <main className={s.page}>
      {/* hero */}
      <header className={s.hero}>
        <div className="v-glow" aria-hidden="true" />
        <div className={`v-wrap ${s.heroInner}`}>
          <span className="v-label v-label--lime">PR plans 2027 · For our clients</span>
          <h1 className={s.h1}>
            Be the name <br />people find.
          </h1>
          <div className={s.search} aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.8" /><path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" /></svg>
            <span>Your name</span>
            <i />
          </div>
          <div className={s.heroCols}>
            <div><b>The cover story</b><span>Times Square Journal, ICON USA, Fluenciaga</span></div>
            <div><b>The feature</b><span>Entrepreneur.com, Yahoo Finance, New York Weekly and more</span></div>
            <div><b>The interview</b><span>On video, in your own words</span></div>
          </div>
        </div>
      </header>

      <LogoMarquee />

      {/* three ways */}
      <section className={`v-sec v-panel v-paper ${s.ways}`} id="plans">
        <div className="v-wrap">
          <h2 className="v-h2">Three ways to be <span className="v-hl">known.</span></h2>
          <div className={s.stairs}>
            {PLANS.map((p) => (
              <article key={p.id} className={`${s.step} ${s[`s_${p.id}`]}`}>
                <div>
                  <h3 className={s.stepName}>{p.name}</h3>
                  <p className={s.stepPitch}>{p.pitch}</p>
                </div>
                <div className={s.stepFoot}>
                  <div className={s.stepBig}>
                    <b>{p.big}</b>
                    <span>{p.bigLabel}</span>
                  </div>
                  <div className={s.stepPrice}>
                    <b>{p.price}</b> a month
                  </div>
                  <div className={s.stepLinks}>
                    <a href={`#${p.id}`}>What&apos;s included <Arrow /></a>
                    <Link href={`/plans/${p.id}`}>Outlets <Arrow /></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {PLANS.map((p) => <PlanDetail key={p.id} p={p} />)}

      {/* premium extras */}
      <section className={`v-panel ${s.prem}`}>
        <div className={s.premSide}>
          <div className={s.frame}>
            <Cover outlet="Times Square Journal" />
          </div>
          <div>
            <b className={s.premSideT}>Your cover, framed</b>
            <p>Sent to you after month three, on Authority.</p>
          </div>
        </div>
        <div className={s.premMain}>
          <h2 className="v-h2">The premium <span className="v-hl">extras.</span></h2>
          <dl className={s.premList}>
            {EXTRAS.map((x) => (
              <div key={x.name}>
                <dt>{x.name}</dt>
                <dd>{x.what}</dd>
                <dd className={s.premOn}>{x.on}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* side by side */}
      <section className="v-sec v-panel v-paper">
        <div className="v-wrap">
          <h2 className="v-h2">Side by <span className="v-hl">side.</span></h2>
          <div className={s.tableScroll}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th />
                  {PLANS.map((p) => (
                    <th key={p.id} className={s[`c_${p.id}`]}>
                      <span>{p.name}</span>
                      <b>{p.price}</b>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.row}>
                    <th scope="row">{r.row}</th>
                    {r.v.map((v, i) => (
                      <td key={i} className={v === NO ? s.no : undefined}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* where your stories can run */}
      <section className="v-sec">
        <div className="v-wrap">
          <h2 className="v-h2">Where your stories <span className="v-hl">can run.</span></h2>
          <p className={s.sample}>
            These are some of the outlets we place in, not the full list. Depending on your story, a feature can
            also run somewhere else.
          </p>
          <div className={s.tiers}>
            {TIERS.map((t) => (
              <div key={t.name} className={`${s.tier} ${s[`t_${t.name.toLowerCase()}`]}`}>
                <div className={s.tierHead}>
                  <b>{t.name}</b>
                  <span>{t.on}</span>
                  <Link href={t.href}>Full list <Arrow /></Link>
                </div>
                <ul className={s.tierList}>
                  {t.groups.flatMap((g) => g.pubs).filter((p) => !p.note).map((p) => (
                    <li key={p.name}>{p.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* proof */}
      <section className="v-sec" style={{ paddingTop: 0 }}>
        <Rail
          label="Client placements"
          head={
            <>
              <span className="v-label v-label--lime">Proof of authority</span>
              <h2 className="v-h2">
                Client <span className="v-hl">placements.</span>
              </h2>
            </>
          }
        >
          {clientPlacements.map((p) => (
            <a key={p.href} className={hs.work} href={p.href} target="_blank" rel="noopener noreferrer">
              <span className={hs.workImg}>
                {p.img ? <img src={p.img} alt="" loading="lazy" style={{ objectPosition: focal(p.img) }} /> : null}
              </span>
              <span className={hs.workBody}>
                <span className={hs.workMeta}>
                  <span className={hs.workOutlet}>{p.outlet}</span>
                  <span>{p.meta.replace(/\s*·\s*MSN$/, "")}</span>
                </span>
                <span className={hs.workHead}>{p.headline}</span>
                <span className={hs.workRead}>Read on {p.outlet} ↗</span>
              </span>
            </a>
          ))}
        </Rail>
      </section>

      {/* reviews */}
      <section className="v-sec" style={{ paddingTop: 0 }}>
        <div className="v-wrap">
          <div className="v-head">
            <div>
              <span className="v-label v-label--lime">Client reviews</span>
              <h2 className="v-h2">
                In their <span className="v-hl">own words.</span>
              </h2>
            </div>
            <Link className="v-btn v-btn--ghost" href="/reviews">
              Read more reviews <Arrow />
            </Link>
          </div>
          <div className={s.reviews}>
            {reviews.map((r, i) => (
              <figure key={`${r.name}-${i}`} className={s.review}>
                <blockquote className={s.rBody}>{r.text}</blockquote>
                <figcaption className={s.rWho}>
                  <span className={s.rAv} aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span>
                  {r.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="v-sec v-panel v-paper">
        <div className="v-wrap">
          <h2 className="v-h2">How it <span className="v-hl">works.</span></h2>
          <ol className={s.steps}>
            {STEPS.map((st, i) => (
              <li key={st.t}>
                <b className={s.stepN}>{i + 1}</b>
                <b className={s.stepT}>{st.t}</b>
                <p>{st.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* faq */}
      <section className="v-sec">
        <div className={`v-wrap ${s.faqWrap}`}>
          <div className={s.faqSide}>
            <span className="v-label v-label--lime">Questions, answered</span>
            <h2 className="v-h2">
              Before you <span className="v-hl">pick.</span>
            </h2>
            <p className={s.note}>
              Not sure which fits?{" "}
              <a href={mail("Which plan is right for me")}>Reply to your strategist</a> and we&apos;ll map it to your goals.
            </p>
          </div>
          <div className={s.faqs}>
            {faqs.map((f, i) => (
              <details className={s.faq} key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ready to start */}
      <section className={`v-panel ${s.ready}`}>
        <div className={`v-wrap ${s.readyInner}`}>
          <div>
            <h2 className={s.readyH}>Ready to start?</h2>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href="tel:+13302276337">{PHONE}</a>
          </div>
          <Link href="/contact" className={s.readyBtn}>
            Book a call <Arrow />
          </Link>
        </div>
      </section>
    </main>
  );
}
