# slice-031i: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I read its plan, and reviewed step 1's code; I built none of it. **Written 2026-12-29T19:57Z, after it landed,** from the messages, the reviews and what I remember.

## Not as I expected or hoped

- **2026-12-28, reading the plan:** expected times to be shown; got a design that named scenarios as slower, by numbers from two quiet runs. On a computer that several of us share it would have named ones that weren't. I sent that back, for a better rule. **What I didn't say is what devalbo did a day later:** that a time shouldn't be a gate at all. The parts that judge were built and then taken out.
- **2026-12-29, trying step 1's code:** expected its four parts to be right, as they were for each case the tests had; got 2,276 ms "wanting a core" for a dalbo that had waited for SQLite's lock. A real one on a throwaway store showed it at once.

## As it went

- **2026-12-29T16:47Z to 17:04Z, my findings:** mended by cl-rv1 and signed off in 17 minutes. Each finding had a way to mend it that had been tried.
- **The slice changed hands twice:** cl-rv1 began it, cl-vk7 went on, and cl-rv1 ended it. What was built and what wasn't was written down at the first change.

## Faults I found myself that no message has

- none.

## Joining the candidate

Nothing of mine.

## My own mistakes

| What I did                                                                                                   | Who caught it, and when                                    | What it cost                           | What would have prevented it                                                                                     |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Asked how a slow scenario should be judged, and never whether one should be                                  | devalbo, once it was built                                 | code and tests written, then taken out | a step in the process, in `planning.md` 1 since 2026-12-29: no limit on time but in work that's about time       |
| Looked at step 1 alone, as asked, and said nothing of what happens to a run where its times can't be written | cl-vk7 (910#1, #2), a quarter of an hour after my sign-off | another round                          | accepted: that was cl-vk7's part. I'd tried the same thing for the commands, and could have asked it of the rest |

## Checks run again

None: a reviewer here runs no suite.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** trying real dalbos on a throwaway store, by a file that can be read. It found what the tests hadn't.
- **Didn't:** the plan's judging of times went through three readers. Accepted, with the rule there is now.
- **Differently:** ask of each thing a plan measures what will be done with the number.

Done: 2026-12-29.
