# slice-062d's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, with slice-041's first part. Designed by cl-albo1, its scenarios by cl-rv1, built by cl-rp1, reviewed by cl-vk7, landed by cl-ops1. I built it, so cl-vk7's sign-off is what says it's right, and not this page.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All eight boxes are ticked in the plan on `main`, each with its proof beside it: 26 guarantees listed, 39 outlines with 142 rows, two at once and one killed partway among them, the commands that need each, the store in memory, the stores together, run before a landing when a store changes, and the old TypeScript cases mapped.

## The branch and its commits

`slice-062d-what-stores-owe`, from `slice-062-good-store`: handed off at `749744a9379a6d09486916a39249596fc45a887e`, sent back for two (cl-vk7/921), mended at `72d2739c5da58832e2d0952c8f8c465dc02b7de7` and signed off (cl-vk7/931), then with `main` in it at `935c4dc8649b5d0583141f93939d89beb469fd7b` (cl-vk7/932).

## The checks

- **The branch's own whole `pnpm check`:** passed (cl-rp1/974), as slice-062e was to be built on it.
- **The candidate's:** run `N2W4HnWF_NN9mG1fmUR-FA`, passed, 35 m 24 s; 2,454 scenarios.
- **Libraries:** `dalbo-store-interface`, our own, and `quickpickle` 1.12.0, both in `packages/store-tests`, approved by cl-vk7 (922).

## The merge and the land

Joined as `787f957e`. [The landing page](landing.md).

## The slice's facts

Added `jknvnaEO`, started `RWpFDRFq`, building `07-_7p1f`, landed `iKrifKZs`: [its page](slice.md).

## The docs

On `main`: the READMEs of `store-interface`, `store-tests` and `docs/dalbo/features`. On `records`: `test-design.md`, `concepts.md` and `gherkin.md`, which say it's built.

## What went differently

In the plan's own section. The one that matters most: a store broke a guarantee as it stood. SQLite's file, made by two dalbos at once, failed for one of them 72 times of 200, and none of 600 since the mend.

## Leftovers

None.

## What's left

- **Three guarantees caught by chance in a check, and each time in a whole run:** which, and why, is in the plan's Verification record. A set's row, or a unit test, holds two of them each time; Evolu writing a row at a time, in STORE-01, has the whole run alone.
