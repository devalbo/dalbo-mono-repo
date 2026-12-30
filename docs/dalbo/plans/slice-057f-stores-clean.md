# slice-057f: the stores' packages are cleaned of all but what a script clears

Branch `slice-057f-stores-clean`. Decided by devalbo.

Affects: `packages/store-sqlite`, `store-json`, `store-evolu`, `store-combined` and `store-tests`, source and tests; six functions of `packages/facts`, and whoever calls them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the first version, by cl-albo1, counted on `main` at `3a37a16d`. slice-057f, `mhRiQeVs`, a subslice of slice-057. **It's built for the open candidate, straight after slice-062h and before slice-057i, and no longer once slice-049 is going** (devalbo, 2026-12-30T03:32:32.153Z, through cl-ops1/1535) (devalbo, 2026-12-30T03:00:41.883Z: "send 57f to ops 1"). The counts below are of 2026-12-28, and slices 062e to 062h change these packages, so they're taken again as it's begun (Design 5). Its branch is cut from `main` when its build starts.

## Why this slice

306 finds in the packages that keep every fact. Their unit tests were cleaned by slice-055g; their source wasn't.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that about 4,700 finds have no slice, 929 of them in the small packages, and that three slices for those come next.
- devalbo, 2026-12-27: "yes", that what a script can do goes by type over the whole repo, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [x] **None of these is left,** in `store-combined` either, but one named at the hand-off with why it stays:

  | What                                              | Here now                                                                             |
  | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
  | code smells, but the imports                      | 64: `unknown` 26, `let` 15, `loose-shape` 8, the rest 15                             |
  | what the lint's design rules flag, but Design 4's | 184: too many parameters 29, `no-throw` 19, `no-await-in-condition` 11, the rest 125 |
  | plain types                                       | 58, in 15 files                                                                      |

  _Shown by:_ the three lists, and "What's left" below, each with why. Of the smells there are 2, from 46 the day it began. No file of the stores has a plain type.

- [x] **A store reads, writes and locks as it did,** and what it leaves on disk is the same.
      _Shown by:_ a program a store kind, run on the code before (`a2977a384`) and on `d198bc3d9`: SQLite's 209 lines, JSON's 1,778 with every byte of its files, Evolu's 1,103. All are the same but for the names of three errors, which now end in `Error`. The stress cases are the next daily's (below).
- [x] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same.
      _Shown by:_ `slices/slice-057f/expected.mjs` on `records`, in place of `same-tests.mjs` (below): of 2,664 titles and values held to in the seven packages, 2,660 are the same, and the other four are names that were changed.
- [x] No count of any list has risen, and none is loosened.
      _Shown by:_ `lists-held`, `code-smells`, `lint-counts` and `naked-types`, in the static checks.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Source and tests in commits of their own, never mixed.** The source first, with the tests as they were: they pass unchanged, but for a type's name. Then the tests.
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name other packages import that would have to change; a `@ts-expect-error` that is itself what's tested. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as each is done over the whole repo at once:** the imports and `entry-exported-in-tests`, slice-051's and what follows it; `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`, slice-064a's codemods. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.
6. **Each store is a commit of its own,** so one that goes wrong is taken back alone.
7. **A lock's or a write's order of steps is never changed to clear a find.** An `await` in a condition is given a name just before it, and nothing is moved past it.
8. **`store-combined` too, as far as it goes without changing another package** (devalbo, 2026-12-30T03:02:43.984Z: "yes, clean up store-combined also"; and 03:02:58.983Z: "at least as is reasonable without impacting other packages"). It's new since the counts above. What can only be cleaned by changing another package is left, and named at the hand-off with why. That limit is on `store-combined`: 9 is as it was sent.
9. **`facts`' six functions with more than three arguments, last and in a commit of their own:** the locks' three, `ValueUnknown`, `writerRefusal` and `memoryStore`. slice-057e left them, as every store's package calls them. Each takes what it needs as one thing, with a name for each part, and every caller is changed with it. It's the one place where a name another package imports is called otherwise. No expected value is changed.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed, but the six of Design 9. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `pnpm lists:today`.
- **Crosses:** slices 062e to 062h, which change all three stores: it starts from a candidate with all of them in. slice-057i's codemods go over every package after it, so what they clear is left to them, Design 4. slice-049b adds to `packages/facts` in files of its own, and calls none of the six; whichever hands over second merges the other.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `store-json`.
2. `store-evolu`.
3. `store-sqlite`, with `store-tests`.
4. `store-combined`.
5. `facts`' six, with their callers.

## Validation

- **On a throwaway store of each kind,** the same writes by the code before and after leave the same rows, and the JSON store's files the same to the byte.
- **The stress cases once,** as locks are touched: `pnpm stress`, at the slice's end only.
- `same-tests.mjs` over the test files, shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off (item 334).
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, and every test of the packages it changed.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step              | Commit                                    | Verified by                 | Came back                              |
| ----------------- | ----------------------------------------- | --------------------------- | -------------------------------------- |
| 1, `store-json`   | `4ce12c1eb`, `f39bc57ae`                  | cl-rp1, before the hand-off | none                                   |
| 2, `store-evolu`  | `ec1eba967`, `d65392b8e`                  | cl-rp1, before the hand-off | two planted faults got by: tests added |
| 3, `store-sqlite` | `6d01b906e`, `03a7bb50c`                  | cl-rp1, before the hand-off | three got by: tests added              |
| 5, `facts`' six   | `29a671e07`, and the lock's test after it | cl-rp1, before the hand-off | one got by: a test added               |
| sets said once    | `d198bc3d9`                               | cl-rp1, before the hand-off | found by the static checks             |

## What went differently from the plan, and why

- **The branch was cut from slice-062h's, not `main`,** and before slice-062h was signed off, by devalbo's word (2026-12-30T15:58:35.110Z, to cl-ops1: "can we start a clanker on those smell reduction slices being optimistic about 62h"). It's on `main` now, and `main` is merged in.
- **`expected.mjs` in place of `same-tests.mjs`.** That one stops at a file that's new, and calls a test changed when the way it calls something is. This compares what each test says: its title, and every value it's held to.
- **Names other packages import did change, beyond Design 9's six:** three errors now end in `Error`, as the lint has it (`VersionOneRowsHeldError`, `StoppedError` and `PagesAfterStoreError`). dalbo's list of the errors it meets follows. What a person is told is the same.
- **`facts` exports one type more,** `WritesOnly`, the two ways a row is written: two stores had spelled it out.
- **Seven tests more,** for planted faults that got by: when Evolu is asked to sync, that a sync from before doesn't count, a table's CHECKs beside those its migrations made, a lock of its own for a write after an `exclusive` body, and that a lock's hold is told once it's let go.

- **18 tests more, in `store-sqlite` and `store-json`,** for what StrykerJS changed and no unit test caught. Most of it is older than this slice: which lock is said, no note for a store in memory, a file closed, the last turn of a wait, which names are SQLite's; and for the JSON store, two reads of the logs told apart, a journal's row with no id, which rows a write notes and asks the flags for, and a row given twice. Its run on `store-evolu` was stopped, to leave the computer to the stress cases.
- **A test's own fault, found on `main` as the integration tests were run again and again, and mended here.** `STORE-20a` fails once in a while: its rewriter is killed after SQLite's migration is committed and before a row is, so the old rows have lost `replacesSlikId`, and the test's helper wanted it. dalbo's own `facts migrate` keeps the rows before it changes a store. `STORE-20d` to `STORE-20f` make that state each time.
- **No whole stress run at the hand-off: the next daily has it.** devalbo was asked by cl-ops1 (1658), "Shall I tell cl-rp1 to drop the full stress run from 057f's hand-off, and leave it to the next daily?", and said "yes" (2026-12-30T20:19:36.230Z). One was begun, at `249377d54`, with StrykerJS and other suites beside it: `STRESS-03` failed on `all-together` and on `evolu`, and the run ended itself after two minutes with no progress, before it said why. By itself, at the same commit, `STRESS-03` passed on both, in 190 s and 285 s.

### What's left, and why

| Where                                 | What                                          | Why                                                                                                   |
| ------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| the three stores, and one test helper | `no-throw`: 5, 6 and 5 in source, 2 in a test | Each needs another way to say that something failed: Design 2                                         |
| `store-sqlite`                        | `max-params` 6                                | `OpenSqliteStoreTimed` and the like, which dalbo's tests call all over: a change to another package's |
| `store-sqlite`, `src/given.ts`        | `unknown` 1                                   | `IsBusy` is given whatever was thrown                                                                 |
| `store-json`                          | `max-params` 2                                | `openJsonStore` and `readingAll`, which dalbo's tests call                                            |
| `store-json`                          | `nullable-said-in-docblock` 2                 | A `null` that means something has its meaning said there: another shape is a design                   |
| `store-evolu`                         | `loose-shape` 1                               | An error of the computer's, known by its code and call: what else it holds is kept                    |
| the four packages' tests              | `require-hook` 14                             | Calls at a test file's top that set up what `it.each` is given                                        |
| all                                   | Design 4's, and `entry-exported-in-tests`     | The codemods', over the whole repo at once                                                            |

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted, from what no slice covers (`slices/smells-to-zero/not-covered-2026-12-28.md`).
- **2026-12-28, 04:28 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **2026-12-30 (UTC):** brought forward, to straight after slice-062h (devalbo, 2026-12-30T03:00:41.883Z: "send 57f to ops 1"), and `facts`' six added, Design 9, as cl-albo1 had told devalbo just before. What was approved is `reviews/plan.approved-2026-12-28.md`.
- **2026-12-30 (UTC):** `store-combined` added, by devalbo's word through cl-ops1 (1519), and slice-057i before it. cl-rp1 builds it and cl-rv1 reviews it.
- **2026-12-30T03:32:32.153Z:** into the open candidate, before slice-057i, by devalbo's word through cl-ops1 (1535), and not after it as the line above has it.
- **2026-12-30 (UTC):** built on slice-062h, in its order: `store-json`, `store-evolu`, `store-sqlite`, then `facts`' six. `store-combined` had nothing of the three lists to clean.
- **2026-12-30 (UTC):** out of candidate 7 and first in the next, by devalbo's word (2026-12-30T16:37:00.924Z, to cl-ops1), and `main` merged in once that candidate was on it.
- **Next:** cl-vk7's review, in cl-rv1's place (cl-ops1/1624).
