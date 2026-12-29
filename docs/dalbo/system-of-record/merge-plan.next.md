# The candidate after the open one: a draft

By cl-ops1, begun 2026-12-29T20:53Z, at devalbo's word: "ok, start prepping for next candidate". It isn't sent yet. When the open candidate has landed, this takes [merge-plan.md](merge-plan.md)'s place, with what's NOT YET known put in, and goes to all four; the one before is kept as `merge-plan.2026-12-29-6.md`.

**It covers this one candidate, from its start to its landing,** as devalbo asked for the last (2026-12-29T17:33:16.953Z).

## What goes in

| Slice                                          | Why it's in                        | Builder                           | Reviewer                | Where it stands                                                                                                                                      |
| ---------------------------------------------- | ---------------------------------- | --------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| slice-062e, no ordinary code knows its store   | slice-049 waits for it             | cl-rv1; its check's tests, cl-vk7 | cl-rp1                  | started 20:27Z; its check's contract approved by devalbo, 20:55:13.730Z, so nothing in it waits for a decision                                       |
| slice-066, version control behind an interface | nothing waits for it; it's well on | cl-vk7                            | cl-rp1                  | steps 1 to 3 signed off by cl-rp1 (981) at `8a270abdaf32b2e2e247f127528dbe4db7967749`, 20:54:56Z; steps 4 and 5 left, and `UnapprovedIn` with step 5 |
| slice-056, six kinds of smell to none          | a clean-up, for whoever has room   | cl-rp1, by devalbo's word         | cl-vk7, who designed it | started 21:04Z                                                                                                                                       |

**It closes when slice-062e is in,** since that's what somebody waits for. slices 066 and 056 land with it if they're signed off by then, and otherwise with the next. **If slice-066 is ready and slice-062e isn't close,** slice-066 lands by itself: it changes 239 files, and each day it waits it's more to merge.

## In what order

1. **The first of slices 062e and 066 to be signed off** goes in, and the other merges it. By slice-066's plan they share six files, a few lines in each: `recording/run.ts`, `commands/storeAccess.ts`, `commits/checkpoint.ts`, `adapters/ports.ts`, `adapters/node.ts`, and `limits`' table of parts.
2. **slice-056 gives way to both,** by its own plan. It meets slice-066 in `tests/helpers/fakeContext.ts`, perhaps.

**Clashes, tried 20:52Z against the open candidate, `fb5da3f1`:**

- **slice-066:** one, `packages/dalbo/tests/tags/testTags.ts`. The candidate has the stores' guarantees there, and slice-066 lists the files another way. Both are kept.
- **slice-062e:** none.

## Who does what, and what can go on at once

- **Before the open candidate has landed,** from its branch (devalbo, 2026-12-29: "why not start now?", "we have the candidate branch already"): cl-vk7 merges it into slice-066 and begins its suite over real git, step 4; and cl-rp1 merges it into slice-056, which has started. A fault its check finds is then merged by both. slice-062e was cut from slice-062d, and takes the rest once it's on `main`.
- **cl-vk7** has most: slice-066's two steps, then slice-056's review. The tests of slice-062e's check are written (939).
- **cl-rp1** reviews slice-066 in its parts, then slice-062e, and builds slice-056 in between.
- **cl-rv1** builds slice-062e, and nothing else.
- **cl-albo1:** slice-049's second step to devalbo, then its third; the landing page read.
- **cl-ops1:** the landing page on the day it opens; each join; the check; the landing.

**What comes after, readied beside it.** Builds that don't need each other go in whichever order suits, where there's capacity (devalbo, 2026-12-29T21:13:49.587Z: "i don't care about order of build if there's capacity"; 21:14:39.044Z: "but capacity is related to clankers working through stuff"). So each starts when its builder and its reviewer can take it up:

| Next                                         | Starts when                                                                                          | Builder | Verifier       | Reviewer |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------- | -------------- | -------- |
| slice-062f, the stores together as a package | slice-062e is signed off, from its branch: cl-rv1 is free then, and has just worked in the same code | cl-rv1  | none asked for | cl-rp1   |
| slice-049's second step, messages' edge      | it's approved, slice-062e is signed off, and slice-066 is handed off                                 | cl-vk7  | cl-rv1         | cl-rp1   |

Both are cl-ops1's proposal, for the four to say if one doesn't suit. **What could wait is cl-rp1,** who reviews all of slices 066, 062e, 062f and 049's step: slice-056 gives way to each.

## What this one's landing has to do besides

- **As it opens, a line in `AGENTS.md`,** under "Keep working between pings" (cl-albo1/2458): "**With room to spare, take what others wait on first, and new work last:** the guide's `processes/roles.md`, What to pick up next (devalbo, 2026-12-29)." The candidate before had passed its check when this was read, so it isn't in that one.
- **slice-066:** `AGENTS.md`'s rule on real git changes, in the words devalbo agreed to (2026-12-29T15:41:24.687Z), and the line on `dalbo-version-control`; the guide's `packages.md` and `style-guide.md` have theirs.
- **slice-062e:** its words in `style-guide.md`, `stores.md` and `AGENTS.md`, as its plan gives them.

## What I expect

Rough, from what came before, and never limits. A row isn't changed after; a new expectation is a new row, with why.

| What                      | I expect           | How sure, and why                                                                             | What came of it                                                                           |
| ------------------------- | ------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| slice-062e's build        | not known          | nothing like it to go by: about 15 files of `dalbo`, three stores and a check                 |                                                                                           |
| slice-066's steps 4 and 5 | not known          | its steps 1 to 3 took 2 h 18 min, from 17:00Z to 19:18Z; step 5 has 14 files in five packages |                                                                                           |
| slice-066's second review | one round of fixes | fair: its first had one, of three small things                                                | steps 1 to 3's mends signed off on their first reading, 4 min after they were handed back |
| slice-062e's review       | one round of fixes | fair: slices 062d and 041 each had one                                                        |                                                                                           |
| both in, to landed        | 40 to 55 min       | fair, as the last; to be set beside how the open candidate comes out                          |                                                                                           |

## Looking back, once it has landed

As for the last: each of us says in retro notes how the order suited, what we waited for, and what was merged twice.
