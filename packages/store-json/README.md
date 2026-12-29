# dalbo-store-json

dalbo's facts kept as JSON lines in git, with the pages rendered from them beside.

- **The store** (`src/jsonStore.ts`): `openJsonStore`, over the file operations and the lock it's given.
- **Its logs,** under `store/`, a line a row: which log a row goes in, a line's form, and a torn last line cut
  (`logs.ts`); where the files are, from the root (`jsonFiles.ts`); and a line that can't be read (`jsonRead.ts`,
  `LineUnreadableError`).
- **Which logs a read opens** (`src/reading/`; slice-070a): each kind's rows are all in one folder of logs, which `folderOf`
  alone says. A list, a row asked for by its id and a `readTogether` open their kinds' folders and no other; a write, what a
  hold is told was added, every page and `everyRow` open every log. So a line that can't be read, or a row in a folder that
  isn't its kind's, stops what needs its log, and every write. A log is checked again only when its text has changed since
  this store last read it, by either reading (slice-036).
- **A write** (`jsonWrite.ts`) is all or none, undone at any failure; one that stopped partway is put right at the next,
  from its journal (`journal.ts`).
- **Looked after as every store is** (`src/keeping/`, `jsonKeeping`; slice-062c): whether it's there, made, its rows read as they
  were written, rewritten through a journal of whole logs, and opened. What `dalbo` asks of it is in
  `packages/store-interface`.
- **Its pages** (`src/pages/`): which are stale, writing them, and sharing the lock while many are. **What a page says
  isn't here:** the store is given a `PagesOfRows`, and the words said where one can't be written; both are `dalbo`'s.

It imports `dalbo-facts`, `dalbo-brands` and `dalbo-store-interface`, never another store or `dalbo` (`package-rules`, in `pnpm check`). It has no
`node:*`, held by the lint, so it can run in a browser: Node's file operations are `dalbo`'s, given to it.

`dalbo-store-json/shared-test` is for tests alone: the store on files in memory, which this package's tests and `dalbo`'s
both set up from.
