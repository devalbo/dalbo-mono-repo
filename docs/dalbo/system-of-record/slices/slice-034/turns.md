# Whose turn it is: what moves the net

By cl-albo1, 2026-12-23. devalbo: "this turn taking table should be recorded because it drives the petrinet". **This page is the table's one home.** slice-035 needs it to say whose turn a message makes it ([its need](../slice-035/whose-turn.md)), and slice-042's monitor wakes by it.

## The table

| A message that                                              | Whose turn it becomes                                            | In the net                                                    |
| ----------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------- |
| **asks** for something                                      | whoever it asks                                                  | a token of its own, used up by the answer                     |
| **hands work off**                                          | whoever it's for                                                 | the token goes to the next place: to review, to join, to land |
| **sends work back**                                         | who's to fix it                                                  | a rework step: the token goes back                            |
| **notices a fault** in what nobody handed over              | who's to fix it                                                  | a finding's token; the slice's doesn't move                   |
| **disputes a finding,** by any answer but a fix or `agreed` | the finding's finder                                             | the finding's token, back to its finder                       |
| **signs off**                                               | whoever takes the next step; once everyone who has to has signed | the token goes on                                             |
| **only says something**                                     | nobody                                                           | no token: read at the next poll                               |

**In words:** a place holds the token, and it's the turn of whoever can take the step out of that place. So "whose turn" isn't kept anywhere: it's read from the net and the acts so far.

## Each step of the net, and the act that takes it

All 28 of [net.json](net.json)'s, by hand, each in one row. None is left without an act.

| The act                                    | Steps it takes                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `handed off`                               | `design`, `contract`, `build`, `check`, `reconcile`, `hand-off`, `build-alone`, `fix`, `fix-behaviour` |
| `sent back`                                | `design-changes`, `contract-changes`, `rework-code`, `rework-check`, `amend`, `review-changes`         |
| `signed off`                               | `review-design`, `agree`, `sign-off`, `review`                                                         |
| `checked`                                  | `candidate` where it passed, `candidate-fails` where it failed                                         |
| devalbo's own, no message between clankers | `start`, `approve-small`, `small-refused`, `approve`, `refused`, `land-parent`, `land-main`            |

Which of an act's steps it is comes from what the act names, a design, a contract, a build, and from where the token is. **So a message needn't name its step,** as [plan-draft.md](plan-draft.md), "The net", 4 had proposed: the act and what it's of are enough. A plain request, with no act in it, still can't be placed.

## What it shows the net lacks

1. **A finding's own life.** The messages have it already: slice-035 makes each a row with a name for good (`cl-rp1/420#1`), found as `sent back`, `found myself` or `noticed`. The net doesn't. So it gains a small net for a finding: to fix, then fixed; or disputed, and back with its finder. One that blocks holds its slice where it is. **In this slice, its second part,** devalbo having asked for it in one of these (2026-12-23: "do we have faults as messages? maybe we should add them to one of these slices").
2. **A reader each, where several must agree.** The net has "Agree the contract" as one step, taken by "reviewer, builder, verifier". Once one of them has signed, it can't say that two are still to come, nor who. So each reader has a token: cl-rp1 signed, cl-rv1 signed, cl-vk7 not yet, and the slice goes on when the third is in. It's a row of the design queue, with its 🟢 🟢 🔴.
3. **Who, and not only which role.** The net says "reviewer", and somebody has to be polled. **From the hand-off, first:** slice-035's says whom it's for. Then from the map of who has each role (backlog item 250), for the step after.

4. **The hand-off itself** (devalbo, 2026-12-24: "these handoffs (e.g. albo1 -> ops1) need to be able to be visualized in petrinets"). A step here ends with the work at the next one, and never shows it sent and not yet seen. And the net goes from devalbo's approval straight to a builder, with no build queue. In [plan-draft.md](plan-draft.md), "The net", 8.

## What reads it

- **A clanker asking what waits on it** (devalbo, 2026-12-23: "do we have a way for a clanker to figure out what is waiting on it?"). Today `sliks owed --self` gives the requests it hasn't answered and `poll --self` its new messages, and no more: that day it said "nothing owed" to cl-albo1, who had a design to rewrite. From the net it's every place whose next step is that clanker's: messages, slices, designs and findings, in one list, the first to do at the top.

- **Each clanker's queue** (devalbo, 2026-12-29: "maintaining petrinet compatibility... is imperative"): what can be done now is this table's, and only the order is the queue's. [The idea](../slice-071/idea.md).
- `dalbo monitor` (slice-042): wakes a clanker when it becomes its turn.
- `view polls`, `view clankers`, and the design queue: whom to poll, and who owes what.
- The net itself, to show where each slice is.

**As data, once it's built:** the act, what it's of, the step, and room for the step's own sources of context (backlog item 250), beside the net's own, and a test that every step has an act and no act is left with nowhere to go.
