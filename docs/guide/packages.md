# The packages, and what uses what

What each package of dalbo-mono-repo is for, and which may use which. devalbo, 2026-12-27: "do we have that mapped out/diagrammed somewhere?"

**The rule is in the code,** `PACKAGE_RULES` in `packages/limits/src/packageRules/rules.ts`, and `pnpm check` refuses a package that uses one it isn't given, and any ring. This page is drawn from it by hand, at `main`'s `8fdbdea6`: where they differ, the code is right.

An arrow is "uses". Everything uses `brands`, so those arrows are left out.

```mermaid
flowchart TD
  subgraph program["The program: records and coordinates work"]
    storetests["store-tests<br/>the stores' tests together"] --> dalbo["dalbo<br/>the command line"]
    storetests --> sqlite
    storetests --> json
    storetests --> evolu
    dalbo --> sqlite["store-sqlite<br/>one SQLite file"]
    dalbo --> json["store-json<br/>text files in git, and pages"]
    dalbo --> evolu["store-evolu<br/>Evolu, synced by a relay"]
    sqlite --> facts["facts<br/>what a fact is, and what a store is"]
    json --> facts
    evolu --> facts
  end
  subgraph checks["The checks: keep the code in order"]
    preset["vitest-preset<br/>test settings; check, quick, daily"] --> shared["shared-dalbo-folder<br/>this computer's test workers"]
    lint["lint<br/>our own checks"] --> limits["limits<br/>size limits, and who may use whom"]
  end
  lint --> facts
  program --> brands["brands<br/>typed strings and numbers"]
  checks --> brands
```

Left out of the picture: `dalbo` and `store-tests` use `facts` themselves too, and every package's tests use `vitest-preset`.

| Package               | What it's for                                                                | Runs without Node |
| --------------------- | ---------------------------------------------------------------------------- | ----------------- |
| `brands`              | the typed strings and numbers used in place of plain ones                    | yes               |
| `facts`               | what a recorded fact is, and what every store has to do                      | yes               |
| `store-sqlite`        | facts in one SQLite file, for normal use                                     | no                |
| `store-json`          | facts as lines of text in git, and the pages beside them                     | yes               |
| `store-evolu`         | facts in Evolu, a database an author, synced between computers               | no                |
| `dalbo`               | the command line: slices, messages, polling, usage                           | no                |
| `store-tests`         | tests alone: every store, by itself and with the others, held to the same    | no                |
| `vitest-preset`       | the tests' shared settings, and what `pnpm check`, `quick` and `daily` run   | no                |
| `shared-dalbo-folder` | which suites are running on this computer, and how many workers each has     | no                |
| `lint`                | our own checks: code smells, doc links, lists written twice                  | no                |
| `limits`              | the size limits on files, functions and folders; which package may use which | yes               |

**Also in the repo:** `packages/dalbo/skills/`, the two skills that ship with dalbo; `archive/`, the version from before this repo, never changed; and the `records` branch, with the plans, this guide and the messages.
