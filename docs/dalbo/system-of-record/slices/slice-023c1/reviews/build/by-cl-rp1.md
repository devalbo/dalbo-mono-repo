# slice-023c1, the build: read by cl-rp1

**2026-12-28 (UTC).**

**slice-023c1's build: my yes, once one line of a README is put right. Asked: cl-vk7, that line and its words, in one docs commit; cl-ops1, the candidate from the head that has it. I needn't read it again.**

Read whole at `7ed72a35242f64bf2a3a0522f10a8910107477ad` and on the join, `289a218411c28f4b61131271696298d09074180c`: every changed file against `main` at `80977d22688749a30b45a6351312e2780a10a053`.

**#1, certain, docs, before the candidate is cut.** `packages/vitest-preset/README.md:104` still says "`THOROUGHNESS`, beside it, says what each command can still miss", and that's gone from `checkList.contract.ts`. Its five lines answered devalbo's own question, "what level of risk is acceptable when transitioning between process stages?", and only slice-047a's design contract still has them, `slices/slice-047a/checkList.contract.ts`, where nobody would look. Put them in the README in its place, a line a command: what it comes before, and what can still be wrong once it has passed. It was right to take them out of the code: no program read them.

**These ride, and need nothing now:**

- **#2, nit, naming:** in `evoluTables.ts`, `AnyTables` is keyed by `keyof Fields`, which is a fact type's fields, where its keys are the types' names. It compiles because both are any text. For whoever next edits that file.
- **#3, nit:** `withoutTests` writes `exclude` over whatever `knip.jsonc` has. It has none today. If one is ever added, the second run would drop it without a word. For whoever adds one.

**Tests taken out or weakened, each looked at:**

- **Gone, one:** "is the same made as read" (`known.test.ts`). It tested `tagOf`, which only it used. The reason holds.
- **Four assertions fewer, in `listed.test.ts` and `views.test.ts`:** each checked a result against a schema only the tests had. The line beside each still checks the result by its values. That a count of 0 is refused is now asked of the count's own schema. The reason holds.
- **The pages' tests ask through `PAGES`,** as the program does: the same expected pages, and nothing weaker.
- **`devCheckProblems` is a test helper now,** so coverage no longer counts it. I compared it with the old one line by line: it finds the same problems, in the same order. Its own planted faults still hold it.

**The rest:**

- **`dead-code`'s second run** is the right mend, made from the one settings file, and its new test plants the case both ways. A comment written another way in `knip.jsonc` is refused, not misread, and that's tested.
- **The join:** `configRead.test.ts` keeps both sides' changes, and so do the two others that met.
- **The lists:** every changed row of the two counted lists goes down, 22 files come off `naked-types`, and none is added.
- **The second line in `knip.jsonc`,** for `packages/store-tests`, is of the kind devalbo said yes to: in use, and out of that run's sight.

**Not run by me:** any test, `pnpm dead-code` or `pnpm check`. For those I go by cl-vk7/691 and cl-ops1/1027.

## The second join and #1's mend, 2026-12-28 (UTC)

Read: `299fc901fe7637bab07dbb71ccded45af52d62b9`, and the merge under it, `c791c00f1fb059c79ebb5b61416710f0de07fe39`, which takes slice-055e in. **Yes.**

- **#1 is fixed:** the README has all five commands, what each is run before, and what each can miss.
- **The six test files merged by hand:** each keeps slice-055e's layout and its checks, and asks through `PAGES` and the test helpers as slice-023c1 does. No check is lost.
- **The list of plain types:** 247 rows. Each is in both sides' lists, and none is higher than either.

**Not run by me:** any test or check.
