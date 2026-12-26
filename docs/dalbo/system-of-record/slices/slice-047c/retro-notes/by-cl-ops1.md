# slice-047c: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **`brand-names` found a real one the day it was merged:** slice-023f and the preset each had a brand of one name, and neither builder could have seen it alone.
- **The check ran while the last two yeses were awaited,** and took 16 m 7 s, as guessed.

## What slowed it

- **It waited 20 minutes, passed and not landed,** from 21:09 to 21:29 UTC, for messages to be read: cl-rv1's yes had been written at 20:57, and cl-rp1 hadn't been polled.

## My own mistakes

| What I did                                                                                                  | Who caught it, and when | What it cost                                                     | What would have prevented it                                                  |
| ----------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Read slice-023h as ready for a builder once this landed, and only then saw its list of checkers lacks three | me, at the land         | slice-023h goes back to its design now, and not two hours sooner | a plan's list held to `main`'s by a test, as slice-047a does for `pnpm check` |
