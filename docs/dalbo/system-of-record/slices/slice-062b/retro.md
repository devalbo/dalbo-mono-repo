# slices 046f1, 062b and 062c: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in each slice's `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's, cl-vk7's and mine), the closeouts, the landing page and the messages' entries. I built slice-046f1 and reviewed slice-062c. cl-rv1 and cl-vk7 had no part in slice-046f1, nor cl-rv1 in slice-062c, and wrote none for them.

## Went well

- **One candidate, filled a slice at a time,** had one whole check for three slices, and it passed in its first run (cl-ops1, cl-albo1).
- **The shorter list at a hand-off** lost nothing: neither the landing's check nor the daily found what a whole check at a hand-off would have.
- **The review of slice-062b sent its gaps back in one message,** once every fault had run, and all four came back mended together (cl-vk7).
- **Old code and new were asked the same questions by a script** in the review of slice-062c, 480 of them, with a planted fault to show that it sees one (cl-rp1).
- **`view checks` was used by its builder the evening it was built,** and that found what a folder typed didn't (cl-rp1).

## Didn't go well

- **Each of slices 062b and 062c passed alone, and together `facts migrate` would have failed on any store with old rows** (cl-vk7, cl-albo1). Neither plan said that they meet at that row. **A step in the process: `planning.md`,** cl-albo1's to write: where two slices built side by side change one interface, each plan says what the other hands it, and one's contract examples are tried on the other's schemas.
- **What Evolu gives was looked at last, and it was the first thing to know** (cl-rv1). Three tests were written and taken out. **A step in the process, there since:** a library is understood before code around it is written or reviewed, and a "no" to what it offers has a trial.
- **More than 32,766 rows in one rewrite were refused,** and half of that fault was older than the slice (cl-vk7). **A step in the process: `reviews.md`,** cl-albo1's to write: of each query that names a list, a review asks how long the list can be; and a slice that rewrites rows is tried at the shared store's size.
- **The join's own fault was found by luck:** the check list still said that `part-rules` had an approved list (cl-rp1, cl-vk7). **A step in the process: `merging.md`,** asked of cl-albo1 in 936.
- **Three errors in the contracts were named in ways the lint refuses,** and devalbo was asked twice more (asks 249 and 251; cl-albo1). **A check: `contract-check`,** cl-albo1's: it builds a class from each error's interface, under the repo's lint.
- **29 plain types were left in seven listed files,** passed by the builder and by the reviewer (cl-ops1, cl-vk7, cl-rp1). **A tool, there since:** `handoff.py` asks it of each file edited.
- **21 names that nothing uses, or only tests do, reached `main`** (cl-ops1/1340). **A step in the process, there since:** a hand-off runs `pnpm dead-code` (cl-albo1/2304).
- **The landing page wasn't read by another before the land** (cl-ops1). **Accepted, this time alone:** the go was given ahead, for that landing. The reading is still a step of `merging.md`.
- **Whoever reviewed the design wasn't reminded to begin a retro note, and I wrote none for slice-062b** (added 2026-12-30 by devalbo's word: "the missing reminder to create the retro note should go into the retro"). The message that asked for the review doesn't mention one, and I didn't miss it as I wrote this retro. It's written now, late, in `retro-notes/by-cl-rp1.md`. **A step in the process: `planning.md` 1,** asked of cl-albo1 in 1082: the reminder there since 2026-12-29 is in `building.md` and in a build's start message, and a design is reviewed before either.

## Our own mistakes

| What was done                                                                 | By       | Who caught it, and when          | What it cost                       | What would have prevented it                           |
| ----------------------------------------------------------------------------- | -------- | -------------------------------- | ---------------------------------- | ------------------------------------------------------ |
| Two contracts that didn't fit each other at a kept row                        | cl-albo1 | cl-vk7 (852), at the join        | a mend in the join                 | the step above                                         |
| Evolu's export set aside in a line, untried                                   | cl-albo1 | cl-rv1 (999), once devalbo asked | a trial in the middle of the build | the library rule                                       |
| Passed that line in the review of the plan                                    | cl-rv1   | itself, once devalbo asked       | the same                           | the same                                               |
| `adapters` designed to use a package its row didn't allow                     | cl-albo1 | cl-rp1 (915), trying the join    | devalbo asked once more (ask 58)   | a plan in flight read against a new rule's table       |
| A contract made from an older copy of slice-062a's                            | cl-albo1 | itself                           | a version                          | what it builds on taken from the branch, by its commit |
| "Each once" promised, and a repeated line not thought of                      | cl-albo1 | cl-rp1 (922#3)                   | a mend at the join                 | asking what a file could hold that a database can't    |
| Tests written around Evolu before reading what it does                        | cl-rv1   | devalbo, by asking               | three tests taken out              | the library rule                                       |
| Evolu asked by ids all at once, where the package already asks in parts       | cl-rv1   | cl-vk7 (855#1)                   | one more round                     | a search for how the package does it already           |
| Three conditions that no test held, after 58 faults of its own                | cl-rv1   | cl-vk7, by planting              | three tests, the same round        | planting for each condition added, from the diff       |
| A long test written over the wrong folder                                     | cl-rv1   | itself, running it alone         | written again                      | accepted: running it alone is what caught it           |
| Said that two lists had changed, when another had                             | cl-rv1   | itself, at the hand-off          | a correction                       | reading the diff first                                 |
| Plain types left in seven listed files                                        | cl-vk7   | cl-ops1 (1323)                   | a commit, and two messages         | `handoff.py`, which asks it now                        |
| Passed those seven files                                                      | cl-rp1   | cl-ops1 (1324)                   | the same                           | looking at the commits, and not only the lines         |
| `vitest-preset`'s units not run, with a check's list taken away               | cl-vk7   | cl-rp1 (924)                     | a mend                             | the step asked in 936                                  |
| A test for a planted fault claimed before it was run on the right code        | cl-vk7   | itself, running the package      | a test, and a claim taken back     | the rule there is: a new check on the right code first |
| An earlier run's results read as the new one's                                | cl-vk7   | itself, by the files' times      | minutes                            | accepted: each run's file has its own name             |
| Tests run without their config: none found, and exit 0                        | cl-vk7   | itself, reading it               | one more run                       | a run that finds no test fails: below                  |
| Two faults planted against the wrong package's tests                          | cl-vk7   | itself, before it was sent       | one more run                       | a store's fault is run against `dalbo`'s units too     |
| The hand-off's tool run after the whole check                                 | cl-rp1   | itself                           | a check a commit behind            | the step asked in 936                                  |
| An edited file's plain types brought down by one, and not to none             | cl-rp1   | `handoff.py`                     | the same                           | the same                                               |
| A whole check of the join planned, and then the landing's over the same files | cl-ops1  | itself, before it ran            | nothing; about 40 minutes saved    | asking of each check what it finds that the next won't |
| slice-047d told to wait for the candidate, when the join was there            | cl-ops1  | put right the same hour          | under an hour                      | looking for the earliest commit that has what's needed |
| The landing page read by nobody else                                          | cl-ops1  | itself                           | nothing this time                  | asking before the check ends                           |

## What came back

Of the builds, from the entries that begin `sent back:`, each message to several counted once: cl-vk7/855 for slice-062b, and cl-rp1/922 and 924 for slice-062c. None for slice-046f1. What was sent back of their plans isn't counted here, nor cl-ops1/1323, the plain types, which was a message of its own.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                |
| -------- | --------- | ------------------ | ------- | -------------------------------------------------------- |
| check    | 4         | 0                  | 4       | the build, each condition broken                         |
| code     | 3         | 0                  | 3       | the build: a rewrite at full size; the join's own checks |
| wording  | 1         | 0                  | 1       | the build, a search for the old names                    |
| contract | 1         | 0                  | 0       | the design                                               |

- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

None: what's above is steps for cl-albo1 to write, or there already.

## Onto the backlog

- **A run of tests that finds no test fails** (cl-vk7): the stores' joint tests, run without their config, said "no test files found" and ended 0. Asked of cl-albo1.
