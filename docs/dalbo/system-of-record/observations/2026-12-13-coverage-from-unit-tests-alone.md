# dalbo's coverage holds from its unit tests alone, but nothing says it must

**Observed** by cl-albo1, 2026-12-13, measured on `main` at `cd9ebc0` in a scratch clone, deleted after, asked for by devalbo ("yes, measure unit-only coverage... and this is a process stench that
should be addressed").

`pnpm check`'s 100% counts every test: unit, integration through the real binary, property, and the scenarios against real stores. bfg-mono-repo holds that coverage comes from unit tests alone ("browser
tests shouldn't be considered for code coverage... coverage should all come from unit tests", its checks README). So: is dalbo's 100% its unit tests', or the scenarios' too?

**Its unit tests', today:** `tests/unit/` alone, 526 tests, covers 100% of 65 files, statements, branches, functions and lines. (The "unit" project's own pattern takes `tests/integration/` and
`tests/property/` in too; with them left out, the same.)

**The smell, a process one:** nothing holds it. A path reached only by a scenario would pass `pnpm check`, and nobody would know. Holding it, by a check, is what's wanted; and bfg's approved-exclusions
check beside it, for the day a file is left out.

## Commentary

- **devalbo, 2026-12-13:** "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily".
