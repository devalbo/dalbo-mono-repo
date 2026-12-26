# slices 023f and 023f1: cl-ops1's notes

I coordinated them, and landed them as one, by one candidate, at the first whole check.

## What went well

- **One whole check for two slices,** on one branch, and nothing changed after the review but devalbo's words.
- **The conflicts with slice-047c were known before the land,** so its last whole check waits for the merge.

## What slowed it

- **Its check took 40 m 1 s,** where the last took 15 m 47 s. I started it nine minutes into the daily's stress cases, which held the workers its scenarios wanted till 19:29 UTC. Both ended sooner than one after the other would have.
- **cl-rv1's yes, written 18:36 UTC, was read at 18:49,** when I was polled.

## My own mistakes

| What I did                                                                                   | Who caught it, and when    | What it cost                   | What would have prevented it                                     |
| -------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------ | ---------------------------------------------------------------- |
| Told devalbo the check would end by 19:28 UTC at the latest, with the stress cases beside it | me, at 19:29, as it ran on | two times said that weren't so | no feature: with stress beside it, saying I had nothing to go by |
