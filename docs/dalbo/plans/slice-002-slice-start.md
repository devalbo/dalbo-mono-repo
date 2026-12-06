# slice-002: slice start and plan approval, with roles

Branch `slice-002-slice-start`. Built by clanker-d-albo-1, decided by devalbo.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: a draft, 2026-12-06, for the interview. Not approved.**

## Why this slice

slice-001 left a slice's beginning by hand: the maintainer makes the branch, the clanker writes
and commits the plan, and approval is the maintainer's words quoted in the plan (the lifecycle's
"What's by hand" table). This slice gives dalbo the beginning: `slice start` makes the branch and
the plan's first commit, and `slice approve` ties approval to the plan's git hash, so `building`
means an approved plan (devalbo, 2026-12-05: "the plan should be created on the branch with the
slice command as well"; plan approval goes "with slice start").

## Decided before this plan

Carried from slice-001's plan ("Interview: how a slice begins", "A plan from anywhere", "Add and
start, apart") and the subslice scenarios, each answer devalbo's:

| Question                         | Answer                                                                                                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| What is an approval tied to?     | The plan file's git blob hash, as committed at the slice branch's head; refused while the file has uncommitted changes                                             |
| What does approval change?       | A new state, `approved`, between `planned` and `building`                                                                                                          |
| Plan edited after approval?      | Flag and block: it stays `approved`, shown as changed, and `building` is refused until it's approved again                                                         |
| Who approves?                    | Holders of a role (`approver`). Roles start being enforced here                                                                                                    |
| Who grants the first role?       | The first grant in a store with no role facts is free; after that, only a holder grants ("first role grant can be locked down later")                              |
| Where does a plan come from?     | A file only, for now ("plan only comes from file for now")                                                                                                         |
| What must the file be?           | The plan template, with its title filled in ("plan should come from a template with a filled out title")                                                           |
| May dalbo write git?             | For the branch and its first commit only ("writing to git for initial plan/commit is OK, it shouldn't be impacting existing work"); otherwise refs and notes (R19) |
| Does `slice add` change?         | No: it writes the store only ("slice add isn't expected to change branches")                                                                                       |
| Does `start` move you?           | No, unless a flag says so ("the user should not move unless a flag is set, maybe"): `--switch`                                                                     |
| Plan title and slice name?       | Independent ("does not have to match, doesn't replace")                                                                                                            |
| What's recorded about git?       | Hashes; a branch name is a label ("i'm wondering if commit hashes are more important to record than branch names")                                                 |
| Where a branch started?          | Inferred, the parent of its first commit; nothing stored for it (R16, K5)                                                                                          |
| A subslice's branch starts from? | Its parent's branch, generally ("from parents branch, generally")                                                                                                  |

## Questions for the interview

My suggestion follows each; the answers go into the table above, dated, and the design follows.

1. **Split?** Proposed: three subslices, each landing on `main` itself, in this order:
   - **slice-002a: the template and `slice start`.** The most use soonest: every slice after it
     begins with one command.
   - **slice-002b: `slice approve` and `approved`.** Before roles exist, anyone who signs with
     `--author` can approve, and the fact says who.
   - **slice-002c: roles.** `role grant|revoke`, and `slice approve` refused without `approver`.

   slice-002 itself is then a plan-only parent (P2): this plan, and a closeout once its parts have
   landed. 002b and 002c could run in parallel with two clankers once 002a has landed.

2. **A new slice's state, and `start`.** A slice has no state until its first `slice set --state`.
   Proposed: `start` takes a slice with no state or `planned`, and no start yet, and leaves it
   `planned` (writing that state when it had none).
3. **The template.** Proposed: `docs/dalbo/plans/TEMPLATE.md`, the sections this plan has, its
   first line `# slice-NNN: <title>` and its second `Branch \`slice-NNN-<short>\``. A file "is the
   template" when its `##`headings are the template's, in order; the title is filled in when it
   isn't`<title>`. `start` writes the id and the short name into those two lines.
4. **The short name.** Proposed: made from the title, its first three words, lowercased and joined
   with hyphens (`slice start and plan approval` → `slice-start-and`), or given with `--short`;
   lowercase letters, digits and hyphens. Or should `--short` be required?
5. **How git is written.** Proposed: plumbing, so the checkout and the index are never touched:
   `hash-object -w` for the plan, `ls-tree` and `mktree` from the plan's folder up to the root,
   `commit-tree` on the start commit, and `update-ref` with the old value given as none, so an
   existing branch is refused by git itself. No temporary index, so no environment to pass.
6. **The first commit's message and author.** `commit-tree` runs no hooks, so dalbo writes a
   message the hook would take: `slice-NNN its plan`. The commit's author is git's configured user
   (whoever runs it); the `--author` clanker goes in the store's fact. Right?
7. **A subslice's start.** From its parent's branch, found by the label in the parent's start
   fact. Proposed: refused when the parent hasn't started or its branch is gone (named in the
   refusal), rather than falling back to `main`.

## Goal

**slice-002a:** `dalbo slice start <slice> --plan-from <file> [--short <name>] [--switch] --author
<agent>` makes the slice's branch with one commit adding its plan, records the start by hashes,
and leaves you where you were unless `--switch`. (002b and 002c get their goals once the split is
agreed.)

## Design and contracts (slice-002a; 002b and 002c after the interview)

### 1. The fact

`sliceStarted { repo, slice, branch, plan, planBlob, planCommit, from, at }`, to both stores:

- `branch`: the branch name, a label only (`slice-002a-template`).
- `plan`: the plan's path on the branch (`docs/dalbo/plans/slice-002a-template.md`).
- `planBlob`, `planCommit`: full hashes, the plan as committed and the commit adding it. Where
  the branch started is `planCommit`'s parent (R16).
- `from`: the file the plan was given as, for the history before the branch.

A slice starts once: a second start of the same slice is refused, unless it's the adoption below.
`slices` shows the branch beside the plan.

### 2. Git, written

The `Git` port gains writes, the first dalbo makes (R19's "commits only for `slice start`"):
`hashObject`, `lsTree`, `mkTree`, `commitTree`, `createBranch` (refused by git when it exists),
`switchTo`, and reads `headOf(branch)`, `isClean`. `gitOver` builds them on `Processes`, as now,
and is tested with a fake `Processes`. Nothing else writes git; docs/AGENT_CONDUCT.md and AGENTS.md
change from "dalbo never writes git" to say so.

### 3. `slice start`, in order

1. **Checks, before anything is written:** the slice exists, has no start, and has no state or
   `planned`; the file is the template with a title; the short name is valid; the branch doesn't
   exist; with `--switch`, the working tree is clean. A subslice's parent has started and its
   branch is there.
2. **Git:** the plan with its id and short name written in, as a blob; a tree of the start
   commit's tree with the plan added; one commit on the start commit (`main`'s head, or the
   parent's branch's head); the branch created at it. The checkout isn't touched.
3. **Store, last:** `sliceStarted`, and `planned` when the slice had no state.
4. **With `--switch`:** `git switch` to the branch.

Where it can stop, each visible and finished by running it again: before git (added, not started:
a state, not a break); after git, before the store (a branch, no start: run again, and `start`
adopts the branch if its one commit adds exactly this plan, by hash, and refuses with what it found
otherwise); after the store, before switching (`git switch` finishes it).

### 4. Brands

`ShortName` (lowercase letters, digits, hyphens), `BranchName`, `PlanTitle`, and the commit,
blob and tree hashes as `Commit`, `Blob`, `Tree` (40 or 64 hex digits).

### 5. Tests

Unit tests with the fake context, its `Git` recording what's written so each step and each
stopping point is checked, the adoption included. No test runs real git (AGENTS.md); the real git
is exercised by validation, which devalbo runs. Coverage stays 100%.

## Implementation steps (slice-002a)

1. The template, `docs/dalbo/plans/TEMPLATE.md`, from this plan's sections; reading a plan file
   against it (headings, title), with tests.
2. The brands and the `sliceStarted` fact: schema, both stores, an SQLite migration, the view's
   `branch`.
3. The `Git` port's writes and reads, in `gitOver` and the fake, with tests.
4. `slice start`: checks, git, store, `--switch`, and the adoption; the CLI's usage; tests.
5. Docs: the conduct doc and AGENTS.md on dalbo's git writes; the lifecycle's by-hand table and
   flow; the package README; the backlog.
6. Docs review, then validation and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, both packages. The unbranded search over
what changed.

### 2. Commands devalbo runs

Written once the design is agreed: in a store of its own (`DALBO_STORE_DIR`) and, for git, in a
scratch clone of this repo, so the real repo gets no validation branches: add a slice, start it
with a plan from a file, see the branch and its one commit, `git status` unchanged; start it
again (refused); a branch made by hand, then start (adopts or refuses); `--switch` with a dirty
tree (refused); a subslice started from its parent's branch.

## Timings

The store engines, timed as slice-001's were (a write to both, a list), and `slice start`'s git
calls end to end.

## Verification record

One entry per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes, once the plan is approved.

## Closeout (filled in when the slice ends, landed or not)

As slice-001's: the branch and its commits, the candidate run, the validation, changes from the
plan, the merge, the landing, every fact about the slice from the store, the docs review, and
what's left (which becomes subslices). Committed on the branch as its last commit.

## The story so far (dated; resume from the last entry)

- **2026-12-06:** slice-001 landed on `main` (`63cd274`). devalbo made this branch from `main` and
  asked for this plan's draft ("ok, draft plan"). Drafted from slice-001's plan's sections on how a
  slice begins and the subslice scenarios' answers, with seven questions for the interview.
- **Next:** the interview, then approval.
