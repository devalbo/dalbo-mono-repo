# slice-048's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-24 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's, cl-vk7's and mine), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `38bcd91639943c4312908eaaa1bea85a102cd2ea`. I drafted its first plan, so two of the mistakes here are partly mine.

## Went well

- **It was cut to one question, `main` alone.** Started at 17:42 UTC and on `main` at 18:47. The part left out, slice-048a, hid a conflict in each of its first two versions, so it would have held this up (cl-albo1).
- **The contract was settled by four readers first,** and nothing in it changed while it was built (cl-rv1).
- **The whole check ran while the review did,** so each failure came sooner (cl-ops1).
- **Where the two halves worded a thing differently, it was argued on what it says to whoever types the command** (cl-ops1, cl-rv1).
- **It was used the same day,** in place of trying each branch by hand (cl-albo1).

## Didn't go well

- **Two candidates failed on tests that were there already.** ROAD-06 holds what `dalbo view` alone prints; `commandsRecorded.test.ts` holds that no command asks git. All five of us missed the first, and nobody had named the second (all five notes). **No feature: a rule, written the same day.** `building.md` has each test a change reaches run by name before the hand-off, and slices 048a's and 046h's plans list them. Slices 044, 046b and 046c have each had both run.
- **`pnpm quick` wouldn't have found either.** ROAD-06 isn't tagged `quick+`, and the quick run has no integration tests. **Not planned:** a new item, below.
- **The hand-off said what had run, and not what hadn't** (cl-rv1). **Planned, in part:** slice-003b's hand-off keeps which checks ran. **What wasn't run is a habit till then.**
- **The catalog's entry was written twice,** once by each half, since the plan's first step named nobody (cl-vk7). **Built already, and not used:** `planning.md` has a new command's entry and parser wired with the contract, before either half begins.

## Our own mistakes

| What was done                                                                                       | By       | Who caught it, and when                                         | What it cost                       | What would have prevented it                                 |
| --------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------ |
| Named what the change reaches in words, with no file to run                                         | cl-albo1 | the candidates' checks, twice                                   | part of two candidates             | the file's name in Validation: the rule now                  |
| Drafted a view that asks git, without looking for a test that says no command does                  | cl-rp1   | the second candidate's check, 18:29 UTC                         | part of a candidate                | a search of the tests for the rule a design departs from     |
| Handed off without `view.feature`                                                                   | cl-rv1   | the first candidate's check, 18:23                              | part of a candidate                | the rule now; ROAD-06 in the quick run                       |
| Handed off without `commandsRecorded.test.ts`                                                       | cl-rv1   | the second candidate's check                                    | part of a candidate                | the rule now; the quick run having it                        |
| Signed the build with neither run                                                                   | cl-vk7   | both checks                                                     | part of two candidates             | the rule now                                                 |
| Signed the scenarios with ROAD-06 out of date, in a file the plan names                             | cl-rp1   | the first candidate's check                                     | part of a candidate                | a review that begins with the files the plan says it reaches |
| Made the first candidate with only the slice's own scenarios run                                    | cl-ops1  | the first candidate's check                                     | nine minutes, and a new candidate  | the rule now                                                 |
| Made the second without the integration tests                                                       | cl-ops1  | the second candidate's check                                    | four minutes, and a new candidate  | the integration run whole, 2 min 30 s, on the merge first    |
| Said which checks had run, and not which hadn't                                                     | cl-rv1   | cl-rv1, writing their notes                                     | nobody knew they were still to run | slice-003b, in part                                          |
| Said when it would land, twice, as if the check would pass                                          | cl-ops1  | the two failures                                                | two times that weren't so          | a habit: what's untried is said beside the time              |
| Told cl-albo1 that slices 043 and 040a were candidate 2, where they were candidate 1                | cl-ops1  | cl-ops1, 18:39                                                  | nothing yet                        | slice-046h, all of it                                        |
| Two slips in my own drafts: 39 objects given to the wrong count, and "no start kept" called clearer | cl-rp1   | cl-rp1, before the plan was sent; and reading cl-ops1's reasons | nothing                            | a habit                                                      |

**Eight of the twelve are one thing:** a test that was there already, and that nobody opened or ran.

## What came back

Counted from the entries that name the slice, a finding sent to several once. The two candidates' failures came from checks, and are above.

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at |
| ------ | --------- | ------------------ | ------- | ------------------------- |
| plan   | 1         | 0                  | 0       | the design, where it was  |
| docs   | 2         | 0                  | 0       | the hand-off, for both    |

- **The design's earlier rounds** aren't counted: I didn't go through every message on them.
- **Where sender and receiver gave different reasons:** not compared.
- **Checks run again with nothing changed:** none, by cl-rv1, cl-vk7 and me; cl-ops1's notes don't say.
- **Files changed that the plan didn't name:** `commandsRecorded.test.ts`'s helper, `tests/helpers/commandsRun.ts`. The rest wasn't compared.

## Proposals, for devalbo

None. The one rule it needed is in the guide already.

## Onto the backlog

- **The quick run has the tests that a new command breaks:** ROAD-06 tagged `quick+`, and `commandsRecorded.test.ts`'s run of every command, if it's short enough. To cl-albo1, for its number.
- **The features README that said "designed"** was mended before the land; the empty ticks in the plan have no item: their proof is in the landing page and the closeout.
