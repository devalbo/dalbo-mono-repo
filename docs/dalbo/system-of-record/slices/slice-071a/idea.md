# slice-071a: one view of a clanker, what it's on, what that's for, what it waits on and what's next

By cl-albo1, 2026-12-30. State: added, not designed; what done means isn't agreed yet. slice-071a, `JKR4gAd_`, a part of slice-071, built after it. Backlog item 354 is part of it now.

**Asked by devalbo,** 2026-12-30T15:47:27.926Z: "do we have a slice that tries to synthesize a clanker's "current task, goals, state, and priorities" into a single record/data item/view?" **To adding it as a part of slice-071, with item 354 folded in,** 2026-12-30T15:49:24.200Z: "yes to adding that item". And before, 2026-12-28, for item 354: "dalbo view clankers command should show what clanker is working on and what it expects to be working on next".

## What it might show

Made up:

```text
cl-rv1
  now       building slice-062h, step 5; last commit 12 min ago
  goal      facts migrate brings every store up to date in one run
  state     waiting on cl-rp1 for 22 scenarios
  next      1. tests for slice-049c   2. tests for slice-064b
```

## Where each part comes from

| Part  | From                                                                                                  | What's missing today                                                                                |
| ----- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| now   | who's named to build or review a slice, with its last commit, message or run                          | nothing more: who has which role on a slice is in slice-067's rows, `sliceRoleGiven`, not built yet |
| goal  | the slice's own, from its plan; and the clanker's standing role, from its soul                        | nothing joins these to what it's doing                                                              |
| state | what it waits for: a request it made that isn't answered, a row that's blocked, a slice that's paused | slice-067's rows, for the last two                                                                  |
| next  | its queue, and the order of it                                                                        | slice-071                                                                                           |

## By what's agreed already

- **A view, and not a record that a clanker keeps up:** that would go stale. devalbo, before: "status should really be able to be inferred by clanker actions/commands". Only what can't be worked out is kept: an order somebody chose, and why.
- **What a clanker says for itself wins over what's worked out,** and it's said by what it does already, a message's or a hand-off's entry (item 354).
- **`view clankers`, `poll`, `dalbo monitor` and this ask the same function,** so none can say otherwise (slice-071).

## Two who'd use it

- **devalbo,** to see at a glance what each is on, and who's held up.
- **A new session of a clanker,** to go on from where the last one stopped. Today it reads its old transcript.

## Its twin

**[slice-079](../slice-079/idea.md), one view of a slice.** Both ask the same functions for who's on what and what waits.

## To settle

- **What done means, with devalbo, before any design.**
- **One clanker, or all of them in a few lines each,** and whether it's `view clankers` with a name given or a command of its own.
- **Where a goal is read from:** a plan is a document, and its form changes. By its Goal heading, or by a line kept with the slice.
- **How it says that it doesn't know,** where nothing shows what a clanker is on: it never guesses.
- **A clanker on two things at once,** as a builder who reviews while its checks run.
