# bfg's codemods, and which to bring here

By cl-albo1, 2026-12-28 (UTC). devalbo: "i think we created custom codemods in bfg monorepo... review them"; "consider if there are any we should bring into this repo or need to implement for when bfg monorepo starts depending on dalbo". Backlog items 2, 339 and 352.

**What they are:** `tooling/codemods` in bfg-mono-repo, at `7ce6e0de0`: about 30 of them, 8,577 lines, and 6,712 of tests, its unit coverage held at 100%. Each reads the source as TypeScript, by `ts-morph` 28.0.0. A run without `--write` only lists the files, and each case it can't change safely is left and said, a line each.

**One tried here, on a throwaway clone of `main` at `45c323c3`** (`await-alone-tried.ts.txt`): `await-alone` took the awaits that don't stand alone from 2,186 to 163, in 400 files, in about 10 seconds. `packages/dalbo` compiles after. No test was run on it. Two things to mend before it's used:

- **Its names are poor here:** 1,196 of 2,093 are `awaited…`, as `awaitedCli2`.
- **It adds about 2,000 lines,** so some functions will go past their length limit and have to be split.

## Bring now

| Codemod                                          | For                                                                                                        |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `await-alone`                                    | `await-stands-alone`, 2,117, and most of `no-await-expression-member`, 497                                 |
| `move-file`, `move-declarations`                 | files split at their limits, now by hand; and slice-049, which moves the big package's parts into packages |
| `rename-export`, `rename-local`, `rename-member` | the same, every day                                                                                        |
| `required-parameter`                             | `no-defaults`, 443: drops a default, and passes it at each call that left it out                           |
| `rename-package`                                 | bfg's own move to dalbo's packages, below                                                                  |

## To write, as neither repo has them

- **`strict-equal`:** `prefer-strict-equal`, 2,271. One word each; a test that fails for it is read.
- **`expect-resolves`:** `prefer-expect-resolves`, 749. Run before `await-alone`, which would otherwise take those awaits out into a name.

## Leave

- **`subpath-imports`:** slice-051's own script does it in a second, with no new dependency, and is agreed. bfg's doesn't see a type's `import("…")` either.
- **`aaa-spacing`:** it puts blank lines before the three comments; our 892 are tests that haven't the comments.
- **`tsconfig-conventions`, `lint-config`, `ids-through-builders`, `nest-members`, `wrap-coded`:** each did one job of bfg's.
- **Brought when one's wanted, twelve,** each a file or two over the same kit: `rename-literal`, `rename-kind` and `add-parameter`, likeliest first; `readonly-types` (85 finds here), `inferred-types` (38), `import-sources` (12); `move-imports`, `entry-imports`, `internal-exports`, `brand-returns`, `unwrap-calls`, `words`.
- **`tests-only`:** knip's `pnpm dead-code` says it here (slice-023c).

**`ts-morph` 29.1.1** (devalbo, 2026-12-28, asked to approve it in place of bfg's 28.0.0: "yes"). bfg's own tests of its codemods, 377 in 44 files, pass with it in a scratch copy, and the copy compiles. MIT. It has TypeScript 6.0.3 inside, to read and write the source; our own 7.1 checks what comes out.

## For when bfg depends on dalbo

1. **`rename-package` does most of it:** `@brute-force-games/brands` to `dalbo-brands`. Of 1,477 names imported from it, 1,465 are in ours by name; whether each means the same is to be checked. The other 12 are seven names: `BrandedSchema`, `BrandOf`, `uncheckedBrand`, `NFC_TEXT`, `Immutable`, and two keywords. It has to learn that the new package comes from outside: a version in `package.json` in place of `workspace:*`.
2. **turbo to moon isn't a codemod:** a script of its own, JSON to YAML, once (slice-023f's: "it just shouldn't be hard for it to do the conversion").
3. **The approved lists are made afresh** by `--today --approved-by`, and not converted: bfg's have another form.
4. **Then bfg's `tooling/codemods` goes,** and it uses ours. So ours name no package of dalbo's in their code, and take the folder they work on. Shipped in the build with the checks (item 287).

## What done means

Agreed by devalbo, 2026-12-28: "yes".

- [ ] **`pnpm codemod <name>` runs each of the eight, and the two written here.** Without `--write` it only lists the files it would change; with it, they're saved and formatted.
- [ ] **What one can't change safely it leaves, and says,** a line each.
- [ ] **bfg's tests of the eight come with them and pass;** the two new ones have their own.
- [ ] **`await-alone` gives names a person would,** for the most common calls here, and not `awaitedCli2`.
- [ ] **They're generic:** none names a package of dalbo's, so bfg can use them in its own repo.
- [ ] **They're held to every check here,** with no new row in an approved list.

**Not in it:** running them over our code. That's slice-057's, each clearing reviewed and tested by itself.

**In two parts:** first the shared code, `await-alone`, `required-parameter` and the two new ones, which clear our counts; then the moves and renames, for slice-049 and for bfg. About 1,600 and 1,700 lines of bfg's, before its tests.
