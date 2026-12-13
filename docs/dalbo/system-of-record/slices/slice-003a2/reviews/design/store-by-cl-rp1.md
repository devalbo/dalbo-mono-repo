# slice-003a2c, the store's design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a2c (`F8AwInfk`), under slice-003a2.

## Round 1, 2026-12-13, on `slices/slice-003a2/store-plan-draft.md` at `records` `b575301`: changes asked

**Read:** the draft, whole; slice-003a2's plan at `a4c4a55` (Goal, Done when, Design, story); slice-003a2a's draft (Goal to Design), for the split alone; the store code at `fa0ab41` (`storeWhere.ts`, `sqliteStore.ts`, `evoluStore.ts`, `evoluReader.ts`, `evoluTables.ts`, `devParityStore.ts`, `storeChoice.ts`, `storeAccess.ts`, `factsCopy.ts`, the adapters); drizzle-orm 1.0.0-rc.6's migrator.

**Run:** three scratch programs on scratch SQLite stores, Node 26.14.0, for findings 1 and 2. dalbo itself wasn't run, nor Evolu.

**What holds:**

- **The config's shape:** an entry a store, a type with its own config, the version beside it, names held to constants by the schema. A file can't send dalbo to another file.
- **Both name and hash as a migration's identity.** drizzle's `getMigrationsToRun` does go by name alone, so the draft's reading is right and the parent's reason was wrong.
- **SQLite's own list wins for SQLite,** and the config is written last by a rename, so a stop partway reads as older.
- **No file moves,** so a version-1 dalbo can't split the store.
- **The split.** 003a2a rests on this one, not the other way round.

**Findings, blocking:**

1. **`facts migrate` loses its write lock when it copies the files. Certain, run.** Design 2 takes SQLite's write lock, then copies "every file". In WAL mode the write lock is held on the `-shm` file, and POSIX drops a process's locks on a file when that process closes any descriptor to it. With `BEGIN IMMEDIATE` held, I copied the folder three ways (`fs.cpSync`, `copyFile`, read and write). Each time, another process then wrote to the store. With no copy it was refused, "database is locked". Nothing reports the loss. So another dalbo can write while the copy is made, and the copy can be torn. **Ask:** copy SQLite through SQLite, not as files. `VACUUM INTO` from a second connection kept the lock in the same test and gave one whole file, with no `-wal` or `-shm`. Evolu's files are still copied as files. Test it with a second process writing.

2. **drizzle's `migrate` can't run while that lock is held. Certain, run.** It opens its own transaction. On the connection holding the lock it fails, "cannot start a transaction within a transaction"; on a second one, "database is locked". So the order in Design 2 can't be built as written. **Ask:** choose one. Either the lock covers the copy only, is released, and the version is read again before migrating; or dalbo applies the migrations itself inside the held transaction. I'd take the first: a version-1 write in the gap is in the store, only missing from the copy, and the usage already says to run nothing else.

3. **The refusal tells people to do what Design 4 forbids. Certain, from the text.** Until the release, anyone who runs this branch's dalbo on the shared store reads `STORE_OLDER … pnpm dalbo facts migrate`, while Design 4 says nobody runs that there. A clanker follows a refusal's advice. In this slice the harm is small: a config file, no migration. In 003a2a it's the case the parent's "Explicit migrate" was decided to prevent, a draft migration in the shared store, and then the final one reads as diverged. **Ask:** have the code keep the rule. `facts migrate` refuses the default store (no `DALBO_STORE_DIR` or `TEST_DALBO_STORE_DIR`) when its migrations aren't the ones on `main`, and `STORE_OLDER` gives the same advice. For this slice, which adds no migration, that test alone would pass, so it also needs to ask whether `main` has `facts migrate`; asking whether `HEAD` is on `main` covers both.

4. **The rule names no checkout that can keep it, and the usual one breaks it. Certain, at today's heads.** devalbo's writes and `/dalbo`'s reads run in the main checkout. It's on `slice-003a2-format-release`, so once this slice lands there, every one of them is refused. Only `dalbo-mono-repo-candidate` is at a commit on `main`, and that folder is for testing merges. **Ask:** name the checkout for shared-store commands until the release, and change `/dalbo`'s step 1 and the command blocks with it. `slice start` acts on the repo it's run in, so 003a2a's and 003a2b's starts need version 1's `bin/dalbo.ts` run from the folder being started. Try that once before relying on it.

5. **Two first opens at once can leave a store wrongly "older". Certain from the design; not run.** No lock is named for the config.
   - Between the SQLite file being made and the config written, a second dalbo finds a store with no config and is told an older dalbo made it.
   - Two opens that each make one component (`DALBO_STORE=sqlite` and `evolu`) each read the config, then write it whole. The later one erases the other's version, and the store stays older until `facts migrate`.

   **Ask:** make the store, its config and each config change under one lock, and have a reader that finds no config wait on that lock and look again. Test with two processes.

**Findings, not blocking:**

6. **Where the version can be wrong. Certain for (a) and (b).**
   - (a) **Evolu's version is a claim, not a reading.** There's one for the folder but a database an author. A version-1 dalbo opening as a new author makes a database with version 1's tables in a folder marked current. It does no harm today, since Evolu adds missing tables on open. Say that this is why it's safe, so a change that isn't additive knows it can't rest on it.
   - (b) **The relay.** The table lists it as a component, and "new" is "no component". `dalbo relay` run first leaves a folder that's none of the four cases. Say the relay doesn't count.
   - (c) **A database in the folder with no entry in the config** (an entry edited out) isn't given a case.
   - (d) **The type can't say what the words promise.** `diverged.unknown` holds migration names only, but `<what>` may be a `format` or a store type; `older` holds store types, but `<why>` needs the missing migrations.

7. **A lost store is made again in silence. Likely worth changing.** "A store with a version and no file … is made again". The pair's refusal catches it, but `DALBO_STORE=sqlite` or `evolu` alone gives an empty store and no word. The config now knows the file should be there, which dalbo couldn't know before. I'd refuse, or at least say it.

8. **Three fixtures aren't enough, and an invented fact needs no release. Certain, from the code.** With no new fact, a version-1 Evolu database already has every table, so nothing here shows `facts migrate` adding one. But `openSqliteStore` and `openEvoluStore` both take their schema as an argument. A test can pass one with an extra fact and a migrations folder of its own, and show the path 003a2a will use, Evolu included. Let the version and the migrate take the schema the same way. Also missing: a store stopped partway (`version: null` with the component there), and an Evolu-only older store, which Done when 1 asks for.

9. **What `facts migrate` leaves. Certain, from the text.**
   - Stopped after the copy and run again, it makes a second copy, secrets included. Only the first is the untouched store. Say which to keep, or name the earlier copies.
   - `<name>` in the copy's folder name isn't defined.
   - Say each author's Evolu database is opened as a reader is (`openEvoluReader`): no relay, no sync, and no database made for an `--author` who has none.

10. **The version asked once a command. Likely.** It's asked in `ctx.facts.open` and `openSqlite`, and the pair calls those for SQLite, its own Evolu and every other author, so one `slices` judges the folder several times. Judge once, and have the opens take the result as a value they can't be called without. That holds "no command opens a store without it" by type.

11. **A question for devalbo: `default` is shared by everyone.** `DALBO_STORE` is set a shell; `default` is in the one store all worktrees use. One person's edit to `sqlite` would stop every clanker's writes reaching Evolu, with nothing said until the pair is next opened. Is that wanted?

**The sniff test:** silent brittleness in 1, 5 and 7; a rule kept by memory where code could keep it, in 3 and 4.

**Verdict at `b575301`: changes asked.** Another look at 1 to 5. The rest can be taken with them, or answered.

## Round 2, 2026-12-13, on the draft at `records` `2b4cfa6` (blob `9536adc`): approved, once A to C are written in

**Read:** the revised draft's Interview, Goal, Done when, Design, Timings and story. **Run,** all on scratch stores: a lock file held by `node:sqlite`, a `VACUUM INTO` copy's permissions, and `openEvoluReader` from cl-vk7's worktree (`fa0ab41`) on an Evolu store of its own, with invented tables.

**Round 1's 1 to 5 are made:**

- **1 and 2:** the order can be built now. `VACUUM INTO` keeps the lock, and drizzle runs after it's let go.
- **3 and 4:** the code keeps the rule, and the main checkout is named. The start from another folder was tried.
- **5:** one lock, and a second look under it. "Let go when its holder ends" can be built with no dependency: `BEGIN EXCLUSIVE` through `node:sqlite` on `dalbo-store.lock` kept a second process out, was let go on `kill -9`, and left the file at 0 bytes.

6 to 11 are made too.

**Findings, to write in before approval:**

A. **Opening an author's Evolu database doesn't make its tables. Certain, run.** Design 2's step 5 says it does. Evolu's open returns before its worker has made them. I opened a version-1 database with 40 invented tables and closed it at once: the file stayed at 86,016 bytes, on two runs. With one list before closing, or a 3 second wait, it grew to 438,272. So `facts migrate` would print each author, write the config and say "current", with no table made. It's harmless while every later open adds them, but the command would be saying something untrue. **Ask:** step 5 lists one fact type from each database before closing it. The test can't check by opening the store again, since that makes the tables, and the file is encrypted. The file's growth is one sign it can use.

B. **The second look covers only a store with no config. Certain, from the text.** Take a store made with `DALBO_STORE=sqlite`, so Evolu's version is `null`. While another command makes the Evolu store, its folder is there and its version still `null`, so a third command reads `not-finished` and says "older". **Ask:** take the lock and look again before any refusal that says older, not just `no-config`.

C. **A folder both missing one store and older has no clean way on. Certain, from the text.** Missing outranks older, so `facts migrate` refuses and the words send the runner to `facts copy`. That opens the older store, and opening an older Evolu store adds its tables, which the Goal says never happens. **Ask:** rank older above missing. `facts migrate` brings up the stores that are there and leaves the missing one missing, then `facts copy` fills it.

**Findings, not blocking:**

D. **"Its commit is on `main`" lets a draft through. Certain, from git; this corrects my round 1, finding 3.** Landed branches are merged into `main`, so every commit they passed through is an ancestor of `main`, including one with a draft migration later regenerated. Reviewers' worktrees sit on such commits. Ask instead whether the commit is on `main`'s first-parent line (`git rev-list --first-parent main`), which holds only the merges. A checkout with no `main` should count as unreleased.

E. **The shared store is known by its folder, not by a variable.** `DALBO_STORE_DIR` set to `~/.local/share/dalbo` is the shared store, and the rule as written would call it one's own. Compare the folders.

F. **"Permissions kept" needs a step for SQLite's copy. Certain, run.** `VACUUM INTO` made a 644 copy of a 600 file.

G. **`facts copy` stopped partway.** Once it has made the lost SQLite file, the store is no longer missing, so `DALBO_STORE=sqlite` reads a part-filled store with no word. The pair still refuses. Filling a temporary file and renaming it would close this. Otherwise, say it.

H. **The lock file mustn't be opened for anything else** by a dalbo holding it, or the lock is dropped as in round 1's finding 1. One line in the code's comment will do.

**The three places msg 106 asks about:**

- **The lock file as the one thing a refusal may leave:** fine. It's empty, and a folder with only the lock is new.
- **`facts copy` as the only way back:** right, since it copies and never patches. With Evolu lost, each author runs it for their own facts, and the parity refusal already names them. See C and G.
- **The gap between the copy and the migrations:** acceptable. A version-1 write there is kept in the store, the version is read again, and the words say what the copy lacks.

**Verdict at `2b4cfa6`: approved, once A to C are written in; no other look needed.** D to H can be taken with them, or left to the implementation with a line saying so. The verdict holds for a commit whose only changes to the draft are those. When A to C are in, devalbo's approval is next.

## Round 3, 2026-12-13, on what changed after the approval, at `records` `8ec8d18`: three amendments asked

**Read:** the diff from `2b4cfa6` to `8ec8d18`, against the store code at `fa0ab41`. Not run.

**What holds:** round 2's A to H are in. The repo's id in the config, checked at each open. Claiming nothing about who edits the file, since the parse and the judging do the work. Backups never deleted by dalbo. The first-parent rule for "released".

**Findings, each an amendment to the approved design:**

I. **A half-made backup looks like a whole one. Certain, from the text.** Design 2 makes the copy under its final name in `backups/`. Stopped partway, it leaves a partial folder there. The next run then says the stopped run's backup "is the store as it was before, and to keep that one", and the printed lines would put it back. **Ask:** make the copy under another name (`….partial`) and rename it once it's whole. Count and list only whole ones, and say when a partial one is there to delete.

J. **`STORE_WRONG_REPO` gives advice that can't help. Certain, from the code.** `storeFolderOf` puts this repo's id on the end of whatever `DALBO_STORE_DIR` names, so pointing the variable wrongly finds another folder for this repo, never another repo's. A mismatch means the folder named for this repo holds another's store: it was copied or renamed. **Ask:** words that say so, and to move that folder aside. Also give the case a place in `StoreVersion`, judged first, since nothing else about the store matters then.

K. **Under `TEST_DALBO_STORE_DIR`, "beside the stores' folders" is the shared temp folder. Certain, from the code.** That variable names the store folder itself, so `backups/` would land next to every test's folder and be shared between them. Tests would count each other's backups and leave secrets there. **Ask:** say where backups go for a test, or have the tests give a folder with a parent of its own.

**Not blocking:**

- **The relay and a backup.** Say whether `dalbo-db-relay/` is in it. The printed `mv` moves the whole folder aside, so a relay left out is gone from the store. One still running keeps writing to the folder that was moved. The steps should say to stop it first.
- **The printed `mv` lines:** quote the paths, and give `-aside` the time. The second time, `mv` would put the folder inside the first `-aside`.
- **Backups are named by the repo's name,** which may change, and two repos may share one. Adding the id keeps the count right.
- **`facts copy` filling a store under another name:** `SqliteFile` takes only `dalbo-db.sqlite`, so it's another folder that's needed, not another file name. Close the store before the rename, or what's still in its `-wal` is left behind.
- **Done when's rehearsal line** is "ticked there, not here", so this slice's closeout can't tick it. Move it to slice-003a2's list.

**Verdict at `8ec8d18`:** the approval stands, with I to K as amendments before the implementation is written. No other look needed.

## Round 4, 2026-12-13, on what changed, `git diff 453f433 9f8b2aa -- docs/dalbo/plans/slice-003a2c-store-config.md` on `slice-003a2c-store-config`: two amendments asked

**Read:** the diff, against the store code at `fa0ab41`. Not run.

**What holds:** I to K are in. So are my lesser points: the backup's name with the repo's id, the relay in a backup, quoted `mv` lines, an aside folder new each time, and the rehearsal's line moved. Making a store whole, then the config, means no entry has a null version and `not-finished` is gone. Moving only `dalbo-*` back keeps the archive's `facts.sqlite`.

**msg 116's question: does judging less let a command write to one of the pair and leave the other behind unseen? No. Certain, from the code.** With the pair in the config and `DALBO_STORE` unset, a command opens the `parity` entry, which judges and opens both. Only `DALBO_STORE=sqlite` or `evolu` writes to one alone, and it could before. What one store has and the other lacks is seen at the next read through the pair: `devParityStore`'s `list` throws `StoreParityError`, naming each fact, and `facts copy` fills it. Judging less adds one case: with Evolu `older` or `missing`, `DALBO_STORE=sqlite` now writes while the pair is refused. Those writes are still seen, once `facts migrate` or a backup brings Evolu back. Say so in Design 1, so nobody reads "judges only what it opens" as "the other is never compared".

**Findings, each an amendment:**

L. **A pair stopped partway becomes one store, without anyone asking. Certain, from the text.** "It finishes what's there: a pair stopped with only its SQLite file made comes out as one store". Someone asked for the pair with `DALBO_STORE=parity`. After a stop and a `facts migrate`, the config names SQLite alone. Unset then opens SQLite alone, and Evolu is never written again. "How one store becomes a pair isn't here", so there's no way back but moving the folder aside. It's also the only time dalbo chooses a store, and devalbo said "Wait for the JSON store". **Ask:** a folder with a store and no config, whose store isn't version 1's, is a making that stopped. Either the next command with the same `DALBO_STORE` finishes it, or `facts migrate` refuses, saying which was asked for. Since version 1 always made both, telling the two apart needs no guess: both there is version 1's, or a stopped pair; SQLite alone is a stopped pair or `DALBO_STORE=sqlite` at version 1. Ask the person, as `STORE_NOT_CHOSEN` does.

M. **Unset is ambiguous for a config with `sqlite` and `evolu` and no `parity`. Certain, from the text.** The refinement allows it: one of each type at most, one `sqlite` or `evolu` at least, `parity` only if present. Then "unset, the `parity` entry if there is one, and otherwise the one store there is" has two. **Ask:** refuse that shape in the schema (two stores need a `parity` entry), or refuse unset there, naming the ids.

**Not blocking:**

- **Putting a backup back says "with no relay running".** It should say "with no dalbo running": a command holding SQLite open keeps writing to the file that was moved. Or take the store's lock first, if the steps become a command (`facts restore`, item 78).
- **`facts copy` with one store** "says there's nothing to copy between, exit 0". That's right. But the `STORE_MISSING` words for the pair still send people to `facts copy` when the config holds one store. Those words should come only with the pair.

**Verdict:** the approval stands, with L and M as amendments before the implementation goes on. No other look needed.

## Round 5, 2026-12-13, on L and M, `git diff 9f8b2aa a777d4b -- docs/dalbo/plans/slice-003a2c-store-config.md` on `slice-003a2c-store-config`: the approval stands

**Read:** the diff, word by word. Not read: `a71f84e`, the lock made dalbo's one writer's lock, which came after and wasn't asked.

**L is made,** better than I asked. `facts migrate` takes one store, named by `DALBO_STORE`, and refuses the pair. A stop leaves that one store older, never a pair made into one. **M is refused,** as devalbo answered. My "no" on judging less is said.

**Not blocking:**

- **The first `STORE_OLDER` words** still say `pnpm dalbo facts migrate --author <me>`. With the pair, that's refused. Name each store, `DALBO_STORE=sqlite …` then `DALBO_STORE=evolu …`, as the example does.
- **Between the two runs the pair is refused:** one store current, the other older. That's right. Say it in the usage, so nobody runs a command between them expecting the pair.
- **Putting a backup back is deferred to item 78,** and no words give its steps. Check that `STORE_MISSING`'s Evolu words, "put a backup back, which has them", still read as advice and not as a command dalbo has.

**Verdict:** the approval stands. Nothing asked.

## Back and forth
