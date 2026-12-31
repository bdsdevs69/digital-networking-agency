"""Real last-changed dates per page for the sitemap, taken from git blame.

Run before committing content changes: python3 scripts/build-page-dates.py
Uncommitted lines count as today. An outlet with a merged guide takes the later
of its own entry and the guide's.
"""
import collections, datetime, json, re, subprocess

TODAY = datetime.date.today().isoformat()
SLUG = re.compile(r'^\s*(?:\{\s*)?"?slug"?\s*:\s*"([^"]+)"')


def dates(path):
    raw = subprocess.run(["git", "blame", "--line-porcelain", path], capture_output=True, text=True, check=True).stdout
    out, guide, cur, day, sha = {}, {}, None, None, ""
    for line in raw.split("\n"):
        if re.match(r"^[0-9a-f]{40} ", line):
            sha = line[:40]
        elif line.startswith("author-time "):
            day = TODAY if set(sha) == {"0"} else datetime.date.fromtimestamp(int(line[12:])).isoformat()
        elif line.startswith("\t"):
            text = line[1:]
            m = SLUG.match(text)
            if m:
                cur = m.group(1)
            if cur and text.strip(" {}[],\t"):
                out[cur] = max(out.get(cur, ""), day)
            g = re.search(r'"?guideSlug"?\s*:\s*"([^"]+)"', text)
            if g and cur:
                guide[cur] = g.group(1)
    return out, guide


outlets, guide = dates("src/content/outlets.ts")
guides, _ = dates("src/content/guides.ts")
services, _ = dates("src/content/services.ts")
regions, _ = dates("src/content/regions.ts")
for o, g in guide.items():
    outlets[o] = max(outlets[o], guides.get(g, ""))
res = {"outlets": outlets, "services": services, "regions": regions}
with open("src/content/pageDates.json", "w") as f:
    json.dump(res, f, indent=1, sort_keys=True)
    f.write("\n")
for k, v in res.items():
    print(k, len(v), collections.Counter(v.values()).most_common(6))
