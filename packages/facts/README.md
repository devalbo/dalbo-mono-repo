# dalbo-facts

What a fact is, and what a store of facts is, whichever store it's in (slice-031b). Every other package of dalbo's
stores depends on this one and on `dalbo-brands`, and never on each other or on `dalbo`.

- **The kinds** (`src/kinds/`): each kind of row's fields, brands and rules, the lists a repo keeps, and the labels.
- **Facts** (`src/schema.ts`, `sliceSchema.ts`, `factId.ts`, `labelRules.ts`): their types, their ids, the slice's
  states and moves, and what a label owes.
- **A store** (`src/stores/`): the interface each implements (`FactStore`), where one is, the wait for its lock, and what
  it's refused with.
- **What a store is given** (`src/basics/`): paths, process ids, clocks, a lock's times, and old rows to be rewritten.

`src/index.ts` is its one entry. It has no `node:*`, held by the lint, so it can run in a browser.

## For tests: `dalbo-facts/shared-test`

The one set of cases every store passes, `factStoreContract`, given fresh storage by whoever runs it: a store's own
package opens it by its maker, and `dalbo` as a command opens it. With it are `kindsContract`, the store in memory, and
the rows, locks and clocks tests are set up from. It's for tests alone: the lint refuses it in any `src/` or `bin/`. A
change to it reruns every store's checks, as one to `src/` does.
