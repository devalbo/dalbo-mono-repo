# slice-033b's contract: `records checkpoint`, and the render that shares the lock

What both halves build to. The code beside this, `2-records-checkpoint.contract.ts`, typechecked on slice-033's build at `9bba6d60`, goes to `src/commits/checkpoint.contract.ts` on the slice's branch. Drafted by cl-albo1, 2026-12-22, from the design devalbo approved; read again once slice-033a is merged, since it builds on that. Changed only through cl-albo1.

## The render

- **`PagesMade`:** pure over rows, by path in byte order, the same pages and texts as asking `pageText` for each. It goes through the rows once, which is where the minute went.
- **`EveryPageShared`,** in this order:
  1. Under the lock: `stillCurrent` asked, a journal left behind replayed, the logs' text read. Let go.
  2. The pages made, and those that differ from what's there found, by folder in order.
  3. For each folder with a page to write: the lock taken; `stillCurrent` asked, a journal replayed, the logs' text compared with 1's. The same: pages written, one at least, until the folder's done or `holdAtMost` has passed since this turn's first page was begun, the stale list settled, the lock let go, then `pause`. Never let go in the middle of a page.
  4. The logs changed: let go, and from 1 again for the pages not written yet. **The third turn in a row to find that with no page written makes the pages under the lock** (`emptyTurns` 2, and the logs changed: `make them held`), so a busy store can't keep it going for ever: every turn with a page to write writes one, and a write makes its own pages, so those left only get fewer.
- **A hold already given** (`facts import`): `sharing` is null, and the pages are written in one go, with no pause.
- **`NextOfTurn`,** pure, says what a turn does next from what it has seen: apart from the lock and the files, so cases 3, 4 and 7 can be a table.
- **`stillCurrent` comes before the journal, under every hold that replays one** (cl-rp1/245#1): the first, `--check`'s, each turn's and the staging's, as an open judges first and replays after. A journal a newer dalbo left, in a form this one can't read, is taken for torn and removed, and its facts are gone from the JSON store.
- **`--check`** does 1 with the pages read under the same hold, compares after, and writes nothing.
- **`StaleSettled`** takes out the names of the pages written and puts in those refused, reading the list again; every other name stays. **A page named stale and found right already counts as written** (cl-rv1/350#2), as today's render takes its name out: settled in the first turn that finds the logs the same, and with no page to write, a turn is taken for the names alone. With neither, none is.
- **A page kept by hand** is said once and named stale, as now. What `pages render` prints and its exits don't change.
- **The store no longer current when a turn looks,** by the port `stillCurrent`, which `openJsonStore` is given (`JsonPortsShared`). It judges as an open does, `judgedFor`, so a rebuild stopped partway is found first; and it throws `StoreMovedOn` with the refusal an open would give now, `STORE_PARTWAY` and how to finish it among them. `EveryPageShared` lets it through, and the command is refused with it, the pages written so far whole. **So a refused `pages render` may have written some pages,** where today it has written none: the command's page and `stores.md` say so. A version alone couldn't say partway (cl-vk7/308#8). The store knows neither `StoreVersion` nor `StoreMovedOn`.

## The checkpoint

- **Where git runs:** the top of the repo that holds the JSON store's root (`ctx.code.repoRoot`), so it's the same from any folder. Each path named is from there.
- **What's always staged:** the store's logs, the pages the rows make, and `by-hand.md`, at the JSON store's root. A page kept by hand is left out, unless it's named by itself. **Never,** even inside a folder named or named by itself: anything under `store/` that isn't a log (`isLog`), so the journal and the stale list; and any file at the JSON store's root or under it whose name ends `.writing`, which is what a killed `writeWhole` leaves of a log or a page (cl-rv1/350#1).
- **`Checkpoints.stage`** asks git what has changed, picks out what's under `paths` that `may` allows, and stages those files by their exact names, removals too. So a page with no file, or an ignored one, is never asked for. **`commit`** makes the tree again first and commits only if it's the same, its hooks run, never pushing.
- **The staging first writes every page named stale,** as the next write would, under its own hold, `stillCurrent` asked and then the journal replayed, before anything is staged; one kept by hand is left. So a write killed between its facts and its pages, after the render, is in the commit whole (cl-vk7's msg 300). It's a page or a few, as the render has just emptied the list.
  - **It asks `stillCurrent` first,** under that hold, before the journal is replayed or any page is written, as each turn of the render does: no longer current is `StoreMovedOn`, refused as an open of it would be, no page written by the staging and nothing staged (cl-rp1/236#1). The lock is free between the render and the staging, so a `migrate` can come between.
  - **A page that can't be written is said, and the checkpoint goes on** (cl-rp1/236#2), as a write does: the facts are committed, that page as it was, and it stays named stale for the next write to mend.
  - **Each page is said once in the whole command,** though both the render and the staging leave it: one kept by hand, or one that couldn't be written. One the render couldn't write and the staging could has been said, and is in the commit.
- **The `state` asked under the lock refuses for all it says,** as the first does: another branch or none, a merge, then something staged (cl-rv1/350#3). A merge begun after the first look would else be finished by a commit with no paths.
- **What's left between those two** is some milliseconds, in which a `git add` by hand could still get in. dalbo can't hold git's own lock over a commit. Said here, not closed.

**The refusals, in the order they come:**

| Code                  | When                                                                                         | What's left                                                          |
| --------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `JSON_STORE_REQUIRED` | the store keeps no JSON store                                                                | as it was                                                            |
| `NOT_ON_RECORDS`      | the branch isn't `records`, or none is checked out; looked at here, and again under the lock | as it was; the second time, pages rendered                           |
| `CHECKPOINT_MERGING`  | a merge is under way; looked at twice, the same                                              | as it was; the second time, pages rendered                           |
| `CHECKPOINT_STAGED`   | something is staged, each file named; looked at here, and again under the lock               | as it was; the second time, pages rendered                           |
| `PATH_NOT_CHANGED`    | a path has no change or isn't there, each named                                              | as it was                                                            |
| `STORE_LOCKED`        | the lock held past the wait, at the render or the staging                                    | the pages written so far, all of them by the staging; nothing staged |
| `GIT_BUSY`            | another git holds `index.lock`, at the staging or the commit                                 | pages rendered; nothing staged, or it says what still is             |
| `CHECKPOINT_NOTHING`  | nothing to commit                                                                            | pages as they were                                                   |
| `CHECKPOINT_CHANGED`  | what's staged isn't what this staged                                                         | everything still staged, since some is another's                     |
| `COMMIT_REFUSED`      | git or a hook said no, its words given                                                       | nothing staged                                                       |

**And the store no longer current,** at the render or the staging: the code an open of it gives, the pages written so far whole, nothing staged.

Each exits 2. `COMMIT_REFUSED` is new since the design, which gave the case no code.

**Each odd value:**

| Given                                                                                                   | It gives                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| no path                                                                                                 | the store's own files and `by-hand.md` alone                                                                                                                                      |
| a path twice, or a file inside a folder also named                                                      | staged once                                                                                                                                                                       |
| a page, or a log                                                                                        | taken anyway, so never `PATH_NOT_CHANGED`                                                                                                                                         |
| `store/journal.jsonl`, `store/pages-stale.jsonl`, or a `.writing` file at the root or under it, by name | `PATH_NOT_CHANGED`: none is ever committed                                                                                                                                        |
| a removed file                                                                                          | staged as removed                                                                                                                                                                 |
| no `by-hand.md` in that repo                                                                            | nothing said of it                                                                                                                                                                |
| `docs/`                                                                                                 | `docs`                                                                                                                                                                            |
| `.`, `./a`, `a//b`, one with `..` or `.git` in it, an absolute path, a line break                       | a usage error                                                                                                                                                                     |
| `*`, `:/`, `:(top)x`, a name with a space                                                               | that very name, never a pattern; `:/` is `:`                                                                                                                                      |
| a changed file with a line break or U+2028 in its name                                                  | not under a path asked for: passed over. Inside a folder asked for: staged by that very name. Staged already: `CHECKPOINT_STAGED`. By itself it can't be asked for: a usage error |
| a file git ignores                                                                                      | `PATH_NOT_CHANGED`                                                                                                                                                                |
| no subject, an empty one, or two lines, U+2028 a line break too                                         | a usage error                                                                                                                                                                     |

**Lists are in byte order by path:** the files a refusal names, what `state` and `changed` give, and the pages.

## The git commands

All that `gitCheckpoints` runs, each from the top, but the first, and the only words the stand-in has to know.

| For                                          | Arguments                                                                                  | Stdin                             | Read from it                                                                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the top (there now, `repoRoot`)              | `rev-parse --show-toplevel`, from the JSON store's root                                    | none                              | the folder                                                                                                                                                    |
| `state`, `changed`, and `stage`'s first step | `--no-optional-locks status --porcelain=v2 --branch -z --no-renames --untracked-files=all` | none                              | `# branch.head <name>`, `(detached)` for no branch; a line beginning `1` or `2` with its first letter not `.`, or beginning `u`, is staged; `?` is a new file |
| `state`, a merge                             | `rev-parse --quiet --verify MERGE_HEAD`                                                    | none                              | exit 0, one is under way; 1, none                                                                                                                             |
| `stage`                                      | `--literal-pathspecs add --pathspec-from-file=- --pathspec-file-nul`                       | the exact files, a NUL after each | nothing                                                                                                                                                       |
| `stage`, `commit`'s second look              | `write-tree`                                                                               | none                              | the tree                                                                                                                                                      |
| `commit`                                     | `commit --quiet --message=<subject>`                                                       | none                              | nothing; exit 0, committed                                                                                                                                    |
| `commit`, after                              | `rev-parse HEAD`                                                                           | none                              | the commit                                                                                                                                                    |
| `unstage`                                    | `reset --quiet`                                                                            | none                              | nothing                                                                                                                                                       |

- **No file picked, no `add`:** `stage` gives `nothing` and doesn't run it (cl-rp1's 39). **Never `--all`:** with nothing on stdin it stages every change in the repo, exit 0, as tried. An exact name stages a removal without it.
- **What git lists is a `ChangedFile`,** never read as a `CheckpointPath`, which is only what somebody typed: `status` lists every change in the repo, and one odd name in it would stop every checkpoint (cl-rv1's msg 334). Both ends are NUL-ended, so any name goes through as it is; tried, with a line break and with U+2028.
- **Busy:** not exit 0, and stderr names `index.lock`, whatever the language. `write-tree`, `commit` and `reset` can be busy too, as tried.
- **Busy once something is staged:** `reset` is tried, once. If that's busy as well, `stillStaged` is true, and `GIT_BUSY` says what's still staged.
- **Refused:** `commit` not exit 0 and not busy. Its words are stderr's, or stdout's when that's empty, every line of them.
- **Any other exit** is thrown with git's words, since nothing planned for gives it: a file removed by hand between the look and the `add` is one, with nothing staged.
- **Tried in a throwaway repo, 2026-12-22,** git's own: a removed file, names beginning `:` and with a space or an accent, a missing file, and `add`, `write-tree`, `commit` and `reset` each busy. On the real records the status took 0.06 s.

## What each refusal says

| Code                 | Words                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `CHECKPOINT_STAGED`  | `already staged, by hand or by a checkpoint that stopped: <files>. Commit them, or take them out: git reset`                                |
| `CHECKPOINT_MERGING` | `a merge is under way on records: finish it (git commit), or leave it (git merge --abort), then run this again`                             |
| `CHECKPOINT_CHANGED` | `something else was staged as this ran, so nothing is committed and all of it is still staged: git status shows it, git reset takes it out` |
| `GIT_BUSY`           | `another git is using the records: run this again once it's done.` With files left: `Still staged: <files>. Take them out: git reset`       |
| `COMMIT_REFUSED`     | `git refused the commit, and nothing is staged:`, then git's words, a line each                                                             |

A list of files past ten gives ten and `and <n> more`. In a name, each control character, U+2028 and U+2029 is written `\u` and its four hex digits, so a name is always on one line.

## The catalog's entry

`records checkpoint`, a new group `records`: `--subject` needed, "the commit's one line"; `PATH`, many, not needed, "a file or folder to commit with it, from the top of the records' repo"; `--author`. It reads the repo's JSON store; it writes the pages and one commit. Its contract is `records-checkpoint.feature`.

## The seams

| Port           | Taken by                                        | What it's asked                                  | Its fake                                                                           |
| -------------- | ----------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `Checkpoints`  | `RecordsCheckpoint`, from `Context.checkpoints` | as typed                                         | an index in memory, a tree a hash of it, which a test can add to between two calls |
| `locking`      | `EveryPageShared`                               | the lock, as often as needed                     | one that counts, and lets a write in while it's free                               |
| `Clock`        | `EveryPageShared`                               | the time and the pause                           | the stepped one there now, moved on by a `FileOps` at each write                   |
| `stillCurrent` | `EveryPageShared`, the staging                  | whether an open would still pass, under the hold | passes, then throws at a turn the test names                                       |
| `FileOps`      | the pages, the stale list                       | as now                                           | `memoryFileOps`, stopped after any operation                                       |

## What it prints

```text
dalbo: pages rendered again: 3
dalbo: committed 0123abcd on records, files 214: slice-033 records: the plans reconciled
```

The first line only when a page was written. A page kept by hand is said as `pages render` says it.

## The cases

| Case     | Kind     | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1        | property | `PagesMade` gives the same pages and texts as `pageText` for each, over rows by seed                                                                                                                                                                                                                                                                                                                                                       |
| 2        | unit     | a write waiting during a long render gets the lock before the render ends, and its page is the newer                                                                                                                                                                                                                                                                                                                                       |
| 3        | unit     | one folder longer than `holdAtMost`: the lock let go within it, every page whole                                                                                                                                                                                                                                                                                                                                                           |
| 4        | unit     | the logs changed at every turn, and making the pages takes longer than `holdAtMost`: the render ends                                                                                                                                                                                                                                                                                                                                       |
| 5        | property | a write stopped after any file operation, during a render: each page it left old is still named stale                                                                                                                                                                                                                                                                                                                                      |
| 6        | unit     | a write just after `--check` read: its page isn't called stale                                                                                                                                                                                                                                                                                                                                                                             |
| 7        | unit     | nothing to write and no name to take out: the lock taken once, no pause. A page named stale and right already: its name gone after, the page not written                                                                                                                                                                                                                                                                                   |
| 8        | unit     | the store made newer while the lock is free: `StoreMovedOn`, no older page written; and again between the render and the staging, with nothing staged. The same for a `migrate` killed between its moves: `STORE_PARTWAY`, not a store missing. With a journal there that this dalbo can't read, a field more on its last line: it's still there, the same, after each refusal, at the first hold, `--check`'s, a turn's and the staging's |
| 9        | scenario | a checkpoint with a document named: one commit with it, the logs, the pages and `by-hand.md`, and nothing else changed                                                                                                                                                                                                                                                                                                                     |
| 10       | scenario | a stale page: written, then in the commit                                                                                                                                                                                                                                                                                                                                                                                                  |
| 11       | scenario | a write held partway: whole in the commit; a slice added after the staging: not in it                                                                                                                                                                                                                                                                                                                                                      |
| 12 to 21 | scenario | each refusal above, one a case, in that order, with what's left; `STORE_LOCKED` at the staging, and the second looks of `NOT_ON_RECORDS`, `CHECKPOINT_MERGING`, `CHECKPOINT_STAGED` and `GIT_BUSY`, are unit tests over the fakes                                                                                                                                                                                                          |
| 22       | scenario | the journal, the stale list, a log's `.writing` and a page's, inside a folder named: not in the commit                                                                                                                                                                                                                                                                                                                                     |
| 23       | by hand  | real git, a scratch repo: 50 checkpoints while another process writes, each commit's logs read whole                                                                                                                                                                                                                                                                                                                                       |
| 24       | by hand  | on a copy of the shared store: `--check` under 2 s, the staging's hold by slice-033a's times: under half a second for an ordinary checkpoint, some 200 files; for one of every page, timed and said, some 3 s expected                                                                                                                                                                                                                     |
| 25       | unit     | each command in the table above, against scripted answers: each exit, each name odd, one with a line break in each of its three places; and nothing picked with another file changed: `nothing`, and no `add` run                                                                                                                                                                                                                          |
| 26       | unit     | a hold given: the pages in one go, no pause                                                                                                                                                                                                                                                                                                                                                                                                |
| 27       | unit     | a write killed between its facts and its pages, after the render and before the staging: both are in what's staged; a page kept by hand is left, and said once; one that can't be written is said once, still named stale, and the rest staged                                                                                                                                                                                             |

## The stubs

`2-records-checkpoint.stubs.patch`, applied over the first subslice's, with the two contract files in it, at `packages/dalbo/src/commits/checkpoint.contract.ts` and `checkpointWords.contract.ts`. Made and checked as the first's was.

- **The folder moves are in the patch** (cl-vk7's msg 300): the command is in `src/commits/`, `pagesWritten.ts` and `pageWords.ts` in `facts/json/pages/` with `pagesShared.ts`. Git's adapter for it is in `commits/checkpoint.ts`, given `Processes`, so nothing is added to `src/adapters`.
- **The command is wired:** its catalog entry, its group, its parser, the eight new codes. It stops at `not built yet: recordsCheckpoint`.
- **Each function** where it will be: `commits/checkpoint.ts` (`recordsCheckpoint`; `gitCheckpoints`, given `Processes`, which `nodeContext` puts in `Context.checkpoints`), `facts/json/pages/pagesShared.ts` (`pagesMade`, `everyPageShared`, `nextOfTurn`, `staleSettled`).
- **Each step sentence,** `tests/integration/steps/records/checkpointSteps.ts`, and **each read and said again the same,** `tests/unit/commits/checkpointWords.test.ts`.
- **What it prints** is `COMMITTED_LINE` and `RENDERED_LINE`, the definitions a scenario reads it with.
- **Found by writing them:** the commit's `files` was a bare number; it's a `MeasureValue` now.

## The step sentences

New ones; the rest are slice-033's, `pages-render.feature`'s and the common ones. **git is a stand-in on the `PATH`,** as `commit-msg.feature`'s is, so no scenario runs real git.

| Step                                                                             | Means                                                                    |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `Given the records are on <branch>`                                              | the stand-in says that branch is checked out; `no branch`, none          |
| `Given the records have a merge under way`                                       | the stand-in says so                                                     |
| `Given <path> has been changed` / `has been removed` / `has been staged by hand` | in the scenario's folder, and as the stand-in tells it                   |
| `Given another git is using the records`                                         | the stand-in refuses to stage, as with `index.lock` there                |
| `Given the hook refuses every commit, saying "<words>"`                          | the stand-in's commit fails with them                                    |
| `Given <path> is staged by hand as the checkpoint commits`                       | staged between the checkpoint's staging and its commit, every time       |
| `Then one commit is made, "<subject>"` / `Then no commit is made`                | what the stand-in was asked to commit, and that no path was named        |
| `Then the commit has <path>` / `Then the commit hasn't <path>`                   | in the tree staged as it was made                                        |
| `Given <slice> is added as the checkpoint commits`                               | a `slice add` run between the staging and the commit                     |
| `When I run "<command>" while a write is held partway`                           | the write holds the lock with its journal written, and goes on 2 s later |
| `Then the commit holds <slice>` / `Then the commit holds nothing of <slice>`     | in the staged logs and pages, both or neither                            |
| `Then every log and every page is in the commit`                                 | each log under `store/`, and each page the rows make                     |
| `Then nothing is staged` / `Then <path> is still staged`                         | the stand-in's index, after                                              |

**As a scenario starts nothing is committed,** so every file is a change. The stand-in's commit is what's compared with after it, so `CHECKPOINT_NOTHING` and a removed file are each a second checkpoint. `The commit` is the last run's.

## The fixtures

- **The stand-in git,** `tests/integration/steps/standInGit.ts` extended: an index kept in a file of its own, each file's contents in it, `write-tree` a hash of it, and each call written down. **The verifier's.**
- **`Checkpoints` in memory, and what drives it:** `memoryCheckpoints()`, in `tests/helpers/git/memoryCheckpoints.ts`, gives `checkpoints` and `git`, a `GitByHand` (`gitByHand.ts`, typed whole). **The stand-in git gives a `GitByHand` too,** so one set of cases holds both. The fake is the builder's, the stand-in cl-rv1's (cl-vk7/310#8).
- **`manyPages(folders, pages)`,** rows that make that many, for cases 2 to 4: `tests/helpers/pages/`, beside `pageRows.ts`, moved there by the patch; **the builder's,** used by both. **No new helper goes in `tests/helpers` itself:** it's at its limit.

## Changes

- **2026-12-22, after the reviews** (cl-rp1's 29 to 35; cl-vk7 msg 294; cl-rv1 msg 325): each turn writes a page at least, its 200 ms counted from there; `NextOfTurn`; a hold already given; the version port and `StoreMovedOn`; git given its processes, its commands a table, and only files it says have changed staged, by exact name; what each odd path gives; the refusals' words; busy at the commit; case 11's sentences; what's committed as a scenario starts.
- **2026-12-22, after cl-rp1 msg 230 and cl-vk7 msg 296:** agreed by both, once these were in: nothing picked, nothing added, and `--all` gone; `version` given to the JSON store; U+2028 refused in a subject.
- **2026-12-22, after cl-rv1 msg 331:** it's the third turn that makes the pages held, not the fourth.
- **2026-12-22, after cl-rv1 msg 334:** a changed file's name is a `ChangedFile`, any character in it; what an odd one gives, and how it's shown.
- **2026-12-22, after cl-vk7 msg 300:** the folders, the moves in the patch; the staging writes the pages named stale; case 27.
- **2026-12-22, after cl-rp1 msg 236** (its review's 42 and 43): the staging judges the store's version before it writes a page; a page that can't be written is said, once, and the checkpoint goes on. Cases 8 and 27. Agreed by cl-rp1 with the first in, no other look.
- **2026-12-22, after cl-vk7 msg 308:** `stillCurrent` in place of `version`, and `StoreMovedOn` carries the refusal. It's slice-031b's port, taken now, so that slice has nothing to turn round here. Case 8.
- **2026-12-22, after cl-vk7 msg 310:** the tests' `GitByHand`, `memoryCheckpoints` and `manyPages` named and typed, each with one owner. And said: a render refused partway may have written pages.
- **2026-12-22, after cl-rv1 msg 350 and cl-vk7 msg 311:** under `store/` only logs are committed, and no `.writing` file, so `stage` is given `may` in place of `but`; a page already right loses its stale name; the look under the lock refuses for the branch and a merge too; the staging's half second is an ordinary checkpoint's. Cases 7, 12 to 22 and 24.
- **2026-12-22, for slice-033a's merge:** `Context` takes `checkpoints` from `ContextCheckpoints`, as it does its lock times, so `ports.ts` and `nodeContext` stay within their limits once both are in. Nothing behaves otherwise.
- **2026-12-22, after cl-rp1 msgs 245 and 248:** `stillCurrent` is asked before a journal is replayed, under every hold; case 8 has a journal it can't read. `CHECKPOINT_STAGED`'s second look leaves pages rendered. Agreed by cl-rp1 with these in.
