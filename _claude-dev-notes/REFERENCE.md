# Reference for future chats (read after NOTES.md)

This file lists the things a new chat would otherwise have to rebuild or guess. Everything here is in the repo.

## 3D libraries and the Atlas
- The app does NOT load three.js any more. Since 0.9.4 the Atlas is Canvas2D (`at/atlas.js`, `at/atlas.css`), with Vibrant 3D (fake-3D glow) and Flat 2D styles.
- The ORIGINAL three.js Atlas is kept for reference in `reference/legacy-3d-atlas-three.js` (also in git: `git show 080b931:index.html`, section `Atlas (3D)`).
  It needs three.js **0.128.0** (`npm i three@0.128.0`, use `node_modules/three/build/three.min.js`; `copy-three.js` in the repo root does this copy).
  A chat with no network cannot download it. `three_stub.js` is an empty stand-in used only so the test page loads.
- If a chat has no network (npm/pip refused): do NOT try to reinstall anything. Everything the app needs is already vendored in the repo
  (icons are inlined by `scripts/mkicons.py`; fonts load from Google Fonts at runtime and fall back to Georgia/system-ui).

## Building and testing (from inside `_claude-dev-notes`)
1. Edit the source files (`at/`, `cx/`, `ch/`, `lm/`, `pf/`, `th/`, `ty/`, `mp/`).
2. Splice into `../index.html`: `python3 scripts/resplice_<name>.py` (`mp`, `at`, `cx`, `lm`, `pf`, `th`, `ty`). They replace marked blocks and are safe to rerun.
3. `python3 scripts/mkpage.py` builds `page.html` (git-ignored; index.html with the three.js tag swapped for the stub).
4. `python3 -m http.server 8766` in this folder, then `python3 tests/cN.py` (Playwright + Chromium; screenshots are git-ignored `*.png`).
   Tests c8-c28 are regression tests. c27 needs the owner's private Test World file at `/home/claude/testworld/Test World.loomwright.json`, which is NOT in the repo (ask the owner or skip it). All other tests build their own data.
5. Syntax check: extract the `<script>` from index.html and `new Function(...)` it in node.
6. Preview artifact: copy `index.html` to a folder under /home/claude (not /tmp), add a `<meta name="claude:search" ...>` after `<title>`, and publish with publish_files (index.html only). The existing preview artifact slug is `1158b1b7-85eb-475b-9678-cad4fb26f14b`.
- Release flow: owner makes the GitHub Release/tag; `release.yml` builds. Commit trailers and push to `main` are in NOTES.md. Never push the owner's Test World file.

## Map Maker design reference (v1.0.0)
Sources: `mp/engine.js` (generation), `mp/paint.js` (look), `mp/ui*.js` (screen), `mp/map.css`, `mp/maps.html`. Dev harness: `mp/_preview.html` + `tests/mp_shot.py` (`python3 tests/mp_shot.py size style seed [season] [key=value] [out.png]`).
- **Procedural, seeded.** The same seed + size + options always gives the identical map (`mpRng(seed)` mulberry32, `mpNoise` value noise). The New-map dialog rolls a fresh random seed each time, so each new map differs unless the owner types a seed. A saved map stores its terrain; if the stored blob is missing it is regenerated from the seed.
- **Sizes** (`MP_SIZES`): homestead .4 km 240x176, hamlet 1.2 km, village 3 km, town 7 km, city 16 km (local class: town generator, buildings, walls), barony 70 km, region 300 km (region class), kingdom 1200 km, continent 5000 km (realm class), world 24000 km 768x384.
- **Pipeline** (`mpGenerate`): `mpTerrain` (shape/kind masks + fractal noise, sea level .32) -> `mpClimate` (temp/moisture/near-water) -> `mpHydro` (flow accumulation rivers) -> local: `mpTown` (roads, districts, walls, gates, buildings, pins) | larger: `mpSettle` (town sites), `mpRoads` (cost-path roads with bridges), `mpRealms` (Voronoi-like realms from capitals) -> `mpBiomeMap` (`MP_BIO`, 27 biomes; `M.bio` overrides) -> `mpAutoLabels`. Names: `MP_CULT` (human, elven, dwarven, orcish, nordic, desert, eastern, fey).
- **Painting** (`paint.js`): `mpDeriveTerrain` (ocean/lake mask, hillshade, coast contours by marching squares, ripples, rivers, symbols, region outlines) -> `mpBakeColors` (per-style colour fields) -> `mpRaster` (per-pixel bilinear + shade + paper grain) -> `mpDrawWater`/`mpDrawSymbols` (vector coast, rivers, mountains, trees). `MP_STY` holds the 6 looks. Base canvas at `rs` px per cell; a high-res "tile" of the viewport re-renders when zoomed in (`mpMakeTile`).
- **Editing**: region grow `mpGrow` (noisy radius + bridge corridor to the nearest existing patch + majority smoothing), sculpt `mpSculpt`, biome brush `mpPaintBio` (water biomes call sculpt), paths, pins/labels with collision-aware drawing, undo = snapshots (depth 20).
- **Data**: `world().maps[]` = `{id,name,size,seed,opts,style,season,sea,pins,labels,regions,ly,vw,created}`; heavy arrays packed by `mpPack` into IndexedDB key `mp:<id>`. Pin fields: `{id,x,y,t,k(icon),n,sz,c,e(entry id),m(map id),note,lab,a(auto-generated)}`.
- Ideas not built yet: Codex "On the map" card (reverse links), Lighter Atlas Graphics for the 2D Atlas (old 0.9.5 item 6), map sharing/export as a website page, fog of war for players, tokens/measuring tool, more icons, a lava/space/underwater style.


## Example World data (v1.0.1)
`demo/` holds `example-world.json`, `example-map.json` and `build_example_map.py`; `scripts/resplice_demo.py` splices them into index.html (see NOTES.md, "Example World").
