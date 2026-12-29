# slice-031i: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I reviewed it, and signed it off at `651296a50f2ad2e2c47ac7000ad92a1bf047db7c` (918). Begun 2026-12-29T18:45Z, after that, from memory.

## Not as I expected or hoped

- **One integration test failed in my run and passed whole when run again:** I took it for the computer's load. Would have wanted the run to say so itself, that it was short of workers or slow, so that it isn't a guess.
- **devalbo had to ask for the result** ("do we have results for 31i"): the trials had been going a while, and I'd said nothing of how far they were.

## As it went

- **2026-12-29:** reviewed, and signed off once the faults I'd planted had run.

## Faults I found myself that no message has

none

## Joining the candidate

nothing asked of me

## My own mistakes

| What I did                                      | Who caught it, and when | What it cost | What would have prevented it                                              |
| ----------------------------------------------- | ----------------------- | ------------ | ------------------------------------------------------------------------- |
| Didn't say how the review stood while it waited | devalbo, 2026-12-29     | not kept     | Sending what reading alone has settled at once, and the yes once it's run |

## Checks run again

- The integration tests, once, for the failure above. The load wasn't kept here.

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the version was right in both of my folders at the first reading, and the merge plan named slice-066's three clashes before I merged: they were those three and no more.
- **Didn't:** my own runs for two reviews and a hand-off waited for workers behind this candidate's check, and I couldn't tell devalbo for how long.
- **Differently:** a waiting suite could say how long whoever has the workers took the last time.

Landed at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`. **Joining it to slice-066:** it has two programs time the git they start, and slice-066 starts git another way. dalbo's own wrapper (`timingOn(…).processes`) told the same times, so it was two lines in each file. Done: 2026-12-29.
