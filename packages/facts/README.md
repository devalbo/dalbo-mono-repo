# dalbo-facts

What a fact is, and what a store of facts is, whichever store it's in (slice-031b). Every other package of dalbo's
stores depends on this one and on `dalbo-brands`, and never on each other or on `dalbo`.

- **The kinds** (`src/kinds/`): the 36 kinds of row (slice-003a2a), a file a data page, each a strict object, gathered in
  `all.ts` (`KINDS`); their brands, each bounded (`brands.ts`); dalbo's own lists as enums (`lists.ts`); the rules across a row's fields (`rules.ts`); and what each says
  as a file (`files.ts`).
- **What a repo's lists start from** (`src/repoLists/`): its states, with no stage and no measure (`repoLists.ts`), the labels, each
  with its rules (`labels.ts`), and the words a list holds (`listWords.ts`).
- **A field's kind** (`src/fieldKinds.ts`), text, an enum, a whole number or yes or no, is read from its schema, and each
  store makes its column from it: an integer in SQLite with a CHECK on its least, yes or no as 1 or 0 in both SQLite and
  Evolu, given back as `true` or `false`.
- **A fact's id** (`src/factId.ts`): SHA-256 of its canonical JSON, RFC 8785's, by Web Crypto, in Evolu's id format.
- **Facts** (`src/schema.ts`, `sliceSchema.ts`, `factId.ts`, `labelRules.ts`): their types, their ids, the slice's
  states and moves, and what a label owes.
- **A store** (`src/stores/`): the interface each implements (`FactStore`), where one is, the wait for its lock, and what
  it's refused with.
- **What a store is given** (`src/basics/`): paths, process ids, clocks, a lock's times, and old rows to be rewritten.

`src/index.ts` is its one entry. It has no `node:*`, held by the lint, so it can run in a browser.

## For tests: `dalbo-facts/shared-test`

The one set of cases every store passes, `factStoreContract`, given fresh storage by whoever runs it: a store's own
package opens it by its maker, and `dalbo-store-tests` as a command opens it. With it are `kindsContract`, the store in memory, and
the rows, locks and clocks tests are set up from. It's for tests alone: the lint refuses it in any `src/` or `bin/`. A
change to it reruns every store's checks, as one to `src/` does.
