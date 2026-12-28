# Trying the CMS experiment

This is a proof of concept, not the real thing yet: exactly one piece of text
on one page (the "Why Miko needed one" paragraph on Meadow Room) is wired up
to be editable here, so the mechanics can be tried safely before deciding
whether it's worth doing properly.

How it works: that paragraph's text now lives in `content/meadow-room.json`
instead of only inside the HTML. The page fetches that file and fills the
paragraph in; if the fetch fails for any reason, the original static text
already in the HTML stays exactly as it is, so nothing can break the page.

## Option A — try it with zero setup, fully offline

1. Clone the repo to your computer (or use the copy you already have).
2. From the repo folder, run a tiny local server, e.g. `python3 -m http.server 8000`.
3. Open `http://localhost:8000/admin/` in a Chromium-based browser (Chrome,
   Edge, Brave — not Safari or Firefox, which don't support this yet).
4. Sveltia CMS detects it's running against a local folder and asks for
   permission to read/write it directly — no login, no token, no network.
5. Edit the paragraph and save. The change lands straight in your local
   `content/meadow-room.json`. Commit and push it yourself when you're happy.

## Option B — try it against the live GitHub repo

1. On GitHub, go to Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token.
2. Scope it to only this repository (`rasalazeeez/miko-meadow-draft`), with
   Contents: Read and write. Nothing else.
3. Visit `https://rasalazeeez.github.io/miko-meadow-draft/admin/` and paste
   the token when asked.
4. Edit the paragraph and save — this makes a real commit to the repo,
   same as if it came from here.

No OAuth app or extra server is needed for either option — Sveltia CMS
supports both a local backend and a personal-access-token login for a
single-person repo like this one.

## If this feels worth it

If editing a field this way feels better than asking for text changes in
chat, more fields and pages can be moved over the same way — the labels on
the case study cards, the stats, the bios, and so on. Everything else about
the site (layout, structure, design) stays exactly as it is; only the text
that changes often would move into small files like this one.
