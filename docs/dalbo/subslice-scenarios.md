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

The tables: **R** what's recorded, observed or inferred, and where; **A** the landed states; **P** a
parent's shape; **K** a slice's branches; **B** landing a parent; **C** dropping one; **D** a
subslice's moves by its parent's state; **E** where a branch starts; **F** how a parent ends; **G**
whether a parent's state follows its subslices; **W** rewriting history; **H** nesting. P, K, W and
the rows R12 to R19 and A5 came from looking at bfg-mono-repo, and from deciding to keep git's
records in git.

**Commits and branches are merged; slices land** (devalbo, 2026-12-06: "maybe thinking of a slice as merged would be better as "landed"? would it help preserve the slice vs branch/commit distinction?"). A slice is `landed-on-main` when its
work is in `main`, `landed-on-parent` when it's in its parent's branch.

Words used: a subslice is **open** while it's still in play (`planned`, `backlog` or `building`),
and **closed** once it's out of play (`landed-on-parent`, `landed-on-main` or `dropped`). So closed
isn't the same as landed: a dropped subslice is closed without landing, and a parked one is
open though nobody's working on it. **Parked** is `backlog`.
Open and closed are about the slice's own state, not the change it was for: a slice is never
really closed in that sense, and more work after it lands becomes its subslices (devalbo, 2026-12-06: "a slice is never really closed, if it means the desire for a change wasn't ever fully resolved... how a new unit of work is assigned is subjective, but it's OK to merge something optimistically if you're being disciplined and honest").

**Settling** (**S** in the tables): for an odd case, where a move contradicts a decision already
made, dalbo goes ahead and warns, infers nothing for it, and shows both the parent and the
subslice as unsettled until the user sets both of their states with `slice set` (devalbo, 2026-12-06: "for some of these weird, illogical scenarios, for warning situations we might want to force user to set the state themselves (for both child and parent) to coax better adoption behavior or frustration to streamline tool intent/semantics"). The
friction is meant: it coaxes the intended way of working, and the cases people keep settling show
where dalbo's meanings need streamlining. Each settling is a fact, so they can be counted. A plain
warning (a smell, such as landing optimistically) needs nothing settled.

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

| #   | What                                                                             | From                                                                                           | Now                       | Proposed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Agree? |
| --- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| R1  | A slice is added, assigned, `planned`, parked (`backlog`), `building`, `dropped` | someone's decision                                                                             | R                         | R                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | [x]    |
| R2  | A plan is approved (slice-002)                                                   | the maintainer's decision, tied to the plan's hash                                             | (by hand)                 | R                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | [x]    |
| R3  | A branch's head is handed off, or reviewed                                       | someone's decision, about a commit                                                             | (by hand)                 | R, as facts about the commit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | [x]    |
| R4  | A slice is `landed-on-main`                                                      | git: the head of one of its branches (`slice-NNN-short`, or `slice-NNN-squashed`) is in `main` | R (`slice set`)           | O: the merged head and merge commit, recorded as hashes, when merged by a dalbo command; I when merged outside it (a recorded head in `main`'s history); `slice set` stands in until both exist                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| R5  | A subslice is `landed-on-parent`                                                 | git: its branch's head is in its parent's branch                                               | R (`slice set`)           | O or I, as R4, against the parent's branch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | [x]    |
| R6  | A part has landed in `main`                                                      | git: its commits are in `main`                                                                 | (by hand)                 | O: the merging command records the head that landed; I for a merge outside dalbo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | [x]    |
| R7  | A parent's branch is behind `main`                                               | git: `main` has commits the parent's branch doesn't                                            | (by hand)                 | I, with a little legwork (git, read-only), or L                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| R8  | A subslice is open or closed                                                     | its own state                                                                                  | (by hand)                 | Neither: not a fact, only a word for a group of states (see Words used)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | [x]    |
| R9  | A parent's progress: parts building, parked, all closed                          | its subslices' states                                                                          | (by hand)                 | I, shown beside the parent's own state; a landed parent with follow-ups open shows both, as `landed-on-main, 2 follow-ups open` (devalbo, 2026-12-06: "yeah")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | [x]    |
| R10 | A landed subslice whose parent was dropped                                       | its state and its parent's                                                                     | (by hand)                 | I                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | [x]    |
| R11 | Where a hand-off stands: open, reviewed, superseded by a newer head              | its facts, and git                                                                             | (by hand)                 | R for each hand-off and review, each naming its head by hash; O for a newer head superseding it; I for the rest                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| R20 | A parent's state                                                                 | its subslices' states, and its own ending                                                      | (by hand, as any slice's) | While any subslice is open, I: `building` if any is building, else `planned` if any is planned, else `backlog`. Its ending is R: the maintainer records `landed-on-*` or `dropped` when every subslice is closed (K3), and sets nothing else on it. A parent recorded landed or dropped while a subslice is still open is shown incomplete and unsettled: the ending, with the open state beside it, as R9, until both are set (S) (devalbo, 2026-12-06: "maybe if a slice has subslices, its state has to be inferred from subslice states"; then, on whether only its ending is recorded: "i think so"; and "if a parent is complete, but its children aren't, an incomplete state should be inferred") | [x]    |

### Where git's records live: in git itself

Records about code (a pinned head, a check, a review, a merge) are kept in git, as refs and notes,
since git outlives any one machine's store (devalbo, 2026-12-06: "since git is more durable, i'm OK
with leveraging it for these code tracking purposes"). bfg does this already: it pins a handed-off
head as `refs/handoff/<branch>`, and keeps checks and reviews as notes on commits
(`refs/notes/checks`, `refs/notes/reviews`). A **ref** is a name for a commit that git keeps alive
and that never shows as a branch; a **note** is text attached to a commit without changing it.
dalbo's store keeps the decisions (table R1, R2) and names the hashes.

Answers: **G** kept in git, **S** kept in dalbo's store, **B** both (git holds it, the store names
it).

| #   | What                                                                                                               | Proposed                                                                                                                                                                                                                                                                                                         | Agree? |
| --- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| R12 | A handed-off head, pinned so it can't move                                                                         | G: a ref, `refs/dalbo/handoff/<slice>/<n>`                                                                                                                                                                                                                                                                       | [x]    |
| R13 | A review: who, the verdict, its findings, the head reviewed                                                        | G: a note on the reviewed commit (`refs/notes/dalbo-reviews`)                                                                                                                                                                                                                                                    | [x]    |
| R14 | A check run's result at a head                                                                                     | G: a note on the commit (`refs/notes/dalbo-checks`)                                                                                                                                                                                                                                                              | [x]    |
| R15 | A merge: the heads merged, where to, the merge commit, its run                                                     | B: a note on the merge commit, and the slice's closeout                                                                                                                                                                                                                                                          | [x]    |
| R16 | Where a slice or subslice started: the commit it was cut from                                                      | I: git keeps it already, as the parent of the slice's first commit (the one `slice start` makes, adding the plan), found again as the commit that added the plan file (devalbo, 2026-12-06: "doesn't git preserve this anyway?")                                                                                 | [x]    |
| R17 | A squash: the squash commit and the head it stands for                                                             | G, if it ever happens: squashing an existing branch is avoided (W6) (devalbo, 2026-12-06: "i think we have to try to avoid squashing existing branches"); when it can't be, a note on the squash commit naming the head it stands for, and the original branch kept                                              | [x]    |
| R18 | dalbo's refs and notes travel with the repo when it's pushed                                                       | Y, monitored: dalbo checks, read-only, whether the remote has its refs and notes (`git ls-remote`), and when it doesn't, prints a reminder with the exact settings and push commands for the maintainer to run (devalbo, 2026-12-06: "this might be something we have to monitor and maybe offer reminder text") | [x]    |
| R19 | dalbo writes git for this: refs and notes only, never a branch or the checkout, and commits only for `slice start` | Y: the conduct doc's "dalbo never writes git" changes to say so                                                                                                                                                                                                                                                  | [x]    |

## A. Which landed state a slice can take

Answers: **Y** allowed, **N** refused. If R4 and R5 are inferred, this is what inferring allows, and
what `slice set` allows meanwhile.

| #   | The slice              | Sets                                                      | Now | Proposed                                                                                                                                                        | Agree? |
| --- | ---------------------- | --------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| A1  | at the top (no parent) | `landed-on-main`                                          | Y   | Y                                                                                                                                                               | [x]    |
| A2  | at the top (no parent) | `landed-on-parent`                                        | N   | N                                                                                                                                                               | [x]    |
| A3  | a subslice             | `landed-on-parent`                                        | Y   | Y                                                                                                                                                               | [x]    |
| A4  | a subslice             | `landed-on-main` (its plan sends it to `main` on its own) | Y   | Y                                                                                                                                                               | [x]    |
| A5  | any, after it landed   | more work on it                                           | Y   | Y, as subslices of it, never by reopening it (devalbo, 2026-12-06: "if a slice has landed but there's more work associated, that work should become subslices") | [x]    |

## What bfg does, for the tables below

From a read-only look at bfg-mono-repo (2026-12-06), seen in its docs and git history:

- **bfg's rule** says each subslice branches off its parent's branch and merges back into it, and
  only the parent goes to `main`, "once its sub-slices are in". The older slice-225c family did that.
- **bfg's practice** has drifted from it: in the newer families (slice-273, slice-251, slice-223) the
  parent is only a roadmap heading and a plan, and each subslice was cut from `main` and landed in
  `main` on its own, by its own hand-off.
- **One subslice id often has several branches**: 223c had four, 251b three, each landing on its own.
- **Branches keep up with `main` by merging it in, never by rebasing**, after rebasing went wrong
  once (a sub-branch kept commits its parent had rebased away). Merging `main` in made approvals owed
  again, so an approval now carries to the new head (`carriedFrom`).
- **A slice can be stacked on another's handed-off head** before it reaches `main`, naming the commit
  it stacked on.
- **Nothing is squashed into `main`.** Sub-sub-slices were squashed onto their parents, and the link to
  the original work was lost, but for the id in the commit's subject.
- **Merged branches aren't deleted by routine**, so the hashes in its merge record stay reachable.
- **Nothing records the commit a subslice was cut from.**

## P. A parent's shape

Answers: **Y** dalbo supports it, **N** it doesn't.

| #   | The shape                                                                                                                                        | Now       | Proposed                              | Agree? |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------------------- | ------ |
| P1  | **A parent with code**: subslices merge into its branch, and the parent goes to `main` (bfg's rule; slice-225c)                                  | (by hand) | Y                                     | [x]    |
| P2  | **A parent that's only a plan**: its parts each go to `main` on their own (bfg's practice; slice-273, 251, 223)                                  | (by hand) | Y, and expected to be the more common | [x]    |
| P3  | A plan-only parent's plan lands in `main` early, on a branch of its own, and its closeout lands at the end on another (bfg's `slice-273-…-plan`) | (by hand) | Y                                     | [x]    |
| P4  | Which shape a slice takes is asked in its interview, with whether to split it                                                                    | (by hand) | Y                                     | [x]    |

## K. A slice's branches

Answers: **Y** yes, **N** no, or the lettered choice given.

| #   | Question                                                                                                                        | Now                  | Proposed                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Agree? |
| --- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| K1  | Can a slice have several branches, each `slice-NNN-<short>`?                                                                    | Y (nothing stops it) | Y, as bfg's do                                                                                                                                                                                                                                                                                                                                                                                                                                                     | [x]    |
| K2  | Is each branch handed off, reviewed and merged on its own?                                                                      | (by hand)            | Not necessarily: one at a time, or several together, bundled into one candidate run or stacked, each branch's head still recorded (devalbo, 2026-12-06: "branches can be reviewed and merges in bundles/stacked... doesn't have to be one by one")                                                                                                                                                                                                                 | [x]    |
| K3  | When has a slice with several branches landed: **a** when its last branch lands, **b** when the branch with its closeout lands? | (by hand)            | Neither is inferred: nothing marks a branch as the one with the closeout. The slice lands when the maintainer records it (`slice set --state landed-on-main` or `landed-on-parent`), after reading the closeout; a branch landing says only that its part is in. The closeout stays in the plan doc itself (devalbo, 2026-12-06: "closeout should be in plan doc itself, maybe"), and dalbo warns when the plan at the head being landed has no Closeout filled in | [x]    |
| K4  | Work after a slice landed: a new branch of the same slice, or a subslice?                                                       | (by hand)            | A subslice (devalbo, 2026-12-06: "if a slice has landed but there's more work associated, that work should become subslices")                                                                                                                                                                                                                                                                                                                                      | [x]    |
| K5  | Does dalbo record each branch as it starts, by its starting commit (R16)?                                                       | N                    | Y, inferred from its first commit's parent (R16), with nothing extra stored                                                                                                                                                                                                                                                                                                                                                                                        | [x]    |

## B. Landing a parent: what its head holds

The parent's head is merged (into `main`, or into its own parent). What matters is what that head
holds of each subslice's latest recorded head, not the subslice's state. Answers: **Y** allowed,
**F** allowed only with an "are you sure" flag, naming what's missing, **Warn** allowed with a
warning naming what's missing (a smell, not a failure), **N** refused.

| #   | The parent's head being merged…                                                              | Now | Proposed                                                                                                                              | Agree? |
| --- | -------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| B1  | has no subslices to hold                                                                     | Y   | Y                                                                                                                                     | [x]    |
| B2  | holds every subslice's latest head                                                           | Y   | Y                                                                                                                                     | [x]    |
| B3  | doesn't hold some subslices' heads, but those are in `main` already (they went on their own) | Y   | Y                                                                                                                                     | [x]    |
| B4  | doesn't hold a dropped subslice's head                                                       | Y   | Y                                                                                                                                     | [x]    |
| B5  | holds none of an open subslice's work                                                        | Y   | Warn, naming the open subslices (devalbo, 2026-12-06: "B5 isn't a strict fail, but this is a warning/code/process smell; B6 is same") | [x]    |
| B6  | holds an older head of an open subslice, not its latest                                      | Y   | Warn, naming the commits not in (B5)                                                                                                  | [x]    |
| B7  | is a plan-only parent's closeout, every part landed or dropped (P2)                          | Y   | Y                                                                                                                                     | [x]    |

## C. Dropping a parent

The parent is set `dropped`. Answers: **L** allowed, subslices left as they are; **Warn** allowed
with a warning naming the open subslices, which are left as they are; **S** allowed, and settled (above); **D** allowed, its open subslices dropped with it; **N**
refused until its subslices are closed.

| #   | Its subslices                                        | Now | Proposed                                                                                                                                                          | Agree? |
| --- | ---------------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| C1  | none                                                 | L   | L                                                                                                                                                                 | [x]    |
| C2  | merged into its branch only: their work goes with it | L   | L, and dalbo shows the commits that never reached `main` (I)                                                                                                      | [x]    |
| C3  | landed in `main` on their own: their work stays      | L   | L                                                                                                                                                                 | [x]    |
| C4  | one or more open                                     | L   | S: was Warn, as B5 (devalbo, 2026-12-06: "C4 should be warning"); now settled, the open subslices' fate undecided (devalbo, 2026-12-06, on settling these: "yes") | [x]    |

## D. A subslice's move while its parent is…

Answers: **Y** allowed, **W** allowed with a warning, **S** allowed, and settled (above), **N** refused.

| #   | The subslice                    | Its parent is                                                                               | Now | Proposed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Agree? |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| D1  | is added (`slice add --parent`) | open                                                                                        | Y   | Y                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | [x]    |
| D2  | is added                        | landed (either)                                                                             | Y   | Y: follow-up work on a landed slice is a subslice of it (devalbo, 2026-12-06: "if a slice has landed but there's more work associated, that work should become subslices"); it lands on `main` itself (D8)                                                                                                                                                                                                                                                                                                         | [x]    |
| D3  | is added                        | `dropped`                                                                                   | Y   | S: the warning explains why it doesn't add up (a dropped slice was decided not worth doing, so a part of it can't be in play) and how to get the parent back to open (devalbo, 2026-12-06: "yeah, we need to explain the logical fallacy of this to user, maybe help them get it back to open"; then, asked whether refused or warned: "warning"). Until the drop is cleared or the subslice dropped too, the parent shows incomplete, as `dropped, planned` (R20) (devalbo, 2026-12-06, on settling these: "yes") | [x]    |
| D4  | moves to `building`             | `planned` or `building`                                                                     | Y   | Y, and the parent shows `building` (R20)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| D5  | moves to `building`             | parked (`backlog`)                                                                          | Y   | Y, and the parent shows `building`, no longer parked (R20); no warning, since a parent's open state follows its subslices                                                                                                                                                                                                                                                                                                                                                                                          | [x]    |
| D6  | moves to `building`             | landed (either)                                                                             | Y   | Y: a follow-up (D2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | [x]    |
| D6b | moves to `building`             | `dropped`                                                                                   | Y   | S, as D3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| D7  | merges into its parent's branch | open                                                                                        | Y   | Y                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | [x]    |
| D8  | merges into its parent's branch | landed: the head it landed with is recorded, so more merged into its branch reaches nothing | Y   | N: it lands on `main` itself, as follow-ups (D2) do                                                                                                                                                                                                                                                                                                                                                                                                                                                                | [x]    |
| D9  | merges into its parent's branch | `dropped`                                                                                   | Y   | S, as D3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | [x]    |
| D10 | goes to `main` on its own       | any                                                                                         | Y   | Y, through a candidate run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | [x]    |

## E. Where a branch starts from

Every merge into `main` goes through a candidate run (devalbo, 2026-12-05: "i can imagine subslice
going into main as candidate run"), and every branch's starting commit is known from its first commit's parent (R16). Answers:
**P** from the parent's branch, **M** from `main`, **E** either, as its plan says.

| #   | The branch is planned to merge…                                           | Now       | Proposed                                                                                                                         | Agree? |
| --- | ------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | ------ |
| E1  | into its parent's branch                                                  | (by hand) | P (answered: "from parents branch, generally")                                                                                   | [x]    |
| E2  | into `main`, its parent holding only a plan                               | (by hand) | M, as bfg's practice                                                                                                             | [x]    |
| E3  | into `main`, its parent having work not in `main`                         | (by hand) | M, and the candidate run checks that its starting commit is in `main`, so it carries none of the parent's work                   | [x]    |
| E4  | into `main`, stacked on another slice's handed-off head not in `main` yet | (by hand) | Y, its starting commit known (R16); the candidate run refuses it until what it's stacked on is in `main`, or takes both together | [x]    |

## F. How a parent ends

Answers: **M** `landed-on-main`, **D** `dropped`, **S** stays open, **X** a new state (name it). Each
proposal also says whether it's recorded or inferred (table R).

| #   | The parent's shape and its subslices                                             | Now       | Proposed                                                                                  | Agree? |
| --- | -------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------- | ------ |
| F1  | plan-only (P2), every part landed in `main`                                      | (by hand) | M, when the branch with its closeout lands (K3), observed or inferred                     | [x]    |
| F2  | plan-only, some parts landed, the rest `dropped`                                 | (by hand) | M, as F1                                                                                  | [x]    |
| F3  | plan-only, some parts landed, the rest parked                                    | (by hand) | S: `backlog` until the parked ones are taken up or dropped; shown as parked progress (R9) | [x]    |
| F4  | plan-only, every part `dropped`                                                  | (by hand) | D, recorded: dropping is a decision; dalbo suggests it                                    | [x]    |
| F5  | with code (P1), every subslice merged into it                                    | (by hand) | M, when its head lands, observed or inferred                                              | [x]    |
| F6  | with code, some subslices landed in `main` on their own, the rest merged into it | (by hand) | M, as F5                                                                                  | [x]    |

## G. Whether a parent's state follows its subslices

Answers: **A** dalbo sets it, **S** dalbo suggests the command, **H** by hand, dalbo says nothing,
**I** inferred and shown beside the parent, never recorded (table R).

| #   | When                                                              | Now | Proposed                                                                              | Agree? |
| --- | ----------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------- | ------ |
| G1  | its last `building` subslice is parked, the rest closed or parked | H   | I: shown as all parts parked (R9); parking the parent itself is a decision, suggested | [x]    |
| G2  | a subslice moves to `building` while the parent is parked         | H   | I: shown as a part building (R9)                                                      | [x]    |
| G3  | its last open subslice closes                                     | H   | I for landed (F); S for `dropped`, a decision                                         | [x]    |
| G4  | a part lands in `main` while the parent has code (P1)             | H   | I: the parent's branch shown behind `main` (R7), to merge `main` in (W2)              | [x]    |

## W. Rewriting history

Hashes are what's recorded, so anything that rewrites commits changes what records point at.
Answers: **Y** allowed, **N** refused (or not done), **F** allowed only with a flag.

| #   | Doing this to a slice's branch                                                                         | Now       | Proposed                                                                                                                                                                                                   | Agree? |
| --- | ------------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| W1  | rebasing it                                                                                            | (by hand) | N for now, as bfg after its rebasing went wrong; it would be nice, so it may come back once hashes moving under records is handled (devalbo, 2026-12-06: "rebasing would be nice, but it could be tricky") | [x]    |
| W2  | merging `main` into it, to keep up                                                                     | (by hand) | Y, as bfg                                                                                                                                                                                                  | [x]    |
| W3  | a review carried to the new head after `main` is merged in, when the slice's own changes didn't change | (by hand) | Y, recorded as carried from the reviewed head (bfg's `carriedFrom`)                                                                                                                                        | [x]    |
| W4  | rewriting it after a hand-off (amend, force-push)                                                      | (by hand) | N: the pinned head stays as handed off; more work is new commits and a new hand-off                                                                                                                        | [x]    |
| W5  | cherry-picking a part into `main`                                                                      | (by hand) | N: parts land by merge, so their hashes stay in `main`'s history                                                                                                                                           | [x]    |
| W6  | squashing it                                                                                           | (by hand) | N, avoided: an existing branch isn't squashed. If it must be, it's onto a new branch, `slice-NNN-squashed`, the original kept, and the squash recorded (R17)                                               | [x]    |
| W7  | deleting it once merged                                                                                | (by hand) | N by routine, as bfg; its heads stay reachable through dalbo's refs either way                                                                                                                             | [x]    |

## H. Nesting

Answers: **Y** yes, **N** no (say how it differs).

| #   | Question                                                                                    | Proposed                          | Agree? |
| --- | ------------------------------------------------------------------------------------------- | --------------------------------- | ------ |
| H1  | Do the same rules hold at every level (a subslice's subslices to it, as its to its parent)? | Y                                 | [x]    |
| H2  | Can a grandchild go to `main` on its own, skipping both levels above it?                    | Y, through a candidate run        | [x]    |
| H3  | Can a plan-only parent (P2) have a parent with code (P1), or the other way round?           | Y: each level takes its own shape | [x]    |
