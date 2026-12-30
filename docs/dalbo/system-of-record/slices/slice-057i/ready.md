# slice-057i: got ready

By cl-rp1, 2026-12-30, for cl-ops1/1541. No code is changed on the branch but by the merge of the candidate, `4c8cbe9b749ac4fdf7a8df91ce5ac6e28fe41dac`. **Everything here is counted again once slices 062h and 057f are in the candidate.**

The codemods were run on the branch without `--write`, and then written one after another in a throwaway clone, since what one clears changes what the next finds. The numbers are the clone's. The reports are in [ready/](ready/): `written-` for what each did, `left-` for what's left when all have run. `er` is `expect-resolves`, `aat` and `aas` `await-alone` over the tests and the source, `se` `strict-equal`, `rp` `required-parameter`.

## A fault in `required-parameter`, to be mended first

**It wrote a file that doesn't parse, and seven calls that don't typecheck.** `tsc` catches all of them. Two causes, in `packages/codemods/src/sweeps/requiredParameter/defaults.ts`:

- **A call that gives `undefined` isn't seen.** It asks whether the parameter's type takes `undefined`, and with a default a call may give it whatever the type says. In `vitest-preset/src/preset.ts`, `setupFilesWith(test.setupFiles)`; and in `fakeContext.ts`, `limits`' `commitMessages/command.test.ts`, `lint`'s `taskRunners.test.ts`, `shared-dalbo-folder`'s `orders.test.ts` twice, and `vitest-preset`'s `quick/said.test.ts`.
- **A default after an optional parameter is dropped,** and a required one can't follow an optional one: `said.test.ts`, `(over?: Over, before = [])`.

What I'd have: both are left and listed, as the other reasons are, with a test first for each.

## What each does, and leaves

| The codemod                    | Changes                 | Left at the end | Of those                                                                                                                        |
| ------------------------------ | ----------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `expect-resolves`              | 106 places in 33 files  | 7               | order 7; it left 31, and `await-alone` cleared the rest                                                                         |
| `await-alone`, over the tests  | 214 places in 82 files  | 171             | no name 124, order 47                                                                                                           |
| `await-alone`, over the source | 96 places in 55 files   | 101             | no name 36, order 65                                                                                                            |
| `strict-equal`                 | 225 places in 66 files  | 5               | after `.not` 5                                                                                                                  |
| `required-parameter`           | 808 places in 186 files | 172             | the default isn't a literal 71, used as a value 62, `undefined` 10, taken apart 6, another reason 23; the mend above adds a few |

**By hand: 456 places in 223 files.** 16 of the files have a row in `naked-types.approved.json`, so each of those comes down to none:

- `src/commands/nodeVersion.ts`, `src/commands/store/rebuildZips.ts`, `src/facts/migrating/classify.ts`, `src/recording/usage/pendingFiles.ts`
- `tests/helpers/`: `across/txWorld.ts`, `exportZips.ts`, `featureTexts.ts`, `jsonStoreHeld.ts`, `locks/pending/pendingFiles.ts`, `locks/ran.ts`, `rebuilt.ts`, `sets/rowsCompared.ts`, `sets/shown.ts`, `sliceCommands.ts`, `sliceStarting.ts`
- `packages/store-json/shared-test/memoryFileOps.ts`

## Names for `codemods.json`

Each function with five places or more that had none. Read in place, by Design 6.

| Called        | Gives      |                                                                            |
| ------------- | ---------- | -------------------------------------------------------------------------- |
| `dalbo`       | `ran`      | 58 places had no name; 18 still have none, where `ran` is taken            |
| `readFile`    | `contents` | not `text`: where it's asked for no encoding it gives bytes. It was `file` |
| `slices`      | `listed`   |                                                                            |
| `filesUnder`  | `files`    |                                                                            |
| `dalboAt`     | `ran`      |                                                                            |
| `freshFolder` | `folder`   |                                                                            |
| `realpath`    | `real`     |                                                                            |

`run` and `ranIn` have a name already, taken where they're left: by hand. The reports have `text` for `readFile`; tried again with `contents`, the counts over the tests are the same. **No `pure` row is proposed:** I haven't looked for one, and each has to be read at the function.

## To split or type first

A dry run on the branch lists fewer: a name adds a line, and a longer call wraps.

- **Files near their length:** `src/commands/storeAccess.ts`, `tests/integration/bins/compileCache.test.ts`
- **Functions and `describe`s near theirs:**
  - `dalbo`: `src/cli/commands.ts:230`, `tests/integration/bins/init.test.ts:16`, `tests/integration/factsCopyFill.test.ts:65`
  - `limits`: `tests/unit/nakedTypes/judged.test.ts:112`
  - `lint`: `tests/unit/codeSmells/lintRatchet/today.test.ts:140`, `tests/unit/convention/conventionCommand.test.ts:23`
  - `vitest-preset`: `tests/unit/quick/said.test.ts:52`
- **A function over its statements:** in `src/commands/starting/foundBefore.ts`
- **Nine files where `required-parameter` writes a plain type:** `limit = 12` becomes `limit: number`, which `naked-types` refuses. Each gets a branded type first: `dalbo`'s `tests/unit/secrets/scan/row.test.ts`, `tests/integration/storeRefusalsHeld.test.ts`, `tests/helpers/older/olderStores.ts`, `tests/helpers/locks/ran.ts` and `tests/helpers/rebuilt.ts`; `limits`' `tests/unit/folderSizes/sizes.test.ts`; `vitest-preset`'s `tests/unit/quick/given.test.ts`; `lint`'s `tests/unit/repo/asGitHasIt.test.ts` and `tests/unit/convention/conventionWorkspaces.ts`

The line numbers are the clone's, after the codemods.

## What slices 062g and 062h change

At `92b4575da55540720af944a383f31de5b3360372` and `cfe733a094a23ba02cbc25103804e850445b0f7b`, 201 of `dalbo`'s files. **39 of the 318 files a codemod changes are among them, and 37 of the 223 left by hand.** Those are done last.

## Not done

No test was run on what the codemods wrote, so which fail for being strict isn't known.

## What the last merge will clash on

Tried 2026-12-30 by `git merge-tree`, slice-057i at `703408e3b` with each head that joins before it. **None with the candidate at `e36dec8a2`, `slice-062d.tries` or slice-064b.** One with slice-062g at `03329a0a8`: `src/commands/storeAccess.ts`, which is to be split. These with slice-062h at `6322f5b4d`, slice-062g in it; its build goes on, so they're tried again once it's signed off:

- **content, 13:** `Merge conflict in lint-counts.approved.json`, `src/cli/factsCli.ts`, `src/commands/store/importing/importZip.ts`, `src/commands/store/init/init.ts`, `src/commands/store/migrate.ts`, `src/commands/storeAccess.ts`, `src/facts/migrating/readOld.ts`, `src/facts/migrating/rewrite.ts`, `src/facts/migrating/steps.ts`, `tests/helpers/fakeFolder/migrateRuns.ts`, `tests/helpers/heldStores.ts`, `tests/integration/releaseHeld.test.ts`, `tests/integration/storeRefusalsHeld.test.ts`
- **modify/delete, 13:** `src/commands/copying/between.ts`, `src/commands/copying/held.ts`, `src/commands/store/migrating/reviewing.ts`, `src/commands/store/rebuilding.ts`, `src/facts/layout/rebuild.ts`, `tests/helpers/older/olderStores.ts`, `tests/helpers/rebuildRuns.ts`, `tests/helpers/rebuilt.ts`, `tests/integration/storeNothingLost.test.ts`, `tests/integration/storeRebuildHeld.test.ts`, `tests/integration/storeReviewHeld.test.ts`, `tests/property/classifierAccounts.test.ts`, `tests/property/rebuildKeepsFacts.test.ts`
