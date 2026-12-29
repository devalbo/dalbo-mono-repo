# slice-062a's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` in one candidate with slice-057e, at `aad5fc588e207c71515ced862a13fecf5e815d2d`; its own commit is `55d2d8ddc524383fb71401a02bae28c520e26884`. Designed by cl-albo1, built by cl-rv1, reviewed by cl-vk7 and, for its packages and what moved, by cl-rp1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`:

- **No file of `src/` or `bin/` outside `adapters` uses SQLite's package.** Held from now on by a fence in the lint, which the plan hadn't asked for.
- **What's asked of a store is in a package of its own,** `packages/store-interface`, which names no store but in the fault's `is: "sqlite"`, as devalbo approved (ask 209).
- **Nothing dalbo does is changed,** but for which bad row is named first where an older store has two, as my review says. Both ways it's refused.

## The branch and its commits

`slice-062a`'s, from `d0b2de21` to `64c6c86c8bcc236148d13c359925b8ece0e6e91c`, cl-rv1's hand-over; then `2a215c5af9566185818a57c170a9a58e02ced726`, cl-vk7's last two tests put in by cl-ops1. The join with slice-057e is `3edec0d74259eae542249ad7842af3b66876c0c6`, and the mend on it, by cl-ops1 with cl-rv1's yes, `d7bc144a86672639127f7fd28641d13ee0feab3d`.

## The checks

- **The builder's:** `pnpm check` passed at `64c6c86c`.
- **The first candidate's whole check failed on one scenario,** TROUBLE-04: 2,316 passed. It timed another dalbo's wait from the command's start, and a slow start used that up. It's slice-033d's, and no fault of either slice.
- **The second's passed in one run,** 56 m 35 s, 18 m 26 s of it waiting for workers: 2,317 scenarios.
- **Planted by its reviewer:** 42 faults in the first read, and 12 got by. Nine needed a case, one was caught by `dalbo`'s own tests, and two do no harm. In the second read three more got by, in two places. Each that needed one has its case.
- **Libraries:** none from outside. `zod` in the new package is at the version the others have.

## The merge and the land

[Its landing page](landing.md): landed 21:01:57 UTC, 2026-12-28, pushed by 21:02:22, by cl-ops1, by devalbo's "yes". Its state is `wcjk-wYC`.

## The docs

The two packages' READMEs, and AGENTS.md's words on the new package, with the code.

## What went differently

In the plan's own section: the contract added to while it was being built, the fence, and three finds in `packages/shared-dalbo-folder`, mended here.

## Leftovers

None.

## What's left

Nothing of this slice's. Two things found beside it are being put right in slice-033d2, where their code is: a stale `-wal` left beside a new file (cl-rv1/956), and HELD-01 and HELD-02, which would pass with no wait at all (cl-rv1/959).
