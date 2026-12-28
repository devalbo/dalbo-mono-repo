# slice-044: `slice start` in one go

**State: drafted** (cl-albo1, 2026-12-23), in [the design queue](../../roadmap.md) and not on the short list. Backlog item 248. devalbo, the same day: "it should be able to be defined in terms of current behavior (don't delete any functionality we already have), but tests should be able to assert equivalence of operations".

## The goal

One command starts a slice, where today it takes nine lines in two blocks. They were run three times on 2026-12-23, the same each time but for the names (`asked-and-run.md`, entries 1, 11 and 14).

```sh
dalbo slice start slice-038a --short check-names --onto main --plan-from <draft> --in ../dalbo-mono-repo-vk7-038a --author devalbo
```

Its release note: "`slice start --in <folder>` makes the folder, the branch and the plan's commit, installs, and marks the slice as being built."

## Design

1. **It's today's steps, run by dalbo in place of a person.** Nothing is taken out: without `--in`, `slice start` records the start and prints the git commands, to the letter as now, and `slice set --state building` stays.
2. **The steps are one list, made in one place.** Today `git.ts` makes the git lines as text. They become a list, each a program and its words. Without `--in` the list is printed; with it, the same list is run. So the two can't come to differ in what they do. `Code`, what dalbo asks of git, has "by-hand" as its implementer now, and this is a second beside it.
3. **`--in <folder>` puts today's other steps around them:** the folder made at `--onto`'s commit, and the install, before; `building` after.
4. **The same rows as today's two commands,** `slice start` then `slice set --state building`, each as it's written now. Item 180, one write in place of two, would be a change to both ways, and isn't made here.
5. **The order differs in one thing, and the end doesn't:** by `--in`, the rows are written last, since a branch can be removed and a row can't. By hand they're written before the branch, as now.
6. **Everything is looked at before anything is made:** the folder isn't there, nor the branch; the plan can be read; `--onto` is there. What today's command refuses, this does, by the same code.
7. **Stopped partway, it's run again as typed.** It takes a folder and a branch that are as it would have made them, and goes on. Anything else in the way is a refusal, and it removes nothing.
8. **The install is the workspace's own command,** from its config; dalbo's is `pnpm install --offline --frozen-lockfile`. With none set, none is run, and it says so.
9. **It pushes nothing.**

## The contract

[startSteps.contract.ts](startSteps.contract.ts), its contract check passed 2026-12-23. **`Code.startSlice` is the seam:** each of the three kinds of start goes through it today (with a plan, a purpose subslice, and one run again), so nothing above it changes for a start by hand.

- **`StartSteps`,** the list: each kind of step once, in order, never one that pushes.
- **`DoSteps`,** what takes the list: one prints it, one runs it.
- **`StepsDone`,** what came of it: printed, ran, or stopped at a step.
- **Two refusals are new,** `FOLDER_TAKEN` and `BRANCH_TAKEN`, both `--in`'s alone. Every one there is now stays.

## The two ways are the same: how it's asserted

One set of cases, each tried both ways from the same start: **by hand,** where the test runs each line `slice start` printed, then `slice set`; and **by `--in`.** Then these are compared:

| What            | The same in                                                       |
| --------------- | ----------------------------------------------------------------- |
| The git steps   | program, words and order, the plan's commit message too           |
| The rows        | types, and every field but ids and times                          |
| The plan's file | its path, and every byte                                          |
| The branch      | its name, the commit it's from, and the files its one commit adds |
| A refusal       | its code, and nothing changed after it                            |

- **START-01: each kind of start there is now:** with `--plan-from`; with `--title`; with `--short` and without; from `main`, and from a parent's branch; a purpose subslice, which has no plan; a branch that's there already with nothing on it.
- **START-02: each refusal there is now,** both ways.
- **START-03: stopped after each step in turn,** then run again: the end is as START-01's.
- **START-04: without `--in`, what's printed is what's printed today,** kept from `main` before the build. `slice-start.feature` passes unchanged.
- **The comparison is seen to fail:** one step left out of one way, and one field changed, each has to be found.

**No real git,** by the repo's rule. The tests have a stand-in that takes git's words and keeps what they'd make, the same one for both ways. What it can't show, that real git does the same, is seen once by hand, on a slice that's really to be started.

## Left out

- Where a plan lives, and the newer templates: item 40.
- One write for the start and `building`: item 180.
- A branch's name cut at an apostrophe: item 179. `--short` gets round it.
- A subslice's plan made from its parent's.

## To settle

- **Who may run it.** It's devalbo's write, or mine once devalbo has seen the line, as now.
