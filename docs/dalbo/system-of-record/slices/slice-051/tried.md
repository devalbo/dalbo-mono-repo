# slice-051: the rewrite, tried

By cl-albo1, 2026-12-27 (UTC), in a scratch clone of `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`, by [the script beside this](rewrite-tried.mjs), which reads each file with `oxc-parser` 0.164.0, there already in `packages/lint`. Nothing of it is on a branch.

## What it did

- **2,281 imports in 689 files, in 1.1 s.** Then `oxfmt`, which put 40 of the files' lines together again.
- **None is left in a package but two,** in `packages/limits`, to the root's `oxlint.config.ts`; and the four in the root's own two lint configs. The archive isn't read, and the examples in the docs, 149 imports, are of no package.
- **Each package's `package.json` names two folders more** where it has them, `#shared-test/*.ts` and `#bin/*.ts`. That's what the 98 imports needed that had no name.

## What was looked at after it

| Looked at                                                   | What came of it                 |
| ----------------------------------------------------------- | ------------------------------- |
| Types, every package and the root                           | pass                            |
| The lint, by the root's config                              | nothing found                   |
| `parent-import`, `deep-import`, `subfolder-import`          | none, from 2,137, 1,566 and 150 |
| `naked-types`, `brand-names`, `config-by-convention`        | pass, unchanged                 |
| dalbo from its source, and built                            | starts, and builds              |
| Unit tests of `limits`, `facts`, `vitest-preset`, `lint`    | 436, 178, 846 and 1,093 pass    |
| Unit tests of `dalbo`                                       | 2,330 pass, 238 files           |
| Integration, property, scenarios, the four stores' packages | not run                         |

## Two rules go blind, and one of them is new to us

- **`folder-reach`,** as the idea has it: it looks only at a path that begins with a dot. It says none after the rewrite. **Made to see `#` paths too, it finds 2,217,** and before the rewrite about as many, 2,201, where its rows say 1,359. So today's number is already too low, by whoever wrote `#src/…`.
- **`boundaries/entry-exported-in-tests`,** a rule of `lint-counts`, which wasn't known: a test that imports from `src/` what the package's entry exports already. 415 finds, all gone after the rewrite, none put right. `resolvedSrcImport` in `packages/lint/src/plugins/entries/entryExports.ts` reads a path that begins with a dot alone.

**So both have to read `#` paths in the same landing,** or 1,774 finds are lost from sight. The rows go up, which takes devalbo's words. **With `#` paths seen, the second finds 526 before the rewrite.** After it, seen in the test's import alone, 271: the walk along what an entry exports reads dots only, too.

## A branch that takes it in

slice-033c's, at `0aa9057a`, merged in the clone: 35 files in conflict, and the same 35 with the script run on the branch first. [The second script](settle-tried.mjs), which writes the imports by name in git's three versions of each and merges those, settled 34 in 7 s. The other had been moved by the branch; read by the path it had in each version, all 35 were settled. After the first way, with that one settled by hand, types passed in `dalbo`, `facts`, `store-tests`, `store-evolu` and `store-json`, and the unit tests of `facts`, `store-evolu`, `store-json` and `store-sqlite`: 196, 92, 269 and 177.

`packageBoundaryPlugin.ts` looks at dots alone as well, and is right to: a `#` path can't leave its package.

## `pnpm dead-code`

178 before the rewrite, 169 after. Nine are lost, none is new, and nothing was put right: `refusalFor` in dalbo's `judged.ts`; `blobSchema`, `branchNameSchema`, `commitSchema`, `sliceNameSchema` and `Commit` in `packages/facts/src/sliceSchema.ts`; `nextOfTurn`, `staleSettled` and `staleIn` in `store-json`'s pages. Why isn't known. `pnpm quick` wasn't tried.
