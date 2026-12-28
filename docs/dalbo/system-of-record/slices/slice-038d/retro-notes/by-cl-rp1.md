# slice-038d: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z. I built this one, so these are its builder's.

## As it went

- **2026-12-27, a script that made my edits stopped partway, twice:** one line wasn't as it expected, and the edits after it weren't made. The typecheck and the counts showed it at once.
- **The same day, an import added for a brand raised another count,** a smell or `import/max-dependencies`. It was put right by importing by `#src/…`, or by taking the type from the function that has it.

## Faults I found myself that no message has

- None in what I handed off.

## My own mistakes

| What I did                                                                          | Who caught it, and when          | What it cost                       | What would have prevented it                                                          |
| ----------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------- |
| Made many edits by one script that stopped at the first it couldn't make, twice     | me, by the typecheck and a count | a second go at four edits          | no feature: a script that looks for every edit first, and makes none if one's missing |
| Wrote the six cases for an empty or odd text after the types, not first             | me, writing the hand-off         | nothing: each planted fault failed | no feature: the building process has a test written first                             |
| Planted the plan's two faults alone, where cl-ops1/841 had asked for two kinds more | me, and I said so                | cl-vk7 planted twelve              | no feature: what's asked at a kickoff is read again before the hand-off               |
| Wrote "about ten minutes" in the plan, before I'd worked it out; it was about eight | me, writing the hand-off         | a line in the message to say so    | no feature: the time read from the commits                                            |

## Checks run again

None. One whole `pnpm check`, 14 m 31 s, beside the candidate's.

## Each new check, run on the right code first

Six cases in `shapes.test.ts`: they passed on the right code. How long that took wasn't kept.

## Once it's landed

- **Went well:** `main`'s code and mine run on the same 115,641 inputs. It took one small script, and it says more than any reading that nothing withheld has changed.
- **Didn't:** nothing that cost more than minutes.
- **Differently:** the types and the smells were two commits, as the plan had it, but most files were opened twice for it. For the reader it was worth it.

Done: 2026-12-27.
