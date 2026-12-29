# slice-062a: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-28 (UTC), the day it landed, from its plan's "What went differently" and my message 956.

## As it went

- **The code moved without a change to what dalbo prints,** and the tests that were there held it: the one thing I'd changed by accident, below, failed a case that was there before.
- **The plan's "nothing outside `adapters` uses it" was a search.** As a lint fence it took a few lines, and it holds from now on. **A step, for whoever plans a move:** where done means that a thing isn't used, say what holds it afterwards.
- **`main` moved under it three times,** slices 033d, 057c and then 051 with 057d. slice-033d's changed the contract, and needed devalbo's yes (ask 209). slice-051's own tool settled 58 files of 59.
- **Three finds of its checks were in another package,** which shares out the workers, and were mended here, by "No leftovers by default".

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                                                  | Who caught it, and when                  | What it cost                               | What would have prevented it                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| As first moved, `lockedWhenBusy` read the clock at every error                                                                              | a case that was there                    | one more commit                            | accepted: the test did its work                                                                                  |
| Nine faults, and then two more in a file's stamp, that no test of mine caught                                                               | cl-vk7 and cl-rp1, reviewing             | two more commits, and their second look    | a step: before a hand-off I plant some of my own in each file I moved, as devalbo's "1 - a" asks for a new check |
| The reason a file is asked before SQLite opens it was left out by the move                                                                  | cl-rp1, reviewing                        | one comment put back                       | a step: after a move, the old file's comments are looked for in the new ones                                     |
| I saw, too late for it to be tried in the candidate, that HELD-01 and HELD-02 would pass with no wait at all: they're from my own slice-033 | me, reading cl-ops1's mend of TROUBLE-04 | nothing yet: they're mended in slice-033d2 | a step, cl-ops1's: a step that waits begins its count at a thing that was seen to happen                         |

## Checks run again

A whole check after each merge of `main`, which is asked. How many in all I didn't keep.

## Each new check, run on the right code first

The fence: it passes on the code as it is, and `fences.test.ts` holds that it fails on an import it forbids.

## Once it's landed

- **What it left for a later slice was put in slice-033d2:** a stale `-wal` beside a new file (my 956).

Done: 2026-12-28.
