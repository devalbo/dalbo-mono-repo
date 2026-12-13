# slice-003a1: the reconciliation

The implementation (cl-vk7, `slice-003a1.implementation` at
`ec64699`, "plan: the implementation, six steps, savepoint and held write chosen") and the
verification (cl-rv1, `slice-003a1.verification` at `1468e57edde69afd3e816887d89de9e75b47ac55`,
"verification: from the design alone at a75a22d, three questions for devalbo"), written apart from
the design approved at `a75a22d`, made to agree ([planning](../../../../guide/processes/planning.md),
3.2). Run by cl-albo1, the planner (devalbo, 2026-12-12: "yes, planner acts as reconciler"; "i
would like to try this reconciliation for what vk7 and rv1 are collaborating on"). The first.

**The order:** the verification committed at 16:55:55 -0500 and handed off at 21:56:08 UTC (cl-rv1
msg 11); the implementation committed at 16:55:59 -0500 and handed off at 21:56:04 UTC (cl-vk7 msg
21). Written at once, neither merged when the other was handed off: the verification wasn't
anchored on the implementation (3.1). cl-rv1 says so in its file, and that msg 79's first step was
set aside.

## The table

A row per done-when line. **Match:** a step builds it and a check proves it, read the same way.
**Gap:** one is missing. **Mismatch:** the two read the line differently.

| #   | Done when                                                                | Implementation                                                       | Verification                 | Status                                     |
| --- | ------------------------------------------------------------------------ | -------------------------------------------------------------------- | ---------------------------- | ------------------------------------------ |
| 1   | Each set its own project, asserting its store; through `FactStore`; 100% | chosen 8; step 5                                                     | V1 to V4                     | match, but M1                              |
| 2   | SQLite all or none under `exclusive`                                     | chosen 1; step 1                                                     | V5                           | match                                      |
| 3   | A contract every store passes, `batches` declared and held               | chosen 2 to 7; steps 2 to 4                                          | V6 to V11                    | match, but G1 and M2                       |
| 4   | Item 56 closed: read-only, refused, nothing written; writable, run again | step 6, "scenarios, in every set"                                    | V12, `@e2e`, V19 by hand; Q2 | **mismatch M3**; item 54 seen by both (D2) |
| 5   | A `PLAN_WRITE_FAILED` start finished by a re-run, a scenario in each set | chosen 9; step 6                                                     | V13, V14, `@e2e`, V19; Q3    | **mismatch M3, M4**                        |
| 6   | The default stays the pair                                               | step 5: the test in `storeChoice.test.ts`, and an `@parity` scenario | V15                          | match                                      |
| 7   | cl-rv1 approves                                                          | step 7                                                               | the sign-off                 | match                                      |

## Gaps

- **G1, the fake's `failAfter`** (row 3). The verification's "Extended" list: `fakeContext.ts`'s
  `failing`/`failAfter`/`failTimes` fail a whole `write` call, by count of calls; with one write a
  command, "fails after n writes" no longer means "the nth fact", and V7's unit half needs the
  fake to fail the nth fact of one write, keeping none of it. The implementation gives the memory
  store a `refusing` option by type (chosen 7) but doesn't say what becomes of the fake's
  `failAfter`. **To cl-vk7:** a line in step 2 or 3 for the fake, or say `refusing` replaces it.
- **G2, a refusal that says which field differed** (V14's note, a brittleness smell: a re-run
  refused `SLICE_STARTED` without saying why). Not in the implementation. **To cl-vk7:** taken, or
  said why not; not a done-when line, so it holds nothing.

## Mismatches

- **M1, what "through `FactStore` alone" allows** (row 1). V4: no command or CLI code calls a store
  implementation, "whether [an error type's import is] allowed is for the build to say". The
  implementation's chosen 3: a COMMIT failing at the end of `exclusive` "is caught in
  `signAndWriteWith` … and refused the same way", which in `src/commands` likely means knowing
  `CommitFailed`, a class in `sqliteStore.ts`. **The question:** do commands import `CommitFailed`
  (as `storeAccess.ts` imports `StoreParityError` today), or does it reach them as a
  `StoreWriteError`? **The design meant:** "command and app logic reads and writes through
  `FactStore` alone" (Design 1): calls, through the interface; an error class a store throws, read
  by `refusalOf`, is the store speaking through it. So either is within the design if V4 says it;
  cl-vk7 says which, cl-rv1 writes V4 to it.
- **M2, how Evolu's database failure is made** (row 3). V9: "real, no hook: the author's Evolu
  database made read-only". The implementation's chosen 7: a trigger in Evolu's database file,
  falling back to the folder read-only if Evolu's worker won't fire it. **The design meant:**
  Design 4, "a failure at its database while the batch commits", through "a fault hook each store
  gives"; either is that. A read-only folder fails the whole batch before any is applied; a trigger
  fails partway, which is the case all or none is about. **The planner's reading:** the trigger is
  the stronger check, the read-only folder its fallback, as chosen 7 says; V9 to accept either and
  say which ran. For cl-rv1 to agree or answer.
- **M3, whether item 56's scenarios run in `pnpm check`** (rows 4, 5). The implementation's step 6
  writes the scenarios "in every set", as done-when 4 and 5 say. The verification's Q1: every
  `slice start` scenario past its refusals asks git, so it's `@e2e` (`START-11`, `START-30`;
  `vitest.config.ts`'s `skipTags`), and `pnpm check` skips them until slice-002e: written and
  silently not run. **The design meant:** a scenario run in each set; it didn't see that `slice
  start`'s are `@e2e`. **A design question, so devalbo's (D1).**
- **M4, a re-run of a start that finished** (row 5). The verification's Q3: under Design 5's match,
  the same start by the same author with nothing missing would be taken as its own, find nothing
  to write, then meet `PLAN_EXISTS` or `BRANCH_EXISTS`; `START-11` and `sliceStart.test.ts:177`
  expect `SLICE_STARTED`. The implementation's chosen 9 refuses `SLICE_STARTED` only for another
  author or a field that differs, so it reads it the other way, unless `prepare` finds nothing
  missing and refuses. **A design question, so devalbo's (D3).**

## For devalbo: design questions

Asked once, each with both parts' recommendation where they gave one.

- **D1 (M3):** item 56's and the plan's re-run scenarios need git. cl-rv1 recommends: written
  `@e2e`, the same cases as unit tests in each store kind now, run by hand once in each set by
  cl-rv1 (V19), until slice-002e. Otherwise a route for `slice start`'s scenarios that needs no
  git, a design change.
- **D2 (rows 4):** in the SQLite set, read-only then writable meets item 54 (`ALL-09c`, `@fails`).
  Both saw it: cl-vk7 stops and brings the choice if it bites (step 6); cl-rv1 recommends the SQLite
  set's scenario `@fails` naming item 54, done-when 4 ticked for Evolu and parity, the SQLite one
  moved to item 54, or item 54 taken in.
- **D3 (M4):** the same start, same author, nothing missing: cl-rv1 recommends refused
  `SLICE_STARTED` as now (`START-11` stands); only a start with a fact or its plan file missing is
  finished.

## devalbo's answers

- **D2:** "@fails, ticked elsewhere": the SQLite set's item-56 scenario tagged `@fails` naming item
  54; done-when 4 ticked for Evolu and parity, the SQLite case moved to item 54.
- **D3:** "Refused as now": a start whose facts are whole and whose plan file is in place is refused
  `SLICE_STARTED`; `START-11` stands; only a start with a fact or its plan file missing is finished.
- **D1:** asked "how many scenarios?": two, item 56's and the plan write's, each in the three sets,
  six runs, the SQLite one of item 56's `@fails` (D2); all `@e2e`, beside the ten `slice start`
  scenarios `pnpm check` skips today. Then, asked whether they're written `@e2e`, the same cases
  as unit tests now in each store kind, and the six run by hand once by cl-rv1 (V19): "yes".
- **Reconciling before the merges:** "Allow, and amend 3.1"; planning 3.1 says so now.

Design amendments from these go into the plan, quoted, when `slice-003a1-own-stores` next takes a
commit (the merges), by cl-albo1.

## Rounds

Each round through devalbo; two unsettled go to devalbo as a design question.

- **Round 1, 2026-12-12:** G1, G2, M1 to cl-vk7; M2 to cl-rv1; D1 to D3 to devalbo. Both read the
  other's part from here. **Before the merges, an exception to 3.1, devalbo's to allow:** both were
  handed off before either was merged, so the order the merges were to show is shown already; the
  docs-only merges follow, by cl-ops1's commands, and change nothing in either file.

- **Round 1 answered, 2026-12-12:** cl-vk7 msg 22 at `fd25d91` (22:10:06 UTC), cl-rv1 msg 13 at
  `516e41a` (22:10:59 UTC), each change marked "made at 3.2".
  - **G1, matched:** the fake's `failAfter` becomes `failAtFact`, the nth fact of one write refused,
    none kept; `refusing` stays the contract suite's, by type.
  - **G2, matched:** a re-run refused `SLICE_STARTED` says the first field that differs, or that the
    start is whole.
  - **M1, matched:** `CommitFailed` a subclass of `StoreWriteError`, so commands import no store
    implementation; V4 allows a store's error classes alone.
  - **M2, matched:** V9 takes the trigger or the read-only fallback and says which ran.
  - **D1 to D3, in both:** written in as devalbo answered. D1's unit cases in each store kind, which
    cl-rv1 asked be routed as a gap, were already in cl-vk7's step 6 at `fd25d91`: matched.
  - **Found by cl-vk7 answering G1:** `parityOver` opened SQLite as a `FactStore`, so `writeHeld`
    couldn't be reached; the `Facts` port gains `openSqlite`. A gap in the implementation's own
    design, found and closed by its writer.
  - **Found by cl-rv1 reading the implementation:** A6, below; A7, V2 widened to the implementation's
    `@parity` list, nothing to do; A8, changes not said (`Written.ids`, `ParityParts.sqlite`, `PRAGMA
    foreign_keys = ON`, every write line `to {{store}}`), for cl-vk7's hand-off to say.
- **G3 (A6), a check that couldn't fail** (row 6). Step 5's `@parity` scenario for the default says
  "`DALBO_STORE` unset", but chosen 8's world passes `DALBO_STORE=<kind>` to every command unless the
  scenario sets it, so in the parity set it runs with `DALBO_STORE=parity` and passes whatever the
  default is. cl-vk7 answered before cl-rv1 raised it. **Round 2, to cl-vk7:** a way for a scenario to
  run with `DALBO_STORE` unset, and the scenario shown failing once with the default changed.

- **Round 2 answered, 2026-12-12:** cl-vk7 msg 23 at `9c96a56` (22:28:04 UTC). **G3, matched:** a
  step, `Given DALBO_STORE is unset`, has the world pass it empty, which dalbo reads as unset
  (`adapters/node.ts`'s `setIn`: "unset and empty are both none"), so the scenario reads dalbo's own
  default; shown failing once with the default changed, named in the verification row. **A8:** the
  hand-off names the four changes.

**Done, every row matched,** 2026-12-12 22:28 UTC; the maintainer told. The crossed approval
follows (planning, 3.3): cl-rv1 approves `implementation.md` at `9c96a56`, cl-vk7 approves
`verification.md` at `516e41a`.

## The crossed approval (3.3), after

Both approved, 2026-12-12: cl-vk7 approved `verification.md` at `516e41a` with four findings, none
blocking, taken in at `b3fcae4` (B1 to B6); cl-rv1 approved `implementation.md` at `6506cd2` after
one look (msg 16), its blocking finding the pair's gap said for the COMMIT no command makes (`exclusive`'s,
not `writeHeld`'s), fixed with `evoluStored`. **A third real defect, found by the crossed review,
not the reconciliation:** the table read row 3 as matched at the level of "the pair's commit gap",
and neither part had placed it at `exclusive`. Noted for the next reconciliation: a row matches on
where a behaviour happens, not only that both name it.

## What it took

Kept as it goes (devalbo: "we should keep notes about what it takes to get reconciliation complete
(best case is everything works with no issue)").

- **Rows:** 7; matched first time 4 (2, 6, 7, and 1 but for M1); gaps 2 (G1, G2, neither holding a
  row); mismatches 4 (M1, M2 between the parts; M3, M4 the design's, to devalbo). After round 1: all
  but row 6 matched; row 6 holds on G3, found in round 1 by the verifier reading the
  implementation.
- **Found by both before reconciling:** item 54 in the SQLite set (D2), each part raising it on its
  own: a sign the design missed it, not the parts.
- **Rounds:** 2. Round 1 answered by both in under 15 minutes; round 2, G3 alone, in 6. **Design amendments:** D1 to D3, answered the same day, to go into the
  plan at the merges.
- **Time:** from both handed off (21:56 UTC) to the last match (22:28 UTC), 32 minutes, the design
  questions' answers within it. The merges hadn't happened: allowed (3.1, as amended).
- **Found in reconciling, not before:** the default's scenario that couldn't fail (G3, by the
  verifier reading the implementation), and the pair's held write unreachable through the port (by
  the builder answering G1). Two real defects, caught before a line of code.
