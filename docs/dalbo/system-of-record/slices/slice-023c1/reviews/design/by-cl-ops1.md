# slice-023c1's plan, read against `main`

By cl-ops1, 2026-12-27 (UTC), at devalbo's word: "23c1 - get to cleanin up its plan". The plan is cl-albo1's, `../../../slice-023/023c1-unused-cleared.plan-draft.md` at `b898214c967c566fe0e6d791f04354cc1e044168`, approved 2026-12-24 against `74aafa2e`. `main` is `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. The counts are `pnpm dead-code`'s, sorted by scripts; the 164 weren't each opened.

**What came of it: the goal stands, and five of its parts are to be put right before it starts.** 177 finds: 13 are in use, and 164 are to be cleared.

## To be put right

1. **13 finds, all in `packages/lint`, are in use, and taking them out would break the lint.** They're reached by a path knip can't follow:
   - Ten by the plugins oxlint loads by path (`ownPlugins.ts`): the six files beside `closedSetsPlugin.ts`, three names in `plugins/syntax.ts`, and `immutablePlugin.ts`' own. **Tried:** those plugins named as entries in `knip.jsonc`, 177 finds come to 167, those ten gone and none new.
   - `boundariesPlugin.ts`' own, loaded the same way, which stayed when that was tried.
   - `AT_NONE_OVERRIDES` and `AT_NONE_PLUGINS`, imported by `oxlint.config.ts` at the root.

   **So the box "no exception added to `knip.jsonc`" can't be kept as it's written.** That file's own rule allows this kind: "An exception is for what knip can't see". devalbo's to say, as the box is part of what they approved.

2. **Design 1's list is another now.** 177 in 62 files and ten packages, where it has 80 in 26 and five:

   | Package                              | Finds                 |
   | ------------------------------------ | --------------------- |
   | `dalbo`                              | 49                    |
   | `facts`                              | 32                    |
   | `vitest-preset`                      | 29                    |
   | `lint`                               | 27, 13 of them in use |
   | `brands`                             | 13                    |
   | `limits`                             | 12                    |
   | `shared-dalbo-folder`, `store-evolu` | 5 each                |
   | `store-json`                         | 4                     |
   | `store-tests`                        | 1                     |

   Four packages aren't in its "Changes": `lint`, `brands`, `limits` and `shared-dalbo-folder`.

3. **Design 6: four of its five libraries are gone already,** the three `stylelint` ones and `postcss-html`, with `.stylelintrc.json`. `dalbo-brands` in `packages/store-tests` is left, and its place in `rules.ts`.
4. **Design 7: 10 of the files are on the plain types' list, with 44,** not 15 with 62.
5. **Two lists are new since it was approved,** `code-smells` and `lint-counts`: no row of either goes up, and `--today` lowers them in the same commit.

## What the 164 look like

By a search of each name over the packages' code; the 13 above are among the last two rows' numbers where they're names.

| How it stands                                                     | Finds | What's likely to be done                                                    |
| ----------------------------------------------------------------- | ----- | --------------------------------------------------------------------------- |
| only passed on, by an `index.ts` or the like, and named elsewhere | 75    | the one line goes                                                           |
| written there and named nowhere else                              | 55    | where its own file uses it, the `export` goes; where nothing does, the type |
| written there, and named in tests alone                           | 19    | one at a time, Design 3                                                     |
| written there, and named in other code                            | 21    | looked at one by one: another thing of the same name, or knip's reading     |
| a library                                                         | 1     | goes                                                                        |
| a file                                                            | 6     | in use, all six (1)                                                         |

- **37 finds are in contracts,** in 19 files, where Design 4 has 16. `storeHolding.contract.ts` has 8 by itself.
- **`facts/v1/`:** the same 3, Design 5.

## When it goes

- **After slice-033c, or its seven files last:** `pagesMade.ts`, `lockTimings.contract.ts` and `lockWords.contract.ts` in `dalbo`; `evoluReader.ts` and `evoluStore.ts` in `store-evolu`; `pagesShared.ts` and `pagesWritten.ts` in `store-json`. They hold 10 of the finds.
- **slice-045d** names `@evolu/common`, `@evolu/nodejs` and `drizzle-orm` in dalbo's `package.json`, which knip will list as unused. Its plan says they're put in `knip.jsonc` with why.
- **Before slice-051 by me,** whose rewrite hides nine finds till one setting is in (cl-rp1/725#1).

## Its size

About 164 small changes in 52 files. **I'd have it be one slice, a commit a package,** since each package can be read by itself, and the reviewer isn't left with it whole. If it's to be cut, `facts`, `brands` and `limits` first: 57 finds, and slice-033c touches none of them that `dead-code` names.

## Why knip didn't see the 13, and what mends it

Added the same day, at devalbo's word: "yes, and we should figure out _why_ the tool can't see the code... the tool should be able to see all the code". Item 1 above is put right by this: **12 of the 13 need no exception.**

**The cause is how we ask, not what knip can read.** knip has a reader for oxlint: it opens `oxlint.config.ts` and follows its `jsPlugins`. `packages/vitest-preset/bin/deadCode.ts` runs it twice, and the second, to leave the tests out, is `knip --production`. That leaves out more than tests: every tool's config too, and so whatever only the lint uses. Those 12 are found by that run alone.

**Tried, in the candidate's folder, nothing left changed there:** the second run with a config of its own in place of `--production`, the same as `knip.jsonc` but with no `tests/` and no `shared-test/`, `vitest` off, and each `vitest*.config.ts` an entry.

- **177 finds come to 167: the 12 gone, and nothing else that was found is lost.**
- **Two are new, and right as they are:** `drizzle-orm` in `dalbo` and `@evolu/common` in `facts`, both in `devDependencies`, since only tests use them. So this run doesn't report `devDependencies`; the first still does. slice-045d moves the first anyway.

**The thirteenth is `packages/lint/bin/boundariesPlugin.ts`' default,** which oxlint takes and no file imports. The first run lists what an entry exports, so it finds it. `smellsPlugin.ts` beside it is the same and has its line in `knip.jsonc`; this wants one like it. **That's the one exception left, of the kind devalbo said yes to.**

**What knip looks at:** of 1,881 code files in git, 384 aren't in its folders: 209 in the archive, 168 in `docs/`, 6 made-up ones in `packages/lint/fixtures/`, and `packages/store-sqlite/drizzle.config.ts`. So of the program itself, that one alone; I haven't looked at whether knip reads it by itself.

**So for the plan:** a first step, the second run by a config made from `knip.jsonc`, so the two can't come apart; a test of `deadCode` where what a lint plugin imports is not found, and what only a test uses is; and then the clearing, 164 finds as before.
