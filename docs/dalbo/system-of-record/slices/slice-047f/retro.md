# slice-047f's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md` and the messages' entries. Landed on `main` at `d2df25e05e229888813ad4b26b084d3416182ef4`.

## Went well

- **It landed seven seconds after its check ended,** at the first whole check: my yes, the read of the commands and devalbo's go all came while that ran (cl-ops1).
- **Its lines of the guide went in within minutes of the land,** the first of that day's four landings where they did. They'd been written beside the plan (cl-albo1).
- **The first 95 cases paid.** cl-rv1 wrote them from the contract, the build not read, and they sent it back for two that blocked.
- **The second read of the build took minutes,** since cl-vk7 had listed what the merge decided by hand.
- **It has done its work since:** slices 031h1 and 047a each had their tests gone named by it, and each name had its reason at the hand-off.

## Didn't go well

- **The 19 cases for `tests:kept` came 50 minutes after its code, with a list of what to test, and found nothing.** My review then found two faults that nobody had written a case for. **No feature:** the rule is in the guide already (`building.md`, "The verifier starts at the go-ahead"), and wasn't kept for this second command.
- **The design changed under the cases:** `quick` was to fail on fewer tests, and then only to say so. Eight cases were changed. **No feature:** devalbo's choice, made as it was built.
- **It waited for two slices, 047c and then 031h2,** and met the second in four files. **Planned:** slice-048a tries branches under way on each other, so such a meeting is seen early; it doesn't shorten the wait.

## Our own mistakes

| What was done                                                          | By       | Who caught it, and when         | What it cost                              | What would have prevented it                                          |
| ---------------------------------------------------------------------- | -------- | ------------------------------- | ----------------------------------------- | --------------------------------------------------------------------- |
| Let a record be kept for good with something uncommitted               | cl-vk7   | cl-rp1, in review               | a change after the yes, and a second read | asking, of each thing kept for good, what makes it false              |
| Kept a `quick` that couldn't look as one that went right               | cl-vk7   | cl-rp1, in review               | the same change                           | the same                                                              |
| Merged slice-031h2 without running its case that runs the real `quick` | cl-vk7   | that case, before the hand-off  | one whole check, 8 minutes                | after a merge, the other slice's tests of what both change, run first |
| Left the contract's first version on the branch                        | cl-vk7   | cl-vk7, at the hand-off         | a commit                                  | the copy made by the tool, item 321                                   |
| Left three ways of writing a test out of the first cases               | cl-rv1   | cl-rv1, planting 39 faults      | three cases more                          | every form listed first, from the reader's own source                 |
| Wrote no line for the concepts into the plan                           | cl-albo1 | cl-rp1, at the landing commands | a line written late                       | the design template's line, since version 8                           |
| Signed the build without saying that line was missing                  | cl-rp1   | cl-rp1, at the landing commands | nothing                                   | asking at the build's review where the guide lists such a thing       |
| Said it and slice-031h2 didn't conflict, before it had taken `main`    | cl-ops1  | `git merge-tree`, once it had   | nothing                                   | slice-048a, planned                                                   |
| Ran block 6 before the push                                            | cl-ops1  | cl-ops1, writing the note       | the push 93 seconds later                 | the blocks run in their order                                         |

## What came back

Counted by hand from the entries that name it. One found by two of us is counted once, as near as I could tell from its words.

| Reason   | Sent back | Blocked | Could have been caught at                            |
| -------- | --------- | ------- | ---------------------------------------------------- |
| contract | 7         | 5       | the design, where all were                           |
| design   | 4         | 1       | the design, where all were                           |
| plan     | 1         | 0       | the same                                             |
| code     | 6         | 2       | the cases, for three; the rest at the build's review |
| docs     | 4         | 0       | the plan, for three                                  |
| wording  | 2         | 0       | where they were                                      |

- **Checks run again with nothing changed:** none said; one of us kept no note of it.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None. **What the two retros of this day say together:** cases written before their writer has read the code find faults, 65 finding six in slice-031h2 and 95 finding two here; cases written after it, with a list of what to test, found none. The rule's there, and holds for each command of a slice, not the first alone.

## Onto the backlog

Nothing new.
