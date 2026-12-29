# Decision guide: missing tests found in a review, sent back together or one by one?

**A decision guide is for a choice that no single threshold settles.** It says who decides, what's already settled, and what to weigh. It isn't a rule, and nobody is sent back for choosing the other way.

**Asked for by devalbo, 2026-12-29T13:40:04.454Z:** "create a "decision guide" for this scenario, since it's not a simple threshold".

## The question

A reviewer is partway through planting faults, and one gets past every test. The code is right, and a test is missing. Does the reviewer tell the builder now, or once every fault has run?

## Who decides

**The reviewer, each time** (devalbo, 2026-12-29T13:15:05.371Z: "i think this is the reviewers call").

## Settled already, so not part of the choice

- **Code that's wrong is sent back at once.** This guide is only for missing tests.
- **A fault on `main` that can lose data** goes to the build coordinator at once.
- **A reviewer's yes waits** till every fault they planted has finished running.
- **A missing test is written before the land,** whichever way it was sent. Only the user lets one be left.

## First, is it a missing test?

A fault that nothing catches may have changed nothing. Print what the program does with the fault in, and compare it with what it does without. If they're the same, there's nothing to send yet.

## What each way gives, and costs

|       | Together, once every fault has run                                               | One by one, as they're found                                               |
| ----- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Gives | one mend, one round of checks, one hand-off                                      | the builder can start straight away, while the review goes on              |
|       | the pattern shows: five gaps may be one kind of test missing                     | an early gap can lead the builder to others like it                        |
|       | every fault runs on the same commit, so the results compare                      | nothing found is lost if the review is interrupted                         |
|       | fewer messages, and fewer polls for the user                                     |                                                                            |
| Costs | the builder hears nothing till the last fault has run                            | each mend can mean another commit, more checks and another hand-off        |
|       | if the reviewer stops partway, nobody else has what was found                    | the commit under review moves, so some faults may have to be planted again |
|       | a gap that shows a wrong design comes late, after more reviewing has built on it | a mend for one gap may be undone by the mend for the next                  |

## What to ask

The first is the one devalbo names, 2026-12-29T13:51:11.189Z: "get clankers to figure this out on their own based on what they're seeing and their assessment of the likelihood of back and forth".

| Ask                                            | Leans to together                                                     | Leans to one by one                         |
| ---------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------- |
| How likely is more back and forth?             | likely: wait, and send it all                                         | unlikely: this looks like the only one      |
| How long till the last fault has run?          | soon                                                                  | long, or not known                          |
| What is the builder doing?                     | other work                                                            | waiting for this review                     |
| Is something waiting on this commit?           | a candidate or another slice is using it, and each change disturbs it | nothing is using it yet                     |
| Do the gaps look alike?                        | yes: one mend may cover them                                          | no: each can be mended by itself            |
| Does the gap point past a test, at the design? | no                                                                    | yes: send that one now, whatever else holds |
| Might the review stop before it's finished?    | no                                                                    | yes                                         |

The answers can point both ways. They aren't counted up: go by the one that costs most if it's got wrong, and say which it was.

**There's a middle way:** send what's been found so far, say that more is coming, and let the builder choose whether to start.

## Whichever is chosen, say so

- **Holding some back:** tell the builder how many so far, that more may come, and what's still running. If the review is interrupted, send what there is.
- **Sending one by one:** say how many faults are still to run, so the builder can choose to wait.
- **Either way:** each finding names the fault, the commit it was planted in, and what a test should have seen.

## An example

**slice-062, 2026-12-29.** 39 faults were planted and four got past, each showing a missing test and no wrong code. Each was sent as it was found, while the slice was on its way into a candidate, and the builder and the landing changed course three times in an hour. By this guide it leaned to together: the commit was in use, and no gap pointed at the design.

## When to look at this again

When a review's retro says that the choice cost something, add it as an example. If the examples all go the same way, it may be a rule after all: ask the user.
