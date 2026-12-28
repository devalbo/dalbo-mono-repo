# slice-047a's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1, cl-vk7, cl-ops1 and mine), `closeout.md` and the messages' entries. Landed on `main` at `b8271d95e191f672c3b590ad1cb90baa32e93b08`.

## Went well

- **From its start to `main` in two hours,** 23:07 to 01:03 UTC, with slice-047f merged in on the way (cl-ops1).
- **Nothing was sent back once it was built.** All that came back, came back at the design.
- **The rule taken that same evening paid at once:** plant what switches a check off, and another way of writing what it reads. Six of nine such faults got by, and were mended before the hand-off. cl-vk7 doesn't think they'd have been found without it.
- **A definition of done, agreed first,** fixed the bound: "nothing runs differently". The build was held to it by comparing names on `main` and on the branch.
- **The tests gone were named by the tool,** the same 20 that the hand-off had given reasons for.

## Didn't go well

- **The design took three versions, and agreeing what done means didn't save one.** The second came of devalbo going through the list row by row. **No feature:** cl-albo1 would show the list itself beside the definition of done, where the list is what devalbo has views on.
- **The first list was wrong by fact,** a daily check that no daily ran among it, found by three of the four readers. **Built since:** `trial.ts` compares the list with what the scripts run, and was used from the third version on.
- **The faults that mattered most were planted last,** after a whole check had passed, so it ran again. **No feature:** the rule's two kinds go in with the first lot. cl-vk7 will.

## Our own mistakes

| What was done                                                                | By       | Who caught it, and when                     | What it cost                        | What would have prevented it                        |
| ---------------------------------------------------------------------------- | -------- | ------------------------------------------- | ----------------------------------- | --------------------------------------------------- |
| A first list with a check no daily ran, and the scenarios' two changed about | cl-albo1 | three of the four readers, at the design    | a version                           | the list compared by a script before it was sent    |
| Ran the whole check before planting the rule's two kinds                     | cl-vk7   | cl-vk7, when six got by                     | a whole check, 9 m 28 s             | planting first                                      |
| Planted two faults on the wrong row                                          | cl-vk7   | cl-vk7, reading what the script had changed | a minute or so                      | a script that stops where its words are found twice |
| Made slice-031h1's candidate, and checked it, before its review              | cl-ops1  | cl-rp1, sending it back as the check began  | a 17-minute check of another head   | waiting, where a design is still argued over        |
| Told devalbo that candidate's quiet check could be skipped                   | cl-ops1  | cl-ops1, at the next poll                   | a question devalbo needn't have had | the same                                            |
| Read slice-031h1 before the slice whose candidate had just run               | cl-rp1   | cl-rp1, reading cl-ops1's notes             | seven minutes, and a poll           | looking at both landing pages before choosing       |

## What came back

Counted by hand from the entries that name it: the first and third versions of the design, and one reading of the build. One found by two or more of us is counted once, as near as I could tell from its words.

| Reason   | Sent back | Blocked | Could have been caught at |
| -------- | --------- | ------- | ------------------------- |
| contract | 1         | 1       | the design, where it was  |
| design   | 6         | 3       | the same                  |
| plan     | 4         | 1       | the same                  |
| docs     | 1         | 0       | the same                  |
| wording  | 2         | 0       | the same                  |
| check    | 1         | 0       | found by using it         |
| code     | 0         | 0       | none came back            |

- **Checks run again with nothing changed:** none. The second whole check was for the mends.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None.

## Onto the backlog

Nothing new. `pnpm stress` and `pnpm daily` leaving their work running when stopped is item 322.
