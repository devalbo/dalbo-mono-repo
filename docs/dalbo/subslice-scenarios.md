# Subslice scenarios, to decide

Truth tables for how slices and their subslices go together, so each case can be answered on its
own (devalbo, 2026-12-05: "can we make truth tables for all these possible scenarios and i can
answer them that way?"). Each table is one kind of decision, with its answers lettered above it.
**Proposed** is clanker-d-albo-1's suggestion; **Now** is what dalbo does today, where it does
anything. **Agree?** asks whether you agree with the proposal: change `[ ]` to `[x]` if you do, and
leave it as it is, or write a word or two in it, if you don't. Every row not ticked is then taken
up in an interview, one at a time (devalbo, 2026-12-05: "then, interview me where i disagree
later").

Once the interview is done, the answers go into [the lifecycle](slice-lifecycle.md), what dalbo should enforce
goes into [the backlog](../requirements.md), and this page records that they did.

Words used: a subslice is **open** while it's still in play (`planned`, `backlog` or `building`),
and **closed** once it's out of play (`merged-to-parent`, `merged-to-main` or `dropped`). So closed
isn't the same as merged: a dropped subslice is closed without being merged, and a parked one is
open though nobody's working on it. **Parked** is `backlog`.

## R. Recorded, observed or inferred

The rule proposed: **record decisions; observe what happens through dalbo; infer the rest, or leave
it for later** (devalbo, 2026-12-05: "i think some of these items can be inferred vs directly
recorded"; then "if commands are going through dalbo, observations can be made/recorded (e.g. A
part has landed in main)... some things I think can be researched with a little bit of legwork (e.g.
A parent's branch is behind main) or we can adjust for later"). Answers:

- **R** recorded: a decision, written by whoever made it (`slice add`, `slice set`, …).
- **O** observed: written by dalbo when the event goes through one of its commands (a merge by
  `dalbo land`, say), so nobody has to say it happened.
- **I** inferred: worked out when it's asked for, from git (read-only) or other facts, with a
  little legwork, and never written. Also the fallback for what happened outside dalbo.
- **L** later: not needed yet; adjust for it when it is.

**Git is recorded as commit hashes; branch names are labels** (devalbo, 2026-12-06: "i'm wondering if commit hashes are more important to record than branch names", agreeing to record git as hashes, with branch names as labels). A hash never changes,
while a branch name points wherever its head is now, moves, and is usually deleted after a merge.
What's recorded at each event:

| Event                            | Recorded                                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| `slice start` (slice-002)        | the branch name, as a label; the commit it started from; the plan's first commit     |
| A hand-off                       | the head handed off                                                                  |
| A review                         | the head reviewed                                                                    |
| A merge through dalbo (observed) | the head merged, where it went (`main` or the parent's branch), and the merge commit |
| A squash                         | the squash commit, and the head it stands for                                        |

A branch name is still the handle people use, and the way to find an open slice's head now, before
there's an event to record.

Squashing: a squashed branch is a new branch of the slice, `slice-NNN-squashed`, and may be what
goes to `main` (devalbo, 2026-12-05: "squashing before merge can be valid, but that should be a new
branch anyway (e.g. slice-123-squashed which might be what actually goes to main)"). So inferring
from git reads every branch of the slice, and a merge that keeps history works for each.

| #   | What                                                                             | From                                                                                           | Now             | Proposed                                                                                                                                                                                        | Agree? |
| --- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| R1  | A slice is added, assigned, `planned`, parked (`backlog`), `building`, `dropped` | someone's decision                                                                             | R               | R                                                                                                                                                                                               | [x]    |
| R2  | A plan is approved (slice-002)                                                   | the maintainer's decision, tied to the plan's hash                                             | (by hand)       | R                                                                                                                                                                                               | [x]    |
| R3  | A branch's head is handed off, or reviewed                                       | someone's decision, about a commit                                                             | (by hand)       | R, as facts about the commit                                                                                                                                                                    | [x]    |
| R4  | A slice is `merged-to-main`                                                      | git: the head of one of its branches (`slice-NNN-short`, or `slice-NNN-squashed`) is in `main` | R (`slice set`) | O: the merged head and merge commit, recorded as hashes, when merged by a dalbo command; I when merged outside it (a recorded head in `main`'s history); `slice set` stands in until both exist | [x]    |
| R5  | A subslice is `merged-to-parent`                                                 | git: its branch's head is in its parent's branch                                               | R (`slice set`) | O or I, as R4, against the parent's branch                                                                                                                                                      | [x]    |
| R6  | A part has landed in `main`                                                      | git: its commits are in `main`                                                                 | (by hand)       | O: the merging command records the head that landed; I for a merge outside dalbo                                                                                                                | [x]    |
| R7  | A parent's branch is behind `main`                                               | git: `main` has commits the parent's branch doesn't                                            | (by hand)       | I, with a little legwork (git, read-only), or L                                                                                                                                                 | [x]    |
| R8  | A subslice is open or closed                                                     | its own state                                                                                  | (by hand)       | Neither: not a fact, only a word for a group of states (see Words used)                                                                                                                         | [x]    |
| R9  | A parent's progress: parts building, parked, all closed                          | its subslices' states                                                                          | (by hand)       | I, shown beside the parent's own state                                                                                                                                                          | [x]    |
| R10 | A merged subslice whose parent was dropped                                       | its state and its parent's                                                                     | (by hand)       | I                                                                                                                                                                                               | [x]    |
| R11 | Where a hand-off stands: open, reviewed, superseded by a newer head              | its facts, and git                                                                             | (by hand)       | R for each hand-off and review, each naming its head by hash; O for a newer head superseding it; I for the rest                                                                                 | [x]    |

## A. Which merged state a slice can take

Answers: **Y** allowed, **N** refused. If R4 and R5 are inferred, this is what inferring allows, and
what `slice set` allows meanwhile.

| #   | The slice              | Sets                                                      | Now | Proposed | Agree? |
| --- | ---------------------- | --------------------------------------------------------- | --- | -------- | ------ |
| A1  | at the top (no parent) | `merged-to-main`                                          | Y   | Y        | [x]    |
| A2  | at the top (no parent) | `merged-to-parent`                                        | N   | N        | [x]    |
| A3  | a subslice             | `merged-to-parent`                                        | Y   | Y        | [x]    |
| A4  | a subslice             | `merged-to-main` (its plan sends it to `main` on its own) | Y   | Y        | [x]    |

## B. Merging a parent while its subslices are…

The parent sets `merged-to-main` (or `merged-to-parent`, if it's a subslice itself).
Answers: **Y** allowed, **F** allowed only with an "are you sure" flag, **N** refused.

| #   | Its subslices                  | Now | Proposed | Agree? |
| --- | ------------------------------ | --- | -------- | ------ |
| B1  | none                           | Y   | Y        | [ ]    |
| B2  | all `merged-to-parent`         | Y   | Y        | [ ]    |
| B3  | all `merged-to-main`           | Y   | Y        | [ ]    |
| B4  | all closed, some `dropped`     | Y   | Y        | [ ]    |
| B5  | one or more `planned`          | Y   | F        | [ ]    |
| B6  | one or more parked (`backlog`) | Y   | F        | [ ]    |
| B7  | one or more `building`         | Y   | F        | [ ]    |

## C. Dropping a parent while its subslices are…

The parent sets `dropped`. Answers: **L** allowed, its subslices left as they are; **F** allowed
only with a flag, subslices left as they are; **D** allowed, and its open subslices dropped with it;
**N** refused until its subslices are closed.

| #   | Its subslices                                                       | Now | Proposed | Agree? |
| --- | ------------------------------------------------------------------- | --- | -------- | ------ |
| C1  | none                                                                | L   | L        | [ ]    |
| C2  | all `merged-to-parent` (their work goes with the parent: example 4) | L   | L        | [ ]    |
| C3  | all `merged-to-main` (their work stays in `main`)                   | L   | L        | [ ]    |
| C4  | one or more open                                                    | L   | F        | [ ]    |

## D. A subslice's move while its parent is…

Answers: **Y** allowed, **W** allowed with a warning, **N** refused.

| #   | The subslice                    | Its parent is                        | Now | Proposed | Agree? |
| --- | ------------------------------- | ------------------------------------ | --- | -------- | ------ |
| D1  | is added (`slice add --parent`) | open                                 | Y   | Y        | [ ]    |
| D2  | is added                        | merged (either)                      | Y   | N        | [ ]    |
| D3  | is added                        | `dropped`                            | Y   | N        | [ ]    |
| D4  | moves to `building`             | `planned` or `building`              | Y   | Y        | [ ]    |
| D5  | moves to `building`             | parked (`backlog`)                   | Y   | W        | [ ]    |
| D6  | moves to `building`             | merged (either) or `dropped`         | Y   | N        | [ ]    |
| D7  | sets `merged-to-parent`         | open                                 | Y   | Y        | [ ]    |
| D8  | sets `merged-to-parent`         | merged (either): its branch has gone | Y   | N        | [ ]    |
| D9  | sets `merged-to-parent`         | `dropped`                            | Y   | N        | [ ]    |
| D10 | sets `merged-to-main`           | any                                  | Y   | Y        | [ ]    |

## E. Where a subslice's branch comes from

Answers: **P** from the parent's branch, **M** from `main`, **E** either, as its plan says.
Every merge into `main` goes through a candidate run (devalbo, 2026-12-05: "i can imagine subslice
going into main as candidate run").

| #   | The subslice is planned to merge… | The parent's branch has        | Now       | Proposed                                         | Agree? |
| --- | --------------------------------- | ------------------------------ | --------- | ------------------------------------------------ | ------ |
| E1  | into its parent                   | anything                       | (by hand) | P (answered: "from parents branch, generally")   | [x]    |
| E2  | into `main`                       | only its plan                  | (by hand) | M                                                | [ ]    |
| E3  | into `main`                       | work of its own, not in `main` | (by hand) | M, so it doesn't carry the parent's work with it | [ ]    |

## F. How a parent ends

Answers: **M** `merged-to-main` (its branch merged, if only its plan and closeout), **D** `dropped`,
**S** stays open, **X** a new state (name it). Each proposal also says whether it's recorded or
inferred (table R).

| #   | Its subslices                             | The parent has work of its own | Now       | Proposed                                                             | Agree? |
| --- | ----------------------------------------- | ------------------------------ | --------- | -------------------------------------------------------------------- | ------ |
| F1  | all `merged-to-parent`                    | yes or no                      | (by hand) | M, inferred from git (R4)                                            | [ ]    |
| F2  | all `merged-to-main`                      | no                             | (by hand) | M, inferred once its plan and closeout are merged                    | [ ]    |
| F3  | all `merged-to-main`                      | yes                            | (by hand) | M, inferred (R4)                                                     | [ ]    |
| F4  | all `dropped`                             | no                             | (by hand) | D, recorded: dropping is a decision; dalbo suggests it               | [ ]    |
| F5  | some `merged-to-main`, the rest parked    | no                             | (by hand) | S, inferred as parked progress (R9); its own state stays as recorded | [ ]    |
| F6  | some `merged-to-main`, the rest `dropped` | no                             | (by hand) | M, inferred, as F2                                                   | [ ]    |

## G. Whether a parent's state follows its subslices

Answers: **A** dalbo sets it, **S** dalbo suggests the command, **H** by hand, dalbo says nothing,
**I** inferred and shown beside the parent, never recorded (table R).

| #   | When                                                                      | The parent's state would become                  | Now | Proposed                                                                              | Agree? |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------ | --- | ------------------------------------------------------------------------------------- | ------ |
| G1  | its last `building` subslice is parked, and the rest are closed or parked | `backlog`                                        | H   | I: shown as all parts parked (R9); parking the parent itself is a decision, suggested | [ ]    |
| G2  | a subslice moves to `building` while the parent is parked                 | `building`                                       | H   | I: shown as a part building (R9)                                                      | [ ]    |
| G3  | its last open subslice closes                                             | merged or `dropped`, per table F                 | H   | I for merged (R4); S for `dropped`, a decision                                        | [ ]    |
| G4  | a subslice lands in `main`                                                | (no state change; its branch should take `main`) | H   | I: the parent's branch shown behind `main` (R7)                                       | [ ]    |

## H. Nesting

Answers: **Y** yes, **N** no (say how it differs).

| #   | Question                                                                                    | Proposed                   | Agree? |
| --- | ------------------------------------------------------------------------------------------- | -------------------------- | ------ |
| H1  | Do the same rules hold at every level (a subslice's subslices to it, as its to its parent)? | Y                          | [ ]    |
| H2  | Can a grandchild go to `main` on its own (`merged-to-main`), skipping both levels above it? | Y, through a candidate run | [ ]    |
