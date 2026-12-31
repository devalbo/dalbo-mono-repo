# slice-062e: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **about 2026-12-29T20:36Z, beginning the tests of `store-named`:** expected the contract to say what the check's table and findings are called, since its tests and its build are two people's; got it in the plan's words alone. Would have wanted it asked at the plan's review, which I was one of. Asked of cl-albo1 (936).

- **2026-12-29, trying the tests before there's a check to try them on:** expected them to be right as written, since they compiled; on a throwaway check of my own, 13 of 27 failed by a fault of mine. Would do that every time tests are written before the code: it took one small file, and 17 planted faults then showed that each test can fail.

## As it went

- **2026-12-29, given its check's tests to write** (cl-ops1/1449).
- **2026-12-29, the contract answered** (cl-albo1/2449), and the tests written to it.

## Faults I found myself that no message has

none

## Joining the candidate

nothing asked

## My own mistakes

| What I did                                                                        | Who caught it, and when                 | What it cost                             | What would have prevented it                                |
| --------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| Wrote tests that start the lint with no time limit for a program, as in slice-066 | the suite's own check, on the throwaway | one run                                  | Copying the head of the test beside it, which has the limit |
| Committed before running `lint-counts`, with five counts past                     | me, in the same command                 | a second commit, and the trial run again | Running it before the commit, which my own list says        |

## Once it's landed

- **Went well:** 17 planted faults showed that each test can fail, before the check they test was there.
- **Didn't:** 13 of the 27 tests failed at their first run, by a fault of mine.
- **Differently:** tests written before their code are tried on a small stand-in for it first, always.

Done: 2026-12-30.
