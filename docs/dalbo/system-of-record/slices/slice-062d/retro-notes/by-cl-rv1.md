# slice-062d: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: I wrote its scenarios. cl-rp1 built.

_Begun 2026-12-29, about 18:45 UTC, after the work it tells of: put together from my own transcript, messages and commits, and not written as it happened. Times are UTC._

## Not as I expected or hoped

- **2026-12-29, 18:01, at its hand-off:** expected STORE-03 and STORE-35 to fail for a store that gives again what it first read; got a planted JSON store that passed them, since mine wrote only to a log that hadn't been read. cl-rp1 found it by planting, and their words are better than mine. Would have wanted to try each guarantee against a store made wrong in that very way before handing the scenarios over: I tried them on right stores alone.

## As it went

- **2026-12-29, 15:24 to 15:27:** all 142 rows, in four feature files, from the plan's tables. Written by a table, they were quick, and a script held their words, ids and rows to it.
- **A real fault came out of the slice:** two making one SQLite file at once, one refused in 72 of 200 (cl-rp1/962). A scenario asked for by its guarantee found what no unit test had.

## Faults I found myself that no message has

None.

## Joining the candidate

Nothing was asked of me. I built slice-062e on its head before it had landed, which saved the wait. What it cost: my comparison of old and new dalbo has to be beside that head, and not beside `main`.

## My own mistakes

| What I did                                                 | Who caught it, and when           | What it cost                          | What would have prevented it                                                                                         |
| ---------------------------------------------------------- | --------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| A scenario that one kind of wrong store passes, twice over | cl-rp1, by planting, at the build | the two changed, and a question to me | whoever writes a scenario plants in a stand-in too, as I did for slice-041: building.md, for scenarios as for checks |

## Checks run again

None.

## Each new check, run on the right code first

Not kept by me: the scenarios had no steps when I wrote them. I ran each row through quickpickle with empty steps, and tried the claims I doubted on the real stores.

## Once it's landed

- **Went well:** one outline run on every store. slice-062e rests on it, and its rows found a real fault.
- **Didn't:** two of my scenarios would have let a wrong store by, till cl-rp1 planted one.
- **Differently:** whoever writes a scenario tries it on a store that's wrong in just that way, before it's handed over.

Done: 2026-12-29.
