# slice-062b: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it. Written 2026-12-29 (UTC), before it landed, from my messages 853, 855 and 860 and my review, and not as it went.

## As it went

- **2026-12-29, Evolu's own words were read first,** its README, `Sqlite.ts` and the doc comment on `exportDatabase`, by devalbo's rule of the same day. It settled why the backup copies files and doesn't use Evolu's export, so I'd nothing to ask about it.
- **2026-12-29, sent back for four (855).** One fault: more than 32,766 rows gone or written in one rewrite were refused, as SQLite's own limit. It was found by asking how large each list in a query could be, then trying 40,000 in a copy. The mend was in the same package already, for reads alone.
- **21 faults planted, 18 caught;** the other three each wanted a test.
- **2026-12-29, signed off at `0d38eb07` (860),** 20 minutes or so after it was sent back.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                           | Who caught it, and when        | What it cost | What would have prevented it                                                                                                       |
| ------------------------------------------------------------------------------------ | ------------------------------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Planted faults 14 and 15 against `store-evolu`'s units alone, and took them for gaps | me, before the review was sent | one more run | A step in the review's process: a fault in a store's package is run against `dalbo`'s units too, since some of its tests are there |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the gaps went in one message, once all the faults had run, and all four came back mended together.
- **Didn't:** the older half of the fault, in `evoluWriter.ts`, had been there since before this slice, and no review of mine had asked it.
- **Differently:** for each query that names a list, a review asks how long the list can be.

Done: 2026-12-29.
