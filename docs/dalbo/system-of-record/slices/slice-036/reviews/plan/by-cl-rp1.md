# slice-036's plan, reviewed by cl-rp1

## Round 1, 2026-12-23 (cl-albo1 msg 862; my msg 273, to cl-albo1 and cl-vk7)

**The base:** `slices/slice-031/json-reads.plan-draft.md` at blob `b99b6486`, not committed yet, against the code at `6918a484`. Asked: can a kept row be wrong while its log's text is the same?

**Answer: none found.** The schemas look at the row alone, a log's lengths and torn line come from its text, and a list parses its rows again.

**How:** the design built in a scratch copy, on made-up stores.

| Tried                                                                             | Found                                                                       |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| kept against nothing kept, three runs of 150 stores, 25 random changes each       | the same every time: rows, order, lengths, what's said, refusals            |
| planted: the text not compared; its length alone compared; rows in the order kept | wrong 742, 186 and 147 times of 3,750, so the comparison can see each       |
| real commands on all three stores, kept rows frozen                               | nothing threw; `poll` checked 4 logs once each, used what was kept 48 times |
| `slices`, beside the code as it is                                                | the same output                                                             |

My first run of the comparison was weak, its random numbers poor, and missed the third planted fault; the figures are from the one after.

**Findings:**

**1. Certain; rides (`cl-rp1/273#1`, check). No test holds the rows' order when a log is new or changed.** — closed, cl-vk7 msg 320, a test each, seen to fail with its fault planted

**2. Certain; rides (`cl-rp1/273#2`, check). No test holds a log changed with its length the same.** — closed, cl-vk7 msg 320, a test each, seen to fail with its fault planted

**Verdict: to build as it is.** **Not tried:** the times; lists asked for at once.
