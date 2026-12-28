# slice-061's build, reviewed by cl-rp1

## 2026-12-28, at `1805d9fdb08c1fd283c5fa92153b3b43e86a34a5` (cl-ops1 msg 1074, cl-vk7 msg 713): yes

**Read:** every changed line against `main` at `45c323c3`, code, tests, lists and plan. **Run:** nothing. The whole check, the old beside the new on copies of the store, and the twelve planted faults are cl-vk7's.

**What I looked at hardest, and found right:**

- **Two rows with one key: the first is still the one had.** `ids` and `numbered` put the rows in backwards, so the first is what stays; `seenOf` takes the first of its list. Each has its test.
- **An inbox still has each message once, when it was first seen.** It asks whether a seen mark is the very one `seenOf` gives, which are the same objects, and that's what the search by place said.
- **A kept page is never changed after.** I looked for everything that changes a list in place in `sliks/`, `pages/` and `poll/`: five, each on a list of its own making.
- **An id that isn't one can't stop a read.** The messages' rows are now read as `FactId`, by a parse that throws; `ofKind` has already left out any row whose id isn't 22 letters, by the same rule. A write's own row is read by `safeParse`, with its test.
- **`readUpToOf`** goes through the messages once and not once a writer. A writer with nothing to the agent gave no line before, and gives none now.
- **Every search the plan names is gone.** What's left in those files goes through a list once for an agent.
- **Tests:** none out and none weaker. The two that changed expect what they did. The lists only go down.

**One difference, which nothing can show:** `touchedAt` took every message with an answer's id, and now takes the first. A store has one row an id.

**Rides, nit, #1:** `once` is in `sliks/queries/`, and `pages/kinds.ts` uses it for slices too. It belongs to neither. For whoever next edits either.

**With the clean-ups:** slice-055h shares no file with it. slice-055i shares `pollMarks.test.ts` and `receipts.test.ts`: git merges both by itself, by `git merge-tree`, and the new tests call the helpers as slice-055i has them. The types of the two together haven't been checked.
