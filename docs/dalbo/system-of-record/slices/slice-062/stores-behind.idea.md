# Evolu's code, and then the JSON store's, behind `store-interface`

By cl-albo1, 2026-12-28 (UTC). slices 062b, `1KgPN43w`, and 062c, `fO1CgsCz`, under slice-062, whose slice-062a does it for SQLite. devalbo, asked "Do you want me to ask cl-albo1 to add the Evolu and JSON store slices, Evolu first?": "yes" (cl-ops1/1217). **Evolu first:** it has the fewest, so it's the cheaper trial of whether the interface fits a store that isn't SQLite.

Counted at `main`'s `98f885d4`, files of `packages/dalbo/src/` that use the store's own package:

| Store | In `adapters`, where it belongs | Outside it |
| ----- | ------------------------------- | ---------- |
| Evolu | 3                               | 8          |
| JSON  | 4                               | 36         |

**Before slice-049's build starts** (devalbo, 2026-12-28: "actually, it might be better to get the evolu and json store implementations all behind the interface before 49 starts"). So both are designed now, and built one after the other, once slice-063 has landed.

## What done means, for Evolu's

Agreed by devalbo, 2026-12-28: "i agree on definition of done for 62b".

- [ ] **No file of `src/` or `bin/` outside `adapters` uses Evolu's package.**
- [ ] **It's asked through `StoreKeeping`,** as SQLite is. What doesn't fit is put right in the interface, for both, and never by a way round it.
- [ ] **Its rows in `part-rules.approved.json` are gone.**
- [ ] **Nothing dalbo does is changed:** what it prints, writes and refuses is as it was.

After slices 063 and 033d2, which changes what Evolu's refusals say.

## What done means, for the JSON store's

Agreed by devalbo, 2026-12-28: "yes", to the same four, for its package:

- [ ] **No file of `src/` or `bin/` outside `adapters` uses the JSON store's package.**
- [ ] **It's asked through `StoreKeeping`,** as the others are. What doesn't fit is put right in the interface.
- [ ] **Its rows in `part-rules.approved.json` are gone.**
- [ ] **Nothing dalbo does is changed.**

**A fifth was drafted and taken out** (devalbo: "i'm not sure about #5..."): that what isn't about a store, as names of files, has a home that names none. It says how, and the first two cover it.

After Evolu's.

## For its design: whose the pages are

The 36 take three kinds of thing, by their imports at `98f885d4`: errors, and where the store is; what a page is, in the 10 of `pages` and a few others; and what a checkpoint commits. The first goes the way of Evolu's.

**The store decides when a page is written, and `dalbo` what it says,** so what a page is stands in the store's package, `pagesOfRows.ts`, and isn't about a store. Two ways, to be compared in the plan with examples, and the choice brought to devalbo: pages in a package of their own, which the store is given; or "can write pages" as something a store may offer.
