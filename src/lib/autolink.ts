// Contextual internal links. The first mention of a high-value outlet or topic
// in a body links to the page meant to rank for it. Search Console shows these
// targets sitting at positions 6–30; exact, in-context anchors from relevant
// pages are the strongest on-site signal we can send them.
//
// Rules: first occurrence per target only, never inside an existing link or a
// heading, never a page linking to itself, and a hard cap per page so a body
// never turns into a link farm.

type Target = { re: RegExp; href: string };

const TARGETS: Target[] = [
  { re: /\b(?:cited by ChatGPT|ChatGPT citations?)\b/, href: "/guides/how-to-get-cited-by-chatgpt" },
  { re: /\bgenerative engine optimi[sz]ation\b/i, href: "/guides/what-is-generative-engine-optimization" },
  { re: /\b(?:Google )?AI Overviews\b/, href: "/guides/how-google-ai-overviews-choose-sources" },
  { re: /\bdo-?follow links?\b/i, href: "/guides/do-publications-give-dofollow-links" },
  { re: /\btrade publications?\b/i, href: "/guides/trade-vs-consumer-publications" },
  { re: /\bmagazine covers?\b/i, href: "/guides/how-to-get-on-a-magazine-cover" },
  { re: /\bUSA Today op-eds?\b/, href: "/get-featured-in/usa-today" },
  { re: /\bContributor Content\b/, href: "/get-featured-in/usa-today" },
  { re: /\bHARO\b/, href: "/guides/haro-alternatives" },
  { re: /\b(?:PR agency (?:costs?|pricing)|cost of PR)\b/i, href: "/guides/how-much-does-a-pr-agency-cost" },
  { re: /\b(?:startup PR|PR for startups)\b/i, href: "/pr-for/startups" },
  { re: /\b(?:cleantech|clean energy|renewable energy)(?: PR| companies| firms)\b/i, href: "/pr-for/energy-and-cleantech" },
  { re: /\b(?:logistics|supply chain|freight)(?: PR| companies| firms)\b/i, href: "/pr-for/logistics" },
  { re: /\bconstruction(?: PR| companies| firms)\b/i, href: "/pr-for/construction" },
  { re: /\bpersonal brand(?:ing)? PR\b/i, href: "/pr-for/personal-brands" },
  { re: /\bPR for (?:consultants|consulting firms?)\b/i, href: "/pr-for/consultants" },
  { re: /\bInc\.(?= magazine|com\b| coverage| feature| 5000)/, href: "/get-featured-in/inc" },
  { re: /\bGoogle News\b/, href: "/get-featured-in/google-news" },
  { re: /\b(?:AP News|Associated Press)\b/, href: "/get-featured-in/ap-news" },
  { re: /\bBloomberg\b/, href: "/get-featured-in/bloomberg" },
  { re: /\bBusiness Insider\b/, href: "/get-featured-in/business-insider" },
  { re: /\bYahoo Finance\b/, href: "/get-featured-in/yahoo-finance" },
  { re: /\bUSA Today\b(?! op-ed)/, href: "/get-featured-in/usa-today" },
  { re: /\bForbes\b(?! (?:Australia|Middle East|Councils|BrandVoice))/, href: "/get-featured-in/forbes" },
  { re: /\bMSN\b/, href: "/get-featured-in/msn" },
  { re: /\bTechBullion\b/, href: "/get-featured-in/techbullion" },
  { re: /\bFast Company\b/, href: "/get-featured-in/fast-company" },
  { re: /\bCEO Weekly\b/, href: "/get-featured-in/ceo-weekly" },
  { re: /\b(?:NY Weekly|New York Weekly)\b/, href: "/get-featured-in/ny-weekly" },
  { re: /\bTeen Vogue\b/, href: "/get-featured-in/teen-vogue" },
  { re: /\bBoston Herald\b/, href: "/get-featured-in/boston-herald" },
  { re: /\bCharlotte Observer\b/, href: "/get-featured-in/charlotte-observer" },
  { re: /\bEntrepreneur(?= magazine|\.com| or | and |,)/, href: "/get-featured-in/entrepreneur" },
];

const MAX_PER_PAGE = 6;

export function autoLink(html: string, selfPath: string): string {
  const used = new Set<string>();
  let added = 0;
  let inLink = 0;
  let inHeading = 0;

  // Split into tags and text so only text nodes are rewritten.
  return html.replace(/(<[^>]+>)|([^<]+)/g, (chunk, tag: string, text: string) => {
    if (tag) {
      if (/^<a[\s>]/i.test(tag)) inLink++;
      else if (/^<\/a>/i.test(tag)) inLink = Math.max(0, inLink - 1);
      else if (/^<h[1-6][\s>]/i.test(tag)) inHeading++;
      else if (/^<\/h[1-6]>/i.test(tag)) inHeading = Math.max(0, inHeading - 1);
      return tag;
    }
    if (inLink || inHeading || added >= MAX_PER_PAGE) return text;

    let out = text;
    for (const t of TARGETS) {
      if (added >= MAX_PER_PAGE) break;
      if (used.has(t.href) || t.href === selfPath) continue;
      const m = t.re.exec(out);
      if (!m) continue;
      out =
        out.slice(0, m.index) +
        `<a href="${t.href}">${m[0]}</a>` +
        out.slice(m.index + m[0].length);
      used.add(t.href);
      added++;
      // Only one link per text node keeps anchors spread through the page.
      break;
    }
    return out;
  });
}
