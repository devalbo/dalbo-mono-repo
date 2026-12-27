# slice-023j: no bare return beside a returned value

Branch `slice-023j-bare-return`. Decided by devalbo.

Affects: `packages/lint`: `src/plugins/flowPlugin.ts`, its tests and README; `src/lintCounts/`, the lists a rule is named in; `oxlint.config.ts`; `switched-off-checks.approved.json`

**State: approved by devalbo, 2026-12-27:** "yes", asked whether they approve it with `consistent-return` turned off and our own bare-return rule added in the same landing. The second version, 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`: the first, with what cl-ops1 (853), cl-rp1 (717) and cl-vk7 (624) asked for as they said yes to it. Its two parts are devalbo's word. slice-023j, `OaCgT3cD`.

## Why this slice

Two lint rules contradict each other since slice-023b1. bfg's `switch` setting refuses a `default` where every case is there, and `typescript/consistent-return` wants one after a `switch` that returns from every case. So no such `switch` can be written, and the two there were are conditions now (cl-vk7/617).

## Interview

- devalbo, 2026-12-27, of ask 140, to cl-ops1: "yes to the lint counts, and turn off consistent-return".
- devalbo, the same day, of the one shape that rule alone caught: "can we add this as a rule/check with one of hte existing ones we arealdy have?"

- devalbo, the same day, as it was brought to them: "i want a switch to not use defaults... if a new case is added, i want it to have to be specifically considered for switches, didn't i?" It's so on `main`, and stays so: tried, below.

## Goal

A `switch` can return from every case, and every return that was refused still is, but one shape, which nothing here has: Design 6.

## Done when

- [x] A `switch` that returns from every case, with no `default`, passes `pnpm check`. (One linted by the repo's own config, by cl-rv1 and by cl-vk7; and a case of the rule's.)
- [x] A path that forgets its return is refused, as today, but where the return type itself has `void` beside a value. (TypeScript's own, as tried before the plan; the one let go is a case of the rule's.)
- [x] A bare `return;` in a function that returns a value elsewhere is refused by a rule of our own, an error from the start. (`flow/no-bare-return-beside-value`, in `atNone.ts`: 24 cases, and a file refused by the repo's own config.)
- [x] The rule that's off has its row, with devalbo's words. (`switched-off-checks` passes, and fails with the rule on again.)

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder. The rule's tests are written by the reviewer, from the table below.

### The design

1. **`typescript/consistent-return` is `off`** in `oxlint.config.ts`, for every file, with a comment that says why. It's on by its category today. One row in `switched-off-checks.approved.json`: `lint-rule-off`, count 1, approved by devalbo's words above.
2. **`flow/no-bare-return-beside-value`, a rule in our own `flowPlugin.ts`,** beside its three. In each function: where any `return` has a value, each `return` with none is refused. It goes by how the code is written and asks no types, so a `switch` over every case passes. A function inside another is its own.

   | The code                                                            | Refused                                                |
   | ------------------------------------------------------------------- | ------------------------------------------------------ |
   | `if (n > 1) return; return n;`                                      | the bare one                                           |
   | `if (n > 1) return undefined; return n;`, the type written          | no                                                     |
   | a `switch` that returns from every case                             | no                                                     |
   | `if (n) return;` with no value returned anywhere                    | no                                                     |
   | a bare `return;` in a function inside one that returns a value      | no                                                     |
   | `if (n) return; return console.log(n);`, in one that gives `void`   | the bare one: call it, and then end with nothing after |
   | a generator, and a getter, with a bare `return;` beside `return n;` | the bare one, as today                                 |
   | a constructor's bare `return;`                                      | no, as today                                           |

3. **What it says:** "A bare return in a function that returns a value: write the function's return type, and `return undefined;`; or, where it gives nothing, call and don't return it." The type is named since `unicorn/no-useless-undefined` refuses `return undefined;` where it isn't written (cl-ops1/849).
4. **An error at once, with no row:** it finds none today. It's named where slice-023b1 has a rule named, in `dailyRules.ts` as `design` and in `atNone.ts`.
5. **The two `switch`es written as conditions,** in `marks.ts` and `againstCode.ts`, stay as they are. Nothing else is touched.
6. **One shape is let go:** `function f(n: number): number | void { if (n > 1) { return n; } }`. TypeScript says nothing where the type allows `void`, and only `consistent-return` did (cl-vk7/624, cl-rp1/717). No `src/` or `bin/` has such a type. `typescript/no-invalid-void-type` refuses the type itself, and finds 7 today, all in dalbo's tests: it's taken up with slice-057.

**The rule's cases are ordinary tests, by `problemWith`** (devalbo, 2026-12-27: "yes, let's use this"), which cl-vk7 writes here and cl-rv1 reads.

### What was tried, 2026-12-27, by cl-albo1

- **The rule, as a trial plugin:** it refused what the table says, and none of the 1,501 files under `packages/`, in 0.2 s.
- **The `switch` rule, on `main`'s own config:** a `switch` that misses a case is refused, by the case's name, with a `default` or without; one with every case and a `default` is refused too. One with every case and no `default` is refused by `consistent-return` alone, and passes with it off.
- **TypeScript as we have it,** `noImplicitReturns` on for every package: it refused each forgotten return of five, and passed the `switch`. cl-ops1 tried three more and found the same.

### What it changes, and what that reaches

- **Adds:** one rule. **Reworks:** nothing. **Takes out:** one rule, by config. No test goes.
- **The guide's pages, and their words:** `style-guide.md`: "**A function that returns a value anywhere has no bare `return;`** (`flow/no-bare-return-beside-value`): write its type, and `return undefined;`. A `switch` over every case returns from each, with no `default`."
- **Crosses:** nothing that's being built.

## Implementation steps

1. The rule and its tests; it's named an error; the README.
2. `consistent-return` off, and its row. Both in one landing, so there's no day with neither.

## Validation

- The table, a case each, and async functions and methods too.
- Design 6's shape passes, a case that says so, so it's known when it changes.
- In a scratch folder, linted by the repo's own config: the `switch` passes; the bare return is refused; **and a `switch` that misses a case is refused, with a `default` and without** (devalbo's words above).
- `lint-counts` as before: no row goes up. `pnpm check`.

## Timings

Asked for: nothing. The trial took 0.2 s.

## Verification record

| Step | Commit     | Verified by                      | Came back                                                                                                      |
| ---- | ---------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `f76d10ba` | cl-rv1                           | the package's 1,126 unit and 75 integration tests pass; seven faults planted, each caught by a test or a check |
| 1, 2 | `269c92e8` | cl-vk7 (647), cl-ops1 (883, 887) | signed off: the 24 cases pass, and seven faults of cl-vk7's are caught; `lint-counts` passes                   |

## What went differently from the plan, and why

- **`oxlint.config.ts` is as long as it was, 293 lines,** since two more put it near its limit, a smell counted past its row: the `switch` rule's option is a constant, and one comment says both rules.
- **`typescript/consistent-return` is named in `dailyRules.test.ts` as left out, with why.** bfg has it on, so a test wants it held, counted or left out.

- **The new rule's line under `measured` in `lint-counts.approved.json`** took `--raise` with devalbo's words, though no count rises: that list says what's measured too. They saw both lines and said "yes", 2026-12-27.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo in two answers to cl-ops1, tried and drafted.
- **2026-12-27 (UTC):** added, slice-023j. cl-ops1, cl-rp1 and cl-vk7 said yes to the first, with four small things, in the second.
- **2026-12-27 (UTC):** approved by devalbo.
- **2026-12-27 (UTC):** built by cl-rv1 over cl-vk7's tests and `problemWith`; the rule signed off by cl-vk7.
- **Next:** one whole `pnpm check`, then cl-ops1 lands it by itself; the slice that converts the other rules' tests waits for it.
