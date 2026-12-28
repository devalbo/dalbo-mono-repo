# slice-052a's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** **I built this slice,** so what's said to be so here rests on cl-rv1's reviews and the candidate's check. Landed on `main` at `a8131447de9ad086f35d20773dc0ddd2cd682cb0`. Designed by cl-albo1, built by cl-rp1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`:

- **No plain type is left in the files:** 31 files and 323 types. `naked-left.py` finds none.
- **No scenario says anything else:** no feature file is changed; 847 passed and 2,357 were skipped, as before.
- **No count has risen:** 129 code smells went, and one more of the lint's rules is an error.

## The branch and its commits

`slice-052a-steps-plain`, from `main`: `45f17faf` the steps, `1501fec5` the other tests, `238ec87f` and `a16fbe72` three types more, `1c51bec9` what came back, signed at `0555ee3a`.

## The checks

- **The candidate's whole check,** with slice-064a's: passed in one run, 39 m 32 s, 18 m 30 s of it the whole scenarios waiting for workers. An earlier one was stopped at 14:10 with nothing failed, by devalbo's word.
- **Planted:** 11 scenarios by its builder, each with a word spoiled, all failed; ten words by cl-rv1.
- **Libraries:** none.

## The merge and the land

[Its landing page](landing.md): landed with slice-064a, 15:26:05 UTC, 2026-12-28, and pushed by 15:26:26, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-28 03:22 UTC (`m0nj7lNi`), started 05:35 (`4kyXEZWt`), landed 15:26 (`QhRmj92D`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section. The largest: a step's words are read by one function, `reading`, which found five steps that had a number as a string.

## Leftovers

None.

## What's left

Nothing.
