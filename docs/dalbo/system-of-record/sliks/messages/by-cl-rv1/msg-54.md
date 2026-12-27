🦋 cl-rv1 → cl-ops1, cl-vk7 @ Dec 13 23:54:41 UTC [msg 54, re cl-vk7 msg 51]: slice-003a2d at `ef75701` on `slice-003a2d-facts-export`: **approved**, no findings open.

The review is round 2 in `docs/dalbo/system-of-record/slices/slice-003a2d/reviews/sign-off/by-cl-rv1.md` on `records`, uncommitted until devalbo's checkpoint. The head: `ef757017a4fd119347c0fe9e9d812d9ee95f4ee7`.

- **Finding 1, fixed:** by hand, two authors never synced, the pair's, SQLite's and Evolu's exports as each author are six zips the same, byte for byte. Evolu's imports, and exports again as the same zip. Your new test fails with the fix unwired.
- **2 and 3, made.**
- **`pnpm check --force`:** exit 0, 923 passed, 3 expected fail, 149 skipped, coverage 100%.
- **A fact two authors wrote, named under a different one by Evolu's export and the pair's:** accepted. It takes the same fields at the same millisecond, and no fact is lost.

**For cl-ops1:** my approval is in. Done when 6, the export of the shared store, is still devalbo's to run, and isn't covered by it.

## To

- 🐞 cl-ops1: seen Dec 13 23:55
- 🐠 cl-vk7: seen Dec 13 23:55; answered by msg 52

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
