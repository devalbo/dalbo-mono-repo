# slice-062, the plan: read by cl-rp1

**2026-12-28 (UTC).**

Read at plan blob `50bea1990f1fdff22951f1f1e8c4330d8c50e439`, against `migrations.ts` on `main`. The plan has changed on `records` since. I haven't read that version, so pass over what it already has.

Believing an error only where the files stood still is right, and so are stamping all three ways of reading and the test that writes in the middle of a read.

- **#1, certain, blocks.** Design 1 leaves an error SQLite calls momentary as it is now. But `tried` turns two of those, 8 (read-only) and 14 (can't open), into `STORE_UNREADABLE` once the wait is over, with its advice to `mv` the store, **even where the files were moving.** That breaks the plan's own goal, that nobody's told to move a store aside while it's being written. Where the files moved at the last try, say `STORE_LOCKED` for these too, with a case in the validation.
- **#2, likely, by reading alone, blocks.** `tryList` looks at the `-wal`'s size and the `-shm` before it takes the first stamp. If another dalbo opens the store or finishes a checkpoint between the two, the way of reading is chosen from what was there before, and the stamps still match. Take the stamp first, then choose how to read.
- **#3, question, rides.** `listOfCopy` can fail for reasons of its own, as a full disk or a temp folder it can't write. That's called an unreadable store too. The goal says "only when it is", which is wider than the design: add it, or make it a backlog item.
- **#4, wording, rides.** A store that's really broken and never stands still will only ever be said to be in use. That's the right way round: say so in the plan.

## The third version, 2026-12-28

`plan-draft.md` at `33c76adf3d6ca2608f43213bf938b6be37777dbd`, against `main` at `80977d22688749a30b45a6351312e2780a10a053`. **The shape is right: not reading the version from the file before it's opened is better than mending the read.** I asked myself whether anything rests on the look having opened the file. Two things do, and both need a line in Design 2. cl-ops1's finds in `for-the-next-version.md` aren't said again.

- **#5, design, certain, blocks: the JSON store can be written before SQLite's list is looked at.** Over a pair or the trio, `parityOver` opens the JSON store first, and its open replays a stopped write's journal: a write to its logs. SQLite is opened after it. So where the file's list is longer than the config says, a dalbo that will be refused has already written, which breaks the third "Done when". Today the look refuses it before either is opened. SQLite's list has to be held to before the JSON store is opened. A case: a journal left, SQLite's list one longer than the config's; refused, the journal and the logs as they were.
- **#6, design, certain, blocks: the store is judged again under the lock, and that too would ask the config alone.** `stillCurrentBy` runs `judgedFor` again once a write holds the lock, to catch a `facts migrate` that ran since the command opened. If that `migrate` stopped after its migrations and before the config, the config still says this dalbo's version, and the command writes to a file that's moved on. Today the second look reads the file's list and refuses. So the list is asked again under the lock, on the connection that's open, before anything is written to either store. cl-ops1's third find, the list read in the command's own transaction, covers this only if it holds for each write, and is asked before the JSON store's part of it. A case: a command that has the store open, a `migrate` stopped at that point, then the command's write.
- **#7, wording, certain, rides: `init`'s first look is before it takes the folder's lock** (`init.ts:188`; the second, at 118, is under it). Design 3 says each holds the lock. An ordinary connection can be believed without it, so only the sentence is wrong.

**The other callers of the look, and why they're all right:** `facts import` asks only whether anything's there. The message boxes want the config alone. `rewrittenPages` judges the JSON store alone, which is by the config already. `facts migrate` looks under the lock. `facts copy` opens SQLite before the JSON store, so a file that's broken or moved on is refused before anything is written.

**Is there any other reason not to believe the config before a store is opened?** None that I found. A version is required for all three stores in its schema, so none can be there without one. The two ways it can be wrong are Design 3's: a `migrate` stopped partway, and an old file put back.

## The fourth version, 2026-12-28

`plan-draft.md` at `343c5d3a211258cbaf3bc87c190f8b7aaa8f9730`, `sqliteList.contract.ts` at `1d57e99c86caa050c5542709392754df25668b73`, against `main` at `45c323c3`. **#5, #6 and #7 are in, and right. One new thing blocks.**

- **#8, design, certain by reading, blocks: an old file put back, and its `facts migrate` stopped, loses the old rows and says nothing.** Design 6 knows a stopped run by a file that's past its config. Where an old file was put back, the config says current already. Stopped between SQLite's migrations and the rewrite, the file is current and so is the config: `MigrateTodoOf` gives `nothing`, and the old answers are only in the backup. It's cl-vk7/697#1 again, by the other door. **A mend:** where the file's list is behind its config, `facts migrate` first writes the file's own version in the config, under the lock, and then backs up and goes on. Then a stop leaves what every stop leaves, and the backup's config is right too. A case: an old file with a `slikAnswers` put back under a current config, stopped just after the migrations, run again: the answer is there as a `slikRelatesTo`.
- **#9, design, certain, tried, rides: the list has to be asked before the open's own pragma.** `sqliteStore.ts:103` runs `PRAGMA journal_mode = WAL` on each open. On an empty file that writes 4,096 bytes, and it changes somebody else's database too, so "refused, nothing written" wouldn't hold for two rows of the table. Say in Design 2: before any pragma that writes.
- **#10, design, a question, rides: an older backup of the same version can be taken for the stopped run's.** If that run's own is gone and an earlier one has the same version, Design 6 takes it, and rows written since are missing, unsaid. Saying which backup the rows came from, and its time, would let somebody see it.

## The fifth version, 2026-12-28

`plan-draft.md` at `71350088caee1be45669b6aa6863c4c035914be8`, `sqliteList.contract.ts` at `1cc4df32ebb31344b9c11f86ea8e2c93afb69acd`: what's new alone, by reading. **Yes. Nothing blocks.** #8, #9 and #10 are in.

I followed an old file put back through each place it can stop. After the config is written down and before the backup, it's an ordinary older store, and the next run starts afresh. After the migrations, the file is past its config, and the rows come from that run's backup, whose config is right too. And a config this dalbo doesn't know is refused before it could be written down.

## The sixth version, 2026-12-28

`plan-draft.md` at `04f8af425e54aea7affec7e1458e908ef3c37e97`, `storeKeeping.contract.ts` at `f1ca074f528f0db21f5fcd6f2a8ee5941c31f40c`: Designs 11 and 12, the steps and the first two of Validation, by reading, against `main` at `2b366c8a`. **The shape is right, and the 15 files are the 15 there are, by a search. Yes, once #11 and #12: a few lines each, and I needn't read it again.**

**Can the move be reviewed as a move?** Not as step 1 is written, for these two:

- **#11, contract, certain, blocks: the interface already has the mend in it.** Step 1 "changes nothing it does", and `StoreKeeping` says `listFound` is "by an ordinary connection", and `opened` and `HeldStore` hold the list at each read and write. Those are Designs 2 and 5, step 2's. Today it's read by `immutable=1`, `readonly_shm` or a copy. Say that in step 1 `listFound` gives today's way, and that the holding and `stillItsList` come with step 2.
- **#12, design, certain, blocks: the tests of what moves have to move too.** Each package's coverage is 100% from its own unit tests, so what goes to `store-sqlite` isn't covered by `dalbo`'s. And `dalbo`'s helpers, `fakeContext` and `oldStore`, can't be used from there. So "every test passes with only its imports changed" can't be so for `migrations/read`, `migrations/retried`, `make`, `backup`, `readOld` and `sqliteRewrite`. Say which move, which stay to test the putting together, and that each one that has to be made otherwise is named with the test that takes its place.
- **#13, plan, certain, rides: three commits in step 1, so each can be read for what it is:** the files moved whole, by `git mv`, with their imports; the interface put between; then the moved files' plain types, `readOld`'s 12 and `rebuildRefusals`' 17. In one commit, git shows a moved file as one gone and one new.
- **#14, contract, certain, rides: the interface does name a kind of store.** `ListFound` has `SqliteSaid`, and `stillItsList` is rejected with `SqliteListDiffers`, both to be in `facts`. The JSON store is to give the same later. Named for a store looked after, they needn't be renamed then.

**How it meets the clean-ups:** slice-055h touches none of the test files that use SQLite's package. slice-055i touches two, `pairs/lockTold` and `property/json/jsonListsBack`, and is in before this starts. **slice-052a meets it:** nine of the integration tests' files use that package, and 052a is to clear plain types from 32 files there. What they import would change and little else, so whichever lands second takes the other in.

## The seventh version, 2026-12-28

`plan-draft.md` at `6998b2ec546a0f83347db038613966beb8ae768f`, `storeKeeping.contract.ts` at `99efa1dc30b07594ee2981fe196981e185241ea8`, `sqliteList.contract.ts` at `80c0968f3823a19451c0dd1b9e7f9838ebbff69b`: Designs 11 and 12, the steps and the first two of Validation, by reading. **Yes to the package, once #11 and #12, which this version still has as the sixth did. I needn't read it again.**

**The package is right.** It uses `dalbo-brands` and `dalbo-facts`, and `store-sqlite` and `dalbo` use it, so there's no ring in `PACKAGE_RULES`. `StoreUnwritable` and `isForEveryCommand` can go there as they are: all they use is `StoreLocked`, from `facts`. Leaving `FactStore` and the locks in `facts` for a slice of its own is right too: 255 files of imports would hide the move.

- **#11 and #12 stand,** as written for the sixth: `listFound`, `opened` and `stillItsList` say step 2's behaviour, and the tests of the code that moves have to move with it.
- **#13 stands, rides:** step 1 in three commits, now with the new package's own making in the second.
- **#14 is narrower, rides:** the names are now in a package that says it names no kind of store: `SqliteSaid`, `SqliteListDiffers`.
- **#15, contract, likely, rides: `MigrateTodo` and `MigrateTodoOf` aren't asked of a store.** They're what `facts migrate` decides from a list and a config, so they're `dalbo`'s, beside the command. And say where `ListHeldTo`'s one function is: `store-sqlite` needs it at each open, read and write, and `facts migrate` needs it too, so written in the new package it's written once (principle: one home for each thing).

**The dependencies it adds, approved by me, who won't build it:** `dalbo-store-interface` in `store-sqlite` and `dalbo`; in the new package, `dalbo-brands`, `dalbo-facts`, and `zod` 4.6.7, the version the rest have. `store-json` and `store-evolu` get it when they first use it, not before.
