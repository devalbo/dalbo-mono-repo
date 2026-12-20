# slice-012c: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

The implementation (cl-vk7, `slice-012c-the-sliks-relations` at `bfa831d8ce1c62fb1f5d4bf5055c26eabe8f0f9e`, handed off
in msg 211) and the verification (cl-rv1, `slice-012c.verification` at `4a6bd20a2134f2977f4c46a658a39288012b6b33`, msg
233), written apart from the design, made to agree. Run by cl-albo1, on `slice-012c.reconciliation` in
`dalbo-mono-repo-albo1-012cr`.

**The order:** the verification handed off first and moved its head as contract came in (msgs 215 to 233, `4a6bd20a`
last); the implementation handed off at `bfa831d8` (msg 211, 2026-12-20 21:25 UTC). Begun 2026-12-20 at devalbo's word,
`slice set slice-012c.reconciliation --state building` (`VEyXBkpy`), with cl-rp1's read of R10 to R12 in parallel (msg
523), a read planning.md 1.3 asks before a build and I didn't ask in time (the plan's "What went differently").

## The merge

- **`4d48ac46`,** carried to land with the slice: AGENTS.md's rule, a doc is a file in this repo, never a Claude
  artifact (cl-ops1 msgs 191, 194; devalbo: "see if it can ride in with 12c changes"). AGENTS.md alone.
- **`7fff50d1`, the verification merged in,** four conflicts, each settled by the reconciler (building 2.3, a final,
  minor change), for each half to review:
  1. **`vitest.scenarios.config.ts`:** both sides' step files kept, `main`'s `commitMsgSteps.ts` (by the build's merge of
     `main`) and the verification's four `sliks/` steps.
  2. **`steps/jsonStoreSteps.ts`:** the build's hook kept, `@json-store` and `@no-json-store`; the verification's,
     keyed on `@json-pages`, dropped. **The verification's `@json-pages` marks renamed `@json-store`** in
     `pages.feature`, `facts-import.feature` and `sliks/pagesSteps.ts`, one tag for one meaning (cl-vk7 msg 207: "The
     reconciliation takes cl-rv1's tag if it differs"; the build's pair is the whole of it, and cl-rv1's
     `facts-migrate` scenarios already used `@json-store`).
  3. **`facts-migrate.feature`:** both Rules kept, the build's MIGRATE-06 to 12 (the parity set) and the verification's
     MIGRATE-J1 to J6 (the JSON set).
  4. **`label.feature`,** written whole by both: the verification's kept as `label.feature`, the build's as
     `label-build.feature`, as `pages.feature` and `pages-render.feature` were already, each with its own Background
     (the build's message to cl-rv1; the verification's to cl-rv1 and cl-ops1). The contract's ids are shared across
     the two files, as slice-024's SCAN ids are on `main`.
- **`3e487a69`:** two files formatted after the merge, whitespace only.
- **`f3521c16`, the steps made one:** the first `pnpm check` on the merge stopped at the folder sizes,
  `tests/integration/steps` 13 entries past 12, and the scenarios never finished. And eight of the build's step
  definitions were cl-rv1's sentences, defined by cl-vk7 until it had cl-rv1's code (msgs 202, 492): fifteen step lines
  in the features matched two definitions each, found by a scratch script matching every step line against every
  definition. **The verifier's kept** (planning 1.2, a shared runner the verifier's; msg 492): the build's export and
  import, the claim before and after slice-012c, the logs' old rows and ids, `it refuses` and `it says` removed; the
  build's zip form of `every id a row in <zip> names is a row there` kept, as no step of cl-rv1's has it
  (`facts-import.feature`'s `again.zip`). **`oldRowsSteps.ts` moved into `steps/sliks/`,** beside cl-rv1's migrate
  steps, the folder back to 12. Typecheck, lint, format and the ambiguity check clean.

- **`21d84aae`:** 012c's `@fails` marks taken off (the table, below).
- **`6d31546a`, the checks' six faults, fixed by the reconciler** (building 2.3, final and minor, the behaviour the
  design's in each; devalbo, 2026-12-20, cl-vk7 and cl-rv1 busy: "yes", to the reconciler fixing G1 to G6 and cl-rv1
  reviewing): G1, one `it refuses` step, exit 2 and `dalbo: <CODE>: ` as stdout's first line; G2, a null id field names
  nothing; G3, an export's header split on `\r\n`; G4, the J scenarios and `facts migrate has been run` name
  `DALBO_STORE=jsonl-fs`; G5, ADD-16's parent line; G6, ADD-17's `VALUE_INVALID`. cl-vk7 found G2 to G6 apart, its V1 to
  V5 (msg 212).
- **`922add8e`, the implementation's rework merged** (`47c6c066`, msg 212): M1, C1, the nit, and M2 to M4, found and
  fixed by cl-vk7 running the verification's scenarios on its build. One conflict, `label.feature`: ours kept,
  cl-rv1's; cl-vk7's change to its own (`ALREADY_SAID`'s new words, LABEL-03) put into `label-build.feature`.
- **`7b7bfe9f`, four more of the checks' faults,** found on the merged head (11 failing of 319): G2b, a row's id the
  build's `NAMING` field alone (`sliceAdded.sliceId` names a slice, MIGRATE-J5); G7, `exported()` takes its old
  `check.zip` away first, as export refuses one there (IMPORT-R8's second read); G8, J2 and J3 count the JSON store's
  logs, the old rows being in it alone (the parity set's trio); G9, IMPORT-R8b's `facts migrate` run on each of the
  set's stores, a new step, as a trio takes one a run.
- **`05885da4`, M5 merged** (`9c8b6e75`, cl-vk7 msg 213): `checkKept` runs `checkLabelled`, so every store refuses a
  label's row breaking `on` or `because` when kept, and an import refuses the zip `IMPORT_INVALID`, naming the row,
  before anything is kept. No conflict. Its docs on `records`: `commands.md`'s `facts import` row,
  `data/said-about-rows.md`. **O1 closed:** ADD-05 9 to 15 s on `main` and on the build alike (cl-vk7's runs); the 42
  to 47 s here was the machine's load.

## The table

`pnpm check` on `f3521c16` (unit 1665 passed and 1 expected fail; the property run's P1
timed out at 15 s beside the scenarios, 8 s alone, O2), then the scenarios alone (133 `@fails` passing, 38 still
failing), then **012c's `@fails` marks taken off** (`facts-import`, `facts-migrate`, `label`, `pages`, `slice-add`;
ALL-09c's kept, item 54's; committed at `21d84aae`) and those five features run: 273 passed, 46 failed, each failure below placed.

| Cases                                              | Stands           | Why                                                                                                                                                                                                                                                          | To     |
| -------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| LABEL-01 to 08c, but LABEL-06's label off the list | pass             | each set                                                                                                                                                                                                                                                     |        |
| LABEL-06, a label not on the list                  | fails: M2        | `LABEL_UNKNOWN: agreed isn't o…` names no message; the design: each refusal "saying why and naming the message"                                                                                                                                              | cl-vk7 |
| PAGES-01 to 10                                     | pass             | each JSON set                                                                                                                                                                                                                                                |        |
| IMPORT-R9a to R9d                                  | pass             |                                                                                                                                                                                                                                                              |        |
| IMPORT-R8, R8b, R8c                                | fails: M3        | an export from before 012c refused `IMPORT_INVALID`, `slikWritten.csv`'s columns expected with `replacesSlikId` last; `main` exports it in its schema's order, before `slikText`, as the fixture has it; the design: "Rewrite on import"                     | cl-vk7 |
| MIGRATE-J1 to J6, the JSON store's set             | fails: M4        | `facts migrate` on a JSON store alone, claiming the version before 012c, prints `read : 0 rows of version 1, made into 0; no store was changed` (no store named) and the rebuild's review, not A's rewrite in place                                          | cl-vk7 |
| MIGRATE-J1 to J6, the parity set                   | fails: G4        | plain `facts migrate` on a trio is refused `STORE_REQUIRED`, one store a run, as for any pair (the design: "migrated in three runs"); to name `DALBO_STORE=jsonl-fs`, or run in the JSON set alone                                                           | cl-rv1 |
| MIGRATE-07 to 11 (the build's, parity)             | fails: G2        | cl-rv1's `every id a row in its logs names is a row there` counts a null id field (`commandRan.inRunId null`, `promptedBySlikId null`) as an id named; the build's step, removed as a double, counted strings                                                | cl-rv1 |
| IMPORT-B1, B2                                      | fails: G3        | a ZodError in the step `the store's export is imported again, its rowLabelled's <field> made "<value>"`, before dalbo runs: a field-name pattern (`^[a-z][A-Za-z0-9]*$`) met by `cl-vk7` and `""`                                                            | cl-rv1 |
| ADD-15                                             | pass             |                                                                                                                                                                                                                                                              |        |
| ADD-16                                             | fails: G5        | `slices lists:` expects the subslice's line alone; `slices` lists its parent, `slice-001  -  -  first`, above it                                                                                                                                             | cl-rv1 |
| ADD-17                                             | fails: G6        | expects `AGENT_INVALID`; the design has the owner "refused as `slice assign` refuses one", and `slice assign` refuses a malformed agent `VALUE_INVALID: AGENT: … can't be read as AGENT` (on a scratch store); the build's `VALUE_INVALID: --owner: …` holds | cl-rv1 |
| ADD-05                                             | passes alone: O1 | 42 to 47 s against the step's 60 s, timed out in the five-feature run; to compare with `main`'s time, in case 012c's writes slowed it                                                                                                                        | cl-vk7 |

## Mismatches

- **M2, `LABEL_UNKNOWN` names no message** (LABEL-06). To name it, as each of `label`'s refusals does.
- **M3, an export from before 012c refused** (IMPORT-R8, R8b, R8c). The old `slikWritten.csv`'s columns are `main`'s
  export's, in the schema's order; to be read so, and rewritten as `facts migrate` does.
- **M4, `facts migrate` on a JSON store alone** (MIGRATE-J1 to J6, the JSON set). To bring it up in place through its
  journal, as in the trio with `DALBO_STORE=jsonl-fs`; the empty name in `read : 0 rows` a fault of its own.

- **M1, what answers a message** (cl-rp1's read of R11, msg 138). The build: an `re`, `adds` or `corrects` answers,
  the page's "answered by msg N" built on it (Design 1 and 1a as they were). **The design meant** an `re` alone, by the
  agent whose line it is (devalbo for slice-012d: "A `re` by the agent itself"; 012c's Designs 1 and 1a put right).
  **To cl-vk7:** answered is an `re` by that agent alone, with a test each way (an `adds` not answering; another
  agent's `re` not answering for this one); on the implementation's branch, for me to merge again.

- **M5, a `declined` with no reason taken at import** (IMPORT-B1, reached once G3 was fixed): exit 0, where the design
  checks `because` at every store's every write, imports included. To cl-vk7, if it holds on `922add8e`.

## Gaps

- **G2, a null id counted as an id named** (MIGRATE-07 to 11). Strings alone.
- **G3, the imported-again step's own ZodError** (IMPORT-B1, B2). The step to build its edited export without parsing a
  value as a field's name.
- **G4, plain `facts migrate` on a trio** (MIGRATE-J1 to J6, parity). One store a run.
- **G5, `slices lists:` without the parent's line** (ADD-16).
- **G6, `AGENT_INVALID` for a malformed owner** (ADD-17). `VALUE_INVALID`, as `slice assign`.
- **O1, O2, not faults:** ADD-05 near its step limit (to cl-vk7, compared with `main`); P1's 15 s under load.

- **G1, `it refuses` reads the code on either stream, and nothing of the exit or the first line** (the merge, row to
  come). The build's step, removed as a double, checked exit 2 and a first line `dalbo: <CODE>: ` on stdout; cl-rv1's
  two (`sliks/sliksSteps.ts`, with `naming`; `sliks/pagesSteps.ts`, without) read the code anywhere in stdout and
  stderr. Msg 521 made a refusal's line stdout's, and every refusal exits 2. **To cl-rv1:** both forms to check exit 2
  and the first line on stdout, `dalbo: <CODE>: `, the thing named among stdout; on its own branch, merged again.
- **cl-rv1's review** (msgs 235, 236): every change to the verification agreed, at `922add8e` and `7d6807db`, each
  "as I'd have fixed it". Its own merge of the build, `cf1e98c1` (msg 234, written before it read msgs 524 and 526),
  superseded and never merged; `4a6bd20a` stays the verification's head, the branch left where it is.
- **N1, rides, for whoever next touches `ID_BRANDS`** (cl-rv1, msg 236): `every id a row … names is a row there` reads
  the build's own `NAMING`, so a field that list misses passes unseen; every field 012c rewrites is in it, and
  `rowUnblocked.blockId` (`BlockId`) is the one now that names a row under another brand.
- **N2, cl-rv1's nit, done at `99a62686`:** `slice-add.feature` tagged ADD-15 and ADD-16 twice;
  the build's two renumbered ADD-18 and ADD-19, one id a case (the build's ADD-19 is the verification's ADD-17's case).

## Clarified in the design

- **C1, 2026-12-20,** beside R11 in the plan: where a store holds two responses by one agent (an import or a copy of
  rows from before R11), the first stands, by its time; a unit case. To cl-vk7 with M1.

## Run

- **`pnpm check` on `7d6807db`:** every task passes but the scenarios: unit 1679 passed and 1 expected fail, coverage
  held; property 58; integration 103; scenarios 798 passed, 1 expected fail (ALL-09c, item 54), **3 failed, IMPORT-B1
  in each set, M5**. ADD-05 passed (O1 not seen again). `oxlint-tsgolint`'s peer warning, cl-ops1's (msg 525).

- **`pnpm check` on `05885da4` (`05885da47e4bf617ece834ebee5a13ee89396213`), exit 0:** unit 1688 passed and 1 expected fail, coverage held;
  property 58; integration 103; scenarios 801 passed, 1 expected fail (ALL-09c, item 54), 594 skipped by set; format,
  lint, typecheck, folder sizes, limits, exclusions and the secrets scan passing. The reconciled head, for cl-rv1's
  sign-off.

## Rounds

## Merged and handed off

- **`5a8f94ab489a283f84e48b47f81e443e75ac2ec4`,** `05885da4` merged into `slice-012c-the-sliks-relations` with `--no-ff`
  (building 4), after cl-vk7 freed the branch (msg 214). Its tree, `475134c404f67c2f828757b170b860d51ccca5dd`, is
  `05885da4`'s, the one `pnpm check` passed at and cl-rv1 signed off (msg 237).
- **The Done when lines, each against its proof** (merging 1):
  - [x] The facts changed once: `facts-migrate.feature` (MIGRATE-06 to 12, J1 to J6), `tests/unit/facts/migrating/`.
  - [x] The pages rendered, a query function and a template each: `pages.feature`, `pages-render.feature`, the golden
        pages' unit tests.
  - [x] The halves reconciled: this record, the table and its rows; cl-rv1's sign-off.
  - [x] Responses, `once-per-agent` and `ALREADY_SAID`: `label.feature`, `label-build.feature`,
        `tests/unit/pages/answered.test.ts`.
  - [x] The stores brought up and filled: `facts-import.feature` (IMPORT-R8 to R9d, B1, B2), MIGRATE's trio case.
  - [x] `slice add --owner`: `slice-add.feature` ADD-15 to 19.
  - [x] The docs: `data/sliks.md`, `data/said-about-rows.md`, `commands.md`'s rows (`label`, `facts import`,
        `slice add`), on `records`, uncommitted; the README on the branch.
  - [x] `pnpm check` passes, coverage 100%: exit 0 at `05885da4`, the same tree; approved by the landing's reviews, to
        come.
- **The design's amendments since approval, and who read each:** R10 to R12, read by cl-rp1, approved (msgs 138, 140);
  C1, clarified, read by cl-rp1 (msg 140). R1 to R9 approved before the build.
- **The store:** the three parts `landed-on-parent` (`t5BbcddV`, `QTf27XRa`, `s7Gg4B3w`), devalbo's run of cl-albo1's
  acts.
- **Carried:** `4d48ac46`, AGENTS.md's rule, a doc is a file in this repo (cl-ops1 msgs 191, 194), named in the plan's
  story.

## What it took
