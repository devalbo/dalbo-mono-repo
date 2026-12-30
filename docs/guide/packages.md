# The packages, and what uses what

What each package of dalbo-mono-repo is for, and which may use which. devalbo, 2026-12-27: "do we have that mapped out/diagrammed somewhere?"

**The rule is in the code,** `PACKAGE_RULES` in `packages/limits/src/packageRules/rules.ts`, and `pnpm check` refuses a package that uses one it isn't given, and any ring. This page is drawn from it by hand, as it is with slices 062f and 066a landed: where they differ, the code is right.

An arrow is "uses". Everything uses `brands`, so those arrows are left out.

```mermaid
flowchart TD
  subgraph program["The program: records and coordinates work"]
    storetests["store-tests<br/>the stores' tests together"] --> dalbo["dalbo<br/>the command line"]
    dalbo --> combined["store-combined<br/>the stores together, as one"]
    dalbo --> sqlite["store-sqlite<br/>one SQLite file"]
    dalbo --> json["store-json<br/>text files in git, and pages"]
    dalbo --> evolu["store-evolu<br/>Evolu, synced by a relay"]
    combined --> interface["store-interface<br/>what's asked of a store"]
    sqlite --> interface
    json --> interface
    evolu --> interface
  end
  subgraph checks["The checks: keep the code in order"]
    preset["vitest-preset<br/>test settings; check, quick, daily"] --> shared["shared-dalbo-folder<br/>this computer's test workers"]
    lint["lint<br/>our own checks"] --> limits["limits<br/>size limits, and who may use whom"]
    codemods["codemods<br/>changes made by a command"] --> limits
  end
  subgraph vc["Version control"]
    git["version-control-git<br/>git's answers"] --> asked["version-control<br/>what's asked of a repo"]
  end
  dalbo --> git
  preset --> git
  limits --> git
  interface --> facts["facts<br/>what a fact is, and what a store is"]
  asked --> facts
  facts --> brands["brands<br/>typed strings and numbers"]
```

Left out of the picture: whatever uses a package may use what's under it too, as `dalbo` does `facts`, but for `store-combined`, which knows no store's package; `store-tests` uses each store's, and `dalbo` uses `shared-dalbo-folder`; and every package's tests use `vitest-preset`.

| Package               | What it's for                                                                                                                                                                                                                                | Runs without Node |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `brands`              | the typed strings and numbers used in place of plain ones                                                                                                                                                                                    | yes               |
| `facts`               | what a recorded fact is, and what every store has to do                                                                                                                                                                                      | yes               |
| `store-interface`     | what's asked of a store, and no store: each store's package gives it                                                                                                                                                                         | yes               |
| `store-sqlite`        | facts in one SQLite file, for normal use                                                                                                                                                                                                     | no                |
| `store-json`          | facts as lines of text in git, and the pages beside them                                                                                                                                                                                     | yes               |
| `store-evolu`         | facts in Evolu, a database an author, synced between computers                                                                                                                                                                               | no                |
| `store-combined`      | the stores together, as one store. It's given its stores, and knows none of their packages (slice-062f, from its landing). It's a store like any other: made, brought up, copied and opened by the same words (slice-062h, from its landing) | yes               |
| `version-control`     | what's asked of a repo's history and its working folder, in dalbo's own words, naming no system (slice-066, from its landing)                                                                                                                | yes               |
| `version-control-git` | git's answers to that, and the only package that starts git (slice-066, from its landing)                                                                                                                                                    | no                |
| `dalbo`               | the command line: slices, messages, polling, usage                                                                                                                                                                                           | no                |
| `store-tests`         | tests alone: every store, by itself and with the others, held to the same                                                                                                                                                                    | no                |
| `vitest-preset`       | the tests' shared settings, and what `pnpm check`, `quick` and `daily` run                                                                                                                                                                   | no                |
| `shared-dalbo-folder` | which suites are running on this computer, and how many workers each has                                                                                                                                                                     | no                |
| `codemods`            | changes made all across the code by a command, `pnpm codemod`                                                                                                                                                                                | no                |
| `lint`                | our own checks: code smells, doc links, lists written twice                                                                                                                                                                                  | no                |
| `limits`              | the size limits on files, functions and folders; which package may use which                                                                                                                                                                 | yes               |

dalbo's parts are to be packages, and each may use only the ground and the words: `subject-uses` counts what still goes against that, and `pnpm subject-uses --of <part>` lists a part's (slice-049c, from its landing).

To make a part a package, run the move without `--write`, `pnpm codemod move`: what it lists as reaching back is what's to be done first (slice-064b, from its landing).

**Also in the repo:** `packages/dalbo/skills/`, the two skills that ship with dalbo; `archive/`, the version from before this repo, never changed; and the `records` branch, with the plans, this guide and the messages.
