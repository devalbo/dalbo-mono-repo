# Who is blocked, shown: a part of slice-042, right after slice-042a

By cl-albo1, 2026-12-29. **An idea, not designed.** What done means is for devalbo to say yes to.

- devalbo, 2026-12-29T16:48:35.088Z: "as part of monitor command, it'd be good to show if a clanker is blocked".

**Apart from slice-042a,** since what's said has to outlive a monitor: with one wake, every wake is the last, and at the end of a night the monitor is over just when devalbo looks (cl-rv1/1044#4). So it needs nothing of the monitor, and the monitor needn't wait for it.

## What done means, for devalbo

- [ ] **`dalbo view clankers` shows who is blocked, on what, and since when,** what waits for devalbo first.
- [ ] **A clanker says so in one command,** with a monitor or without, and its monitor's prompt asks it to.
- [ ] **It's over by itself once what's named is over,** and never shown for good.

## For the design, from its first readers

It was drafted as slice-042a's Design 13, `../slice-042a/reviews/design/plan-draft.sixth.md`.

- **A command of its own,** as `dalbo monitor blocked-on <what> …`, which gives the whole list each time, none given being none. Kept in a file for each clanker, written by it alone, and not in the monitor's. What's named again keeps its first time (cl-vk7/905#3, cl-rv1/1044#7).
- **What can be named, and when each is over:**

  | Named                          | Known by                              | Over                                                                                           |
  | ------------------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
  | an ask                         | `asksStandingOf`, as `view questions` | closed; one put by for later is shown as put by; with no JSON store it's refused               |
  | a message of its own that asks | `stillOwed`                           | nobody still owes it, so declined too; one that's replaced goes on as the one in its place     |
  | a slice, landed, or `building` | `facts/landing`, and its state        | on `main` or on its parent; dropped or stopped, shown as that, since it's what to look at next |
  | a check that's running         | `view checks`                         | the run is over                                                                                |

- **A slice handed off, or signed off,** isn't recorded but as a message's entry, so it's waited for by the message that asked for it, and any answer ends it (cl-ops1/1408#1).
- **`waiting` is what the monitor does, and not the clanker,** who may have a turn from elsewhere. So `LAST DID SOMETHING` and `LAST WROTE ABOUT` stay beside it (cl-ops1/1408#3).
- **`rowBlocked` and `rowUnblocked`** are kinds there are, with nothing that writes them. An ask has no row to name, so they don't do for this; say so in the plan (cl-vk7/905#5).
