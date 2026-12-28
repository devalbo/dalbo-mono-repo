# slices 023f and 023f1's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-26 by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `0ca434c79b657f23821c4be2c0789ed2f474b67f`.

## Went well

- **The list of exceptions was never on `main` with a row in it:** slice-023f1 took all three to none on the same branch, and 66 naked types with them (cl-vk7).
- **Two slices, one whole check,** passed the first time (cl-ops1).
- **Tried on bfg's 81 packages beside bfg's own check,** which showed what each looks at and the other doesn't (cl-vk7).
- **What blocked in the build was three things of a few lines each,** mended in one round (cl-rv1).

## Didn't go well

- **The guide was without its words for three hours,** though they'd been written the day before (cl-albo1, cl-rv1, cl-rp1). **Done since:** cl-ops1's landing page has a step for it, from slice-031h2 on; and a plan names each guide page with its words, in `planning.md`.
- **The check could be switched off in ways it didn't see:** `noCheck` in a package's settings, and a workspace file with its key in quotes. cl-vk7 had planted nine faults first, all of the kind the check was built for. **The rule to plant is there, and doesn't say which:** the proposal below.
- **bfg's files were copied whole, and little of the copy was kept:** some 160 of 1,037 lines (cl-vk7). The design had been widened the same day, from one repo's check to any repo's. **No feature: a habit.** When a design changes, what was to be copied is asked again.
- **The candidate's check took 40 minutes,** begun beside the daily's stress cases (cl-ops1). **Planned:** slice-031h1, which counts stress among the heaviest and keeps room from them.
- **A planted test was linted with no types, and its rules went silent** (cl-vk7). **Planned since:** item 320.

## Our own mistakes

| What was done                                                                 | By       | Who caught it, and when            | What it cost                    | What would have prevented it                                            |
| ----------------------------------------------------------------------------- | -------- | ---------------------------------- | ------------------------------- | ----------------------------------------------------------------------- |
| Wrote the guide's words ahead, and didn't put them in at the land             | cl-albo1 | cl-rp1, at the closeout            | the guide wrong for three hours | the landing page's new step                                             |
| Reviewed the build, and didn't ask whether the guide had its words            | cl-rv1   | the same                           | the same                        | "Affects" read line by line before a yes                                |
| Found slice-047c's words missing, and didn't look at this one's               | cl-rp1   | cl-rp1, at the closeout            | an hour or so of the three      | a closeout begun when its slice lands                                   |
| Signed the design with `noCheck` unseen, having asked the same of tasks alone | cl-rp1   | cl-vk7, building; cl-rv1, planting | part of one round               | the question asked of each part of the check                            |
| Left `noCheck` able to switch a typecheck off, and handed off                 | cl-vk7   | cl-rv1, by planting it             | the same                        | the proposal below                                                      |
| Read a workspace file with its key in quotes as having no list                | cl-vk7   | cl-rv1, on a made-up repo          | the same round                  | a reader written by hand refuses each form it doesn't know: it does now |
| Planted nine faults, all of the kind built for                                | cl-vk7   | cl-rv1's 26                        | the same round                  | the proposal below                                                      |
| Told devalbo when the check would end, twice, with stress beside it           | cl-ops1  | cl-ops1, as it ran on              | two times said that weren't so  | saying there was nothing to go by                                       |

## What came back

Counted from the entries that name either slice, a finding by two of us once.

| Reason   | Sent back | Found by its builder | Blocked | Could have been caught at                                |
| -------- | --------- | -------------------- | ------- | -------------------------------------------------------- |
| plan     | 9         | 0                    | 5       | reading it against `main` as it was that day             |
| design   | 4         | 0                    | 2       | the design, where they were                              |
| contract | 4         | 1                    | 3       | the design, but for `archive/dalbo`, found by running it |
| check    | 4         | 1                    | 1       | the build, by planting what switches a check off         |
| code     | 2         | 0                    | 2       | the build: one by another spelling, one is item 304      |
| docs     | 2         | 1                    | 0       | the design and the build                                 |

- **Most of what blocked was in the plan,** which was approved early on 2026-12-24 and read against `main` that afternoon: ten packages for nine, errors to count again. That's what the reading is for, and it cost no build.
- **Checks run again with nothing changed:** not kept (cl-vk7).
- **Files changed that the plan didn't name:** `writtenOff.ts` and `typesLinted.ts`, both in "What went differently". The rest not compared one by one.

## Proposals, for devalbo

1. **A new check's builder plants two kinds of fault more, before the hand-off:** whatever switches off each thing the check leans on, and another spelling of each file it reads by hand. cl-rv1's idea, from the two that blocked here. My ask 45. **Taken,** devalbo, 2026-12-26: "1 - a".

## Onto the backlog

Nothing new: items 319 and 320 are there already, from the closeout.
