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

- [x] **None of these is left,** but one named in the plan with why it stays: 23 finds are left, each below under What went differently; no plain types are.

  | What                                                                                                    | Here now       |
  | ------------------------------------------------------------------------------------------------------- | -------------- |
  | code smells, but the imports: `unknown` 167, `loose-shape` 23, `mutable` 12, `as-const` 17, the rest 17 | 236            |
  | what the lint's design rules flag, but Design 4's                                                       | 335            |
  | plain types                                                                                             | 11, in 2 files |

- [x] **Every check says what it said.** `code-smells`, `lint-counts`, `naked-types` and the rest in these two find and count what they did. Shown: 21 outputs of theirs, over one copy of `main` at `3a37a16d`, by `main`'s code and by this branch's at its last change of code, `c5fb6657`: 20 are the same to the byte, but for timings. The other is the lint by `oxlint.config.ts`, with six finds more: that copy's, of four rules that are errors only since, two by slice-055i and two here. This branch has none of them.
- [x] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same. As many pass as before, and two more: 437 in `limits`, 1,156 and 98 in `lint`. `same-tests.mjs` finds 46 whose own words changed, and each is accounted for below; three of those now say more.
- [x] No count of any list has risen, and none is loosened. Every row of the three lists is at `main`'s or under it, by `--today`, which refuses a rise; `naked-types` has two rows fewer.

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

To its first commit, at 04:42 UTC, wasn't kept. From there to the last, 28 minutes: `lint`'s source by 04:58, both packages' tests by 05:08, and what the static checks refused by 05:10. The whole check then took 20 minutes or so beside others', and what it found was put right in a few.

## Verification record

| Step                               | Commit                 | Verified by         | Came back                                                                                                                    |
| ---------------------------------- | ---------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1, `limits`' source                | `3ae11679`, `1e78db4c` | cl-rp1, its builder | 436 unit tests passed; each check said what it had                                                                           |
| 1, `lint`'s source                 | `03c58b1e`             | cl-rp1              | 1,155 unit tests and 98 integration tests passed; each check said what it had                                                |
| `main` with slices 061 and 055i in | `2588ed3b`             | cl-rp1              | no clash                                                                                                                     |
| 2, `limits`' tests                 | `9cf704ee`             | cl-rp1              | 436 passed                                                                                                                   |
| 2, `lint`'s tests, and the lists   | `794dd12d`             | cl-rp1              | 1,155 and 98 passed; the static checks refused it, put right in the next two                                                 |
| both, put right                    | `b55509ec`, `f9a40f16` | cl-rp1              | every static check passed; each check said what it had, again, but for rules made errors since                               |
| both, whole                        | `f9a40f16`             | cl-rp1              | `pnpm check` failed: every test passed, and coverage was 99.7% in `limits` and 99.93% in `lint`, by branches of this slice's |
| those put right                    | `c5fb6657`             | cl-rp1              | `pnpm check` passed, whole; what hadn't changed since its first run came from the cache                                      |
| cl-rv1's findings 1, 3 and 4       | `86fc5bc8`             | cl-rp1              | `pnpm check` passed, whole, exit 0: 441 in `limits`, 1,160 and 98 in `lint`                                                  |

## What went differently from the plan, and why

- **What's left, with why:**

  | What               | How many | Where                                                                                               | Why                                                                                                                   |
  | ------------------ | -------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
  | `no-child-process` | 10       | tests and their helpers                                                                             | each starts the real program it tests; what would be used in its place is another package's (Design 2)                |
  | `no-throw`         | 7        | `limits/src/nakedTypes/list.ts` 4, `lint/src/lintCounts/lintCounts.ts` 2, `lint/bin/moonPorts.ts` 1 | the first two refuse by throwing, and their tests hold them to it. A result in its place is a new contract (Design 2) |
  | `readonly-fields`  | 2        | `limits/src/lint/limitRules.ts`                                                                     | oxlint's own type of a config takes only lists that can be changed                                                    |
  | `stay-in-package`  | 2        | `limits/tests/unit/fences.test.ts`, `lintConfig.test.ts`                                            | they test the repo's own `oxlint.config.ts`, which is at its root                                                     |
  | `unknown`          | 1        | `limits/src/switchedOff/switchedOff.contract.ts`                                                    | a rule's options are the rule's own, of any shape                                                                     |
  | `max-dependencies` | 1        | `lint/tests/integration/dailiesPlugins.test.ts`                                                     | it holds eleven plugins to a list, and takes in each                                                                  |

- **The source changed a few tests by more than a type's name.** `lintListRaised` and `resolvedSrcImport` take what they need as one thing, since each took four: three calls in `lintRatchet/today.test.ts` and one test's in `entries/entryPaths.test.ts` are written so. What each expects is as it was.
- **Three edges of the source are plainer than they were,** none reached by a file of this repo:
  - a `package.json` that's JSON and not an object is a refusal that names it, in `folder-sizes`, where it was a crash;
  - an oxlint config whose default isn't an object is said to be one that couldn't be loaded;
  - a `package.json` a lint rule reads goes through a schema.
- **One contract has a new name in it:** `formatterSchema`, in `switchedOff.contract.ts`, taken out of the line that had it. `found.ts` wrote the same two names again, where the check for that couldn't see it; once it could, it refused them.
- **Five branches the clean-up made were reached by no test,** and the whole check found them, four at its first run and one at its second. Three could never be reached, and are gone: in `flowPlugin.ts`, `namesExported.ts` and `inferredReadonly.ts`. Two could, and are tried now: `ReturnType<typeof z.String>` in `plugin.test.ts`, and a schema's type parameter from an outer function in `inferredReadonly.test.ts`. The runs of the tests before it were read for what passed, and coverage's own line was missed.
- **What's new, moved or split:**
  - in the source, `conventionRun/conventionJudged.ts`, `counts/approvedLists.ts` and `immutable/inferredReadonly.ts` are each split from a file past its length; the plugin that finds plain types is `nakedTypes/nakedTypesPlugin.ts`;
  - in the tests, what a test writes before a schema has read it is typed in `helpers/written.ts`, one in each package. A row of `PACKAGE_RULES` is made in `limits/tests/helpers/packageRule.ts`, where two files had made it. `lint/tests/unit/lintCounts/rulesThere.ts` is split from `dailyRules.test.ts`; `history.ts` moved to `helpers/repos/`.
- **The 46 tests whose own words changed,** by what was done:
  - **a choice inside the test is outside it now,** in a function named for what it gives, or in the row it's given;
  - **`filter` and take the first is `find`;** a list only asked whether it has something is a `Set`;
  - **three `toThrow()` now say what's refused,** in `switchedOff/config.test.ts` and `judged.test.ts`: any error at all passed before;
  - **checks were made one where they were past five a test,** in `checkers.test.ts` and `dailyRules.test.ts`, with each value there still;
  - **six tests of `lint-counts`' real program wait for their repo.** It was made in a `beforeAll` outside any `describe`; whichever test asks first makes it now, once. `checkers.test.ts`' is the same.
- **`tests:kept` will tell four tests as gone and added** (item 334), with their titles as they were: two got a `describe`, in `nakedTypes/unguarded.test.ts` and `countsKeep.test.ts`, and two are under a new one in `dailyRules.test.ts`.
- **cl-rv1's review (881, 884) found `unknown` by another name in two places,** what a schema's `parse` takes. A `package.json` is read by JSON's own schema, held to an object, and an oxlint config by `lintConfigSchema` where it's loaded, so neither type is there. The type of what a JSON file holds is `JsonHeld`, moved from `lint` to `limits`, and the root's `oxlint.config.ts` reads each `package.json` the same way. Four gaps are tried now: a `package.json` that's no object, a schema's own type naming a schema there is, a component known by its JSX alone, and a `z.union` of no list.
- **Two more of the lint's rules came to none in the whole repo,** and are errors now: `eslint/no-useless-computed-key` and `import/no-anonymous-default-export`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added, drafted, counted.
- **2026-12-28 (UTC):** approved by devalbo, "57b - approved", and handed to cl-ops1's build queue.
- **2026-12-28 (UTC):** built by cl-rp1, 23 finds left of 582, and handed to cl-ops1.
- **2026-12-28 (UTC):** reviewed by cl-rv1 at `5d4b2884`, sent back for two things, and mended.
- **Next:** what's put on top read by cl-rv1, then its landing.
