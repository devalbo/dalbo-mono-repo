# slice-023X: no bare return beside a returned value

Branch `slice-023X-bare-return`. Decided by devalbo.

Affects: `packages/lint`: `src/plugins/flowPlugin.ts`, its tests and README; `src/lintCounts/`, the lists a rule is named in; `oxlint.config.ts`; `switched-off-checks.approved.json`

**State: drafted,** 2026-12-27 (UTC), by cl-albo1, read against `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`. Its two parts are devalbo's word; it hasn't been added as a slice, so its id is written `X` here.

## Why this slice

Two lint rules contradict each other since slice-023b1. bfg's `switch` setting refuses a `default` where every case is there, and `typescript/consistent-return` wants one after a `switch` that returns from every case. So no such `switch` can be written, and the two there were are conditions now (cl-vk7/617).

## Interview

- devalbo, 2026-12-27, of ask 140, to cl-ops1: "yes to the lint counts, and turn off consistent-return".
- devalbo, the same day, of the one shape that rule alone caught: "can we add this as a rule/check with one of hte existing ones we arealdy have?"

## Goal

A `switch` can return from every case, and every return that was refused still is.

## Done when

- [ ] A `switch` that returns from every case, with no `default`, passes `pnpm check`.
- [ ] A path that forgets its return is refused, as today.
- [ ] A bare `return;` in a function that returns a value elsewhere is refused by a rule of our own, an error from the start.
- [ ] The rule that's off has its row, with devalbo's words.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder. The rule's tests are written by the reviewer, from the table below.

### The design

1. **`typescript/consistent-return` is `off`** in `oxlint.config.ts`, for every file, with a comment that says why. It's on by its category today. One row in `switched-off-checks.approved.json`: `lint-rule-off`, count 1, approved by devalbo's words above.
2. **`flow/no-bare-return-beside-value`, a rule in our own `flowPlugin.ts`,** beside its three. In each function: where any `return` has a value, each `return` with none is refused. It goes by how the code is written and asks no types, so a `switch` over every case passes. A function inside another is its own.

   | The code                                                          | Refused                                                |
   | ----------------------------------------------------------------- | ------------------------------------------------------ |
   | `if (n > 1) return; return n;`                                    | the bare one                                           |
   | `if (n > 1) return undefined; return n;`, the type written        | no                                                     |
   | a `switch` that returns from every case                           | no                                                     |
   | `if (n) return;` with no value returned anywhere                  | no                                                     |
   | a bare `return;` in a function inside one that returns a value    | no                                                     |
   | `if (n) return; return console.log(n);`, in one that gives `void` | the bare one: call it, and then end with nothing after |

3. **What it says:** "A bare return in a function that returns a value: write the function's return type, and `return undefined;`." The type is named since `unicorn/no-useless-undefined` refuses `return undefined;` where it isn't written (cl-ops1/849).
4. **An error at once, with no row:** it finds none today. It's named where slice-023b1 has a rule named, in `dailyRules.ts` as `design` and in `atNone.ts`.
5. **The two `switch`es written as conditions,** in `marks.ts` and `againstCode.ts`, stay as they are. Nothing else is touched.

### What was tried, 2026-12-27, by cl-albo1

- **The rule, as a trial plugin:** it refused what the table says, and none of the 1,501 files under `packages/`, in 0.2 s.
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
- In a scratch folder, linted by the repo's own config: the `switch` passes; the bare return is refused.
- `lint-counts` as before: no row goes up. `pnpm check`.

## Timings

Asked for: nothing. The trial took 0.2 s.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo in two answers to cl-ops1, tried and drafted.
- **Next:** added as a slice; its readers; then devalbo's approval.
