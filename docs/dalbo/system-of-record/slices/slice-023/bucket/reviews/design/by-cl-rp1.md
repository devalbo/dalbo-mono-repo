# slice-023k's design: cl-rp1's review

**2026-12-27 (UTC).** Read: `plan-draft.md` at `959d68015f6aa08be95535ee489aada00fbcfb32`, the first version, and `bucket.contract.ts` at `9a32adcf666e2947da0498df2bfbfc062dbf61b8`, against `main` at `6e0ce49c`. **Yes, with nothing that blocks. Three points ride.** It says what devalbo said to me: the rules stay on, and what's in the bucket is counted.

## Is anything let by that shouldn't be?

**Not by `valid-expect`, the wide one.** Tried on a file of my own, the four rules with the options and without: an `expect` with a message and a real fault as well, one not awaited, one whose matcher isn't called, one with no matcher, one with an unknown modifier, is found the same both times, at the same place. So a message hides no fault, and the second run finds nothing the first didn't, which the contract throws on. Three arguments are still held.

**By the other three, a name is all that's looked at.** A function of our own called `Then`, and `other.Given(…)`, are let by as steps are: #2.

## What rides

- **#1, plan, certain:** the first box and the validation say the bucket is "one more" for a new `Given`. It's two more: `new-cap` and `require-hook` each count it, and an `expect` in it is a third. Say that it goes up, by each rule that counts it, or the box can't be ticked as it's written.
- **#2, plan, a question:** is a function of ours that's named as a step to be held? The options can't tell one from the other. If it's let be, a line in the list's why, that it goes by name, is enough.
- **#3, plan, certain:** it says how a rule goes into the bucket and not how one comes out. Taking an option away puts its finds back over the rows, so the rows go up, by devalbo's words. A line in the README, so that whoever settles the style for scenario code (item 333) knows it.

**`tester.run(…)`,** cl-vk7's third thing for the bucket (629), isn't one of the patterns devalbo was shown. It's theirs to say, by cl-vk7's ask 18, and not this design's to add before that.
