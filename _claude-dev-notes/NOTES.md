# Loomwright developer notes (safe to delete)

This folder is NOT part of the app. The Windows installer only bundles
`index.html`, `main.js`, `preload.js` and `three.min.js` (see `"files"` in
`package.json`), and releases only build when a `v*` tag is created. To remove
this folder at any time: on GitHub open `_claude-dev-notes`, click the three
dots, choose "Delete directory", then commit. The app is unaffected.

Purpose: lets a fresh Claude chat continue the project without having lost the
working files from earlier chats.

## About the owner
- GitHub user QuindecimTT, repo `loomwright`. New to GitHub: explain things
  simply, no jargon.
- Claude should upload changes to GitHub itself (push to `main`).
- Version numbers are the owner's choice. Current: **8.2.0**. Do not use 0.9.0.
- Creating tags is refused from the Claude sandbox. The owner makes the GitHub
  Release (tag `vX.Y.Z`); that triggers the automatic Windows build.
- Release notes are wanted as Markdown, plus a list of files to upload.

## What the app is
Loomwright: an Obsidian-like worldbuilding app. Codex (entries), Chronicle
(per-entry rich Markdown editor with [[wikilinks]]), 3D Atlas, Timeline, Trees,
Multiverse, Settings with themes. One big HTML file, Electron wrapper,
auto-updates from GitHub Releases.

## Files in the repo root
- `index.html`  the whole app (HTML, CSS, JS). This is the thing to edit.
  Uses `<script src="three.min.js">`; the web-preview copy uses the cdnjs URL
  `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` instead.
- `main.js`  Electron main process (single-instance lock, cache clear IPC,
  external links open in the browser). `preload.js` exposes `clearCache`.
- `package.json`  version lives here. The release workflow also stamps the tag.
- `.github/workflows/release.yml`  builds on new `v*` tags.

## Where things live inside index.html
- Data: entries `{id,type,name,f,ev,imgs,hist?,sec?,story?}`; worlds in
  localStorage `loomwright.worlds.v2`; settings `lw.settings` (object `ST`);
  images in IndexedDB `loomwright-img`; theme in `lw.theme`.
- Chronicle: between `/* ---------- Chronicle: Markdown engine` and
  `/* ---------- Codex ---------- */` (JS), and `/* ---------- Chronicle ---------- */`
  to `/* publish */` (CSS). Source of truth is Markdown in `entry.story`.
- Themes: `html:root[data-theme="X"]` blocks from
  `/* ---------- Gilded Thread themes ---------- */` to
  `@media (prefers-reduced-motion:reduce)`. JS lists: `THEMES`, `PREM`,
  `LIGHT_THEMES`, `themeFx()`, `themeScene()`.
- Changelog shown in "What's new": array `LOG` (newest first).
- Speed and storage settings: `applyPerf()`, `clearCache`, `tidyImages`.

## Source files in this folder (for the big generated sections)
- `ch/md.js`, `ch/ui.js`, `ch/chron.css`: Chronicle. Edit these, then run
  `python3 scripts/resplice.py` to splice them into `../index.html`.
- `th/themes.tpl.css`: themes. `cd th && python3 build.py` makes `themes.css`
  (embeds the leather texture and filigree), then
  `python3 scripts/resplice_th.py`. `leather_gen.py` makes `pebble.jpg`
  (needs numpy, scipy, Pillow).
- Each re-splice adds one blank line to `index.html`. Harmless.
- Small changes can simply be made directly in `index.html`. If you do, update
  the matching source file here, or the next re-splice will undo your change.
- Run every script from inside this folder (`_claude-dev-notes`).

## Testing (headless browser, not the real Windows app)
1. `python3 scripts/mkpage.py` (makes `page.html` with a fake three.js)
2. `python3 -m http.server 8766 &` (inside this folder)
3. `python3 tests/c8.py` etc. Each `tests/cN.py` is a Playwright script:
   c2 typing shortcuts, c7 toolbar, c8 Markdown round-trip, c9 player view,
   c10 export/import, c12 settings, c13 source toggle and switches,
   c14 theme screenshots, c15 Gilded Tome screenshots.
Electron-only features (cache clear, single-instance lock) can only be tested
in the packaged app.

## Sandbox limits seen so far
- No pip/npm installs; only what is already installed.
- Web access is limited; online artwork could not be fetched. The owner may
  allow domains in their Claude network settings (Wikimedia, Met Museum,
  Pixabay were suggested; prefer public-domain / CC0).

## Open ideas
- Multiverse screen and its button are not themed yet.
- Ideas offered: Time Scrubber and more.
