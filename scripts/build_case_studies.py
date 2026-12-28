#!/usr/bin/env python3
"""Turns each content/case-studies/<slug>.json entry (created via the
Sveltia CMS "Create New Case Study" collection) into a real, live page:

  1. Ensures case-studies/<slug>.html exists (a copy of
     templates/case-study.html — the actual content loads client-side
     from the JSON file via site.js, so every generated page is
     byte-identical boilerplate; nothing here is templated per-entry).
     Pages live under case-studies/ alongside the two hand-built case
     studies (also moved there), not at the site root.
  2. Rebuilds content/case-studies-index.json, the manifest the Case
     Studies hub page (case-studies.html) reads to append a card per
     new-style case study after the two hand-built ones.
  3. Adds each new page's URL to sitemap.xml, inside a marked block,
     without touching anything else in the file.
  4. Removes a generated <slug>.html page once its content/case-studies/
     <slug>.json is deleted (e.g. via the CMS's Delete button) — but
     ONLY pages this script itself created, tracked in
     content/case-studies-generated.json, so a hand-built page (like
     case-study-01.html) can never be touched even if its slug happens
     to collide.

Safe to re-run: only writes a file if its contents actually changed,
so a run with nothing new to do makes zero commits.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content" / "case-studies"
PAGES_DIR = ROOT / "case-studies"
TEMPLATE = ROOT / "templates" / "case-study.html"
INDEX_JSON = ROOT / "content" / "case-studies-index.json"
GENERATED_MANIFEST = ROOT / "content" / "case-studies-generated.json"
SITEMAP = ROOT / "sitemap.xml"
SITE_URL = "https://mikomeadow.com"

SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def write_if_changed(path: pathlib.Path, content: str) -> bool:
    if path.exists() and path.read_text(encoding="utf-8") == content:
        return False
    path.write_text(content, encoding="utf-8")
    return True


def main() -> int:
    changed = []

    if not CONTENT_DIR.exists():
        print(f"No {CONTENT_DIR} folder yet — nothing to build.")
        CONTENT_DIR.mkdir(parents=True, exist_ok=True)

    template_html = TEMPLATE.read_text(encoding="utf-8")

    entries = []
    for jf in sorted(CONTENT_DIR.glob("*.json")):
        slug = jf.stem
        if not SLUG_RE.match(slug):
            print(f"Skipping {jf.name}: '{slug}' is not a valid URL slug "
                  f"(lowercase letters, numbers, hyphens only).", file=sys.stderr)
            continue
        try:
            data = json.loads(jf.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            print(f"Skipping {jf.name}: invalid JSON ({e})", file=sys.stderr)
            continue

        page_path = PAGES_DIR / f"{slug}.html"
        if not page_path.exists():
            PAGES_DIR.mkdir(parents=True, exist_ok=True)
            page_path.write_text(template_html, encoding="utf-8")
            changed.append(str(page_path.relative_to(ROOT)))
            print(f"Created {page_path.relative_to(ROOT)}")

        entries.append({
            "urlSlug": slug,
            "pageTitle": data.get("pageH1") or data.get("pageTitle") or slug,
            "cardCategory": data.get("cardCategory", ""),
            "cardDate": data.get("cardDate", ""),
            "cardSummary": data.get("cardSummary", ""),
            "cover": data.get("heroBanner", "assets/shared/miko.webp"),
        })

    index_json = json.dumps(entries, indent=2, ensure_ascii=False) + "\n"
    if write_if_changed(INDEX_JSON, index_json):
        changed.append(str(INDEX_JSON.relative_to(ROOT)))
        print(f"Updated {INDEX_JSON.name} ({len(entries)} case stud{'y' if len(entries)==1 else 'ies'})")

    # Clean up pages for entries that were deleted via the CMS. Only ever
    # remove a page whose slug was previously recorded as *this script's*
    # own output — never a hand-built page, even if slugs happened to match.
    current_slugs = {e["urlSlug"] for e in entries}
    try:
        previously_generated = set(json.loads(GENERATED_MANIFEST.read_text(encoding="utf-8")))
    except (FileNotFoundError, json.JSONDecodeError):
        previously_generated = set()

    for orphan_slug in sorted(previously_generated - current_slugs):
        orphan_path = PAGES_DIR / f"{orphan_slug}.html"
        if orphan_path.exists():
            orphan_path.unlink()
            changed.append(str(orphan_path.relative_to(ROOT)))
            print(f"Removed {orphan_path.relative_to(ROOT)} (its content/case-studies/{orphan_slug}.json was deleted)")

    generated_json = json.dumps(sorted(current_slugs), indent=2, ensure_ascii=False) + "\n"
    if write_if_changed(GENERATED_MANIFEST, generated_json):
        changed.append(str(GENERATED_MANIFEST.relative_to(ROOT)))

    if SITEMAP.exists():
        sm = SITEMAP.read_text(encoding="utf-8")
        start, end = "<!-- new-case-studies:start -->", "<!-- new-case-studies:end -->"
        block_lines = "\n".join(
            f'  <url><loc>{SITE_URL}/case-studies/{e["urlSlug"]}.html</loc><priority>0.6</priority></url>'
            for e in entries
        )
        block = f"{start}\n{block_lines}\n  {end}" if entries else f"{start}\n  {end}"
        if start in sm:
            new_sm = re.sub(
                re.escape(start) + r".*?" + re.escape(end),
                lambda _m: block, sm, flags=re.DOTALL,
            )
        else:
            new_sm = sm.replace("</urlset>", f"  {block}\n</urlset>")
        if write_if_changed(SITEMAP, new_sm):
            changed.append(str(SITEMAP.relative_to(ROOT)))
            print("Updated sitemap.xml")

    if not changed:
        print("Nothing to do — every case study already has its page.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
