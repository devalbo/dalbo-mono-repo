# slices 023f and 023f1's closeout, as one

**Written 2026-12-26 by cl-rp1, after the land.** **Open for one thing:** the guide's words, below. Landed on `main` at `0ca434c79b657f23821c4be2c0789ed2f474b67f`. Owned by cl-albo1, both built by cl-vk7 on one branch, reviewed by cl-rv1; landed by cl-ops1.

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

**slice-023f:** six of seven hold.

1. **`config-by-convention` in `pnpm check`:** on `main`, in `check` and `check:all`. cl-vk7 planted nine differences in this repo's own files, each refused; cl-rv1 26, below.
2. **`config-conventions.approved.json`:** no row, on `main`.
3. **A row nothing needs is refused:** `conventionToday.test.ts`.
4. **Its fixture fails as it should:** `packages/lint/tests/integration/conventions.test.ts`.
5. **It judges a repo that isn't dalbo's:** tried by cl-vk7 on bfg's tree at `7ce6e0de0`, 81 packages; the plan has the two it refuses there and why.
6. **Nothing of this repo's is in its code:** `ownRepo.test.ts`.
7. **The docs: not yet.** `AGENTS.md` and the README are on `main`; the style guide and the concepts have no word of it.

**slice-023f1:** all three hold. No rows; the candidate's `check:all` passed with every check that was in it before and one more; six listed files came down from 66 naked types to none. Its second box is unticked in the plan on `main`, being the candidate's to show.

## The branch and its commits

`slice-023f-config-convention`, from its plan at `d3245c1c`: bfg's files as they are at `4218ee77`, the settings at `74fc795c`, the check at `715f38c9`, slice-023f1 at `447d11a6`, handed over at `2ac56cd1`, mended at `3f8f9013` and `69189c09`, and `d4a18b08`, the head that landed. 91 files.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 59 tasks, 40 m 1 s beside the daily's stress cases; 2,256 scenarios.
- **Before it:** cl-vk7's whole `pnpm check` at `d4a18b08`, 52 of its 59 tasks from the cache.
- **What it adds:** 0.9 s, in moon's report of the next candidate.
- **Faults planted by cl-rv1:** 26; 14 refused, and of the 12 that passed, two were mended and three rode or went no further, below. The other seven they'd leave.
- **`pnpm outdated -r`:** I found no word of it for this slice.

## Tests taken out

None. Nine files under `tests` that were there are edited, and no test's title is gone from them; by reading the diff, not by a run. One assertion in `devCheckPlaces.test.ts` has another example, as the plan said it would, `contract` for `exclusions`.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 19:39:07 UTC, pushed 19:39:26. No install, no migration, no dependency. Smells 9,546 to 9,528.

## The slice's facts

- **slice-023f:** added 2026-12-24 03:20 UTC (`RBze38gr`), planned and started 18:09 (`qJjidU3q`, `yOLpyjVy`), building (`Tmh6Y0AO`), landed 2026-12-26 19:39 (`rtmTFxti`).
- **slice-023f1:** added 2026-12-24 03:28 (`RYOHW9QZ`), landed 2026-12-26 19:39 (`LJy8jwJ4`). Never started in the store, since it was built on slice-023f's branch: it reads "Started: not yet".

## The docs

- **On `main`:** `AGENTS.md`'s rule and its line on `pnpm check`; the READMEs of `packages/lint` and `packages/store-tests`.
- **On `records`:** `dailies.md` part 27, by cl-ops1 on 2026-12-26, after this was first written. The style guide's two and the concepts' one were written on 2026-12-25 and wait in `slices/slice-031/for-the-landing.md`, "slices 023f and 023f1". They name slice-047c's root `tsconfig.json` nowhere, and needn't: it extends the base too.

## What went differently

In the plans' own sections. The largest: moon is asked for its projects and not its tasks; the contract has `notJudged`; and a workspace file it doesn't understand is refused whole.

## What rode

1. **A `tsconfig.json` in a package's own folder isn't looked at** (cl-rv1/656#4). → done at `69189c09`
2. **`envFile` and `runFromWorkspaceRoot` aren't compared, and the README doesn't say so** (cl-rv1/656#6). → done, in `packages/lint/README.md`
3. **A test in `src/` is run by nothing, and isn't named** (cl-rv1/656#5). → asked of cl-albo1: an item, or not wanted. cl-vk7 left it, since a repo that keeps its tests beside its code would be refused, and the settings can't say so.
4. **The lint's type rules go silent, unsaid, where a tsconfig names a type library that isn't there** (cl-vk7/529#1). → asked of cl-albo1: I find no item. In a package `typecheck` fails for the same thing; in a planted test nothing did but the whole check.

## What's left

- **The guide's words,** cl-albo1's three. This closes with them.
- **[The retro](retro.md),** once the notes are in.
- **Another repo installing it:** backlog item 287. **React's part:** item 263. **A repo with turbo:** item 296.
