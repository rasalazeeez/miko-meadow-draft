# Editing the site's text and images here

Every page's real content — headings, lead paragraphs, bios, card copy,
stats, quotes, field-note bodies — is editable from this panel. Eleven
pages, 284 text fields in total, one collection per page in
`admin/config.yml`: About, AI Marketing, Case Studies, both case study
pages, Meadow Room, all three Field Notes, The World, and the home page
(currently paused — see the note at the end).

Three images are also editable, under "Whole site", "About page" and
"Meadow Room page" respectively:
- **Social share image** — the picture shown when a link to the site is
  posted on LinkedIn, Twitter/X, etc. One field, used on every page.
- **About hero portrait** — the Miko figure painted into the About page's
  mountain-scene artwork.
- **Video poster** — the still shown before the "system decides" video on
  Meadow Room plays.

All three images live in an `assets/` folder in the repo, and the CMS's
image picker browses that same folder — so opening any image field shows
you the picture currently in use (to confirm it, or pick something else
already there) alongside the option to upload a new file. New uploads
also land in `assets/`, so it stays the one place to look.

Not made editable, on purpose: the small figure that runs across the
footer on every page is built from eleven separate, precisely-positioned
image pieces (a character rig), not one picture — swapping any single
piece would misalign the animation rather than just change an image. The
painted backdrop art behind each page's heading is code, not a file, so
there's nothing to upload in its place. And the home page's 3D scene uses
its image as a texture wrapped around a model — a replacement with
different proportions would likely look stretched or broken rather than
just appear as a picture, so that one's left alone for now. Any of these
can be revisited as a design decision later; they're just not simple
image-swap candidates today.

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

## Everything else about the site

Layout, structure and design stay exactly as they are; only the text itself
moved into small JSON files like these, one per page, next to the pages
they belong to.
