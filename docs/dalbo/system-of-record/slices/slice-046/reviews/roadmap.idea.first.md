# The backlog is work with no place yet, and the roadmap is work, or a theme of it, in the order devalbo would like

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: waiting for devalbo's yes, 2026-12-30 (ask 315). No slice of its own yet. It brings together backlog items 251 and 268, and what slices 058, 037 and 046i already have of it.

## In devalbo's words

- 2026-12-30T13:15:45.125Z, to cl-ops1: "i think we need the concept of backlog, which is unplaced work, and roadmap, which is work, or themes, at least, placed in a preferred order - how close are we to that at this point (i.e. do we need a queue for roadmap and some type of data structure for thematically linked slices/subslices?)"
- 2026-12-23, to cl-ops1: "can we prioritize slices somehow?"
- 2026-12-26: "how do we store design queue order now?"

## Definition of done

1. **What can somebody do then that they can't now?**
   - Put a slice, an idea or a theme before or after another on the roadmap, with one command, saying why.
   - Take it off again, and it's back in the backlog, with nothing lost.
2. **Everything open is in one of the two, and never both:** on the roadmap if it has a place, or is under a theme that has one; in the backlog if not.
3. **A theme is a slice with others under it,** as slice-049 is today, and is placed whole. What's under it follows it, in its own order, unless it's been given a place by itself. A slice can be under its own parent and a theme both.
4. **How would we see that it's so?** `dalbo view roadmap` shows the order, each theme with how much of it has landed; `dalbo view backlog` shows the rest. The table in `roadmap.md` that's kept by hand goes, once the two say the same.
5. **Each move says who asked, when and why,** and the order can be looked at as it was on a day.
6. **What isn't part of it?** Who does the work, and when: the design and build queues are worked out, and this is only what devalbo would like. It stops nothing from being built out of order. Dates. A word or a kind for "theme": nothing asks for one yet.

## How near it is

| What it needs                  | Where it is                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| an order that's kept           | slice-067's `queuePlaceMoved`, approved and not built; a queue called `roadmap` is only a word |
| **taking something off again** | **missing:** a place can be moved, and never taken away. One more kind of row                  |
| a theme with slices under it   | slice-067's `sliceParentAdded`; its commands are slice-058's, not designed                     |
| ideas that can be placed       | slice-037 makes each a note, which is a row, so it can have a place; drafted                   |
| the two views                  | slice-046i has every other queue; these two would be beside them                               |

## Agreed

Not yet.

## Changed since

Nothing.
