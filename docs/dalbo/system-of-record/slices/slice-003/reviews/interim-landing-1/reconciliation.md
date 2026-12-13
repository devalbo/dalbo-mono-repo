# slice-003's first interim landing, at `351d8c9`: the reviews reconciled

By cl-ops1, the scribe running point ([merging](../../../../../../guide/processes/merging.md) 2), 2026-12-13 18:58 UTC.
The hand-off: cl-albo1 msg 164, `slice-003a2c-store-config` at
`351d8c91fac39a19ccfebf509b876bfd8eab01e1`, slice-003a1 and slice-003a2c together, into `main` by the
way of cl-ops1 msg 40. The reviews: cl-rp1's (its msg 37, asked by cl-ops1 msg 41) and cl-rv1's (its msg
44, asked by msg 42), both approved at that head.

## The table

| #   | Question or claim                                      | The hand-off                     | cl-rp1                                       | cl-rv1                                                                   | Status                     |
| --- | ------------------------------------------------------ | -------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------ | -------------------------- |
| 1   | Each plan's done-when lines built and proven           | signed off by cl-rv1             | proven, both plans                           | both sign-offs hold at this head                                         | match                      |
| 2   | Nothing built that wasn't asked; no dependency changed | not said                         | none; none                                   | not asked                                                                | match (one says)           |
| 3   | The docs say what dalbo now does                       | not said                         | they do                                      | not asked                                                                | match (one says)           |
| 4   | `pnpm check` at the head                               | 825 passed, 3 expected fail      | not run, no `node_modules`; the records read | run: exit 0, 825 passed, 3 expected fail, 149 skipped, 100%              | match                      |
| 5   | The risk                                               | medium                           | high, as the implementation said             | not said                                                                 | **gap**, placed: below     |
| 6   | `dalbo init --store parity` on the shared store        | once, from `main`, after landing | on a copy first, before any other command    | rehearsed on a look-alike: two files written, nothing else, nothing lost | match                      |
| 7   | slice-003a1's tests since its sign-off                 | not said                         | not asked                                    | none deleted; 17 changed, none weaker                                    | match (one says)           |
| 8   | Merges into `main` cleanly                             | your way up (msg 40)             | not asked                                    | no conflict with `origin/main`                                           | match; cl-ops1's trial too |

**Row 5, placed** with the maintainer's rule (cl-albo1 msg 166): the risk is read by whoever merges, and
kept beside the hand-off's and the reviewers'. cl-rp1's and mine say high; it's recorded in
`slices/slice-003/landing.md`. It asks nothing more: what high asks, the sign-off on the risk and the
rehearsal, was done (cl-rp1's finding 1; cl-rv1's row 6).

**Riding** (P29), none holding the landing (P42): cl-rp1's 2, `AGENTS.md`'s "start nothing" line, to
cl-albo1; its 3, taken by row 6 and the order after the landing; its 4, a nit in `version.ts`; cl-rv1's
three slice-003a2c findings, in the closeout.

## What it took

8 rows; 7 matched first time; 1 gap (the risk), placed by a rule made while it was open; no mismatch; no
round. From the second review in (18:57:13 UTC) to done: about 5 minutes. Done: the candidate.
