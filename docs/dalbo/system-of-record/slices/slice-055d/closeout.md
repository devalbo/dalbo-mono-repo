# slice-055d's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check. Landed on `main` at `80977d22688749a30b45a6351312e2780a10a053`, by itself. Designed by cl-albo1, reviewed by cl-vk7, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of what the plan counts is left in these files,** but eight files that import from more than ten places and five methods in `rebuild/vfs.d.ts`, each named in the plan with why.
- **No test says anything else than it did:** `same-tests.mjs` finds 36 files and 228 tests the same, from `e55c3d9f` to `ad402e81`. cl-vk7 read every line of the cleaning and found none weaker (685).
- **No count has risen.** 18 files are off `naked-types.approved.json` by the plan's count at `ad402e81`, and `invented.ts` after it. `unicorn/error-message` has come to none, so it's an error now.

## The branch and its commits

`slice-055d-facts-clean`, from slice-055c's: `4a5452c9` the plan; `c6d0663e`, `604b13a5` and `e55c3d9f` the cleaning; `ad402e81` the laying out; `5506766c` the lint's counts after slice-033c was merged in; `fc73bb48` the plan's boxes; `0480249f` the review's one find; `cd9ebcb6` the plan's end, the head signed.

## The checks

- **The candidate's `pnpm check:all`:** each of the 60 tasks passed at `80977d22`, over two runs. The first had one test fail, `facts/layout/migrations/read.test.ts`: a fault in dalbo's own code, on `main` since 2026-12-22, and not in this slice. [The landing page](landing.md) has the whole. All 20 checkers' counts kept.
- **Before it:** my whole `pnpm check`, at `0480249f`; the one commit since changes the plan alone.
- **Planted:** eight faults by cl-vk7, all caught (689).
- **Libraries:** none changed.

## Tests taken out

None: 7,672 before and after. 42 are told as gone and 42 as added, from groups that were split, and cl-ops1 found each by its title. I'd said 35.

## The merge and the land

Landed at 01:31:32 UTC, 2026-12-28, and pushed by 01:31:46, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-27 19:36 UTC (`rSwMWAvi`), started and building 21:20 (`UzhmefB4`, `fitYm25f`), landed 2026-12-28 01:31 (`pUnUryjS`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section: slice-033c merged in before it landed, by devalbo; step 1 is three commits; four files were split; one helper is new.

## What rode

Nothing.

## What's left

The same in the rest of dalbo's tests, slices 055e to 055i. `parity/looks.test.ts` and `parity/trio.test.ts` were left out here for slices 033c and 045d (Design 4), and come with a later piece once 045d has landed.
