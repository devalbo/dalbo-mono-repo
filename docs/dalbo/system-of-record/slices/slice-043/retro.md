# slices 043 and 040a: their retro

**Written 2026-12-24 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and cl-vk7's), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `7e2828bbb20082aeddfac8453578536cd636e46e`.

## Went well

- **Two slices landed on one whole check,** 11 m 19 s, passed the first time (cl-ops1, cl-rv1).
- **Faults planted in the code found more than reading did:** of 18 in one version, 14 were caught, and the slice went back for the rest (cl-vk7).
- **Cleaning in place of raising a count:** 10,197 smells to 9,708 over the two, no row up; and `oxlint.config.ts` came out simpler, compared override by override (cl-vk7, cl-rv1).
- **What slice-040a would meet was counted beforehand:** nine places, and nine came (cl-vk7).

## Didn't go well

- **slice-040a took in five slices' code after it was built,** each with places its rule refused (cl-vk7). **No feature:** the order of landing, which is cl-ops1's now. A rule over the whole repo goes ahead of what would break it.
- **A merge and a cleaning in one commit,** hard to read (cl-rv1). **No feature:** the merge is a commit by itself, then the cleaning.
- **slice-043's build went back to its design,** over what a broken `config.json` does. Its contract had 17 findings sent back, 11 of which blocked. **Built already, in part:** the contract check, which compiles a contract and tries its examples, would find a list of sections that doesn't compile. I haven't looked at whether it was there, or run, when that was found. The design went on with the shipped settings where the file was broken, and devalbo wanted it to fail: "if config.json is broken, shouldn't we fail entirely rather than try to fake it?" The walk-through had shown the right file alone (cl-albo1). **No feature:** a design that goes on in place of failing is put to devalbo by itself, with what's printed.
- **Candidates were on no branch** (cl-ops1). **Planned, all of it:** slice-003c's first part, `dalbo candidate build`.

## Our own mistakes

| What was done                                                                     | By       | Who caught it, and when              | What it cost                                    | What would have prevented it                                             |
| --------------------------------------------------------------------------------- | -------- | ------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------ |
| Made every candidate on no branch                                                 | cl-ops1  | devalbo, during the check            | nothing yet                                     | slice-003c's first part                                                  |
| Ran slice-023a's install before its commands were read                            | cl-ops1  | cl-rp1, before the land              | the land waited                                 | slice-003c's first part                                                  |
| Wrote devalbo's "yes" before they'd said it                                       | cl-ops1  | cl-rp1, before devalbo was asked     | two messages                                    | slice-003c's first part                                                  |
| Said `pnpm stress` may wait for 6 workers, which holds others back                | cl-ops1  | cl-ops1, at the next version         | a design made on it                             | no feature: an answer is for the version it was given on                 |
| Wrote times by guess                                                              | cl-ops1  | cl-ops1, by the message's own stamp  | a quote dated after it was sent                 | no feature: read the clock                                               |
| Gave a brand a name another file had                                              | cl-vk7   | cl-vk7, trying slice-047c's design   | nothing                                         | slice-047c, all of it                                                    |
| Wrote 17 Vitest configs where there are 16                                        | cl-vk7   | cl-vk7, just after                   | a line                                          | no feature: count, then write                                            |
| Read a draft three times while it changed                                         | cl-vk7   | cl-vk7, by the blobs                 | three readings                                  | no feature: a design is held still while it's read, as it is now         |
| Edited three listed files and left their plain types                              | cl-rv1   | cl-ops1, at the hand-off             | a commit and a second hand-off                  | slice-003b, if its hand-off names each listed file edited: not in it yet |
| Let a script mark 93 tests, about 17 wrongly                                      | cl-rv1   | cl-rv1, reading each                 | a reading of all 93                             | no feature                                                               |
| Left out a case, for settings wrong together                                      | cl-rv1   | cl-rv1, once it was signed           | still owed                                      | no feature: plant faults in one's own code first                         |
| Ran the whole unit suite for each planted fault                                   | cl-rv1   | cl-rv1, at a time limit              | about 8 minutes of everyone's workers           | no feature: run the files that matter                                    |
| Designed a broken `config.json` to be passed over, and didn't say it was a choice | cl-albo1 | devalbo, after it was built          | a second design, reading and build of that part | no feature: each way a file can be wrong, shown before approval          |
| Gave slice-040a's start `--onto main`, copied from other slices                   | cl-albo1 | dalbo, `ONTO_INVALID`, as it was run | a second pair of blocks, and a second yes       | slice-044, all of it                                                     |

**Of the fourteen, six have a feature that would have prevented them:** three are slice-003c's first part, which is second in the order.

## What came back

Counted by a script from the entries that name either slice, a finding sent to several once.

| Slice      | Reason   | Sent back | Found myself | Blocked |
| ---------- | -------- | --------- | ------------ | ------- |
| slice-043  | design   | 12        | 3            | 5       |
| slice-043  | contract | 17        | 1            | 11      |
| slice-043  | plan     | 3         | 1            | 0       |
| slice-043  | code     | 6         | 0            | 4       |
| slice-043  | check    | 8         | 2            | 0       |
| slice-043  | docs     | 3         | 0            | 0       |
| slice-043  | wording  | 4         | 0            | 0       |
| slice-040a | design   | 0         | 2            | 0       |
| slice-040a | plan     | 0         | 4            | 0       |
| slice-040a | code     | 2         | 0            | 1       |
| slice-040a | check    | 1         | 0            | 0       |

- **Could have been caught at:** 16 of the 21 that blocked were in slice-043's design or contract, so at the design, before a build.
- **Where sender and receiver gave different reasons:** not compared.
- **Checks run again with nothing changed:** none by cl-rv1; not kept by the others.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

None. Each thing is planned, or is a habit whose owner has written it down.

## Onto the backlog

- **slice-003b's hand-off names each listed file the branch edits,** by its plain types left (cl-rv1's). It only says so: devalbo has said no check fails on it. cl-albo1's to put there.
- **The case cl-rv1 owes:** where in a setting it's wrong, for settings wrong together. cl-rv1's, in the next slice that touches `declared.ts`.
