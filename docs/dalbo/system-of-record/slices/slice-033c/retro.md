# slice-033c's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from the notes in `retro-notes/` (cl-ops1's, cl-rv1's, cl-vk7's and mine), `closeout.md` and the messages' entries. cl-albo1, who designed it, has written none. Landed on `main` at `b88865925e03b0319a24fc75af69b17600cd131b`.

## Went well

- **It did what it was for:** nobody was refused in STRESS-06's 40 tries (cl-vk7).
- **A gate before the build** showed that writing the pages was most of a hold. The design was changed before anything stood on it (cl-rv1, cl-rp1).
- **Three of us timed it apart,** and where the numbers differed there was a fault (cl-rv1).
- **A real command as a trial's way in** found rows put in the logs up to three times, which both halves' tests had missed (cl-rp1).
- **Going back was tried before the land.** Reverting alone would have refused every write (cl-vk7).
- **The whole check passed at the first try** (cl-ops1).

## Didn't go well

- **One try of 40 held the stores 9.0 s where 8 is the most, and nobody knows why.** Most of an afternoon went on it, since a try kept only its sum (cl-vk7). **Planned: slice-033d, each hold's parts printed by the stress case.**
- **The head moved several times after it was first signed,** each for something small that could have been looked for before (cl-rv1, cl-vk7, cl-ops1). **Not planned: proposal 1.**
- **It waited for a stress run of each new head** (cl-ops1). **A rule, in the guide: no hand-off waits for one by default.**
- **The design's stopped write was read by one caller at a time** (cl-rp1). **Not planned: proposal 2.**

## Our own mistakes

| What was done                                                                                     | By                      | Who caught it, and when                | What it cost                                             | What would have prevented it                                          |
| ------------------------------------------------------------------------------------------------- | ----------------------- | -------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------- |
| Handed over, signed or joined with 20 plain types left in one edited file                         | cl-rv1, cl-vk7, cl-ops1 | cl-vk7 and cl-ops1, apart, at the join | a commit, a review and a join more                       | `naked-left.py`, there already and not run                            |
| Two stress programs called at the top of a file, over what `main` allowed by then                 | cl-rv1                  | cl-ops1, at the join                   | a commit                                                 | nothing at the time: another slice had lowered the row                |
| A poll run twice, for a word in a message taken for a refusal                                     | cl-rv1                  | cl-rv1, at once                        | finding the messages again                               | going by the exit code: slice-033d1 puts it in `building.md`          |
| Four programs that wrote to the disk on purpose, run beside the candidate's check                 | cl-vk7                  | cl-ops1, by two tests out of time      | very likely a check of the candidate's, and slice-055d's | telling cl-ops1 first, which is the rule now                          |
| The disk named as the slow try's cause before a write was timed                                   | cl-vk7                  | cl-vk7, when one was                   | a wrong lead for three to read                           | saying it's a guess; slice-033d's reports                             |
| The landing left waiting for stress runs of each head                                             | cl-ops1                 | devalbo                                | much of an evening                                       | the rule that's now in the guide                                      |
| cl-rv1 told to mend a file cl-vk7 had mended                                                      | cl-ops1                 | both of them                           | three messages                                           | asking whose it was first                                             |
| The stopped write read at the design's review, without asking what several kinds at once would do | cl-rp1                  | cl-rp1, at the build's review          | one more round for the build                             | a case that says how many callers there are, and whether they overlap |

## What came back

Counted from the entries `sent back`, the same finding sent to several counted once. It has the amendment that became slice-033d in it.

| Reason   | Sent back | Blocked |
| -------- | --------- | ------- |
| contract | 19        | 12      |
| design   | 17        | 10      |
| check    | 11        | 7       |
| plan     | 7         | 0       |
| code     | 3         | 3       |
| wording  | 3         | 0       |
| docs     | 2         | 1       |
| tests    | 2         | 0       |
| **All**  | **64**    | **33**  |

- **36 of the 64 were in the design or its contract,** and 22 of the 33 that blocked: found on paper, before the code.
- **Found by its maker:** not counted; those entries don't say which slice they're of.
- **Checks run again with nothing changed:** STRESS-06, many times; how many isn't kept here.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

Asked as cl-rp1's ask 48.

1. **`naked-left.py` is a step of the hand-off,** in `merging.md` 1, run by whoever hands a head over. Three of us left it out here, and the page doesn't name it.
2. **A design that says what happens after a stop, or keeps something for later, has a case with two callers at once.** The stopped write had only one at a time.

## Onto the backlog

- **STRESS-06's slow try:** in [suspected-flakes.md](../../suspected-flakes.md), run in each daily.
- **A poll's own lookups, some 3.2 s:** the plan calls them a slice of their own; slice-061 is on those.
