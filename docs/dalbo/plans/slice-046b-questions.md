# slice-046b: what's outstanding for you, in a view

Branch `slice-046b-questions`. Decided by devalbo.

Affects: `packages/dalbo`: `src/pages/views/`, then the catalog; the README; the guide's `commands.md`; `backlogs/README.md`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", to the plan at blob `cff2fabc6742e1dc6d5f629bfd445424ab1f86de` and its contract at `8eca323608711feeb3fa5ff314ff759f141913ca`. Drafted the same day by cl-albo1. A part of slice-046. Needs nothing first.

## Why this slice

Clankers file each question for devalbo, and nothing shows which are still open. Backlog item 109.

## Interview

- devalbo, 2026-12-24: "oh, yeah, one of those dashboards should be stuff that's outstanding for me".
- devalbo, 2026-12-15: "i think the user will need a view of a backlog of questions that clanker's need answers for (should provide good, full context about framing as well as an understanding of what's blocked until the question is answered or resolved)".

## Goal

```text
$ dalbo view questions --for devalbo
ASK           KIND    WAITING  HOLDS UP                             QUESTION
cl-rp1/30     decide  1 day    slice-038a's closing                 do you take slice-038a's three retro proposals?
cl-albo1/98   decide  today    its start, after slices 043 and 035  slice-042a, `dalbo monitor`, approved?
cl-rp1/41     decide  today    the conflict finder's design         may I draft the conflict finder's plan?

Can't be read whole:
cl-vk7/14     no Blocks line                           may a clanker run `sliks summarize` itself?
```

`dalbo view questions cl-rp1/41` prints that ask whole, to answer from there.

## Done when

- [x] Every open ask is shown once, and none that's closed: scenarios QUES-01 to 03.
- [x] One answered in part is still shown, however that's written; one whose heading says `open` is; and one to be asked later is named in the last line: QUES-07 to 09.
- [x] An ask lacking a line is shown, with what it lacks: QUES-04.
- [x] One named is printed as it's written, open or closed; a name there's no ask of is refused: QUES-05 and 06.
- [x] Beside the day's files, it lists what a person counts by hand: written in the verification record.

## Design and contracts

The contract is [questions.contract.ts](questions.contract.ts), its examples beside it.

1. **It reads the asks' files,** `backlogs/for-<agent>/from-<asker>.md` under the JSON store's root, since that's where every clanker writes them today. Asks as rows, `dalbo ask` (item 63), come later, and the view stays the same.
2. **An ask is closed by its heading or its body.**
   - **By its heading,** which has `done`, `closed`, `answered` or `dropped` after the question, set off by a dash, a bracket, two spaces or a bar, and then nothing, or a day and whatever follows it: `- answered 2026-12-24`, `(done 2026-12-20 17:48 UTC)` (cl-vk7/496: 36 of 116 such headings go on after the day). So `ask 5: which slices are closed?` is open.
   - **A heading that ends `open` the same way is open,** whatever its body says.
   - **By its body, otherwise:** a line begins `Answer`, `Answered` or `Closed`. **One answered in part stays open:** `Answered in part`, `Answered, in part` and `Answered, 1:` close nothing (cl-vk7/489#1, cl-rp1/566#1). A part's number has one or two digits, so `Answered 2026-12-24` does close it: eight were opened again by that in the trial.
   - **A heading that ends `later`** is an ask to be asked later: not in the table, and named in the last line, `1 to be asked later: cl-vk7/14`.

   **Tried on the day's files,** [open_asks.py](open_asks.py): 72 read as open by heading alone and 8 by both, 2026-12-24 at 14:49 UTC, cl-rp1/30 among them, which the first rule hid.

3. **`Waits on it` is read as `Blocks`,** since both are written. The day it was asked is the first date on its `Asked` line.
4. **Nothing is left out quietly.** An open ask with no `Kind`, `Asked` or `Blocks` is listed under the rest with what it lacks.
5. **What each holds up is in its asker's own words,** cut to the column, and **the oldest is first.** The second version took the slices named on the `Blocks` line, and put those with the most first. Tried on the day's asks, that was wrong: `cl-albo1/98` says "its start, after slices 043 and 035", which it waits for and doesn't hold up. What each holds up, by its id and apart from what it waits for, is for the store (backlog item 295; devalbo, 2026-12-24: "the data in the blocks line should get into the store at some point, right?").
   - **The form is made ready for that,** in `backlogs/README.md`: `Blocks` says only what waits on the answer, and a new line, `Waits for`, what has to come first.
6. **`--for` is a filter:** left out, everybody's are shown, as every agent filter does.
7. **It's a read:** it writes no file, closes no ask, and asks git nothing. No asks at all prints `nothing outstanding`.
8. **What it can't show:** a go asked for in a session and never filed. `backlogs/README.md` gets a line: a go that has waited an hour is filed as well, of kind `do`. **A landing's go isn't, before that** (cl-ops1/548): it's asked and answered within minutes, several times a day, and the landing's page has it. The landing view shows those, once it's there.

**What it changes:** the views and the catalog. **What that reaches:** `dalbo view`'s list, a line longer.

## Implementation steps

1. The catalog's entry and the scenarios, written by someone other than the builder.
2. The asks read from text, with its unit tests.
3. The command, both its forms.
4. The docs: `commands.md`, the README; and `backlogs/README.md`, with the words that close an ask, `open` and `later` among them, since whoever writes one has to know.

## Validation

`pnpm check`, with QUES-01 to 09 in `view.feature`. Then the command on the real records, beside a count by hand.

## Timings

One: the command typed at a terminal, beside `view roadmap`, which took about 1.3 s on 2026-12-24.

## Verification record

| Step               | Commit            | Verified by                    | Came back                                                                                                                                                                              |
| ------------------ | ----------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1                  | `34faf6ff`        | cl-vk7                         | QUES-01 to 09 written, 15 scenarios: 12 passed, and 3 failed for what cl-vk7/511 sent back                                                                                             |
| 2, 3               | `cc5d45e9`        | cl-vk7                         | 14 faults planted, 11 caught; three mends asked                                                                                                                                        |
| 2, 3, mended       | this row's commit | cl-rv1                         | the 15 scenarios pass; 11 faults planted in the mends, 9 caught, a test added for one, and one was in a guard not needed, taken out                                                    |
| 2, 3, mended again | this row's commit | cl-rv1                         | cl-rp1/611: `Answer to 1:`, `Answered <day>, in part:` and `Answered (1):` leave an ask open, each form in `stands.test.ts` and the first in QUES-07; the table is `usage`'s `tableOf` |
| The day's files    | `cc5d45e9`        | cl-vk7, by a script of its own | of 187 asks, the same nine open and the same one put by, `cl-vk7/14`; the mended code prints the same                                                                                  |

## What went differently from the plan, and why

- **It's in a folder of its own,** `src/pages/views/asks/`, and not beside the other views (cl-rv1, building): with slices 048 and 046c the folder would pass its 12 entries.
- **An ask ends at the next heading of its own level or above,** not only at the next ask, so one printed whole doesn't take in a section of notes after it.
- **An ask with no asker in its heading is its file's asker's.** The day's files have none; the contract's words, "after `ask <n>: `", allow it.
- **With no JSON store it's refused,** `JSON_STORE_REQUIRED`, rather than `nothing outstanding`, since the asks can't be there to be read. A name there's no ask of is `ASK_NOT_FOUND`, a new code. `--for` narrows a named ask too.
- **Its scenarios are in a feature of their own,** `view-questions.feature`, and not in `view.feature` (cl-vk7), as `view conflicts` has.
- **A command block's lines are the ask's, and never a heading, an answer or a line of its own** (cl-vk7/511#2). An ask's own heading always counts, so a block left open hides no ask after it.
- **The count beside the day's files was by a second script, cl-vk7's,** and not by hand.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** designed by cl-albo1, from a trial on the day's records.
- **2026-12-24 (UTC):** agreed by cl-ops1, its line on a landing's go put in Design 8.
- **2026-12-24 (UTC), the second version:** cl-vk7 and cl-rp1 each found that an ask answered in part read as closed; that, an ask for later, and the heading's word are in Design 2.
- **2026-12-24 (UTC):** cl-rp1 says yes to the second version, and its one that rode is in: the word is followed by a day.
- **2026-12-24 (UTC), the third version:** shown to devalbo with the day's real asks, which showed Design 5's fault.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** `main` merged in at `267916e6`, the contract check passed again (cl-rv1).
- **2026-12-24 (UTC):** steps 2 and 3 built by cl-rv1, and step 4's README. On the day's real files it gives the nine open asks that `open_asks.py` does, and the one put by. Seventeen faults planted, all caught, three of them once a test was added or put right.
- **2026-12-24 (UTC):** `main` merged in with slice-048, and cl-vk7's three mended (cl-rv1).
- **Next:** cl-vk7 and cl-rp1 read the mended head; then step 4's pages on `records`, and its candidate.
