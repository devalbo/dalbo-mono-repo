# 012: Merging safely: only what was handed off, what a merge slot would guard, and what a hand-off should carry

**Status:** Built (the hand-off gate, the merge slot); for review (the hand-off's contents) · **Date:** 2026-12-03 · **Code:** `src/commands/merge/handedOff.ts`,
`src/commands/runSlot.ts` (`withSlot`), `src/commands/merge/candidate.ts` (`mergeSlotOf`) · **User docs:**
[usage.md](../usage.md#merges-candidate-and-land) · **Builds on:** 005, 007, 011

The review of 011 answered its two questions:

| Question | Answer |
| -------- | ------ |
| Should `candidate` refuse a branch with no open hand-off? | **Yes.** Built: section 1. |
| Should a merge attempt hold a slot, as bfg's lock does? | **First work out what a slot would protect.** Section 2 does that. **Then: use general named slots** for concepts like this, formalized as they get used. Built: section 2, "As built". |

Section 3 compares dalbo's hand-off with one that bfg's agents send now.

## 1. Only what was handed off is merged

`dalbo candidate` now checks each branch it's asked to merge before it builds anything. The branch
needs a hand-off (`dalbo handoff`) in this repo, at the commit being merged, and the hand-off must
not have been sent back or rejected.

```mermaid
flowchart LR
  tips["each branch's tip"] --> find{"a hand-off of this branch<br/>whose head is the tip?<br/>(the newest, if several)"}
  find -->|none| refuse1["NOT_HANDED_OFF:<br/>no hand-off at that commit"]
  find -->|found| verdict{"its latest verdict"}
  verdict -->|"changes requested · rejected"| refuse2["NOT_HANDED_OFF:<br/>sent back · rejected"]
  verdict -->|"approved · none yet"| build["build the merge"]
```

- **At that commit.** If the branch moved after its hand-off, what would be merged isn't what was
  handed off, so the candidate is refused until it's handed off again. A head given short
  (`--head e1456c5`) matches the full tip.
- **Not yet reviewed is enough.** bfg's sender hands off and the coordinator merges. A review is
  for the coordinator to ask for, so it isn't required here. A verdict that sends the branch back
  blocks it, until a newer hand-off at the same commit replaces that verdict.
- **On record.** The refusal is the attempt's end, with the tips it read (011). It writes no git
  state.
- **No way around it.** There is no flag to skip the check. A branch merged by hand, outside dalbo,
  needs no hand-off.

## 2. What a merge slot would guard

Slots (007) are for things that can't be shared. So the question is: what do two runs of
`candidate`, or of `land`, share, and what goes wrong when they overlap? This is what the code
does today:

| Shared thing | Two at once | How bad | Guarded today |
| ------------ | ----------- | ------- | ------------- |
| **The merge worktree** (`<main's folder>-merge`, one per main folder) | B checks out its merge in the folder while A's `dalbo all` is still running there. B's check for a clean tree passes, because a check run changes no tracked files. A's check then runs part on A's tree and part on B's. | **A false pass:** A is recorded as passed on code that isn't A's. Also, two `pnpm install` runs in one `node_modules` can corrupt it. | No |
| **`refs/merge/candidate`** (one per repo) | Each attempt moves the ref twice, once to its merge and once to its record. The last write wins. | One attempt's work is silently replaced. `land` still lands only a record commit whose main hasn't moved, so nothing unchecked lands. | Partly: `land`'s checks |
| **`docs/merge-record.md`** in the worktree | A's row is committed in the folder B has just switched. | The record commit can hold the wrong row. | No |
| **The machine** (CPU and memory for `dalbo all`) | Two full checks at once. | Slow. | Yes: `dalbo all` waits for the `run` slot when one is defined (007) |
| **`main`** | Two runs of `land`. | None: the second gets `MAIN_MOVED`, and git locks its own refs. | Yes |
| **Attempt numbers** | Two attempts count the attempts before them at the same moment. | Two attempts with the same number. Cosmetic. | No |

**What needs guarding is the merge worktree, from prepare to record.** The candidate ref and the
record row depend on it. Building the merge happens in git's object store and can run at the same
time as anything else. `land` is already safe.

```mermaid
sequenceDiagram
  participant A as candidate A
  participant W as the merge worktree
  participant B as candidate B
  A->>W: checkout A's merge, install
  A->>W: dalbo all (running)
  B->>W: is it clean? yes: checkout B's merge
  Note over W: A's check now runs on B's tree
  W-->>A: passed
  A->>W: record row, commit: "A passed"
```

**Recommended:** a slot per merge worktree, held from prepare to record.

- **The resource** is named after the folder, `worktree:<folder>`, with one slot. The second
  candidate in a folder waits its turn, first come first served (007), and its stages show the
  wait. A candidate given its own `--worktree` holds a different slot and runs alongside.
- **Held by the candidate's process** (`--pid`), so a killed candidate frees the slot.
- **Plus a compare-and-swap on the ref.** `git update-ref <ref> <new> <old>` moves the candidate
  ref only if it still points where this attempt left it. A run outside dalbo that moved the ref
  then shows up as a refusal instead of an overwrite.
- **One machine's guard.** Slots live in the machine's SQLite store, and so does the merge
  worktree. Clones on two machines don't share a worktree, and git's push decides between them.

**As built (2026-12-03): named slots.** The reviewer asked for general named slots that work like
this can lean on, formalized as they get more use. The store already treated any name as a
resource, and one never defined as a lock. So:

- **`withSlot(ctx, root, {resource, holder, note, onlyIfDefined}, body)`** holds any named slot
  around a piece of work. `dalbo all`'s `run` slot is one use (only once `run` is defined), and the
  merge worktree's is another.
- **`candidate` holds `worktree:<folder>`** from prepare to record, as its process, with the
  attempt's id in the claim's note. The claim, any wait, and the release are slot facts with
  times, so the trace shows them. Building the merge comes before the slot, since it only adds
  objects. The candidate ref moves inside it.
- **`dalbo slots` marks a name that was never defined** as "named only by its claims".
  `dalbo slots set worktree:<folder> 1 --note "…"` formalizes one, and
  `dalbo slots set worktree: 1` the whole category.
- **Categories** (the reviewer's follow-up). A name `<category>:<thing>` is in a category, and
  `dalbo slots set <category>: <n>` defines every resource of it at once. dalbo knows `worktree:`
  (this slot), `schema:` (one agent changing a database's schema and migrations) and `port:` (one
  server per port). Any other prefix becomes a category when it's first used. See
  [coordination.md](../coordination.md#slots-and-locks).
- **Not built:** the compare-and-swap on the ref. With the slot held, only a run outside dalbo can
  move the ref under a candidate.

**Rejected alternatives:**

- **A worktree per attempt.** This needs no slot, but every attempt pays for a fresh install and
  leaves a folder behind.
- **One machine-wide merge lock**, as bfg's is. This serializes candidates that use different
  worktrees and could have run side by side.

## 3. What bfg's hand-offs carry

A hand-off one of bfg's agents sent recently has these parts:

| Part | Example | dalbo's `handOff` |
| ---- | ------- | ---------------- |
| Branch and head | `slice-287-merge-record-cache-figures at e1456c536` | `branch`, `head` |
| The base | `off main at 921e22c94` | — |
| The quick check, on that head | `✓ merge:check --quick: 705 checked (613 from cache), on e1456c536…` | — (dalbo has no quick mode yet; roadmap Phase 4) |
| What it does, other cases | prose | `note` |
| What it affects, and who owns it | `tooling/scripts`, `docs/checks/README.md`, "both mine" | slice `affects` links (005), not on the hand-off |
| Advice for merging it | expected conflicts, what to fix by hand, what merges cleanly with it | `note` |
| Risk, with why | `medium: the merge tool itself, 19 files` | `risk` (low, medium, high), no why |
| Tests | counts, coverage | — |
| Checks along the way | two quick runs failed and were fixed in place, not waived | — (the runs are in the store) |
| Ratchets | `code-smells.approved.json`: one row lowered, none raised | — (approvals are roadmap Phase 2) |
| What's next | slice-290's plan | — |

**Proposed:** have dalbo write the parts it can prove, so the sender writes only the prose.

1. **`base`:** the merge-base with main, recorded by `dalbo handoff`.
2. **`run`:** the newest passing run whose commit is the head. With quick mode, that's the quick
   check. `dalbo handoff` refuses when there's none, unless the sender says why (`--unchecked
   "<why>"`). The trace (011) then links the hand-off to its evidence.
3. **Checks along the way:** the trace already has them. They're this branch's runs that failed
   before the passing one. A hand-off view (`dalbo handoffs --detail`) can list them.
4. **The smells it changed:** the difference in `smell` counts between the base's last run and the
   head's (004).

The prose parts (what it does, advice for merging it, what's next) stay in `note` or go in a
message (006).

## Questions for the reviewer

1. ~~**The merge slot as recommended?**~~ **Decided: general named slots, used here.** Built as
   above. Still open: the compare-and-swap on the ref.
2. **Which of the hand-off's proposed parts to build** (waiting on bfg's written-up workflow), and should a hand-off with no passing run
   at its head be refused?
