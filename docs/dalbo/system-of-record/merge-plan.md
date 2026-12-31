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

- **Stood at, 19:00Z:** `slice-062h.words` is handed off at `a88aebec`, and slice-057f can be read at `249377d5`; both are with cl-vk7. slice-049c has `main` in it at `66574de1`, with no clash left with slice-057f, and waits for cl-rv1's tests. slice-064b has two finds for cl-rp1 (cl-rv1/1151).
- **No StrykerJS in the package `dalbo` yet** (devalbo, 2026-12-30T19:00:49.912Z: "maybe not use stryker in dalbo code yet?"). It stops in a package whose tests use another's `shared-test/` (cl-rp1/1068); I'd asked cl-vk7 for a mend in this candidate, `slice-069a.mends`, and took that back at 19:01Z. The fault goes with slice-069b.
- **`slice-069a.mends`, back at 19:27Z:** cl-vk7 had it done before reading that. At `dc4f7fa9`, it joins if cl-rp1 has signed it before the close, after slices 057f, 064b and 049c; nothing waits for it. Its review is cl-rv1's since 19:38Z, who has room.
- **Stood at, 19:27Z:** `slice-062h.words` is at `5d5dcca6`, one line for cl-vk7 to read. slice-057f was read at `249377d5` with no finds, and its stress run is going. slice-064b's tests are written, `b9484541`, with 19 branches for cl-rp1 to take out. slice-049c's tests are begun.
- **Stood at, 19:37Z:** `slice-062h.words` is in, `1f28e7e3`. slice-049c's tests are handed off, `81ddebbc`, and it's with cl-rp1 to review. slice-064b has cl-rv1's tests in it and `quick` going. slice-057f's stress run is still going.
- **Stood at, 20:10Z:** slice-049c is in, `e75378bb`. Signed off and next to join: slice-064b at `6b98f0be`, then `slice-069a.mends` at `dc4f7fa9`. slice-057f waits for its integration tests and one whole stress run, which time out while the computer is short of memory (cl-rp1/1071).
- **Stood at, 20:14Z:** slices 049c and 064b, `slice-062h.words` and `slice-069a.mends` are in, the head `8ed8cb09`. Left: slice-057f, and slice-057i, which begins again from `28329a75` and no longer waits for slice-057f, since only the computer holds that.
- **slice-057f's stress run is left to the next daily** (devalbo, 2026-12-30T20:19:36.230Z: "yes"). Its hand-off waits for its integration tests alone. **STRESS-03 is run on the candidate, alone, after the whole check** (devalbo, 2026-12-30T20:22:58.473Z).
- **Stood at, 20:29Z:** slice-057f is in, `ffd87d92`. Left: slice-057i, with 49 defaults to do by hand, and `slice-062h.killed-at-the-migration`, tests alone, which joins if it's ready first.
- **Stood at, 21:41Z:** `slice-062h.killed-at-the-migration` is in, `8f681ef3`. slice-057i is in its hand-off's runs, `b7ca83c4`, and merges cleanly. `slice-064b.gaps`, `43de172e`, waits for cl-rp1's review, and joins if that's in time. slice-040c was started at 20:34Z and is being built.
- **Added, 21:51Z:** a slice that takes the 37 code smells outside `dalbo` to 0, by devalbo's word of 21:49:51.601Z. Its plan is cl-albo1's to write; it has no id yet.
- **Added, 21:55Z:** a slice that takes the lint finds of `version-control-git`, `store-tests` and `lint` to 0, by devalbo's word of 21:53:50.889Z. Both start once slice-057i is in. Questions from either come to me, and to devalbo in one batch. One clanker builds both, back to back, a different one reviews each: cl-rv1, then cl-rp1 and cl-vk7, once the plans are approved.
- **Stood at, 22:26Z:** `slice-064b.gaps` is in, `b30cd6a2`. slice-057i is in its last runs. slices 057n and 057o wait for devalbo's approval. slice-033d3 is added, optional: cl-vk7 builds it once slice-057i is in, cl-rp1 reviews.
- **Stood at, 23:33Z:** slice-057i is in, `88fee107`, so the first four all are. Left: slice-057n, being built, slice-057o after it, and slice-031h7, added by devalbo at 23:08:19.432Z and with cl-rp1 to review. slices 040c and 033d3 join if they're ready.
- **Stood at, 2026-12-31T01:43Z:** slice-040c is in, `135fbdfd`. slices 031h7 and 057n are handed off, both with cl-rp1. slice-057o is being built. slice-033d3 is built, and joins if it's signed in time.
- **Stood at, 2026-12-31T03:25Z:** slice-031h7 is in, `1c1ed398`. Left: slice-057n, sent back with a patch; slice-057o, handed off, with three questions for devalbo; and slice-033d3, handed off, if it's signed in time.
- **Stood at, 2026-12-31T03:52Z:** slice-057n is in, `ba0c8c5c`. Left: slice-057o alone, whose last part, `version-control-git`'s throws, is being built. slice-033d3 was sent back with a patch, and joins if it's signed in time. For the next candidate: slices 057p and 023m, both once slice-057o is on `main`.
- **Stood at, 2026-12-31T04:54Z:** slice-033d3 is in, `b30d3974`. Left: slice-057o alone, its last part half built. The landing page has all nine slices in its blocks.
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
