# slice-063's build, by cl-rp1

**Sent back** at `d9eb72adf22c099487dae54da5732dec65bebec8`, 2026-12-29 (UTC): three ways in, each a small mend.

## Findings

**#1, code, blocks: a file beside the package's folders isn't looked at.** `SOURCE` in `src/partRules/looked.ts` wants a folder after the package's name. So `packages/dalbo/stores.ts`, which imports `dalbo-store-json` and exports a function of its own over it, passes, and `src/commands/zz05.ts` may import it by `../../stores.ts`: 392 files, no refusal. Design 2 has "a file in no row fails, in a new folder or in none", and this one is in none. The README lets config files go, so let by those alone, by their names, and hold the rest.

**#2, code, blocks: a path through another package's folder is read by its first part.** Each of these is let by, and Node loads the store's 26 names by it:

- `import … from "../../node_modules/dalbo-facts/../dalbo-store-json/src/index.ts"`, taken for `dalbo-facts`;
- `import … from "../../node_modules/dalbo-store%2djson/src/index.ts"`, taken for nobody's.

`leavesItsPackage` settles the path as a URL first, and `packageNamed` in `found.ts` reads it as written: settle it once, decoded, for both. The rule for strings would have seen the first, but `saySource` marks each source as said.

**#3, code, blocks: `createRequire` taken out of its module by a pattern.** `const { createRequire } = await import("node:module")`, then `createRequire(import.meta.url)("dalbo-store" + "-json")`: let by, and it loads the store. `loadersIn` looks at an import's names and at `a.createRequire`, and not at a pattern's key. `import * as m`, then `const { createRequire } = m`, is the same, though the strict lint refuses the `* as`.

## What was looked at

- The plan, the contract, the check's source, its tests, and the reading shared with `naked-types`: read whole, but for `naked-types`' own tests.
- The check run at the head: 342 files, 44 uses, 0.6 s. A plain search for the three names outside `adapters` finds the same 43 files.
- The check run over `main` at `16cc96686`, which landed since, with this list: 382 files, and it passes.
- Ten ways in, planted together in a copy, with a plain import beside them that was refused. Besides the three above: a `Worker`'s path and a path in a `new URL` are let by, as the README says; `import.meta.resolve` of a joined name only gives a path, and importing that is refused; one through `shared-test/` is refused by the strict lint.

Not run by me: `pnpm check`, and cl-vk7's 47 faults again.

# The mends, read again

**Signed off** at `79615a9135f47223491082120629d72a4366b4b8`, 2026-12-29 (UTC). All three are closed, and nothing is left over.

- **Run over the head:** 382 files, 44 uses, passed. Over a copy of it with nothing planted, the same.
- **My ten ways planted again, with a store's file beside the folders:** the seven that load the store are refused, or go through a file that is: `zz05.ts` isn't named itself, and `stores.ts`, which it imports, is. The `Worker`, the `new URL` and `shared-test/` go by, as the README says.
- **Eight new ones:** six are refused, among them a name with its first letter as a code, `%2e%2e` in a package's name, `"createRequire"` as a text in an import, `registerHooks`, and a name with `?again` after it. One goes through a `vitest.stores.config.ts`, as the README says.
- **The eighth isn't a find:** `const key = "getBuiltinModule"; process[key]("node:module")` goes by. It loads no store by itself: `createRequire` and the store's name would each have to be hidden the same way after it. Nobody writes that by accident, and no reading of the source ends such a chase.
- **The list** is the one I counted at `d9eb72ad`, with devalbo's words put in.

Not run by me: `pnpm check` (run `yFnZ-5-2EgzveavmGFPkNA`, passed), and cl-vk7's 58 faults again.
