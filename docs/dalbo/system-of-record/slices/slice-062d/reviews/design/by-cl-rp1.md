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
