# Release notes in progress: Loomwright 0.9.5

Status: the owner is working through a list of 7 changes. **Do not release yet.** Add to this file
every time one is finished, and update the `0.9.5` entry in `LOG` (index.html) to match.
`package.json` is already 0.9.5. When the owner says "make the release", the owner creates the
GitHub Release/tag; then empty this file.

Done so far: 1 (portraits), 2 (Codex as a long text page), 3 (GM secret typing), 4 (hidden scroll bar),
5 (profile ring nodes match connections), 7 (Atlas flat 2D / vibrant 3D switch).
Still to do: 6 (Lighter Atlas Graphics toggle; should also work with the 2D style).

```markdown
## Loomwright 0.9.5, the Portrait update

### New
- **109 painted character portraits.** Gods, death, demons, devils, fae, seafolk, sirens, elves, dwarves, orcs, goblins, dragonborn, beast-folk, wizards, witches, necromancers, knights, rogues, kings, queens, children, elders, skeletons, vampires, spirits, golems and more. In Edit mode on any character, press **Choose portrait**, search by word, pick one of 8 colour moods, and it becomes that character's first image. Choosing again swaps it, and you can always use your own picture instead.
- **Atlas style switch: Vibrant 3D or Flat 2D.** A new toggle at the top of the Atlas flips between the glowing 3D star chart (still the default) and a plain, Obsidian-style graph: flat coloured dots, thin grey lines, no glow or depth. In Flat 2D you drag the background to move, scroll to zoom toward your cursor, and **drag a node to pull it** while the others settle around it. Click a node to highlight its links and neighbours; names fade in as you zoom. Node size and link thickness sliders appear in the filter panel. Your choice is remembered.
- **The Codex reads like a long document.** The Chronicle can hold a very large amount of writing, and the entry page now has tools for it: an outline ("On this page") that follows the headings you write and highlights where you are, fold/unfold arrows on every heading plus **Fold all / Open all**, a reading progress bar, a back-to-top button, a word count with reading time, **A- / A+** text size, and a **Focus page** mode that hides the side panel for a clean, wide reading column.
- **Callout boxes by typing.** Type `> [!gm] GM secret` and press Enter to get the orange GM secret box (the text after `]` becomes its title). Works for `gm`, `note`, `lore`, `tip`, `warning`, `danger`, `quote`, `info` and `example`. The Callout button in the toolbar does the same thing.

### Improved
- **Profile rings match connections.** The little dots around a Codex profile picture are now one per real connection, coloured by the type of the entry it links to, grouped by type, and each entry has its own arrangement. Click a dot to jump to that entry; hover to see its name.
- The left-hand Codex list no longer shows a scroll bar. It still scrolls with the mouse wheel, trackpad or touch.
```
