# slice-047d: no approved count goes up without the words that approve it

Branch `slice-047d-lists-alike`. Decided by devalbo.

Affects: `packages/lint`: a check more, one command for every list; the nine `*.approved.json`, eight of them written again in one form; the checks that read them, in `packages/lint`, `packages/limits` and `packages/vitest-preset`

**State: the third version, agreed by all four readers, for devalbo's approval,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `3a37a16d`, with its contract. A part of slice-047. What done means is agreed (devalbo, 2026-12-28: "yes"). After slice-051.

## Why this slice

"It only goes down" is held by reviewers. Each check compares the code with its list in the same commit, so a branch that raises both passes. On `main` till now, 28 rows have come new or gone up, and eight of them with no words: a folder's size and a file let by the secrets scan with slices 031b and 033, by [raises.py](raises.py). None was hidden; nothing would have said so if it had been. And the nine lists have five forms, so each is lowered its own way, most by hand.

## Interview

- devalbo, 2026-12-24: "is it clear that i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage?"
- devalbo, 2026-12-28: "didn't we already have something that prevented counts from going up?": yes, against the code; this is the list against `main`'s. "should this comparison be against main or against where the "system of record" records these stats": then "yes", `main`.
- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

## Goal

```text
$ pnpm check
✗ lists-held: naked-types.approved.json: packages/dalbo/src/x.ts is 3 where main has 1, and says nobody approved it
$ pnpm lists:today
code-smells: 4 rows lower, 1 gone; naked-types: 1 gone; the rest as they were
```

## Done when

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

1. **`lists-held`, a check more,** in `packages/lint/src/counts/held/`, on slice-047a's list, in the static stage. It reads all nine by the one reader there is, `LISTS` in `counts/approved.ts`, which gives each row a name and a count. **The nine are named:** one that's not there, or renamed, is refused, but the two that `LISTS` says a repo may be without. **Two rows of one name are refused,** since today's reader adds them up. The secrets scan's are named by file and `sha256`: by file alone its 46 rows have 15 names, and a new one wouldn't be seen.
2. **Compared with where the branch left `main`,** `git merge-base HEAD main`, so a branch that's behind isn't told of rows `main` has lowered since. After `main` is merged in, that's `main`'s head, and a merge that brought an old count back is caught. In a merge not committed yet, `MERGE_HEAD` is asked with `HEAD`. On `main` itself it's compared with `origin/main`, as `commit-messages` is. **`main`'s list and not the history on `records`:** the list is the limit devalbo has allowed, kept with the code; the history is what was counted, can be behind, and isn't there in a fresh clone or another project.
3. **Words of its own:** the row's `approvedBy`, in words that list has never had **up to the commit it's compared with,** in any row or over the whole. Asked of `main` itself, every raise devalbo approved would fail between a land and its push (cl-rv1/853#1, cl-vk7/711#3). So neither a neighbour's words will do, copied, nor its own old ones, where a row went and comes back. One `git log -S` for each raised row that has words, so nearly always none, looking for them as the file has them, each `"` as JSON's `\"` (cl-rp1/789#1). **A clone with part of its history can't say, and is refused,** `HISTORY_CUT_SHORT`. **So a "yes" is kept with its day and what it was about,** or a second plain "yes" is refused; the refusal says that (cl-ops1/1068#1). Several rows may have the same new words: one answer of devalbo's can be of several.
   - **A count that becomes none is a raise:** it lets by any number.
   - **What's beside the rows is held too:** each entry new in `forLater` or `forGood`, by its own `approvedBy`; and `measured`, which says how each rule is set: one that differs from `main`'s needs a new `measuredApprovedBy`. Else a rule moved to `forLater` takes its finds out of the count, and its row falls.
4. **A file or a folder that's moved is a new row,** and needs words as any. The message says where the same count went from, if a row of that list fell by as much, so it's quick to judge.
5. **A list that's new,** or that `main` has in its old form, is compared by what the reader makes of it; one `main` hasn't at all passes, saying so.
6. **The form:** `{ "approvedBy", "rows": [{ …what it's for, "most", "approvedBy"? }] }`. A row that lets by a thing, and no count, has no `most`. What a list has beside, `forLater`, `measured` and `forGood`, stays. `entries` and `count` become `most`; `approved`, `oversized` and `files` become `rows`; `approval` becomes `approvedBy`.
7. **`pnpm lists:today`** lowers every row to what its check counts, takes out those at none, and raises none; `--raise <list> --approved-by "<words>"` raises that one's, each with the words. `codeSmells.ts --today` goes: `AGENTS.md` and the guide name the new one.
8. **`secrets-scan-allowed` keeps its form,** since `dalbo secrets-scan` reads it in any repo. It's held to `main` as the rest are, by the words each row has already, `approved`.
9. **`approvedBy` may be a link to a recorded approval later,** in the same form, once dalbo keeps them. Then a check can look it up. Nothing's built for it here.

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

- **Each of the nine lists,** a row raised by one, and a new row: refused; with words, passed and said; with `main`'s own old words, refused; with its neighbour's, refused; old words that have a quotation in them, refused; one that went from `main` and comes back with its old words, refused; a count that becomes none, refused.
- **Beside the rows:** a rule added to `forLater`, a file to `forGood`, a rule's setting changed in `measured`: each refused with no words, and said with them.
- **A fourteenth secret in a file that has thirteen:** refused. **Two rows of one name,** and a list renamed: refused.
- **A branch behind `main`,** where `main` lowered a row: passes. The same after a merge that kept the old count: refused.
- **On `main`, landed and not pushed:** an approved raise passes. **A branch behind `main`,** where the same words have landed since with another slice: passes.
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
- **2026-12-28, the second version:** seven ways round it closed, by all four readers. The first is `reviews/design/plan-first-56ab2df6.md`.
- **2026-12-28, the third version:** the words are asked of the commit compared with. The second is `reviews/design/plan-second-61bc25f8.md`.
- **2026-12-28:** agreed by all four; slice-055h's landing lowered rows of the lists and changed nothing it rests on.
- **Next:** devalbo's approval.
