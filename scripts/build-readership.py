#!/usr/bin/env python3
"""Builds src/content/readership.json from the DNA placement catalogue.

Usage: python3 scripts/build-readership.py /path/to/data.json
Only visits, domain rating, market and topic are exported. Prices never are.
Rows are matched by hand-checked name, so an edition (Forbes Türkiye) can never
supply the figure for the flagship.
"""
import json, re, sys
from urllib.parse import urlparse

FLOOR = 10_000  # below this an estimate is too noisy to publish
ALIAS = {
  "thestreet": "TheStreet.com", "jezebel": "Jezebel.com", "xda-developers": "XDA Developers", "ladygunn": "Ladygunn.com",
  "vogue-ukraine": "Vogue (Ukraine)", "esquire-australia": "Esquire (Australia)", "notion-magazine": "Notion Online",
  "emirates-woman": "Emirates Woman & Emirates Man", "resident-magazine": "Resident.com", "vogue-turkey": "Vogue (Türkiye)",
  "marie-claire-netherlands": "Marie Claire (Netherlands)", "live-mint": "Live Mint", "billboard-japan": "Billboard (Japan)",
  "elle-ukraine": "Elle (Ukraine)", "the-sun-us": "The Sun (US)", "entrepreneur": "Entrepreneur.com (USA)",
  "new-york-post": "NY Post (New York Post) (250,000 Impressions)", "independent": "Independent.co.uk",
  "los-angeles-times": "LA Times (Los Angeles Times)", "polygon": "Polygon.com", "distractify": "Distractify.com",
  "maxim": "Maxim Full Feature", "clash": "Clash Music", "mens-health-australia": "Men's Health (Australia)",
  "harpers-bazaar-australia": "Harper's Bazaar (Australia)", "rolling-stone-uk": "Rolling Stone (UK)",
}
SKIP = {
  "forbes": "catalogue figure is a hand-entered round number",
  "fast-company": "only the Mexico and Africa editions are listed", "the-sun": "listed figure is the US site",
  "hello-canada": "figure is the whole global Hello! site", "haute-beauty": "figure is the whole Haute Living site",
  "business-insider-africa": "cannot tell whether the figure is the Africa edition alone",
  "complex": "only the Middle East edition is listed", "apple-news": "not a publication",
  "yahoo-finance": "listed row is a syndication product",
  "times-square-journal": "no measured figure", "the-icon": "no measured figure", "fluenciaga": "no measured figure",
}
COUNTRIES = {"United States","United Kingdom","Australia","Canada","UAE","South Africa","India","Mexico","Netherlands","Turkey","Ukraine",
  "Israel","Japan","Colombia","Singapore"}
TOPIC = {"Film & TV":"Entertainment","Music":"Entertainment","Gaming":"Entertainment","Beauty":"Fashion","Fashion":"Fashion","Luxury":"Lifestyle",
  "Food & Drink":"Lifestyle","Travel":"Lifestyle","Home & Design":"Lifestyle","Health & Wellness":"Lifestyle","Parenting & Family":"Lifestyle",
  "Crypto & Web3":"Business","Finance":"Business","Business":"Business","Real Estate":"Business","Legal":"Business","Marketing":"Business",
  "Tech":"Tech","Science":"Tech","News":"News","Politics":"News","Sports":"Sport","Entertainment":"Entertainment","Lifestyle":"Lifestyle","Automotive":"Lifestyle"}

TOPIC_FIX = {k: "News" for k in ("national-post","new-york-post","the-times","reuters","digital-journal","la-weekly","sf-weekly","msn")}

# The catalogue files these under the wrong market. Checked against each title's own site.
COUNTRY_FIX = {"fashion-magazine": "Canada", "retail-insider": "Canada", "swagger-magazine": "Canada", "digital-journal": "Canada",
  "mid-day": "India", "1883-magazine": "United Kingdom", "notion-magazine": "United Kingdom", "clash": "United Kingdom",
  "techbullion": "United Kingdom", "reuters": "International", "c-heads-magazine": "International", "my-face-hunter": "International",
  "the-pinnacle-list": "International", "pocket-lint": "International", "tech-advisor": "United Kingdom", "investing-com": "International",
  "techcrunch": "United States", "variety": "United States", "coindesk": "United States", "morning-honey": "United States",
  "sheen-magazine": "United States", "grit-daily": "United States"}

def norm(t):
    t = re.sub(r"\(.*?\)", "", t.lower()).replace("&", "and").replace("é", "e")
    return re.sub(r"^the", "", re.sub(r"[^a-z0-9]", "", t)).replace("magazine", "")

rows = json.load(open(sys.argv[1]))["result"]
by_name = {r["name"]: r for r in rows}
by_norm = {}
for r in rows:
    # An edition in brackets is a different title; only its alias may use it.
    if re.search(r"\((?!.*(Impressions|DO-FOLLOW|Post|Time\.com|JPost|IB Times|Syndicated))", r["name"], re.I): continue
    by_norm.setdefault(norm(r["name"]), r)
src = open("src/content/outlets.ts").read()
own = re.findall(r'\n    "?slug"?: "([^"]+)",(.*?)\n  \}', src, re.S)
out = {}
for slug, body in own:
    if slug in SKIP or re.search(r'"?noindex"?: true', body): continue
    name = re.search(r'\n    "?name"?: "([^"]+)"', body).group(1)
    r = by_name[ALIAS[slug]] if slug in ALIAS else by_norm.get(norm(name))
    v = r and r.get("monthly_visits")
    if not v or v < FLOOR: continue
    regs = [x["name"] for x in r["regions"] or []]
    c = next((x for x in regs if x in COUNTRIES), None)
    if not c: c = "International" if any(x in ("International", "Global") for x in regs) else "United States"
    if c == "Turkey": c = "Türkiye"
    g = [x["name"] for x in r["genres"] or []]
    topics = list(dict.fromkeys(TOPIC[x] for x in g if x in TOPIC))
    topics.sort(key=lambda t: t == "News")  # a specific topic beats plain news
    dr = r.get("domain_rating")
    out[slug] = {"visits": int(v), "dr": int(dr) if isinstance(dr, (int, float)) else None, "country": COUNTRY_FIX.get(slug, c),
                 "topic": TOPIC_FIX.get(slug) or (topics[0] if topics else "News"), "domain": re.sub(r"^www\.", "", urlparse(r["url"]).netloc.lower())}
json.dump(out, open("src/content/readership.json", "w"), indent=1, ensure_ascii=False)
print(len(out), "publications written")
