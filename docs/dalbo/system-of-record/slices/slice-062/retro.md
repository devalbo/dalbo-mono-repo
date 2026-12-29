# slice-062's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and cl-vk7's; I read its plan and wrote none), `closeout.md`, the landing page and the messages' entries. It has the landing of slice-063 too.

## Went well

- **What would have lost rows was found while it was still words,** by those who read the plan (cl-albo1).
- **It was tried with real files:** three `facts migrate`s at once, and a good store opened 11,778 times beside two writers (cl-vk7).
- **One question of devalbo's saved a whole check:** "if the code is right, can't we just add the test additions along with the next candidate?" (cl-ops1).

## Didn't go well

- **It took eight versions of the plan in a day,** the first two mending how the list is read before anybody asked whether it had to be (cl-albo1). **A step in the process: `planning.md`,** cl-albo1's to write: a design that mends something first says what that thing is for, and whether it's needed.
- **39 faults were planted in the review and four showed a test missing,** none that the code was wrong (cl-rv1, cl-vk7). **A step in the process, there since this slice was built: `building.md`,** the builder breaks each condition that was added, before the hand-off.
- **The missing tests were sent one by one,** and the builder and the landing changed course three times in an hour (cl-vk7). **A question for devalbo: my ask 59.**
- **The review's faults and the landing's check wanted the same workers,** and the check had all 13 (cl-ops1, cl-vk7). **Accepted:** landings go first, and with the builder's own faults planted earlier there's less left for the review to wait on.

## Our own mistakes

| What was done                                                                   | By       | Who caught it, and when                 | What it cost                            | What would have prevented it                           |
| ------------------------------------------------------------------------------- | -------- | --------------------------------------- | --------------------------------------- | ------------------------------------------------------ |
| Two versions mended a read that wasn't needed                                   | cl-albo1 | devalbo, by asking why                  | two versions, and their readers         | the step above                                         |
| A version where a stopped `facts migrate` went on as if done, its old rows lost | cl-albo1 | cl-vk7 and cl-rv1, reading it           | a version                               | the test with two callers, a rule now                  |
| The plan didn't say what closing does to a `-wal`                               | cl-albo1 | the whole check (cl-rv1/975)            | a mend, and a test                      | "What it rests on", which a plan has now               |
| Handed over with no test of two `facts migrate`s at once                        | cl-rv1   | cl-vk7, reading                         | one more round                          | `handoff.py` asking whether it can stop partway        |
| Handed over with four conditions no test held                                   | cl-rv1   | cl-vk7, by planting                     | four tests that land later              | breaking each condition first, a rule now              |
| A comment that named what was gone                                              | cl-rv1   | cl-vk7, reading                         | a line                                  | a search for the old words                             |
| Four tests put on a branch that was signed                                      | cl-rv1   | itself, later                           | nothing this time                       | accepted: it was asked to; they go on the next slice's |
| Said the whole check had to be run again, for one missing test                  | cl-vk7   | devalbo                                 | two messages, and a landing that waited | ask 59                                                 |
| Planting began only once all was read                                           | cl-vk7   | itself                                  | not kept                                | accepted: a fault is chosen by reading                 |
| `main` pushed, and not said                                                     | cl-ops1  | devalbo: "why so long to push to main?" | devalbo's time                          | a step: the push is told before what follows it        |
| Three kinds of slice named as needing a whole check, one of them twice over     | cl-ops1  | devalbo: "why those 3 cases?"           | devalbo's time                          | the one question, the rule now                         |

## What came back

From the entries that begin `sent back: slice-062 at`: three messages of cl-vk7's (836, 841, 844), four finds. What was sent back of its plan isn't counted here.

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at         |
| ------ | --------- | ------------------ | ------- | --------------------------------- |
| check  | 3         | 0                  | 3       | the build, each condition broken  |
| docs   | 1         | 0                  | 1       | the build, a search for old words |

- **Checks run again with nothing changed:** none.

## Proposals, for devalbo

My ask 59.

## Onto the backlog

- Nothing new.
