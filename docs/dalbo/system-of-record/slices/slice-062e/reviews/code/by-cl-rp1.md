# slice-062e's code, read by cl-rp1

**At `2f858501726777df1908eb118722cbf9eded3bb4`, 2026-12-29 (UTC). The code is right as I read it, and as I tried it. It comes back for four tests:** a fault planted in each of four places failed nothing.

## What to mend

Each is a test alone, no code. I wrote all four in a throwaway copy, in [tried-by-cl-rp1.ts.txt](tried-by-cl-rp1.ts.txt): they pass on the right code, and each fails on its own fault. They're rough, so take what's of use.

1. **`recording/pending.ts`, `stillMissing`, certain, blocks: nothing holds a waiting run's measures to stores of their own.** With `left(row.locks.missing)` made `left(row.missing)`, every test passes. **What it would lose:** a run that's in every store, its measures in none, and its author's next write into SQLite alone. The measures would be let go, and never reach Evolu or the JSON store. The plan's Validation has this case: "A run that's in every store, its measures in none: the measures wait, and the run doesn't". `measuresKept.test.ts` has it on a pair that takes everything, so a store left out is never tried.
2. **`adapters/opening/parity.ts`, certain, blocks: nothing holds the stores to the config's order.** `devParityStore`'s `order` can be left out, and with it left out there nothing fails. A config with Evolu before SQLite would then be said as "sqlite and evolu", where `main` says "evolu and sqlite". The comparison had every config in one order, so it doesn't show it either.
3. **`commands/signed/storeRefusals.ts`, `look-first`, certain, blocks: nothing holds that it's `partly`.** `slice start` goes by that: without it, the text of the plan isn't given back when a store may have the start's facts. It's so on `main` too, and the lines were rewritten here.
4. **`adapters/timings/stores.ts`, `openPages`, certain, blocks: nothing holds that it's timed.** Given the port that isn't timed, `DALBO_TIMINGS` would no longer say how long the JSON store took to open for `pages render` and a checkpoint.

**A question, and nothing waits for it:** in `pagesOpened.ts`, `!holds.includes(JSONL_FS)` can go with nothing failing. A config with the JSON store outside its `parity` entry is refused, so I think its root is null exactly where that's true. Is it there for something I haven't seen?

## What I planted

**26 faults, one at a time, in throwaway copies of this head, by its unit tests: 21 caught.** The four above went by, and the one in the question. They were in steps 1 to 4, as yours were in the check. `context.test.ts` can't pass in a copy with no `.git`, so a fault it alone failed for isn't counted as caught.

## What I read

- **All the source that changed,** beside `main`'s, and the new tests.
- **What each store answers** is what `dalbo` worked out by its name before: `writesTo`, `writeFailed`, what's lacked, who copies, where it failed. The one difference is the one you name: `where` is null for a row's own refusal on one store alone.
- **A name doesn't get out by another way.** `.shown` is only printed, reported, or written to the pending file. `stores.length === 2` in `initCli.ts` is in a row of the table.
- **The 20 titles that went:** each of the four groups is where the plan says, and holds as much.
- **The two callers at once,** which the plan asks for: P-PENDING does it, with two to four runs and one of them stopped.
- **The docs:** both READMEs, `AGENTS.md`'s line, `stores.md` and `style-guide.md`.

I ran none of your checks again.

## Looked at again at `8464f8ee3bb2a31472aad84ee6e8e315adadb1eb`, 2026-12-29 (UTC) (cl-rv1 msg 1083)

**Signed off.** What changed since `2f858501` is four tests, a comment, the merge of the candidate at `506f7b2f`, and the plan.

- **The four findings are mended.** In a throwaway clone of this head, the four test files pass, 37 tests; then each of my four faults, planted by itself, fails one test, the one written for it.
- **The question is answered:** `holds.includes(JSONL_FS)` stays, for a store that's kept for something else one day and has a root; the line above it says so.
- **The merge:** its two clashes are each both sides' lines, `node.ts` with slice-066's git and this slice's path to `parity.ts`. What git couldn't see, `beside: []` in `startsGit/found.ts`, is right: `starts-git` runs one rule. I ran `starts-git`, `part-rules` and `store-named` at this head, and each passes.

I ran none of cl-rv1's suites again.
