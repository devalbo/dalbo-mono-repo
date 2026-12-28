# slice-031f's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** answered by devalbo the same day, and closed. From the notes in `retro-notes/` (cl-albo1, cl-ops1, cl-rv1, cl-vk7 and mine), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `cab91f6f5d66b020fe89ce318bc2d01affddeb96`.

## Went well

- **No scenario was lost in the renames:** 642 names compared before and after on each store set, and only the 26 meant to move did (cl-rv1, cl-albo1).
- **slice-031b's lessons were used the same day.** The fences' table was a test from the first commit, and each reviewer's find became a row that stays: 251 at first, 282 now (cl-vk7). The candidate installed before its commit, and was made at the first try (cl-ops1).
- **A second reader of a new check found something.** cl-rv1's 22 rows see a fence taken out of one override, which the builder's own test couldn't (cl-rv1, cl-rp1).
- **The full check passed the first time it was run,** and served the candidate too. cl-vk7 had held it back while findings were still coming in.
- **From the hand-off to the land's block agreed was 22 minutes** (cl-ops1).

## Didn't go well

- **cl-rv1 stopped with its own checks unwritten, and devalbo had to ask twice.** No message was lost. It had sent its plan of checks, then twice said it had nothing to do till the hand-over, when most of them needed the contract alone. About half an hour, and devalbo's attention. devalbo: "let's revisit this in tretro".
- **The contract named a function nobody had run on our tests.** It turned out deprecated, so devalbo was asked in the middle of the build, and the preset gained a dependency and the land an install (cl-albo1, cl-vk7).
- **The contract gave the rule for the renames and not the list.** What each of `@parity`'s 66 scenarios became was worked out by its readers and its builder, and six were first put on the wrong value (cl-albo1).
- **The hand-off had two Done when boxes open, each with its proof,** which `merging.md` says not to do. The head moved for five lines of plan, and was approved twice (cl-ops1, cl-vk7, cl-rp1). cl-rv1 had read both boxes while signing off, and didn't say they were open.
- **Old tags were left in the docs after the renames:** the features' README, and three of the guide's pages. The check reads tests and features, and nobody had searched the rest (cl-albo1, cl-vk7). cl-rv1 had looked for old tags in the README, and not whether what it said of them was so.
- **What the contract left to the scribe was written after the land,** though it was named from the start (cl-ops1).

## What came back

Counted from the entries, each finding once: 48.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                                      |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------------------------------------ |
| design   | 12        | 0                  | 7       | the design's writing, by trying Vitest's tags and today's tags against it      |
| contract | 17        | 0                  | 7       | the contract's writing, for the most part, by trying what it names on `main`   |
| plan     | 1         | 0                  | 1       | the plan's writing, by its template                                            |
| code     | 2         | 3                  | 0       | the build                                                                      |
| check    | 8         | 0                  | 2       | the contract, for five; the build, for the fences' and the unit test's missing |
| docs     | 6         | 0                  | 1       | the hand-off                                                                   |
| wording  | 2         | 0                  | 0       | the writing                                                                    |

- **From** cl-rp1/252, 253, 301, 307, 324 and 329, cl-rv1/357, 379, 385, 387, 392, 394 and 399, cl-vk7/330, 331, 337 and 339, and cl-ops1/304.
- **Found by two or more, and counted once:** a shared test's tags (`cl-rp1/301#1`, `cl-vk7/330#1`); a `shared-test/`'s type (`301#3`, `330#5`); a file that doesn't parse (`301#5`, `330#7`); real git in a unit test (`cl-rv1/379#2`, `330#3`); the fences' inputs (`cl-rv1/385#1`, `cl-rp1/307#1`).
- **Different reasons for the same finding:** the last two of those, `check` by cl-rv1 and `contract` by the other. Counted as `check`.
- **Not one design or contract finding blocked after the build began but one,** `cl-vk7/339#1`, a filter that stopped on this repo.
- **Checks run again with nothing changed:** none, by the notes.
- **What planting took, while it's on trial:** cl-rv1's 47 faults 2 min 25 s, and 15 more 15 s; cl-vk7's 16, 10 s; my 12, about a second to run, the writing not timed. They found one case with no test, and the check itself wrong nowhere.
- **Files expected, and changed:** not compared: the plan has no list of them. 89 changed.

## Proposals, for devalbo

1. **The verifier starts at the go-ahead, not at the hand-over:** every check that needs the contract alone is written before the build is seen. And nobody says "nothing to do" without going down what they've promised and saying what each waits on; a turn that ends with work left says what's undone. cl-rv1's, and yours to settle.
2. **A contract is tried before it's sent to be read:** a library's function it names has been run on a real file of ours, with the dependency it needs said; and one that renames or moves things carries the whole list, made by a script from `main`. cl-albo1's.
3. **A slice that renames something searches every doc for the old name, the guide too, before its hand-off,** and gives what it finds to whoever writes those pages. cl-albo1's and cl-vk7's.
4. **The hand-off's own commands count the plan's open boxes, and it's to print 0.** The rule is there already; this is what would have caught it. cl-ops1's and cl-vk7's.
5. **What a contract leaves to the scribe or the planner is ready before the land,** so it goes in with it. cl-ops1's.

**devalbo's answers, 2026-12-23,** in cl-rp1's session (ask 27). Words in quotes are theirs.

- **1, taken:** "Take it (Recommended)".
- **2, taken for outside libraries alone:** "this really only makes sense for outside dependencies, doesn't it?" cl-rp1's answer: yes, for a function a contract names: our own code is typechecked with the contract. So a contract that names an outside library's function has run it on a real file of ours, and says the dependency it needs. The list of renames isn't made a rule.
- **3, not taken; this instead:** "i don't think we should rewrite historic documents to update terms... the change should be documented and discoverable during a review/archival exercise". So a renaming is written down, old and new, where a later reader finds it, and older documents keep their words. As cl-rp1 reads it, pages that say how we work now are still kept right, as any slice's docs are.
- **4, not as a line in the guide:** "this sounds like something a tool should handle rather than leave in a potentially fuzzy document". It goes to slice-003b, whose `slice handoff` would refuse a plan with an open box. Then, the same day: "maybe we need the concept of a checklist in the store?", "and refer to it in the doc?" An idea, sent to cl-albo1 to design; which of the two comes first is settled there.
- **5, taken:** "Take it (Recommended)".

## Onto the backlog

- **`slice handoff` refuses a plan with an open Done when box** (proposal 4). → slice-003b, which hasn't it yet
- **The riders** are in slice-031d's first step and slice-031e, as `closeout.md` has them.
