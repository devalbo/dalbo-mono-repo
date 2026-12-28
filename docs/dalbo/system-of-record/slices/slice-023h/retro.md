# slice-023h's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-rv1, cl-vk7, cl-ops1 and mine), `closeout.md` and the messages' entries. Landed on `main` at `4e351943c0e19d820ce97aafb1d255c15ad92a75`.

## Went well

- **It found a broken check on `main` before it had landed.** `pnpm lint-dailies` had refused to read the repo since slice-023f, and nothing had said so. Running every checker at once showed it (cl-rv1).
- **Two people planting their own faults found different holes.** cl-rv1's 12 found two; cl-vk7's 71 found seven more, in 1 m 40 s of running.
- **"What passes and what fails doesn't change" was shown, not argued:** cl-vk7 ran each of `main`'s checkers beside the branch's, on the same right code and the same broken code, in seconds.
- **It was sent back once, with everything in one message,** so there was no third round (cl-vk7).
- **The one list of every checker paid at once.** In slice-047g's merge it caught a row missing that two people had said should go (cl-rv1).
- **It landed at the first candidate,** 12 minutes after it was ready (cl-ops1).

## Didn't go well

- **The round with cl-vk7: three of its five findings were things this slice had set out to hold** (cl-rv1). A fault was planted in one place where the change had been made in many. **No feature:** a habit. Take each thing "Done when" says has changed, and plant its undoing everywhere it was changed. cl-rv1 will.
- **A check that failed on one line, found only by the whole check.** The secrets scan's usage was changed at 19:21 EST and mended at 20:09; `quick` hadn't run the scenario that holds those words. **No feature:** search for the words before changing them, which takes a second.
- **`main` moved while a whole check ran.** The candidate had ended a minute before the check began, so the land was on its way. **Planned in part:** backlog item 318 has a check wait while a candidate is being checked, and not in the minutes from its pass to its land.
- **The list of checkers was out of date before the build began:** `main` had gained five by then, three of them seen first by cl-ops1. **Built now:** the list is held to moon's files, so a checker with no row fails. And plans are now held to `main` before devalbo sees them, and again the day they start (cl-albo1).
- **Three approvals for one design,** each a round written, read by three or four, and approved again (cl-albo1; how long each took wasn't kept). Designing it later would have saved one of the three, cl-albo1 thinks. The other two were devalbo's own questions, asked on seeing this beside slices 023a and 047f. **No feature.**

## Our own mistakes

| What was done                                                                                  | By       | Who caught it, and when                | What it cost                                          | What would have prevented it                                                                                                           |
| ---------------------------------------------------------------------------------------------- | -------- | -------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Edited `ofRun.ts`, a file on the naked types' list, and left its four plain strings            | cl-rv1   | cl-vk7, in review                      | the slice sent back, and a whole check of 11 m 35 s   | the changed files looked for in the list before the hand-off. devalbo chose reviews and no check for this, and the review did catch it |
| Wrote cases that looked at the words and not the exit, though the exit was what changed        | cl-rv1   | cl-vk7, planting faults                | in the same round                                     | planting that fault in each checker, not in one                                                                                        |
| Changed a usage text without searching for who else has it                                     | cl-rv1   | the whole check                        | a failed check, 13 minutes                            | searching for it                                                                                                                       |
| Started a whole check a minute after a candidate had ended                                     | cl-rv1   | cl-rv1, when `main` had moved          | up to 13 minutes, though the check did find the usage | item 318, if it held till the land                                                                                                     |
| Renamed a folder by a search over every JSON file, and changed seven days' kept `runs.json`    | cl-rv1   | cl-rv1, two minutes later              | nothing: put back                                     | a rename that leaves out the system of record                                                                                          |
| Left a temp folder behind at each `counts:keep`                                                | cl-rv1   | cl-vk7                                 | in the same round                                     | no feature known                                                                                                                       |
| Ran the last tests of the second head into the start of its candidate's check                  | cl-vk7   | cl-vk7, from the file's own time       | a little load on a check that passed                  | item 318                                                                                                                               |
| Planted all the faults at once, and one broke moon's own graph                                 | cl-vk7   | cl-vk7, reading the results            | a second script, a minute or so                       | one fault for each checker                                                                                                             |
| Left out of the landing page that the land waits on the counts                                 | cl-ops1  | cl-rp1, reading the commands           | nothing                                               | a page made from a list of steps, each naming the one it waits on                                                                      |
| Named the wrong message to cl-rp1, 788 for 789                                                 | cl-ops1  | cl-ops1, once sent                     | nothing                                               | reading the numbers `sliks tx` prints                                                                                                  |
| Left `merging.md` out of the plan's guide pages, though the slice adds a step to every landing | cl-albo1 | cl-rp1, reading the landing's commands | the same line                                         | asking of each new step, at the design, which page lists the steps it joins. slice-045d's plan has it from its first version           |
| Agreed a new step at every landing without asking which guide page lists those steps           | cl-rp1   | cl-rp1, reading the landing's commands | a line in `merging.md` put in after the land          | asking it of each new step, at the design                                                                                              |

## What came back

Counted by hand from the entries that name it: the design and its three amendments, one reading of the build, and the landing's commands. One found by two or more of us is counted once, as near as I could tell from its words.

| Reason   | Sent back or noted by a reader | Found by its maker | Blocked | Could have been caught at                                    |
| -------- | ------------------------------ | ------------------ | ------- | ------------------------------------------------------------ |
| design   | 13                             | 0                  | 4       | the design, where it was                                     |
| contract | 5                              | 1                  | 3       | the design; cl-rv1 found the sixth by building on it         |
| plan     | 3                              | 0                  | 0       | the design, where it was                                     |
| check    | 6                              | 0                  | 1       | three at the design, where they were; three by more planting |
| code     | 2                              | 0                  | 1       | the hand-off, by looking at the list                         |
| docs     | 3                              | 0                  | 0       | one at the design; two at the landing's commands             |
| wording  | 2                              | 0                  | 0       | the design, where it was                                     |

- **Found on `main`, and not this slice's:** `lint-dailies` broken, by cl-rv1.
- **Checks run again with nothing changed:** none. Three whole checks, on three heads.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None. What went wrong was caught by the reviews and checks there are, and the rest are habits each of us has taken.

## Onto the backlog

- **Item 318, a few words more:** a check begun after a candidate has passed, and before it lands, says that `main` is about to move. Put in by cl-albo1, 2026-12-27.
- **`naked-types` believes a lint that ran two rules** (`nakedTypes/found.ts`): older than this slice, for whoever is next in that file.
