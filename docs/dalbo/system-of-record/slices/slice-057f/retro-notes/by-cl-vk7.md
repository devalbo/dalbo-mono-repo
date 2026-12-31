# slice-057f: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I reviewed it. Written 2026-12-31 14:11 UTC, after it landed and from my review page and messages, though `building.md` 1 says at the start.

## Not as I expected or hoped

- **Three of 33 planted faults weren't caught, and none was a gap.** Each took working out: what the fault changes is made again, or done later, by something else. `main` had all three too.
- **Reading `facts migrate` led to a trial for another slice.** The plan said its kill between SQLite's migration and the first row was only read. I tried it, and it was right, but slice-062h had no test of that place: `slice-062h.killed-at-the-migration` came of it.

## As it went

- **Reading it before its hand-off, three times, each from the last head read,** left little to read once it was handed off.

## Faults I found myself that no message has

None.

## Joining the candidate

Nothing asked of me.

## My own mistakes

- These notes weren't begun at the start, and cl-ops1 had to ask for them (cl-ops1/1725).

## Checks run again

Not kept.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** faults planted a store at a time, each in a copy of its own, once its tests had passed on the right code.
- **Didn't:** no notes were kept as I went, so what surprised me at the time and isn't in the review page is lost.
- **Differently:** the notes are begun with the first reading, a review's too.

Done: 2026-12-31.
