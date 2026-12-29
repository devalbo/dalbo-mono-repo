# slice-047d: no approved count goes up without the words that approve it

Branch `slice-047d-lists-alike`. Decided by devalbo.

Affects: `packages/lint`: a check more, one command for every list; the nine `*.approved.json` there are once slice-062c is in, eight of them written again in one form; the checks that read them, in `packages/lint`, `packages/limits` and `packages/vitest-preset`

**State: approved by devalbo, 2026-12-29T04:37:44.916Z, "yes, and anywhere else approvals might be required";** the seventh version, by cl-albo1. The sixth was approved the same day, "yes", read as `cdf345a2`. The fourth was approved before it ("yes, 47d approved", 2026-12-28), at `76ff7ce8`. What changed is in the story. Read against `main` at `9b65f3be`, with its contract. A part of slice-047. What done means is agreed (devalbo, 2026-12-28: "yes"). After slice-051, which has landed. Built beside slices 062b and 062c, and handed off on top of both: slice-062c takes `part-rules.approved.json` away, the tenth list there is till then.

## Why this slice

"It only goes down" is held by reviewers. Each check compares the code with its list in the same commit, so a branch that raises both passes. On `main` till now, 36 rows have come new or gone up, and eight of them with no words: a folder's size and a file let by the secrets scan with slices 031b and 033, by [raises.py](raises.py). None was hidden; nothing would have said so if it had been. And the nine lists have five forms, so each is lowered its own way, most by hand.

## Interview

- devalbo, 2026-12-24: "is it clear that i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage?"
- devalbo, 2026-12-28: "didn't we already have something that prevented counts from going up?": yes, against the code; this is the list against `main`'s. "should this comparison be against main or against where the "system of record" records these stats": then "yes", `main`.
- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

- devalbo, 2026-12-28, shown the third version: "should approvedBy be broken up so that more details can be queried (i.e. approver agent ID, timestamp)"; then "make times mandatory, and use noon for old dates without times"; and "make a note in the slice/contract as well", "so that someone asking why everything before a certain date is noon can find an answer".

> **Note: noon is a stand-in.** An approval from before this slice at `T12:00:00.000Z` is one whose time wasn't kept: its day is right, and its hour isn't known. Every later one has the time it was said.

## Goal

```text
$ pnpm check
✗ lists-held: naked-types.approved.json: packages/dalbo/src/x.ts is 3 where main has 1, and says nobody approved it
$ pnpm lists:today
code-smells: 4 rows lower, 1 gone; naked-types: 1 gone; the rest as they were
```

## Done when

- [x] **A row that's new or higher than `main`'s fails `pnpm check` and `pnpm quick`** where it doesn't carry an approval of its own, new to that list. _Shown by:_ `lists-held`, in `moon.yml` and in `CHECK_LIST` for every command; and `packages/lint/tests/unit/counts/held/`, each list by `raisedIn.test.ts`.
- [x] **One that has it passes, and is said** with who, when and their words, at each run, so whoever reviews reads them. _Shown by:_ the same tests, each with its line.
- [x] **Every list has one form,** but the secrets scan's, which other repos have too. _Shown by:_ the eight files, and `HELD`'s one way to read them.
- [x] **One command lowers them all.** _Shown by:_ `pnpm lists:today`, used for this slice's own two merges; `tests/unit/counts/today/`.
- [x] No row is changed by the rewriting but in its form: the same counts, proven by the reader there is today. _Shown by:_ the 446 rows read by `main`'s reader, by the new one and by the old forms' reader: the same.

**What isn't part of it:** whether the words are really devalbo's. No check can know that; it's what the review is for.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer who writes the new check's tests.

### The design

Contract: [listsHeld.contract.ts](listsHeld.contract.ts).

1. **`lists-held`, a check more,** in `packages/lint/src/counts/held/`, on slice-047a's list, in the static stage. It reads all nine by the one reader there is, `LISTS` in `counts/approved.ts`, which gives each row a name and a count. **The nine are named:** one that's not there, or renamed, is refused, but the two that `LISTS` says a repo may be without. **So is any other `*.approved.json` at the root,** `LIST_UNNAMED`, so a new list can't be held by nobody (cl-rp1/918#3). **Two rows of one name are refused,** since today's reader adds them up. The secrets scan's are named by file and `sha256`: by file alone its 46 rows have 15 names, and a new one wouldn't be seen.
2. **Compared with where the branch left `main`,** `git merge-base HEAD main`, so a branch that's behind isn't told of rows `main` has lowered since. After `main` is merged in, that's `main`'s head, and a merge that brought an old count back is caught. In a merge not committed yet, it's `git merge-base main HEAD MERGE_HEAD`, in that order. On `main` itself it's compared with `origin/main`, as `commit-messages` is. **`main`'s list and not the history on `records`:** the list is the limit devalbo has allowed, kept with the code; the history is what was counted, can be behind, and isn't there in a fresh clone or another project.
3. **An approval of its own, in parts** (devalbo, 2026-12-28: "should approvedBy be broken up so that more details can be queried (i.e. approver agent ID, timestamp)"): `approver`, `at`, `asked` and `words`.
   - **Its `at` tells it from every other,** so a second plain "yes" is taken. It's one the list has never had **up to the commit it's compared with,** in any row or over the whole. Asked of `main` itself, every raise devalbo approved would fail between a land and its push (cl-rv1/853#1, cl-vk7/711#3). So neither a neighbour's will do, copied, nor its own old one, where a row went and comes back. One `git log -S --diff-merges=separate --full-history` for each raised row that has one, so nearly always none: merges looked in too, since a row is often raised as slices are joined. It looks for its `at`, the secrets scan's too (8). **A clone with part of its history can't say, and is refused,** `HISTORY_CUT_SHORT`.
   - **Several rows may have the same new one:** one answer of devalbo's can be of several.
   - **`approver` is one of those the workspace names, in `dalbo/approvers.json`,** `{ "approvers": ["devalbo"] }`, beside `dalbo/workflows.json` (devalbo, 2026-12-29: "where does the list of approvers come from? i feel like that's a workspace config thing, isn't it?"). **Read as it is at the commit compared with, and never as the branch has it,** so a clanker can't approve its own raise by adding its own name. A branch that changes it is told so at each run, for whoever reviews. Where `main` has no such file, or it names nobody, every raise is refused, saying to land it first. **It's with the code, and not in `config.json` on `records`:** a check has to read it in a fresh clone, at a commit, and that file is in force as soon as it's edited. So a list's own `approvedBy` is a record and gives nobody a right, and may be empty, as four lists have none over the whole (cl-rp1/918#1).
   - **`at` always has its time** (devalbo, 2026-12-28: "make times mandatory, and use noon for old dates without times"). One approved before this, with a day alone, is written at noon of it, UTC, `T12:00:00.000Z`. A raise is given the time it was said. **Whoever wonders at the noons finds why in the list itself:** each that has one begins with a `note`, "Approvals before <the day this lands> are at noon UTC because their times weren't kept: the day is right, the hour is a stand-in. slice-047d.", the day written in as it lands. The same is beside `approvalSchema` in the code, and in the guide.
   - **A count that becomes none is a raise:** it lets by any number.
   - **What's beside the rows is held too:** each entry new in `forLater` or `forGood`, by its own `approvedBy`; and `measured`, which says how each rule is set: one that differs from `main`'s needs a new `measuredApprovedBy`. Else a rule moved to `forLater` takes its finds out of the count, and its row falls.
4. **A file or a folder that's moved is a new row,** and needs an approval as any. The message says where the same count went from, if a row of that list fell by as much, so it's quick to judge.
5. **A list that's new,** or that `main` has in its old form, is compared by what the reader makes of it; one `main` hasn't at all passes, saying so. **The old forms' reader is needed till this is on `main`,** and goes in the next landing after it: item 384, let by devalbo, 2026-12-29: "2 - ok".
6. **The form:** `{ "approvedBy": [approval, …], "rows": [{ …what it's for, "most", "approvedBy"? }] }`. A row that lets by a thing, and no count, has no `most`. What a list has beside, `forLater`, `measured` and `forGood`, stays. `entries` and `count` become `most`; `approved`, `oversized` and `files` become `rows`; `approval` and today's `approvedBy`, each a sentence, are taken apart by hand into the parts, nothing left out: five lists' and the rows' of `switched-off-checks`. `lint-counts` has two approvals over the whole, so it's a list.
7. **`pnpm lists:today`** lowers every row to what its check counts, takes out those at none, and raises none; `--raise <list> --approver <name> --at <when> --asked "<what>" --words "<theirs>"` raises that one's, each with the approval. None is implied, the time least of all: it's when they said it. `codeSmells.ts --today` goes: `AGENTS.md` and the guide name the new one.
8. **`secrets-scan-allowed` keeps its form,** since `dalbo secrets-scan` reads it in any repo. It's held to `main` as the rest are. **A row that's new begins its `approved` with who and when, the time given,** `devalbo, 2026-12-29T04:36:55.685Z: "yes"`, with what was asked after the time where it's wanted. The two are read from there and asked as any approval's: the approver one that's named, the time one the list has never had. With a day alone it's `no-time`, refused, and the refusal shows the form. So an old approval with a note after it is refused, as slice-031b's six and slice-033's one would have been (cl-rv1/1007#1): the whole sentence, as the sixth version had it, let them by. **The rows there are now stay as they are.** devalbo, asked for the time in every new one: "yes, and anywhere else approvals might be required" (2026-12-29T04:37:44.916Z).
9. **It may be a link to a recorded approval later,** once dalbo keeps them: the parts are what such a fact has, so each can be made into one. Then a check can look it up. Nothing's built for it here.

### What it rests on

git 2.50.1's own pages, as installed here.

| It relies on                                                           | The source says                                                                                                                                                                                | Where                                           | So                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| where a branch left `main` can be asked with a merge not committed yet | "one is specified by the first commit argument on the command line; the other commit is a (possibly hypothetical) commit that is a merge across all the remaining commits on the command line" | `git help merge-base`, Operation modes          | `main` is given first: `git merge-base main HEAD MERGE_HEAD`. Given last it answers for another question: with slice-046f1's head and `main` being merged, `16cc9668`, where the branch left, and not `9b65f3be`. A test holds the order |
| there's one such commit                                                | "Note that there can be more than one merge base for a pair of commits."                                                                                                                       | `git help merge-base`, Description              | the one git prints is taken: each is on `main`, so its lists were held as they landed                                                                                                                                                    |
| `MERGE_HEAD` is there while a merge isn't committed                    | "records the commit(s) which you are merging into your branch when you run git merge"                                                                                                          | `git help revisions`, `MERGE_HEAD`              | asked for as `gitCheckpoints.ts` does                                                                                                                                                                                                    |
| `log -S` finds when a text came                                        | "Look for differences that change the number of occurrences of the specified <string> (i.e. addition/deletion) in a file."                                                                     | `git help log`, `-S`                            | an approval's `at` is looked for so, as a plain text and no pattern                                                                                                                                                                      |
| and finds it where a merge brought it                                  | "Specify diff format to be used for merge commits. Default is `off`"                                                                                                                           | `git help log`, `--diff-merges`                 | `--diff-merges=separate` is given, or an approval written as a slice is joined is never found: slice-063's, "47 files and 49 uses", is in the landing's own merge, and a plain `log -S` finds nothing                                    |
| and finds one that went again before the end                           | "it prunes some side branches if the end result is the same"                                                                                                                                   | `git help log`, Default mode                    | `--full-history` is given                                                                                                                                                                                                                |
| a clone with part of its history says so                               | "When the repository is shallow print "true", otherwise "false"."                                                                                                                              | `git help rev-parse`, `--is-shallow-repository` | `HISTORY_CUT_SHORT`, asked as `commitMessages/onBranch.ts` does                                                                                                                                                                          |

### What it changes, and what that reaches

- **Adds:** `lists-held`, `pnpm lists:today`, `dalbo/approvers.json`. **Reworks:** eight lists' form, and what reads each. **Takes out:** `--today` in three programs, for the one.
- **Reaches:** every branch with an old form of a list: it takes `main`, then runs `pnpm lists:today`, and never merges a list by hand, as now.
- **Crosses:** slices 062b and 062c, which change three of the lists and take a tenth away: step 2 is made on top of them, by its script.
- **The guide's pages, and their words:** `style-guide.md`, where it tells of the approved lists: "An approval has who, when, what they were asked and their words. **One at noon UTC exactly, from before slice-047d, is one whose time wasn't kept:** the day is right, the hour is a stand-in." `building.md` and `style-guide.md`, for `--today`: "`pnpm lists:today` lowers every approved list, in the same commit." `reviewing.md`: "`lists-held` prints each row that went up with its words: read them, and ask devalbo where you doubt them."

## Implementation steps

1. The check, over the lists as they are. A raise in `naked-types`, whose rows have no place for an approval yet, is refused whatever it says, till step 2. The two land together.
2. The one form, by a script, and the readers.
3. The one command; the docs.

## Validation

- **Each of the nine lists,** a row raised by one, and a new row: refused; with an approval of its own, passed and said; with `main`'s own old one, refused; with its neighbour's, refused; in the secrets scan's, one with a day alone, refused as `no-time`; an old one with a note after it, refused; an old one's time in a new sentence, refused; two plain "yes" of one day, each with its time, taken; one that went from `main` and comes back with its old approval, refused; a count that becomes none, refused.
- **Beside the rows:** a rule added to `forLater`, a file to `forGood`, a rule's setting changed in `measured`: each refused with no approval, and said with one.
- **An approval that came in a merge itself,** taken for another row later: refused, as is one that came and went on a side branch. **A merge not committed yet,** its order of commits held.
- **An approver:** one that `main`'s `dalbo/approvers.json` names, taken; one that only the branch's names, refused, and the change to the file said; no such file on `main`, or nobody in it, each raise refused, saying why. **A tenth `*.approved.json`** at the root: refused.
- **A fourteenth secret in a file that has thirteen:** refused. **Two rows of one name,** and a list renamed: refused.
- **A branch behind `main`,** where `main` lowered a row: passes. The same after a merge that kept the old count: refused.
- **On `main`, landed and not pushed:** an approved raise passes. **A branch behind `main`,** where the same approval has landed since with another slice: passes.
- **Git given, never run,** as `commit-messages`' tests have it. No `main`, or a clone without its history: refused, saying so, and never passed.
- **`raises.py`'s eight,** each commit's lists given to the check: found, all eight.
- **The rewriting:** `LISTS` gives the same rows from each list before and after.
- **An approval:** the same words with another `at`, taken; the same `at` with other words, refused; a day with no time, refused, in any row; a clanker's name as the approver, refused, and so is one named in a list's `approvedBy` alone.
- **The sentences taken apart:** each beside its parts, read by the reviewer, each at noon of the day it names. Each list with a noon has its `note`.
- `pnpm check`.

## Timings

`lists-held` under a second: it reads eighteen small files.

## Verification record

| Step                   | Commit                       | Verified by                 | Came back                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | ---------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1                      | `ad5407bb0`, `97486db05`     | cl-rp1                      | `lists-held`, within every count                                                                                                                                                                                                                                                                                                                                                       |
| 2, 3                   | `28c8fcc6c`, `799261496`     | cl-rp1                      | the lists in one form, `pnpm lists:today`, and the docs. 30 faults planted at `6ae952d09`: 27 caught, 3 got past, each held now                                                                                                                                                                                                                                                        |
| 4, the seventh version | `fa873d90a`                  | cl-rp1, with cl-rv1's tests | the two merges after it have the candidate of slices 046f1, 062b and 062c, and cl-rv1's last tests                                                                                                                                                                                                                                                                                     |
| all of it              | `88043cd8f`                  | cl-rp1                      | 48 static checks; units, coverage at 100%: lint 1,419, limits, brands and vitest-preset; lint's integration tests. 19 more faults planted: 18 caught, and the last is held now, by a test in this commit                                                                                                                                                                               |
| cl-rv1's review        | `cb8a24cb6`, and this commit | cl-rp1                      | sent back at `32ca51229` (cl-rv1/1019): 78 faults planted by cl-rv1, 70 caught; `raises.py`'s eight raises of `main`'s history all refused, by cl-rv1. Its four are mended, each test seen to fail first where the code was wrong. 19 faults planted again at `cb8a24cb6`: 18 caught, and the last, the secrets scan's list among those brought down, is held by a test in this commit |

## What went differently from the plan, and why

- **What the lists have above their rows is a shape in `dalbo-brands`,** `ABOVE_ROWS`, since the checks that read them are in three packages and none of those needs a new dependency for it. It asks only that an approval has parts; which parts is `lists-held`'s to say.
- **Three lists are brought down by their own code,** `code-smells`, `lint-counts` and `config-by-convention`, since a count doesn't say all that's in them; five by what their check prints with `--json`; the secrets scan's by hand, since each row is by a match's hash.
- **Where one list would rise, the others are still lowered,** and it exits 1. The plan didn't say.
- **A new row that says why too is written by hand:** of `switched-off-checks`, `coverage-exclusions`, and `config-conventions` where there's a list.
- **The contract's `Held.approved` is of `Approved`,** a raised row whose approval is there by its type, so what says it has no case for one that has none (cl-rv1/1008#2).
- **A root with none of the checks is refused,** exit 2: it would have said every list was as it was.
- **The three `--today` options are gone,** and are a usage error.
- **`--raise` refuses a list it can't raise,** exit 2: the secrets scan's, which is written by hand, and one whose check isn't at that root. It had said that every list was as it was (cl-rv1/1019#2, and the second found while mending it).
- **`limits`' reader of keys given twice is gone:** the old forms had a file as a key, and a row given twice is refused by its name.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24:** outlined with slice-047.
- **2026-12-28:** drafted, with what `main`'s history shows.
- **2026-12-28, the second version:** seven ways round it closed, by all four readers. The first is `reviews/design/plan-first-56ab2df6.md`.
- **2026-12-28, the third version:** the words are asked of the commit compared with. The second is `reviews/design/plan-second-61bc25f8.md`.
- **2026-12-28:** agreed by all four; slice-055h's landing lowered rows of the lists and changed nothing it rests on.
- **2026-12-28, the fourth version:** shown to devalbo, who asked that an approval be in parts, its time always given, and noon where an old one has none. The third is `reviews/design/plan-third-e7f8c7c0.md`.
- **2026-12-28:** approved by devalbo, and handed to cl-ops1's build queue.
- **2026-12-29, the fifth version:** cl-rp1/918's three, as it came to build it: four lists have no approval over the whole, the old forms name nobody, and a list that isn't named went by. **"What it rests on" found two more:** a plain `git log -S` doesn't look in merges, where slice-063's own approval is, and `merge-base` has to have `main` first. The fourth is `reviews/design/plan-fourth-76ff7ce8.md`, and its contract beside it.
- **2026-12-29, the sixth version:** devalbo said yes to the third change and to what's left for the next landing, and has who may approve named in the workspace's config. So nobody's name is in the code, and there's no rule for a repo where no list names anybody. The fifth is `reviews/design/plan-fifth-e1c7934e.md`.
- **2026-12-29:** approved by devalbo, "yes" (ask 248).
- **2026-12-29, the seventh version, approved by devalbo at 2026-12-29T04:37:44.916Z:** a new row in the secrets scan's list has its approval's time, as every other list's. cl-rv1 found that the sixth let an old approval by with a note added (1007#1). The sixth is `reviews/design/plan-sixth-7257b792.md`.
- **2026-12-29:** built by cl-rp1: `lists-held`; slices 062b and 062c's join taken in; the eight lists written again, the same 446 rows by today's reader, by the new one, and by the old forms' reader; `pnpm lists:today`, and the docs.
- **2026-12-29:** cl-rv1's tests taken in, and the seventh version built: a new row of the secrets scan's list has its approval's time. It's on the candidate of slices 046f1, 062b and 062c.
- **2026-12-29:** sent back by cl-rv1 (1019), four finds, and mended. An old form is read of `main`'s side alone.
- **2026-12-29:** joined with slice-023l, on the candidate at `d98939dd8` (cl-ops1/1350). The dailies had a reader of an old list from each slice; there's one now, `keptListSchema`, which takes a smell that's gone and an approval that was a sentence, in one row too. `lists-held` was run by real git inside that merge, before it was committed: none raised, held to `main`.
- **Next:** cl-rv1 reads the mends, and the join.
