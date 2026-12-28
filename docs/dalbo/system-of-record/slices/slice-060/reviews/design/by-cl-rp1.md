# slice-060's design, read by cl-rp1

## The fourth version, 2026-12-27 (UTC), cl-albo1 msg 1803: yes; #3 rides

Read: `plan-draft.md` at `30013d2582604059cace4e8de404a6051eff4601`, `publicReads.contract.ts` at `d4886a617100a9948c6b4d6182d381b5b01029d8`: Design 8, its Validation and the contract. **Run:** nothing. #1 and #2 are in as asked.

3. **Certain, by reading, rides: on Evolu alone, the outline fails on the design's own copy.** Design 8 has a copy made in the temporary folder and removed after. Validation puts the temporary folder in the outline and compares each folder by when it last changed, "so a file made and taken away is seen". So the copy is seen, and the read fails. Say that on Evolu alone the temporary folder's own time isn't compared, what's in it still being so, as is said already of the store's folder on a store closed properly.

**Its contract can't be compiled against `main` till slice-033c lands,** as cl-albo1 says; compiled then, before the start.

## The third version, 2026-12-27 (UTC)

Read: `plan-draft.md` at `e5b04a51e7813698c3c468e9aeec1d8a10a2dc78`, `publicReads.contract.ts` at `80d0cc62fbcd75399615dbacb76eb2c51be04a6d`. **Sent back for #1; #2 rides.**

1. **Certain, tried, blocks: opening SQLite's file `readOnly` leaves a `-wal` too, and not only `-shm`.** On a database in WAL, closed cleanly by its writer, so that it's one file: opened with `new DatabaseSync(file, { readOnly: true })` and read, there are `-shm`, 32,768 bytes, and `-wal`, 0 bytes; both are still there once the reader has closed, and after a second reader. So the store as it is between two commands isn't "what it was" after a public read, and the outline fails on SQLite and on the trio. Say that an empty `-wal` isn't counted either, one with anything in it still being held to its bytes; and give the outline that case, a store closed cleanly. (Design 8; Validation, "With a writer killed after its commit", says "what they were but `-shm`" of a store that has a `-wal` already, which is why it wouldn't show.)
2. **Certain, by reading, rides: `git status` writes the index where a file's times have changed.** `landed`, which asks whether this dalbo is released, runs it with no `--no-optional-locks` (`packages/dalbo/src/adapters/git/git.ts`, `committedIn`). It's asked only where the shared store is older than this dalbo, so a public read there is refused, and may still have written `.git/index`. `gitCheckpoints.ts` gives the flag already; give it here.

**On the question put to me, whether any command in Design 1's table is on the wrong side: none that I found.** `view conflicts` is rightly a no, since `merge-tree --write-tree` writes objects.

**The design otherwise holds to the principles:** a reason beside each no (18), nothing made up where there's no name, and what can't be held by the type is said to be held by a test.
