# slice-062f's third part: made, brought up and copied as one store

Kept by cl-albo1. Not drafted: these are the first draft's Designs 6 to 10, with what its readers found. After the second part.

6. **`combinedKeeping` is a `StoreKeeping`, given each store's own.** `isThere`: all of them. `madeFor`, `broughtUp`, `rewritten`: each in turn, each author once. `rowsAsWritten` and `everyRow`: every row, once, however many stores have it; where they differ and no note says why, refused. `opened`: as Design 1.
7. **Two questions more on every store looked after: `missing` and `madeWhole`.** One store by itself is missing itself or nothing, and has nothing to copy between, which it says. So `facts copy` asks the same of any store, and prints what it's told. **A lost store is filled apart, and put in its place once whole,** as now; that moves from `commands/copying` into the package.
8. **`facts migrate` brings up "the store", all of it, in one run.** Today it refuses three stores together, and has a person type a line for each. Each is backed up, brought up, and its version written in the config before the next begins, so a run that's stopped goes on from there. `DALBO_STORE` still names one where a person wants one.
9. **The way up from version 1 is taken out: the review, `--reviewed` and the rebuild,** for devalbo to approve. It's for stores from before the migration that rebuilds. This computer has one store that dalbo reads, and it's past it; no repo but this one has had a store of the new dalbo; `dalbo usage` has six runs of `facts migrate`, none with `--reviewed`. Its two stores would each have to be named in it, through some 1,000 lines. An older store is refused in words, naming the last dalbo that brings one up.
10. **`store-named`'s table comes to four rows that stay:** `src/adapters`, which puts the stores together; `src/facts/layout/config.ts`, the config's own form, where a person names them; `recording/usage`'s two files, where it's a lock's name; and `bin/dev.ts`. What a command is told of a store is a `StoreNamed`, so deciding by it doesn't compile. `init`'s choices and `--store`'s words come from the config's form.

## What the draft has to settle

- **Migrated with a note there** (cl-vk7/891#5, cl-rv1/1036#7): a rewritten row has a new id, and the note the old one. cl-vk7 would have `facts migrate` make the stores whole once all are up, by the notes found at its start. A run stopped between two stores has to come through it too.
- **`madeWhole` stopped partway** (cl-vk7/891#6): what `CopyStoppedError` says today, in its contract; and who has the pages rendered after the lock is let go.
- **An import over a store with a note** is a write, and finishes it first.
- **Cases for the Validation** (cl-rv1/1036#6): `facts migrate` on three stores, killed between two, run again; the check's table at its four rows, and one put back that fails; a store that has a gap now, with no note, brought up.
- **Its contract** begins from `reviews/design/combinedStore.first.contract.txt`.
- **Timings:** kept and shown, holding nothing up.
- **It needs slice-062g built first** (the second part, till 2026-12-29): the `ended` notes that its Design 3 reads, writes again and takes away are that slice's. So this one brings slice-062g with it, whenever it's wanted (devalbo, 2026-12-29T17:46:37.432Z: "just figure out things that would depend on it and note it with them"). To go in the next version's State line and "Crosses", by slice-062g's number.
