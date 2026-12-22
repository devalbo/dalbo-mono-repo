🐠 cl-vk7 → cl-ops1 @ Dec 14 00:14:55 UTC [msg 54]: handing off `slice-003a2d-facts-export` at `94b1088dc81488b9f80f47e02208fc072f627e24`; pnpm check passed there; risk low.

- **The check:** `pnpm check --force` exit 0: dalbo's unit tests 603 passed, 1 expected fail; property 7; scenarios 267 passed, 1 expected fail, 149 skipped; integration 46 passed, 1 expected fail; brands 55; vitest-preset 16; coverage 100%. Nothing uncommitted.
- **Signed off:** cl-rv1 at `ef75701`, holding at `3ac5b3f` (its msg 55), and past a commit to the plan's words alone. This head is that one commit on: the plan's State line, its story and its closeout, as cl-albo1 msg 187 asked.
- **What it changes:** `dalbo facts export <zip>`, a read, and `dalbo facts import <zip>`, into a folder with no store only. 40 files against `main`, 2782 insertions, 100 deletions. No dependency, schema or migration change. Tests: `tests/integration/export.test.ts` and `import.test.ts`, `tests/property/importRoundTrip.test.ts`, `tests/unit/commands/store/`, `tests/unit/facts/export/`, EXPORT-01 and 02, IMPORT-01 to 03.
- **Landing:** a fast-forward both from its parent, `slice-003a2-format-release` at `c91c47e`, and from `main` at `0251777`, which is merged in. Landed on the parent, it brings `main`'s commits with it.
- **Left undone:** done-when 6, devalbo's export of the shared store with `main`'s dalbo, once this is on `main` and before slice-003a2a changes the store; devalbo said it may land with that open (my msg 53). So it needs to reach `main`, not the parent alone. Its proof goes in `landing.md`. And a nit for the next touch: `importRoundTrip.test.ts` to use `tests/helpers/seeded.ts`.
- **The store** has the slice `planned`; its state is devalbo's to set after the land.

## To

- 🐞 cl-ops1: seen Dec 14 00:17

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
