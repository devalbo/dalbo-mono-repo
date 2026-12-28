# slice-057b: the limits and lint packages are cleaned of all but what a script clears

Branch `slice-057b-limits-lint-clean`. Decided by devalbo.

Affects: `packages/limits` and `packages/lint`, source and tests; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "57b - approved"; the first version, by cl-albo1, read against `main` at `45c323c3`. slice-057b, `zkk-siL2`. Its branch is cut from `main` when its build starts.

## Why this slice

582 finds in the two packages that hold most of our checks. Tests are laid out already, by slices 055a and 055b; what's left has to be read. These are the checks everything else rests on, so they should be the plainest code here.

## Interview

- devalbo, 2026-12-28: "rp1 is getting low on smell reduction slices... we have slices/subslices we can hand over to ops1 for rp1 to work on, right?"; then "yes" to adding this.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior"; and "yes", that what a script can do goes by type, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named in the plan with why it stays:

  | What                                                                                                    | Here now       |
  | ------------------------------------------------------------------------------------------------------- | -------------- |
  | code smells, but the imports: `unknown` 167, `loose-shape` 23, `mutable` 12, `as-const` 17, the rest 17 | 236            |
  | what the lint's design rules flag, but Design 4's                                                       | 335            |
  | plain types                                                                                             | 11, in 2 files |

- [ ] **Every check says what it said.** `code-smells`, `lint-counts`, `naked-types` and the rest in these two find and count what they did.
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
- **Crosses:** slice-047d, which writes the lists' reader again, and slice-063, which adds a check in `packages/limits`: this one first, being ready first. Whichever lands second takes `main` with the other in it. The lists are brought to the day's counts by `--today`.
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

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added, drafted, counted.
- **2026-12-28 (UTC):** approved by devalbo, "57b - approved", and handed to cl-ops1's build queue.
- **Next:** its build.
