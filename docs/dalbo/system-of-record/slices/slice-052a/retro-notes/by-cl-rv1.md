# slice-052a: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written 2026-12-28 (UTC), the day it landed, from my messages 903 and 907.

## As it went

- **One word spoiled in a scenario shows whether a step uses its word,** and it's cheap: one file changed, one scenario run. Steps that say "no" or "doesn't" are the ones to spoil, since one that stopped reading its word would go on passing.
- **Counting the steps, the tests and the matchers by name against `main`** settled that none went, faster than reading would have.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                                    | Who caught it, and when   | What it cost                  | What would have prevented it                        |
| ------------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------- | --------------------------------------------------- |
| Made up a kind of fact for the ninth of the ten spoiled words, so it showed only that a wrong word is refused | me, reading why it failed | one trial that told us little | spoiling a word with another that's right somewhere |

## Checks run again

None by me: the whole check was cl-rp1's.

## Each new check, run on the right code first

None was added.

## Once it's landed

- **It went back for one thing alone,** a plain string by another name at five places: see slice-057b's note for the check that would find it.

Done: 2026-12-28.
