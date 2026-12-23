# dalbo-store-evolu

dalbo's facts kept in [Evolu](https://www.evolu.dev), each author's in a database of its own, synced by a relay.

- **The store:** `openEvoluStore`, over `DALBO_EVOLU`, dalbo's facts and their tables. It writes its author's database
  and reads everyone's (`src/evoluReader.ts`).
- **Its tables** (`src/evoluTables.ts`), made from the facts' schemas. Evolu adds a table or a column as it opens, and
  drops none, so there are no migrations.
- **The lock** (`src/folderLocked.ts`): a store whose every write is under the store folder's lock, which it's given.
- **What needs Node** (`src/node/`): the databases' files, making one whole, and the relay.

Only here is Evolu imported, but for one function in the facts' `shared-test`, and only here are its own times read: the
lint refuses both in any other `src/`. It imports `dalbo-facts` and `dalbo-brands`, never another store or `dalbo`
(`package-rules`, in `pnpm check`).

`dalbo-store-evolu/shared-test` is for tests alone: what this package's tests and `dalbo`'s both set up from.
