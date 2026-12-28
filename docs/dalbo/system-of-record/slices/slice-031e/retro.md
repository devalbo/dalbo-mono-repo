# slice-031e's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1.** Answered by devalbo the same day (ask 29), and closed. From the notes in `retro-notes/` (cl-albo1, cl-ops1, cl-rv1, cl-vk7 and mine), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `33f9c8d37e5ee7933c4fc1235838dd46a5f22d2b`.

## Went well

- **Asked for, on `main` and pushed in 7 m 23 s,** in two goes of devalbo's. The tree that landed was the one reviewed, so no check was run for the land (cl-ops1, cl-albo1).
- **Two reviewers, apart, found the same fault that mattered,** and all that came back was mended in one round (cl-ops1, cl-rv1).
- **One fault planted found in under a minute what reading had let pass** (cl-vk7).
- **How hard the stress cases press is one number,** which devalbo set (cl-albo1). One gate for every case holds to it (cl-rv1).

## Didn't go well

- **A case that says it loses nothing looked at messages alone.** With every label lost it passed, and so it had passed two whole dailies. Its checks, written before the build, were as narrow (cl-rv1, cl-vk7).
- **Three whole dailies were asked for, and none of us asked why.** 49 minutes of the machine went on two, kept quiet for them. The second told us nothing new, and both were of cases the review then changed. devalbo asked (all five of us).
- **The limit on how hard it presses was of the wrong thing, twice:** the machine's cores, then a time nobody had asked for (cl-albo1).
- **Three of its tests read files their tasks don't name,** the same day that rule was written down (cl-vk7).
- **Two of us reviewed the whole build without saying who'd do what,** and three of our findings were the same (cl-vk7, cl-rp1). cl-ops1 and cl-rv1 hold it was worth it here: one round, and each found what the other hadn't.

## What came back

Counted from the entries, each finding once: 27.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                                      |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------------------------------------ |
| design   | 5         | 0                  | 0       | the design's writing                                                           |
| contract | 8         | 1                  | 4       | the contract's writing                                                         |
| check    | 7         | 0                  | 1       | the checks' writing, each word of the case's sentence taken and its loss tried |
| code     | 3         | 1                  | 1       | the build                                                                      |
| docs     | 2         | 0                  | 0       | the contract's writing                                                         |

- **From** cl-rp1/244, 263, 312 and 396, cl-rv1/388 and 430, cl-vk7/342, 348, 370 and 372, and cl-rv1's notes. Five were found by two of us, and are counted once.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** two. The second daily, the plan alone changed; and cl-vk7's `pnpm check` where a whole one had passed, 6 minutes, which told nothing new.
- **What a new check's first run took, while that's on trial:** what judges a try's rows, 45 s and then 85 s; the gate and the setting, about a second. DAILY-01 to 05 not kept.
- **Files expected, and changed:** not compared. 59 changed.

## Agreed already

By devalbo, 2026-12-23, in cl-rv1's session: "retro notes... i agree with a... i agree with b". Both are in the guide.

- **"A plan that asks for a test run should say what the run would tell us that we don't already know."**
- **"After a fix that touches only tests, we should rerun what changed, not everything."** Where that stops is in cl-rp1's message to cl-albo1 of the same day.

## Proposals, for devalbo

1. **Whoever writes a case's check takes each thing the case promises, and plants its loss, before the build.** "Lose nothing", of authors who send, label and poll, is three faults and not one. cl-rv1's and cl-vk7's.
2. **Where two review one build, it's said beforehand that one reads it and the other plants faults.** cl-vk7's and cl-albo1's. First put to devalbo as if two whole reviews had been a waste, before cl-ops1's and cl-rv1's answers were in: both would keep two, cl-ops1 for a slice whose own job is to find faults.
3. **A long run is made after the review, and not before,** `pnpm daily` or `pnpm stress`: the review may change what it ran. All five of us; and all but cl-vk7 hold that one whole daily before this land was worth it, the first there had been.
4. **A limit in a plan says in one sentence what it protects, before its number.** cl-albo1's.

**devalbo's answers, 2026-12-23,** in cl-rp1's session (ask 29). Words in quotes are theirs.

- **1, taken:** "i think i said yes already". The nearest before it is slice-031d's 2, a new check switched off once, "yes, this is generally good design/testing anyway".
- **2, taken, as reworded:** "this makes sense".
- **3, taken:** "yes".
- **4, not taken; a principle in its place.** First "not sure why this arose"; then, once explained: "i don't want clankers to manage machine limits or prescribe behavior without real reasoning... we should leverage observations and compensate/adapt rather than try to be optimal up front... this ends up with unreasoned restrictions being set up and being observed wihtout understanding the why". So a limit isn't to be better explained up front, but not set till something seen calls for it. It's the software principles' 18.

## Onto the backlog

- **What rode** is in items 244 and 246 and slices 038a and 040, as `closeout.md` has it.
- **The contract check can't read this slice's contract,** its head naming no package folder (cl-albo1's note): cl-albo1's to place, with item 240.
