# slice-057d: the shared folder's package is cleaned of all but what a script clears

Branch `slice-057d-shared-folder-clean`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`, source and tests; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the first version, by cl-albo1, counted on `main` at `3a37a16d`. slice-057d, `oorfYokb`, a subslice of slice-057. It may start at once. Its branch is cut from `main` when its build starts.

## Why this slice

123 finds in the package that counts this computer's workers for every clanker. A fault here holds up everybody's tests, so it should be easy to read.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that about 4,700 finds have no slice, 929 of them in the small packages, and that three slices for those come next.
- devalbo, 2026-12-27: "yes", that what a script can do goes by type over the whole repo, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [x] **None of these is left,** but one named at the hand-off with why it stays (104 of the 123 are gone; the 19 left are named below, each with why):

  | What                                      | Here now                                                                    |
  | ----------------------------------------- | --------------------------------------------------------------------------- |
  | what the lint's design rules flag, source | 43: `no-throw` 11, functions too long 8, too many parameters 7, the rest 17 |
  | what they flag, tests                     | 80: conditions in a test 21, schemas of plain leaves 15, the rest 44        |
  | code smells, but the imports; plain types | none today                                                                  |

- [x] **Workers are asked for, held and given back as they were,** and its database file is the same: no table, column or version is changed, as every worktree's dalbo shares it. Proof: the old rule and the new gave the same answer to 300,000 made-up cases; and a file written by the code before was read by the code after, and the other way round, with the same schema and rows.
- [x] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same. Proof: 226 unit tests before and after, by the same titles, at 100% coverage. The by-title copy finds 40 whose own words changed, said below, and no expected value among them.
- [x] No count of any list has risen, and none is loosened. Proof: `code-smells` and `lint-counts` passed in the whole check of `5f0d3950`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Source and tests in commits of their own, never mixed.** The source first, with the tests as they were: they pass unchanged, but for a type's name. Then the tests.
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name other packages import that would have to change; a `@ts-expect-error` that is itself what's tested. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as each is done over the whole repo at once:** the imports and `entry-exported-in-tests`, slice-051's and what follows it; `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`, slice-064a's codemods. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.
6. **A `no-throw` find is most likely a design's** (11): those that stay are named together, so one design can settle them for every package.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** nobody: no open branch changes this package. slice-031h1, on hold, takes it as it's found.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The source.
2. The tests and their helpers, a folder at a time.

## Validation

- **The database file made by the code before is read by the code after, and the other way round,** on a throwaway folder.
- `same-tests.mjs` over the test files, shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off (item 334).
- `pnpm check`.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

**As it went, by the commits' times, 2026-12-28 (UTC):** plan approved in 15:47, the source 15:55, the tests and the lint's last 16:03, `main` in 16:06. The whole check's tests took 14 m 57 s, with other clankers' runs beside them. What the source and the tests each took to clean wasn't kept.

## Verification record

| Step                    | Commit                 | Verified by                                   | Came back |
| ----------------------- | ---------------------- | --------------------------------------------- | --------- |
| 1, the source           | `b14c6346`             | the builder's own tests; its reviewer to come |           |
| 2, the tests            | `5d0d5f1d`, `504009a0` | the builder's own tests; its reviewer to come |           |
| `main` at `8b206508` in | `5f0d3950`             | `pnpm check`, whole: static and tests passed  |           |

## What went differently from the plan, and why

- **What's left, 19 of the 123, with why:**

  | What               | How many | Where                                                                                                                                                | Why                                                                                                                                                                                                                                                                                     |
  | ------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `no-throw`         | 11       | `src/node/`: `life.ts` 2, `settings.ts` 2, `record.ts`, `rows.ts`; `src/open/`: `progress.ts` 2, `openShared.ts`, `suiteHere.ts`, `suiteStarting.ts` | Design 6. Each stops a suite that can't go on. Two are asked for before anything has started; three say a file can't be read or used; the rest are a suite refused, one that's stuck, a wait for a person nobody can come back to, a newer record, and a hold or an end that never came |
  | `require-hook`     | 5        | `tests/helpers/programs/`                                                                                                                            | they're whole programs that a test starts, and not tests: there's no hook to put their lines in                                                                                                                                                                                         |
  | `no-child-process` | 3        | `tests/helpers/`: `anotherProcess.ts`, `cases/acting.ts`, `cases/realSuites.ts`                                                                      | each starts the real program it tests, as slice-057c's do. It was five files                                                                                                                                                                                                            |

- **`workersFor` takes who's there and who's waiting as one thing,** `{ running, queue }`, as it took four. It's in this package's contract, and no other package imports it. **slice-031h4 is designed on this same function,** so its design has to be written to that. Fifteen tests are changed by that call and nothing else.
- **What's split or new,** with nothing it does changed:
  - in the source: `node/thisProcess.ts`, this process's clock, name and end, out of `onNode.ts`; and `node/making/`, with `made.ts` and `format1.ts` moved into it, since `node/` had its twelve. `format1.ts` isn't edited;
  - in the tests: `helpers/programs/`, the two programs a test starts; `anotherProcess.ts`, `lifeFolder.ts` and `underHome.ts`; `cases/recordBySql.ts`, `askedTwice.ts`, `changesOn.ts` and `freePort.ts`; and case 27, moved from `ending.test.ts` to `killedInChange.test.ts`.
- **One thing nobody counted is put right with them:** `isBusy` took `unknown` by another name, and takes the work to be tried now. The tests' SQL and arguments, a `string` by another name, have brands.
- **The by-title copy of `same-tests.mjs` finds 40 tests whose own words changed,** and not none. As in slice-057c, a find inside a test can't be put right with its words the same. No expected value and no title is changed, and:
  - 15 are the call to `workersFor`;
  - a choice inside a test is in its row now, or in a function named for what it gives;
  - one `toThrow()` that any error passed says what's refused;
  - one that skipped its own step where nothing was found, in `life.test.ts`, goes over what was found, and fails where there's nothing, as before.
- **The 19 `dot-notation` finds left in `limits` and `lint`** are in a commit of their own, by cl-ops1/1152.
- **One thing it does is changed, by the review** (cl-rv1/931#3): a dead suite's journal, the file SQLite makes beside the one that's held, is taken away with it, and so is one left before. 176 were there. A journal is left where its process is there, or its file is, or its name isn't one of these. Five cases in `life.test.ts`, and six faults planted: five are caught, one of them by a name added to a case for it; the sixth changes nothing, since an id's own schema refuses it too.
- **Two plain types by another name are put right** (cl-rv1/931#2): `Tick` in `acting.ts`, and `Words` in `realSuites.ts`, read by a schema.
- **The 16 cases for what no test held** (cl-rv1/931#1, 936) are cl-rv1's, and cl-ops1 put them in on the join.
- **Two rules came to none in the whole repo,** `no-accumulating-spread` and `valid-expect`, so `lint` holds them as errors from here.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted, from what no slice covers (`slices/smells-to-zero/not-covered-2026-12-28.md`).
- **2026-12-28, 04:28 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **2026-12-28, 15:47 to 16:06 UTC:** built by cl-rp1, and `main` merged in; the whole check passed at 16:22 or just before.
- **2026-12-28, 16:57 UTC:** sent back by cl-rv1 with three; two mended by cl-rp1 by 17:25, with every run in a home of its own, since a worktree's source of this package works on everybody's record.
- **Next:** cl-rv1 reads the two.
