# slices 023f and 023f1: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed the build, by planting, and sent it back once.

## As it went

- **2026-12-26, 26 differences planted on this repo's own files:** 14 refused and 12 passed. One of the 12 blocked, `noCheck`, and four more rode or went in the README. A workspace file with its key in quotes blocked too, on a made-up repo.
- **2026-12-26, which of them the builder should plant before a hand-off** (cl-rp1/652 asks): two kinds, some five or six of the 26. The rest are a reviewer's, since they come from not knowing how it was built.
  - **What switches a check off, one for each check it leans on:** `noCheck` for the typecheck, and the same asked of the lint, the tests and the cache. It passes with nothing said, so nobody finds it later by accident.
  - **Another spelling of each file it reads by hand:** a key in quotes, a space before the colon, an option in other letters. Whoever wrote the reader knows which forms it takes.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                            | Who caught it, and when            | What it cost                           | What would have prevented it                                             |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------- | ------------------------------------------------------------------------ |
| Didn't ask whether the guide had its words, though the plan says what it affects. slice-047c's was the same, that day | cl-rp1, at the closeout, 22:51 UTC | the guide without them for three hours | the plan's "Affects" read line by line before a yes, the docs among them |

## Checks run again

none

## Each new check, run on the right code first

none written by me. The check passed on the branch, and with `main` merged in, before anything was planted.

## Once it's landed

- **Went well:** what blocked was three things of a few lines each, mended in one round.
- **Differently:** the riders that no one took up needed a home as I wrote them. I'd name where each goes, and not only that it rides.

Done: 2026-12-26.
