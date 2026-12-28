# slice-057c: the vitest-preset package is cleaned of all but what a script clears

Branch `slice-057c-preset-clean`. Decided by devalbo.

Affects: `packages/vitest-preset`, source and tests; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "57c - approved"; the first version, by cl-albo1, read against `main` at `45c323c3`. slice-057c, `ws2JcFkc`. Its branch is cut from `main` when its build starts.

## Why this slice

584 finds in the package that starts every check and every test. Tests are laid out already, by slices 055a and 055b; what's left has to be read. These are the checks everything else rests on, so they should be the plainest code here.

## Interview

- devalbo, 2026-12-28: "rp1 is getting low on smell reduction slices... we have slices/subslices we can hand over to ops1 for rp1 to work on, right?"; then "yes" to adding this.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior"; and "yes", that what a script can do goes by type, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named in the plan with why it stays:

  | What                                                                                                                     | Here now       |
  | ------------------------------------------------------------------------------------------------------------------------ | -------------- |
  | code smells, but the imports: `unknown` 108, `as-const` 24, `loose-shape` 21, `let` 15, `hand-narrowing` 12, the rest 15 | 195            |
  | what the lint's design rules flag, but Design 4's                                                                        | 358            |
  | plain types                                                                                                              | 31, in 3 files |

- [ ] **Every check says what it said.** Each command starts the tasks it did, by name, and prints what it printed. **The 34 `throw`s the lint flags in its source are looked at one by one:** some may be left, by Design 2.
- [ ] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Source and tests in commits of their own, never mixed.** The source first, with the tests as they were: they pass unchanged, but for a type's name. Then the tests, with the source as it is by then. So whichever fails says which was at fault.
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a program started by another package's way (`no-child-process`); a `@ts-expect-error` that is itself what's tested. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as each is done over the whole repo at once:**
   - **the imports,** and `entry-exported-in-tests`: slice-051's;
   - **`prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`:** slice-064a's codemods. A line changed for another reason has them put right where it's changed.
   - **what's in slice-023k's bucket for later.**
5. **The counts are taken again as it's begun,** on the day's `main`.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed. **Takes out:** its rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slices 003a4, 023i, 041 and 047e, which add to this package: this one first. slice-045d, if it's still being built. Whichever lands second takes `main` with the other in it. The lists are brought to the day's counts by `--today`.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The source, a folder at a time.
2. The tests and their helpers, a folder at a time.

## Validation

- **What each check says, before and after:** run on `main`'s files by the code before and by the code after, the output is the same to the byte, but for its timings. And on each check's fixtures, which hold what it should find.
- `same-tests.mjs` over the test files, shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off (item 334).
- `pnpm check`.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **What's left, with why:**

  | What                         | How many | Where                                                                     | Why                                                                                                                                                          |
  | ---------------------------- | -------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `no-throw`                   | 34       | 19 files of the source and `bin/`                                         | looked at one by one. Each stops a config, a command or a test that can't go on, saying what's wrong, and a result in its place is a new contract (Design 2) |
  | `no-child-process`           | 8        | `src/inTests/endsWithSuite.ts`, and seven of the tests and their helpers  | the one ends programs a test started; the seven each start the real program they test. What would be used in its place is another package's (Design 2)       |
  | `unknown`, `object`, by hand | 14       | `src/quick/contract/valuesWritten.ts` 13, `src/quick/quick.contract.ts` 1 | they write out what a package exports, which is a value of any type at all                                                                                   |
  | `unknown`                    | 2        | `src/inTests/programLimit.ts`                                             | what starting a program gives is the caller's own                                                                                                            |
  | a narrowing by hand          | 2        | `src/pool/usualTime.ts`                                                   | Vitest's own type of a project is a text, a function or an object                                                                                            |
  | `ts-suppression`             | 2        | `tests/unit/daily/devChecks.test.ts`                                      | that a wrong name doesn't compile is what's tested (Design 2)                                                                                                |
  | `require-top-level-describe` | 2        | `src/inTests/programLimitHeld.ts`, `tempCleanup.ts`                       | they're Vitest's setup files, whose hooks are for every test of a file                                                                                       |
  | `max-lines`                  | 1        | `src/daily/checkList.contract.ts`                                         | it's one list, of every check, read as one                                                                                                                   |
  | `max-params`                 | 1        | `src/pool/withWorkers.ts`                                                 | its fourth is the computer it's run on, given by its tests alone; the three before are what each package's config writes                                     |

- **Five rules came to none in the whole repo,** so `lint` holds them as errors from here: `max-depth`, `array-type`, `numeric-separators-style`, `consistent-vitest-vi` and `prefer-called-with`. `max-depth` was an error at four deep already, and flagged at three: `oxlint.config.ts` has it at three now, in every package, source and tests, and `packages/limits/tests/unit/lintConfig.test.ts` expects it. So `docs/guide/style-guide.md`'s "`max-depth` 4" is 3.
- **`packages/dalbo/moon.yml` names the files `testsKept.ts` is split into,** since a change to one has to run `dalbo`'s integration tests again.
- **What's split or new,** none of it by a change in what it does:
  - in `bin/`: `check/inStages.ts` and `check/moonGroup.ts`; `kept/git.ts`, `kept/listed.ts` and `kept/listTests.ts`; `quick/looked.ts`, `quick/ranOf.ts`, `quick/counted.ts` and `quick/edited.ts`;
  - in the source: `pool/host.ts`, `pool/asks.ts` and `tags/featureMap.ts`;
  - in the tests: `helpers/quick/featureNode.ts`, a node two files made for themselves; `runs/standInSaid.ts`; and `quick/unguardedNotRun.test.ts`, with two tests of `unguarded.test.ts`.
- **The source changed some tests by more than a type's name:** `packageChanges`, `contractTold` and `askedBy` take what they need as one thing, since each took more than three. What each test expects is as it was.
- **`same-tests.mjs` finds 67 tests whose own words changed,** and it isn't none, as the plan had it: a find inside a test can't be put right with its words the same. By what was done:
  - **a choice inside the test is outside it now,** in a function named for what it gives, or in the row it's given;
  - **six `toThrow()` now say what's refused:** any error at all passed before;
  - **what was counted by a `let` or a list is counted by a mock;**
  - **a value a test makes up is typed by the schema that reads it,** where it was `unknown` or `object`;
  - **one says less by a little:** "what it's turned into", in `valuesWritten.test.ts`, pipes one closed list into another where it was a length into a length. That a length is seen is the row above it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added, drafted, counted.
- **2026-12-28 (UTC):** approved by devalbo, "57c - approved", and handed to cl-ops1's build queue.
- **Next:** its build.
