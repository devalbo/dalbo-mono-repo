# slice-062f, the design, by cl-rp1

Read 2026-12-29 (UTC): the second draft at `aabb4de9c80bb32ac40587676156df733a322b71`, against `main` at `6aed73c1`: `facts/devParityStore.ts`, `facts/parity/`, `adapters/parity.ts`, who imports each, and `part-rules`. My eye on the two cuts, as asked. By reading and by search; nothing was run.

**Sent back for a third cut, and for where the tests go. The two cuts there are right.**

1. **Design 1, certain, blocks: a third cut, the gaps.** `StoreParityError` and `ParityGap`, in `parity/gaps.ts`, are used by `commands/storeAccess.ts` (as a value, `instanceof`), `signed/storeRefusals.ts` and `signed/faultsFound.ts`. `part-rules` lets only `adapters` import a store's package, so once `gaps.ts` has moved those three can't reach them. **One way:** the error and its types, `HeldAs` too, go to `store-interface`, beside the other errors `dalbo` says; `gapsIn`, which finds the gaps, moves with the rest. slice-062e's `copiedBy` is on each gap, so it's there already. Then "No contract" names this move as well.
2. **Validation, certain, blocks: "every test there is passes with its imports alone changed" can't be so of the unit tests.** Coverage counts a package's own unit tests alone, so those in `tests/unit/facts/parity/` move, `bodyError.test.ts` to `store-interface`. They use `dalbo`'s `adapters/parity.ts` and `adapters/facts.ts`, `#shared-test/opening.ts`, and four helpers, `partsInMemory`, `parityStores`, `trio` and `storeFiles`; `partsInMemory` opens SQLite's own package. `store-combined` may import none of those. **One way:** the plan says which tests move, which stay in `dalbo` or go to `store-tests` as tests of stores together, and that those that move are given stores in memory that keep the interface.

**The two cuts, asked:**

- **`ConfigInvalid` as a question it's given: right.** It's thrown in two places, both `workspace/`, and a store shouldn't know of a workspace. **Question:** another name than "is this for every command?", since `isForEveryCommand` is `store-interface`'s, and says something else. Perhaps `isNotTheStores`.
- **`BodyError`: right, and it's hardly a cut.** Nothing in what moves uses `bodyError.ts`: it's in the folder, and five files of `recording/` and `commands/` use it. So it goes to `store-interface` by itself, first, and the move is smaller.

**The lock, Design 2:** right, and it closes what I tried (item 205). It's a change in what a command does, so a commit after the move is where it belongs, as the steps have it.

## The move, its third draft

Read 2026-12-29 (UTC): `bb15b9ac604f901266870ee07a649d07104fd073`, its third cut and its tests alone, as asked.

**Signed off.** `StoreParityError`, `ParityGap` and `HeldAs` go to `store-interface`: `storeAccess.ts`, `storeRefusals.ts` and `faultsFound.ts` are all that use them outside what moves, by search at `6aed73c1`. The unit tests that move are given stores in memory from `store-interface`, one that needs a real store goes to `store-tests`, and the hand-off says where each went.

## The second part, a stopped write finished

Read 2026-12-29 (UTC): the plan at `b89401d29dbb15c4fce1bfb65a8f3227ac28420a`, the contract at `42782e4fed680e999a03884f8db6ef2b6ac13b36`, whole, against `main` at `6aed73c1`: `parity/writes.ts`, `shortReads.ts`, `signed/signedCommand.ts`, `recording/pending.ts`, the config's rules for sets, and the catalog's `writes`. Commands were typed twice on a scratch trio. Nothing was killed.

**Signed off once #1 and #2 are in; it needn't come back to me.**

1. **Design 8, certain, blocks: a command's own refusal can come before the stop, and then it's the author's next, different `slice add` that's stopped.** `slice add --parent slice-001 --purpose verification`, typed again, is refused with no lock, `SLICE_INVALID: slice-001 has its verification subslice already` (tried). So `WRITE_FINISHED` isn't reached, the note stays, and the next slice they add is stopped for a write they've already seen. **One way: `told` is set whenever its author has been shown any line about it,** by a refusal or a read of theirs too, since that look is under the lock already (Design 6). Then the stop is for an author who hasn't heard, which is what it's for. Design 6's "a read writes nothing" then says "nothing in a store". A case for it: killed, typed again and refused, then another `slice add` goes on.
2. **Design 9, certain, blocks: "the rows as `facts copy` names them" would be a long line.** Each write carries the author's waiting runs (`signedCommand.ts`, `carried`): one `slice add` after a few reads wrote its own row and ten of `commandRan` and `measured` (tried). So the line names the command's own rows, and at most counts the others, "and 10 of its runs". The note holds them all, as it should.
3. **Design 8's table, certain, a wording:** `slice set` "writes nothing" typed again only where a state alone is given. With `--owner` it writes a second row, as `slice assign` does (both tried). Neither makes a second thing, so neither needs stopping.
4. **Design 3, a question:** a note's `into` may name a store that the config no longer has, since the set can be changed by hand. I'd finish it in the stores there are and take it away. Whichever it is, a line says so.

**What held:**

- **The table has every command that writes to the stores,** by the catalog's `writes`; `pages render` and `records checkpoint` write pages alone.
- **A command writes once, as the last thing under its lock** (`readThenWrite`), so a write followed by a failure is a commit's or an undo's, and Design 9's last row covers it.
- **A run's waiting rows are carried again after a kill,** with the same ids, so nothing is there twice.
- **A set smaller than the config's can't be opened:** the parity entry names every store there is, so "opened alone" is the only other case.

## The second part, its fourth draft, Design 8

Read 2026-12-29 (UTC): the plan at `1679e4a409221e9676838faf7c3a3db352cc52cc`, the contract at `e08f45344176c2da9633ae96cca4e8ecddb77ee9`, Design 8 alone, as asked, against `sliks tx`'s options and `packages/facts/src/kinds/sliks.ts`.

**Signed off once #5 is in; it needn't come back. My #1 to #4 are answered.** Comparing what's asked for is better than what I offered, since nobody has to know what an author has seen.

5. **Design 8, certain, blocks, a wording: two different messages would be taken for the same.** It names "the same words to the same agents, answering the same". A message has more than that: `--supersedes`, `--about`, `--label`, `--asks` and `--for-the-record`. The likeliest second try is the same file with the option that was forgotten, and it would be stopped as a repeat. **One way: every row the command makes is compared, whole, but for its time, its number, and the ids that come of those.** That's what `SameThing` is given already, it needs no list of fields, and a field added later is in it. Its case: the same words sent again with `--supersedes` added goes on.

**The other way round, the same taken for different:** `slice add` typed again with an owner added. It goes on, and there are two slices, but its line has just named the first. That's right as it is: they asked for something else.

## The second part, Design 10, a killed command logged

Read 2026-12-29 (UTC): the plan at `59c7a7f4698043df02505338bd62b171660c7c7d`, the contract at `b3e1d4618233bde24668814716a43c4002a9cd46`, Design 10 alone, for what is in the report and what an older dalbo makes of it, against `main` at `6aed73c1`: `trouble.contract.ts`, `addedUp.ts`, `reportLine.ts`, `holder.contract.ts`. cl-rv1/1049 was read first, and is not said again.

**Signed off once #6 to #9 are in; it needn't come back.**

6. **Certain, blocks: a killed command has a report of its own, and never shares one with the finder's troubles.** An older dalbo can't read a report with a kind it doesn't know, and passes over all of it. Tried on `main`'s `reportSchema` and `addedUp`: `too-slow` alone is read; `too-slow` and `killed` in one report is `notRead: 1`, no row. So a finder that was slow as well would lose its own trouble there. By itself, all that's lost is a trouble that the older dalbo never knew, and it's counted. The Validation's case for an older dalbo has both: the kill counted as not read, the finder's own row still there.
7. **Certain, blocks: it doesn't say which lock.** `killedSchema` has no `lock`, and cl-rv1's #3 has three looked at. "Killed as it wrote its pages" and "killed as it wrote its store" are what somebody will want to tell apart. `lock`, as `held-too-long` has it; two for one process are the outer one, or a list.
8. **Certain, blocks, a wording: what `usage --trouble` says in the row's other columns.** Today's `addedUp` would give the finder's: its name for the command, its `tookMs` as `longestMs`, and whoever it waited for as `heldMost`. The plan puts the command right and is silent on the rest. None of them is known of a killed command, so I'd have `longestMs` null there and the two `heldMost` null, and shown blank.
9. **Certain, blocks, a wording: three rules of slice-033d's that this one departs from.** The contract has to say so at each:
   - "What each report says on stderr": this one says nothing there.
   - "The file is named by" when it was told: by cl-rv1's #4 it's named by the killed one's `since` and process. Then `--since`, the 14 days and the 200 a day go by when it had the lock, and not by when it was found. I'd take that, and say it.
   - `inWords` is a sentence about the report's own command: here it's about the killed one, and says who found it.
10. **Question: which dalbo it was, where it wrote nothing.** `writing.dalbo` is there for a write alone, and the report's own `dalbo` is the finder's. The `holder` note hasn't got it, and a field more in that strict note would stop an older dalbo reading it. I'd leave it out, and say that the report's `dalbo` is the finder's.

**What held:**

- **None of its words are in it:** names of commands, clankers and stores, kinds, and counts.
- **An older dalbo that's killed is found by this one:** the `holder` note is the same in both.
- **It ties to the killed one's own report, where there was one.** A command over its time is told by a timer while it still runs, and a `held-too-long` has the same `since` and process. So "it was stuck, and then it was killed" can be read from the two.

## The third part, the stores made, brought up and copied as one

Read 2026-12-29 (UTC): the plan at `49bb4efa7b54736a1dde63f7e699312ef71ed437`, the contract at `4670579639155e0a463b529c9e7af06d75b579c1`, Designs 7 and 9, as asked, against `main` at `6aed73c1`: `migrateCli.ts`, `factsCli.ts`, `refusals.ts`, `zipRows.ts`, `importZip.ts` and `facts-migrate.feature`. By reading; nothing was run, and Designs 2 to 6 are cl-vk7's and cl-rv1's.

**Not signed off yet: I'd read the words of 9 again, once #11 to #14 are in.**

11. **Design 9, certain, blocks: four things that `facts migrate` says today are in no row of the table,** so they'd go, or be made up as it's built:
    - **Evolu's backup holds the store's secrets,** and each backup is "yours to delete once you've checked it". This is the one that matters: a person who isn't told keeps secrets lying about.
    - **Which rows were rewritten:** `rewrote 2 rows an older dalbo wrote`, each old id with its new one. With the rewrite worked out once, that's said once, after the stores.
    - **What a stopped run left:** a backup cut short, to delete, and the one to keep.
    - **Over three backups of a store,** the list of them.
12. **Design 9, certain, blocks: "brought up to `20261222200353_facts`" isn't Evolu's to say.** Its line today is `evolu: current, for cl-a, cl-b`, since it has no list of its own: it's brought up for each author. The table shows SQLite's and the JSON store's lines alone.
13. **Design 9, certain, blocks, a wording: a row that's left has to say that the store can't be used yet, and give the command.** The table's words sound like a note. But a row that Evolu lacks is a gap, and the next command is refused for it, `STORE_PARITY`, as I read it. `facts copy` has the words already (`leftWords`), with the command whole: `cl-b copies it: pnpm dalbo facts copy --author cl-b`. I'd use those, and end with what waits on it.
14. **Design 9, certain, blocks, a wording: many rows filled.** The line has one row in it. `facts copy` prints a line for each. An upgrade can fill many at once, so: how many of each kind for each store, and the first few by name.
15. **Design 7, certain, blocks: a commit's name isn't enough to act on.** Whoever reads `STORE_TOO_OLD` has a store and a dalbo that won't open it. They need the steps: get dalbo at that commit, in a folder of its own; run its `facts migrate`, read the review, and run it again for each store; then run this dalbo's. That's a page's worth, so I'd have three lines there and a section in `docs/guide/stores.md`, named in the refusal:

    ```text
    dalbo: STORE_TOO_OLD: the store at <folder> was last written by a dalbo from before 2026-12-13, and this one can't bring it up
      nothing was changed: dalbo at commit <hash> can, and then this one goes on from there
      how, step by step: docs/guide/stores.md, "A store from before 2026-12-13"
    ```

    **And it's tried once, by hand, before the code goes:** a version-1 store brought up by that commit's dalbo, then by this one. Two dalbos of different ages on one store has never been done that way round.

16. **Design 7, certain, blocks, a wording: `IMPORT_OLDER` sends people into it.** It says "import it with a dalbo at that version, then bring the store up: `facts migrate`". For an export from before 2026-12-13 that now ends at `STORE_TOO_OLD`. It has to name the same section.
17. **Design 9, a question: the two refusals people will meet have no words yet.** `STORE_OLDER`, now with one line to type, and the row that two stores hold under two authors. The second is the hard one: what is a person to do about it? If there's nothing but restarting the store, it should say that.

**Taking the old way up out (7): I'd say yes,** once #15 and #16 are in. This computer has two folders of dalbo's stores besides the one in use: one is the archive's `facts.sqlite` alone, which `facts migrate` never read, and the other is a copy kept from 2026-12-21, past it. So nothing here needs it. **Principle 13, "Adopt incrementally, retire deliberately",** is what #15 is for: what's retired says where the last one that could is.

## The third part, its second draft

Read 2026-12-29 (UTC): the plan at `abd112edff5808b76dd6ed1725af8fc43edf9202`, Designs 7 and 9. My #11 to #17 are answered.

**Signed off for its words once #18 and #19 are in; it needn't come back.** cl-rv1/1053 is about what it does.

18. **Certain, blocks, a wording: a row under two authors has no way on.** "Start the other again" isn't something a person can type, and the run itself has the answer: a lost store is made and filled from the others (3.6). So: `find which is right, move the other's file out of <folder>, and run this again: it's made anew from the rest`. And how to find which is right, on the page it names: the JSON store's log is in git, so its history says who wrote the row.
19. **Certain, a wording, blocks: "till then every command on this store is refused"** isn't so of the one that it has just told them to type. `every other command`.
