# slice-040a: the readonly rule is on, and the dailies clear it a section at a time

Branch `slice-040a-readonly`. Decided by devalbo.

Affects: `oxlint.config.ts`; `switched-off-checks.approved.json`; seven files of source in `limits` and `vitest-preset`

**State: approved** by devalbo, 2026-12-24 (UTC): "yes", to the fourth version, with its counts of 32 and 12. Part of slice-040, and starts once that's on `main`.

## Why this slice

`typescript/prefer-readonly-parameter-types` has been off since the lint moved here on 2026-12-05, and no reason was written. With the rule as it ships, every branded string counts as something that can be changed, since zod writes its brand with a field that isn't readonly: that's likely why.

## Interview

- devalbo, 2026-12-24, to cl-rp1: "for slice 40, i'd rather try to enforce readonly if we can".
- devalbo, the same day, to cl-albo1: "we should have another daily ToDo to turn on lint rule prefer-readonly-parameter-types and knock down code sections bit by bit".
- devalbo, the same day, told that the rule can't see a plain `Map` or `Set`: "ideally, we'd avoid plan Map and Set".

## Goal

a function that could change the list or object it was given fails `pnpm check`, in each section of the code that's been cleared, and each day clears another.

## Done when

- [x] **Two rules are errors everywhere,** `prefer-readonly-parameter-types`, and `no-restricted-types` for `Map` and `Set`, but in the sections still to be cleared, each named. Shown by `readonlyTypes.test.ts`, "are each let off the rules it's listed for, and no other".
- [x] **slice-040's list has a row for each of the two, whose count is how many sections are left.** They only go down. Shown by `switched-off-checks`, at 31 and 12.
- [x] **The first two sections are clear,** shown by the lint, which has no block for either: `limits/src` and `vitest-preset/src`: 21 places in 11 files for the first rule at `f57d24cf`, slice-040's own among them, and 4 in 3 for the second. One of those is on the naked types' list, `vitest-preset/src/tags/faults.ts`, and comes down to none.
- [x] **A list, an object and a nested object that can be changed are each refused, planted;** a branded string, a readonly list and a readonly object aren't. Shown by `readonlyTypes.test.ts`, "is refused, planted, and one that can't be is let by".
- [ ] **A daily part clears one section a day,** as part 25 does for naked types.
- [ ] The docs in the same commits: the style guide's rule and its table of rules, and the daily's part, on `records`.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff. **What's left is the dailies',** and not slices to plan.

### The design

1. **The setting,** cl-rp1's, tried on `main` at `2b4a5719`: `ignoreInferredTypes` and `treatMethodsAsReadonly`, with zod's `$brand` allowed, and what JavaScript itself has and nobody here changes: byte arrays, `Date`, `RegExp`, `URL`, `Error` and such. It finds 796 in place of 4,779.
2. **A section is a folder of `packages/`,** one package's `src` or one kind of its tests, and in `dalbo`, each folder of `src/`. **Each still to be cleared is an `overrides` block of its own that turns the rule off,** so the row's count is the sections left, and clearing one is one block taken out. **The blocks are made from one list, a section a line,** since three folders joined in one block would count as one with nothing cleared; the check can't see that, so reviews hold it (cl-rv1/523#1). **Each rule has its own list,** so a section clear of one is held to it while the other's still to do (cl-rv1/526#4). A folder with nothing to flag has no block, so it's held from the first day.
3. **The sections there are:**

   | Section                                                     | Places | Files | Naked types that come with them |
   | ----------------------------------------------------------- | ------ | ----- | ------------------------------- |
   | `limits/src`, `vitest-preset/src`: this slice               | 11     | 7     | none                            |
   | `store-sqlite`, `store-evolu`, `store-json`, `facts`, `src` | 39     | 13    | 35 in 10 files                  |
   | `brands/src`                                                | 10     | 4     | 32 in 3 files                   |
   | `dalbo/src`, 11 folders                                     | 68     | 28    | 198 in 24 files                 |
   | `dalbo`'s tests, 6 kinds                                    | 635    | 147   | to be counted                   |
   | every other package's tests and `bin/`                      | 33     | 23    | to be counted                   |

   **`packages/lint`, which slice-023a brings, is a section too:** 40 places in 9 files of its `src`.

   **How many sections are left once this lands, counted at `697e22f1` with slice-023a's `lint` in: 32 for the first rule, 12 for the second.** slice-040's row for the first goes up from 1 to 32, and the second is a new row at 12: both are devalbo's word, asked with this plan. **Counted again on the day it starts,** at `f57d24cf`, slices 040 and 023g in: 31 and 12, since `packages/lint` isn't on `main` yet. slice-023a's landing makes the 31 into the 32 devalbo approved, and no more.

4. **The daily's part: one section a day, and part 25's 20 files from the same place,** counted in those 20 and not on top (cl-ops1/473); a section with more goes over several days, by folder. A file edited at all comes down to no naked types, so the two lists are cleared together. The smallest first; `dalbo`'s tests last, where 305 are one type, `Scenario`, and a section may take more than a day.
5. **A library's type that isn't readonly goes on the `allow` list, by name and package,** with why: zod's own types, and drizzle's. **What's JavaScript's own is allowed by where it's from,** `{ from: "lib" }`, and Node's `Buffer` by its package, so a type of ours by the same name isn't let by (cl-rp1/532#2). One of ours is made readonly, and never allowed. A function that's meant to change what it's given is written to return the new value instead; where it can't, it's shown to devalbo.
6. **A plain `Map` or `Set` is refused by a second rule,** `typescript/no-restricted-types`, since `treatMethodsAsReadonly` lets them by, and without it the first refuses `ReadonlyMap` too. It refuses the types `Map` and `Set` wherever they're written, a parameter, a field or what's returned, and says to write `ReadonlyMap` or `ReadonlySet`. `new Map()` isn't a type, so a function may still fill one of its own and give it back as readonly. **Tried on `main`: 41 places, 10 of them in source,** and none missed or wrongly flagged of 7 planted lines. Most of the 31 in tests are stores and files kept in memory, which are meant to change: what holds the `Map` gives out functions that change it in place of the `Map`. In `memoryStore.ts` that's the rows and not the store, since several stores share one on purpose: a `memoryRows()` with `has`, `set`, `remove` and `entries`, handed to each store as the `Map` is now (cl-rp1/532#1). **What it can't see, for reviews:** it refuses the word, so a type taken from a value gets by, `typeof` one or `ReturnType` of a function (cl-rv1/526#4). Blocks of its own turn it off, by section, till each is cleared.
7. **And a new one in a section not cleared yet passes,** till that section's day.
8. **No contract:** it's one rule's setting, and slice-040's list as it is.

### What it changes, and what that reaches

- **Changes:** types of parameters, and the words `readonly`. No value.
- **Reaches:** the packages that call what's changed, by types alone: what takes a readonly list takes any.
- **Crosses:** slice-023b1, which adds rules to `oxlint.config.ts` and reads its `overrides`.

## Implementation steps

1. The setting, and a block for each section with something to flag.
2. The first two sections, and their blocks taken out.
3. The daily's part tried on one more, `store-json/src`, one place and one file: how long it took says whether a section a day is right.

## Validation

The planted types above, through the real oxlint; then `pnpm check`, and `pnpm check:all` on its candidate.

## Timings

The rule took about 4 s over `packages/`, by itself.

## Verification record

| Step   | Commit     | Verified by                                                                                                                                                                                                                                                | Came back                                                                                        |
| ------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1      | `cdf82555` | `readonlyTypes.test.ts`, through the real oxlint: 7 types refused and 8 let by, planted, and each section let off its own rule alone. Of 10 faults planted in the setting 9 were caught, and the tenth, `$brand` not allowed, once a case for it was added | 31 sections and 12 before step 3, as the plan counted                                            |
| 2      | `cdf82555` | `limits` 422 and `vitest-preset` 526 unit tests, each at 100%; no value changed                                                                                                                                                                            | none                                                                                             |
| 3      | `cdf82555` | `store-json` 227 unit tests at 100%                                                                                                                                                                                                                        | 30 sections and 12                                                                               |
| all    | `cdf82555` | `pnpm check`                                                                                                                                                                                                                                               | passed, 13:53 to 14:01 UTC on 2026-12-24, `main` at `3912aa0c` in it: 48 tasks, 9 of them cached |
| merged | `0954b949` | `pnpm check`, with slices 031h, 023a, 023e, 023e1 and 043 in it                                                                                                                                                                                            |                                                                                                  |

**Step 3's time:** `store-json/src` had one place in one file, a type's name to change. Its file, `logs.ts`, had 13 plain types to
clear with it, and that was all but a line of the work: a few minutes. So a section a day is right where its files aren't on the
naked types' list, and otherwise it's as long as those are: `dalbo/src`'s 11 folders have 198.

## What went differently from the plan, and why

- **The first rule's count is 30, not 31:** the section tried in step 3 is kept cleared. With `packages/lint/src`, once slice-023a
  is on `main`, it's 31, under the 32 devalbo approved.
- **More names are allowed, by where they're from** (Design 5): zod's `ZodType`, `ZodObject` and `$RefinementCtx`, vitest's settings, and
  JavaScript's `RegExpExecArray`, without which `dalbo/src/secrets` would be a section more.
- **The rule can't see a field of a mapped type:** `Record<"a", unknown>` passes, and so does a zod object's own output, but for a
  list in it. It does so with nothing allowed. A case pins it, and the README says it, for reviews.
- **The lists and settings are in `packages/limits/src/lint/`,** beside the lint's limits, moved there from `src/lint.ts`:
  `oxlint.config.ts` would have been past its 300 lines, and `limits/src` past its 12 entries.
- **It raises no row of the smells' list** (devalbo, 2026-12-24: "have clankers merge in main and clean up 43 and 40a"). Its own code was
  past 17 rows once merged with slice-023e1. `oxlint.config.ts` names its fences now, in place of copying them, and comes out the
  same, override by override. Five rows are lower than `main`'s.
- **slice-031h's code had 10 places, slice-023e's 5 and slice-043's 9,** all put right, with no section added for them. In the pool, the host is told what it has by a function, and
  no longer by writing to the `env` it's given.
- **The fence on what `oxlint.config.ts` loads takes in `limits/src/lint/`,** which it hadn't: no parser there either.
- **`oxlint.config.ts` had three places of its own,** outside any section, and they're cleared.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo; the setting found by cl-rp1; counted again and drafted by cl-albo1.
- **2026-12-24 (UTC), the second version:** the dailies clear it, at devalbo's word, and not two more slices.
- **2026-12-24 (UTC), the third version:** a second rule refuses plain `Map` and `Set`, at devalbo's word.
- **2026-12-24 (UTC), the fourth version:** cl-rv1, cl-ops1 and cl-rp1 said yes to the third; what each asked for is in, and the sections left are counted.
- **2026-12-24 (UTC), approved by devalbo:** "yes", asked "Do you approve slice-040a's plan, with its counts of 32 and 12 sections?", at blob `fca5a9c8518f57b813c04752bd92bd7790c54941`.
- **2026-12-24 (UTC), built by cl-vk7:** the three steps.
- **2026-12-24 (UTC):** `pnpm check` passed, and it's handed off.
- **2026-12-24 (UTC):** cl-rv1's three findings mended, and signed for what was in it. Then slice-023e1 merged in, with slices 031h, 023a and 023e, and `packages/lint/src`'s line with it.
- **2026-12-24 (UTC):** slice-043 merged in at `0954b949`, its nine places put right, and `pnpm check` passed there.
- **Next:** cl-rv1 reads what's new since `97aa2db1`; then it lands after slice-043, by cl-ops1.
