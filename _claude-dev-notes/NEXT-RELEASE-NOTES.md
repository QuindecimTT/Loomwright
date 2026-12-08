# Queued for the next release (not released yet)

Current released version: 0.9.1. Nothing below has been given a version number.
When the owner says "make the release", pick the number, add these to the `LOG`
array in `index.html` (newest first), bump `package.json`, then empty this file.

## Fixed
- Making a new entry type no longer asks for a singular and a plural name. The
  header just has one name, used for everything inside it.
- Every header in the left-hand list can now be deleted, including the built-in
  ones (Races, Characters, Locations, Items, Powers, Factions). Hover a header
  and click the three dots, then "Delete header". If it holds entries, the
  button says how many will be deleted and needs a second click.
- Deleted built-in headers can be brought back from Settings, under Entry types.

## Improved
- Buttons in a custom header say "New entry" and new entries say "Untitled entry"
  instead of repeating the header name.
- Markdown export and import remember deleted headers and heading icons.

## Draft release notes (GitHub style)

```markdown
### Improved
- New entry types now have one name instead of a singular and a plural.
- Every header in the codex list can be deleted, built-in ones too. Hover a header and use the three dots. Headers with entries ask you to confirm twice, and say how many entries go with them.
- Deleted built-in headers can be brought back in Settings, under Entry types.

### Fixed
- Custom header buttons and new entries no longer show an awkward plural ("New deities").
```
