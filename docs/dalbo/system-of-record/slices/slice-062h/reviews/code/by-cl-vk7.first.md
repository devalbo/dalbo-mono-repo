# slice-062h's code, a first reading, by cl-vk7

Read at `11244a5b95f0f10ba98d783be1758be3155f15b1`, from `03329a0a88ea9f11f9995c044b1d1d9ebb65a701`, 2026-12-30, as cl-ops1/1568 asks: steps 1 to 3 whole, and step 4's parts that have their tests. No command goes through step 4's parts yet, so those are read by themselves. **It's no sign-off.**

## Found

1. **`facts copy` can stop partway and not say so.** `store-combined/src/whole/madeWhole.ts`, `#fill`: a store that lacks something is closed inside `stoppingAt`, and one that lacks nothing is closed outside it. Where that one fails as it closes, what it threw is thrown as it is, with no `CopyStoppedError`, though stores before it have been filled. _Tried:_ SQLite and the JSON store lacking a row that Evolu has, and Evolu failing as it closes: `Error: bad close`, with SQLite filled and the JSON store not. Before this slice, `sayingWhatWasCopied` put which had theirs on such a refusal, and it's gone. The contract has `CopyStoppedError` for any stop partway.
2. **The stores are asked what they can't take as the run that stopped, and not as who runs it.** `facts/migrating/workedOut/migratePlan.ts`, `planOf`, asks `cantTake` with `by.runner`. `leftBefore` makes `by` the stopped run's runner, so that its labels are the same ones. Where cl-a's run stopped and cl-b finishes it, a row of cl-b's that Evolu lacks is left as `its-author-isnt-here` if cl-b has no database here. The contract has it that who runs it is given one, so theirs is never that. _Tried:_ a plan has no other runner to give. Whose labels, and who runs it, are two things, and `RunBy.runner` in `broughtInOrder.ts` has to be said to be one of them too, before the command is joined.
3. **An old row with no author never gets to its own words.** `commands/store/refusing/planRefused.ts` has a line for one held in its old form with no author. `rewriteOld` throws first, before any store is asked: `slikWritten … has no author, so can't be rewritten`. _Tried:_ it's thrown out of `migratePlan`. So either the plan gives it as `stuck`, or that line can't happen and goes.

## Said, and nothing to mend in the code

- **`facts copy` takes the folder's lock every time now,** and Evolu is opened under it, so a relay that's silent holds everybody up to 5 seconds. Before, it took the lock only where a store was lost. The contract asks for it, and others wait 10. It belongs in the plan's "What went differently", and in the guide's words on the lock.
- **Design 2's last line can't come about:** "an import over a store with a note finishes that first". `facts import` refuses a folder that has a store. cl-albo1's to take out.
- **`export.ts:154`** still says "a rebuild builds", and there's no rebuild now.

## Looked at hard, and right

- What step 1 takes out, by the list of files gone: nothing else read them, and `facts import` still reads an old export by `OLD_FACTS`. The scenarios that still go by the review (`INIT-02`, `facts-migrate.feature`'s usage) are in cl-rp1's draft.
- A version-1 store whose files are gone says `STORE_TOO_OLD` and not that it's missing.
- `init` makes the store with a root first, so a root that can't be leaves nothing made, as before. `facts import` gives Evolu each author's rows by themselves.
- The order of a run, with every kind of store lost, older or current: the last version waits for the notes, and a kept file for another version gives its rows and no runner.
- `cantTake` opens none of the store's own databases, and says too big before whose it is.

## Planted

22 faults, one at a time, in a throwaway copy of `11244a5b95f0f10ba98d783be1758be3155f15b1`: 9 in `store-combined` and `store-evolu`, 13 in `dalbo`, each with the unit tests of its folder. Three weren't caught:

4. **"The current ones first" isn't held** (`broughtInOrder.ts`, `thereBrought`). The test's current store is first in the list already. With both `filter`s taken for `...each`, all passes. One with an older store before a current one would hold it.
5. **A lost store's version isn't held where it isn't the last** (`await versionsOf(lost)`). Taken out, all passes, as the test has one store lost. With two lost and both older, the first would stay older for good.
6. **`STORE_TOO_OLD` isn't held in a run over every store** (`allStand.ts`, `|| isTooOld(version)`). Taken out, all passes. `tooOld.test.ts` holds it for today's command alone.
