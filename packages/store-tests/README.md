# dalbo-store-tests

The tests of dalbo's stores together. It has no code of its own, and coverage holds any put in a `src/` later (slice-023f); it isn't part of dalbo as it runs, and nothing depends on it.

- **The shared test, as a command opens a store** (`tests/integration/shared-store/`): the one set of cases every store
  is held to (`dalbo-facts/shared-test`), run on each of the seven that dalbo can be set up with, one store or several
  together, the other dalbo beside it a process of its own.
- **The kinds in the pair** (`tests/integration/kindsStores.test.ts`): every kind of row written to SQLite and Evolu
  together, and read back.
- **What the tests here tell by** (`tests/unit/`): a number two dalbos both took is seen twice. It's the one unit run here, and a
  run of tests that finds none fails, here as in every package.

A test whose subject is one store is in that store's package; one whose subject is dalbo's own code, however many stores
it needs, is in `dalbo`'s. They reach dalbo by `dalbo/shared-test`, which the lint refuses to every other package.

`pnpm check` runs them as `dalbo-store-tests`' `integration`; `npx vitest run --config vitest.integration.config.ts` here.
