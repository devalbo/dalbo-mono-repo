# slice-046h: the open candidate, and what's lining up for the next

Branch `slice-046h-candidates`. Decided by devalbo.

Affects: `packages/dalbo`: `src/commits/candidates/`, `src/pages/views/`, then the catalog; the README; the guide's `commands.md`

**State: drafted** 2026-12-24 (UTC) by cl-albo1, read against `main` at `38bcd916`; not approved yet. A part of [slice-046](../slice-046/plan-draft.md) (`RB-h9RJj`). Needs slices 048 and 048a first.

## Why this slice

devalbo typed `dalbo view candidates` four times on 2026-12-24, and a clanker answered by hand each time, three times cl-ops1 and once cl-albo1, trying branch after branch.

## Interview

- devalbo, 2026-12-24, asked "Shall I design `view candidates` next, as its own subslice of slice-046?", shown the answer made by hand: "yes".
- devalbo, the same day, of views: "we should return the full data and let the views cherry pick what they need".

## Goal

```text
$ dalbo view candidates
On main at 267916e6.

CANDIDATE     none open; the last, 2026-12-24-3-attempt-1, is on main

LINING UP   HEAD      LAST COMMIT  COMMITS         BEHIND MAIN  ON MAIN  WITH EACH OTHER
slice-048   a53c28e1  7 min        2               -            -        slice-044, 2 files
  and 1 commit on slice-048.verification, not joined yet
slice-044   6b54d478  5 min        12              -            -        slice-048, 2 files
slice-046b  e07ef042  6 min        its plan alone  -           -        -
slice-023f  d3245c1c  7 min        its plan alone  -           -        -
slice-046c  fed2608e  25 min       its plan alone  -           -        -

How a candidate's check went, and who has signed off what, isn't kept yet. Which files conflict: dalbo view conflicts
```

Those are the day's branches at 18:16 UTC. With one open, its line is: `2026-12-24-3-attempt-1, made 12 min ago, holds slice-045b, not landed`. A slice that had another merged in before it landed says so, as slice-046b did at 18:40: `6, slice-048's among them`.

## Done when

- [ ] A candidate that hasn't landed is shown, with when it was made and the slices in it; with none, the last one and where it went: scenarios CAND-01 and 02.
- [ ] One whose slice has moved on since says so, by how many commits: CAND-03.
- [ ] One that `main` has moved past, and one tried again, say so, and the first that's so is said; one of two slices isn't taken to be made on the first one's merge: CAND-04, 05 and 09.
- [ ] Each slice being built is there once, with its head, its commits, how far behind `main` it is, and what it conflicts with: CAND-06.
- [ ] Work on a slice's other branches that its own hasn't is said: CAND-07.
- [ ] A slice with another's unlanded branch merged in isn't said to be in the other's candidate, and says whose commits are among its own: CAND-10.
- [ ] A slice being built whose plan is on `main` already isn't said to be in any candidate, nor among another's commits, and says it can't be seen: CAND-12.
- [ ] With slices typed, those alone line up; one there isn't is refused before git is asked: CAND-11.
- [ ] A slice whose branch isn't here, or with no start kept, is shown and says so: CAND-08.
- [ ] By hand, on the real branches, beside a count by hand.

## Design and contracts

The contract is [candidates.contract.ts](candidates.contract.ts), its examples beside it.

1. **From git and the slices' states, so it needs nothing recorded that isn't.** A candidate is a branch named `candidate/<onto>/<date>-<n>-attempt-<k>`, as cl-ops1 makes each one now.
2. **What git can say of a candidate, and no more:** it's on `main`; a later attempt of it is there; `main` has a commit it hasn't; or it's **not landed.** That's not "could land": cl-ops1's at 18:23 and 18:30 had failed their checks (692#2), and nothing git has says so. slice-003c's rows will.
   - **Whether `main` has moved is one question, does it have `main`'s head in it,** which is what a fast-forward needs. Not its first parent: a candidate of slices 043 and 040a had 043's merge as that (692#1).
3. **What's in it is read from git too:** a slice being built whose plan is in the candidate, its start having put the plan in its branch's first commit, and the row of its start saying where. Not its commits: a branch that had another's merged in before it landed has that one's too, and would be said to be in the other's candidate (cl-rv1/628#1). Tried on the four branches in flight at 18:53 UTC and slice-048's candidate: each right. The same question says whose commits are among a slice's own. One started with no plan isn't looked for in a candidate, and says so; **and so does one whose plan is on `main` already,** landed in part or taken up again, since every branch with `main` in it has that file (cl-vk7/514#1, cl-ops1/707#1). None is so today. Where the slice's branch has more since, the candidate is of an older head, and the view says by how many.
4. **How a slice stands isn't guessed.** By hand I wrote "built, its scenarios pass; to review", from a commit's words. Rows can't say that before slices 035 and 003b, so the view gives what git has, and its last line says what's missing. **Then slice-046g, `view landings`, says whose move each is.** It takes this answer and adds to it, so the two can't come to differ.
5. **Commits on its other branches.** At 18:14 slice-048's scenarios and its build were joined on `slice-048.verification` and not yet on its own branch, so its head alone said less than there was. A branch named for the slice with a purpose after it, `.verification`, `.implementation`, `.reconciliation`, is looked at. What a candidate not landed has already isn't said: cl-ops1 makes them from `.reconciliation`, and the slice's own branch may never get it (692).
6. **The order isn't the order to land in,** which cl-ops1 decides and nothing keeps yet: those with work of their own first, the last committed first; then those with their plan alone.
7. **Conflicts are slice-048a's answer, taken as it is.** The files are `view conflicts`' to list.
8. **How far its check is:** not here. It's slice-046f's, and the candidate's line can say it once that's there.
9. **A folder of its own,** `src/commits/candidates/`: `src/commits/` is at its 12 files with slice-048's.
10. **`dalbo view candidates [<slice>…]`,** as `view conflicts` takes them: those slices' rows alone. It's also what ends it in `commandsRecorded.test.ts`, which runs each command there is and holds that none asks git: given a slice there isn't, it's refused first (cl-ops1/692).

**What it changes:** the views and the catalog. **What it reaches:** slice-046g and slice-003c, whose `candidate list` this is in all but its rows. **Crosses:** slices 046b and 046c, which add views in the same folder.

### Left out

- `log candidates`, those before: from slice-003c's rows, as slice-046's Design 12 has it.
- Making or landing one: slice-003c.

## Implementation steps

1. The catalog's entry and the scenarios, written by someone other than the builder.
2. git's port, on a stand-in for it: no test runs a real one.
3. `CandidatesOf`, with its unit tests.
4. The command, and the docs: `commands.md` and the README.

## Validation

`pnpm check`, with CAND-01 to 12 in `view-candidates.feature`; before the hand-off, `view.feature`, whose ROAD-06 lists the views, and `commandsRecorded.test.ts`, both of which slice-048 failed on. Then the last Done when by hand.

## Timings

One: the command on a copy of the day's rows and the day's real branches, beside `view conflicts`. Kept and shown, holding nothing up. **It had a limit, taken out** (devalbo, 2026-12-29T17:42:15.252Z: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work"). `view conflicts`, which it's built on, took 0.7 s with three branches on 2026-12-26, at a load of 3.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, from the answer made by hand.
- **2026-12-24 (UTC):** added to dalbo, 18:26.
- **2026-12-24 (UTC), the second version:** sent back by cl-ops1 (692) and cl-rv1 (628), one thing each that blocks. `madeOn` is gone; what holds what is read from the plans; "could land" is "not landed"; `carries`; `BranchBeginning`; slices may be typed.
- **2026-12-24 (UTC):** yes from cl-vk7 (514) and cl-ops1 (707), with one that rides, the same: a plan that's on `main` already. In, as `canBeSeen` and CAND-12.
- **Next:** read again by cl-ops1, who uses it most, cl-rv1 and cl-vk7; then approved by devalbo.
