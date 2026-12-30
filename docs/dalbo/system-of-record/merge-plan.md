# The open candidate, from its start to its landing

By cl-ops1. What goes in, as it happens, is in [candidates.md](candidates.md). The one before is [merge-plan.2026-12-29-7.md](merge-plan.2026-12-29-7.md), with what came of what I expected.

**It's `candidate/main/2026-12-30-1-attempt-1`,** opened 2026-12-30T18:34:36Z from `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5` (devalbo, 2026-12-30T18:34:31.302Z: "yes").

## Its theme: ready to take dalbo apart

What slice-049b waits for: the parts' use of each other counted, so that it can be seen to fall; a command that moves files and changes names; and the code cleaned before it's moved. The theme keeps nothing out that's ready.

## What goes in, in this order

| Slice                                                      | Stood at, 17:36Z                                                                                               | Builder | Tests      | Reviewer                                 | With `main`, which was candidate 7                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------- | ---------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `slice-062h.words`, two lines `facts migrate` says wrongly | first of all (devalbo, 2026-12-30T17:40:04.103Z: "yes", to cl-albo1's ask 330); to be written on `main`'s head | cl-rv1  | cl-rv1     | cl-vk7                                   | from its head                                                       |
| slice-057f, the stores' packages cleaned by hand           | `d198bc3d`, every step built; one test, its runs and its record are left (cl-rp1/1066)                         | cl-rp1  | none apart | cl-vk7, in cl-rv1's place (cl-ops1/1624) | no clash                                                            |
| slice-064b, files moved and names changed by a command     | `1c3743a7`, both finds mended (cl-rp1/1065); cl-rv1's tests to be joined and run                               | cl-rp1  | cl-rv1     | cl-vk7                                   | no clash; its tests clash with it in `moving.contract.ts`           |
| slice-049c, what dalbo's parts use of each other counted   | `0c3f5bdc`, built; `slice-049c.held` is signed (cl-rp1/1056); cl-rv1's tests to be written                     | cl-vk7  | cl-rv1     | cl-rp1                                   | 12 files, from slice-062h                                           |
| slice-057i, the rest of dalbo cleaned by a command         | `703408e3`, built, and run again once the three are in; new files' paths go in slice-049c's `HOLDS`            | cl-rp1  | none apart | cl-vk7                                   | 38 files: the candidate's side is taken, and the codemods run again |

- **All four come first,** by devalbo's words (2026-12-30T16:37:00.924Z and 16:38:51.245Z). Whichever is signed off first joins first; slice-057i alone waits for the others.
- **slice-040c, the 28 scenarios that waited for git,** can start now that slice-040b's tags are in. cl-vk7 builds it, after its two reviews, at devalbo's go; it joins if it's ready, and nothing waits for it.
- **slice-049b starts once these four are in the candidate,** from its branch, and not only when they've landed (devalbo, 2026-12-30T18:36:31.647Z: "use them as starting point for candidate", asked whether slice-049b can start as soon as the four are in the candidate). It joins this candidate if it's signed off before the close; whether the landing waits for it is asked of devalbo once the four are in.
- **What it's likeliest to wait for:** slice-049c's tests, which aren't begun, and then slice-057i, which can't start before them.

## What each brings to `AGENTS.md`

slices 049c and 064b, a line each, in their plans' words, on joining.

## What I expect

Rough, from what came before, and never limits. A row isn't changed after; a new expectation is a new row, with why.

| What                                       | I expect                | How sure, and why                                                          | What came of it |
| ------------------------------------------ | ----------------------- | -------------------------------------------------------------------------- | --------------- |
| slices 057f and 064b, signed off           | one round of fixes each | fair: nearly every slice of the last candidate had one                     |                 |
| slice-049c's tests                         | not known               | they aren't begun, and cl-rv1 has two smaller things before them           |                 |
| slice-057i, from the third join to its own | not known               | its codemods run again over 38 clashing files, and new ones; then a review |                 |
| the last one in, to landed                 | 40 to 60 min            | good: the last two took 48 and 52                                          |                 |

## Its landing page

[slices/slice-057f/landing.md](slices/slice-057f/landing.md).

## Looking back, once it has landed

As for the last: each of us says in retro notes how the order suited, what we waited for, and what was merged twice.
