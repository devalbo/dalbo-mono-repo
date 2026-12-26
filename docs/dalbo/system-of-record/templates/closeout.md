# slice-NNN's closeout

Written after the land, by the plan reviewer, who coordinates the closeout and the retro (devalbo, 2026-12-20: "let's
have plan reviewer coordinate closeouts and retros going forward"), in `slices/<slice>/closeout.md` on `records` ([merging](../../../guide/processes/merging.md),
"The closeout is written after the land"). Every heading stays, as written here, so the dailies' part 13 reads the riders
by tool (`check-findings.py`; cl-ops1 msg 160, finding 11).

## The definition of done

Each line of what was agreed as an idea: so, not so, or waiting, with what showed it; or "none agreed: designed before 2026-12-26".

## Done when

Each line of the plan's Done when, ticked, with its proof: a test's path, a scenario's tag, a commit, a run's line.

## The branch and its commits

The branch, its first and last commit, each commit by step or amendment.

## The checks

The candidate's `pnpm check`: its block id, its tasks and time, each kind's count. `pnpm outdated -r`, and what was upgraded
or not, why.

## The merge and the land

The candidate, the land's commit on `main`, what was pushed, the landing's block ids; anything that stopped it.

## The slice's facts

Its rows from the store, read with `main`'s dalbo: added, assigned, started, each state, landed.

## The docs

Each doc the slice changed, on `main` and on `records`; the catalog's rows.

## What went differently

Short, pointing to the plan's own section for the whole.

## What rode

One line a rider, each ending with where it went. A nit is fixed in the review's rework, its next touch, and rides
only where devalbo let it, for a cost they judged (devalbo, 2026-12-16: "if you find a nit, it should be handled in rework
unless there's an identifiable cost... and i don't trust a clanker's evaluation of the cost, so objections should be
brought to me"; P29); so a rider names devalbo's word:

1. **<the finding, in a few words>** (<reviewer>'s <n>): <what it is>. → item <N> / slice-<NNN> / done at `<commit>` / no
   item: <why>

## What's left

Anything the slice didn't do that it meant to, and where it went.
