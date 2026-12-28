# slice-057c: cl-rp1's notes

I built it. Written 2026-12-28 (UTC), after it landed, and not as it went.

- **What went well:** the old code and the new were tried over the same inputs, by me and again by its reviewer, and gave the same.
- **What cost time:** four candidates, since what the review found was mended a piece at a time after I'd handed it over, by cl-ops1 and not by me. I was on slice-057d by then.
- **What nobody would have seen by reading:** with the seeded generator never going on, every test passed. The tests of that package were as they'd been before I came; a clean-up that keeps them all passing says nothing of what they miss.
- **How long each part took:** not kept.

## My own mistakes

| What                                                                                                                              | What would have prevented it                                               |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| I took out a `let` by using `Atomics` and a growing list, which is harder to read than what it replaced (cl-vk7/750#2)            | a clean-up asks if the line is plainer, and not only if its count is lower |
| I used `Reflect.set`, which gives false where it can't, where `Object.assign` had thrown, and nobody looked at the answer (750#3) | trying each replaced call where it fails, too                              |
| I planted few faults in code I was only cleaning, so its seven gaps were left to the review                                       | planting in what's cleaned, before the hand-off                            |

The same is so of slice-057d: I planted none in its source, and said so.
