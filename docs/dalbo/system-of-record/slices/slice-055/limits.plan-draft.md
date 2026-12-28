# slice-055a: every test in packages/limits laid out in its three parts

Branch `slice-055a-limits-laid-out`. Decided by devalbo.

Affects: 18 test files in `packages/limits/tests/unit/`; `code-smells.approved.json`

**State: approved by devalbo,** 2026-12-27 (UTC), by cl-albo1, with what its builder found in the first (cl-rp1/729), read against `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. slice-055a, `Q9RsxzPf`.

## Why this slice

2,093 tests don't say which part sets up, which acts and which checks. It's the first piece of slice-055, and small enough to be built between reviews.

## Interview

- devalbo, 2026-12-27: "then, let's cut a subslice for one of the code smell slices to hand over to rp1".
- devalbo, the same day: "now that we ratchet down smells, etc, rp1 can do those chunks piecemeal while waiting for stuff to review".
- devalbo, the same day, to cl-rp1, of splitting a block that would pass its limit: "why do you need approval to split files up? as long as the functionality is the same and code doesn't get too long, i think clankers should be able to clank".

## Goal

Whoever opens a test of `packages/limits` sees what it sets up, what it does and what it expects.

## Done when

- [ ] **`no-aaa` is at none in `packages/limits`,** from 110, and its row is gone, so a new test there without its parts fails `pnpm check`.
- [ ] **No test has changed:** with comments and blank lines taken out, each test is what it was, by its own title and text, and so is everything else in the 18 files but the `describe`s that were split.
- [ ] No other count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Only comments and blank lines are added,** but for 5. `// Arrange`, `// Act` and `// Assert`, each with a blank line before it but where it opens the test.
2. **A part that isn't there isn't named.** A test with nothing set up begins at `// Act`. Where one statement does two, they're joined: `// Act, Assert`.
3. **The names are true.** `// Act` is over the call that's tested, and not over what gets ready for it. That's what the reviewer reads for; no check can.
4. **A test that has to be written otherwise to be laid out is left,** and named at the hand-off with why. It isn't rewritten here.
5. **A `describe` that would pass 50 lines is split in two,** each part with a heading that says what it's about, and named at the hand-off. Three have to be: `nakedTypes/found.test.ts` at line 26, and `nakedTypes/judged.test.ts` at 32 and 82, with nine tests in them. A comment counts toward the 50, tried by cl-rp1. No test is moved to another file, and what a `describe` sets up for its tests stays with them. No limit is raised. Another that turns out to need it is split the same way, without asking (devalbo, above).
6. **Its files are free:** no slice being built changes one, and none has a plain type. slice-051 will change their import lines alone.

### What it changes, and what that reaches

- **Adds, reworks:** nothing that runs. **Takes out:** a row.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The 18 files; `node packages/lint/bin/codeSmells.ts --today`.

## Validation

- **A script, kept beside this plan,** takes comments and blank lines out of each file at `main` and at the head, by `oxc-parser` and never by pattern, and finds each test the same, and the rest too but for the split headings, which it names. It's shown failing on one changed value, and on a test left out.
- As many tests pass as before, by their own titles. `tests:kept` will call those in a split `describe` gone and added (item 334): the hand-off says which.
- `pnpm check`.

## Timings

Asked for: how long the 18 files took, for the sizing of the 1,983 tests after them.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo; drafted.
- **2026-12-27 (UTC):** added, slice-055a.
- **2026-12-27 (UTC), the second version:** three `describe`s can't take a comment and stay at 50 lines, found by cl-rp1.
- **2026-12-27 (UTC):** a yes from its builder, cl-rp1 (732).
- **2026-12-27 (UTC):** approved by devalbo, and given to cl-rp1.
- **Next:** built, then reviewed.
