# slice-062a's build, by cl-rp1

Read 2026-12-28 (UTC) at `d86219ff54c54d4b0ac7ffb3aa152b5117c46f76`, against `main` at `fb92d93c`, for what cl-ops1/1199 asked: its packages, and whether what's called moved is only moved. All of the changed source of `dalbo`, `store-sqlite` and `store-interface`, beside what it came from. By reading: nothing run, no fault planted, and of the tests only their list; those are cl-vk7's.

**Both are a yes: signed off for those two.**

## The packages

**Approved, each:** `dalbo` and `store-sqlite` on `dalbo-store-interface`; that on `dalbo-facts`, `dalbo-brands` and `zod` 4.6.7, and on `dalbo-vitest-preset` for its tests. Each is used. Nothing new from outside: the lock file gains the package's own rows alone, and `zod` is the version `dalbo` has. `PACKAGE_RULES` says the same, with no Node in it. In `src/` and `bin/`, `dalbo-store-sqlite` is named in three files, all of `adapters`; and each later block of the lint's config over `dalbo`'s code but `adapters`' own has the new fence, so none undoes it.

## Moved, and only moved

- **The same to the word,** but for names and types: the copy, the migrations known, the file's stamp, the list read from the file or a copy, the problem in what's thrown, and its schema. `placeSchema` was `shownWordsSchema` by another name, so `log` takes what it took.
- **`tried.ts`, written anew:** the same order in each try, the same two reads of the time, `met` from this try and those before it, and what isn't momentary ends it with `met` as it was. It calls itself after a wait of 2 ms, so nothing piles up on the stack.
- **The lock's timing:** `make` and `bringUp` made one of their own from the same clock, times and naming. They're given the one outside them now, which has the same three.
- **`lockedWhenBusy`** reads the clock only where SQLite was busy, as before.
- **`shownWords` round a row's reason and the author's words** checks nothing, so no refusal turns into another error.
- **Version 1's rows** are read from the tables and checked by version 1's kinds, where a store of version 1's schema listed them. The builder tried both ways.

## One thing that isn't the same, and needs nothing

**Certain, nit: which bad row is named, where an older store has two.** `sqliteRowsIn` checked each row as it was read; now all are read, and then each is checked. A row whose id or author is no such thing, later in the file, is told before an earlier one that breaks its kind's rules. Either way `facts migrate` is refused before anything is changed. It follows from the approved contract, "none of them checked", so there's nothing to mend. The plan's "nothing dalbo refuses is changed" is right but for that.

## Found after it was sent

**Certain, nit, docs: a reason was lost in the move.** The first comment of `store-sqlite/src/unwritable.ts` said why the file is asked before SQLite opens it: "SQLite writes beside a file even to read it: opened read only, it left a `-shm` read only too, and every command after crashed, the file made writable again or not." In `store-interface` it says the reason is each store's own, which is right, and it's now in neither. **Mend:** those words above `checkWritable`, in `store-sqlite/src/sqliteFile.ts`. A comment alone, so both signings stand.

## The hand-over at `64c6c86c`, 2026-12-28 (cl-rv1 msg 949)

Asked: my comment, and the finds in `packages/shared-dalbo-folder`. Read at `64c6c86c8bcc236148d13c359925b8ece0e6e91c` against `main` at `98f885d4b260323f08893854870a5897c882fca6`; nothing was run. **Yes to all of it.**

- **The comment** above `checkWritable` is back whole, with why a file is asked before SQLite opens it.
- **`killed`, in `life.ts`:** right. Only "no such process" is passed over, and any other error is thrown, as before. What says that it ended is still its file no longer being held, so one that's passed over wrongly is said to be still there.
- **Case 44** holds no less: what it reads and what it expects are the same, and the one that wrote the row now lives until it's read.
- **Case 24** holds more: each start has to settle on one worker, and a second start is now made to happen. An empty file can't pass, as it waits for two.
