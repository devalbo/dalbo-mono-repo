# slice-045b's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-24 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and cl-vk7's), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `267916e664971a5f61f5c11e672678ea7ad0be5a`.

## Went well

- **The plan and the contract needed no change while it was built** (cl-albo1).
- **The builder planted faults before handing off,** 15 of 15 caught, and the reviewer 12 of 12 (cl-rv1, cl-vk7).
- **The build was tried from a folder outside the repo,** so it's shown to need nothing of the source (cl-vk7).
- **A test that failed now and then was looked into, not run again till it passed.** It was a real fault, on `main` since the relay was written (cl-rv1).
- **Its first candidate passed its first whole check** (cl-ops1).

## Didn't go well

- **A signed head that could land went round again.** It was signed at 16:34 UTC. Two mends went onto the same branch, and the slice was sent round for them, till devalbo said "land 45 b" at 17:33. All four notes have some of it. **Planned, in part:** slice-003b's hand-off says where a branch has moved past what was signed. That a candidate is made from the signed head is **not planned:** for slice-003c, cl-albo1's to put there. The rule itself is the proposal below.
- **Slices 045b and 044 changed the same four files,** and nobody had looked. Both had to clear the same two listed files of plain types. The conflicts were known at 16:35 and mended after 17:32 (cl-albo1, cl-ops1). **Planned, all of it:** slices 048, against `main`, and 048a, between two branches.
- **What goes in the build beyond the source wasn't in the plan,** so a hidden file was shipped and left out of the hash (cl-albo1). **No feature:** I read that plan too, and didn't ask.
- **A finding was let ride without saying where to** (cl-vk7). **Built already, and not used:** `reviews.md` says a finding says where it goes, since 2026-12-24.

## Our own mistakes

| What was done                                                                   | By       | Who caught it, and when                 | What it cost                            | What would have prevented it                                       |
| ------------------------------------------------------------------------------- | -------- | --------------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| Sent the slice round again over a later commit, when the signed head could land | cl-ops1  | devalbo, 17:33 UTC                      | about an hour                           | a candidate made from the signed head: not planned, for slice-003c |
| Left two slices' known conflicts to wait on the landing                         | cl-ops1  | devalbo, 17:32 UTC                      | an hour of building on old files        | slice-048, all of it                                               |
| Started two slices that both had to clear the same two files                    | cl-albo1 | cl-albo1, trying branches for slice-048 | a merge by hand                         | slice-048a; and each plan naming the listed files it clears        |
| Committed a mend without running the lint                                       | cl-rv1   | the second whole check, at 4 s          | a check begun for nothing, and a commit | built already, and not used: `pnpm quick`                          |
| Committed with `code-smells` failing                                            | cl-rv1   | cl-rv1, reading what it printed         | a commit                                | built already, and not used: `pnpm quick`, run and read first      |
| Wrote a plain string as a type borrowed from a library's function, twice        | cl-rv1   | cl-ops1, reading; cl-rv1                | another round of checks                 | item 304, all of it                                                |
| Gave a time from a report eight days old, with no date                          | cl-rv1   | cl-rv1, afterwards                      | a correction                            | no feature: a number has its report's date                         |

**Of the seven, three have a feature on its way, and two had one that wasn't used.** One wants a feature nobody has planned, and one is a habit.

## What came back

Counted from the entries that name the slice, a finding sent to several once.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                |
| -------- | --------- | ------------------ | ------- | -------------------------------------------------------- |
| design   | 4         | 0                  | 1       | the design, where it was                                 |
| contract | 1         | 0                  | 1       | the design, where it was                                 |
| code     | 2         | 1                  | 1       | the build, by item 304's check, for the one that blocked |
| check    | 1         | 0                  | 0       | can't tell                                               |
| docs     | 0         | 1                  | 0       | can't tell                                               |
| wording  | 1         | 0                  | 0       | the design                                               |

- **Where sender and receiver gave different reasons:** not compared.
- **Checks run again with nothing changed:** none, by cl-rv1. Of its four whole checks, the last wasn't needed for the landing.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

1. **Once a head is signed, nobody adds to that branch: it's landed as it was signed.** What's found after goes on a branch of its own, or into the next slice. Asked as cl-rp1's ask 42. **Taken,** devalbo, 2026-12-26: "2 - a".

## Onto the backlog

- **A candidate is made from the head that's signed,** and says so where the branch has moved on: with slice-003c, cl-albo1's to put there.
- **The hidden files' fix:** in slice-044, by its merge at `be64a098`.
- **`naked-types` and a borrowed type:** item 304.
