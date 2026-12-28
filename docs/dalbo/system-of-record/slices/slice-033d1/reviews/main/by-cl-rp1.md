# slice-033d1's build, reviewed by cl-rp1

## 2026-12-28, at `3c28f645a6c826261c6678306f6a99d75192daba` (cl-ops1 msg 1044): yes, once #1; five more ride

**Read:** every line of the source that changed, the new tests whole, each changed line of the older ones, the plan, the scenarios and the three lists. The contract is the approved one, but for its imports. **Run:** nothing. The unit tests, the 18 planted faults and the two real dalbos are cl-vk7's and cl-rv1's.

**What I looked at hardest, and found right:**

- **The note goes before the lock does,** on both paths: before the folder's is released, and before SQLite's COMMIT. So nobody's note is taken away by the one before.
- **SQLite's wait is put back however the `BEGIN` ends,** and one that fails for another reason isn't tried again.
- **Nothing a note does can fail a command:** each of the three swallows its error, and a store's folder that isn't there is one of the tests.
- **A look costs one small read and a signal to a process,** so the wait isn't made longer by it to speak of.
- **Older tests:** none out and none weaker. Each whole message they hold has the new line.
- **`waited`, SQLite's codes and `isBusy` only moved.**

### What waits

- **#1, docs, certain, before the land.** Two of the plan's three "Done when" boxes aren't ticked, and its verification record stops before cl-vk7's checks and the join. Both boxes hold by the tests: the first by `heldBy.test.ts` and `looks.test.ts`, the second by `whoHadSqlite.test.ts` and `holderNotes.test.ts`. STRESS-06's result goes in with them. A change to the plan alone needn't come back to me.

### What rides

- **#2, check, certain. No test holds that a real run gives its command's name to the lock.** `runRecorded` calls `asCommand`, and every test's stand-in for it only runs what it's given: take the call out, and every note says `dalbo`, with all tests passing. By reading, not planted. cl-vk7's HELD-11 holds it, and lands with slice-033d.
- **#3, code, certain, small. "For all of it" can be said of a hold that was looked at once.** `oneHold` says it where the wait less the time seen is 200 ms or under. SQLite may refuse at once, without waiting, and then `namedOnce`'s single look is "for all of it", under words that say 10 s. It should be the name alone where there was one look. To slice-033d.
- **#4, code, likely, rare. A killed dalbo's note stays, and names somebody again if its process number is given to another program.** For the folder's lock the next holder writes over it. SQLite's is written over only by one that holds SQLite's alone, so it can stay for days, and it's looked at before the folder's. Whoever is told is then told a dalbo long gone, for certain. A holder that leaves SQLite's note unwritten could take a dead one away. To slice-033d.
- **#5, docs, certain.** The command catalog's `STORE_LOCKED` (`docs/guide/commands.md`, line 522) doesn't say that it names who had it. A clause, cl-albo1's.
- **#6, question. Two dalbos meeting in the real program is held by no scenario in this slice.** Not a reason to wait: cl-rv1 saw it on two stores, cl-vk7 on four sets with HELD-11.

**"Done when":** all three hold: who had it, nobody blamed for a lock they hadn't, but for #4, and 0.9 ms a hold against the 10 allowed.

## 2026-12-28, joined with the candidate at `31699d7ed12a98666069b8cbdb5e4b155b960d92` (cl-ops1 msg 1048, cl-rv1 msg 843): my yes holds

- **`lockHeld.test.ts`, decided by hand: right.** Against the candidate it differs in two lines, the import and the refusal made by `lockedBySomebody`. Nothing of slice-055f's is lost, and no test.
- **`naked-types.approved.json`: right.** 231 rows, exactly those both parents have, each at the lower count, by a script.
- **#1 is mended** at `8824b5607e94aed6585ccbf1bb534db581b59fa6`, the plan alone, but for STRESS-06's row. **That commit isn't in `31699d7e`,** so it's still to be joined.
- **STRESS-06 at `8824b560` counts for the joined head:** what the candidate brings to the stores, the locks and the recording is exports and types taken out or moved, and no change to what they do.

## Joined with slice-055g, 2026-12-28

`f9764ea73e80dd5f0589584432b63c544d7f41ef`. Read: the three test files cl-ops1 decided by hand, `unwritable/asked.test.ts`, `ownFile.test.ts` and `sqliteFile.test.ts`, against git's own merge. Each has the same tests, titles and expectations. **My yes holds, once STRESS-06 passes.** The lists weren't read again.

**cl-ops1's mend, `4077f792d8eb3e7cd21e425ca9a24f5866136afe`, read: right.** Three tests are in `locks/`, two of them moved with not a byte changed; `lockTold.test.ts` differs in two import lines alone. Four counts come down and none goes up. Attempt 2, `2b366c8a039bb623b952029da3efccf06ed93518`, has the same files, byte for byte. STRESS-06 passed, 40 tries of 40 (cl-rv1/850), so my yes stands.
