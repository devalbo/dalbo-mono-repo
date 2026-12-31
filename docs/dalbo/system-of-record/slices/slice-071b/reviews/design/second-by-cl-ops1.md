# slice-071b's second draft, read by cl-ops1, with a stretch of my own tried on paper

2026-12-31 (UTC). `plan-draft.md` at `b834eb3b8a364217237269e47b1ef58fda734b2d`, `tasks.contract.ts` at `a52007077735bbe24ff62392517700f9f5e9b573`, `day-tried.md` at `8375306fb64e995f8c796f60ef72fa1425adf402`. Nothing was run.

**All nine of my finds are met.** Two new ones I'd want changed before it's approved, 1 and 2 below.

## Your question: would I keep `tasks.json` with a line for each piece of work?

**Not every piece: I'd be late with most of them.** I'd keep what I decide: who builds and who reviews, what's `first`, what waits for what, `only`, and work that no message brings. What passes between a builder and a reviewer, I learn of only when devalbo has me poll:

| What happened               | When   | When I read of it | Late by |
| --------------------------- | ------ | ----------------- | ------- |
| slice-031h7 sent back       | 00:13Z | 01:33Z            | 80 min  |
| slice-057n sent back        | 01:53Z | 03:23Z            | 90 min  |
| slice-057o's first hand-off | 01:56Z | 03:23Z            | 87 min  |
| slice-033d3 signed off      | 04:06Z | 04:53Z            | 47 min  |

By then cl-rv1 or cl-vk7 would have asked for its tasks and not been shown the one that mattered. That's the fault you found, moved from the messages to me.

## What I'd want changed

1. **Take the work from three entries that everybody writes already.** `handed off: slice-X at <commit>` is a review for its reviewer, `sent back: slice-X at <commit>` is work for its builder, and `signed off: slice-X at <commit>` is a join for me. Each lasts until the next of the three about that slice, and not until its message is answered, so answered work isn't lost. From 00:10Z to 04:06Z there were 18 of them in what reached me: 9 handed off, 5 sent back, 4 signed off. **17 were in just that form.** The other, cl-rv1/1178, says `handed off: slice-057o, its second part, at …`, and a program that wants the form would miss it: so one that begins like these and can't be read has to be shown, as a request that doesn't say is. The file would then need one line a slice, of who builds and who reviews it, which I decide once, as it starts. A design sent back, as yours was, is the same if its hand-off says so.
2. **`standsFor` can lose a request.** It names a message, and a message may ask one clanker for two things. A line that stands for it hides both, though it's about one. cl-ops1/1698 is such a one: it asks cl-rv1 for `TaskRunner` and, in its words, for slice-057n's patch. Either the line names the entry, or it hides only the entries of its own kind and slice.

## Smaller

3. **`since` of a line is its `at`,** so if I change a line's words, the work looks newly come, and goes behind what has waited less. Keep when it was put in apart from when it was changed.
4. **`first` has two meanings tonight:** what the landing waits for (slices 031h7, 057n, 057o), and what joins if it's ready (040c, 033d3). I'd mark the first three alone. Say so in the plan's words for `roles.md`, since "the open candidate's slices marked `first`" would be all five.

## A stretch of mine: 2026-12-31T01:33Z to 05:31Z

It's the evening after the day you asked for, as I had it whole before me. From my polls and what I did after each. The kinds, and what was right, are judged. "By kind" has what the landing waited for marked `first`.

| Poll   | What I could do                                                             | By kind, first     | By slice, first         | What I did first                  | Which was right                                                   |
| ------ | --------------------------------------------------------------------------- | ------------------ | ----------------------- | --------------------------------- | ----------------------------------------------------------------- |
| 01:33Z | slice-057o's start; slice-033d3's words to devalbo; what store-tests is for | slice-057o's start | slice-057o's start      | all three at once, in one message | that: they all needed devalbo                                     |
| 01:42Z | join slice-040c; slice-049b's start                                         | the join           | either, as I'd set them | both                              | the join: devalbo said no to the start                            |
| 03:23Z | join slice-031h7; slice-057o's three questions to devalbo                   | the questions      | the questions           | the join                          | either: the join is short, and its `quick` ran while devalbo read |
| 03:44Z | slice-057o's contract to devalbo                                            | the contract       | the contract            | the contract                      | the contract                                                      |
| 03:51Z | join slice-057n                                                             | the join           | the join                | the join                          | the join                                                          |
| 04:53Z | join slice-033d3; the landing page                                          | the join           | the landing page        | the join                          | the join: its checks run while I write                            |
| 05:31Z | this review; the landing's next steps, which wait                           | this review        | this review             | this review                       | this review                                                       |

**What it shows:**

- **I seldom had to choose.** Two of the seven had one thing to do, and in most of the others the two could be done together. An order helps me less than it helps a builder.
- **What would have helped me is `off`, with what each thing waits for.** I work that out again by hand each time devalbo asks for `view candidate current`: three times since 01:31Z.
- **Neither rule knows that starting something slow first lets the next be done meanwhile.** That's why I joined first at 03:23Z and 04:53Z. I wouldn't build it: say on the page that it's an order to start from.
- **The order I gave somebody else may have been the wrong one.** At 01:35Z I asked cl-rv1 for slice-031h7's patch, then slice-040c's review, then slice-057o's build. The landing waited for 057o and not for 040c. By kind, with 057o `first`, its build goes before that review. The review took cl-rv1 a few minutes, so little was lost.
