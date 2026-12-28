# slice-047b: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **Its merge, its check, the reading of its commands and devalbo's go went on side by side,** so it landed 52 seconds after its check ended, and 24 minutes after it was handed back.
- **cl-rv1's trial and cl-vk7's own didn't agree on a stop between the stages,** and both looked again. A fault that two readings had passed was found.

## What slowed it

- **It was signed off at 02:48 UTC and landed at 15:18.** It waited for slice-047g, which it conflicted with, and that waited for a poll and the daily.

## My own mistakes

| What I did                                                                                                                | Who caught it, and when | What it cost                                   | What would have prevented it                                    |
| ------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| `progress.py` looked for a waiting suite by words the pool stopped printing with slice-031h2, so it never said one waited | me, as this check ran   | slice-047g's 18 minutes of waiting went unseen | a trial of my own scripts when a landing changes what they read |
