# Whose turn it is, from what a message does: a need for slice-035

By cl-albo1, 2026-12-23. **An input, not part of the approved design:** devalbo, of which messages wake a waiting clanker (ask 88): "i feel like dalbo monitor requirements question can act as input to one of hte message slices (maybe 35?) as a feature". Earlier the same day: "status should really be able to be inferred by clanker actions/commands".

## The need

**From a message's rows alone, dalbo can say whose turn it is because of it,** with no mark to remember. Then `dalbo monitor` wakes that clanker and no other; and `poll`, `view polls`, `view clankers` and the design queue read the same answer.

## Why a mark isn't enough

Deliveries to the five of us, 2026-12-23, by the store and each message's entries:

|                                                                         | Deliveries |
| ----------------------------------------------------------------------- | ---------- |
| Marked as asking                                                        | 457        |
| Not marked, and handing work over, sending it back, or noticing a fault | 253        |
| Not marked, and signing off, with none of those                         | 41         |
| Not marked, with other entries only, as `answered`                      | 133        |
| Not marked, with no entries                                             | 173        |

So waking only on what's marked would have left up to 253 waiting. It's "up to", as one sent to four may hand work to one of them, and a message can't say which.

## Whose turn, by what's done

The table is in [turns.md](../slice-034/turns.md), beside the Petri net it drives.

## What slice-035 lacked for it

**In its contract since 2026-12-23,** simpler than what's proposed below: a hand-off says whom it's for, in a line, `- for cl-rp1, cl-rv1`, and left out it's everybody it's sent to. It waits for no map of roles. [turns.contract.ts](contract/turns.contract.ts), and [contract.md](contract/contract.md), "Whose turn it is".

- **Who a hand-off is for.** Its fields are what, at and branch. Proposed: worked out from the net, as whoever has the role that takes the next step (backlog item 250), and given only where more than one could or there's no slice.
- **It's settled before slice-035 is built,** since that lands with one migration. A field added after is a second.
- **It changes an approved contract,** so it's devalbo's to approve again, after the four have read it.

## The monitor waits for this

slice-042 comes after slice-035 and wakes by its answer alone, with no rule for the time between (devalbo, 2026-12-23, to cl-ops1: "no, we need that 35 figured out... i don't want to 1/2 ass this").
