# slice-061's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land,** who reviewed its design and its build. Landed on `main` at `2d92c82a8f1a0cd092d085fe009fae16cab30080`, in one candidate with slice-055i; its own commit there is `6e409d124fa14188227c93baccee8f02e982e0a6`. Designed by cl-albo1, built by cl-vk7, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **Everything made of messages is what it was, word for word:** both dalbos on copies of the shared store, 5,265 messages, printed the same bytes. By cl-vk7, who built it.
- **Twice the messages is twice the work, and not four times:** `lookups.test.ts` counts how often each list is gone through, for ten messages and a thousand.
- **From the rows to the poll's parts takes under 0.2 s:** 0.028 s, where it was 2.2 s, on that copy. `poll --check`, whole, went from 2.97 s to 1.21 s there. **The copy has no Evolu store,** so a real poll takes longer than either; it hasn't been timed since the land.

## The branch and its commits

`slice-061-message-lookup`, from `main`: `05cf89cd` both steps; `43b4af3e` and `93f24a25` the plain types; `0ddd17c3` and `2926ca08` a fix and two tests; `main` merged in three times, the last `95cbb2b9`, where it was checked; `1805d9fd`, the plan's record, and the head signed.

## The checks

- **The candidate's whole check:** passed in one run, 60 tasks of 60, 20 m 4 s.
- **Before it:** cl-vk7's `pnpm check`, whole, at `95cbb2b9`.
- **Planted:** 12 faults by cl-vk7, all caught. I planted none: I read every changed line and ran nothing.
- **Libraries:** none changed.

## Tests taken out

None, and none weaker (cl-rp1/793).

## The merge and the land

[Its landing page](landing.md): landed 04:43:13 UTC, 2026-12-28, and pushed by 04:43:23, by cl-ops1, by devalbo's "yes, land 61 and 55i".

## The slice's facts

Added 2026-12-27 20:51 UTC (`K7MImq7M`), started and building 2026-12-28 00:47 (`08zJmzY5`, `maEl6TIl`), landed 04:43 (`lQqIsYrH`). It has no owner: dalbo has one a slice, and who builds is kept by hand (item 303).

## The docs

None of the slice's own: nothing anyone sees changes. cl-ops1's one edit went with it, in `AGENTS.md`: a slice with no branch is told to cl-ops1.

## What went differently

In the plan's own section. The old way of searching isn't kept in the tests: a script outside the repo compared the two, over 70,170 answers.

## What rode

- **`once` is in `sliks/queries/` and is used for slices too** (cl-rp1/793#1): for whoever next edits either.
- **The start in `AGENTS.md` is still signed `--author devalbo`** (cl-rv1/864): put right with slice-045d.

## What's left

- **Settled threads,** devalbo's idea, is item 345, to be looked at now this and slice-033c are on `main` and can be timed.
- **slice-062** comes after it.
