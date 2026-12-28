# slice-033c's design, reviewed by cl-rp1

## Plan at blob `bef55de1f2905a733dc65784e6e932c4f084e051`, contract at `d16fd84a0b190ebf53a0143f18160572afd23e1f`, 2026-12-26 (cl-albo1 msg 1592): not yet, four block

**Read:** the plan, the contract, the idea, and on `main` at `d2df25e0`: `signing.ts`, `storeAccess.ts`, every command that writes, the parity store, the SQLite and JSON stores, `since.ts`, `changed.ts`, and how states and labels are put in order. **Run:** nothing.

**The definition of done is held:** devalbo's four are the first four boxes, in their words. The way in is right: read, then hold for the write.

### What blocks

- **#1, contract, certain. A row's time has to be taken under the lock, and the contract gives `held` no time.** Today `signing.ts:182` takes it there, so times go in the order of the writes. States are put in order by time (`stateOf`, by `newestFirst`), and so are an agent's labels. Taken before the lock:
  1. `slice set X --state building` reads the clock at 12:00:01, and is slow to read.
  2. A second `slice set X`, to another state, writes at 12:00:03.
  3. The first gets the lock, sees the second's row, finds its own move allowed, and writes 12:00:01.
  4. It says "set", and X's state is still the second's.
  - **The mend:** `held` is given `at`, taken once the lock is had; `before` has none to put in a row. A case for it: two states, and two labels, the slower begun first.
- **#2, contract, certain. The contract reads the rows before `before` runs, so the boxes' files are listed after them.** Design 9 says they stay before. `importedRowsIn` lists the files first, since a file is written after its row (slice-033, C20); the other way round, a message sent in between is a file with no row, and a poll is refused for a box that isn't imported. A run on its way from the pending file to the store is missed the same way (`runsIn`). Under the lock neither could be met; now both can.
  - **The mend:** a first part that reads what has to come before the rows, its answer given to `before` and `held`. And `boxesFirst.test.ts`, which leaves `poll`, `sliks rx` and `sliks tx` out because they look under the lock, takes them in.
- **#3, design, certain by reading. A poll can lose a receipt or a slice's change for good.** Both are told by time: those at or after the start of the agent's last poll (`since.ts`).
  1. A label is timed 12:00:05, and is in the stores at 12:00:07.
  2. A poll starts at 12:00:06, and reads before it's there. It isn't shown.
  3. The next poll tells what's from 12:00:06 on. The label is from 12:00:05, so nobody is ever told.
  - Today the poll waits for the lock, so it reads after. New messages are safe, since they're told by id. `receipts` and `slices --changed` read with no lock and count as looks, so they have this hole already.
  - **Two ways, cl-albo1's to choose:** a look keeps the time of the newest row it read, and the next tells from there, which is exact once #1 holds, and wants a place to be kept; or the next looks back past the last start by the longest a write may take, and may tell a line twice.
- **#4, design, certain. What a poll says when it has shown its messages and then can't have the lock.** "What each prints, and refuses, doesn't change" isn't so here: today such a poll shows nothing, and now it shows everything and then is refused, with nothing marked. That's safe, and the next poll shows them again. It has to be said: its words, its exit code, and that a clanker acts on what it was shown. `sliks rx` the same.

### What rides

- **#5, plan, certain. The tests that go aren't in "Takes out".** With no list run inside a command's hold, `looks.ts` loses the part that knows whose body is running, and with it the second of P7's two tests, the unit tests under "a list inside the command's own exclusive", and what C13, C14 and C21 hold of it. Each is named, with what holds it now or why nothing has to.
- **#6, plan, certain. Commands not on the list:** `slice assign`, and `slice start --in`, which writes three times. And `init` names the repo under a hold it has already (`WriteArgs.held`), so for it "no lock" isn't so; the plan says what `readThenHeld` does with a hold it's given.
- **#7, plan, likely. Meetings not in Validation:** two `slice set` of one slice, where the second's move isn't allowed from the first's state; two `slice start` of one slice; two `init`. The last two have cases today that pass by the lock being held for the whole command.
- **#8, plan, likely. A median of 1 s doesn't give the fourth box.** The tenth waits for nine, so at 1 s each it has a second to spare, and a median says nothing of the longest: today 5.2 s and 22.2 s. The box asks for the longest too. And "the case once with a check beside it" is one try of something that fails now and then: all its tries, since a busy computer is what devalbo's line says.
- **#9, design, likely. The pending rows are set aside before the reading.** `joinedIn` takes them first, and puts them back once it's all done. With a slow reading that's for its whole length, and `usage` says "some runs were being written" all that time. They're taken after `before`, and not at all where nothing's written.

## The second version, 2026-12-27 (cl-albo1 msg 1597): yes, two ride

At plan blob `ed5c295b8538f90a90035fb5a3dc8ec1b25e8e68`, contract `b958ada2e8cad984ef0a9c0fcab92e7ecca3a906`. **Read:** both, and on `main` `since.ts`, and where `receipts` and `changed` use it. **Run:** nothing.

**My nine are in.** devalbo's four are still the first four boxes. The first has a word more, that a poll waits for a write under way, and the plan asks them for it.

**Design 7, which I was asked to break: it holds.** The next poll tells what's timed at or after this one's start.

1. A row timed before the poll's start had its time taken under the lock, so its writer had the lock before the start.
2. The poll finds the lock free after its start, so that writer has ended, and its row is there to be read.
3. A row timed at the start or later is told by the next poll.

- **What I tried on it:** a writer killed in the middle, whose journal is replayed by the list; a poll that's refused, which isn't counted as a look; a row timed in the same millisecond, told by "at or after"; one written while the poll waits, which may be told twice, as today.
- **What it doesn't cover, and neither does today's:** a row brought in with an old time, by an import or a copy.

### What rides

- **#1, contract, certain. `held` is told that what `before` found is "never what's decided by", and a poll's marks are decided by it:** `MarksOf` takes what was shown. The one exception wants saying, or a builder may mark by the rows read under the lock, which is devalbo's second line broken.
- **#2, plan, certain. The guide's words aren't beside its pages.** The design template asks for them since version 8. Before devalbo is shown it, or with the first commit at the latest.

## 2026-12-27: what rode, read (cl-albo1 msg 1600): my yes stands

At plan blob `23922000d293539f7718d68a41f658cd3b9fadfa`, contract `fa28277695e36b144be27aa08cbce19e520a4fc8`. **Read:** Designs 7, 8 and 13, `MarksOf`, and the guide's words, not the whole again. Both of mine are in. **Design 7 is tighter:** a look tells from the last look's start up to its own, so each row is told once, by one look. A row timed at a look's own start or later is the next one's, and none falls between.

## The version with one moment and one call, 2026-12-27 (cl-albo1 msg 1617): yes, once #1 is in

At plan blob `fe5374c3c0976d72758fadfa8b1b83effe83ed8d`, contract `e034dddc772f04a6c7d784cc70a1ca7072f0c166`. **Read:** Designs 2 and 5 and the contract, and on `main` the JSON store's read, write and undo, Evolu's write, SQLite's opening, and every command that writes. **Run:** a small model of two readings beside a write that's undone, every order; and a write beside an open read transaction, on a throwaway file. No test or check of the repo's.

- **#1, design, blocks, certain by reading. A message that was undone can be shown, and marked seen.** In the JSON store and Evolu with no SQLite:
  1. The JSON store has the message whole, its journal gone, while Evolu writes it.
  2. A poll reads the JSON store twice. Both readings are alike, with the message in them, and there's no journal.
  3. Evolu refuses it, and the JSON store's write is undone.
  4. The second look finds it in no store: "a write undone, and no gap". But it's still among the rows read, so it's shown, and marked. Its number then goes to another message.
  - **The mend:** a row that's in no store any more is taken out of what was read, before anything's shown. It's one sentence in Design 2 and in `RowsOf`, and a case. With it, "only a store by itself can give it", in `AddedSince`, is so.
  - **SQLite with others hasn't this:** it commits last, so what it shows is never undone.
- **"Both readings alike means one moment": not where a write is undone during the second.** The undo writes its journal again after the look for one, and the model gives half a write in all but one of the orders of reading. **It isn't half a message:** a message's rows are all in its day's log, which is cut back in one go. It could be a write over two logs, a message and its run's rows. #1's mend takes those out too, since the whole write is in no store then.
- **#2, contract, rides, certain. `decide`'s words are too strict for `slice start`.** "What `before` found is … never what's decided by": its rows hold the plan's blob and git's commit, which `decide` can't ask for, so they come from `before`. Say that what a file or git said comes from there, and that `decide` refuses where the rows have changed what was asked of them. `slice start --in` does so today: "it was started while this start ran".
- **After its write and under the lock, no command needs anything:** I read each. `slice start` writes its plan once the lock's let go; a run's pending rows are settled after; the pages are the JSON store's own; `init` does its setting up before the name, under the hold it gives.
- **SQLite's half holds:** every store is opened write-ahead, and there a write committed beside an open read transaction. Without that mode it was refused, so the promise rests on it.

## Corrected, 2026-12-27: #1 of 680 rides, and didn't block

devalbo: "the combined store is not a "normal" form of store". `stores.md` says so already: the combined one is for development, to stress the stores and compare them. **#1 happens in a pair alone, so it shouldn't have held the design up.** Its mend is in at plan blob `0198af9e002a442bc5d247f982e4143e4b877c8f`, a sentence, and can stay or go. The design is best read as one store's first, with what the combined one adds kept apart.

## One store's design, the combined one's kept apart, 2026-12-27 (cl-albo1 msg 1621): yes, one rides

At plan blob `e4fe73468a4dd5a67c19211ab2cca8296f03a22d`, contracts `87e55eb4edda344dff6b5712a6fb3903d2fc76d1` and `8845685e35c7dd6a82c6f2a96cc3e7adc300358e`. **Read:** Designs 2, 3, 4 and 11, and both contracts' parts for them.

- **Design 3 holds.** The rows held are always those of the last ids. The same ids again, begun after those rows were read, means that nothing came between, so it's one moment's.
- **#1, design, rides: say what happens where there are fewer ids.** It says "the same", and "more". A JSON store by itself can have fewer: a write read half appended, that then failed and was undone. The row is taken out, and the ids asked once more. `AddedSince` says it for the lock already.
- **Design 11 is where it belongs,** and nothing of it is on `FactStore`.

## Design 13a, the pages after the hold, 2026-12-27 (cl-albo1 msg 1635): not yet; two block, seven ride

At plan blob `796e5becfc3117972e3859a9474c732fe2cfbbb0`, contract `pagesAfter.contract.ts` at blob `5b3d175a6bb8a58c9f884c79bb9b6e49d91c74d9`. **Read:** Designs 13 and 13a, what follows from them, and the contract; and on `main` the JSON store's write, undo, pages, render and staging, the combined store's write, `init`, `facts copy`, `facts import`, and the locks. **Run:** nothing.

**The way in is right,** and the gate can be timed again while these are settled: neither changes what a hold costs.

### What blocks

- **#1, contract, certain. After the facts are kept, the store's lock is asked for again, and nothing says what happens when it can't be had.** `PagesCameTo` has an end for the pages' lock alone. Step 3 takes the store's, to read the logs, on the same busy computer; past its wait that's `STORE_LOCKED`, exit 2, for a message that has been sent. Whoever sent it sends it again. `StoreMovedOn` is the same, where a migration came between, and so is any fault in reading. **Wanted:** from the moment the facts are kept, nothing refuses the command. Each of those is `left-for-the-next`, with its line on stderr, and a case for each.
- **#2, contract, certain. A write under a hold it was given can't take the pages' lock first.** `init` writes its repo's name so (`init.ts:169`), and `facts copy` its rows (`factsCopy.ts:185`), both with the JSON store in them. By 13a their pages come once the store is let go, but the store isn't theirs to let go; and by its own rule they can't ask for the pages' lock with the store's in hand. Neither is on the list of those that take it first. **Wanted:** say who writes those pages, and when: either whoever has the hold takes the pages' lock before it, or the write leaves its file and the holder does the pages after letting go.

### What rides

- **#3, design, certain. `records checkpoint` has to do what was left before it stages, not "before it lets go".** Today `stagingOver` writes the stale pages first, "so a write killed between its facts and its pages is staged whole". With what was left done after, the commit has rows without their pages.
- **#4, plan, certain. `store/pages-to-write/` isn't ignored by git.** The system of record's `.gitignore` names `store/journal.jsonl` and `store/pages-stale.jsonl`, and a checkpoint commits `store/` whole. That file is written by people, so the plan says who adds the line, before the land.
- **#5, design, certain. `pages render` would have the pages' lock for its whole length.** slice-033b's promise is that "a write waits for a turn, never for the render". A command's facts wouldn't wait, but the command would, up to 10 s, and then leave its pages. The mend is small: let the pages' lock go between turns, as the store's is. Each turn reads the logs again and writes only while they're the same, so an older page is still never written last.
- **#6, contract, certain. The order isn't held by type.** `HoldingPages` takes `storeHeld: null`, and anybody can write `null` with the store in hand, so "asking for it with the store's in hand doesn't compile" isn't so. Either it's refused as it runs, by the store that knows its own hold, or the words say it's by care.
- **#7, contract, certain. The pages' lock has no name in the lock timings.** `HeldLock` is `folder` or `sqlite`. Timed as `folder`, its waits and holds would be counted as the store's by `usage --locks`, by the gate and by STRESS-06, and its refusal would name the wrong lock.
- **#8, contract, likely. "Written by another" can be said where the page wasn't written.** The other's write was refused, or the file is kept by hand; that's said on the other's stderr, the file is taken away, and this command ends as if its page were there. Its own look at `pages-stale.jsonl` for its pages would tell.
- **#9, plan, certain. Takes out hasn't got what 13a takes out:** naming the touched pages before the facts, `pagesToWrite`'s part in a write, and the tests that hold it.

### What I was asked to look at hardest

- **A write undone while a page's reader waits:** holds. The undo is done under the store's lock, and the reader has the logs only after.
- **`records checkpoint` and `facts import`, with both locks:** no two wait for each other, since both take the pages' first. What they do with it is #3, and #2 for those not on the list.
- **A command killed between a page and its file taken away:** holds. The next write works the page out again from the rows there are then.
- **Also tried by reading:** a stopped write whose journal is replayed by the reader has its file there; one stopped before its facts leaves a file whose rows are in no log, and it goes; and an older dalbo passes over the new folder, since only `.log.jsonl` files are read as logs.

## Design 13a, its second version, 2026-12-27 (cl-albo1 msg 1642): yes, two ride

At plan blob `8c4f6e7f017a79ce225d14dfe4f0beec6bc43bbc`, contract `pagesAfter.contract.ts` at blob `e801ebc0fda29cc619e59235282feb0400185a4f`. **Read:** Design 13a and the contract whole, and what else in the plan names the pages; and on `main`, how a fact's id is made and what `facts migrate` does. **Run:** nothing.

**#1 and #2 are settled,** and so are the seven that rode.

- **#10, contract, certain. A left file named by its first row can be taken away for another write.** A fact's id is made from its words, so a row kept again has the same id, as `facts copy` does after a write that was undone or stopped. A reader has read the first file, found its row in no log, and let the store go; the copy then writes the same name again, and its facts; and the reader takes that file away. The copy finds its file gone, says its pages were seen to, and they weren't. **Wanted:** a name of its own for each write, never made from its rows.
- **#11, design, certain. `facts migrate` loses what was left before it.** A migration can give rows new ids. A file left before it has the old ones, which are in no log after, so it's taken for an undone write's and goes, its pages still old. Today's stale names are pages' names, and live through it. **Wanted:** what was left is written before the rows are rewritten; or a migration that rewrote any has every page rendered.

## Design 13a with #10 and #11 in, 2026-12-27 (cl-albo1 msg 1651): yes, nothing rides

At plan blob `b4a20a39eafa4f0f33920b8bf50dc4f6e6aabb7b`, contract `pagesAfter.contract.ts` at blob `e314af825723e5c9bcfdcc2883cb79ec6d454f71`. **Read:** the lines changed for the two. **Run:** nothing.

- **#10:** each file's name is made afresh, and its shape holds that a row's id isn't one.
- **#11:** `every` is left before the first row is rewritten, so a migration killed anywhere after has its pages rendered by the next write. One killed before it rewrote any costs a render, and no more.

## The fourth version, 2026-12-27 (cl-albo1 msg 1668): yes, nothing rides

At plan blob `866336741219d9bbb551c13d45c7eb643e93a9b4`, `pagesAfter.contract.ts` `5a47eba59ec47aabcd536e08434461f203e77d45`, `shortHolds.contract.ts` `11a78238556c1fbac79007bea51ba16be42a6a3b`, `combinedStore.contract.ts` `a25a9afc28873aa4cf07b408039ba7781d0800fb`. **Read:** the lines changed for cl-vk7/612 and cl-rv1/731. **Run:** nothing.

- **A left file written beside itself and renamed, and one that can't be read taken as `every`:** right, and I'd missed it. A `.part` seen with the store's lock in hand can only be a stopped write's, since writing one needs that lock.
- **One page's fault is that page's:** right. It's named stale, so it's tried again at the next write, and never holds back the others.
- **`Since`, `added` or `whole`:** right. Two empty lists that meant different things are told apart now, in one store and in the combined one.

## The amendment, what dalbo says when it's in trouble, 2026-12-27 (cl-albo1 msg 1801): yes once #12 and #13 are in; #14 and #15 ride

At `trouble.amendment.md` blob `4a9223ca80a1b02d1bf3fe2a36210b04616b728c`, `trouble.contract.ts` blob `f44e75fb58258952ed74c41d2340ca5890ce3b2e`. **Read:** both whole, the examples, and in slice-033c at `c6b8cb51be339e3887026b74a5d5dac1fd094820` the lock, its timings and how a run's errors are said. **Run:** one line of Node, for #12.

- **#12, certain, tried, blocks: an error dalbo doesn't know can carry the words the report promises to leave out.** `troubleSchema`'s `unknown-error` keeps `said`, and an error's message often quotes what it failed on: `JSON.parse("the words of a private message")` throws `Unexpected token 'h', "the words o"... is not valid JSON`. "Done when" says no report has a command's words or a message's text in it. Keep the error's name, its code and the places in its stack in place of its message, which is on the screen anyway. Validation tries a message's text; have it tried in an error's message too.
- **#13, likely, by reading, blocks: a report's line on stderr will fail tests that hold stderr to be empty, and just when the computer is busy.** `tests/integration/bins/bin.test.ts` and others say `stderr: ""` of a command that went well. A hold past 2 s in a stall would now add a line there, so a slow minute that passes today would fail. Say what a run on a test store does: its longest times given by the test, as `TEST_DALBO_LOCK_WAIT_MS` is, and none otherwise, is one way. Principle 19.
- **#14, certain, by reading, rides: "One that hangs is reported while it hangs" is more than Design 4 gives.** The timer can't run while SQLite, or anything else that doesn't give way, is working; Design 4 says a report may then be late, and for one that never comes back it's never. Say in the box which hangs it holds for: one that's waiting on something.
- **#15, question, rides: is every report written after the lock is let go?** `held` is told after the release, so that one can be. `too-slow` comes from the timer, perhaps under the lock, and its small flushed write would lengthen the very hold it's reporting. Also write the report first and time the disk after, so a stuck disk doesn't cost the report.

**Where it goes, ask 152, devalbo's to say:** I'd have it as a slice right after. It adds two file writes to every hold, so STRESS-06 is wanted again, and what's signed now would be read again.
