# The backlog is work with no place yet, and the roadmap is work, or a theme of it, in the order devalbo would like

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: the second, with devalbo's answer to the first in it; **agreed by devalbo, 2026-12-30T13:51:53.837Z.** No slice of its own yet. It brings together backlog items 251 and 268, and what slices 058, 037 and 046i already have of it.

## In devalbo's words

- 2026-12-30T13:15:45.125Z, to cl-ops1: "i think we need the concept of backlog, which is unplaced work, and roadmap, which is work, or themes, at least, placed in a preferred order - how close are we to that at this point (i.e. do we need a queue for roadmap and some type of data structure for thematically linked slices/subslices?)"
- 2026-12-30T13:48:08.930Z: "if something gets reprioritized in the roadmap, that's a process smell... if the roadmap gets adjusted aside from normal item completion/checkoff and adding items to get back to 5, that's also a process smell; a daily task should also be to try to tie backlog items to themes as well (either existing, or a new) as well as the review existing theme/slice groupings and see if the themes still hold... the results of this exercise should be documented for later analysis; and good find with the roadmap gap... queues should be able to have items removed, and for the roadmap, popping off the head is the ideal removal method; theme isn't simply a slice with subslices... can we tag a slice as a theme?"
- 2026-12-23, to cl-ops1: "can we prioritize slices somehow?"
- 2026-12-26: "how do we store design queue order now?"

## Definition of done

1. **The roadmap is a short queue, five long:** slices or themes, in the order devalbo would like. All other open work is the backlog. How long it is is a setting, five where nothing's said.
2. **It changes in two ordinary ways.** What's finished comes off, best of all from the top; and what's next is added at the end, till there are five again. A finish anywhere else than the top is ordinary too, and is counted by itself.
3. **Any other change is a process smell, let by and counted:** something moved up or down, put in ahead of what's there, taken off unfinished, dropped while it's there, or a sixth added. Each says who asked, when and why, so that it can be looked into.
4. **A theme is a slice tagged `theme`.** It says what a lot of work is for, and isn't built itself. It's placed on the roadmap as a slice is. **It can have a definition of done of its own,** a page attached to it; it's finished when devalbo says that's met, and not by its slices having landed.
5. **Slices and backlog items are tied to a theme, one or more, and can be untied.** That's apart from a slice's parent: a parent is the work it's a part of, and a theme is what it's for.
6. **Each daily looks at the themes, and writes down what it found:** backlog items with no theme are each tied to one, or to a new one, or said to fit none; and each theme there is still holds, or is split, joined or ended, with why. A page a day, kept, in one form, so that they can be looked at together later.
7. **How would we see that it's so?** `dalbo view roadmap` has the five, with how much of each theme has landed, and the smells since the last weekly (devalbo, 2026-12-30T19:17:03.725Z: "managing/updating the roadmap should be a weekly"). `dalbo view backlog` has the rest by theme, those with none first. The table kept by hand in `roadmap.md` goes.
8. **What isn't part of it?** Who does the work, and when: that's the design and build queues. Dates. It stops nothing from being built out of order.

## What it needs of the store

| What it needs                   | Where it is                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| the order                       | slice-067's `queuePlaceMoved`, approved, not built. A queue called `roadmap` is only a word              |
| a slice tagged as a theme       | **there today:** `rowLabelled` goes on any row, and a label is a word of the repo's list. No migration   |
| something finished coming off   | worked out from its state, so no row                                                                     |
| **something taken off by hand** | **missing: a row,** for any queue. On the roadmap each is a smell, so counting them is counting the rows |
| **tied to a theme, and untied** | **missing: two rows,** for a slice or a backlog item alike                                               |
| backlog items that can be tied  | slice-037 makes each a note, which is a row. Till then they're tied by number, on a page                 |

All three rows can go in slice-067's one migration, which isn't built yet.

**By hand till it's built:** the five, the themes and each daily's page are files, in `themes/`.

## Agreed

devalbo, 2026-12-30T13:51:53.837Z: "a theme can have a definition of done as well; add stuff to 67's migration; i am good with these definitions for roadmap, backlog, themes"

**For its design:** `backlog` is a state a slice can be in today, and here it means having no place on the roadmap. The two have to be made one, or one of them called something else.

## Changed since

- 2026-12-30T13:48:08.930Z, devalbo's answer to the first: five long; what's a smell; the daily's part; and a theme isn't only a slice with others under it, so it's tagged, and tied by rows of its own. The first is `reviews/roadmap.idea.first.md`.
- 2026-12-30T13:51:53.837Z, with the yes: a theme can have a definition of done.
