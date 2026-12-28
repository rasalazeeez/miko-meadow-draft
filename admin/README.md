# Editing the site's text and images here

Every page's real content — headings, lead paragraphs, bios, card copy,
stats, quotes, field-note bodies — is editable from this panel. Eleven
pages, 284 text fields in total, one collection per page in
`admin/config.yml`: About, AI Marketing, Case Studies, both case study
pages, Meadow Room, all three Field Notes, The World, and the home page
(currently paused — see the note at the end).

Thirty-one images are editable in total, organized into subfolders under
`assets/` so each field's picker only shows the pictures relevant to it:

- **Whole site** (`assets/shared/`) — the social share image (shown when a
  link to the site is posted on LinkedIn, Twitter/X, etc.), plus the
  eleven-piece footer character rig described below.
- **About page** (`assets/shared/`) — the hero portrait, the Miko figure
  painted into the About page's mountain-scene artwork.
- **AI Marketing, Case Studies, both Case Study pages, Meadow Room, and
  The World** — each page's own banner image, the full painted scene
  shown at the top, plus the smaller card/episode cover images described
  below (each in its own `assets/<page>/` subfolder, e.g. `assets/world/`,
  `assets/ai-marketing/`).
- **Meadow Room page** (`assets/meadow-room/`) — also the video poster,
  the still shown before the "system decides" video plays.

**The footer figure (eleven fields, under "Whole site"):** the small
character that runs across the footer on every page is built from eleven
separate, precisely-positioned image pieces — a matched rig, not one
picture. All eleven are editable here, each labeled "N of 11" and scoped
to its own `assets/footer/` subfolder so the picker only shows footer
pieces. They're meant to be replaced together, as a set: swapping one
piece on its own, at different proportions or a different pose, will
misalign the figure rather than just change how it looks. Replace all
eleven with a new matched set, or leave them as they are — not a mix of
old and new pieces.

**The page banners and card/episode covers:** these used to be
hand-painted directly in each page's code (gradients and shapes with no
underlying file), which is why they weren't editable before and didn't
show up anywhere in this panel's asset library. Each one has now been
saved out as its own image file, so:
- the banner on AI Marketing, Case Studies, Case Study 1, Case Study 2,
  Meadow Room, and The World,
- the 3 "what held up under testing" card covers on AI Marketing,
- the 2 case covers on Case Studies, and
- the 3 character covers (Miko, the turtle, the mountain) plus 3 episode
  covers on The World

can each be replaced from this panel like any other picture. The About
page's banner is the one exception, left as-is for now, because its hero
scene has the portrait image embedded inside it as a separate moving
piece — flattening it into one picture would mean losing the ability to
swap the portrait on its own.

Each image field's picker is scoped to its own subfolder, so opening a
field only shows the pictures relevant to it, not every image in the
repo. New uploads for a field land in that same subfolder automatically.
Filenames are also written to say what they are and which page they
belong to (`world-cover-miko.svg`, `ai-marketing-hero.svg`, etc.) rather
than generic names like "hero.svg" repeated on every page — that matters
because this panel's own "All Assets" quick-browse view (the picture icon
in the top-left, separate from a field's own picker) is a flat list with
no folder grouping, so distinct names are what keep it readable there.
The files themselves are correctly organized into their page's folder on
disk either way; this is about the CMS's own flat library view, not the
repo structure.

Left as plain HTML, not made CMS-editable: the About page's banner (see
above). The home page's 3D scene uses its image as a texture wrapped
around a model — a replacement with different proportions would likely
look stretched or broken rather than just appear as a picture, so that
one's left alone for now. Both can be revisited as a design decision
later; they're just not simple image-swap candidates today.

Left out on purpose, everywhere: navigation labels, button labels, ARIA
labels, footer legal text, status/evidence chips, icon markup and anything
mixed with a link or other inline formatting. Those stay as plain HTML so
editing text here can never break a link or a layout.

How it works: each page's editable text lives in its own
`content/<page>.json` file instead of only inside the HTML. A single shared
loader in `site.js` reads the current page's filename, fetches the matching
JSON, and fills each piece of text into the element with the matching `id`.
If the fetch fails for any reason, the original static text already baked
into the HTML stays exactly as it is — nothing here can break a page.

## Option A — try it with zero setup, fully offline

1. Clone the repo to your computer (or use the copy you already have).
2. From the repo folder, run a tiny local server, e.g. `python3 -m http.server 8000`.
3. Open `http://localhost:8000/admin/` in a Chromium-based browser (Chrome,
   Edge, Brave — not Safari or Firefox, which don't support this yet).
4. Sveltia CMS detects it's running against a local folder and asks for
   permission to read/write it directly — no login, no token, no network.
5. Pick a page in the sidebar, edit a field and save. The change lands
   straight in that page's `content/<page>.json` file. Commit and push it
   yourself when you're happy.

## Option B — try it against the live GitHub repo

1. On GitHub, go to Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token.
2. Scope it to only this repository (`rasalazeeez/miko-meadow-draft`), with
   Contents: Read and write. Nothing else.
3. Visit `https://rasalazeeez.github.io/miko-meadow-draft/admin/` and paste
   the token when asked.
4. Pick a page, edit a field and save — this makes a real commit to the
   repo, same as if it came from here.

No OAuth app or extra server is needed for either option — Sveltia CMS
supports both a local backend and a personal-access-token login for a
single-person repo like this one.

## The home page is a special case

The home page (the scroll-driven "climb") is currently paused — its
`index.html` is renamed to `index.html.disabled` so GitHub Pages doesn't
serve it, while the rest of the site stays live. Its editable text (the
opening line, the "skip the climb" list) is already wired up in
`content/index.json` and in this panel under "Home page (the climb)", ready
for whenever the page is turned back on. Editing those fields now is safe —
they simply won't be visible until the page is re-enabled.

## Case studies live under /case-studies/

Case Study 01, Case Study 02, and every page made through "➕ Create New
Case Study" all live at `yoursite.com/case-studies/<slug>.html` — one
family, grouped together in the sidebar under "📂 Case Studies" (the hub
page), with "↳" marking the pages that belong under it. The hub page
itself (`case-studies.html`) stays at the site root, same as before.

The two old root-level addresses (`yoursite.com/case-study-01.html` and
`.../case-study-02.html`) still work — each is now a small redirect page
that forwards straight to the new location, so no old link anyone has
shared or bookmarked breaks.

## Creating a brand-new case study page

Every collection above edits one fixed, existing page. "➕ Create New Case
Study" is different: it makes a brand-new page with its own clean URL
(`yoursite.com/case-studies/your-slug.html`), fully through this CMS — no
chat session needed.

How it works:

1. Open "➕ Create New Case Study" and click **New**.
2. Fill in the URL slug (this becomes the page's address — pick it
   carefully, it's awkward to change later), the title, tagline, hero
   image and hero stats, then build the body out of **Sections**: add as
   many as the story needs, in any order, picking a block type per
   section — Text, Stats, Steps, Rows, Facts grid, Frames, Progress bars,
   Inbox list, or a closing Point/CTA. These are the same building blocks
   Case Study 01 and 02 are made of.
3. Save. A GitHub Action (`.github/workflows/build-case-studies.yml`)
   notices the new entry, creates the real `case-studies/<slug>.html`
   page, adds a card for it on the Case Studies hub automatically, and
   updates the sitemap — usually live within a minute or two of saving.
4. Come back to the same entry any time afterward to edit its text, swap
   images, or add/remove/reorder sections — same as any other page.

What this can't do: a few things on Case Study 01 and 02 — the hand-plotted
line chart and the multi-column data tables — aren't block types here,
because a truly generic table/chart builder gets unwieldy as a CMS form.
If a future case study genuinely needs one of those, that one section gets
built by hand (same as it was for CS1/CS2) and the rest of the page can
still use the regular blocks.

Deleting an entry (its **Delete** button) removes its page, its card, its
sitemap entry and the manifest row together, cleanly — nothing is left
behind live.

### Pinning or featuring a card by hand

Cards for new-style case studies above appear automatically — nothing to
do beyond creating the entry. But sometimes you want more direct control:
featuring one case study above the others, or linking to something that
isn't a case study at all. For that, open **"Case Studies page"** →
**Extra cards**. Each one has the same fields as a hub card (category,
cover image, title, date line, summary) plus a **Link**, which can point
at any page on the site (e.g. `about.html`, or `case-studies/spring-sale.html`
for a case study) or a full external URL.

Extra cards always render right after the two cards at the top (An
AI-Native Content Operation, The Meadow Room) and before the
automatically-generated ones. Drag to reorder them against each other;
delete one to remove its card — nothing else is affected.

## Everything else about the site

Layout, structure and design stay exactly as they are; only the text itself
moved into small JSON files like these, one per page, next to the pages
they belong to.
