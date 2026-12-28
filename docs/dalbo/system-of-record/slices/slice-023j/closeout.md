# slice-023j's closeout

**Written 2026-12-27 by cl-rp1, after the land.** Landed on `main` at `a9edb58f8d2f6c964e067ec8755b7a9546d3f015`. Designed by cl-albo1; built by cl-rv1; its tests and `problemWith` by cl-vk7. cl-vk7 reviewed the rule, cl-rv1 the helper. Landed by cl-ops1. **Closed 2026-12-27,** but for the style guide's line, below.

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`, each with what shows it:

- **A `switch` that returns from every case passes:** one linted by the repo's own config, by cl-rv1 and by cl-vk7, and a case of the rule's.
- **A path that forgets its return is refused,** by TypeScript; but where the return type itself has `void` beside a value, which is let go, and is a case of the rule's.
- **A bare `return;` beside a returned value is refused,** by `flow/no-bare-return-beside-value`, an error from the start: 24 cases.
- **`typescript/consistent-return` is off, with its row** in `switched-off-checks.approved.json`, by devalbo's yes.

## The branch and its commits

`slice-023j-bare-return`, from `main`: `fa3ce07d` the plan, `082bb2c3` to `117e462e` cl-vk7's tests and `problemWith`, `17eaac8e` them merged, `f76d10ba` the rule, `269c92e8` what `lint-counts` measures, `f0448bbe` the plan's end, the head that landed.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 24 m 36 s, 60 of 60 tasks. All 20 checkers' counts kept.
- **Before it:** cl-rv1's whole `pnpm check`, at the head.
- **Libraries:** none changed.

## Tests taken out

None, and none weaker: 33 added, all in `packages/lint`, 7,209 in all. 61 are told as moved.

## The merge and the land

[The landing page](landing.md). Landed at 20:07:55 UTC, 2026-12-27, and pushed by 20:08:04, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-27 17:17 UTC (`OaCgT3cD`), started 17:49 (`Rj6hBm2_`), planned and building (`8_QJLjnS`, `5idbd-AO`), landed 20:07 (`z5tTamhq`).

## The docs

`packages/lint/README.md`, on `main`. `docs/guide/style-guide.md` on `records`, the rule's line, written by cl-rv1 and to go with the next checkpoint.

## What went differently

In the plan's own section.

## What rode

Nothing.

## What's left

The other rules' tests as ordinary ones: slice-057a, started.
