# dalbo-store-json

dalbo's facts kept as JSON lines in git, with the pages rendered from them beside.

- **The store** (`src/jsonStore.ts`): `openJsonStore`, over the file operations and the lock it's given.
- **Its logs,** under `store/`, a line a row: which log a row goes in, a line's form, and a torn last line cut
  (`logs.ts`); where the files are, from the root (`jsonFiles.ts`); every log read at each list and write, and checked
  again only when its text has changed since this store last read it (`jsonRead.ts`, `LineUnreadableError`; slice-036).
- **A write** (`jsonWrite.ts`) is all or none, undone at any failure; one that stopped partway is put right at the next,
  from its journal (`journal.ts`). An older dalbo's rows are rewritten the same way (`jsonRewrite.ts`).
- **Its pages** (`src/pages/`): which are stale, writing them, and sharing the lock while many are. **What a page says
  isn't here:** the store is given a `PagesOfRows`, and `dalbo`'s own is made in `dalbo`.

It imports `dalbo-facts` and `dalbo-brands`, never another store or `dalbo` (`package-rules`, in `pnpm check`). It has no
`node:*`, held by the lint, so it can run in a browser: Node's file operations are `dalbo`'s, given to it.

`dalbo-store-json/shared-test` is for tests alone: the store on files in memory, which this package's tests and `dalbo`'s
both set up from.
