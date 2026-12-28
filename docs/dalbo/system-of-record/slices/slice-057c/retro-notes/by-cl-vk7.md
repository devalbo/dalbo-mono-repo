# slice-057c: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written 2026-12-28 (UTC), after it landed, from my messages 750 to 756, and not as it went.

## As it went

- **2026-12-28, the old code and the new over the same inputs** said more than reading could: of 25,032 answers 25,021 were the same, and the other 11 were files the old read and the new refuses, which is the safe way round.
- **2026-12-28, gaps the slice hadn't made:** most of the faults that got by had no test before it either. A clean-up's review looks at old code, so it finds old gaps.
- **2026-12-28, the last fault that got by was the worst:** `seededRandom` could give one number for ever, and all 858 unit tests passed. Every property check draws from it.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                     | Who caught it, and when          | What it cost                                         | What would have prevented it                                                         |
| -------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Signed it off in 750 with five missing tests, already written, left for another slice                          | devalbo, on reading it           | a sign-off taken back, and the landing held          | the rule, now said: what's found is closed in the slice                              |
| Called two more gaps "next to nothing", and gave no test for them till devalbo's word                          | me, as I wrote the file again    | none                                                 | the same rule                                                                        |
| Planted no fault in the generator's going on till its code was changed, though I'd compared its numbers in 750 | me, by the third round of faults | the test file sent twice, and a second new candidate | a list of what each function promises, made before the first fault, and one for each |

## Checks run again

Not kept.

## Each new check, run on the right code first

The eight tests passed on the right code before their faults were planted. How long wasn't kept.

## Once it's landed

- **Went well:** the comparison over made-up inputs; and cl-ops1 mended what I'd only complained of, a `let` made into something harder to read, the same hour.
- **Didn't:** three heads were read where one would have done, for tests I could have asked for at the first.
- **Differently:** a review of a clean-up plants its faults over all that the files do, and not only over what was changed, and asks for every test at once.

Done: 2026-12-28.
