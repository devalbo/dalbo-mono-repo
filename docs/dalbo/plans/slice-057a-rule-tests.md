# slice-057a: a lint rule's cases are ordinary tests

Branch `slice-057a-rule-tests`. Decided by devalbo.

Affects: 24 test files in `packages/lint/tests/`, and its `tests/helpers/ruleTester.ts`; the README; `lint-counts.approved.json`

**State: built, for review.** Approved by devalbo, the third version, 2026-12-27 (UTC), by cl-albo1, with cl-vk7's yes to the second and what rode with it (638), read against `main` at `a9edb58f8d2f6c964e067ec8755b7a9546d3f015`, which has slice-023j. Added as `xlndUXgk`.

## Why this slice

Each lint rule's test is a `tester.run(…)` outside any test, and `vitest/require-hook` counts each: 53 of the 79 it finds in `packages/lint`'s tests. slice-023j's test is written the new way, so there'd be two ways to test a rule.

## Interview

- devalbo, 2026-12-27, asked to let these lines go in the bucket: "should we come up with a specific syntax that wraps tester.run to avoid this situation?"
- devalbo, the same day, shown the form below, and that converting the rest can be a slice of its own: "yes, let's use this"; then "and turn it into the next slice for rp1 to handle", and "have vk7 implement the code/syntax and rp1 is blocked for that new slice until it's landed".

## Goal

There's one way to test a lint rule, and nothing in it is let by.

## Done when

- [x] No `tester.run(…)` or `tsxTester.run(…)` is outside the helper: 56 today, in 24 files. **Shown:** a search finds the helper's own alone, and the file that made the testers is gone.
- [x] **Every case there was is run, by its own name,** and does as it did. **Shown:** the 1,126 unit tests' own titles before, beside the 1,130 after: 7 cases that had no name have one now, 4 are new, `problemWith`'s own, and every other is there, all passing.
- [x] `vitest/require-hook`'s row for `packages/lint`'s tests is down by what they were, and no other row is up. **Shown:** from 79 to 22; `vitest/valid-title`'s row there, of 1, is off as well; nothing else in any list has changed.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The form, which slice-023j brings:**

   ```ts
   describe("no-await-in-condition", () => {
     it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
       expect(problemWith(noAwaitInCondition, each)).toBeNull();
     });

     it.each(named(REFUSED))("refuses: %s", (_name, each) => {
       expect(problemWith(noAwaitInCondition, each)).toBeNull();
     });
   });
   ```

   **`problemWith`, in `tests/helpers/`,** runs the library's own tester on that one case, inside the test, and gives what it threw, or null. The library makes its tests by `RuleTester.describe` and `RuleTester.it`; here both only run what they're given. Each test has its parts named, `// Act` and `// Assert`. cl-vk7 has written it, with nine tests of its own, on `main` as `5f330735c6b39d95c23abb3232b9fb31623cdd0f`.
   - **`named` gives each test its whole name:** Vitest cuts a `$name` at 40 characters, and about 120 of today's are longer (cl-vk7/638#2).
   - **Tried by cl-albo1 at `6e0ce49c`,** with a helper that throws in place of giving it back: `require-hook` found nothing; two right cases passed; a wrong message and a case with nothing to refuse each failed, saying so.
   - **Let go:** the library refuses a case written twice in one run, and with a run each it can't see that. It's a wasted test, and hides no fault.

2. **The cases aren't changed:** their code, their messages and their names. Only what's around them is. **But a bare count of finds,** `errors: 2`, in about 17 lines, is written as that many finds, each with its words, which says more: `problemWith` takes no number (638#3). A case with no name today is given one that says what it is.
3. **`problemWith` learns two things here,** where they're first needed: a file with JSX in it, and a rule's own `options`.
4. **`tester` and `tsxTester` are gone at the end,** so the old way can't be written.
5. **A `describe` past 50 lines** has its cases above it, as a constant.

### What it changes, and what that reaches

- **Adds:** JSX and options in `problemWith`. slice-023j, which it needed, is on `main`.
- **Reworks:** 24 test files. **Takes out:** the old testers. No case goes.
- **The guide's pages, and their words:** `test-design.md`: "**A lint rule's cases are ordinary tests,** by `problemWith`: never `tester.run` outside one."

## Implementation steps

1. The files, a folder at a time.
2. The old testers; the row; the README.

## Validation

- The names of the package's unit tests before and after: each case is there still. `tests:kept` calls those whose heading changed gone and added (item 334), so they're compared by their own titles.
- Three rules, by the reviewer's choice, broken one at a time: the same cases fail as did before.
- `pnpm check`.

## Timings

Asked for: the package's unit tests before and after, once. A tester for each case may be slower than one for all.

**It is, by about a second:** the 631 tests of the rules take 1.5 s in all, where 627 took 0.4 s. The whole run went from 6.8 s, with 4 workers, to 12.0 s, with 3 and a busy machine, so most of that isn't the tests'.

## Verification record

| Step | Commit     | Verified by         | Came back                                                                                                                                                                        |
| ---- | ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `8e75ef87` | cl-rp1, its builder | the package's 1,130 unit tests pass; `no-unexplained-as-const`, the throwing rules and `no-child-process` broken at once, the same 10 cases fail by the old tests and by the new |

## What went differently from the plan, and why

- **`closedSetsPlugin.test.ts` is two files,** `closedSetsSchemas` and `closedSetsSyntax`, as the source is: it came to 302 lines.
- **Constants above every `describe`,** and not only a long one: one form, and the script that made it needed no exceptions.
- **`require-hook` fell by 57,** the 56 and one in the old helper's own file.
- **A case's file says it has JSX, by its ending,** so `jsx` is needed by one case of `flow`'s and by `naming`'s, where some have no file.
- **`options` are named one by one** in `problemWith`, `deepest` and `loud`, so a rule that takes another adds it there. oxlint's own type for them can't be made read-only without a smell.
- **`smelly` has a file of its own,** `tests/helpers/smelly.ts`, since `ruleTester.ts` is gone.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** the form tried by cl-albo1, agreed by devalbo; drafted.
- **2026-12-27 (UTC), the third version:** a yes from cl-vk7, and what rode is in.
- **2026-12-27 (UTC):** approved by devalbo.
- **2026-12-27 (UTC):** started, and built by cl-rp1.
- **Next:** reviewed by cl-vk7.
