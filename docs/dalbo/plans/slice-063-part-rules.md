# slice-063: a check holds each part of dalbo to the packages it may use

Branch `slice-063-part-rules`. Decided by devalbo.

Affects: `packages/limits`, `packages/lint` (the checkers' list), `packages/vitest-preset` (the checks' list), `moon.yml`, `part-rules.approved.json`

**State: approved by devalbo, "yes"; the third version, agreed by all four readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `45c323c3`. slice-063, `fOW77tkM`. **Built beside slice-062, and not after it** (devalbo's build order, 2026-12-28, by cl-ops1/1236): it changes none of `dalbo`'s source, and slice-062 only takes rows out of its list. The list is made again just before the hand-off, and by `--today` where the two are joined. Its branch is cut when its build starts.

## Why this slice

`dalbo-facts` says what a store is, and nothing holds `dalbo` to it. 51 of its files import a store's own package, commands and pages among them, and any of them could open the store's file. The look at the version does, round the interface, and slice-062's fault came of it. `package-rules` can't help: it holds a package to its row, and `dalbo` is one package that has to list all three stores.

## Interview

- devalbo, 2026-12-28: "should we add a store contracts package so that business logic can't touch the stores directly?"; "how does bfg monorepo enforce package separations? anything we can leverage?"; then "let's do the version check fix for the immediate issue, then the enforced package separation as another check to enforce... we can do it as things stand now, then update it as we split into smaller packages"; and "yes" to what done means.
- **From bfg:** a table, and a check that reads nothing else. Its layers are for 81 packages, and hold between packages alone, so here a row is a folder.

## Goal

A new way round the stores' interface can't come in unseen, and those there are only go.

## Done when

- [x] **One table says which packages each part of `dalbo` may use,** a part being a folder till it's a package. _Shown by:_ `PART_TABLE` in `packages/limits/src/partRules/parts.contract.ts`, and `tests/unit/partRules/table.test.ts`.
- [x] **A new import against it fails `pnpm check`,** and says what to use instead. _Shown by:_ `part-rules` in `moon.yml` and `CHECK_LIST`; `found.test.ts`, each way in by the real lint; and `judged.test.ts`, its words.
- [x] **The files that go against it today are listed, and the list only gets shorter.** _Shown by:_ `part-rules.approved.json`, approved by devalbo, "yes" (cl-vk7's ask 19); `today.test.ts`; and `judged.test.ts`, a row that's no longer so.
- [x] **A part that becomes a package keeps its row,** and the check goes on. _Shown by:_ `table.test.ts`, a whole package's row beside rows for another's folders.

## Design and contracts

### The subslices

This is one. A builder, another for its tests, and a reviewer.

### The design

Contract: `parts.contract.ts`, beside this.

1. **A check of its own, `part-rules`,** in `packages/limits`, run by `check`, `check:all` and `quick`. As `naked-types` is built: a small lint finds, and a pure function judges.
2. **The table is `PART_TABLE`.** The stores' packages are for `adapters` alone, where the stores are put together. **A file is in the row with the longest folder that holds it,** and the packages looked at are those that have a row. So a file in no row fails, in a new folder or in none, and a new folder is a decision. A row with no file fails too.
3. **What counts as a use** (cl-rv1 planted nine, 823):
   - **Every import by name:** a type's, `import()`'s, `import("…").T`'s, and a package's deeper entry. A type is let by nowhere: a command that names `SqliteFile` knows which store it has.
   - **Of a store's package, any string that names it,** or a path into it by `node_modules`: so `createRequire`, `import.meta.resolve` and `declare module` too. By its whole name, since `dalbo-store-migrating` is a folder. `dalbo` has no such string today.
   - **An import that can't be told is refused:** a path that leaves the package, anywhere; and a name that's worked out, but in a file that `mayWorkOut` names, with why. slice-045d's `bin/here.ts` is the one there is, since it loads whichever build is in use (cl-rv1/828#1, cl-ops1/1040). **Having `createRequire` at all counts as one that's worked out,** wherever it's taken from: what it's then given is no import, and may name no package (cl-vk7/814). `dalbo` has none today. A row whose file has no such import fails.
   - **`export … from` a store's package is refused outside `adapters`,** listed file or not: whoever took from it would go unseen. There's none today.
   - **What's said:** the file and line, the row, where the table is; and for a store's, what to use instead.
4. **The list is by file and package,** 43 files and 44 pairs at `main`'s `aad5fc588` (cl-vk7/813; 46 and 58 before slice-062a). The check makes its own as it's built, and devalbo approves that one. A listed file that takes a second store's package fails, and so does a row that's no longer so, till it's taken out.
   - **`--today` takes out what's gone,** and never adds.
   - **A file that's split or moved takes its row with it, by hand,** the pairs in all no more than before. A file that isn't listed is told: "if you split or moved a listed file, move its row".
   - **Merging `main`:** its side of the list whole, then `--today`. A row moved on the branch is lost that way, so `--today` prints the rows it took out beside the files not listed, and the pairs in all before and after. Whoever merges puts the branch's back, and the review sees the count hasn't risen.
5. **It's `dalbo` alone, to start,** being the only one with rows. The other ten are held by `package-rules`, being small.
6. **When a part becomes a package,** its row's folder is changed to the package's, and nothing in the code. `package-rules` holds its `package.json` as well. **The rows of the parts that use it gain it:** by `#src/` that use wasn't looked at. The row goes only when the two would say the same.
7. **What it doesn't hold:** a file that imports from a store's package and exports it again by its own name, which `code-smells` counts as `stray-re-export`; nor one part's use of another, as a page's of a command, which is for slice-049.

### What it rests on

Oxlint and `@oxlint/plugins` are 1.98.0. Read 2026-12-28, after the approval: nothing here changes the design.

| It relies on                                                      | The source says                                                                                                                                 | Where                                                                                                                                               | So                                                                                               |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| a lint rule of our own can visit every import                     | "Oxlint provides a plugin API identical to ESLint's"; "Oxlint supports almost all of ESLint's API surface: AST traversal" is the first it names | [Oxlint](https://oxc.rs/docs/guide/usage/linter/writing-js-plugins.html), and [its plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) | as `naked-types` is built (1)                                                                    |
| that API stays as it is                                           | "JS plugins are currently in alpha, and remain under active development"                                                                        | the same page                                                                                                                                       | it may not: oxlint is pinned, and each way in Design 3 has a planted case, which an upgrade runs |
| `import("…").T`, `import()` and a string are each met by the rule | only tried: our own rules meet `TSImportType` and `ImportExpression` today                                                                      | `packages/lint/src/plugins/namedShapesPlugin.ts` and `processesPlugin.ts`                                                                           | a test for each way, planted, a type's among them (3; Validation's first)                        |

### What it changes, and what that reaches

- **Adds:** the check, its table, its list; its row in `CHECK_LIST`, in `CHECKERS` and in `moon.yml`; `dev-checks.json` written again.
- **Reworks:** nothing. **Takes out:** nothing.
- **Crosses:** the slices that change `dalbo`'s source: 033d1, 033d, 045d, 059, 060, 061 and 062. slice-062 takes rows out. The list is made from the day's `main`, and again just before the hand-off. slices 055e to 055i change tests alone, which it doesn't look at.
- **After it:** backlog item 349: the four that open the file moved into the stores' packages, the version's look among them, then the list emptied a folder at a time.
- **The guide's pages, and their words:** the style guide gains "a part of `dalbo` uses the packages its row in `PART_TABLE` has; a store is reached by `dalbo-store-interface`". AGENTS.md, by cl-ops1 at the landing: "**A part of dalbo uses only the packages its row allows** (slice-063): `part-rules` fails on an import of a store's package outside `adapters`, but for the files `part-rules.approved.json` lists, which only go."

## Implementation steps

1. Its tests, and the contract.
2. The check, its list made from the day's `main`; devalbo approves the list as it's made, by its counts.
3. The lists it joins, and the README's row.

## Validation

- **Each way in Design 3,** planted in a command, one a row, cl-rv1's nine among them and `import("../../../store-sqlite/src/index.ts")`, as a value and as a type: refused, by its own words. The same in `adapters`: let by, but what can't be told.
- **A package that's in no row and not `kept`,** as `dalbo-limits` in `pages`: refused, with where the table is.
- **`dalbo-store-migrating` as a string, and a store's package named in a comment:** let by.
- **The list:** a file not in it; one that takes another store's package; a row that's gone; `--today`, which takes out, never adds, and prints both sides and the two totals.
- **`mayWorkOut`:** a file on it, let by for that alone and refused for a store's package; one not on it; a row whose file has none.
- **The table:** a file in no row; `src/commandsOld/a.ts`, which isn't in `src/commands`'s row (cl-vk7/697); a row with no file; a row for a whole package beside rows for folders of another; a folder in a folder, by the longer.
- **The real repo passes,** and fails with one row taken out of the list.
- `pnpm check`.

## Timings

`naked-types` lints every package's files; this lints `dalbo`'s 342, JavaScript too, but not its `tests/`, its `shared-test/` or the config files beside its folders (cl-vk7/814). Said at the hand-off beside it, and no limit is set.

## Verification record

| Step                    | Commit      | Verified by | Came back                                                             |
| ----------------------- | ----------- | ----------- | --------------------------------------------------------------------- |
| 1                       | `c6b59337f` | cl-vk7      | room made in `packages/limits`: files moved, and nothing else changed |
| 2, 3                    | `ad41e62fa` | cl-vk7      | 542 unit tests, 100% covered; the checkers' own integration tests, 44 |
| the mends of cl-rp1/901 | `cbba8e2f2` | cl-vk7      | 566 unit tests, 100% covered; `pnpm check`, whole, passed             |

## What went differently from the plan, and why

- **`packages/limits/src` and its `tests/unit` were full, at 12,** so `gitList.ts` and `ports.ts` went into `src/reading/`, and three tests into `tests/unit/lint/`, first and by themselves.
- **What reads the lint's output is shared with `naked-types`** (`src/reading/ruleOutput.ts`), rather than written twice. Its tests pass as they were, but for where two of its types come from.
- **The lint is never run with no file named,** in either check: it would read every file under the folder, an install's too. The checkers' tests found it, by a run that didn't end.
- **`createRequire` is refused,** and `PartRulesReport` takes three things, not four (cl-vk7/814).
- **`mayWorkOut` starts with `bin/here.ts`,** since slice-045d landed first.
- **342 files are looked at, not 277:** `bin/` and slices landed since.
- **Two found by planting, and closed:** `/// <reference types="dalbo-store-json" />` went by every check, and a package twice in one row counted as two uses.
- **Three more, found by cl-rp1 (901), and closed:** a file beside the package's folders is in no row, but for vitest's configs, by name; a path is settled as Node settles it before the package in it is read; and `node:module` is refused but for the compile cache's two names, rather than each way `createRequire` can be taken from it.
- **A package's name is read in small letters,** since a Mac's disk finds `Dalbo-Store-JSON` too.
- **`counts:keep`'s test took the first four checkers by place,** and a new one moved them. It names them now.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for and added by devalbo.
- **2026-12-28, the second version:** the ways in that aren't imports (cl-rv1), a file's part by its path (cl-vk7), a moved row in a merge (cl-ops1), and the slices it crosses (cl-rp1, cl-ops1). The first is in `reviews/design/`.
- **2026-12-28, the third version:** `mayWorkOut`, and the list counted again on that day's `main`.
- **2026-12-28 (UTC):** all four agree; approved by devalbo: "yes... and this becomes another piece in the better code organization saga". Handed to cl-ops1's build queue.
- **2026-12-28:** built beside slice-062, by devalbo's order.
- **2026-12-28:** "What it rests on" added, as cl-ops1/1258 asked; the design is as it was approved.
- **2026-12-28, approved by devalbo, "yes" (ask 240):** the contract's table brought up to slice-062a: `dalbo-store-interface` in `COMMON`, for every part, and `instead` names it (cl-vk7/813). The one before is `reviews/design/parts-third-approved.contract.ts.txt`.
- **2026-12-28, as it's built, approved by devalbo, "yes" (ask 241):** cl-vk7/814's three: `LookedAt`, `here.ts`'s row, and `createRequire`. The contract before is `reviews/design/parts-fourth-approved.contract.ts.txt`.
- **2026-12-28:** built and handed to cl-rp1 at `d9eb72adf` (cl-vk7/815); sent back with three ways in (cl-rp1/901), mended with `main` merged in at `16cc96686`.
- **2026-12-29 (UTC), the list approved by devalbo:** "yes", and "we'll need to revoke this allow at some point": slices 062b and 062c empty it, and slice-062c takes it away (cl-albo1/2240).
- **Next:** cl-rp1's look at the mends.
