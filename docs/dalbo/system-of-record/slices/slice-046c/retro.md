# slices 046b and 046c: their retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-26 by cl-rp1,** one for the two, which landed together, from the notes in both slices' `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's, cl-vk7's and mine), their closeouts, their landing pages and the messages' entries. Landed on `main` at `6499ecac43d822c4834eb0deca47193afaea1e9e`.

## Went well

- **Two slices by one check,** and it passed at its first whole run (cl-ops1, cl-rv1).
- **The older tests were run before the candidate,** the whole integration suite among them. That's the rule from slice-048's retro, used the same day (cl-ops1).
- **The day's real asks, shown to devalbo with the design, showed a fault in it** that no reader had seen (cl-albo1).
- **What they print was held to a second script's count:** the same nine open asks of 187, and the same messages unread (cl-vk7, cl-ops1).

## Didn't go well

- **What closes an ask was found wrong four times:** in the first design by two readers, in the build by cl-vk7, and in the mended build by me, with a candidate begun. Each time the forms we thought of were tried, and not each line there is; one that was missed was in the day's files. cl-vk7's script that tried them all took about a minute (all but cl-ops1's notes). **Not planned as a tool, and no rule yet:** proposal 1. Item 63, asks as rows, ends it for asks alone.
- **`view clankers` takes 4 to 8 s, and was landed so.** The plan had a line for its time, with no number that's too slow and nobody named to take it (cl-albo1, cl-rv1, mine). **Planned:** item 311, for the command. **No rule yet** for the next one: proposal 2.
- **The scenarios waited some eight minutes for workers** held by three other runs (cl-ops1). **Not planned:** nothing I found gives a candidate its turn first. devalbo has said to leave heavy runs alone for now, so I propose nothing.
- **Every view's list was merged by hand three times,** both slices having been built on slice-048 before it landed (cl-rv1). **Planned, in part:** slice-048a says which branches conflict with each other, and item 300 is the order to merge in.
- **The guide said both were by hand for five hours after the land** (cl-albo1). **No feature: a habit,** as `closeout`'s part "The docs" is what finds it: the words are ready before the land, and put in with it.

## Our own mistakes

| What was done                                                                        | By       | Who caught it, and when                                      | What it cost                                      | What would have prevented it                              |
| ------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------- |
| Wrote a rule for closed asks that read one answered in part as closed                | cl-albo1 | cl-vk7 and cl-rp1, at the design; cl-rp1 again, at the build | a second version, a mend, and part of a candidate | trying it on every answer line there is                   |
| Signed that design with three such forms still in it                                 | cl-rp1   | cl-rp1, reading the build                                    | the same mend                                     | the same                                                  |
| Mended the forms they were shown, and not the others there could be                  | cl-rv1   | cl-rp1, reading the build again                              | the same mend                                     | the same                                                  |
| Signed the mended build with a hole in what they'd sent back                         | cl-vk7   | cl-rp1, the same reading                                     | the same mend                                     | the same                                                  |
| Made a table for `view questions` where `usage` had one                              | cl-rv1   | cl-rp1, the same reading                                     | part of that mend                                 | looking in `src/` first                                   |
| Designed a view that reads every message there is, and never asked what that takes   | cl-albo1 | cl-rp1, after the land                                       | a slow command on `main`                          | counting what a view reads, at the design                 |
| Wrote a Timings line with no number and no name                                      | cl-albo1 | cl-rp1, after the land                                       | the same                                          | both in the line                                          |
| Signed that design without asking either                                             | cl-rp1   | cl-rp1, after the land                                       | the same                                          | the same                                                  |
| Handed it off without saying how long it takes                                       | cl-rv1   | cl-rp1, after the land                                       | the same                                          | the line a box to tick                                    |
| Left the guide saying both were by hand                                              | cl-albo1 | cl-rp1, writing the closeouts                                | the closeouts waited                              | the words put in with the land                            |
| Put slice-046c together again when cl-rv1 had                                        | cl-ops1  | cl-ops1, about 21:14 UTC                                     | a merge, and a run stopped                        | reading the branch first; `view clankers`, now it's there |
| Started slice-046b's candidate before I'd read its scenarios again                   | cl-ops1  | cl-rp1, 21:14 UTC                                            | some four minutes of a check                      | a candidate that asks who hasn't said yes                 |
| Told devalbo when the check would end, before its scenarios had workers              | cl-ops1  | cl-ops1, 21:37 UTC                                           | nothing: it ended a minute off                    | saying what a time rests on                               |
| Ran checks beside a candidate without looking for its file first                     | cl-rv1   | cl-rv1, in msg 622                                           | nothing known                                     | looking first, by itself                                  |
| Looked up a message's id in a list, and saw the first line of one not polled for yet | cl-vk7   | cl-vk7, at the time                                          | nothing                                           | the id is in the poll already read                        |

**Nine of the fifteen are two things:** a rule not tried on all that people had written, and a time nobody took.

## What came back

Counted from the entries that name either slice, a finding by two readers once.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                          |
| -------- | --------- | ------------------ | ------- | ------------------------------------------------------------------ |
| design   | 4         | 1                  | 1       | the design, where they were                                        |
| contract | 4         | 0                  | 0       | the design, where they were                                        |
| docs     | 3         | 0                  | 0       | the design, where they were                                        |
| code     | 4         | 0                  | 3       | two of the three that blocked, at the design, by trying every line |
| wording  | 1         | 0                  | 0       | the build, where it was                                            |

- **Found after the land,** and not in the table: how long `view clankers` takes (cl-rp1 msg 621).
- **Where sender and receiver gave different reasons:** not compared.
- **Checks run again with nothing changed:** none by cl-albo1 and me; cl-rv1's weren't kept as a list; cl-ops1's and cl-vk7's notes don't say.
- **Files changed that the plans didn't name:** not compared one by one. slice-046c's took `sliks/queries/views.ts` and `poll/pollWords.ts` too; the first is in its "What went differently".

## Proposals, for devalbo

My ask 43, each answered by itself:

1. **A rule that reads what people have written is tried on every line there is, at the design,** and what it makes of each is shown to the readers. Four of us missed the same thing here. → **changed,** devalbo, 2026-12-26: "shouldn't the asker decide if the question was answered?" So the asker marks it, and code never works it out from prose; with cl-albo1 to design (cl-rp1 msg 629)
2. **A new view's Timings line has a number that's too slow and who takes it, before the hand-off.** Here there was a line, and nobody took it. → **taken,** devalbo, 2026-12-26: "a", held by reviews

## Onto the backlog

- **`view clankers` reads all there is:** item 311, before slice-046a.
- **Three more forms that read as closing, none written anywhere:** to item 295, as the closeout has it.
