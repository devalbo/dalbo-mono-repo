# 020: Slice management, from hand-off to `main`: what dalbo does

**Status:** Decided (what, not how) · **Date:** 2026-12-05 · **Source:** bfg-mono-repo's
slice-management commands and their planned slices · **Builds on:** 007, 011, 012, 015, 016, 017,
019

The reviewer, 2026-12-05, passing on bfg's brief for one overview of its slice-management commands:
"this came from bfg monorepo agents and should be considered as design documentation for the "WHAT"
of what dalbo can do, not necessarily the how". So this page says **what** dalbo must be able to do
to move a slice from hand-off to `main` as bfg does today and plans to, and where dalbo stands. How
each piece is built is for its own design page.

## Sources

bfg-mono-repo, read 2026-12-05 (paths in that repo):

- **The path:** `docs/work-items.md`, "From inception to `main`", "A hand-off", "A review", "What's
  in progress", "The dailies".
- **The commands:** `docs/checks/README.md`, "Handing off and reviewing: pnpm hand-off, pnpm
  review" and "Building and landing a merge: pnpm candidate, pnpm land".
- **Their plans:** `docs/plans/slice-292-hand-off-tool.md` (hand-off, review),
  `slice-255-merge-as-transaction.md` (candidate, land), `slice-295-candidate-retry.md`,
  `slice-245-live-status.md` (status-set, the live page), `slice-319-status-reports.md` (loadlock,
  `--status` reports).
- **Planned:** `docs/roadmap.md`, slices 302, 313, 314, 319b–d, 325, 326, 327, 328, 329.

## Decided (2026-12-05)

| Question | Answer |
| -------- | ------ |
| dalbo and bfg's commands | **dalbo replaces them.** bfg switches its scripts to dalbo once dalbo does what bfg needs; bfg's docs above are dalbo's requirements. |
| Where the state lives | **dalbo's store is the record, and dalbo also writes the git refs** people and tools look at (a hand-off's pinned head, candidate branches), as views of it. |
| Planned capabilities in scope | **All four groups:** named candidates and chains (313); reviews owed, by reviewer (314); dev focus (328); load and stage locks (325, 327). |
| bfg's slice-329a (its commands onto Optique) | **Goes ahead in bfg; dalbo follows it.** Once 329a lands, its parsers are the spec for those commands' flags in dalbo. |
| Command names | **dalbo's names.** bfg renames its scripts and docs at the switch (`hand-off` → `dalbo handoff`, and so on). |
| bfg's repo files (merge record, flakes, status, history) | **dalbo renders them from the store**: the same files, readable on GitHub and in diffs, never edited by hand. |
| Who's acting | **`--author`, or a session setting**: one way to set it per session or worktree, no environment variable (bfg's `BFG_CLANKER` goes). |
| Who sets the dev focus | **Anyone, signed**: each change a fact, the report saying who set it. |
| bfg's load lock | **Its own capability in dalbo**, beside slots, not folded into them. |
| A mechanical diff (326) | **With the codemods** (`packages/codemods`, 019); a hand-off records its result. |
| A live page | **Yes, drawn from dalbo's contracted reports**, with no writes of its own. |

## The path

```mermaid
stateDiagram-v2
  [*] --> HandedOff: handoff (head pinned, check found, reviews asked)
  HandedOff --> HandedOff: handed off again (pin moves, approvals carry where nothing they read changed)
  HandedOff --> Reviewed: review (verdict, findings, on the pinned head)
  Reviewed --> HandedOff: changes asked, a new head
  Reviewed --> InCandidate: every review asked approves, nothing open
  InCandidate --> InCandidate: retry (only what failed)
  InCandidate --> Passed: full check passes (record written)
  InCandidate --> HandedOff: fails on its code or conflicts
  Passed --> Landed: land (main fast-forwards)
  Landed --> [*]
```

| Step | Store (the record) | Git (views dalbo writes) | Rendered file |
| ---- | ------------------ | ------------------------ | ------------- |
| Hand-off | `handOff` facts; `reviewAsked` per reviewer | `refs/handoff/<branch>` at the pinned head | the status file's hand-offs |
| A head's check | the run, at its commit | (bfg: `refs/notes/checks`) | — |
| Review | `verdict`, `finding` facts | (bfg: `refs/notes/reviews`) | the status file's reviews owed |
| Candidate | merge attempt, stages, verdict | `candidate/<date>-<count>-<attempt>`, `candidate/next` | candidate history |
| Land | landing | `main` fast-forwarded (the maintainer's or the tool's, by policy) | the merge record's row |
| Throughout | agent states, focus, load lock | — | the status file, the live page |

## What it does

Each capability: what bfg's command does, what dalbo has now, and what's missing.

### 1. Hand off a branch

**What:** the sender offers its branch's exact head for review and merging. It's refused on a
detached HEAD or an unclean tree (untracked files included). The head needs its passing quick check,
or for a docs-only branch a formatter check of its changed files; or it's handed off with **checks
still running**, so reviews start meanwhile and the candidate refuses it until the check passes. It
names **the reviews asked**: each owner of what the branch changes as its own, the tool naming any
left out; `--mechanical` asks none but the coordinator. **A stacked branch** counts as its own only
what it changes beyond the branches handed off beneath it. The head is **pinned**; handed off again,
the pin moves, and **an approval carries** to the new head only where nothing its reviewer owns
changed among the branch's own files (so a merge of main carries it); changes asked never carry. It
writes the branch's status entry and prints the hand-off message with the fields the tool knows.

**dalbo has (016 phase 1):** the full head, the passing run at it or `docs-only`, `words`, `tests`,
`mergeNote`, risk, the inferred state, `handoff show` with the diff, areas and whether the branch
moved.

**Missing:** the clean-tree and detached-HEAD refusals; checks still running; reviews asked, with
owners from areas' principals (015) and the omitted named; stacked branches' own files;
`--mechanical`; the pinned ref; approvals carrying across a new head; the printed message.

### 2. Review it

**What:** only a reviewer the hand-off asked, against the pinned head whatever the branch's tip:
approve (with findings that don't block), or ask for changes (findings that do). A reviewer's new
verdict replaces their old one. It updates the reviews owed and prints the verdict's message. A
reviewer may **pass the review on** to another clanker, with why (314).

**dalbo has:** verdicts (`approved`, `changes-requested`, `rejected`) on a commit.

**Missing:** refusing a reviewer not asked; findings as facts and their resolution (016 phase 2);
passing a review on; reviews owed.

### 3. See what's owed

**What (314):** a table by reviewer: each branch, its pinned head, its sender, what to read, how
long it's waited; `--mine` for an idle clanker. The hand-off gives each reviewer what to read.

**dalbo has:** `handoffs`, by hand-off.

**Missing:** what to read per reviewer; the table by reviewer; `--mine` from the session's clanker.

### 4. Build a candidate

**What:** from main's folder, which it never changes. It refuses to **build over a passed candidate
that hasn't landed** (327), unless told to replace it. Then, refusing with its reason at each step:
a clean main; each branch's pinned hand-off, reviews all given and nothing asked or open; each
branch's head check; each branch's **kind and risk** (the sender's and a classifier's, the higher
counting, both kept); commit messages (one line). It builds the merge **as git objects**, one
branch at a time, so a conflict names its branch and files and nothing needs undoing. It lists, to
read, added lines naming old versions. It checks the merge in **a worktree of its own** (named or
default), reinstalling only when a lockfile or `package.json` changed, set up as the repo's
worktrees are. The full check runs there (none for docs-only branches). Once it passes, **a record
commit** goes on top: the row for the merge record, with each branch's ratings, the attempt, what the
cache saved, the time in all, and why earlier attempts failed. It ends with how long each part took.

Planned (313): **every candidate a named branch**, `candidate/<date>-<count>-<attempt>`, kept
always, with a history entry per try (pass or fail); `candidate/next` moved to the merge as soon as
it's staged, so the next work starts on it; told which branches were cut from a merge that won't
land. Then **chains**: a candidate built on a running candidate's merge, and two candidate checks
at once when the load allows.

**dalbo has (011, 012):** attempts, stages and numbering; only handed-off tips taken.

**Missing:** the passed-not-landed refusal and replacing; reviews and findings gating; kind and risk
by classifier; old-version lines; the worktree's install-on-change and set-up; the record commit
and its row; times by part; named candidate branches, history per try, `candidate/next`, chains.

### 5. Retry a candidate

**What (295):** a failed full check reruns only what failed, on the same candidate, as a new
attempt.

**dalbo has:** nothing yet (roadmap Phase 7).

### 6. Land it

**What:** from main's folder, fast-forward `main` to the passed candidate's record commit. Nothing is
staged, so there's no half-merged state.

**dalbo has:** `land`, recording the landing.

**Missing:** the landing named in the rendered merge record, with the tries before it.

### 7. Say what each clanker is doing

**What:** each clanker's state (`idle building quick-running handed-off in-review paused`), its
slice and branch, in the status file in main's folder that every worktree links to; the backlog.
`--status` reports (319): the candidate, what's next with its assigned clankers, by clanker or
`--mine`.

**dalbo has:** `agent set` with the same states, `status`, `roadmap`, `next --agent`.

**Missing:** the status file rendered; reports for the candidate and by clanker.

### 8. Share the machine

**What:** bfg's load lock: lanes (heavy 1, quick 2, e2e 1), load-average limits, tasks at once, the
test runner's worker pool. Planned (325): a candidate starts without waiting for the load to fall,
its locks pass from stage to stage, and only the browser stage waits for load.

**dalbo has:** slots with categories (007), the `run` slot.

**Missing:** **a load lock of its own** (decided above): lanes, load limits, the worker pool, locks
passed from stage to stage, a stage that waits for load.

### 9. Set the focus

**What (328):** a mode saying what's urgent (building by default; hotfix naming the clankers it
favours), set until changed, never inferred. At each stage start the load lock reads it, records
what it saw and judged (the mode, what the stage is about to do, whether it fits), then gives the
stage its priority: **full**, **lowered** (nice 10), **background** (efficiency cores), or
**waits**, from a matrix in the repo. A running stage is never changed mid-flight; stages are kept
short so boundaries come often.

**dalbo has:** nothing yet.

**Missing:** all of it: `focus` facts (anyone, signed), the matrix, the judgement recorded per
stage, priorities applied.

### 10. Records people read

**What:** the merge record (a row per landing: risk ratings, attempts, why), suspected flakes
(017), the status file, candidate and e2e history, and a live page.

**Missing:** rendering each from the store (decided above), and the live page from the reports.

### 11. Supporting checks

- **Classifying a merge** (`merge:classify`: docs-only, kind) and **the merge check** (`merge:check`,
  quick or full): dalbo's `all` and its checks cover the check; the classifier is missing.
- **A mechanical diff** (326): with the codemods (019).
- **Flags read with Optique** (329): dalbo already reads every command's words with Optique; it
  takes bfg's flags from 329a's parsers once that lands.

## The order, proposed

1. **Hand-off and review complete**: 016 phase 2 (reviews asked, findings, carry-over), the pinned
   ref, checks still running, `--mechanical`, reviews owed (314).
2. **The candidate's gates and record**: 327's refusal, kind and risk, the record commit and its
   row, rendered.
3. **Named candidates** (313) and **retry** (295).
4. **The load lock**, then **focus** on top of it (325, 328).
5. **The status file and the live page**, from the reports.
6. **bfg switches**, command by command, its scripts renamed to dalbo's.
7. **Chains of candidates** (313's extension), measured step by step as bfg planned.

## Questions for the reviewer

1. **Who fast-forwards `main` in `land`?** bfg's tool does it, from main's folder; dalbo's rule is
   that agents never write git state. Is `dalbo land` the maintainer's command only (as now), or
   may a clanker run it?
2. ~~**The session setting for `--author`**: per worktree (a file git ignores) or per shell?~~
   **Per shell** (devalbo, 2026-12-05: "it should be set deliberately at some point, not as a
   property of where stuff happens"): an environment variable a clanker sets for its session, and
   every write and run it makes is signed with it. Nothing reads the author from the folder. Built
   as slice-012, which also signs runs, today recorded under the worktree's folder name. With no
   author set, a run is refused too, not recorded unsigned (devalbo, 2026-12-05: "let's refuse for
   now and see if there's friction").
3. **bfg's git notes** (`refs/notes/checks`, `refs/notes/reviews`): written as views too, or
   dropped once the store holds checks and reviews?
