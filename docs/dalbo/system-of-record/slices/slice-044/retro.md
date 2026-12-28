# slice-044's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-26 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's, cl-vk7's and mine), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `09ad20c5a1c2a5a3b627cf4fa479bd4a514e7be8`.

## Went well

- **It landed at its first candidate.** The whole check had passed on the same tree before the hand-off (cl-ops1).
- **Its scenarios were written from the design by somebody else,** and found four faults that the builder's own tests hadn't, the worst being git failing read as "that branch isn't there" (cl-rv1, cl-vk7).
- **Four readers settled the design first:** eight things that block, before a line was built. Most were about a start that stops partway.
- **It was used the same day it landed,** twice, on slices 023h and 047f: 7.6 and 6.9 s, the install included, with real git (cl-albo1).

## Didn't go well

- **A version that had passed and was signed waited a day and a half,** from 02:52 UTC on 2026-12-25 to 17:30 on the 26th. cl-rv1's yes was sent 14 minutes before the check ended, and cl-ops1 sees a message only when polled (cl-ops1, cl-rv1). **Planned, in part:** slice-042, which has dalbo say when a clanker has something waiting. `view clankers` shows it now, to whoever looks.
- **`--in` landed installing nothing in this repo,** its setting never having been asked for (cl-albo1, cl-vk7, mine). It was set within the hour, before anybody used it. **No feature: a rule,** proposal 1.
- **Three tests came too late for the head.** cl-rv1's yes went out while the last planted faults were still running, and what they found went 11 minutes after, once the next head had gone. **No feature: a rule,** proposal 2. The three are item 310.
- **The whole check failed twice in the build,** on a test and on six scenarios that `--in` reaches, and that nobody had looked for (cl-vk7). **No feature: the rule from slice-048's retro,** which wasn't written yet, that what a change reaches is run by name before the hand-off. **Not in `pnpm quick` either:** item 307.

## Our own mistakes

| What was done                                                                          | By       | Who caught it, and when            | What it cost                                 | What would have prevented it                             |
| -------------------------------------------------------------------------------------- | -------- | ---------------------------------- | -------------------------------------------- | -------------------------------------------------------- |
| Designed a setting this repo needs, and never asked devalbo for its value              | cl-albo1 | cl-ops1 and cl-vk7, after the land | nothing: set before the first start          | proposal 1                                               |
| Signed that design without asking who sets it                                          | cl-rp1   | the same                           | the same                                     | the same                                                 |
| Didn't ask for it at the hand-off                                                      | cl-vk7   | cl-vk7, the day it landed          | the same                                     | the same                                                 |
| Designed a refusal that contradicts the advice printed just before it                  | cl-albo1 | cl-rv1, by a trial on real git     | item 310                                     | each refusal followed from each step that can fail       |
| Ran the formatter over all of `docs/dalbo`, and committed 133 old files it had changed | cl-vk7   | the notes don't say                | a check stopped partway, a commit to undo it | formatting by exact paths                                |
| Added an option without running the features that print the usage                      | cl-vk7   | the whole check                    | a whole check                                | `common.feature` first                                   |
| Wrote no scenario for a start's branch with another file in its commit                 | cl-rv1   | cl-rv1, by a planted fault         | a test written at the end                    | planting faults before the scenarios are called finished |
| Sent a yes while planted faults were still running                                     | cl-rv1   | cl-rv1, 11 minutes later           | three tests that missed the head             | proposal 2                                               |
| Let `Ms`, a `number` by another name, by till the last reading                         | cl-rv1   | cl-rv1, 2026-12-25                 | it's on `main`: item 310                     | a check that sees one: item 304 is its near neighbour    |

## What came back

Counted from the entries that name the slice, a finding by two readers once. cl-rv1's findings on the build are entered as "found myself", and are counted as sent back, since cl-vk7 built it.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                  |
| -------- | --------- | ------------------ | ------- | ---------------------------------------------------------- |
| design   | 13        | 0                  | 8       | the design, where they were                                |
| contract | 8         | 0                  | 2       | the design, for seven; one, a wrong version, at the start  |
| plan     | 2         | 0                  | 0       | the design; one, ids already taken, was found at the build |
| check    | 6         | 0                  | 0       | the scenarios' writing, for three; the build, for three    |
| code     | 2         | 0                  | 0       | the build, where they were                                 |
| wording  | 1         | 0                  | 0       | the design                                                 |

- **The four faults the scenarios found** have no entry, and aren't in the table.
- **Where readers gave one thing different reasons:** the plan's source told from two folders was design to me and plan to cl-rv1; `main` moving before the branch is made rode for me, and blocked for cl-vk7, who was right.
- **Checks run again with nothing changed:** none noted. cl-vk7 could have saved one whole check of four, by asking for cl-rv1's head first.
- **Files changed that the plan didn't name:** not compared one by one. `git.ts` moved into a folder, which changed a path in the guide's `principles.md`.

## Proposals, for devalbo

My ask 44, each answered by itself:

1. **A plan that adds a setting says what it's to be in this repo, and who asks devalbo for it before the land.** **Taken,** devalbo, 2026-12-26: "3 - a".
2. **A reviewer's yes is sent once their planted faults have finished,** or it says what's still running and that the head should wait for it. **Taken,** devalbo, 2026-12-26: "4 - a". As it was put to them that day: it waits.

## Onto the backlog

- **Three lines with no test, a refusal that says too little, and `Ms`:** item 310.
- **The contract carried onto the new branch by the start too:** item 302, met again at both real starts.
