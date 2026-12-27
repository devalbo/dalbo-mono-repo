# slice-023h: every checker gives a typed result

Branch `slice-023h-typed-results`. Decided by devalbo.

Affects: `packages/brands/src/` (the shape); each checker's command in `limits`, `lint` and `vitest-preset`; `counts:keep` and `counts:trend`; the dailies' `run-parts.py` and `check-values.py` on `records`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", to the plan at blob `a0a0fd7cc787aef90aea64313b5b063cc5e70a18`, the contract at `5a496d47dc8eb79d0fee4ea934a539a2ace89556`, the feature file at `b579e2a90774f6a03b44bf7279c7fbcc317d963a`, and `quickpickle` 1.12.0 in `packages/lint`. Part of slice-023. Amended since, Designs 12 and 13, both approved by devalbo, 2026-12-26: "yes", at blob `e61e4736f28f108a24d0c879360d140b1a9740df`. Slices 023a, 023e and 023e1, which it waited for, are on `main`; read against it at `09ad20c5`; it goes before slice-023b1. **Design 14 is an amendment, 2026-12-26: five checkers more; agreed by cl-ops1 (750), cl-vk7 (576) and cl-rp1 (646), and approved by devalbo, 2026-12-26: "yes", at blob `9e8c27e4142c8d48c349698b242e378f55269032`.** Built once slice-031h2 is on `main`.

## Why this slice

Each checker of ours ends in the same thing, passed or not, and lines of words: `CheckReport`, in `packages/limits/src/report.ts`. Three print something structured as well, `lint-dailies`, `dead-code` and slice-023a's daily, each in a shape of its own. The rest are only words, so the daily reads them by patterns in a script, and nothing refuses a day whose numbers were read wrong.

## Interview

- devalbo, 2026-12-24, of the counts kept each day: "are the records structured?"; "why not structure it as part of plan/contract?"
- "each smell checker should be able to output a structured/typed result"
- "and it should make reviewing history more effective"
- "and all run/dailies data should be stored in a "historic" section of the proejct filesystem, with putting it in a store under consideration"

## Goal

ask any checker for its result and get the same typed shape, and ask the history which landing moved a count, and where.

## Done when

- [x] **A smell more in a file is named by that file** in `counts:trend --between`, with how many there were and are; and so is a plain `string` or `number`.
- [x] **Each checker of ours takes `--json`** and prints one object of the contract's shape; without it, it prints what it does today.
- [x] **A checker with none fails `pnpm check`,** a new one too.
- [ ] **Each land and each daily keeps every checker's result,** by its commit, read back by its shape before it's kept.
- [x] **`pnpm counts:trend`** shows each count over the commits, and between two, what moved and where. A kept file that isn't of its shape is named, and never passed over.
- [ ] **All data of runs and dailies is in `historic/`,** every day's there is, none lost: each file's hash the same after the move.
- [ ] **The daily reads the kept results,** and no longer the words. The values since 2026-12-15 stay in `check-values.md`, with the day it changed.
- [x] **What passes and what fails `pnpm check` doesn't change.** Six checkers end 2 and not 1 where they couldn't look, as where git can't list the files; both fail it (cl-vk7/480#1).
- [ ] The docs in the same commits: the README, `AGENTS.md`'s commands, and on `records` the style guide, the concepts' smells and the dailies.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **The contract:** [checkResult.contract.ts](checkResult.contract.ts). A result is who counted, when, at which commit, measured by what, passed or not, and a line for each thing counted in each place: `{ of, in, many }`. One shape does for a lint rule in a folder, a plain `string` in a file, and a folder past its size.
2. **`CheckReport` holds slice-023e1's `CheckExit` in place of `passed`,** 0, 1 or 2, so one that couldn't look isn't kept as one that found nothing. **And it gets the counts,** and each checker's judge gives them where it makes its lines. The command alone adds when, the commit and the version. So the words and the result can't differ.
3. **Which checkers,** from [the review of every one](checkers.md): folder sizes, limits, package rules, naked types, switched-off checks, commit messages, coverage exclusions, code smells, closed sets, doc links, test tags, the secrets scan, `lint-dailies` and `dead-code`. The secrets scan counts by file and never says what it matched. **Other tools' own** (`tsc`, `oxlint`'s errors, Vitest, moon) aren't: they stop at none, so there's nothing to count.
4. **What a checker counts is all it found,** let by on an approved list or not, so a list that's grown is seen as a rise.
5. **The three that have a shape already keep it as their own inside,** and `--json` gives the shared one. slice-023a's view of what each landing added goes on reading its approved list; `--between` gives the same for every checker.
6. **How a checker with none is found:** one list of our checkers, by command; a test runs each with `--json` on a fixture and reads what's printed by the shape. A `DevCheckType` that runs a `bin/` of ours and isn't in the list fails it. **`dead-code` and `lint-dailies` run on a small repo of their own,** as their tests give them one now. What running them all adds to a check is in Timings (cl-rp1/549#3).
7. **Kept in one place for what's past, `historic/`,** on `records`, `docs/dalbo/system-of-record/historic/` (devalbo, 2026-12-24: "all run/dailies data should be stored in a "historic" section of the proejct filesystem"). `historic/runs/<commit>/<checker>.json`, a run's results; `historic/dailies/<day>/`, what a daily's parts gave. `lint-dailies` goes by folder, `code-smells` and `naked-types` by file (Design 13); how big a commit's are is in Timings. **Kept at each land by cl-ops1's steps,** in the candidate's folder, after its whole check passes and before the land, when the commit is already the one `main` will have; nothing runs in the main checkout (cl-ops1/486#3). **They're counted into the candidate's own folder, and go into `historic/` once the land has gone through,** so a candidate that's refused or made again leaves nothing in the history (cl-rp1/552#1). **Where one check lands two slices, `counts:keep` runs at each of the two commits,** the folder moved to each in turn, with its own install where the lockfile differs (cl-ops1/507#6), so neither's movement is read as the other's (cl-ops1/486#1); what that takes is in Timings. **Doc links read over `records`** depend on `records` too, so the daily's are kept with its day, naming both commits, and only those of the code's own docs at a land (cl-ops1/486#2). `git log` names each commit's slice. Nothing in it is changed once it's kept: only added.
8. **Each day's folder moves from `dailies/<day>/` whole,** the one page 2026-12-23's has in it too, in one commit (cl-ops1/486#4); the day's page, `check-values.md` and the scripts stay in `dailies/`, their paths put right in the same commit, with every link into those folders from a page on `records`; messages and transcripts stay as they were sent. The move is cl-ops1's, whose files they are.
9. **Files now; a store is under consideration** (devalbo, the same: "with putting it in a store under consideration"). Each file has its shape and its format's number, so a store can read them all in later. Decided with run histories, item 280 and slice-003a4, and not here.
10. **Its outcomes are a feature file,** [counts-trend.feature](counts-trend.feature), on trial (devalbo, 2026-12-24, to cl-rp1: "why not put the expectations in the feature files themselves?", then "yes"): each thing that can have happened is a row, with what's said and the exit code. **Each row runs the real command,** since all it reads is files, which the `Given` writes, through the contract's own shape: so nothing's made up that couldn't be. It's in `packages/lint/tests/features/`, run by that package's `integration`, and not in `docs/dalbo/features/`, which is `dalbo`'s own commands. **`test-tags` reads that folder too,** in every package that has one (cl-rp1/549#2). **It needs `quickpickle` 1.12.0,** which `packages/dalbo` has, as a dev dependency of `packages/lint` too: devalbo's yes, asked with this plan.
11. **The history before it:** today's checkers can be run over an older commit's code, in a throwaway copy, for those that need nothing installed. Tried on five commits in step 4; whether to do every landing since 2026-12-05 is devalbo's once the time's known.

12. **An approved list and the kept results can't disagree** (devalbo, 2026-12-24, of slice-023a's list and these: "if we don't we need to get that all synced up"). An amendment, since it was approved:
    - **One count, used twice:** what the judge compares with the list is what `--json` gives, never counted again.
    - **They agree at every commit that passed,** each list by its own kind:

      | Checker                                                                | A row holds                   | They agree when                                                                               |
      | ---------------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------- |
      | `code-smells`, `naked-types`, `sizes`, `switched-off-checks`, `limits` | a count                       | the counts add up to the row                                                                  |
      | `exclusions`, the secrets scan                                         | a thing let by, with no count | each thing found has a row, and each row finds something; one row may let by two places alike |

    - **`pnpm counts:keep` holds it:** a passed result that doesn't agree with that commit's list is refused, naming the row and both sides. It keeps the rest, and exits 1.
    - **Two checkers are mended here, as each can pass with a row it shouldn't.** `limits` refuses a row above its count, as the others do (cl-ops1/571). `exclusions` looks at its whole list once, and refuses a row whose package isn't there, by name (cl-vk7/494). Both lists are empty today.
    - **A count no row holds isn't a disagreement:** `switched-off-checks` counts 11 `@ts-expect-error` in tests, and lists none. Its result says which counts a list holds, and those alone are compared.
    - **They add up, and needn't be as fine:** a result may count by folder where the list has a row for a package's part.
    - **Which gates:** the list alone. It's in the commit, so a check needs no `records` branch.
    - **Its cases:** a list with a row changed by hand, beside a kept result; one kept rightly; two places alike under one row of the secrets scan, kept rightly; and a count with no row, kept rightly.

13. **Smells are kept as `tests-kept` keeps tests: each by its file, and what moved is named** (devalbo, 2026-12-24: "can we record smells the same way?"). An amendment, agreed by cl-ops1 (717), cl-rp1 (619) and cl-vk7 (519), and approved by devalbo, 2026-12-26:
    - **`code-smells` and `naked-types` count by file in their results,** `in` being the file, which the contract takes already. Each site they find has its file now.
    - **The approved lists don't change.** `naked-types`' has a row a file already, so there it's one to one. `code-smells`' has a row for a package's part, and its files add up to it (Design 12) **by the checker's own `packageOf` and `partOf`,** never by the path's look: it counts `packages/lint/bin/` and the root's own files under `src`.
    - **So a landing's rise or fall names the files,** and not only `packages/dalbo`, `tests`, `mutable`.
    - **A smell has no name of its own,** as a test has, so it's how many of each in each file, and not which. A line number moves with every edit above it, so none is kept. A file moved is a fall in one and a rise in the other, both said.
    - **The first kept is a beginning, as with tests:** nothing before it is worked out, but for Design 11's try.
    - **`tests-kept` gives its counts in this same shape,** `of` being the level and first run, `in` the package, so `counts:trend` shows tests and smells side by side. Whichever of the two slices is second does it.

14. **Five checkers more, on `main` since this was approved or about to be** (cl-ops1/748), an amendment, 2026-12-26. Four count and are in the list; one doesn't, and is named as such:

    | Checker                    | Slice | `of`                                                                                                                             | `in`                     | Its approved list                                                                                                                                                               |
    | -------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | `config-by-convention`     | 023f  | the option or the task that differs, as `tsconfig/strict`, `task/lint`; and `tests`, a folder or file of tests that nothing runs | the package's folder     | a row an option or a task, of one package, so each thing found has its own row: as `exclusions` in Design 12, empty today. `tests` may have no row, so a passed result has none |
    | `brand-names`              | 047c  | `defined-twice`, a name; or `name-not-written`, a place                                                                          | the file, each of a name | none                                                                                                                                                                            |
    | `one-way-to-home`          | 031h2 | `asks-for-home` or `names-the-folder`, two fixed words, and never the path it found                                              | the file                 | none                                                                                                                                                                            |
    | `vitest-configs-by-preset` | 031h2 | `no-default-export` or `made-by-hand`, two fixed words                                                                           | the file                 | none                                                                                                                                                                            |
    | `tests-load`               | 047c  | nothing: it lists tests, and what can't load is Vitest's to say                                                                  | -                        | none                                                                                                                                                                            |

    **So Design 6's list has a second part, those that run a `bin/` of ours and count nothing,** each with why: `tests-load`; and `contract`, which writes what `quick` reads, till slice-047g takes it out of the checks (cl-vk7/576). `coverage` and the other suites run Vitest itself, and are in neither. One in neither part still fails. **It starts from `main` once slice-031h2 is on it,** or the last two are added to a moving branch; and the builder looks at `main`'s checks again that day.

### What it changes, and what that reaches

- **Changes:** `brands`, one file; `limits`, `lint` and `vitest-preset`, each checker's judge and command; the dailies' two scripts, which are cl-ops1's.
- **Reaches:** the dailies and the landing's steps.
- **Crosses:** slice-023b1, whose check then gives a result as the others do, and moves `lintCounts`: it goes after.

## Implementation steps

1. The shape, and `CheckReport` with the counts.
2. Each checker, a commit a package; the list, and the test that holds it.
3. `historic/`, and the days' folders moved into it, by cl-ops1; `counts:keep` and `counts:trend`; then the daily's two scripts read what's kept.
4. The five older commits, and the time each takes.

## Validation

The feature file's rows. Then, planted: a kept file with a field wrong, one of an unknown format, and one missing between two others. A count that fell in one place and rose in another shows both. Then `pnpm check`, and `pnpm check:all` on its candidate.

## Timings

**How big, measured by cl-ops1 on `main` at `38bcd916`** (717): `code-smells`' 9,641 smells are 2,990 pairs of smell and file, 255 KB written a line a count, 22 KB compressed, where by package it was 11 KB. At 17 landings a day, as on 2026-12-24, that's 4 MB more in the folder each day and under 1 MB in git: no trouble for months, and a reason for the store in Design 9. So it's written a line a count. The count takes 3 s, as now.

**What `counts:keep` takes, by cl-rv1 on this branch, 2026-12-27 (UTC):** 37 s at `19590637` and 35 s at `ca33dd12`, all 19 at once, with the load at about 35 of 14 cores as the first ended; 1.2 s where all were kept already but one. The first commit's is 436 KB on disk, 313 KB of it `code-smells`' and 55 KB `naked-types`'.

**What the checkers on their small repo, and the feature's 17 scenarios, take:** all of `lint`'s integration tests, 60 with these among them, took 4.4 s beside three other runs. The 19 checkers alone take 2 s.

**Five older commits (step 4),** today's checkers over each one's code in a scratch copy, the fifteen that need nothing installed: 22 s for all five at once, copies and all. Folder sizes, package rules, closed sets, doc links, the home folder, Vitest's configs, brand names, tags and the secrets scan count at every one, back to `b920e1ef` (2026-12-22). `naked-types` and `code-smells` count only from where their lists came in, as they look at nothing with no list: 2,756, 2,321 and 2,057 plain types at `3912aa0c`, `38bcd916` and `d2df25e0`; 9,641 and 9,317 smells at the last two, the first of them what cl-ops1 measured. `switched-off-checks` loads oxlint's config, which needs an install. **For every landing to be done, two things would have to change:** the trend puts commits in the order they were counted, so history counted late would be out of order; and those two would have to count with no list.

## Verification record

| Step | Commit                 | Verified by         | Came back                                                                                                      |
| ---- | ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1    | `d1160b7b`             | cl-rv1, the builder | the shape in `brands`                                                                                          |
| 2    | `fa2d31da`, `fea3e532` | cl-rv1, the builder | every checker's `--json`, and the one list; `lint`'s, `limits`', `brands`' and the preset's unit tests at 100% |
| 3    | `19590637`, `ca33dd12` | cl-rv1, the builder | the feature's 17 scenarios on the real commands; all 19 kept at `ca33dd12`, every list agreeing                |
| 4    | `ca33dd12`             | cl-rv1, the builder | five older commits, in Timings                                                                                 |

## What went differently from the plan, and why

- **Printing is shared from `packages/brands/bin/print-report`,** and not from `limits`, as every package with a checker has `brands`. So the lint's fence lets `packages/brands/bin/` use Node, as it did `packages/limits/bin/`.
- **`exclusions` is one task at the root,** and no longer one in each package: a row for a package that's gone was nobody's to refuse (Design 12).
- **`counts:keep` found `lint-dailies` broken on `main`:** it has exited 2 since slice-023f's fixture landed, a folder its shape doesn't have. Mended here: a package's fixtures are left out.
- **Two lists let a row by twice,** `exclusions`' and `config-by-convention`'s, which the kept counts would have disagreed with. Both refuse it now.
- **A lint category set lower was refused and not counted;** it's counted now, as `category-lowered/<name>`.
- **A count that needs approval, from a checker whose list `counts:keep` doesn't know, isn't kept,** so a new list can't go unread.
- **`stress` is in the list's second part too,** with `tests-load` and `contract`: it runs a script of ours and counts nothing.
- **Planted before the hand-off, twelve faults of the two kinds** (cl-rp1/664): things switched off, as the lists' comparing, `uncommitted`, exit 2 and the format's number; and a new check written other ways in moon's files. Ten were caught. A program in a folder of `bin/`, and one ending `.mjs`, got by, and are caught now, with a case each.
- **`test-tags` and `quick`'s `tests-kept` read `packages/*/tests/features/` too** (Design 10): 47 features where they read 46.
- **`src/exclusions.ts` and the four checkers' counts are in the preset's `src/checks/`,** as slice-047a's files filled the folders they'd have been in.
- **A checker whose program isn't in the repo is named and not run,** which the feature's small project needs.
- **Sent back once, by cl-vk7 (595), and mended:** `ofRun.ts` still had its four plain strings; exit 2 wasn't held in four checkers where git can't list the files; nor the commit, where a checker is started outside the repo it's given; nor that `quick`'s `tests-kept` reads a package's own features; and each `counts:keep` left a temp folder. Each has a case, and the seven faults planted again are all caught.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo as slice-023b1 was shown to them; drafted by cl-albo1. It goes before slice-023b1 (devalbo: "yes, 23h before 23b1").
- **2026-12-24 (UTC), the second version:** cl-ops1's two that blocked, cl-vk7's one and cl-rp1's two are in, with what rode. cl-rp1 approves `quickpickle` 1.12.0 for `packages/lint`, not being its builder.
- **2026-12-24 (UTC):** agreed by cl-ops1, cl-rp1 and cl-vk7, and the two lines that rode are in.
- **2026-12-24 (UTC), approved by devalbo:** "yes", after a walk-through.
- **2026-12-24 (UTC), amended at devalbo's word,** Design 12: an approved list and the kept results are held equal. Agreed by cl-ops1, cl-rp1 and cl-vk7 the same day, with what they found in it: two lists that hold no counts, and two checkers that pass with a row they shouldn't. To be approved by devalbo.
- **2026-12-27 (UTC), steps 2 to 4 built** by cl-rv1. Faults planted, and the two that got by closed.
- **Was next, till it was started:** added to dalbo; started once the checkers before it are on `main`, read against it that day.
