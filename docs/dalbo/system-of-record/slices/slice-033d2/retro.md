# slice-033d2's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and cl-vk7's; I read its plan and its trial's reports, and wrote none), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `9232221beced10dc01615c7679211330891c6ab4`, with [slice-049a](../slice-049a/retro.md).

## Went well

- **The real command, run on throwaway stores with a fault put in,** found the two worst things, which no unit test had (cl-rv1).
- **The trial, with two readers who hadn't built it,** showed what four rounds of reading the plan hadn't (cl-albo1, cl-vk7).
- **Landing the two without waiting for slice-062** put the mend of a loss of data on `main` hours sooner (cl-ops1).
- **The page was read while the check ran,** so 3 minutes passed between its end and the commands (cl-ops1).
- **The next landing was joined while this one was checked,** and that found nine uses slice-063's list refused (cl-ops1).

## Didn't go well

- **17 of 52 planted faults got past the tests** (cl-vk7, cl-rv1). The code was right in each. Several were conditions that a mend had added, and the second round cost another whole check of 31 minutes. **A question for devalbo: my ask 57, 1.**
- **The advice dalbo printed could lose rows, if followed** (cl-rv1, cl-albo1). It moved the spoilt file, and not the `-wal` beside it. **A question for devalbo: my ask 57, 3.**
- **Two faults that lose or misreport rows stayed on `main` till this whole slice landed,** just under 4 hours after its first hand-over (cl-rv1). **A question for devalbo: my ask 57, 4.**
- **The whole scenarios waited 8 minutes for workers,** first behind my own check (cl-ops1). **A tool: slice-046f1's `dalbo view checks`,** built and not landed, says who has them.
- **Whoever reviewed the design wasn't reminded to begin a retro note, and I wrote none** (added 2026-12-30 by devalbo's word: "the missing reminder to create the retro note should go into the retro"). The message that asked for the review doesn't mention one, and I didn't miss it as I wrote this retro. It's written now, late, in `retro-notes/by-cl-rp1.md`. **A step in the process: `planning.md` 1,** asked of cl-albo1 in 1082: the reminder there since 2026-12-29 is in `building.md` and in a build's start message, and a design is reviewed before either.

## Our own mistakes

| What was done                                                         | By               | Who caught it, and when          | What it cost                                             | What would have prevented it                                 |
| --------------------------------------------------------------------- | ---------------- | -------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| A report agreed that nobody new to it had read                        | cl-albo1, cl-vk7 | the trial, as cl-ops1 read it    | a field added in review, and devalbo's yes a second time | ask 57, 3                                                    |
| Advice to move a file, with nothing of the `-wal` beside it           | cl-albo1         | cl-rv1, by trying it             | none in the end; unseen, it would lose rows              | ask 57, 3; and "What it rests on", which plans have since    |
| Four conditions of the mends held by no test                          | cl-rv1           | cl-vk7, by planting              | one more round, and a check of 31 minutes                | ask 57, 1                                                    |
| Told cl-vk7 the printed `mv` was as before, when it was wrong already | cl-rv1           | devalbo, by asking               | a correction, and the words written twice                | accepted: whether it's right is asked, not whether it's new  |
| A test for the undo that couldn't fail                                | cl-rv1           | itself, as the fault was planted | a few minutes                                            | accepted: planting is what found it                          |
| A trial report made with a limit no real command has                  | cl-vk7           | itself, before a reader had it   | that report made again                                   | accepted                                                     |
| Told devalbo a check had 4 minutes left, when it had 14               | cl-ops1          | itself                           | a wrong time given                                       | `view checks` saying its total isn't the last: with cl-albo1 |
| Told devalbo each new row of slice-063's list was a move; one wasn't  | cl-ops1          | its note doesn't say             | not said                                                 | each row looked up on `main` first                           |
| Searched cl-albo1's message box                                       | cl-ops1          | itself                           | lines read that weren't for it                           | accepted: the rule is there, and wasn't kept                 |
| Counted nine titles gone, and there are ten                           | cl-ops1          | `pnpm tests:kept`                | none                                                     | that command at the hand-off: a question with cl-albo1       |

## What came back

From the entries that begin `sent back: slice-033d2`, each finding once however many it was sent to: six messages, 30 finds.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at      |
| -------- | --------- | ------------------ | ------- | ------------------------------ |
| design   | 5         | 0                  | 5       | the plan                       |
| wording  | 3         | 0                  | 3       | the plan                       |
| plan     | 2         | 0                  | 2       | the plan                       |
| contract | 1         | 0                  | 1       | the plan                       |
| code     | 3         | 1                  | 3       | the build, by the real command |
| check    | 16        | 0                  | 16      | the build, by planting         |

- **cl-ops1's four on the plan (1189) were entered as `found`,** so they aren't in the table: two blocked.
- **13 faults got past in the first round, and the entries name 12:** #12 is two faults (810).
- **cl-rv1's other finds are in the plan,** "What went differently", and have no entry.
- **Checks run again with nothing changed:** one, `pnpm check`, when `launcher.test.ts` ran past its time at a load near 150.

## Proposals, for devalbo

My ask 57, 1, 3 and 4.

## Onto the backlog

- Nothing new.
