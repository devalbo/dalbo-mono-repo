# slice-062b: all of Evolu's code is behind an interface to a store

Branch `slice-062b-evolu-behind`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-evolu`; `packages/dalbo`: the eight files below, and `adapters`.

**State: approved by devalbo, "yes", 2026-12-28 (UTC); the fifth version, with its two contracts, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4`, and slices 062a's, 062's and 033d2's contracts. slice-062b, `1KgPN43w`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-28: "i agree on definition of done for 62b"). Built after slice-063; slice-062c after it, and slice-049 after both.

## Why this slice

SQLite went behind `StoreKeeping` in slice-062a. This does the same for Evolu, which is the first try of whether that interface is one, or is SQLite's with another name. **It doesn't fit as it is, so the interface is changed for both.** And a backup of Evolu's store can be broken today with nothing said: found by its trial, and mended here.

## Interview

- devalbo, 2026-12-28, asked whether to add Evolu's slice and the JSON store's, Evolu's first: "yes" (cl-ops1/1217).
- The same day: "actually, it might be better to get the evolu and json store implementations all behind the interface before 49 starts".

## Goal

`dalbo` asks Evolu's store by the same interface as SQLite's, and `adapters` alone knows which it is.

## Done when

- [x] **No file of `src/` or `bin/` outside `adapters` uses Evolu's package.**
- [x] **It's asked through `StoreKeeping`,** as SQLite is. What doesn't fit is put right in the interface, for both, and never by a way round it.
- [x] **Its rows in `part-rules.approved.json` are gone.**
- [x] **Nothing dalbo does is changed:** what it prints, writes and refuses is as it was, but for two faults mended: a backup of Evolu's is whole or refused (8), and a `facts migrate` that was stopped loses nothing when it's run again (6).

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't them.

### The design

1. **The eight files, and what becomes of each:**

   | File of `packages/dalbo/src/`       | What it takes                                    | What becomes of it                                                                             |
   | ----------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
   | `facts/layout/make`                 | an author's database made                        | moves to `store-evolu`, asked by the interface                                                 |
   | `facts/layout/bringUp`              | each author's opened, and its old rows rewritten | the same; which rows are rewritten, and to what, stays in `dalbo`                              |
   | `facts/layout/backup`               | what to leave out of a copy                      | the copy moves, mended (8); the relay's folder stays in `dalbo`, its database copied by SQLite |
   | `facts/migrating/readOld`           | each author's rows, with older kinds             | the reading moves; what an old row means, `evoluRowOf` and `rowWhy`, stays                     |
   | `facts/v1/evoluTables`, `v1/stores` | version 1's tables                               | version 1 has a keeping of its own (7)                                                         |
   | `commands/store/export`             | `together`                                       | Evolu's goes: it asks `everyRow`. The JSON store's branch stays till slice-062c                |
   | `commands/signed/evoluRefusal`      | two errors                                       | they go to `store-interface`, each naming its store (9)                                        |

2. **The contract is slice-062a's as it was built, changed:** [storeKeeping.contract.ts](storeKeeping.contract.ts). SQLite's keeping opens slice-062's `ListHeldStore`, for an author or for nobody, and has its list. Evolu's opens a `FactStore`, for an author.
3. **A list of migrations is SQLite's, and not every store's.** Evolu keeps none: its version is what the config says. So `listFound` is an interface of its own, `KeepsItsList`. **Not** a `no-list` answer from Evolu, which would have every caller handle what can't happen.
4. **What a store opens, and for whom, are type parameters.** The pair and the trio can't be given Evolu where they need a write held open, and Evolu can't be opened for nobody: neither compiles.
5. **Nobody asks who has a database** (cl-rp1's; the first draft had `authorsApart`). Its two callers wanted something plainer:
   - **`everyRow`,** all that's in the store, whoever wrote it, for `facts export` and a rebuild;
   - **`broughtUp` gives back whose were opened,** which `facts migrate` prints, and SQLite's gives none, as now.
   - **`madeFor(author)`** is what a caller means, "ready for them to write": SQLite makes its file, Evolu that author's. So it isn't Evolu's alone. `fillingSqlite` is given the runner for it. `broughtUp` then makes nothing where there's nothing.
6. **A rewrite is one order for both: `rowsAsWritten`, `broughtUp`, `rewritten`.** Evolu's is the other way round today.
   - **It's given the runner,** the one author whose database is made if it isn't here; any other's missing is refused before a row is changed. Tables may have been made by then, as today, and no row has. **It gives back whose it made,** and `dalbo` names them with those `broughtUp` opened: else the runner would go from what `facts migrate` prints;
   - **`gone` has each row's kind,** as Evolu marks a row by both;
   - **`gone` is marked in each database that holds the row,** and in no other: Evolu's side looks, by the ids it's given;
   - **all or none in each database,** and not in all of them at once: Evolu has one an author.
   - **Stopped between two and run again, it loses rows today** (cl-vk7's trial, on `main` as well): the first author's old rows are gone, so the second run doesn't know there was anything to say of them, and three `migrated` labels are never written. **So what the rewrite is worked out from is kept in a file first,** [rewriteKept.contract.ts](rewriteKept.contract.ts): every row as it was read, who ran it and which migration. What it makes comes of those alone, ids and times too.
   - **A run that finds that file does one rewrite and not two:** of the file's rows and those in the store now, each once by its id, since a row an older dalbo wrote since may name one that's been rewritten (cl-vk7/787). The file is written again with both before a row is changed, and it's the stopped run's still: its runner, its migration. It writes what isn't there and deletes what is;
   - **the file is looked for before the version is judged.** Where the store is current, the run was stopped after its config was written, all of it done, so the file is only taken away (cl-rp1/877#16). Else the next migration would do an old rewrite again;
   - **one that can't be read, or that this dalbo doesn't know, is refused by its path,** before a row is changed: `facts migrate` failed, at "what a stopped migrate left". Another `format`, a `store` that isn't the one its name says, or a migration this dalbo hasn't. Never passed over;
   - **each store has its own,** by the names in the contract. A file and not the stopped run's backup (cl-vk7/784): opening a backup makes tables in it, and Evolu holds one database a process by its author. It has what the store has, so it's given the store's own permissions, and it's never in git.
7. **The tables it may meet are given as a keeping is made,** the retired ones to `facts migrate`'s alone, as now, or every new store would have `slikAnswers`' table with nobody to write it; since Evolu goes by the ones a database was first opened with in a process. Each has every field any dalbo gave it, as `slikWritten` has had two shapes, and a field a row hasn't comes back null. Which shape it was, `dalbo` still tells. **Version 1 has a keeping of its own, with its three tables alone:** opened with today's too, Evolu would make them in a store that's meant to be read and not changed.
8. **A backup of Evolu's is whole, or it's refused.** Today it can be broken and said to be whole: **of 35 copies made while a relay's rows came in, 8 failed aloud and 8 more couldn't be read afterwards** (cl-rv1's trial, far busier than a day here). It's what a failed migrate is put back from.
   - **Each author's database is copied when it held still:** it's copied **with its `-journal`, `-wal` and `-shm`, whichever are there,** and kept when each, read again, has the same bytes as its copy, and the same ones are there. Else it's copied again. **A dalbo killed as it writes leaves its `-journal`,** so a copy that waited for none would be refused each time (cl-rv1/957#8); copied together, SQLite puts it right as it's opened. By cl-rv1's trial: 16 of 16 whole with another writing, and the killed one's with its committed rows alone;
   - **not SQLite's `backup()`,** which says of Evolu's encrypted file "file is not a database", nor Evolu's own export, which is plain text;
   - **the authors' secrets go with it, copied after every database,** or the copy couldn't be opened: a new author's secret is linked in before their database, and without the folder's lock, so copied first, one made in between would have a database there and no secret (cl-rv1/958#9); one that's being made, `making-…`, is left out;
   - **the relay's database, which isn't encrypted, by `backup()` in one step,** in `dalbo`, as its folder isn't the store's: 36 of 36, 98 ms at the most;
   - **the limit is the lock's own wait,** given as every wait is, for the whole backup and not for each author. Past it: refused, naming whose, and the part copied is left as `-partial`, as now. Another command may be refused for the lock in that time, by the holder's name.
9. **A store that can't be read, and a relay that's silent, are errors of `store-interface`,** with the store's name and slice-033d2's fields as they're built: its `where` says what part it was for every store, a secret among them, and comes along. **`SyncSlow`** is the second's name, and `StoreNeverStill` the third's. `dalbo` words them.

### What it rests on

Evolu is `@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1.

| It relies on                                                                | The source says                                                                                                                                                                                                   | Where                                                                                                         | So                                                                                                                       |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| a database opened twice in a process has the kinds it was first opened with | "Stored instances that share an `appName` and AppOwner open the same database and must use the same schema. Evolu applies the schema of the first instance and later instances join it."                          | `@evolu/common`, `src/local-first/Evolu.ts`, `EvoluConfig.appName`                                            | the kinds are given once, as the keeping is made (7)                                                                     |
| opening one with more kinds than it has makes their tables                  | only tried, by slice-003a2c and every `facts migrate` since                                                                                                                                                       | `bringUp.ts`'s comment                                                                                        | a test: `broughtUp` opens each and lists one kind, as now; the tests of `facts migrate` hold it                          |
| a file copied while it's written may be broken                              | "The backup copy then might contain some old and some new content, and thus be corrupt"; and "It is also safe to make a copy of an SQLite database file as long as there are no transactions in progress"         | [SQLite](https://www.sqlite.org/howtocorrupt.html), 1.2                                                       | it does happen, by cl-rv1's trial, so each is copied when it held still (8)                                              |
| `backup()` gives a whole copy of the relay's, with others writing           | "the user can be sure that when the backup operation is completed the backup database contains a consistent and up-to-date snapshot of the original"                                                              | [SQLite](https://www.sqlite.org/backup.html)                                                                  | the relay's is copied by it; 38 of 38 in the trial                                                                       |
| copied in one step, it's never begun again by a write                       | "If the backup process is restarted frequently enough it may never run to completion"; and each step "obtains a shared lock on the source database that lasts for the duration of the sqlite3_backup_step() call" | [SQLite](https://www.sqlite.org/backup.html), and [its step](https://www.sqlite.org/c3ref/backup_finish.html) | all its pages in one step, by a `rate` past any count: 2,147,483,647 was taken; Node's own words on it, the builder adds |

### What it changes, and what that reaches

- **Reworks:** `StoreKeeping`, in 3 to 7, and so what SQLite gives; the eight files; `adapters`, which puts it together.
- **Adds:** the file a rewrite is worked out from, there only while a `facts migrate` runs or after one that stopped. Also mended, since it moves here: `AnyTables` is keyed by a kind's name, and not a field's (cl-rp1/870#3). **Takes out:** version 1's Evolu tables from `src/`.
- **Tests:** those of what moves go with it, with their titles and what they expect. One made another way is named at the hand-off.
- **Crosses:** slice-033d2, in `evoluRefusal` and the package's faults: it lands first. slice-063, whose list this shortens. Backlog item 349's files, in none that I found.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, beside slice-062a's line: "Evolu's gives it too." `packages/store-evolu`'s README: "What `dalbo` asks of it is `StoreKeeping`, in `packages/store-interface`." `docs/guide/stores.md`: "A backup of the Evolu store has each author's database as of one moment. One that's being written the whole time is refused, and nothing is migrated."

## Implementation steps

1. The interface changed, and SQLite's side with it: 3 to 6. **slice-062c may start once this is committed.** Nothing of Evolu's yet, so what it does to SQLite is read by itself.
2. Evolu's files moved whole, with their tests.
3. Evolu's side of the interface; the eight files; the two errors.
4. The backup mended, with its tests (8).
5. The plain strings and numbers of each file edited, to none, and the docs.

## Validation

- **By a search,** `dalbo-store-evolu` is in no file of `src/` or `bin/` outside `adapters`.
- **Every test passes with the title and the expectation it had,** and `pnpm tests:kept` finds none gone.
- **On a throwaway Evolu store with two authors, before and after:** `init`, a write by each, `facts migrate` from an old one, `facts copy`, `facts export` and `import`: the same printed, and the same rows.
- **A migrate and a write after it in one process** find every kind (7).
- **A backup with another writing** (8), cl-rv1's driver made small: each copy opened afterwards. And one that never holds still: refused, naming whose, with no backup that looks whole.
- **A rewrite stopped between two authors' databases, who aren't synced,** and run again by somebody else: **the same rows as one that wasn't stopped, the labels among them** (cl-vk7's `trial-by-cl-vk7/stoppedBetween.ts`, made small). And stopped as the file is written, among the deletes, twice over, and after the config is written: then the store is current, and the file is gone with nothing rewritten.
- **Stopped after the first author, then a row by an older dalbo that names a message already rewritten,** then run again: it names the new id.
- **A kept file that can't be read, of another format, for the other store, or of a migration this dalbo hasn't:** refused by its path, no row changed.
- **An author made as the databases are copied:** each database in the copy opens.
- **A store with a killed dalbo's `-journal`:** backed up at the first try, the committed rows alone in the copy.
- **Two dalbos migrating at once:** one waits, and finds it done.
- **An author missing:** refused, no row changed. **A migrate by somebody with no database there:** theirs is made, and they're named in what's printed, as before.
- **A version-1 store read for its rebuild** has the same rows after, and no table it hadn't.
- **Two at once:** two dalbos making the same author's database, as slice-033's test has it, still end with one.
- `pnpm check`.

## Timings

None: nothing it does is changed. `DALBO_TIMINGS=1` on `slices`, before and after, said at the hand-off.

## Verification record

| Step | Commit                       | Verified by          | Came back                                                                                                                                                           |
| ---- | ---------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `d3da599a8`, `af1cee44b`     | cl-rv1, its builder  | static checks and units; slice-062's four late tests with it                                                                                                        |
| 2    | `ac8d0858b`, `2be0a1cc8`     | cl-rv1               | 13 faults planted: 9 caught, 4 got past, a test for each                                                                                                            |
| 3    | `6ec57d582`                  | cl-rv1               | units, coverage at 100%                                                                                                                                             |
| 4    | `ad2028d5f`, `2ecf83a34`     | cl-rv1               | 25 faults planted in the backup: 5 got past; 3 have a test, one was a line that did nothing and is gone, one changes nothing                                        |
| 5    | `d9954f8ab`, `54cf03ad5`     | cl-rv1               | 20 faults planted in how the stores are joined to the rest: 18 caught, 2 got past, each held now; units, integration, property, and the `facts` and `init` features |
| 5    | the commit after `22f0bffd3` | cl-vk7, its reviewer | 21 faults planted, 18 caught (cl-vk7/855); its four mended, each with a test that fails without the mend                                                            |

## What went differently from the plan, and why

- **One order for every store:** bringing up is `storeUp` for SQLite and Evolu alike, where the plan kept one for each.
- **A stopped run's row wins** over the store's own of the same id: a migration takes a column out and leaves the row its id. Found as the kept rewrite was built.
- **Where a rewrite is kept is an adapter's,** `rewriteFilesFor`, given to `dalbo`'s core.
- **A backup reads each database twice and writes what both reads found,** where the plan writes a copy and reads the database again: the same check, and no copy that's wrong is ever written.
- **Why Evolu's own export isn't used, Design 8's real reason:** the plan says it's "plain text", but the secrets are beside the copy, so its encryption keeps little from whoever has the folder. Tried after devalbo asked what Evolu gives (cl-rv1/1000): each export was whole, but **put back by moving files it doesn't open, and there's no command to put one back;** and to export opens the database first, which makes the tables this dalbo has, so it wouldn't be the store as it was. The design stays as built (cl-albo1/2289); the export is looked at again with `facts restore`, backlog item 386.
- **Two errors by other names than the plan's,** by devalbo, 2026-12-29: `RelaySyncSlowError` and `StoreNeverStillError`; the contract has them.
- **`EvoluBringUpFailed` is gone:** what it said is `StoreUnreadableError`'s, with whose it was.
- **One dependency more, between our own packages:** `dalbo-store-evolu` on `dalbo-store-interface`. **And one file more may use Node,** `src/node/evoluCopied.ts`.
- **Three tests written here and taken out again, none on `main`:** two said again what others had, and one tested SQLite's own `backup()`.
- **Tests reworded, moved or gone:**
  - "is this dalbo's list, and there, once it's brought up from nothing": now "once it's made for somebody to write", as making is a step of its own;
  - "gives Evolu's as EvoluUnreadableError…": the same, by the error's new name;
  - "names the author whose database couldn't be opened": moved to `store-evolu`'s `keepingFails.test.ts`;
  - "is none, with no author's database": moved to `evoluKeeping.test.ts`;
  - "names the relay and the wait": moved to `store-interface`;
  - "passes a lock held past its wait on, no author's database failing": gone with what it injected, as bringing up takes no lock; `thrownFrom.test.ts` holds that dalbo's own errors pass.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo; what done means agreed; this draft.
- **2026-12-28, the second version, and its contract:** cl-vk7/777's four, cl-rp1/865's six, cl-rv1/953's seven.
- **2026-12-28, the third version:** cl-rp1/869's five. The contract is made again from slice-062a's as built, since the second was from an older copy, and it's checked on that branch.
- **2026-12-28, the fourth version:** cl-rv1/957's one, cl-vk7/784's and 786's.
- **2026-12-28, the fifth version:** cl-vk7/787's one, cl-rv1/958's and cl-rp1/877's three. Each had given their yes with these in.
- **2026-12-28:** approved by devalbo, "yes".
- **2026-12-29:** built, steps 1 to 5.
- **2026-12-29:** handed off at `22f0bffd3` (cl-rv1/1005), and sent back with four (cl-vk7/855), each mended. **Evolu's store asks by ids in parts wherever it asks by them,** `askedInParts`: a rewrite of more than 32,766 rows was refused, and so was a write of as many. The test of a write that long is of one refused for a fact's size, which comes after the look by ids: writing 33,000 rows takes 15 seconds.
- **Next:** cl-vk7's yes, then the join with slice-062c.
