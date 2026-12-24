# slice-045b: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written after it landed, from the commits, the checks' own output and my messages.

## As it went

- **2026-12-24, the whole check was started four times before the hand-off's head was right:**
  - at `dd36f238`, failed on test R11, a fault on `main` since the relay was written: it said it was there before it listened for a stop. Mended here;
  - at `60bcdfc6`, stopped at 4 s by lint;
  - at `cf7454d4`, passed, 7 m 23 s. This is the head that landed;
  - at `3ce0cd07`, passed, 18 m 48 s, with a candidate's check beside it holding the workers.
- **The fourth wasn't needed for the landing.** The candidate was made from `cf7454d4` at 17:33 UTC, while cl-ops1/663 asked for one more fix to a later head. I found that out from `main` at 17:48. What came after is three files, at `4bc40b8a`.

## Faults I found myself that no message has

none: the relay's is in cl-rv1/604.

## My own mistakes

| What I did                                                                                         | Who caught it, and when                               | What it cost                              | What would have prevented it                                                       |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------- |
| Committed the relay's mend with its test and the types run, and not the lint                       | the second whole check, at 4 s                        | one check begun for nothing, and a commit | `pnpm quick`, or the quick checks, as one habit before each commit                 |
| Committed with `code-smells` failing, since the commit didn't wait on the checks                   | me, reading what they printed                         | one more commit                           | the commit made only if the checks pass, which I've done since                     |
| Wrote a `string` as `Parameters<typeof basename>[0]`, and as `ReturnType<typeof join>` in the test | cl-ops1, reading the diff (cl-ops1/663); the test, me | another round of the checks               | a new one: `naked-types` can't see a plain type borrowed from a library's function |
| Gave 41.7 s for a test in cl-rv1/602 from a report eight days old, without its date                | me, afterwards                                        | a correction (cl-rv1/603)                 | no feature: a number is given with its report's date                               |

## Checks run again

None with nothing changed.

## Each new check, run on the right code first

`built.test.ts` passed on the right code each time; how long the first run took wasn't kept. 16 s in the whole check of `cf7454d4`.

## Once it's landed

- **Went well:** faults planted in my own slice before the hand-off, 15 of 15 caught; and a flaky test looked into, not run again till it passed.
- **Didn't:** two heads in hand at once, one landing and one still being mended, and nobody saying which.
- **Differently:** once a head is signed, leave it alone, and put what's found after it in a branch of its own.

Done: 2026-12-24.
