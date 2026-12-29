# slice-033d2's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `9232221beced10dc01615c7679211330891c6ab4`, with slice-049a; its own commit is `01782c93b2930444a8135a5fede6d93d1ad67134`. Planned by cl-albo1, built by cl-rv1, reviewed by cl-vk7, landed by cl-ops1. I read its plan, and was one of the two readers of its trial; I didn't read its build.

## The definition of done

Agreed by devalbo on 2026-12-28, by the plan's story. It's the plan's own Done when, below.

## Done when

All four boxes are ticked in the plan on `main`. What showed each is from its record and cl-vk7's sign-off (829):

- **A trouble report says which file it was, whether each store has the row, and how long the command was allowed.** Two readers who hadn't built it told all three from every report of the trial.
- **One author's spoilt file doesn't shut down another's healthy store,** and nobody is told to move the folder of secrets.
- **A new author's folder that can't be made is told with its store's name.**
- **The eight tests are in,** and the seven faults they were written for were planted again. Two got past, and both were settled: one has its test, and the code of the other did nothing any more and was taken out.

## The branch and its commits

`slice-033d2-leftovers`: handed over at `020845ac598bd0fb965d5b7c08c417bbf7ee907b`; sent back there, and at `6fa3da4ad0a9e75b2fb9b2a4d4c02cbf252d54c8`; signed at `e0629f7ee02f0adfa8ad9ef74647c73033807fad`.

## The checks

- **The builder's:** `pnpm check` passed at the head that was signed, run `nEWz2uxlWWKVwBs61faROg`, 31 minutes.
- **Planted by its reviewer:** 33 and then 19; 17 got past. Each has its test, and was planted again and caught.
- **The candidate's:** `pnpm check:all --cached` passed in one run, 39 m 12 s; 2,414 scenarios passed.
- **Libraries:** none added.

## The merge and the land

[Its landing page](landing.md). Landed 02:15:08 UTC, 2026-12-29. Nothing stopped it. Slice-049a's was joined to it with no clash, and no row went up on any list.

## The slice's facts

Added `nINChZR2`, started `jvDXOl5o`, building `EWJzfXAc`, landed `kn3YSrCE`: [its page](slice.md).

## The docs

The landing page says that cl-albo1 had words to write for this slice as it landed. I haven't checked them one by one.

## What went differently

In the plan's own section, at length. What matters most: **two ways of losing or misreporting rows were found on `main` and mended here,** a `-wal` left beside a spoilt file that turned its replacement back into the old one, and rows said not written when two stores had them.

## Leftovers

None.

## What's left

Nothing of this slice.
