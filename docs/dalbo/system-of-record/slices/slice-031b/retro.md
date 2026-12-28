# slice-031b's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-ops1, cl-rv1, cl-vk7 and mine), `closeout.md`, `landing.md`, the plan's own record and the messages' entries. No halves, so no reconciliation. Landed on `main` at `787e31c3201d115bdcd50d4af893e57aff692c99`. Closed 2026-12-23.

## Went well

- **Nothing was found wrong in the code that moved,** 683 files changed, and the landing's full check passed the first time. The moves were commits of their own, so what changed could be read (cl-albo1, cl-rv1, cl-vk7, cl-rp1).
- **`main`'s dalbo and this one were given the same 145 commands,** and moon was asked what reruns what with every tool replaced by `true`. Each answered in about a minute what the suites can't (cl-vk7).
- **Faults were planted in all the new code, as slice-031a's retro asked.** cl-rv1's 19 found one that nothing caught, and the test it led to is the only one that sees it (cl-rv1).
- **The install was tried in the candidate's worktree first,** so what stopped the candidate's merge never reached `main` (cl-ops1).

## Didn't go well

- **New checks went in as if they were moved code** (cl-albo1). The slice had no halves, since it "promises no new behavior". The lint's fences and the packages' rule were new, and nobody but their builder checked them till the review.
- **The fences were tried by hand three times over, 253 imports, and none was kept as a test.** Each list found holes the one before had missed: `node:fs/promises`, then `fs` by its bare name and a package's own `shared-test/` by path (all but cl-ops1). Two of the three reached `main`; they were there before too.
- **The guide already had the rule, and none of us used it:** "A doubt about coverage becomes a test case, never a run by hand" (building.md, devalbo, 2026-12-15). It's written for whoever joins two halves, and this slice had none. The contract said "planted", and cl-rp1, cl-rv1 and cl-vk7 each read that and passed it.
- **The imports to turn round were counted three times:** 23, 24, then 44 on the code the slice started from. Step 2 was twice what was planned (cl-albo1).
- **The candidate's block stopped at the merge's commit:** the `commit-msg` hook needed a package the merge brings, and the install came after. The plan never said the land needs an install, and the trial of it didn't say it had left out the commit (cl-ops1, cl-vk7).
- **Two comparisons of dalbos were hollow at first, "all the same" since nothing had run** (cl-vk7, cl-rp1). Both now stop when the set-up fails.

## What came back

Counted from the entries, each finding once, slice-031b's alone.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                                           |
| -------- | --------- | ------------------ | ------- | ----------------------------------------------------------------------------------- |
| contract | 22        | 0                  | 8       | the contract's writing, for the most part, by running its rules on the code at hand |
| plan     | 5         | 0                  | 2       | the plan's writing: the order of its steps                                          |
| check    | 7         | 2                  | 1       | the contract, had it asked for the fences' table as a test: four of the seven       |
| docs     | 2         | 0                  | 0       | the hand-off                                                                        |
| wording  | 2         | 0                  | 0       | the hand-off                                                                        |

- **From** cl-rp1/241, 243, 247, 263 and 303, cl-rv1/346 and 380, cl-vk7/308, 317, 328 and 336. `cl-rv1/346#1` is `cl-vk7/308#1`, counted once.
- **Where sender and receiver gave different reasons:** none.
- **Two of mine were entered as "found myself" on another's work,** in msg 247; counted here as sent back.
- **Not in the table:** the three more cl-vk7's note has that no message does, `SliceState` meaning two things the chief of them; and `cl-vk7/329#8`, a fault of `main`'s mended here.
- **Checks run again with nothing changed:** none, by the notes.
- **What planting took, while it's on trial:** cl-rv1's 19 faults under 3 and a half minutes, and the one nothing caught 3 min 24 s more; slice-031a's ten, by cl-vk7, 1 min 23 s; three in the pairing, 1 min 44 s; my two, some seconds. **The right code first cost next to nothing,** those runs being ones made anyway.
- **Files expected, and changed:** not compared: the plan has no list of them. 683 changed.

## Proposals, for devalbo

1. **A check or a rule that's new has its tests written by someone other than its builder, from the contract and before it's built, even in a slice with no halves.** Moved code still needs none. All five of us came to this, cl-albo1 as the one who chose no halves. It costs a second clanker for that part.
2. **"A doubt about coverage becomes a test case, never a run by hand" holds for contracts and for every review, not only where halves are joined.** A contract's case that's by hand says why it can't be a test. A reviewer who tries something by hand asks for the test, and at the review for `main` one that's missing is sent back.
3. **A slice that adds a package says in its plan what each checkout has to run after the merge,** and its candidate is made with the install before the merge's commit. cl-ops1's and cl-vk7's.
4. **A count that a plan leans on is taken again on the day its slice starts.** cl-albo1's.

**devalbo's answers, 2026-12-23,** in cl-rp1's session (ask 26). Words in quotes are theirs.

- **1, taken:** "ok... is this reviewer/planner?" cl-rp1's answer: the verifier, here cl-rv1, who in a slice with no halves is the build's reviewer. The planner's contract lists what's refused and what's let by; the verifier writes that as tests before the build; the plan's reviewer checks that the contract asks for it.
- **2, taken:** "ok".
- **3, taken, and added to:** "yes, and dependencies added should be approved by someone other than builder as well". As cl-rp1 reads it: beside devalbo's own word on a library from outside, which the rules have already, a reviewer who isn't the builder approves each dependency a slice adds, one between our own packages too.
- **4, taken:** "yes".

## Onto the backlog

**Nothing new.** The four riders on the fences are slice-031f's first commit; `pnpm install` at the land is proposal 3; `slices` saying the wrong landing is item 224.
