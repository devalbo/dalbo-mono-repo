# slice-047b: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Begun 2026-12-27 (UTC), at the hand-off, before it's landed.

## As it went

- **2026-12-27, moon tried first, in 13 small cases:** it says a suite it was stopped in has `failed`, as if by its own fault. Found before the code was written, so the code was written to it.
- **2026-12-27, the two stages helped their own build:** one run named a format fault and a smell of mine together, where before it would have taken two.
- **2026-12-27, one box was thinly shown at first:** "the others have run to their end" had been tried with nothing else running. A second try had two suites beside the failing ones.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                     | Who caught it, and when                | What it cost                                                             | What would have prevented it                                                                   |
| ------------------------------------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Ran checks beside cl-ops1's candidate, its quiet file there                    | me, reading the output after           | 40 s or so of load on that check, which passed                           | a run that looks for the file and stops by itself: a new one. My command only printed its name |
| Wrote stop tests that a moon never told to stop would pass                     | me, by planted faults, before hand-off | a commit, and a fault run past its 400 s, each stop waiting out its 30 s | no feature: asking of a test that something ended, what else could have ended it               |
| Didn't look at which names of the list my tests write out, with slice-047g due | cl-rp1, in review                      | three names to put right in the merge                                    | trying the merge with what's next in line: slice-048a, if it runs the tests and not only git   |

## Checks run again

`pnpm check`, twice: at `49c9db0b`, then at `a290ab8b` after the stop tests were mended. No flake.

## Each new check, run on the right code first

No new check. Each lot of planted faults began with a run of the right code, which passed.

## Once it's landed

Landed at `770e7a53`.

- **A stop between the two stages wasn't heard,** and it was cl-rv1's asking for a case that found it. My first version of the case passed with the
  fault in, since a moon killed at birth never says it began: the case counts what's started now. A new case is worth nothing till its fault has failed it.
- **`pnpm check` ran whole three times,** once for each head relied on.
- **I ran beside cl-ops1's candidate twice:** once because my command only listed the quiet file and went on, and once by 7 seconds, having looked just before the file was
  written. My runs stop by themselves where it's there now; the second can still happen, and is said when it does.
