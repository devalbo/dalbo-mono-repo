# slice-031a's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-ops1, cl-rv1, cl-vk7 and mine, each saying Done), `closeout.md`, `landing.md`, the plan's own record and the messages' entries. No halves, so no reconciliation. Landed on `main` at `956e2367aa04922f885dc77c63d8044d92592cea`. Closed 2026-12-23.

## Went well

- **27 minutes from the first hand-off to the land,** with a fix, a full check and two reviews of it among them (cl-ops1).
- **`main` and the build run side by side on the same stores** told a new fault from an old one, and showed a store that works on `main` and was refused here (cl-vk7, cl-rp1).
- **The contract was tried in scratch before the build,** which found that a good read-only store would have been called "not a SQLite database", after reading hadn't (cl-albo1).
- **The riders were mended with the one that blocked,** in one commit, so one full check served for all, and nothing rode past the land (cl-vk7).
- **The 15 planted faults ran in four clones at once,** about 3 minutes, so running them again after a merge cost little (cl-rv1).

## Didn't go well

- **All four faults found in the build were in code nothing had been planted in:** the refusal, and the failed step's hook. The shared test, where the 15 were, has had none found in it since (cl-rv1).
- **What's kept between two scenarios was tested with one.** A failed step showed the scenario before's command. I read that file and approved the head; cl-vk7 sent it back in the same minute (cl-rv1, cl-vk7, cl-rp1).
- **Results were read by searching for what was expected to go wrong,** and twice it was something else: the coverage under 100% for six commits at least, and the first full check stopped at 3 seconds on a file's format (cl-rv1).
- **Two lines in the land's block came from the last land, not from this slice:** a `slices` with no author, and a line said to print that didn't (cl-ops1).
- **Two backlog items weren't closed at the land,** since the list for after it was made from messages, and not from the plan's Done when (cl-albo1).
- **Three whole runs in a row were started without a word,** very likely the load of 106 that held up slice-036's candidate (cl-rv1).

## What came back

Counted from the entries, each finding once. **The design's first reviews aren't in it** (cl-vk7 msg 297, cl-rp1 msg 231, cl-rv1 msg 332): they're from before entries were kept.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                                         |
| -------- | --------- | ------------------ | ------- | --------------------------------------------------------------------------------- |
| contract | 6         | 1                  | 4       | the contract's writing, by running dalbo on such a file: the three that blocked   |
| design   | 2         | 0                  | 0       | the design: one was a question for devalbo, asked late                            |
| code     | 4         | 2                  | 3       | the build: a test of two scenarios, `main` beside the build, each run's exit read |
| check    | 1         | 0                  | 0       | the contract                                                                      |
| docs     | 1         | 0                  | 0       | the block's writing, by running its lines that only read                          |

- **Where sender and receiver gave different reasons:** none. `cl-rp1/284#1` is `cl-vk7/322#3`, counted once.
- **Two of mine were entered as "found myself" on another's work,** `cl-rp1/264#1` and `cl-rp1/284#1`. The first is counted here as sent back.
- **Checks run again with nothing changed:** none, by all five notes. The full check ran three times, each on a new commit.
- **What a new check's run on the right code took:** not kept, since the trial began after these were written.
- **Files expected, and changed:** not compared file by file: the plan has no list of them. 74 changed.

## Proposals, for devalbo

1. **What's kept from one scenario, step or run to the next is tested with two in a row** (cl-vk7, cl-rv1, cl-rp1): test-design.md.
2. **A new refusal is tried on what works today:** `main` and the build side by side, on the same made-up stores, and nothing that works on `main` is refused without the design saying so (cl-vk7, cl-rv1, cl-rp1): test-design.md.
3. **Faults are planted in all of a slice's new code,** not only where its shared test looks; and where a slice promises that faults are caught, its reviewer plants one of their own (cl-rv1, cl-vk7): building.md.
4. **Before a hand-off or a full check, every static check is run, and a run's exit is read before its words** (cl-rv1): building.md.
5. **A land is written from its own slice:** each line of the block that only reads is run first with no dalbo variable set, and what it's to print is taken from that; the list for after the land starts from the plan's Done when (cl-ops1, cl-albo1): merging.md.

**devalbo's answers, 2026-12-23,** interviewed by cl-rp1 (ask 25). Words in quotes are theirs; "chose" is an option of mine they picked.

- **1, changed.** "what do you mean kept? each scenario should be independently runnable and desired states should be set up as // Arrange or Given statements". The scenarios were; what carried over was the test tooling's own list of commands. Asked again, chose "Yes, and say your rule": every scenario runs alone and sets up its own state, and test tooling that must hold something across scenarios has a test that runs two.
- **2, taken:** "Take it (Recommended)".
- **3, taken on trial, and added to:** "take it, timed, and ideally, we're writing tests that expect failure cases as part of normal test-writing". As cl-rp1 reads it, that's tests of what goes wrong, a refusal or a fault, written with the others, and not tests marked as expected to fail, which devalbo ruled out in this slice.
- **4, taken, and widened:** "yes, and static checks should be part of the quick run, which is really what should be run at non-candidate handoffs by default". Asked which, chose "All but joined": the quick run for each half's hand-off and small fixes; the finished branch still has one full check, which serves for the candidate too when the code is identical. Till the quick run is built, the static checks are run by hand.
- **5, replaced by a command:** "rather than change a process, maybe we need to define a "land" type of command or function and figure out what its parameters should be". Asked what it takes, chose "Candidate alone". Asked when: "for starters, the land command can just print the message/output that goes to me". So no rule is added to merging.md. **When it's made wasn't said.**

## Onto the backlog

**A land command that prints what goes to devalbo,** given the candidate alone: from proposal 5, cl-albo1's to place. No finding rode past the land. `slices` not seeing the merge is item 224, in slice-002c.
