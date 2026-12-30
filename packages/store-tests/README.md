# dalbo-store-tests

The tests of dalbo's stores together. It has no code of its own, and coverage holds any put in a `src/` later (slice-023f); it isn't part of dalbo as it runs, and nothing depends on it.

- **The shared test, as a command opens a store** (`tests/integration/shared-store/`): the one set of cases every store
  is held to (`dalbo-facts/shared-test`), run on each of the seven that dalbo can be set up with, one store or several
  together, the other dalbo beside it a process of its own.
- **What every store owes** (`tests/features/`, slice-062d): a scenario for each guarantee in `dalbo-store-interface/shared-test`'s list, a row
  for each store that offers it. `every-store` is memory too, `stores-on-disk` those with files, `what-some-offer` the rest of what one or two
  do, and `stores-together` and `stores-together-on-disk` the first two again on the three pairs and all three. A scenario's title is its store and the guarantee's words, so a failure says both.
  - **A guarantee a command needs and that isn't there** is added to the list first, then its scenario.
  - **A store added, or one that offers more,** is said in `tests/helpers/offers/offers.ts`; `tests/integration/offers.test.ts` then names each
    outline that has no row for it.
  - **The steps** are in `tests/integration/steps/owed/`, and ask a store through its interface: no command does just that, so nobody can run
    them by hand. Another dalbo is a process of its own (`tests/helpers/owed/running/`), told what to do and killed from outside; an older
    dalbo is one too (`tests/helpers/owed/older/`).
  - **What meets by chance is tried more often the more a run is to find:** once in a check, 11 times in `pnpm check:all`, 31 in a daily, each on a
    store of its own. An outline's rows have a few of the tries each, in its `tries` column, and a run leaves out the rows past its own, so no
    test has them all in its one limit; `tests/unit/tries.test.ts` holds that each store has every try once. Killed partway, a check tries
    each place that matters, and the tries after the first are killed by time.
- **What a command reads, then writes** (`tests/integration/read-then-write/`): what comes between the two, and after each way to stop.
- **The kinds in the pair** (`tests/integration/kindsStores.test.ts`): every kind of row written to SQLite and Evolu
  together, and read back.
- **What the tests here tell by** (`tests/unit/`): a number two dalbos both took is seen twice. It's the one unit run here, and a
  run of tests that finds none fails, here as in every package.

A test whose subject is one store is in that store's package; one whose subject is dalbo's own code, however many stores
it needs, is in `dalbo`'s. They reach dalbo by `dalbo/shared-test`, which the lint refuses to every other package.

`pnpm check` runs them as `dalbo-store-tests`' `integration`; `npx vitest run --config vitest.integration.config.ts` here.
