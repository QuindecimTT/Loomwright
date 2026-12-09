# Release notes in progress: Loomwright 1.0.0 and 1.0.1

Status: **Map Maker is finished and tested (tests/c28.py); 0.9.5 items 1-5 and 7 are folded in.**
`package.json` is now 1.0.1 and the `1.0.1` and `1.0.0` entries in `LOG` (index.html) are written.
1.0.1 (Example World, portrait fix, 2D Atlas easing) is below the 1.0.0 notes.
Still to do from the old 0.9.5 list: item 6 (the Lighter Atlas Graphics toggle should also work with
the Atlas 2D style; the Map Maker already honours it). When the owner says "make the release", the
owner creates the GitHub Release/tag `v1.0.0`; then empty this file.

```markdown
## Loomwright 1.0.0, the Cartographer update

### New
- **The Map Maker (new Maps tab).** Choose one of ten sizes (Homestead 400 m, Hamlet, Village, Town, City, Barony, Region, Kingdom, Continent, World 24,000 km) and Loomwright generates a finished map in a second or two: coasts, mountains, forests, deserts, rivers, lakes, roads, towns, walls, buildings, a compass and a scale bar. Pick a setting (river valley, harbour, hilltop, kingdom, archipelago, twin continents and more), a climate, a culture for the place names, and how much land, mountain, rain and river you want. A live preview shows the land before you commit, and the seed makes any map repeatable.
- **Six looks and four seasons.** Old Parchment, Vivid Realm, Ink and Quill (black and white, ready for a book), Midnight Arcana, Satellite and Watercolour, in spring, summer, autumn or winter. Switch any time. Zoom as far as you like: the map redraws itself sharper.
- **Regions that grow.** Pick a region, click just outside it, and its border spreads out in a patch to where you clicked. Drag to paint a larger area, right-click (or hold Alt) to shrink, hold Shift to leave neighbouring regions alone. Rename, recolour, add notes, or turn a whole region into another biome in one click.
- **Pins, names and hyperlinks.** 50 pin icons, any size or colour, names, notes and free labels. Link a pin or a region to any Codex entry (or create a new entry right from the pin) and open it with one click. A pin can also open another map, so a city pin can lead to the map of that city, with a Back button.
- **Convert any area.** Paint grassland, meadow, steppe, savanna, forest, taiga, rainforest, swamp, desert, badlands, tundra, glacier, snowfield, moor, farmland, suburbs, city streets, volcanic ash, wasteland, enchanted glade, fungal forest, blossom grove, salt flats, beach, bare rock, autumn forest or frostwood, or turn land into ocean, a lake or dry land.
- **Sculpt the land.** Raise, lower, smooth, flatten, mountain ranges, hills, lakes, seas, dry land and volcanoes, with a brush size and strength.
- **Roads, rivers, walls, railways and sea routes** you draw point by point, with bridges where roads cross water.
- **Explore and Edit modes.** Explore is for reading (hover a pin to peek, click to read about it); Edit adds the tools. Players only ever see Explore. Undo and redo, layers (hide regions, pins, names, roads, buildings, compass, add a distance grid), and **Save picture** to export a large PNG.
- Maps save automatically with your world, are included in world backups and restored on import.

### Also in 1.0.0 (from the 0.9.5 work)
- **109 painted character portraits**, typed callouts (`> [!gm] GM secret`), the Codex reads like a long document (outline, fold arrows, progress bar, Focus page), profile ring dots match real connections, and the Atlas can switch between Vibrant 3D and Flat 2D.
```

```markdown
## Loomwright 1.0.1, the Example World update

### New
- **The Example World.** Loomwright now opens with a fully fleshed sample world so you can see how a finished world looks: 117 entries (33 characters, 21 places, 14 items, 10 powers, 10 factions, 8 events, races, creatures, deities and festivals), a story, a calendar, custom entry types, pictures for everything, and a ready-made map of the kingdom of Aurenmoor with pins linked to its entries. Your own saved worlds are never touched. Add it again any time from Settings, Example World.

### Improved
- **Flat 2D Atlas:** after you drag a star and let go, it now drifts and slows to a gentle stop instead of freezing after about two seconds. Where you leave it is still saved.

### Fixed
- Character portraits in the Codex showed as a tiny picture in the corner of their frame; they fill the frame again.
- The new map styles could shrink other round pictures in the app.
```
