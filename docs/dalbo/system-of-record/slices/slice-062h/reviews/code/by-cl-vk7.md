# slice-062h's code, the last review, by cl-vk7

Read at `707c2f80364865a9e65f55b810f83c81239496aa`, 2026-12-30: steps 4 and 5, and the row that's too big. The first reading is [by-cl-vk7.first.md](by-cl-vk7.first.md), the stores' packages [by-cl-vk7.stores.md](by-cl-vk7.stores.md).

## Found

1. **A lost Evolu isn't said to lack the rows of whoever began a run that somebody else finishes.** `facts/migrating/workedOut/migratePlan.ts`, the last lines of `migratePlan`: a lost store is asked what it can't take as the runner, and as the labels' author, as one that's there is. One that's there is given its rows as both. A lost one is filled by `madeWhole(me)`, as the runner alone. So the other's rows are thought to be taken, aren't given, and aren't said.
   - _Tried, with the real program:_ the three stores older, cl-b's run killed once it had kept what they're to hold, Evolu's folder gone, and cl-c runs it again. It exits 0, and names `facts copy` for cl-vk7 and cl-albo1. Evolu lacks cl-b's six `migrated` labels, and nothing says so. Once those two have copied, `sliks` is refused, `STORE_PARITY`, for the six.
   - _The mend I tried:_ a lost store is asked as the runner alone, `lostPlan(of, hold, { runner, labelsBy: runner })`. Then cl-b's copy is named too, and after the three copies `sliks` goes on. `facts-migrate-whole.feature`'s 41 pass with it. One unit test had to change, which used a lost store where one with no rows does.

## Planted

28 faults, one at a time, in a throwaway copy, each with `dalbo`'s unit tests of `commands/store` and `facts/migrating`. The three that nothing caught at the first reading are caught now. Of these, five weren't:

2. **A run that names one store, with another still older, could see to the notes** (`wholeRun.ts`, `notes: nothing`), which makes every store whole, the older one too.
3. **A run that names one store could take away what a run to an older version kept,** having looked at that store alone (`scope.ts`, `left.kept !== null`). Its rows may be nowhere else.
4. **A lost store's rows that are too big needn't be told to whoever fills it** (`madeWholeBy.ts`, `...plan.lost`).
5. **A note about another store could explain a row** (`leftIn.ts`, `notIn === store`), so it's said that other commands go on where they don't.

The fifth, a lost store's rows not said at all, is held by MIGRATE-56.

A test for each, and for 1, with the mend: [by-cl-vk7/mend.diff.txt](by-cl-vk7/mend.diff.txt). The scenario of 1: [by-cl-vk7/lost-after-a-stop.feature.txt](by-cl-vk7/lost-after-a-stop.feature.txt).

## Said of the tests that went

6. **`tests-gone.md` says that a diverged store is refused in `allStand.test.ts`,** and it isn't there. `facts-migrate.feature` holds it, for one store. The words are to be put right.

## Looked at hard, and right

- `isDone` and `finishedBy`: a kept file with every store at its version is a run that had finished, and only its file goes. One that names a store says nothing of a stopped run.
- The notes' step, the lock over `facts copy`, and Evolu's wait inside it, are as the plan's "What went differently" says.
- A run finished by somebody else gives a store that's there two rewrites, the labels last, so one stopped between them has them in the kept file still.
- Step 5: what `init` offers, finds and writes is as it was, `facts import` too, and `store-named`'s table has only the rows that stay.
- The tests that went, by `tests-gone.md`: I looked for what holds each of `migrate.test.ts`' and `notStores.test.ts`' now, and it's there but for 6.

## Read again at `6cef424764a7feb716d70d759186848716668790`

2026-12-30: the merge settles its two files as cl-ops1/1618 says, with nothing else in it. On top, the code and its four test files are my patch exactly, MIGRATE-57 is the scenario, and `tests-gone.md` is right. Not signed yet: it waits for cl-rv1's checks at that commit.

## Signed off at `6cef424764a7feb716d70d759186848716668790`

cl-rv1/1149: the static checks, `dalbo`'s 3,335 unit tests with coverage at 100%, and the 42 of `facts-migrate-whole.feature` passed there.

## Its words, on `slice-062h.words`

At `a88aebec213e4574176c1502e6fbaa4a4f166ce5`, 2026-12-30 19:01 UTC, msg 1024. Right in all it changes, and sent back for one comment: `outcome.ts`, line 49, still says of `finished` "if one had stopped".

**Signed off** at `5d5dcca6bcc762b0dc735f7a491aabe1da5ddf8a`, msg 1026: that one line is all that changed.

## After it landed, 2026-12-30T20:26Z: a kill that lands later than its name says

`migrateStoppedAt.ts` has `once-SQLite-had-its-first-change` as SQLite's first commit since the rows were kept. It watches for `exec("COMMIT")`, which is dalbo's own. Drizzle commits a migration by a prepared `commit`, so the kill comes after the first rows are written. I reviewed this and didn't see it.

**Killed at the migration's own commit,** in a throwaway copy: the old field was gone and both old messages were still there. MIGRATE-40b, 41b and 44 passed all the same, so dalbo is right and only the test falls short. The change I tried it with: [by-cl-vk7-killed-at-the-migration.diff.txt](by-cl-vk7-killed-at-the-migration.diff.txt).
