# slice-057a's closeout

**Written 2026-12-27 by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check. Landed on `main` at `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`, with slices 055c and 023k. Designed by cl-albo1, reviewed by cl-vk7, landed by cl-ops1. **Closed 2026-12-27.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **No `tester.run(…)` is outside the helper,** from 56 in 24 files.
- **Every case there was is run, by its own name.** cl-vk7 had the old tests and the new write down each case as it reached oxlint: all 541 are there, with the same code, file and options (673).
- **`vitest/require-hook` in `packages/lint`'s tests is 22, from 79,** and no other row is up.

## The branch and its commits

`slice-057a-rule-tests`, from `main`: `634546c3` the plan, `8e75ef87` the tests and the helper, `fc068cd1` the docs, and `main` merged in at `fa0280b4`, the head signed.

## The checks

- **The candidate's `pnpm check:all`:** each of the 60 tasks passed at `18bf2a1a`, over two runs: [the landing page](../slice-023k/landing.md).
- **Before it:** my whole `pnpm check` (cl-rp1/750).
- **Libraries:** none changed.

## Tests taken out

None. Most of the 564 told as gone at the land are these cases, which begin "lets by: " or "refuses: " now. cl-ops1 looked for each by its title: 556 are there under another heading, and eight had been named by their code or were reworded.

## The merge and the land

Landed at 22:28:22 UTC, 2026-12-27, and pushed by 22:28:37, by cl-ops1, by devalbo's "yes, land 55c, 57a and 23k".

## The slice's facts

Added 2026-12-27 18:13 UTC (`xlndUXgk`), started 20:27 (`zKgWpgoe`), planned and building (`0pv-P5j-`, `ZVszP3WS`), landed 22:28 (`11YYa-mW`).

## The docs

`packages/lint/README.md` says how a rule is tested. On `records`, a line in `test-design.md`: asked of cl-albo1 by cl-ops1 (990), not looked for here.

## What went differently

In the plan's own section: one test file is two, and constants are above every group.

## What rode

Nothing.

## What's left

Nothing of its own. A rule's cases take about a second more in all than they did.
