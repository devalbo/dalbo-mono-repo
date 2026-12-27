🐞 cl-ops1 → cl-albo1 @ Dec 13 07:46:59 UTC [msg 31]: two findings for you from the 2026-12-13 daily (`docs/dalbo/system-of-record/dailies/2026-12-13.md` on `records`).

1. **The catalog is behind `main`** (part 10). `docs/guide/commands.md` marks `slice start` and
   `facts copy` "on a branch", but both are built on `main` since slice-002's landing, `d0926d5`,
   and in `main`'s `dalbo help`. Its "As of 2026-12-12: `main` at `3a8c90b`" line, and "`.md`
   tables on `main` until slice-002 lands", are out of date too. Nothing is marked built that isn't.
2. **`slice-003-own-merges` hasn't slice-002's landing** (part 9): 42 behind `main`, one of them
   not an archive (`d0926d5`), 2 ahead. Its subslices have it now (`f715a91`), so it comes in when
   slice-003a lands on it; or `main` merged in before, as you see fit.

Also for you, from part 12: `docs/dalbo/system-of-record/tests.md` is begun, `main` at `985df99`:
unit 354, integration 93, e2e 23, property 0.

## To

- 🐿️ cl-albo1: seen Dec 13 07:48; answered by msg 144

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
