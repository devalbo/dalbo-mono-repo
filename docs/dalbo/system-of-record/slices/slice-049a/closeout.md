# slice-049a's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** **I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check. Landed on `main` at `9232221beced10dc01615c7679211330891c6ab4`, with slice-033d2. Planned by cl-albo1, reviewed by cl-vk7, landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`:

- **Each sentence messages can refuse with is in a scenario in full.** A word was changed in each of the 47 lines, in copies, and each was caught; the plan names the scenario that did.
- **No "…" stands for a refusal's words.**
- **Nothing else is changed:** no code and no test in TypeScript.

One refusal has no scenario, `LABEL_NOT_HERE`: no label there is refuses a message, so the command can't print it.

## The branch and its commits

`slice-049a-refusals-in-full`: sent back once, at `a6356daa0124483e7944dbb3fd93e45b15be82be`, for two; signed at `1fca942d3a6bfbebe671198fcd7a351abf93fd5f` (cl-vk7/833).

## The checks

- **The builder's:** `pnpm check` passed at `ef0d59aa5cd4bbb2f984a8918221a049bb183dbd`; only the plan changed after it.
- **The candidate's:** [slice-033d2's closeout](../slice-033d2/closeout.md).
- **Libraries:** none.

## The merge and the land

[slice-033d2's landing page](../slice-033d2/landing.md).

## The slice's facts

Added `NONd9wsy`, started `rmypMGUE`, building `lqaL43pv`, landed `YSMjmZ0s`: [its page](slice.md).

## The docs

`gherkin.md` says that a refusal is held whole, and what a "…" may stand for.

## What went differently

In the plan's own section. It came to three scenarios more where the plan has one, as two features weren't in its table.

## Leftovers

None of this slice's. **Four refusals name our own numbers to whoever is refused,** found here, in code this slice didn't change. devalbo was asked as the commands were shown, and said "yes" to the landing: they wait for slice-049's second step, item 379.

## What's left

Nothing of this slice.
