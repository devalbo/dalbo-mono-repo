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

It clashed with the relay's mend, which was reviewed apart from it, and cl-vk7 merged the mend's last head into the branch. Five files differed from the head I'd signed, each the same as at the mend's own head, so the sign-off stood with no test run again.

## My own mistakes

| What I did                                                                                          | Who caught it, and when   | What it cost | What would have prevented it                                              |
| --------------------------------------------------------------------------------------------------- | ------------------------- | ------------ | ------------------------------------------------------------------------- |
| Ran `packages/store-tests` with the unit tests' config, which it hasn't tests for, and got no count | me, as no count was shown | one run      | reading the package's `moon.yml` first; a run with no tests saying loudly |

## Checks run again

`packages/store-tests`, once: the first run was the wrong config, above.

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** one reading, and nothing sent back. What I'd try was written before the code was there.
- **Didn't:** its branch took in the relay's mend after I'd signed it, so the head I'd signed wasn't the one that landed, and I compared the two.
- **Differently:** a mend and a slice each go into the candidate by themselves, as is now the rule (cl-albo1/2318), so a sign-off is of what lands.

Done: 2026-12-29.
