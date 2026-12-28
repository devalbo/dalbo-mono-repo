# slice-057f: the three stores' packages are cleaned of all but what a script clears

Branch `slice-057f-stores-clean`. Decided by devalbo.

Affects: `packages/store-sqlite`, `store-json`, `store-evolu` and `store-tests`, source and tests; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the first version, by cl-albo1, counted on `main` at `3a37a16d`. slice-057f, `mhRiQeVs`, a subslice of slice-057. It's built after slice-062 lands. Its branch is cut from `main` when its build starts.

## Why this slice

306 finds in the packages that keep every fact. Their unit tests were cleaned by slice-055g; their source wasn't.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that about 4,700 finds have no slice, 929 of them in the small packages, and that three slices for those come next.
- devalbo, 2026-12-27: "yes", that what a script can do goes by type over the whole repo, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named at the hand-off with why it stays:

  | What                                              | Here now                                                                             |
  | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
  | code smells, but the imports                      | 64: `unknown` 26, `let` 15, `loose-shape` 8, the rest 15                             |
  | what the lint's design rules flag, but Design 4's | 184: too many parameters 29, `no-throw` 19, `no-await-in-condition` 11, the rest 125 |
  | plain types                                       | 58, in 15 files                                                                      |

- [ ] **A store reads, writes and locks as it did,** and what it leaves on disk is the same.
- [ ] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same.
- [ ] No count of any list has risen, and none is loosened.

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

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** slices 033d, 062a and 062, which change `store-sqlite`: its commit comes after all three. The JSON store's and Evolu's wait for none of them.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `store-json`.
2. `store-evolu`.
3. `store-sqlite`, with `store-tests`.

## Validation

- **On a throwaway store of each kind,** the same writes by the code before and after leave the same rows, and the JSON store's files the same to the byte.
- **The stress cases once,** as locks are touched: `pnpm stress`, at the slice's end only.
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

- **2026-12-28 (UTC):** counted and drafted, from what no slice covers (`slices/smells-to-zero/not-covered-2026-12-28.md`).
- **2026-12-28, 04:28 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **Next:** its build.
