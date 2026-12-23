# dalbo-store-json

dalbo's facts kept as JSON lines in git, with the pages rendered from them beside.

- **The store:** `openJsonStore`, over the file operations and the lock it's given. Its logs are under `store/`, a line a
  row; `journal.ts` puts right, at the next write, one that stopped partway.
- **Its pages** (`src/pages/`): which are stale, writing them, and sharing the lock while many are. **What a page says
  isn't here:** the store is given a `PagesOfRows`, and `dalbo`'s own is made in `dalbo`.

It imports `dalbo-facts` and `dalbo-brands`, never another store or `dalbo` (`package-rules`, in `pnpm check`). It has no
`node:*`, held by the lint, so it can run in a browser: Node's file operations are `dalbo`'s, given to it.

`dalbo-store-json/shared-test` is for tests alone: the store on files in memory, which this package's tests and `dalbo`'s
both set up from.
