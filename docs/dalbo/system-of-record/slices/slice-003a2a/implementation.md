# slice-003a2a's implementation: how the design is built

Template: implementation, version 4, 2026-12-13T14:33Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the design is built: the design is the pages in `docs/guide/data/` and `docs/dalbo/system-of-record/slices/slice-003a2a/migration.md`, read on `records` on 2026-12-14 at 00:24 UTC, changes not yet committed there included, with the fields cl-albo1 msg 188
names; then Designs 1 to 11 of `docs/dalbo/plans/slice-003a2a-facts.md` at `1c4bb33`, where the pages don't say otherwise. Written on `slice-003a2a.implementation`, docs only. The build is on `slice-003a2a-facts`, once
both plans are reconciled and slice-003a2d and slice-014 have reached that branch through `slice-003a2-format-release`. The code was read at slice-003a2d's `94b1088`, which has both.

What was **tried** was run on 2026-12-14 on scratch stores, deleted after, on Node 26.14.0. Today's values were read from scratch copies of the shared store's SQLite file and the archive's, deleted after; no Evolu
database of the shared store was opened or copied. I haven't read `slice-003a2a.verification`.

## Aligned with the code at hand

- **Soul:** principal of `dalbo`; concerned with `contracts`, `docs` and `system-of-record`. Held to: Node and Evolu behind their fences; every string and number branded, never cast; coverage 100% from the unit
  tests; no test runs real git; a fact never changed; a store gone wrong restarted, never patched; each step's docs with it; a scenario's words the command's contract, cl-rv1's to agree.
- **Capability:** nothing the work needs that I can't do on scratch stores. The shared store's export and migration are devalbo's; the rehearsal on a copy is cl-rv1's.
- **Understanding,** where the design changes the code:
  - **Every store works an id out again at each write** (`withIds` in `sqliteStore.ts` and `evoluWriter.ts`), and `facts import` drops the zip's `id` column (`importRows.ts`). Carried ids need a second way
    to write (chosen 2), for import, migrate and `facts copy` alike.
  - **`slice start` run again remakes its facts at the held time and relies on their ids being the same** (`againOf`, `factsFor`). A migrated row keeps an id worked out the old way, without its author, so a start
    run again after the migration would write each fact twice. It has to look for the held rows instead (part 5).
  - **SQLite's CHECK holds the list of states today** (`columns.ts`, `oneOf`); no store parses a fact before writing it.
  - **`bringUp` migrates a store's file in place.** This release's migration drops version 1's tables, so run in place it would lose every fact (chosen 5).
  - **Evolu can do it in one process. Tried:** an author's version-1 database read with the old schema, then a new folder's written with a new schema as the same author; both right. An integer comes back a
    number. A raw `true` throws inside Evolu, so booleans are 0 and 1 there.
  - **A rule across fields, in zod. Tried:** a strict object with `.refine` keeps its `shape`, and the rule, when a `type` is added by `safeExtend`, and goes in a discriminated union. Its JSON Schema leaves the rule out.
  - **dalbo's own id is Evolu's. Tried** on a text beyond ASCII: the first 16 bytes of Web Crypto's SHA-256, base64url, are what `createIdFromString` gives.

## Asked of the slice owner

**All eight answered by cl-albo1, 2026-12-14, as I'd build them** (`reconciliation.md` at `bcb727a`, which has the words): the older zip is refused; on 8, whoever merges `main` in keeps `main`'s items 80 and 81, and gives this branch's two the next free
numbers, 82 and 83 (cl-albo1 msg 197). They're kept below as they were asked.

What the design leaves out, or says two ways. Each has what I'd build unless told otherwise, so the reconciliation needn't wait; none is built before it's answered.

1. **`slice add --plan <path>` has nowhere to go:** `sliceAdded` has no plan, and the catalog still lists the option. **I'd take it out,** refused with what to do: a slice's plan is recorded by `slice start`.
2. **`repoId` under `TEST_DALBO_STORE_DIR`** is null today, since git is never asked there, and every row now needs one. **I'd use `000000000000`** there, for rows alone.
3. **What's in the defaults dalbo ships for stages and measures:** the README says there is one for each repo list, and the pages give the labels' alone. **I'd ship** the labels as the page has them, version 1's six states,
   and no stage or measure until slice-003a4 and slice-013b bring theirs, so a write of one is refused, saying the list is empty. `line-<n>` is taken as a stage on any run, as `runs.md` says.
4. **How a person says the classified rows are right** is in no command's contract. **I'd have `facts migrate` stop after the review table and go on with `--reviewed <hash>`** (chosen 5).
5. **An older zip given to `facts import`** (cl-rp1's finding 1 on slice-003a2d, cl-ops1 msg 53): import says it takes one from "this dalbo or an older one". `checkedZip` passes any migration dalbo knows, but `rowsOf`
   wants exactly today's kinds and columns, so this slice's dalbo would refuse a version-1 zip, and in words that don't say why. Either:
   - **refused, with its own words: what I'd build.** `IMPORT_OLDER` names the migration the zip was written at, and says to import it with a dalbo at that version, then bring the store up with `facts migrate`. The export and import
     features and the README then promise "this dalbo's version" alone. `slice-003a2d`'s `landing.md` names `main`'s commit that wrote the shared store's zip, the one to import it with;
   - **or read, by classifying it inside import.** It would make new rows nobody had reviewed, and a second way to migrate to keep right.

   `migration.md`'s "the way back is the same commands" then needs: of the dalbo that wrote the zip. Part 7 tries it whole, on a scratch store: a version-1 zip refused by this dalbo, imported by one from before, migrated by this one.

6. **`facts export`'s and `facts import`'s line counts every kind,** which is 36 now. **I'd name only those with rows,** as `exported 33 sliceAdded, 25 sliceStateSet to …`, and "no rows" for none. It changes EXPORT-01, IMPORT-01.
7. **Done when's "every row's `repoId`"** against the page's "unless an id in it already says which repo". **I'd follow the page:** 19 kinds have it, 17 don't (below). A `SliceId` isn't a row's id and says no repo, so a row with only that has it.
8. **Notes nobody has taken up:** the slice's plan still says "35 kinds" and names `formats.md` for the fields (Design 1), and its Done when for `sliceUpdate` says nothing of notes that fit no label (chosen 6). **And two backlog numbers clash:** this branch's items 80 and 81
   (`1c4bb33`) are other items on `main`, so the merge needs two of them renumbered, and what cites them with them.

## What the design left to me, chosen, and why

1. **One list of kinds, the rest derived.** `FACTS` keeps its name and shape, 36 strict objects, in a folder by page. The tables of both stores, the CSV columns, `RowKind`, the JSON Schemas and `ANY_FACT` come from it, so a kind added in
   one place and not another doesn't compile, or fails a test over every kind. `repoId` is on: the six of a slice, the four of plans and work, `mergeRequested`, `candidateProposed`, `runStarted`, `slikWritten`, `commandRan`, `workSpent`,
   `measured`, `repoNamed`, `agentAdded`.

2. **Two ways to write, one contract.** `write(facts)` is for a fact happening now: checked by its schema, its lists and its maximums, then its id worked out, with its author. `keep(rows)` is for rows that have an id and an author already: checked
   by schema, ids taken as given, lists not checked, since they may have changed since. SQLite keeps any author's; Evolu refuses a row that isn't its own author's. `facts copy`, `facts import` and `facts migrate` use `keep`, nothing
   else does. Either way all or none, and a row whose id is held is left alone. **Why not one `write` with an optional id:** a command could then give one.

3. **The id:** SHA-256's first 16 bytes over RFC 8785 JSON of `{ type, author, …fields }`, by Web Crypto. `signing.ts` needs the ids it wrote; it takes them from the write's answer, in the order given, so no command works one out.
   Ids are worked out before a write's transaction, and nothing is awaited between its inserts.

4. **What a schema holds, and what only a write checks:**
   - **In the schema, always:** kinds of field, maximums, dalbo's own lists, and the rules across fields, below.
   - **At `write` only:** a repo's lists. The field's schema is the well-formed word (`Label`, `SliceState`, `StageName`, `MeasureName`); the known set is a `z.enum` made from the list given to the store when it's opened, and a word not in it is
     refused `VALUE_UNKNOWN`, naming those that are. No file is read in this slice; the defaults are passed.
   - **The rules across fields,** each a `.refine` with its own words and test: exactly one of `checkRunId` and `noCheckRunReason`; a `…Blob` only with its `…Location`, and both or neither for a start, a review, a report, an output and stages;
     `aboutKind` with `aboutId`; `failedAtStage` set when, and only when, the outcome is `failed-at-a-stage`; by `settledHow`, only its own field, and `settledBecause` when `dropped` or `accepted`; a command's four token counts all or none.
   - **`slikNumber` on `slikWritten`** (devalbo: "Keep numbers"; cl-albo1 msg 191): `SlikNumber`, a branded integer from 1, required, an integer column in both stores. The schema holds that and no more: gaps are fine, and no store refuses a number
     its writer has used, since Evolu can't see another database's and an imported row keeps its own. Giving out the next, under the lock, is slice-012's. No row of version 1 is a slik, so the migration fills none in. Unit tests: 1 taken; 0, 1.5 and none
     at all refused.
   - **Whether an id leads to a row of the kind said** isn't a store's to check: a store may hold part of the rows until it syncs. It's the writing command's, and later `dalbo audit`'s.

5. **`facts migrate` rebuilds, in two runs a person stands between.** Which way an older store is brought up is said by its missing migrations: this one is in `REBUILDS`, and any later one that only adds is run in place, as today.
   - **First run, `facts migrate`:** under the folder's lock, every store in the config is exported as version 1 wrote it. Their CSVs must be the same; if not, refused `MIGRATE_STORES_DIFFER` before anything is made, with `facts copy` to run
     by the dalbo that wrote them, as it still opens them. Then classified, and four files written to `dalbo-store-migrating/` in the store's folder: `old.zip`, `new.zip`, `review.md`, and `steps.json`. It prints where, and the command to go on.
     No store has changed, and both can still be read by the dalbo before.
   - **Read by devalbo and cl-rv1:** `review.md` has each old row beside its new ones, ids and all; then each note and what was read in it; then those nothing was read in.
   - **Second run, `DALBO_STORE=<store> facts migrate --reviewed <hash>`,** once a store: the hash is the start of `new.zip`'s SHA-256, so what's built is what was read. The store is exported again and must still be `old.zip`'s; built from
     `new.zip` in `dalbo-store-importing/`; exported, and the same as `new.zip`, byte for byte; the old one moved whole into `backups/`, beside a copy of both zips; the new one moved in; the config's version last.
   - **A store behind version 1's last migration** (cl-rv1's review, 1): the first run changes no store, so it isn't brought up in place first. A version-1 table it hasn't got is read as no rows, and the store is classified and rebuilt as any version-1 store.
     **What the "a migration behind" scenarios and tests become** (M5): MIGRATE-03, the pair refused for `--reviewed` with no `DALBO_STORE`, as V28 has it; MIGRATE-06 and 07 go, V12 and V15 in their place; P2 rebuilds its store at 4 of 5 through both runs, its law the same.
     The unit tests' older stores (`judged`, `version`, `init`, `released`) stay as they are: they judge, and judging hasn't changed.
   - **The second run holds the folder's lock throughout** (cl-rv1's review, 2), and exports the old store once more just before moving it, so a write since the build is refused `MIGRATE_STORE_CHANGED`, nothing moved. A version-1 dalbo's write
     doesn't take the lock, so a write between that last look and the move would end up in the backup alone; the release's step 4 says no other dalbo runs until step 5 is done.
   - **Both stores are built from the one `new.zip`,** so the classifier's own rows have one time, one author and one id in both. Classified once for each store, they'd differ, and the pair would be refused.
   - **The config goes with each old store** (M3): a copy of `dalbo-store.json` as it stood just before that store was moved. Each backup is then one step to undo, the last made first.
   - **Stopped before the moves, it's run again** and builds from the start. **Between the moves** (M4), `steps.json` says so before the old store is touched, and until the config's version is written. In that time every command that opens the
     folder's stores is refused, `STORE_PARTWAY`, and so are `init`, `facts copy`, and `facts migrate` for any other store or with no `--reviewed`. The next second run looks at which folders are where, and makes the moves that are left.
   - **The first run again** (G3), with `dalbo-store-migrating/` there: made again, new time, new hash, and it says the one before is replaced. **Not once either store is rebuilt:** the other would be built from different rows and the pair would never agree. Then
     it's refused, `MIGRATE_HALF_DONE`, naming the run that's left.
   - **`DALBO_STORE` on the first run** changes nothing, and it says which stores it read. `STORE_OLDER`'s advice, for a migration that rebuilds, is the first run alone.
   - **The folder is removed** when the last store is done. Both zips are in each backup.
   - **`review.md` has the run's time once, at its top** (G4), and no other line has it. So the day's differs from the rehearsal's only there, in the ids of the rows made new, and in rows written since.
   - **A guard on the file itself:** `makeSqliteStore` refuses to run this migration on a file whose version-1 tables hold a row, so no path can drop them.
   - **Evolu's secrets** are new for the new store; the old go with the old store into `backups/`, and are in neither zip. What a relay holds under the old group can't be read after; its folder is left where it is.

   **The refusals, new here,** each exit 2 with nothing changed, the second line what to do:

   | Code                     | When                                                         | Words                                                                                                                                                                         |
   | ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `MIGRATE_STORES_DIFFER`  | first run: the stores' rows aren't the same                  | `sqlite and evolu don't hold the same rows: <n> only in sqlite, <n> only in evolu` / `bring them level with the dalbo that wrote them, at <migration>: pnpm dalbo facts copy` |
   | `MIGRATE_NOT_STARTED`    | `--reviewed` on an older store, with no first run            | `there's nothing reviewed to build from in <folder>` / `make the review first: pnpm dalbo facts migrate`                                                                      |
   | `MIGRATE_NOT_REVIEWED`   | the hash isn't this `new.zip`'s                              | `<hash> isn't the review in <folder>, made at <time>` / `read <review.md>, which names its own hash, then run the command at its end`                                         |
   | `MIGRATE_STORE_CHANGED`  | the store isn't `old.zip`'s any more, and neither is rebuilt | `<store> was written to since the review made at <time>: <n> rows` / `make the review again: pnpm dalbo facts migrate`                                                        |
   | the same                 | the same, with the other store rebuilt                       | the same first line / `<other store> is rebuilt already: put its backup back, <path>, then make the review again`                                                             |
   | `MIGRATE_HALF_DONE`      | a first run, with one store rebuilt                          | `<store> is rebuilt already, from the review made at <time>` / `finish with the other: DALBO_STORE=<other> pnpm dalbo facts migrate --reviewed <hash>`                        |
   | `STORE_PARTWAY`          | any command, between the moves                               | `the migration of <store> in <folder> stopped partway; nothing is lost` / `finish it: DALBO_STORE=<store> pnpm dalbo facts migrate --reviewed <hash>`                         |
   | `STORE_REQUIRED`, as now | `--reviewed` with a pair and no `DALBO_STORE`                | as now, each store's command with its `--reviewed <hash>`                                                                                                                     |

   **`--reviewed` on a store that's current** isn't refused: it says `already current`, changes nothing and exits 0, as `facts migrate` does now, so the last command can be run twice. `review.md` ends with its hash and the commands to run.

6. **The classifier: a pure function, and a table for the notes.** `classify(old, { repoId, labelsBlob, by, at })` gives the new rows, and for each what it came from.
   - **Ids:** a row that becomes one row keeps its id. The one with both a state and an owner keeps it on its `sliceStateSet`, and its `sliceOwnerSet` gets its own. Each `rowLabelled` gets its own.
   - **Refused, nothing made:** a row of another repo's name, one with neither a state nor an owner, one with no author, or one whose time hasn't exactly three digits after the second (G9), as version 1's schema took any number or none; each named by its id, each with a unit test. So `keep` never
     refuses one partway. **In the shared store every row has an author, and every time three digits** (cl-rv1's review, 3): 84 rows, read from a scratch copy on 2026-12-14, so neither refusal is met there.
   - **Notes:** read by how they start: "picked up", "landed at", "landed on", "folded into" and "parked:"; and by "a dependency not yet on main" anywhere in them. Each gives its label on that row's `sliceStateSet` or `sliceOwnerSet`, signed by whoever runs the
     migration, `labelledAtEntry` no. **Any other note gets no label and is listed as not read;** it's never guessed at. The note itself is kept whole on its row always.
   - **On today's 19 notes:** 15 are read: 4 picked up, 8 landed, 1 folded, 1 parked, 1 waiting. 4 aren't: the two "devalbo's own", "the features rewritten …", and "built, signed off by …". If devalbo reads one otherwise at the review, its
     words go in the table, with a test, and the first run is made again.

7. **The maximums,** in characters as JavaScript counts them. The floor is the longest in the shared store, today, or the archive's:

   | Brands                                                                                                                                                  | Floor                  | Maximum |
   | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------- |
   | `SliceName`                                                                                                                                             | 201, the archive's     | 500     |
   | `SliceId`                                                                                                                                               | 12                     | 100     |
   | `NoteFreeText`, every `…Because`, `StillOpenFreeText`, `ReferenceFreeText`                                                                              | 164, the archive's     | 4,000   |
   | `BranchName`, `WorktreeName`, `StageName`, `Label`, `MeasureName`, `WorkflowName`, `ModelName`, `MachineName`, `CommandName`, `SlikName`, `RefusalCode` | 26, a branch           | 250     |
   | `DocLocation`, `PlanSource`                                                                                                                             | 123, a plan's source   | 2,000   |
   | `CommandFreeText`, `TargetsFreeText`                                                                                                                    | none stored            | 8,000   |
   | `ErrorFreeText`, `MergeMessageFreeText`                                                                                                                 | none stored            | 20,000  |
   | `SlikFreeText`                                                                                                                                          | 16,087, cl-rp1's msg 7 | 64,000  |

   Ids, commits, blobs, times, agents and repos have theirs in their patterns. The largest row is `slikWritten`, under 200,000 bytes at three a character, well below Evolu's 640,000; a test sums every kind. **A value over it** is refused in
   Design 3's words, made from zod's `too_big` issue, which has the maximum (tried); the length is counted from the value, which is never repeated.

8. **Evolu's own times, fenced by `no-restricted-properties`** (G1): `createdAt` and `updatedAt`, off for `src/facts/evolu*.ts` alone. **Tried** with this repo's oxlint 1.96.0 on scratch files: red on `row.createdAt` and on `const { updatedAt } = row`, and quiet in an
   `evolu*.ts`. It doesn't see a column named in a string, as a query does; only those files can make a query of Evolu's, by the fence on `@evolu/*`.

9. **A time is kept to the millisecond** (G2): `Timestamp` is a UTC time with exactly three digits after the second, where today's schema takes any number or none. Two times then compare rightly as text. Every time in the shared store has three. The contract suite writes
   and lists times such as `…:39.894Z`, none ending `.000Z`, in every store.

10. **`labelsBlob`** (G5) is the git blob of `packages/dalbo/defaults/labels.json`. The labels are one table in `lists.ts`, each with what it means, whether it expects an answer and whether it blocks at entry; the enum and the file both come from it, the file by
    `schemas:generate`, held equal by a test. The blob is worked out from the file's bytes by Web Crypto, so no git is asked: **tried**, the same as `git hash-object`'s.

11. **Version 1 kept, to read only:** its three schemas and their tables move to `src/facts/v1/`, frozen, with a test that they give the five migrations there now. Only the migration imports them, held by the lint, and one test helper,
    `tests/helpers/versionOne.ts` (G10), which makes the old stores the checks bring up. It writes them through `keep`, with version 1's schemas and **its ids, worked out version 1's way, without the author:** by today's rule they'd be ids no old store has.

## Where it lives

| Module                                           | Holds                                                                                                              | Depends on                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `src/facts/kinds/`, new, 11 files                | a file a data page, its kinds; `brands.ts`, `lists.ts` (dalbo's own, and the defaults), `rules.ts` (across fields) | zod, dalbo-brands                             |
| `src/facts/schema.ts`                            | `FACTS` from them; `FieldValue` widened to number and boolean; `parseStored`, its refusal in words                 | `kinds/`                                      |
| `src/facts/factId.ts`, new                       | canonical JSON, `factId`, `withIds`                                                                                | Web Crypto alone                              |
| `src/facts/store.ts`                             | the contract, with `keep`                                                                                          | `schema.ts`                                   |
| `src/facts/columns.ts`, `sqliteTables.ts`        | a column and a CHECK by kind of field; no list in one                                                              | as now                                        |
| `src/facts/evoluTables.ts`, `evoluWriter.ts`     | 0 and 1 for booleans, in and out; ids looked for only in the kinds being written                                   | as now                                        |
| `src/facts/v1/`, new, 3 files                    | version 1's schemas, its SQLite tables, its Evolu tables                                                           | zod, drizzle, `evolu*`                        |
| `src/facts/migrating/`, new, 4 files             | `classify.ts`, `notes.ts`, `review.ts`: pure; `steps.ts`, `steps.json`'s schema                                    | `kinds/`, `v1/`; nothing of Node's or Evolu's |
| `src/facts/layout/rebuild.ts`, new               | the migrating folder, and the moves; whether a folder is partway                                                   | `node:fs`                                     |
| `src/commands/store/migrate.ts`, `rebuilding.ts` | the two runs; the in-place way as it is                                                                            | the ports                                     |
| `src/commands/sliceIds.ts`, `slicePurpose.ts`    | ids with a purpose; a purpose subslice added and started                                                           | `kinds/`                                      |
| `src/facts/evoluRelay.ts`                        | `relay.ts`, renamed                                                                                                | as now                                        |
| `packages/dalbo/schemas/facts/`, new, 36 files   | a JSON Schema a kind, by `schemas:generate`; beside them `packages/dalbo/defaults/labels.json`                     | `FACTS`                                       |

**Against code-style-rule-49's twelve:** `src/facts` holds 17 files and `src/commands` 17, over already. What's new goes in folders of its own but for `factId.ts` and `slicePurpose.ts`; `sliceSchema.ts` goes, its kinds to `kinds/` and its
moves to `src/commands/sliceMoves.ts`. `src/facts/layout` holds 10, 11 after; `src/commands/store` 9, 10 after.

## The functions

```ts
// facts/factId.ts
const factId: (fact: object, author: AgentName) => Promise<FactId>;
const withIds: <F extends object>(facts: readonly F[], author: AgentName) => Promise<ReadonlyMap<FactId, F>>;

// facts/store.ts: the contract, beside write, list, exclusive, close
readonly keep: (rows: readonly KeptOf<S>[]) => Promise<Written>; // { type, id, author, ...fields }
interface Written { readonly written: number; readonly skipped: number; readonly ids: readonly { id: FactId; added: boolean }[] }

// facts/kinds/lists.ts: what a store is opened with, for write alone
interface RepoLists { readonly states: Known; readonly labels: Known; readonly stages: Known; readonly measures: Known }
const DEFAULT_LISTS: RepoLists;

// facts/migrating/classify.ts: pure
interface ClassifyWith { readonly repo: { id: RepoId; name: RepoName }; readonly labelsBlob: Blob; readonly by: AgentName; readonly at: Timestamp }
type Classified =
  | { readonly is: "classified"; readonly rows: readonly AnyKept[]; readonly from: ReadonlyMap<FactId, readonly FactId[]>; readonly notRead: readonly FactId[] }
  | { readonly is: "refused"; readonly id: FactId; readonly why: string };
const classify: (old: OldRows, given: ClassifyWith) => Promise<Classified>;
const readNote: (note: NoteFreeText) => Label | null;

// facts/migrating/review.ts: pure
const reviewText: (old: OldRows, classified: Extract<Classified, { is: "classified" }>) => ReviewText;

// the Facts port
readonly exportOld: (folder: StoreFolder, store: "sqlite" | "evolu") => Promise<OldRows>; // Evolu's, every author's, synced or not
readonly rebuilding: (folder: StoreFolder) => Promise<Rebuilding>; // the files, the steps done, the moves

// commands/sliceIds.ts
const purposeOf: (id: SliceId) => Purpose | null; // its own or the one it's under
const purposeChild: (parent: SliceId, purpose: Purpose) => SliceId | null; // null under a purpose already
```

The clock, the files and the hash of `labels` come through the ports, so the unit tests give each run its time and stop it after any step.

## The parts, in order

Each is a commit or a few, each compiling, with its unit tests at 100% and its docs. **The words of the scenarios and tests there now are mine to change** (M5), where one prints a kind's name or a line this slice changes, in the commit that changes
the code; cl-rv1 reads each such change, and writes the new scenarios, `START-33`'s among them.

1. **Brought together first, no change in behaviour:** the parent merged in, at `d86e797`, which has slice-003a2d and `main` at `0251777`, this branch's backlog items 80 and 81 made 82 and 83; Design 6's dot amendment written into the slice's plan, as `notes.md` there asks; the three scenario sets renamed, with the places `notes.md` lists; `relay.ts` to
   `evoluRelay.ts`; `EvoluBringUpFailed` to a file of its own; the fences in `.oxlintrc.json`, each seen red once, and with them **nothing reads Evolu's own `createdAt` or `updatedAt`** outside `src/facts/evolu*.ts` (G1); and cl-rp1's 2 to 5 on slice-003a2d, as these files are touched.
2. **Purpose ids:** `SLICE_ID`, `parentOf`, `depthOf`, `nextChildId`. On version 1's kinds, so it stands alone.
3. **The id and `keep`, still on version 1's three kinds:** `factId.ts`, async through `signing.ts` and the stores; every store parsing before it writes; `facts import` and `facts copy` carrying ids. The author isn't in the id yet.
4. **The kinds:** `kinds/`, integers and booleans in both stores, the maximums, the lists, the rules across fields, the JSON Schemas, `defaults/labels.json`, times to the millisecond (G2, G5); tested through the contract suite under a schema of their own, `line-1` taken as a stage on any run and `lin-1` refused among the unit tests (cl-albo1 msg 190). dalbo still opens version 1.
5. **The switch:** `FACTS` becomes the 36, the author goes in the id, version 1 moves to `v1/`, and `tests/helpers/versionOne.ts` onto it (G10), the one SQLite migration and its guard. The slice commands write `sliceAdded`, `sliceStateSet`, `sliceOwnerSet`, `sliceStartedOnBranch`; a command
   that sets a state and an owner writes two rows, all or none. `slices` reads them; a start run again looks for held rows, never by a remade id; `facts copy` and the parity words name a row with no slice by its kind and id; `dalbo
   init` writes `repoNamed` when the store has none, or another name, for its id. The largest part, and it can't be cut: no commit may write one version and read another. 50 test files and 8 feature files name today's kinds.
6. **`slice add --purpose`, and `slice start` on one,** with no plan, its docs null.
7. **The migration:** the classifier over today's real values; the review; the two runs; each refusal in chosen 5's table; each stop. **The stop between the two moves is a unit test** (G11): `rebuild.ts` takes its `rename` as a parameter, and the test's fails on the second, so the old store is out and the new one isn't in; then `slices` is refused `STORE_PARTWAY`, and the
   next second run finishes. The same with the first failing, and with the config's write. Then `IMPORT_OLDER`; a version-1 store made by the tests, SQLite's, Evolu's of two authors never synced, and the pair.
8. **The timings, the docs review,** then done said to cl-albo1.

**Parts 1 and 2 can be landed on the slice's branch while the rest is built.** I don't propose splitting the slice: 4, 5 and 7 are only true together, since a dalbo with the new kinds and no migration can't open anybody's store.

**The release, after the landing on `main`,** in order, devalbo's commands, given when the time comes:

1. **The shared store exported with `main`'s dalbo of today,** slice-003a2d's done-when 6. The migration waits for this: it's before `main` takes this slice, and its zip is kept.
2. cl-rv1's rehearsal on a copy, and its `review.md` read by devalbo.
3. `main` takes this slice. From here until 5, store commands on the shared store are refused as older.
4. **From here until 5 is done, no other dalbo runs on the shared store,** in any worktree. `facts migrate`; its `old.zip` is compared with 1's zip. The same bytes, if nothing was written between; else the rows that differ are those written since, by id.
5. **devalbo reads the day's `review.md`,** not the rehearsal's, against it; then `facts migrate --reviewed <hash>` for SQLite, then for Evolu.
6. `dalbo init`, which writes `repoNamed`; `slices`, the same as before; a new export, kept.

## Timings

From `DALBO_TIMINGS=1`, three runs each, on scratch stores of the shared store's size, before and after: `slice add`, `slices`, `facts copy`, `facts export`, `facts import`; `facts migrate`'s two runs; and `pnpm check` whole. Reading 36 kinds in place
of 3 is the one I expect to show, in the pair most, as it reads every author's Evolu database. It's changed only if it does.

## Words, in docs

| Doc                                                                                | What changes                                                                | Whose, and where                                                   |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `packages/dalbo/README.md`                                                         | the kinds, the folders, `--purpose`, migrate's two runs                     | mine, in the branch                                                |
| `docs/dalbo/features/*.feature`                                                    | the kinds' names, the export and import lines, `facts-migrate`, `--purpose` | what's there now, mine, in the branch (M5); the new ones, cl-rv1's |
| `docs/dalbo/slice-lifecycle.md`, `AGENTS.md`                                       | a purpose subslice's start; the schema's command                            | mine, in the branch                                                |
| `docs/guide/data/`, `docs/guide/stores.md`, `docs/guide/commands.md`, on `records` | "designed" to "built"; what "Asked of the slice owner" settles              | cl-albo1's: sent                                                   |

## Before handoff

- Every test, helper, fixture and feature searched for `sliceUpdate`, `sliceStarted`, `"slice"` and the old set names: each changed, or under `v1/`.
- The parent merged in, `pnpm check --force` at the head, coverage 100%.
- **Risk: high.** It changes what every store holds and how every command reads it. What lowers it: the old store is kept whole, two zips beside it, and nothing is built that wasn't read.
- Asked: cl-rv1, the sign-off and the rehearsal; cl-rp1, the review into `main`; devalbo, `review.md`.
