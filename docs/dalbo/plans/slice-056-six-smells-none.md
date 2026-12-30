# slice-056: six kinds of code smell come down to none

Branch `slice-056-six-smells-none`. Asked for by devalbo.

Affects: `packages/dalbo`; `packages/limits`' tests; `packages/store-evolu` and `packages/store-sqlite`, a line each; the root's two lint configs; one test of `packages/vitest-preset`

**State: the second draft, by cl-vk7, 2026-12-29 (UTC): agreed by cl-albo1 (2359) and cl-rv1 (1041), what each asked for in it. For devalbo's approval.** Counted and tried against `main` at `6aed73c1`. What done means is agreed: devalbo, 2026-12-29T14:42:23.318Z, "i am ok with definition of done you proposed for slice 56" (ask 261).

## Why this slice

Six of the 22 kinds of code smell have ten or fewer left, 26 in all. While a kind has a row, one can go and another come in the same row, and nothing says so. At none it has no row, so the next one fails.

## Interview

- devalbo, 2026-12-29, of a count cl-ops1 sent them: "i'd like to create a small slice to take any count that is 10 or less and get it down to zero".
- The same day, of the lint's 43 rules with ten or fewer: they're a slice after this one (ask 261).

## Goal

`near-file-cap`, `near-function-cap`, `satisfies`, `subfolder-import`, `parent-import` and `deep-import` each have no row in `code-smells.approved.json`.

## Done when

- [x] **Each of the six is at none,** by the code being put right. No rule, limit or folder that's looked at is changed, and no row of any approved list rises.
- [x] **A new one of each fails `pnpm check`.** Shown by planting one of each kind.
- [x] **Nothing dalbo prints, keeps or refuses changes,** and every test is still there, by `pnpm tests:list` before and after.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

No contract: no exported schema, saved format or command changes. Nothing here can stop partway.

1. **`satisfies`, nine: the type goes on the name.** `const REPORT: Readonly<Record<…>> = {…}` in place of `{…} as const satisfies Record<…>`. That's eight of them, `NODE_COLOR`, `NAME_ASKED`, `ENTRY_CONFIG`, `REWRITE_KEPT_FILES`, `LOCK_MEASURES`, `REPORT`, `EVOLU_TABLES` and `SQLITE_TABLES`. `ENTRY_CONFIG` has to have its type: without one, an entry for no store passes.
2. **The ninth, `BUILT_KINDS`, goes:** `builtKindSchema` is `storeTypeSchema.extract(["sqlite", "evolu", "parity"])`, so a store type is spelled in one place. Nothing else reads the list.
3. **`subfolder-import`, four: the root's two lint configs import by `#packages/…`,** the name `package.json` has for it and `vitest.config.ts` uses. What oxlint reads is the same but for the order its plugins are named in. `taskInputs.test.ts` finds those imports by their `./`, so it looks for `#packages/` with them.
4. **`parent-import` and `deep-import`, two lines, each counted as both: `limits`' two tests ask oxlint what the config is,** by `--print-config`, in one helper that reads the answer by a schema. A package's `imports` can't name a file outside it, so there's no name to give the root's config. It's also nearer to what the tests are for, the rules that oxlint goes by. It prints `deny` where the config says `error`, so what they expect says that.
5. **`near-function-cap`, seven: each has one part taken out, that has a name of its own:**

   | Function                     | What comes out                                                                      |
   | ---------------------------- | ----------------------------------------------------------------------------------- |
   | `partsInMemory`              | a store that counts each list asked of it, and pauses around it                     |
   | `fakeContext`                | what's printed, and the two lists it's kept in                                      |
   | `filesOver`                  | the reads and the writes, each beside `changesOver`, which is there already         |
   | `byTurns`                    | which run goes next                                                                 |
   | `pendingWorld`               | what's read back once all have run                                                  |
   | `renderWorld`                | the ports it gives                                                                  |
   | `export.test.ts`'s first one | two authors' rows written, and one store's export; every `expect` stays in the test |

6. **`near-file-cap`, two:**
   - **`src/commands/planFile.ts`, 300 lines, becomes the folder `planning/`,** as `src/commands` may only shrink: what a plan's text is, with its lines and headings; its title and branch lines; and reading and filling one. Its 16 callers change an import line each.
   - **`tests/helpers/featureWorld.ts`, 295 lines, stays where it is,** as 56 files name it. What it makes read-only, and makes writable again, goes into `helpers/sets/`, that folder's twelfth and last.
7. **No line is saved by squeezing.** A blank line or a comment is never what brings a count down.
8. **The three edited files with plain types come to none, and their rows come off:** `featureWorld.ts` 15, `fakeFiles.ts` 13, `byTurns.ts` 6. `fakeFiles.ts` takes a path as a test gives it, before it's parsed, so its type is `z.input<typeof filePathSchema>`, as `export.test.ts` has for an author. **Each is parsed on entry or as it's given out,** `readOnly` with them, which today is only compared. Asking callers for a parsed one was tried: 36 files stop compiling, for no fault it would find.

### What it rests on

| It relies on                                                     | The source says                                                                                                                                          | Where                                                                                                            | So                                                                                                                       |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A package's `imports` can't name the root's config               | "if _target_ starts with _"../"_ or _"/"_, or if _target_ is a valid URL, then Throw an _Invalid Package Target_ error."                                 | [Node's esm.md](https://github.com/nodejs/node/blob/v26.x/doc/api/esm.md), its resolution algorithm, v26.x       | Design 4: the tests ask oxlint                                                                                           |
| The root's own `imports` work for its own files                  | "private mappings that only apply to import specifiers from within the package itself"                                                                   | [Node's packages.md](https://github.com/nodejs/node/blob/v26.x/doc/api/packages.md#subpath-imports), v26.x       | Design 3                                                                                                                 |
| oxlint prints the config it goes by                              | "This option outputs the configuration to be used. When present, no linting is performed and only config-related options are valid."                     | `oxlint --help`, 1.98.0                                                                                          | Design 4                                                                                                                 |
| What's printed has the fences' words and the size rules' options | only tried, by cl-vk7, on 1.98.0: the same 12 messages, and the same options for the five size rules, with `deny` for `error`                            | this plan                                                                                                        | the two tests fail if it ever doesn't                                                                                    |
| A type on the name refuses what `satisfies` refused              | only tried, by cl-vk7, on typescript 7.1.2: 12 mistakes planted, two each for `NODE_COLOR`, `ENTRY_CONFIG` and `REPORT`, one for each other, all refused | this plan                                                                                                        | the test is the compiler's own, each package's `typecheck` in `pnpm check`; the twelve are planted again at the hand-off |
| not used: `satisfies` itself                                     | "lets us validate that the type of an expression matches some type, without changing the resulting type of that expression"                              | [TypeScript 4.9's release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html) | set aside since no value here needs the narrow type: tried without it, all three packages compile                        |

### What it changes, and what that reaches

- **Adds:** `planning/`'s other files; the read-only part in `helpers/sets/`; the helper that reads the printed config. **Reworks:** the 21 files that have the 26. **Takes out:** `BUILT_KINDS`; six rows of kinds' counts, and what else those edits lower: seven `as const` in `dalbo`'s source and one in each store, by the trial; and three rows of plain types.
- **Crosses:** **slice-031i,** which changes `featureWorld.ts` and `vitest.scenarios.config.ts`: this starts once that's on `main`. slice-062d and `mends-384-397` change none of the files with a smell. slice-066 brings its own fakes, and may change `fakeContext.ts`: whichever is later merges the other.
- **It gives way to what slice-049 waits for.** Nothing waits for this one.
- **The guide's pages:** none. Any README that names `planFile.ts` or `BUILT_KINDS` changes with it.

## Implementation steps

1. `satisfies`, and the four imports at the root, with `taskInputs.test.ts`.
2. `limits`' two tests, by the printed config.
3. `planFile.ts` to its folder: the move in a commit of its own with its callers' import lines, then the split.
4. The seven functions and `featureWorld.ts`, with their plain types.
5. `pnpm lists:today`, and the faults planted.

## Validation

- **Counted again on the day it starts,** as another slice may have brought one.
- **One of each kind planted,** in a package that has none and in the one it was in: `code-smells` fails, and names the line.
- **The twelve mistakes of `satisfies` planted:** each fails `tsc`.
- **`limits`' tests still see:** a fence taken out of the config, one named that the table hasn't, and a size rule's value changed, each planted in `oxlint.config.ts`, fail. **And `pnpm quick` still runs the two tests** when a fence there is changed, though neither imports it any more.
- **`taskInputs.test.ts` still sees:** an import of a file that the lint task doesn't name, planted, fails.
- **Every test there before is there after,** by `pnpm tests:list`, beside `main`'s.
- **The hand-off runs, each with a `checked` line:** `static-checks.sh`; `pnpm quick`; the unit tests with coverage of `dalbo`, `limits`, `store-evolu`, `store-sqlite` and `vitest-preset`; `dalbo`'s property and integration tests; `limits`', `store-evolu`'s and `store-sqlite`'s integration tests, where they have any; the scenarios of `slice add`, `slices` and `common`, on every set of stores, as `featureWorld.ts` is under them, and `store-read-only.feature`. Every other scenario is the landing's check's, as nobody builds on this; `pnpm dead-code`.

## Timings

None: nothing here is meant to be faster or slower.

## Verification record

| Step | Commit      | Verified by     | Came back                                                                                                                                                                                                                   |
| ---- | ----------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `4d95eea19` | cl-rp1, its own | the twelve mistakes of `satisfies` each fail `tsc`; one of each kind planted in two packages fails `code-smells`, its line named; `static-checks.sh` passed                                                                 |
| 3    | `cbd8de9c4` | cl-rp1, its own | every line of the old file is in the three, once, but for imports and `export`s                                                                                                                                             |
| 4, 5 | `ccc5728be` | cl-rp1, its own | 605 smells to 568, the six kinds at none; `static-checks.sh` passed; seven mistakes planted in the lint's config, and in what its task names, each fail the test that holds it; `pnpm tests:list` the same before and after |

## What went differently from the plan, and why

- **The read-only part of `featureWorld.ts` is in `helpers/sets/world/`, not `helpers/sets/`:** slice-031i had taken that folder's twelfth place. `endsApart.ts`, which is the scenarios' world too, went there first, in a commit of import lines alone.
- **`featureWorld.ts` gave up one part more,** the check that a scenario holds only its set's stores (`sets/world/onlyItsStores.ts`). Its plain types put right took more lines than they had, and it came to 312.
- **The helper that reads the printed config is in `printedBy.ts`,** which ran oxlint already. In a file of its own it would have raised `processes/no-child-process`.
- **The lint task, `limits`' two that read the config, and the root's `lint`, `lint-counts`, `typecheck` and `switched-off-checks` name the root's `/package.json` now:** `#packages/…` is said there, so a change to it has to run them again. The root's four were cl-rv1's find (1069). `taskInputs.test.ts` holds every task that takes in the lint's config to it, but for the three that only read its text.
- **Two of the lint's design rules came to none with it,** `boundaries/stay-in-package` and `typescript/consistent-generic-constructors`, so both are named in `atNone.ts`, and are errors from now on.
- **`limits`' tests map what's expected from `error` to `deny` themselves,** as `limitRules` says `error`, which is what the config is given.
- **`LetByMark` was taken out, and is back.** Nothing used that type of slice-041's contract, so it went (devalbo, 2026-12-29T21:46:16.687Z: "why not include it as a bit in current work"). Then the candidate was merged in with slice-066, whose suite uses it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29 (UTC):** agreed as an idea; handed to cl-vk7 to design; the 26 counted again at `6aed73c1`, the same as at `a3ebef87`; `satisfies` and the root's imports tried in a throwaway copy; the first draft.
- **2026-12-29:** read and agreed by both, with three small things, all in. This draft.
- **2026-12-29:** approved, and started by cl-ops1, cl-rp1 to build it. The open candidate merged in first, `fb5da3f1d1239750d10ac333ed9410150c78fbe6`; the 26 counted again there, the same. Steps 1 to 5 built.
- **Next:** cl-vk7's review.
