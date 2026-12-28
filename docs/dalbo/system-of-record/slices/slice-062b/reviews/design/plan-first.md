# slice-062b: all of Evolu's code is behind an interface to a store

Branch `slice-062b-evolu-behind`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-evolu`; `packages/dalbo`: the eight files below, and `adapters`.

**State: the first draft, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4`, slice-062a's contract and slice-033d2's plan. slice-062b, `1KgPN43w`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-28: "i agree on definition of done for 62b"). No contract yet: it's written once its readers agree what's changed in the interface. Built after slice-063; slice-062c after it, and slice-049 after both.

## Why this slice

SQLite went behind `StoreKeeping` in slice-062a. This does the same for Evolu, which is the first try of whether that interface is one, or is SQLite's with another name. **By reading, it fits in three places and not in four.**

## Interview

- devalbo, 2026-12-28, asked whether to add Evolu's slice and the JSON store's, Evolu's first: "yes" (cl-ops1/1217).
- The same day: "actually, it might be better to get the evolu and json store implementations all behind the interface before 49 starts".

## Goal

`dalbo` asks Evolu's store by the same interface as SQLite's, and `adapters` alone knows which it is.

## Done when

- [ ] **No file of `src/` or `bin/` outside `adapters` uses Evolu's package.**
- [ ] **It's asked through `StoreKeeping`,** as SQLite is. What doesn't fit is put right in the interface, for both, and never by a way round it.
- [ ] **Its rows in `part-rules.approved.json` are gone.**
- [ ] **Nothing dalbo does is changed:** what it prints, writes and refuses is as it was.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't them.

### The design

1. **The eight files, and what becomes of each:**

   | File of `packages/dalbo/src/`       | What it takes                                    | What becomes of it                                                                          |
   | ----------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
   | `facts/layout/make`                 | an author's database made                        | moves to `store-evolu`, asked by the interface                                              |
   | `facts/layout/bringUp`              | each author's opened, and its old rows rewritten | the same; which rows are rewritten, and to what, stays in `dalbo`                           |
   | `facts/layout/backup`               | what to leave out of a copy                      | the copy of Evolu's folder moves; the relay's folder isn't the store's, and stays           |
   | `facts/migrating/readOld`           | each author's rows, with older kinds             | the reading moves; what an old row means, `evoluRowOf` and `rowWhy`, stays                  |
   | `facts/v1/evoluTables`, `v1/stores` | version 1's tables                               | version 1's kinds are given to `rowsAsWritten`; the tables go to the tests, as SQLite's did |
   | `commands/store/export`             | `together`                                       | it names no store: many lists of rows made one. It goes to `store-interface`                |
   | `commands/signed/evoluRefusal`      | two errors                                       | they go to `store-interface`, naming no store (6)                                           |

2. **It fits as it is in three:** `isThere`; `rewritten`, one batch in each author's database that holds one of the rows, with the refusal where an author's isn't here; and `rowsAsWritten`, each row once.
3. **A list of migrations is SQLite's, and not every store's.** Evolu keeps none: its version is what the config says. So `listFound` comes out of `StoreKeeping` into an interface of its own, `KeepsItsList`, which SQLite gives too. **Not** a `no-list` answer from Evolu, which would have every caller handle what can't happen.
4. **What's opened needn't be able to hold a write open.** `opened` gives a `WriteHoldingStore` today, and Evolu can't be one. So `StoreKeeping` says which store it opens, and SQLite's opens one that can. Then the pair and the trio can't be given Evolu where they need SQLite: it doesn't compile.
5. **A store may have a database for each author.** Two things follow:
   - **`madeFor(author)`,** apart from `broughtUp`: Evolu makes one author's, and SQLite makes its file and has no use for who. `broughtUp` then only brings up what's there;
   - **`authorsApart()`,** whose databases are there, which `facts migrate` names and a rebuild opens. SQLite's gives none, since it has one for everybody.
6. **A store that can't be read, and a relay that's silent, are errors of `store-interface`,** each with the store's name and slice-033d2's fields. `dalbo` words them as it does then. The JSON store's own comes to the first in slice-062c. **`SyncSlow`** is the second's name: a relay is what a store that syncs waits for, and no other has one.
7. **The kinds it may meet are given as the keeping is made, the old ones among them.** Evolu goes by the kinds a database was first opened with in a process, so old rows can't be read with some and new ones then written with others. Today `OLD_EVOLU` has both for that reason, said in a comment. **Made so, it can't be got wrong by a caller,** and `rowsAsWritten` takes only which of them to read.
8. **A copy is whole only while nobody writes.** `copiedTo` says "as of one moment, with others writing or not". SQLite's is that. **Evolu's is a copy of its files, one at a time,** made under the folder's lock, which keeps dalbo's writes out, but not what a relay brings to another dalbo that's open. So the interface says what each promises, and today's way is kept. **By SQLite's own page a file copied in the middle of a write may be corrupt,** and a backup is what a failed migrate is put back from. So it's tried first: a copy made while a relay's rows come in. **If it can happen it's mended here,** since nothing found is left over: each author's database copied as SQLite's is, by `backup()`, which prints and leaves the same.

### What it rests on

Evolu is `@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1.

| It relies on                                                                | The source says                                                                                                                                                                                           | Where                                                              | So                                                                                              |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| a database opened twice in a process has the kinds it was first opened with | "Stored instances that share an `appName` and AppOwner open the same database and must use the same schema. Evolu applies the schema of the first instance and later instances join it."                  | `@evolu/common`, `src/local-first/Evolu.ts`, `EvoluConfig.appName` | the kinds are given once, as the keeping is made (7)                                            |
| opening one with more kinds than it has makes their tables                  | only tried, by slice-003a2c and every `facts migrate` since                                                                                                                                               | `bringUp.ts`'s comment                                             | a test: `broughtUp` opens each and lists one kind, as now; the tests of `facts migrate` hold it |
| nobody writes while Evolu's files are copied                                | "The backup copy then might contain some old and some new content, and thus be corrupt"; and "It is also safe to make a copy of an SQLite database file as long as there are no transactions in progress" | [SQLite](https://www.sqlite.org/howtocorrupt.html), 1.2            | dalbo's lock keeps its own writes out; a relay's are tried before the build goes on (8)         |

### What it changes, and what that reaches

- **Reworks:** `StoreKeeping`, in 3, 4 and 5, and so what SQLite gives; the eight files; `adapters`, which puts it together.
- **Adds:** nothing but what's named here. **Takes out:** version 1's Evolu tables from `src/`.
- **Tests:** those of what moves go with it, with their titles and what they expect. One made another way is named at the hand-off.
- **Crosses:** slice-033d2, in `evoluRefusal` and the package's faults: it lands first. slice-063, whose list this shortens. Backlog item 349's files, in none that I found.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, beside slice-062a's line: "Evolu's gives it too." `packages/store-evolu`'s README: "What `dalbo` asks of it is `StoreKeeping`, in `packages/store-interface`."

## Implementation steps

1. The interface changed, and SQLite's side with it: 3, 4 and 5. Nothing of Evolu's yet, so what it does to SQLite is read by itself.
2. Evolu's files moved whole, with their tests.
3. Evolu's side of the interface; the eight files; the two errors.
4. The plain strings and numbers of each file edited, to none, and the docs.

## Validation

- **By a search,** `dalbo-store-evolu` is in no file of `src/` or `bin/` outside `adapters`.
- **Every test passes with the title and the expectation it had,** and `pnpm tests:kept` finds none gone.
- **On a throwaway Evolu store with two authors, before and after:** `init`, a write by each, `facts migrate` from an old one, `facts copy`, `facts export` and `import`: the same printed, and the same rows.
- **A migrate and a write after it in one process** find every kind (7).
- **Two at once:** two dalbos making the same author's database, as slice-033's test has it, still end with one.
- `pnpm check`.

## Timings

None: nothing it does is changed. `DALBO_TIMINGS=1` on `slices`, before and after, said at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo; what done means agreed; this draft.
- **Next:** its readers, on 3 to 8; then its contract.
