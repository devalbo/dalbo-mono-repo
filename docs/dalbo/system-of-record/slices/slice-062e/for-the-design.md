# For slice-062e's design

Notes by cl-albo1, 2026-12-29 (UTC), from reading `main` at `a3ebef87`. Not a plan. What done means is in [the idea](../slice-062/no-store-known.idea.md).

1. **One question answers three of the places: where is this workspace's records folder, or has it none?** Settings (`workspace/configPlace.ts`), the message boxes (`sliks/reads/boxes.ts`) and the checkpoint each want that folder, and get it today as the JSON store's root. It's the workspace's layout to answer, in `facts/layout`, and no feature of a store. So pages stay the only feature asked for.
2. **Pages: the store that keeps them, opened, or none.** One port, in place of `openJson`, for `pages render`, `pagesLeft` and the checkpoint. It opens that store alone, as now, so another store's damage doesn't stop a page. `sliks tx` asks whether pages are kept, in place of looking for the JSON store among those written to.
3. **What a write reached is said by the write:** `Written` gains it, so `intoOf`, which asks whether the store is parity, goes. The names are passed on to be printed, and never compared.
4. **A run's row waiting to be written needs no list of stores.** `recording/pending.ts` keeps which stores each row still lacks. What it needs to know is whether the write reached every store the workspace has. If not, the row waits whole, and is given again: its id is the same, so where it's there already it adds nothing. The file's older form, with the list, is still read. To try: a write that reached some stores and not others.
5. **The hard one: a refusal's words and its trouble report.** `commands/signed/` asks which store failed to say where (`faultWhere.ts`), what each store has now (`writingOf.ts`), and what to do (`storeRefusals.ts`). Each should come with the error, from whoever threw it: a single store says where, and the combined one says what each has. `Where` is in dalbo's trouble contract today, and would move to the store interface.
6. **The check:** in the parts that aren't let by, a store's name written as a value, `"sqlite"`, `"evolu"`, `"parity"` or `JSONL_FS`, fails, and so does a call to a port that opens one store. A sentence with a store's name in it passes. A row of `PART_TABLE`, as slice-063's, so there's one list.

## Counted, 2026-12-29, on `main` at `a3ebef87`

By a search of the text, so near and not exact.

**The scenarios that hold the words of 5:** 68 name one of a store's 13 refusal codes, and 148, in 19 files, name a store or a code. Most are in `common`, `trouble`, `store-held`, `facts-migrate` and `usage`. None of their words may change.

**A store's name used as a value,** outside `adapters/`, `facts/` and the contracts: 75 lines in 32 files of `packages/dalbo/src`.

| Where                                                               | Lines | Files | Whose                                                                                                              |
| ------------------------------------------------------------------- | ----- | ----- | ------------------------------------------------------------------------------------------------------------------ |
| `commands/signed/`, `commands/signing.ts`                           | 8     | 6     | this slice: note 5, and `intoOf` of note 3                                                                         |
| `pages/render.ts`, `sliks/txCli.ts`                                 | 2     | 2     | this slice: note 2                                                                                                 |
| `recording/trouble/problems.ts`                                     | 2     | 1     | to look at: it's a kind of problem named `sqlite`, SQLite's own error number, and may not be the store             |
| `commands/store/judged.ts`, `refusals.ts`, `refusing/`              | 13    | 5     | to look at: every command goes through them as it opens a store, so what of them is this slice's isn't settled yet |
| the rest of `commands/store/`, `copying/`, `cli/`, `storeChoice.ts` | 50    | 18    | slice-062f: making, bringing up, copying, export and import; let by, by name, till then                            |

So what's plainly this slice's is ten lines in eight files; the work is in 5, where the words come from.

**It misses what asks without a name:** `openJson`, `openSqlite` and `openEvolu`, and `jsonRoot`, which notes 1 and 2 are about. Counted next, for the plan.
