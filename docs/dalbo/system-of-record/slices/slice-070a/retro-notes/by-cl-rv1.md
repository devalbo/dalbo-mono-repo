# slice-070a: cl-rv1's retro notes

Template: retro-note, version 5, 2026-12-29T14:20Z.

I reviewed its code. Written 2026-12-29 (UTC), at its sign-off and before its landing.

## As it went

- **Signed off at the first reading, with nothing found.** 26 faults planted, all caught.
- **I wrote what I'd try from the plan and contract, before the code was handed over:** 13 things. The review then had its list ready.
- **The hand-off said where to look hardest,** and which of its own tests doesn't catch the fault a reader would expect it to. Both saved looking.
- **Two pieces of work were on one branch,** this and the relay's mend, with two reviewers; each message had to say which it was about.

## Faults I found myself that no message has

none

## Joining the candidate

Not joined yet as this is written.

## My own mistakes

| What I did                                                                                          | Who caught it, and when   | What it cost | What would have prevented it                                              |
| --------------------------------------------------------------------------------------------------- | ------------------------- | ------------ | ------------------------------------------------------------------------- |
| Ran `packages/store-tests` with the unit tests' config, which it hasn't tests for, and got no count | me, as no count was shown | one run      | reading the package's `moon.yml` first; a run with no tests saying loudly |

## Checks run again

`packages/store-tests`, once: the first run was the wrong config, above.

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** <…>
- **Didn't:** <…>
- **Differently:** <…>

Done: <date>.
