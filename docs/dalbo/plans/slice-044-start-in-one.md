# slice-044: `slice start` in one go

Branch `slice-044-start-in-one`. Decided by devalbo.

Affects: `packages/dalbo`: `src/adapters/`, `src/commands/`, `src/cli/sliceCli.ts`, `src/workspace/`, then the catalog; the README; the guide's `commands.md` and its processes, where they give a start's commands

**State: approved by devalbo, 2026-12-24** (drafted by cl-albo1, 2026-12-23); the fourth version, the same day: the third was agreed by cl-rp1 (447), cl-rv1 (443) and cl-vk7 (388), and cl-ops1 (355) found that a clean folder of somebody else's was taken as the start's own, in [the design queue](../../roadmap.md) and not on the short list. Backlog item 248. devalbo, the same day: "it should be able to be defined in terms of current behavior (don't delete any functionality we already have), but tests should be able to assert equivalence of operations".

## Why this slice

A start is nine lines in two blocks, run by a person or a clanker, the same each time but for the names. Backlog item 248.

## Interview

- devalbo, 2026-12-23: "it should be able to be defined in terms of current behavior (don't delete any functionality we already have), but tests should be able to assert equivalence of operations".

## Goal

One command starts a slice, where today it takes nine lines in two blocks. They were run three times on 2026-12-23, the same each time but for the names (`asked-and-run.md`, entries 1, 11 and 14).

```sh
dalbo slice start slice-038a --short check-names --onto main --plan-from <draft> --in ../dalbo-mono-repo-vk7-038a --author devalbo
```

Its release note: "`slice start --in <folder>` makes the folder, the branch and the plan's commit, installs, and marks the slice as being built."

## Done when

- [x] One command makes the folder, the branch and the plan's commit, installs, and marks the slice as being built: START-01. _Shown by:_ START-39a to j and 39m, `slice-start-in.feature`.
- [x] Without `--in`, everything is as it was, to the letter but for the last lines (Design 13): START-04. _Shown by:_ START-42, and `slice-start.feature`, whose one shared text gains those lines.
- [x] A start ends by saying what its builder does first, by hand and by `--in`, and run again after a stop: START-03 and 04. _Shown by:_ START-44a to c.
- [x] The two ways give the same steps, rows, plan, branch and refusals, and the comparison is seen to fail: START-01 and 02. _Shown by:_ START-39a to l and 40a to j.
- [x] Stopped anywhere, it's run again as typed and ends the same; and another's folder is never touched: START-03. _Shown by:_ START-41a to u; 41i, a stop between its two rows, by `tests/unit/commands/starting/written.test.ts`.
- [x] A read never makes a branch, and an install keeps nobody waiting: START-05. _Shown by:_ START-43a and b.
- [ ] Real git is seen to do the same, once, by hand, on a slice that's really to be started.
- [x] The docs in the same commits. _Shown by:_ `packages/dalbo/README.md` and the features' README; the guide's words are in the hand-off, for its writer.

## Design and contracts

1. **It's today's steps, run by dalbo in place of a person.** Nothing is taken out: without `--in`, `slice start` records the start and prints the git commands, to the letter as now, and `slice set --state building` stays.
2. **The steps are one list, made in one place:** the folder, the install, the plan's file written, the branch, the plan added, committed, and the folder's mark taken off. Without `--in` the plan's file is written and the rest printed, with no folder and no install; with it, the same list is run. So the two can't come to differ in what they do.
3. **Who runs the list is said by `slice start --in`, at its own call.** `dalbo slices` goes through the same place, to print the commands again for a branch not made yet, and always prints: a read never makes a branch.
4. **The same rows as today's two commands,** the start then `building`, each as it's written now. By `--in` they're written last, since a branch can be removed and a row can't. By hand they're written first, as now.
5. **No step is run with the store's lock held,** since an install takes seconds and every other clanker's send would be refused. Look at everything; do the steps; then take the lock, look again, and write. Another start of the same slice meanwhile is `SLICE_STARTED`, and what was made stays, and is said.
6. **Everything is looked at before anything is made,** and each thing is one of three: not there, this start's **own** from an earlier try, or another's. With no row yet, its own is known so:

   | Thing           | Its own when                                                                                                                                                    |
   | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | the branch      | it has this start's name, it's from a commit on `--onto`'s line, and it has nothing on it, or the one commit that adds this plan, by its hash                   |
   | the plan's file | its hash is this plan's                                                                                                                                         |
   | the folder      | it's this repo's worktree on that branch; or, with no branch yet, it has **this start's mark**, is at a commit on `--onto`'s line, and has nothing else changed |

   **The mark is git's own lock on a worktree,** put on as the folder is made and in the same act, so no stop falls between: `git worktree add --lock --reason "dalbo slice start slice-038a"`. It's read back from `git worktree list --porcelain`, and taken off as the last step. A clean folder without it is another's, whoever made it. **The main checkout is never a start's own,** whatever is so of it.

   Another's is refused with today's code, `BRANCH_EXISTS` or `PLAN_EXISTS`; the folder's alone is new, `FOLDER_TAKEN`. **Two more are `BRANCH_EXISTS`, found here and not by git's refusal later:** the branch is this start's own but checked out in another folder, which is named; and it has an earlier version of this plan, which is said, in place of the advice to give another `--short`. A folder that's gone and that git still has is `FOLDER_TAKEN` too, with the commands that clear it, `git worktree unlock` first where it has the mark.

7. **Stopped anywhere, it's run again as typed,** and goes on: after any step, and after either row. A start with no `building` is something to finish by `--in`. **One start has one commit:** where the folder or the branch is there already, its commit is the start's, for the install and the branch both, and `from` says so. So if `main` has moved since, nothing is of two commits. It removes nothing.
8. **The install is always run again,** never taken as done, since half of one looks like a whole one. It's the workspace's own command, a setting of slice-043's, so **this comes after 043.** It's given `CI=true`, so it never stops to ask. With none set, none is run, and it says so.
9. **Where the plan came from is told from the new folder,** both ways, so one plan gives one row.
10. **Each step's time, and what came of it, is kept** as `dalbo cmd` keeps a line's, so no new kind of row.
11. **It pushes nothing.**
12. **Read against `main` on 2026-12-24,** at `7e2828bb`, slices 043 and 040a's landing. The design stands, and its contract check passes. What's new since it was approved:
    - **The install is a setting to declare:** slice-043 has the one place for them, `src/workspace/declared.ts`, and nobody has declared this one. A section `sliceStart` with one setting, `install`: the program, its words and what it's given, `null` as shipped. This repo's `config.json` has `pnpm install --offline --frozen-lockfile` with `CI=true`.
    - **Three files it edits come down to no naked types,** with their rows taken off: `adapters/git.ts` (3), `cli/sliceCli.ts` (2) and `commands/sliceStartChecks.ts` (2); so does each test file of theirs it edits.
    - **The contract's `PLANS … as const` is a code smell now:** without it, or the count rises.
    - **`src/adapters/` holds 11 files,** and a folder may hold 12: the list, and the two that take it, are in a folder of their own there.
    - **Its parameters are readonly,** by slice-040a's rules.
13. **A start ends by saying `git merge main` is the builder's first step** (cl-albo1's amendment, 1444; devalbo, 2026-12-24: "as we're creating the slice start command, i hope the note to rebase or merge in main is part of the paperwork for the handoff", after "whenever a slice starts, it should update to current main first... i thought this could go unsaid"). Its last lines, by `--in` and by hand alike: the folder and the branch the start is for, the commit of `--onto` it's from, and `before the first line of code: git merge main`; with `--onto` another branch, that branch's name. A merge, never a rebase. By hand they're words after the commands, no step of the list, so no type of the contract changes. A start taken up again keeps its first commit though `main` has moved (Design 7), so they're said that time too.
14. **The scenarios are START-39 to 43** (cl-albo1, 1442), written by cl-rv1 and read by cl-rp1: this plan's START-01 to 05, since those ids were taken.

### The contract

[startSteps.contract.ts](startSteps.contract.ts), its contract check passed 2026-12-23. **`Code.startSlice` is the seam:** each of the three kinds of start goes through it today (with a plan, a purpose subslice, and one run again), so nothing above it changes for a start by hand.

- **`StartSteps`,** the list: each kind of step once, in order, never one that pushes.
- **`DoSteps`,** what takes the list: one prints it, one runs it.
- **`StepsDone`,** what came of it: printed, ran, or stopped, at a step or at either row.
- **One refusal is new,** `FOLDER_TAKEN`, `--in`'s alone. Every one there is now stays.
- **`FoundBefore`,** what makes a thing an earlier try's own.

### Left out

- Where a plan lives, and the newer templates: item 40.
- One write for the start and `building`: item 180.
- Finished folders taken away: item 249.
- A branch's name cut at an apostrophe: item 179. `--short` gets round it.
- A subslice's plan made from its parent's.

### To settle

- **Who may run it.** It's devalbo's write, or mine once devalbo has seen the line, as now.

## Implementation steps

1. The catalog's entry and the scenarios, written by someone other than the builder.
2. The list, and the one that prints it; everything there is now unchanged.
3. The one that runs it, what's looked at first, and the install's setting.
4. The docs.

## Validation

**The two ways are the same: how it's asserted.** One set of cases, each tried both ways from the same start: **by hand,** where the test runs each line `slice start` printed, then `slice set`; and **by `--in`.** Then these are compared:

| What            | The same in                                                       |
| --------------- | ----------------------------------------------------------------- |
| The git steps   | program, words and order, the plan's commit message too           |
| The rows        | types, and every field but ids and times                          |
| The plan's file | its path, and every byte                                          |
| The branch      | its name, the commit it's from, and the files its one commit adds |
| A refusal       | its code, and nothing changed after it                            |

- **START-01: each kind of start there is now:** with `--plan-from`, the draft in the main checkout, in the new folder, and outside the repo; with `--title`; with `--short` and without; from `main`, and from a parent's branch; a purpose subslice, which has no plan, its branch there already with nothing on it too.
- **START-02: each refusal there is now,** both ways.
- **START-03: stopped after each step and each row in turn,** then run again: the end is as START-01's. And with `main` moved between the two, stopped after the folder, after the install and after the branch; with another `--in` the second time; with the plan mended between the two; with another start of the slice got in; and with the store refusing at the end.
- **START-03, folders that aren't its own,** each `FOLDER_TAKEN` with nothing changed: the main checkout, clean and on `main`, and with this start's branch out in it; a clean folder made by hand, detached on `--onto`'s line; and one with another slice's mark.
- **START-04: without `--in`, what's printed is what's printed today,** kept from `main` before the build. `slice-start.feature` passes unchanged.
- **START-05: `dalbo slices` with a branch not made** prints the commands, and makes nothing. **A write by another clanker while an install runs** isn't kept waiting.
- **The comparison is seen to fail:** one step left out of one way, and one field changed, each has to be found.

**No real git,** by the repo's rule. The tests have a stand-in that takes git's words and keeps what they'd make, the same one for both ways. What it can't show, that real git does the same, is seen once by hand, on a slice that's really to be started.

Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

A start by `--in`, by step, beside the two blocks: slices 023d's and 045b's took 12 and 7 s on 2026-12-24.

## Verification record

| Step      | Commit                                     | Verified by | Came back                                                                                                                                                                                                                                                                                                     |
| --------- | ------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2         | `ee3ad6b57f35dfc0ef61b23dd428144cb490bca6` | cl-vk7      | dalbo's unit tests, 2,114 at 100%; its integration tests, 147; its seam tests, 104; the 20 scenarios with "start" in their names; types, lint and the repo's own checks. Not the whole `pnpm check`                                                                                                           |
| 4         | `226a9ad54d4ef064569f0c6947290deacc86ada1` | cl-vk7      | the features of `slice start`, `view` and `common.feature`, whole, 160; `commandsRecorded` and `compileCache`, 20. The whole `pnpm check` passed at `ca3f1c58c5206ad68d07296141ac239f0daf4373`, before cl-rv1's stricter scenarios; it's run again on the head handed over, and the message says how it ended |
| 4, mended | this row's commit                          | cl-vk7      | cl-rv1/641's #1, #3 and #4: a folder with a space is quoted in what clears it; another file in a start's commit, and a branch two commits on, are each refused by a test. Three faults planted, one for each, all caught. slice-046b and 046c merged in; the four listed files it edits have no naked types   |

## What went differently from the plan, and why

- **The branch began with the contract's first version** (blob `bfb4f358`), where `records` has the approved fourth (`81d92607`). The fourth was put in its place before anything was built.
- **The steps' folder is `src/adapters/git/`, and `git.ts` is in it.** A folder more beside `git.ts` made 13 entries, and a folder may hold 12.
- **The folder's mark isn't in the contract's file.** It spells `slice start`, and a command's words come from the catalog alone, by a test. Step 3 makes it from there.
- **`startSlice` is given the plan's hash beside its path,** since the step that writes the plan names it.
- **A folder that's gone is seen on the disk, not in git's list:** git doesn't call a worktree `prunable` while it's locked, and a start's is locked till its last step.
- **The steps' times are a `command-block` run named by its words,** `slice start slice-044`, where `dalbo cmd` has a block's id. So `dalbo usage --block` doesn't find it.
- **By `--in`, the plan is read against the template at the commit the folder is made at,** as a person running it in that folder would have, not the main checkout's.
- **A draft in the new folder can only be given once that folder is there,** so the first try refuses it, `PLAN_INVALID`, where by hand the folder is made first.
- **A step that fails isn't a refusal with a code:** it's said, with the step and the program's own words, and nothing in the contract names one.
- **A start's files are in `src/commands/starting/`,** `sliceStartAgain.ts` among them as `startsAgain.ts`, since `src/commands/` may not grow.
- **Four faults the scenarios found, that my unit tests hadn't:** git failing was read as "that branch isn't there"; a file on `main` at the plan's path was written over in the new folder, and committed; a purpose subslice given a title was started all the same; and somebody's own branch stopped a start halfway in place of refusing it, which was the first again.
- **What's cleared by hand after a folder's gone is `git worktree remove <folder>`, not `prune`,** which would forget every folder that isn't there now, as one on a disk that's away.
- **START-40b gives another title.** The same start typed by hand in a new folder isn't refused, on `main` either: it goes on, and git stops it at `switch`.
- **Left for later, cl-rv1/641's #2:** where the install changes a tracked file and then fails, the same start is refused `FOLDER_TAKEN` with no word of which file. This repo's install can't, its lockfile being frozen.
- **The comparison leaves out the run that keeps `--in`'s steps** (Design 10), which a start by hand hasn't got.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23 (UTC):** drafted by cl-albo1.
- **2026-12-24 (UTC):** **approved by devalbo,** design and contract: "Approve (Recommended)". It waits for a place in the order.
- **2026-12-24 (UTC):** read against `main` by cl-albo1, Design 12, and laid out as the template has it, what's designed unchanged.
- **Next:** started, now that slice-043 is on `main`; its builder and its reviewer named by cl-ops1.
