# slice-047d: no approved count goes up without the words that approve it

Branch `slice-047d-lists-alike`. Decided by devalbo.

Affects: `packages/lint`: a check more, one command for every list; the nine `*.approved.json`, eight of them written again in one form; the checks that read them, in `packages/lint`, `packages/limits` and `packages/vitest-preset`

**State: the first version, for its readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `45c323c3`. A part of slice-047. Its definition of done is for devalbo to agree.

## Why this slice

"It only goes down" is held by reviewers. Each check compares the code with its list in the same commit, so a branch that raises both passes. On `main` till now, 28 rows have come new or gone up, and eight of them with no words: a folder's size and a file let by the secrets scan with slices 031b and 033, by [raises.py](raises.py). None was hidden; nothing would have said so if it had been. And the nine lists have five forms, so each is lowered its own way, most by hand.

## Interview

- devalbo, 2026-12-24: "is it clear that i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage?"
- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

## Goal

```text
$ pnpm check
✗ lists-held: naked-types.approved.json: packages/dalbo/src/x.ts is 3 where main has 1, and says nobody approved it
$ pnpm lists:today
code-smells: 4 rows lower, 1 gone; naked-types: 1 gone; the rest as they were
```

## Done when

For devalbo to agree:

- [ ] **A row that's new or higher than `main`'s fails `pnpm check` and `pnpm quick`** where it doesn't carry words of its own that `main` hasn't.
- [ ] **One that has them passes, and is said** with its words, at each run, so whoever reviews reads them.
- [ ] **Every list has one form,** but the secrets scan's, which other repos have too.
- [ ] **One command lowers them all.**
- [ ] No row is changed by the rewriting but in its form: the same counts, proven by the reader there is today.

**What isn't part of it:** whether the words are really devalbo's. No check can know that; it's what the review is for.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer who writes the new check's tests.

### The design

Contract: [listsHeld.contract.ts](listsHeld.contract.ts).

1. **`lists-held`, a check more,** in `packages/lint/src/counts/held/`, on slice-047a's list, in the static stage. It reads all nine by the one reader there is, `LISTS` in `counts/approved.ts`, which gives each row a name and a count.
2. **Compared with where the branch left `main`,** `git merge-base HEAD main`, so a branch that's behind isn't told of rows `main` has lowered since. After `main` is merged in, that's `main`'s head, and a merge that brought an old count back is caught. On `main` itself it's compared with `origin/main`, as `commit-messages` is.
3. **Words of its own:** the row's `approvedBy`, there now and not there, or not the same, at that commit. Words over the whole list don't do, or one sentence would let any row by.
4. **A file or a folder that's moved is a new row,** and needs words as any. The message says where the same count went from, if a row of that list fell by as much, so it's quick to judge.
5. **A list that's new,** or that `main` has in its old form, is compared by what the reader makes of it; one `main` hasn't at all passes, saying so.
6. **The form:** `{ "approvedBy", "rows": [{ …what it's for, "most", "approvedBy"? }] }`. A row that lets by a thing, and no count, has no `most`. What a list has beside, `forLater`, `measured` and `forGood`, stays. `entries` and `count` become `most`; `approved`, `oversized` and `files` become `rows`; `approval` becomes `approvedBy`.
7. **`pnpm lists:today`** lowers every row to what its check counts, takes out those at none, and raises none; `--raise <list> --approved-by "<words>"` raises that one's, each with the words. `codeSmells.ts --today` goes: `AGENTS.md` and the guide name the new one.
8. **`secrets-scan-allowed` keeps its form,** since `dalbo secrets-scan` reads it in any repo. It's held to `main` as the rest are, so its rows take an `approvedBy` too, which may be left out in one that's there.

### What it changes, and what that reaches

- **Adds:** `lists-held`, `pnpm lists:today`. **Reworks:** eight lists' form, and what reads each. **Takes out:** `--today` in three programs, for the one.
- **Reaches:** every branch with an old form of a list: it takes `main`, then runs `pnpm lists:today`, and never merges a list by hand, as now.
- **Crosses:** slice-051, which changes two of the lists: after it.
- **The guide's pages, and their words:** `building.md` and `style-guide.md`, for `--today`: "`pnpm lists:today` lowers every approved list, in the same commit." `reviewing.md`: "`lists-held` prints each row that went up with its words: read them, and ask devalbo where you doubt them."

## Implementation steps

1. The check, over the lists as they are. It's whole by itself.
2. The one form, by a script, and the readers.
3. The one command; the docs.

## Validation

- **Each of the nine lists,** a row raised by one, and a new row: refused; with words, passed and said; with `main`'s own old words, refused.
- **A branch behind `main`,** where `main` lowered a row: passes. The same after a merge that kept the old count: refused.
- **Git given, never run,** as `commit-messages`' tests have it. No `main`, or a clone without its history: refused, saying so, and never passed.
- **`raises.py`'s eight,** each commit's lists given to the check: found, all eight.
- **The rewriting:** `LISTS` gives the same rows from each list before and after.
- `pnpm check`.

## Timings

`lists-held` under a second: it reads eighteen small files.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** outlined with slice-047.
- **2026-12-28:** drafted, with what `main`'s history shows.
- **Next:** devalbo, on what done means; its readers.
