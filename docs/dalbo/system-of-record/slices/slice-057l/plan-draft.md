# slice-057l: dalbo's test helpers outside folders are cleaned of all but what a script clears

Branch `slice-057l-helper-files-clean`. Decided by devalbo.

Affects: `packages/dalbo/tests/helpers/*.ts`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo, "yes", 2026-12-28 (UTC); by cl-albo1,** counted on `main` at `98f885d4` by its own checks. slice-057l, `J9Fyj05s`. It's built when there's nothing on the way to slice-049 for its builder. Its branch is cut from `main` when its build starts.

## Why this slice

298 finds in 27 files. The made-up files, stores and runs that dalbo's tests are given, and where most of its plain types are.

## Interview

- devalbo, 2026-12-28: "can we get some slices ready for rp1 to reduce smell counts?".
- devalbo, 2026-12-27: "now that we ratchet down smells, etc, rp1 can do those chunks piecemeal while waiting for stuff to review"; and "yes", that what has to be read is cleaned by section, everything in it.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named at the hand-off with why it stays:

  | What                              | Here now                                                                                                                                                                     |
  | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | code smells                       | 74: `mutable` 28, `unknown` 20, `as-const` 6, `let` 4, `untyped-argument` 4, `loose-shape` 3                                                                                 |
  | what the lint's design rules flag | 66: `explicit-module-boundary-types` 13, `no-plain-schema-leaf` 12, `no-bare-closed-name` 7, `max-dependencies` 5, `prefer-named-capture-group` 4, `no-await-in-condition` 3 |
  | plain types                       | 158                                                                                                                                                                          |

- [ ] **No test that uses them says anything else than it did:** no title and no expected value is changed, and a test file is touched only where a name or a type it takes has changed.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The ones with plain types first, `rebuilt.ts`, `commandsRun.ts` and `featureWorld.ts` among them.**
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name that files outside this slice import and that would have to change. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as slices 057h and 057i do them by command:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`; and `entry-exported-in-tests`, which is only counted for now. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** every slice that adds a test to dalbo, in the names it takes from here; slices 057h and 057i, which run the codemods later.
- **Files a build is changing:** **8 of the 27 files are being changed by a build,** so they're done last, once that build is on `main`:

  - `tests/helpers/exportZips.ts`: slice-033d2, slice-062a
  - `tests/helpers/fakeLayout.ts`: slice-033d2, slice-062a
  - `tests/helpers/fakeRebuild.ts`: slice-033d2, slice-062a
  - `tests/helpers/heldStores.ts`: slice-033d2, slice-062a
  - `tests/helpers/invented.ts`: slice-033d2, slice-062a
  - `tests/helpers/rebuildRuns.ts`: slice-033d2, slice-062a
  - `tests/helpers/storeConfigs.ts`: slice-033d2, slice-062a
  - `tests/helpers/storeFiles.ts`: slice-033d2, slice-062a

- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The files that no build is changing.
2. Those that one was, once it's on `main`.

## Validation

- **Every test that uses a helper passes,** unit, integration and property; and `pnpm stress` once, before the hand-off, as `pnpm check` leaves those out.
- As many tests pass as before, by their own titles.
- `pnpm check`.

## Timings

By slices 055c to 057d a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, counted and drafted.
- **2026-12-28:** approved and added, "yes".
- **Next:** its build.
