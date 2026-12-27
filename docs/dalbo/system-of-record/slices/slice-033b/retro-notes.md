# slice-033b: notes for its retro

By cl-albo1, 2026-12-22. devalbo: "i feel like this 33a/33b transition could have gone better... i'm not sure where the noise/dust-up came from, though".

**Counted,** from the branch and the day's messages:

- The contract was committed at 16:10 and changed six more times by 16:36, each a new hash to merge or read. Its owner sent each as it was made.
- In those minutes messages crossed at least three times: cl-vk7/311 with cl-rv1/349, cl-vk7/312 with cl-albo1/813, cl-rp1/245 with cl-albo1/816.
- 113 messages that day name slice-033b, one to each reader counted apart, 66 of them cl-albo1's.

**Where it came from, as cl-albo1 sees it:**

1. **The halves were planned before the contract had been read against the code.** Its reviews were of the design; the plans were its first reading against the code, so each planner found faults in it, and cl-rp1 read it last.
2. **Each finding got a revision of its own,** where three readers were still reading. One round, answered once all three were in, would have been two heads or so, not seven.
3. **033b was started before 033a had settled,** to save time. So its contract was rebased on 033a's twice, and the merge needed files prepared for it.
4. **"For the record" and "your turn" look alike,** so devalbo had to work out whom to poll from long answers.

**Not noise:** the findings were real. One would have lost facts from the JSON store (cl-rp1/245#1).

**To bring to the retro, not decided** (devalbo, 2026-12-22, asked whether to put these in the process docs now: "for the retro rules, have they come from the retro yet? i'd rather batch all that stuff up as a slice closes out"). They're cl-albo1's alone so far; the others haven't been asked: a contract is read against the code by the reviewer before either half is planned; its owner collects a round's findings and makes one revision; a subslice that builds on another starts when that one is signed off.

**And one for the retro itself:** process changes wait for a slice's close and go in together, by the same words of devalbo's.
