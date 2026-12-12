# slice-003a1's verification: what shows it holds as the design says

Template: verification, version 5, 2026-12-11T16:45Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the plan's design alone (Goal, Done when, Design and contracts in
`docs/dalbo/plans/slice-003a1-own-stores.md`), as approved at `a75a22d`, and the code as it is
there. Written on `slice-003a1.verification` before `slice-003a1.implementation`, or any message
about it, was read (`docs/guide/processes/planning.md` on `records`, 2.2). What cl-albo1's msg 79
said of the builder's first step is set aside here, beyond what Design 3 itself says.

Each check is numbered (V1, V2, …), names the design section and done-when line it holds to, and
says whose it is: **unit** (the build's own tests, at 100%), **contract** (the contract suite,
`tests/helpers/factStoreContract.ts`, run against every store), **feature** (a scenario in
`docs/dalbo/features/`, run by `pnpm check` in each set it's tagged for), or **by hand**.

## Questions for devalbo, before the build

Found while writing it; each changes what a check can show, so it's asked, not assumed.

- **Q1. Item 56's scenarios can't run in `pnpm check` yet.** Done when 4 and 5 ask for a scenario in
  each set, and the one command that writes more than one fact is `slice start` (`slice add` and
  `slice set` write one, `signing.ts:222`, `sliceSet.ts:130`). Every `slice start` scenario that
  gets past its refusals asks git (`whereWorkStarts`, `hashOf`), so it's tagged `@e2e`
  (`START-30`, `START-11`), and `vitest.config.ts` skips `@e2e` until slice-002e: written and
  silently not run, a brittleness smell. **Recommended:** the scenarios written, tagged `@e2e`,
  so they run when 002e does; the same cases as unit tests now, through the fake, in each store
  kind (V12, V13); and run by hand once in each set in a scratch clone, as slice-002a's validation
  was, by cl-rv1 (V19). Otherwise: a scenario route that needs no git, which would be a design
  change.
- **Q2. In the SQLite set, item 56's scenario meets item 54.** Making SQLite's file read-only, then
  writable, crashes the next command (ALL-09c, tagged `@fails` for backlog item 54). So "made
  writable, run again, it finishes" fails in the SQLite set until 54 is built. **Recommended:** the
  SQLite set's scenario tagged `@fails` with ALL-09c, naming item 54, and Done when 4 ticked for the
  Evolu and parity sets, the SQLite one moved to item 54; or item 54 taken into this slice.
- **Q3. A re-run of a start that finished.** Design 5 takes a held start as the re-run's own when the
  same author gives the same `branch`, `onto`, `plan`, `planBlob` and `from`; "anyone else, or any
  field different: refused `SLICE_STARTED`, as now". It doesn't say what the same start, by the same
  author, does when nothing was missing: START-11 and `sliceStart.test.ts:177` run exactly that and
  expect `SLICE_STARTED`; under the match it would be taken as its own, find nothing to write, and
  meet the plan already in the working copy (`PLAN_EXISTS`) or the branch made (`BRANCH_EXISTS`).
  **Recommended:** a start whose facts are whole and whose plan is in the working copy is refused
  `SLICE_STARTED` as now, so START-11 stands; only a start with something missing (a fact, or the
  plan file) is finished. V14 is written to that; another answer changes it.

## Made at 3.2, after reading the implementation

Everything above and below this section was written apart, at `1468e57`. What follows was made at
the reconciliation ([planning](../../../../guide/processes/planning.md) 3.2; `reconciliation.md`
on `records`), after reading cl-vk7's `implementation.md` at `ec64699`, and where it differs from a
check, it's what holds. The checks it changes say so.

- **A1, devalbo's D1** (Q1, M3): "yes": item 56's and the plan write's scenarios written `@e2e`,
  two scenarios in three sets, six runs; the same cases as unit tests now, in each store kind
  (`sqlite`, `evolu`, `parity` under the fake); the six run by hand once by cl-rv1 (V19). V12 and
  V13 as written.
- **A2, devalbo's D2** (Q2): "@fails, ticked elsewhere": the SQLite set's item-56 scenario tagged
  `@fails`, naming item 54; Done when 4 ticked for the Evolu and parity sets, the SQLite case moved
  to item 54. V19's SQLite run of item 56 is run and its failure recorded, not counted against the
  sign-off. The plan write's scenario (V13) has no read-only store, so it runs in all three.
- **A3, devalbo's D3** (Q3, M4): "Refused as now": V14 as written; START-11 and
  `sliceStart.test.ts:177` stand. The implementation's chosen 9 takes the same start, nothing
  missing, as its own; V14 holds it to D3, so chosen 9 changes, cl-vk7's to say how.
- **A4, M2, agreed:** V9's database failure is made either way, the trigger in the author's Evolu
  database (chosen 7), or, if Evolu's worker won't fire it, the Evolu folder read-only; the test
  says which ran. The trigger is the stronger: it fails the batch partway, after some upserts were
  applied, so it's what shows the transaction rolls back. If the fallback is what runs, that's
  said in the verification record as a difference, and V9 still holds.
- **A5, M1, either way:** V4's "calls a store implementation" means a store's functions and its
  opening, never its error types. A command or CLI module may import an error class a store throws
  (`StoreParityError` today; `CommitFailed` if `refusalOf` reads it), or get it as a
  `StoreWriteError`; either is the store speaking through `FactStore` (the planner's reading of
  Design 1). V4's check, built or by `grep`, allows imports of a store module's error classes
  alone; anything else from `sqliteStore.ts`, `evoluStore.ts`, `devParityStore.ts` in `src/commands`
  or `src/cli` fails it. Whichever cl-vk7 builds, V4 holds.
- **A6, new from the implementation, V15:** chosen 8 has the world pass `DALBO_STORE=<kind>` to
  every command unless the scenario sets it, and step 5 adds an `@parity` scenario for the default.
  In the parity set that would run with `DALBO_STORE=parity`, which can't fail if the default
  changes: a test that couldn't fail. So the default's scenario runs with `DALBO_STORE` unset, by
  the world leaving it out in that scenario (a step saying so, or the parity set passing none), and
  is shown failing once by `storeKindOf` returning `sqlite` when unset. To cl-vk7.
- **A7, new from the implementation, V2:** chosen 8's `@parity` list is wider than V2's (it adds
  `ALL-09a` to `ALL-09c`, `ALL-16`, `ALL-17`, `ALL-18`). V2 holds to the implementation's list, each
  `@parity` scenario saying in its steps which store it's about, as chosen 8 has it; and a
  scenario not tagged `@parity` passes in all three sets.
- **A8, new from the implementation, what it changes that it didn't say:** added to that section's
  list, to look for at the sign-off: `Written` gains `ids` (chosen 4) and `ParityParts.sqlite` takes
  a `SqliteStore` (chosen 2), so every caller of `devParityStore(` changes; the SQLite store's
  connection may set `PRAGMA foreign_keys = ON` (step 1), said to change nothing else, which the
  sign-off checks by the migrations' tables having no foreign keys; `PLAN_WRITE_FAILED`'s words
  (V18); every write line in the features becoming `to {{store}}`.
- **What I read and didn't change:** the rest of chosen 1 to 9 and steps 1 to 6 match the checks as
  written: the savepoint (V5), `writeHeld` and the hold (V10), the size check (V8), `batches` (V6),
  `refusing` replacing the fake's per-call `failAfter` for the contract (G1 is cl-vk7's to close
  for `fakeContext.ts`), the three projects and the folder check (V1, V3).

## Made at 3.3, after the crossed reviews

Made after cl-vk7's review of this file at `516e41a` (cl-vk7 msg 24,
`slices/slice-003a1/reviews/plan/by-cl-vk7.md` on `records`) and my review of its implementation,
taken in at `6506cd2` (cl-vk7 msg 25). Where it differs from a check, it's what holds.

- **B1, cl-vk7's finding 1, the tests missed, each extended:**
  - `tests/unit/facts/devParityStore.test.ts:103` "says which store refused a write": under the
    hold, Evolu refusing leaves SQLite holding none (V10's first case, unit).
  - `tests/helpers/sliceStarting.ts:30–34`: takes `failAtFact` in place of `failAfter`, through to
    the fake (V7, V12).
  - `tests/unit/adapters/facts.test.ts:70` "opens parity over both, through parityOver": the pair
    opened through `Facts.openSqlite` (A8).
  - `tests/unit/adapters/timings.test.ts:46`: `writeHeld` timed beside `write` (A8).
- **B2, cl-vk7's finding 2, V14 checks the field:** G2 is taken (`implementation.md`, chosen 9),
  so each of V14's refused cases (another author; `branch`, `onto`, `plan`, `planBlob`, `from` each
  different) checks the refusal names the first that differs, and the whole start's refusal says
  it's whole (unit). V14's note on the smell is closed by this, not left to the sign-off.
- **B3, cl-vk7's finding 3, V2's red run named:** `ALL-14a` (`slices` while SQLite holds a fact
  Evolu doesn't): its `@parity` tag removed, it runs in the SQLite set, lists the slices and doesn't
  print `STORE_PARITY`, so it's red. Not `ALL-15a`, `ALL-16` or `ALL-17`, which pass outside parity
  too.
- **B4, cl-vk7's finding 4, two refusals' words checked**, under "The commands":
  - **V20.** Evolu's size check before the first upsert (chosen 5): the refusal names the fact's
    type, its id's start, its size and `maxMutationSize` (unit, `evoluStore.test.ts`, beside V8).
  - **V21.** A COMMIT failing in SQLite alone (`CommitFailed`, `heldBy: null`): "they weren't
    written: run it again" (unit, `storeAccess.test.ts` or `signing.test.ts`).
- **B5, from my review's finding 1, V10 through `exclusive`:** V10's second case (SQLite's commit
  failing after Evolu stored) is checked both ways, as `implementation.md` step 4 now has it:
  outside the lock through `writeHeld`, and through `exclusive`, as every command writes, the
  refusal naming `facts copy` (`heldBy: "evolu"`, `signing.test.ts`); and through `exclusive` with
  Evolu having refused, `heldBy: null`, run it again. The `exclusive` case is the one a command
  meets, so it's the one shown failing once: the pair's `exclusive` without its `evoluStored` flag
  says "run it again", red.
- **B6, from my review's finding 2, V14's matched re-run:** a matched re-run whose plan file is
  there with the held `planBlob` keeps it and finishes what's missing; with other text, `PLAN_EXISTS`;
  with its branch made, git's commands asked with `made: true` (unit, `sliceStart.test.ts`).

## Acceptance criteria

The plan's Done when, each with the checks that show it.

1. **Each store's set its own project, a failure naming its store, each asserting the store kind it
   opened; command logic through `FactStore` alone, 100% unit covered; each store 100% covered**
   (Design 1): V1, V2, V3, V4.
2. **SQLite all or none under `exclusive`** (Design 3, the first step): V5.
3. **A contract every store passes, `batches` declared and held** (Design 3, 4): V6, V7, V8, V9,
   V10, V11.
4. **Item 56 closed: in each set, a store made read-only, `slice start` refused with nothing
   written; made writable, run again, it finishes** (Design 4): V12, V19; the SQLite set as Q2
   says.
5. **A `PLAN_WRITE_FAILED` start finished by a re-run, a scenario in each set** (Design 5): V13,
   V14, V19.
6. **The default stays the pair** (Design 2): V15.
7. **cl-rv1 approves:** the sign-off, after everything below.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and
changes (Design 1: "this can be 100% unit tested and must be"); behaviours below marked **unit**
are theirs to show, never extra tests beside them. Coverage is read across the projects together,
as the plan's Timings says, since SQLite-only code doesn't run in the Evolu set. Past them:

- **Contract:** the one suite every store runs (`memory`, `sqlite`, `evolu`, `DevParityStore`),
  gaining all or none and `batches` (V6 to V11). A store is a new combination of the one
  interface, so this is where interchangeability shows.
- **Integration (the features, in three sets):** the wiring of `DALBO_STORE` to a project, and each
  command's contract against each store alone (V1, V2). No logic tested again.
- **Misbehaviour:** a store made read-only, as the features already do (V12), and the fault hooks
  in the contract suite (V5, V8, V10).
- **Property:** none. All or none is one law, but its cases are few and named (which fact refused,
  which store); listing them beats generating them.
- **Conformance:** none. No wire format changes here; that's 003a2.
- **Browser:** none; dalbo is a CLI.
- **Repo:** none new. The features read the repo's plan template as they do now.
- **e2e:** `slice start`'s scenarios for item 56 and the plan's re-run, tagged `@e2e`, run by hand
  once (V19) until slice-002e runs them (Q1).

## The tests already in the area, read

- **Replaced:**
  - `tests/unit/commands/sliceStartPart.test.ts`: pins `partRefusal`'s words ("written: …; not
    written: …", "running it again won't finish it: a part-written write is backlog item 56"),
    which Design 3 removes. Its "SQLite refusing its first, run it again, and it finishes" case
    stays, moved or kept, as V12's unit half. The three partway cases become "nothing written"
    (V12); the "Evolu refusing a planned slice's one fact" case becomes the pair's hold (V10).
  - `tests/unit/commands/signing.test.ts:72` "stops at the first fact a store refuses, the ones
    before it written": the opposite of all or none; becomes "a refused write keeps none of them"
    (V7).
  - `docs/dalbo/features/common.feature` Rule "Refused, what one store took kept" and ALL-09a:
    under the pair's hold, Evolu refusing leaves SQLite without the fact, so ALL-09a's
    "sqlite took them, so copying them to evolu completes the write" and its counts (SQLite 2,
    Evolu 1) no longer hold; it becomes "they weren't written: run it again", SQLite 1, Evolu 1, and
    a scenario following that advice (V10). The Rule's paragraph on a command "refused partway"
    goes with `partRefusal`.
- **Extended:**
  - `tests/helpers/factStoreContract.ts`: gains the all-or-none cases and `batches` (V6 to V11);
    run as now by `memoryStore.test.ts`, `sqliteStore.test.ts`, `evoluStore.test.ts`,
    `devParityStore.test.ts`.
  - `tests/unit/facts/sqliteStore.test.ts:98` "keeps nothing it wrote when its body throws": the
    body that throws is covered; V5 adds the body that returns after a refused write, the case
    Design 3 names.
  - `tests/unit/commands/storeAccess.test.ts:161` `writeTo`: its Evolu row keeps the `facts copy`
    advice only for the pair's failed commit after Evolu stored (V10).
  - `tests/unit/commands/sliceStart.test.ts:88` "refuses, the start recorded, when the plan can't be
    written": gains the re-run that writes the plan (V13); `:168` gains the re-run's match, each
    way (V14).
  - `tests/helpers/fakeContext.ts` (`failing`, `failAfter`, `failTimes`): today it fails a whole
    `write` call, by count of calls. With one write a command, "fails after n writes" no longer
    means "the nth fact": V7's unit half needs it to fail the nth fact of one write, and the memory
    stores under it to keep none of that write, or it's a fake answering what no store now does.
  - `vitest.config.ts`: the one `features` project becomes three (V1); `moon.yml`'s `coverage`
    inputs stay as they are, the features folder already among them.
  - `tests/integration/steps.ts:55–66`, the read-only steps: leveraged by V12 in every set.
- **Leveraged as they are:**
  - `tests/unit/commands/storeChoice.test.ts:48` "is parity unless DALBO_STORE says": V15.
  - `tests/integration/bin.test.ts`, "runs validation's commands" with no `DALBO_STORE`: the
    binary's default (V15); "stores that differ" and "facts copy": the pair's own, unchanged.
  - `tests/unit/facts/devParityStore.test.ts` "on the real stores": parity's gaps, unchanged.
  - `tests/unit/facts/waitFor.test.ts` `settlesBatch`: the last upsert settles the batch, and hears
    a database failure of any (notes.md, "Every callback hears the batch's outcome"): V9 relies on
    it.
  - `tests/unit/cli/mainWrites.test.ts:82` "a plan that can't be written": stdout and stderr apart,
    as V13's re-run needs the plan's text kept.
  - `docs/dalbo/features/facts-copy.feature`, `ALL-14*`, `ALL-15*`: parity's own (Design 1: "runs
    in parity alone"); V2 tags them.
- **To read, at the sign-off:** every test and fixture that matches `partRefusal`, `partly`,
  `failAfter`, `item 56`, `written: `, `not written`, `DALBO_STORE`, `project`, each kept or
  changed.

## The schemas (the unit tests')

- **`FactStore.batches`** (Design 3): `"all-or-none" | "completable"`, declared once on each store,
  never per write. `memory`, `sqlite`, `evolu`: `"all-or-none"`; `DevParityStore`:
  `"completable"`. The unit tests show each store's value; the type allows no other.

## 1. The sets, a project each (Design 1)

- **V1. Three projects, a failure naming its store** (feature). `pnpm check` runs the features as
  three vitest projects, one per `DALBO_STORE` (`sqlite`, `evolu`, `parity`), each named for its
  store. Shown by `pnpm check`'s output listing each project's scenarios apart, and failing once:
  a scenario broken in one store alone (say, Evolu's write made to drop a field) fails in that
  project, and its name says the store.
- **V2. Parity's own scenarios in parity alone** (feature; amended at 3.3, B3). `STORE_PARITY` and `facts copy`
  (`facts-copy.feature`, `ALL-14*`, and `ALL-15*`, which reads each store alone by design) are
  tagged and run only in the parity project; every other scenario runs in all three. Shown by the
  counts of scenarios run per project, and by removing the tag once: the scenario then fails in
  the `sqlite` or `evolu` project.
- **V3. Each set asserts the store kind it opened** (feature; cl-rp1's 5a). A set whose
  `DALBO_STORE` doesn't reach the binary would run the pair three times and pass. Shown failing
  once: the `sqlite` project run with `DALBO_STORE` dropped from what it passes the binary fails,
  saying it opened `parity`, not `sqlite`. How it's asserted (the store's files present, dalbo's
  timings' store lines, or another) is the builder's.
- **V4. Command logic through `FactStore` alone; coverage at 100%** (unit, and the check; amended at 3.2, A5).
  - `pnpm check`'s coverage at 100%, nothing added to `coverage.exclude` or `/* v8 ignore */` to get
    there, across the projects together.
  - No command or CLI code (`src/commands`, `src/cli`) calls a store implementation; they reach the
    facts through `FactStore` (and `ctx.facts.open`). Shown by a check that fails on such an import,
    or, if none is built, read at the sign-off by `grep` over `src/commands` and `src/cli` for
    `sqliteStore`, `evoluStore`, `devParityStore`. Today `storeAccess.ts` imports
    `StoreParityError` from `devParityStore.ts`, an error type, not a call: whether that's allowed
    is for the build to say, and V4 holds to what it says.

## 3. All or none: a command's facts, one batch (Design 3)

- **V5. SQLite all or none under `exclusive`** (contract; Done when 2; the first step). Through
  `store.exclusive`, a write of several facts, a fault hook refusing the second, the body returning
  (not throwing) as `signAndWriteWith`'s does; then `list` holds none of them, and the store takes
  a write after. Shown failing once against `sqliteStore.ts` as it is at `a75a22d`, where
  `exclusive` commits the first (`:106`, `:117`), before it's fixed: the test is committed and seen
  red first, or its red run named in the verification record.
- **V6. `batches` declared and held** (contract). Each store declares its `batches`; the suite
  holds an `"all-or-none"` store to V7 and a `"completable"` one to V10's commit gap. Shown failing
  once: a store declared `"all-or-none"` whose write keeps a part.
- **V7. One write a command; a refused write keeps none** (unit, contract; Design 3: "`writeAll`
  calls `writeTo` once"). `signAndWriteWith` asks the store for one `write` with all a command's
  facts (a unit test counting the store's `write` calls: one, for `slice start`'s two facts), and
  a store refusing its nth fact leaves none of the command's facts, in every store kind under the
  fake (`sqlite`, `evolu`, `parity`). `partRefusal` is gone: no "written: …; not written: …" in
  `src/` (the sign-off's `grep`).
- **V8. Evolu alone: refused at the call, nothing stored** (contract; Design 3, "Evolu alone").
  A batch whose nth fact Evolu would refuse before batching, real, no hook: a fact over
  `maxMutationSize` (640,000 bytes; a name that long parses, as the schemas aren't bounded until
  003a2). Then: refused, and `list` holds none of the batch, the facts before it included. Shown
  failing once against `writerOver` at `a75a22d`, which upserts the first before the throw.
- **V9. Evolu alone: a database failure while the batch commits, nothing stored** (contract; amended at 3.2, A4). Real,
  no hook: the author's Evolu database made read-only, as ALL-09a does. Then: refused, the refusal
  heard (`settlesBatch`), none stored. Shown failing once by having only the first upsert settle
  the batch.
- **V10. The pair: all or none, held open; completable only after a failed commit** (amended at 3.3, B5; contract,
  unit, feature; Design 3, "The pair").
  - Evolu refusing under the hold (V8's or V9's way): SQLite holds none of the facts, Evolu none;
    the refusal says they weren't written, run it again. (contract)
  - SQLite's commit failing after Evolu stored (a fault hook): Evolu holds them, SQLite doesn't;
    the refusal says `facts copy` completes it; `facts copy` then copies them; parity lists.
    (contract)
  - ALL-09a, as the Rule's change says: Evolu read-only, `slice add` refused "they weren't
    written: run it again", SQLite 1 and Evolu 1; then made writable and run again, it's added,
    both 2 (the Gherkin guide's rule 11). (feature, parity set)
  - The pair holds no lock longer than today: under `signAndWriteWith`, SQLite's lock is already
    held through Evolu's write (`signing.ts:164`, `devParityStore.ts:108`). The plan's Timings
    measures a write before and after; not a check of mine.
- **V11. The in-memory store held to the same contract** (contract). `memory` runs every case
  above that it can (all or none by its fault hook), so the unit tests' stores don't promise what
  the real ones don't, nor the reverse.
- **`facts copy` completable, the readers optimistic:** no change, no check (Design 3: "Note it,
  no change"; "The principle is this slice's; the work isn't"). The sign-off confirms `factsCopy.ts`
  is unchanged but for what V10 needs.

## 4 and 5. Testing it, and item 56 closed (Design 4, 5)

- **V12. Item 56: refused with nothing written; made writable, run again, it finishes** (unit
  now; feature `@e2e` per Q1; Done when 4). In each store kind:
  - `sqlite`: the SQLite file read-only (Q2); `evolu`: the Evolu folder read-only; `parity`: the
    Evolu folder read-only.
  - `slice start` of a slice with no state (two facts): refused `STORE_WRITE_FAILED`, "they weren't
    written: run it again", `nothing was written`; then writable, the same start run again: started,
    the stores holding one `sliceStarted` and one `planned`, the plan in the working copy.
  - The unit half through the fake now (`sliceStartPart.test.ts`'s cases, in each kind); the
    scenario written in `slice-start.feature`, tagged `@e2e`, one per set or an outline.
- **V13. `PLAN_WRITE_FAILED`, finished by a re-run** (unit now; feature `@e2e` per Q1; Done when 5).
  The plans folder read-only: refused `PLAN_WRITE_FAILED`, the facts held, the plan on stdout
  (START-30 as it is). Then writable, the same start run again: the plan written, no fact written
  twice (`the stores hold 1 sliceStarted facts`), git's commands printed, exit 0. In each set. The
  refusal's advice changes to say so: today it says "save it there; `pnpm dalbo slices` then gives
  the git commands" (`slicePlan.ts:142`); whatever it says, the scenario follows it.
- **V14. The re-run's match: by slice and author, every field** (unit; Design 5, as Q3 answers; D3 at 3.2, A3; at 3.3, B2, B6).
  A held start taken as the re-run's own only when the same author gives the same `branch`, `onto`,
  `plan`, `planBlob` and `from`. Refused `SLICE_STARTED`, nothing written, for each of: another
  author; each field different in turn (five cases, an `it.each`); and, if Q3 is answered as
  recommended, the same start with nothing missing (START-11, kept). A `--title` start run again on
  another UTC day drafts another date, so another `planBlob`: refused. That's as designed; the
  sign-off notes whether the refusal says which field differed, since "started already" alone
  doesn't say why a re-run wasn't taken (a brittleness smell, below).

## 2. The default (Design 2)

- **V15. Unset `DALBO_STORE` opens the pair** (unit, leveraged; Done when 6; amended at 3.2, A6). `storeChoice.test.ts:48`
  as it is, and `bin.test.ts` "runs validation's commands" with no `DALBO_STORE`, printing "to
  sqlite and evolu". If the parity project sets `DALBO_STORE=parity` explicitly, these two stay
  the proof of the default; shown failing once by `storeKindOf` returning `sqlite` when unset.

## The commands

No command's usage changes (`texts/usage.txt` unchanged: the sign-off diffs it). What they print
changes in three places, each a scenario's or unit test's words:

- **V16.** `partRefusal`'s words gone (V7).
- **V17.** The pair's Evolu refusal: "they weren't written: run it again", not "sqlite took them"
  (V10); the `facts copy` advice only for the failed commit after Evolu stored.
- **V18.** `PLAN_WRITE_FAILED`'s advice, if it now says to run the start again (V13).
- **V20, V21.** Evolu's size refusal's words, and SQLite's failed COMMIT alone's (made at 3.3, B4).

## By hand, once

- **V19. Item 56 and the plan's re-run, in each set, by cl-rv1** (Q1). In a scratch clone and a
  scratch store (`TEST_DALBO_STORE_DIR`), for `DALBO_STORE` `sqlite`, `evolu` and unset: V12's and
  V13's scenarios' commands pasted and each `Then` read. The log kept with the sign-off, in
  `slices/slice-003a1/reviews/sign-off/` on `records`. Never required (devalbo, 2026-12-10), and
  asked for here because no check in `pnpm check` runs them until slice-002e.

## What it changes that it didn't say

Read at the sign-off from the whole change against the plan's "Affects" line. Expected from the
design, each to be listed in the hand-off and the daily:

- **ALL-09a's words and counts** (V10, V17): anyone reading the features, and the user guide's
  pages that quote them.
- **The features' one project becomes three:** anyone running `vitest --project features`
  (scripts, a clanker's habit, `docs/dalbo/features/README.md`) gets nothing; `pnpm check` runs
  three times as many scenarios, longer (the plan's Timings).
- **`FactStore` gains `batches`:** every implementation must declare it. In this repo only; the
  working copy site-devalbo.com runs (`dalbo-full-2026-12-05`) isn't this code.
- **`partly` on `CommandError`** (`result.ts:50`): still used by `writeTo`'s Evolu case, or gone
  with `partRefusal`; either way said.
- None else expected; anything else found is a point at the sign-off.

## The sniff test, run by its writer

Against the smells in `docs/guide/concepts.md` ("Smell, and its types") on `records`, brittleness
first:

- **Silent skip** (brittleness, silent): `@e2e` scenarios are written and not run; item 56's would
  join them unnoticed. Q1, and V19 until 002e.
- **A set that isn't the store it says** (brittleness, silent): V3.
- **A re-run refused without saying why** (brittleness, loud but surprising): V14's note.
- **A fake answering what the real thing never would**: the fake's `failAfter` counting `write`
  calls once a command makes one (the "Extended" list, `fakeContext.ts`); V11.
- **Anchored validation** (process): written before the implementation was read; msg 79's first
  step set aside. Its hand-off commit shows when.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it
  checks is broken (named in the verification record, with the run).
- Nothing regressed: the search above ("To read, at the sign-off") with what matched run; the
  head's `pnpm check`; at the candidate, the full check.
- The e2e: V12's and V13's scenarios, `@e2e`, named in the closeout as run by hand (V19), not in
  `pnpm check`, until slice-002e; never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by cl-rv1, naming each run, in
  `docs/dalbo/system-of-record/slices/slice-003a1/reviews/sign-off/` on `records`.
