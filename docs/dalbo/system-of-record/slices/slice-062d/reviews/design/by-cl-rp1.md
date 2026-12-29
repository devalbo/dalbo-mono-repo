# slice-062d's first draft, by cl-rp1

Read 2026-12-28 (UTC), for what cl-albo1/2185 asked: the six scenarios, Design 3, and `quickpickle`. `plan-draft.md` at `7bae05cb3eaa511fe8c427af47056011da546284`, `guarantees.contract.ts` at `6705bc96ab608330fc4a4af436b0472f7653c8bb`, `every-store.feature` at `34ebda2c8a75ff2c03291061a2418e80c8fbbbce`. By reading, and quickpickle 1.12.0's own source; nothing was run.

**Someone new could follow them. Yes to the six and Design 3, once the finds are in.**

1. **Certain, design: a failure wouldn't say which store.** quickpickle gives each row of an outline the outline's title, its `<…>` filled in (`renderScenario` in `dist/index.esm.js`). With none in the title, all four rows have one name, in the run and in `pnpm tests:list`, and a store that's gone from a table isn't seen by title. **Mend:** `<store>: ` before the words, and `GUARANTEE_NOT_IN_FULL` compares what comes after it.
2. **Certain, scenario: `copied-whole` can pass having tried nothing.** A copy made before the first write, or after the last, has "both slices of each write, or neither". **Mend:** the `Given` has some writes done already, and a `Then` says that the other wrote before the copy and after it. The same goes for `one-moment`, when it's written. The plan's Validation asks this of two at once and of one killed, and not of these.
3. **Certain, scenario: `kept-whole` doesn't say that it's killed at several places,** nor that some left the write there and some didn't. Design 8 and the Validation have both. The page is what people read, so it says them: "killed at <places> places".
4. **Likely, design: nothing is said of a store whose making is stopped partway.** `made-once` has two at once and nobody killed, and `kept-whole` is of a write. devalbo's rule is that where work can stop partway, it's tried. Either `made-once` says it's left out, or a killed maker is tried, and the next dalbo makes the store.
5. **Certain, wording: "a fact the store has to refuse"** leaves someone new asking which. Name one.
6. **Certain, against the guide:** `gherkin.md`'s rule 9 has a row's `id` as a table's first column, and `@slice:` and `@test-id:` on each scenario. `also-in:` needs those ids. And rule 2 has steps literal enough to run by hand, which steps through an interface can't be: its new line should say that a guarantee's are the exception, and why.
7. **Nit: `others-seen` has two actions in its `When`** (rule 1). The first's write is a `Given`, and the second's look the `When`.

**`quickpickle` 1.12.0 in `packages/store-tests`: approved by me,** as a dev dependency. It's the version `dalbo` and `lint` have, for the same use, so the lock file gains a row and nothing new comes in. `dalbo-store-interface` there too: it's what the tests are of.

**Right as it is:** the title being the guarantee's own words, so there's one page and no short name to look up; and the map before any scenario.

# slice-062d's fourth draft, by cl-rp1

Read 2026-12-29 (UTC), for cl-albo1/2304: only what's new since the third. `plan-draft.md` at `9bb96ab1fa67cfb213cf1adb62778272debcc967`. Read: `devParityStore.ts`, all of `facts/parity/`, `adapters/parity.ts`, and Evolu's store and writer, on `main` at `a3ebef87e`. **Tried, on real stores on disk, by a script of 28 cases since taken out:** each of the three stores by itself and the four sets. quickpickle 1.12.0's own source, for how it runs a file.

**Not yet: holding the stores together to this is right, and five things in it have to change first.**

1. **Certain, design, blocks: `kept-as-given` isn't kept by Evolu, nor by any set with Evolu in it.** Agent-a's store was given a row of agent-b's to keep. SQLite, the JSON store and those two together took it. Evolu refused it, "agent-a's Evolu database keeps only their own rows", and so did the three sets that have Evolu, with nothing written in any store. It's meant, by `checkOwn` in `evoluStore.ts`, so the third draft's words were wrong too, and I passed them. **Mend:** "a fact brought from another store, given to its author's own store, keeps…", and what it leaves out says that Evolu refuses another author's row and the other two take it. That's also a difference that whoever copies has to know about, so it belongs in `no-store-known.idea.md`.
2. **Certain, design, blocks: `together-or-told` is true after a stop, and its scenario would never stop in the places that matter.** I put each set by hand as a stop would leave it: the JSON store alone, Evolu alone, or both of them without SQLite. Each time a list, and a command that reads and then writes, was told of every store that lacked it. No process was really killed. But Design 8's three places are before the write, once a journal is seen to grow, and after it's answered. None is sure to fall between two stores, so all three can end with the stores the same, and nothing told. **Mend:** for the sets, the places are once the first store has the write and the next hasn't, and once every store but SQLite has it. The Validation asks that at least one try left the stores apart.
3. **Certain, design, blocks: a kill isn't the only thing that leaves them apart.** A command that writes under `exclusive` and then fails has SQLite's write undone, and the other stores keep theirs. In the three sets with SQLite the next list was told that SQLite lacks it. `devParityStore`'s own comment names another: SQLite's COMMIT failing after the others have stored. **Mend:** "If a write is stopped partway, by a kill or a failure…", with a row for the command that fails. `refused-changes-nothing`, for the sets, leaves out both.
4. **Certain, scenario, blocks: one row a set can't say which of its stores was in trouble.** `refused-changes-nothing`, `waits-then-says` and `trouble-names-the-store` each depend on that.
   - **Refused:** `STORE-02`'s slice with an empty name is refused before any store has written, so nothing is there to undo. For a set, the refusal has to come from the last store asked. A fact over Evolu's `maxMutationSize` should do it, and I haven't tried that one; another author's row did it above, and left all of them empty.
   - **Held:** in eight of the nine cases, a store held by another dalbo made the set wait, say `StoreLocked`, and write nothing. **In SQLite with Evolu, Evolu held by itself didn't:** the write went through, since that pair takes SQLite's lock and not the folder's. Two dalbos with the same set always meet at SQLite's, so the scenario's other dalbo has the same set open. **Question:** does any command open Evolu alone in a repo that has the pair, as a copy might? Then the two don't wait for each other.
   - **Mend:** for the last two, a row for each store of each set: nine and not four.
5. **Certain, design, blocks: 9 workers don't help one feature file.** A file is one worker's, and quickpickle runs its rows one after another but where they're tagged `@concurrent`. In the last daily, the store tests with a second process took about 1 to 1.6 s each, and the shared ones about 0.3 to 0.7 s. **So, as an estimate and not measured, 120 rows take one and a half to two minutes in one file,** over your minute. **Mend:** a file for each of 2's four tables, on every store, on disk, what some offer, and together. That's still a page each, and four can run at once.

**Smaller:**

6. **Certain, plan: step 6's last sentence can't come true.** `pnpm dead-code` also lists what only tests use, so a name that the scenarios use is still in it; and an unused type that stays in its contract, as `KeepingIn` in `storeKeeping.contract.ts`, is too. Say which it may still name.
7. **Likely, scenario: the steps read and write by `readThenWrite`, as a command does,** and never by a list inside `exclusive`. In a set, a list that finds a gap there waits for the very lock it's under, and would hang. By reading `looks.ts`; not tried.
8. **Wording: "a command can't tell which it has"** says more than these thirteen can. "As far as these guarantees go" is so.

**Your four:** 1, eleven of the twelve hold as far as I tried or read, and `kept-as-given` doesn't. 2, true, by 2 and 3 above. 3, step 6 is right but for its last sentence. 4, the rows aren't too many; one file is.

**Which of the twelve I tried:** `kept-as-given`, `refused-changes-nothing` and `waits-then-says`. The other nine are by reading.

# slice-062d's fifth draft, by cl-rp1

Read 2026-12-29 (UTC), for cl-albo1/2317: the mends alone. `plan-draft.md` at `8d91bc323c5a301bbe134faa2b234eabc80f23e6`; `plan-check` passes it. Read beside it: `parity/writes.ts`, `devParityStore.ts`, the JSON store's and Evolu's writers, and the facts' brands, on `main` at `a3ebef87e`. Nothing new was run: what's said to be tried is from the fourth draft's trial.

**Yes, once #1's words are in. All eight are mended, and I needn't read it again.**

1. **Certain, design, blocks: no fact is over Evolu's `maxMutationSize`, so that can't be the refusal. The suggestion was mine, and it was wrong.** The longest text a fact has is a message's, 64,000 characters (`SlikFreeText`), so at most some 192,000 bytes, and Evolu's limit is 640,000. **What does it is another author's row, given to be kept.** Evolu is asked last and refuses it, after SQLite and the JSON store have taken it. Tried in the three sets with Evolu: each was refused, and every store was left empty.
   - **SQLite with the JSON store has no such row.** The JSON store is asked last there, and refuses no fact by itself: all it throws is of its files. So that set's row is the JSON store broken, with SQLite left as it was, which `trouble-names-the-store` has already if its `Then` says so.
   - **Mend:** `refused-changes-nothing` has three rows for the sets, by another author's row kept; and `trouble-names-the-store`'s say that the stores that weren't broken are as they were.
