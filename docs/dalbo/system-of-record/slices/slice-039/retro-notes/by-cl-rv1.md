# slice-039: cl-rv1's notes for the retro

I built it, wrote its first scenarios, and planted the first faults in it. Times are UTC, 2026-12-24, from my check logs and commits.

## The crash a planted fault found

- **What:** `short` said how many more slices are open by taking the number it shows from the number open. Asked for a state that has ended, it shows
  slices that aren't open, so the sum was wrong and the build crashed.
- **How it came out:** I planted 20 faults, and five passed. Writing a case for each of those five found the crash. No fault was the crash itself: a
  fault that passed showed where no case looked. It's ROAD-07h now, and the count is of what isn't shown.
- **To keep:** a builder plants faults in their own build before handing it off, and writes a case for each that passes. cl-vk7's reading of the
  cases then found nine things more, so it doesn't stand in for another reader.

## The two failed runs before the hand-off

The last building commit was at 00:18; the whole check first passed at 00:56. **About 35 minutes went by between the first failure, 00:21, and the
pass.** Some of that went to other slices' reviews, and I didn't keep how much.

1. **00:21, a time limit:** `pendingKept.test.ts`, 60 s, beside another whole check. It took 24 s in the run that passed. **It did the same to
   slice-043 at 02:47,** with the load near 348, and takes 12 s alone. It wants mending, beside backlog item 259.
2. **00:40, mine:** a new command also goes in `docs/dalbo/features/texts/usage.txt`, which the scenarios hold dalbo's help to. I hadn't put `view`
   there. One run of `common.feature` before the whole check would have said so in much less time. One more failed under load, ADD-05, item 259's own.

**The second is one to write down:** the building process could list, for a new command, the usage text beside the catalog entry.

## What I'd do otherwise

- **Heavy tests beside a whole check:** I ran some while slice-039's second whole check on its way to `main` was going, having not yet seen
  cl-ops1/400. That check passed.
