# slice-062b's design, by cl-rp1

## The first draft, 2026-12-28 (cl-albo1 msg 2141)

`plan-draft.md` at `c8e36389bf55b10fe4ddede68adc589a05f87fa1`, Designs 3 to 5, and 2 as they rest on it. Read with the code at `64c6c86c8bcc236148d13c359925b8ece0e6e91c`, slice-062a's head, and slice-062's own `storeList.contract.ts`. Nothing was run. Design 7 is cl-vk7's and 8 is cl-rv1's; I looked at neither closely.

**An interface each, or more than two stores need? One interface more, one type parameter, and nothing for the authors.** 3 and 4 are right. 5 asks how Evolu keeps its rows, where its callers want something plainer.

**1. Certain, Design 3: right, an interface of its own.** Only `facts/layout/look.ts` asks for a list, and only of SQLite. **But slice-062 lands before this one and builds on the same thing:** its `ListHeldStore`, what `opened` gives from then on, adds `stillItsList` for any store that `StoreKeeping` opens. The draft is read against slice-062a's contract alone. **Mend:** the two halves go together, SQLite's keeping having `listFound` and opening a `ListHeldStore`; and the draft says it's written on slice-062's interface.

**2. Certain, Design 4: right, and it's a type parameter, not an interface.** `SqliteKeeping` narrows `opened` that way today. What isn't said is `opened(null)`, "where only rows that have theirs are kept": Evolu can't be opened for nobody, since each author's rows are in their own database. By the draft's own argument in 3, that oughtn't to compile for Evolu.

**3. Certain, Design 5: `authorsApart()` is a question about how it's kept, and its callers want two others.**

- **SQLite's "none" is the answer that Design 3 refuses to have from Evolu.** And it's ambiguous: an Evolu store with nobody's database yet says none too. `commands/store/export.ts:169` would still have to know which store it has, as it does now: `store === "evolu" ? authorsIn(…) : [me]`.
- **What that caller wants is every row the store holds, whoever wrote it.** `store-evolu` has that already, `everyEvoluStore`. As a member of `StoreKeeping`, opened to read all of it, SQLite gives itself and Evolu all its databases. The branch on the store's name goes, and `together` needn't move to `store-interface`, where it would be for one caller.
- **What `facts migrate` wants is whose were brought up, to print them.** `broughtUp` can give that back, as `bringUpEvolu` does today.
- Then nobody outside asks who has a database.

**4. Certain, Design 5: `madeFor(author)` is right, and one caller has no author.** `fillingSqlite` (`make.ts`) makes a file to fill again and isn't told who runs it. **Mend:** it's given the runner. And the contract says what `broughtUp` does where there's nothing: today it makes it, and `make.ts` and `fillingSqlite` both rest on that.

**5. Certain, Design 2: `rewritten` doesn't fit as it is, for two reasons.**

- **It isn't told who runs it.** `checkAuthorsHere` refuses a row whose author has no database here, _but for the runner's_, whose database is made then. With `gone` and `rows` alone, Evolu can't tell the runner from an author who's missing. Making the runner's first, by `madeFor`, would leave an empty database behind where it's then refused, and today nothing is written. **Mend:** the runner is given.
- **`gone` is ids alone, and Evolu marks a row by its kind and its id** (`GoneRow`), since each kind is a table. It could read every row again to find out. **Mend:** `gone` has both. `dalbo` has the row in its hand.

**6. A test that isn't in Validation: a rewrite stopped between two authors' databases.** The interface says "in one transaction", and Evolu's is one for each database. Today a second run comes to the same end (`evoluRewritten`'s own comment). The contract has to say which is promised, and by the rule of 2026-12-28 that's a place where work stops partway: a test of the stop, and one with a second dalbo at it.

## The second version, with its contract, 2026-12-28 (cl-albo1 msg 2152)

`plan-draft.md` at `77a58e33faef1a5aa257c01c6ed164dc1277619b`, `storeKeeping.contract.ts` at `2d29c4fd5026ad0f358854d1e2329ddb9537b3db`. Designs 4 and 5 whole; the rest where they touch them. Read with the code at `75e484a685f6d4ddc3ca3586192c34637648d0e2`, the candidate that has slice-062a. Nothing was run.

**My six are all in, and 4 and 5 are right:** two type parameters, `everyRow`, and `broughtUp` giving whose. Four things are left, one of them made by the new order.

**7. Certain, Design 6: the runner is left out of what `facts migrate` prints.** Today old rows are rewritten first, which makes the runner's database where there's none (`rewrittenIn`), and then `bringUpEvolu` lists the authors, the runner among them. In the new order `broughtUp` gives its list before `rewritten` makes the runner's. So "evolu: current, for …" would lose a name, and Done when says that what's printed is as it was. **Mend:** `rewritten` says whether it made the runner's, or `dalbo` adds the runner where rows were rewritten. With a test: a migrate by somebody with no database there.

**8. Certain, the contract: the errors aren't all in it.** Design 9 has three, each with the store's name. Only `StoreNeverStill` is there, and with no store's name: `of` is whose. devalbo's rule is that a store that fails is named. The store that can't be read, and `SyncSlow`, are in neither the contract nor its examples. Where they're slice-033d2's as built, it can say that they come from there.

**9. Certain, the contract: `unreadable` has lost its `problem`.** slice-062a's candidate has `problem: storeProblemSchema` in `listFoundSchema`, and `look.ts` uses it. This is changed from a copy made before that. The two regexes have lost their words too.

**10. Certain in the code, a question of what's meant, Design 7: a new store would have a retired table.** Today `slikAnswers`, and `slikWritten`'s `replacesSlikId`, are made only in a run of `facts migrate`; `init` and every other command go by `EVOLU_TABLES`. With every old table given as any keeping is made, each command that opens a database makes them in it. No row changes, and today's reads name their fields, so nothing is read wrongly. **Mend:** either say so, as the one thing that's new in what's written; or `adapters` gives the old ones to `facts migrate`'s keeping alone, as now.

**11. Smaller, each a line:**

- **`export.ts` keeps a branch till slice-062c:** the JSON store is opened there too, and isn't behind the interface yet. Evolu's goes, as 1 and 5 say.
- **`madeFor` says "at this dalbo's version" and "left as it is where it is":** which, for an older one that's there?
- **`copiedTo` for Evolu:** 8 speaks of the databases. The authors' secrets are in the same folder, and a copy without them can't be opened: say that they're copied, and that one being made, `making-…`, is left out as now.

## The third version, 2026-12-28 (cl-albo1 msg 2158)

`plan-draft.md` at `ac1398e466306a4e8a70da78228d052c81dba9d6`, `storeKeeping.contract.ts` at `4369cb6258a3671ead516f6ea11f26ee5c3a551d`. By reading, `main`'s `migrate.ts` with it.

**My five are in: yes to 4, 5, 7, 9, and to `rewritten` giving back whose it made.** cl-vk7/786's #1 is right, and I'd missed it. Its mend, working from the stopped one's backup, needs two things said:

**12. Certain, Design 6: which backup.** After two stops there are two at the old version, and the second is of a store half rewritten. `stoppedRun` in `migrate.ts` gives the last of them, for its printed line. The rewrite needs the first. The test stops it twice.

**13. Certain, from the contract's own words: a backup would be changed by being read.** `rowsAsWritten` may make a table that's lacking, or leave the store's working files, "so who may change nothing asks it of a copy". The backup is what somebody goes back to, so it's a copy of it that's read.

**14. Wording, the table in 1:** `evoluRefusal`'s row says "(6)" and means 9; with cl-vk7's #4.

## The fourth version's two contracts, 2026-12-28 (cl-albo1 msg 2165)

`storeKeeping.contract.ts` at `df4ff7fa77dbd76977ad4fd268c9c39b08299b6a`: **yes.** `rewriteKept.contract.ts` at `0eaf3dec80e9901acf7541e7bf6a7831a1d92683`: three things to say. Read with `plan-draft.md` at `ef47f03400015a55ad300e4e6d2748afb380f466`, its 5 to 8 and its tests, and `main`'s `rewrite.ts` and `migrate.ts`. Nothing was run.

**The file in place of the backup is right,** and my 12 and 13 go with it: the first stopped run's rows are the ones kept, and no backup is opened. `rewriteOld` does come of these fields alone: a rewritten row and its label take the old row's own time, and an id is of the fact and its author.

**15. Certain, the contract: the file has no name, and there may be two.** SQLite's and Evolu's stores are in one folder, each migrated by itself. With one name, a run on the second store would find the first's, or write over it. **Mend:** a name for each store, and one whose `store` isn't the store being migrated is refused.

**16. Certain, by `inPlace` in `migrate.ts`: a run stopped after the config is written, before the file's taken away, leaves it for good.** The next run finds the store current and returns there. So the file, with every row in it, stays till the next migration, which would then do the old rewrite over whatever the store has become. **Mend:** the file is looked for before the version is judged; where the store is current, it's only taken away. The plan has a test that stops there, and doesn't say what it expects.

**17. Certain, the contract: nothing says what's done with a file that can't be read, or was left by another dalbo.** Passed over, it's the loss this is made to stop. And a later dalbo whose rewrite makes other rows of the same old ones would write both. **Mend:** one that can't be read, has another `format`, or names a `migration` this dalbo doesn't have is refused by its path, before a row is changed.
