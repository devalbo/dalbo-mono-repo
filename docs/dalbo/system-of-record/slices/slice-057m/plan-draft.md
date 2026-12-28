# slice-057m: dalbo's pages, commits, workspace and secrets code is cleaned of all but what a script clears

Branch `slice-057m-quiet-source-clean`. Decided by devalbo.

Affects: `packages/dalbo/src/`: `pages`, `commits`, `workspace` and `secrets`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo, "yes", 2026-12-28 (UTC); by cl-albo1,** counted on `main` at `98f885d4` by its own checks. slice-057m, `FzxBnp1v`. It's built when there's nothing on the way to slice-049 for its builder. Its branch is cut from `main` when its build starts.

## Why this slice

193 finds in 48 files. Four parts of dalbo's source that no build is changing.

## Interview

- devalbo, 2026-12-28: "can we get some slices ready for rp1 to reduce smell counts?".
- devalbo, 2026-12-27: "now that we ratchet down smells, etc, rp1 can do those chunks piecemeal while waiting for stuff to review"; and "yes", that what has to be read is cleaned by section, everything in it.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named at the hand-off with why it stays:

  | What                              | Here now                                                                                                                                                 |
  | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | code smells                       | 17: `unknown` 11, `let` 2, `as-const` 1, `loose-shape` 1, `stray-re-export` 1, `untyped-argument` 1                                                      |
  | what the lint's design rules flag | 148: `calls-nest-three-deep` 20, `readonly-fields` 16, `explicit-module-boundary-types` 12, `max-params` 8, `no-throw` 8, `prefer-named-capture-group` 7 |
  | plain types                       | 28                                                                                                                                                       |

- [ ] **Nothing dalbo does is changed:** what it prints, writes and refuses, the pages it writes to the byte, and what the secrets scan finds.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **A part at a time, each in a commit of its own, **with the tests as they were:** they pass unchanged, but for a type's name.**
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name that files outside this slice import and that would have to change. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as slices 057h and 057i do them by command:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`; and `entry-exported-in-tests`, which is only counted for now. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** slice-066, which puts git behind an interface, so in `commits` and `workspace` this only cleans, and moves nothing; slice-062c, the JSON store's, in `pages`. Both come after.
- **Files a build is changing:** None: no build under way changes any of them.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `secrets` and `commits`.
2. `workspace`.
3. `pages`.

## Validation

- **The pages made from one made-up store,** before and after, are the same to the byte; and the secrets scan over its own fixtures finds the same.
- Every scenario passes with no feature file changed.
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
