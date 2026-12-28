# slice-055b's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-ops1's and mine), `closeout.md`, `landing.md` and the messages' entries. cl-vk7 and cl-albo1 have written none. Landed on `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`.

## Went well

- **Two hours from its start to `main`,** seven minutes of it building 37 files.
- **Nothing was decided by hand** from its sign-off to `main` (cl-ops1), and its check ran while slice-033c was being mended.

## Didn't go well

- **Its candidate waited for slice-023j to land,** 20:07, since landings go one at a time. **No feature: by the order agreed.**
- **Its check's last task waited ten minutes for workers,** behind slice-033c's scenarios (cl-ops1). **No feature: every run shares one count.**

## Our own mistakes

| What was done                                                      | By      | Who caught it, and when               | What it cost                      | What would have prevented it                              |
| ------------------------------------------------------------------ | ------- | ------------------------------------- | --------------------------------- | --------------------------------------------------------- |
| Committed step 1 before typechecking it                            | cl-rp1  | cl-rp1, right after                   | a second commit                   | the types checked before every commit                     |
| Wrote a wrong count, 22 where it's 20                              | cl-rp1  | cl-rp1, before the hand-off           | a second look                     | counted by a script                                       |
| Lifted a hook out of its group                                     | cl-rp1  | `lint-counts`, before the commit      | it put back                       | the constant alone moved                                  |
| Said a heading taken out fails `code-smells`, before reading it    | cl-vk7  | cl-vk7, in 659                        | a message to correct it           | the result read before it's sent                          |
| Asked for `main` merged in, then said it wasn't needed             | cl-ops1 | cl-rp1's 747                          | a merge and a hand-off not needed | the second message naming the first it took back          |
| Showed devalbo its landing with no word that slice-055a had landed | cl-ops1 | devalbo, "wait, land 55b before 55a?" | a question                        | a slice's landing shown with where the ones before it are |

## What came back

Nothing.

- **Checks run again with nothing changed:** none.
- **Files changed that the plan didn't name:** none.

## Proposals, for devalbo

None.

## Onto the backlog

- **`no-aaa` at none holds one part a test, not three** (cl-vk7/659), with cl-albo1 to judge.
