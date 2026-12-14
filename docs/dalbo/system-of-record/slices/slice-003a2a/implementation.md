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
   - **First run, `facts migrate`:** under the folder's lock, every store in the config is exported as version 1 wrote it. Their CSVs must be the same; if not, refused `MIGRATE_STORES_DIFFER` before anything is made, with `main`'s `facts copy`
     to run, as it's the dalbo that still opens them. Then classified, and four files written to `dalbo-store-migrating/` in the store's folder: `old.zip`, `new.zip`, `review.md`, and `steps.json`. It prints where, and the command to go on.
     No store has changed, and both can still be read by the dalbo before.
   - **Read by devalbo and cl-rv1:** `review.md` has each old row beside its new ones, ids and all; then each note and what was read in it; then those nothing was read in.
   - **Second run, `DALBO_STORE=<store> facts migrate --reviewed <hash>`,** once a store: the hash is the start of `new.zip`'s SHA-256, so what's built is what was read. The store is exported again and must still be `old.zip`'s; built from
     `new.zip` in `dalbo-store-importing/`; exported, and the same as `new.zip`, byte for byte; the old one moved whole into `backups/`, beside a copy of both zips; the new one moved in; the config's version last.
   - **Both stores are built from the one `new.zip`,** so the classifier's own rows have one time, one author and one id in both. Classified once for each store, they'd differ, and the pair would be refused.
   - **Stopped anywhere, it's run again:** `steps.json` says what's done. Before the old store is moved, building starts over. After it, the next run finishes the moves, and any other command says the migration is partway and which to run.
   - **A guard on the file itself:** `makeSqliteStore` refuses to run this migration on a file whose version-1 tables hold a row, so no path can drop them.
   - **Evolu's secrets** are new for the new store; the old go with the old store into `backups/`, and are in neither zip. What a relay holds under the old group can't be read after; its folder is left where it is.

6. **The classifier: a pure function, and a table for the notes.** `classify(old, { repoId, labelsBlob, by, at })` gives the new rows, and for each what it came from.
   - **Ids:** a row that becomes one row keeps its id. The one with both a state and an owner keeps it on its `sliceStateSet`, and its `sliceOwnerSet` gets its own. Each `rowLabelled` gets its own.
   - **Refused, nothing made:** a row of another repo's name, one with neither a state nor an owner, or one with no author, each by its id.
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

8. **Version 1 kept, to read only:** its three schemas and their tables move to `src/facts/v1/`, frozen, with a test that they give the five migrations there now. Only the migration imports them, held by the lint.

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
| `src/facts/layout/rebuild.ts`, new               | the migrating folder, and the moves                                                                                | `node:fs`                                     |
| `src/commands/store/migrate.ts`, `rebuilding.ts` | the two runs; the in-place way as it is                                                                            | the ports                                     |
| `src/commands/sliceIds.ts`, `slicePurpose.ts`    | ids with a purpose; a purpose subslice added and started                                                           | `kinds/`                                      |
| `src/facts/evoluRelay.ts`                        | `relay.ts`, renamed                                                                                                | as now                                        |
| `packages/dalbo/schemas/facts/`, new, 36 files   | a JSON Schema a kind, by `schemas:generate`                                                                        | `FACTS`                                       |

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

Each is a commit or a few, each compiling, with its unit tests at 100%, its docs, and its scenarios' words agreed with cl-rv1's.

1. **Brought together first, no change in behaviour:** the parent merged in; Design 6's dot amendment written into the slice's plan, as `notes.md` there asks; the three scenario sets renamed, with the places `notes.md` lists; `relay.ts` to
   `evoluRelay.ts`; `EvoluBringUpFailed` to a file of its own; the fences in `.oxlintrc.json`, each seen red once; and cl-rp1's 2 to 5 on slice-003a2d, as these files are touched.
2. **Purpose ids:** `SLICE_ID`, `parentOf`, `depthOf`, `nextChildId`. On version 1's kinds, so it stands alone.
3. **The id and `keep`, still on version 1's three kinds:** `factId.ts`, async through `signing.ts` and the stores; every store parsing before it writes; `facts import` and `facts copy` carrying ids. The author isn't in the id yet.
4. **The kinds:** `kinds/`, integers and booleans in both stores, the maximums, the lists, the rules across fields, the JSON Schemas; tested through the contract suite under a schema of their own, `line-1` taken as a stage on any run and `lin-1` refused among the unit tests (cl-albo1 msg 190). dalbo still opens version 1.
5. **The switch:** `FACTS` becomes the 36, the author goes in the id, version 1 moves to `v1/`, the one SQLite migration and its guard. The slice commands write `sliceAdded`, `sliceStateSet`, `sliceOwnerSet`, `sliceStartedOnBranch`; a command
   that sets a state and an owner writes two rows, all or none. `slices` reads them; a start run again looks for held rows, never by a remade id; `facts copy` and the parity words name a row with no slice by its kind and id; `dalbo
   init` writes `repoNamed` when the store has none, or another name, for its id. The largest part, and it can't be cut: no commit may write one version and read another. 50 test files and 8 feature files name today's kinds.
6. **`slice add --purpose`, and `slice start` on one,** with no plan, its docs null.
7. **The migration:** the classifier over today's real values; the review; the two runs; each stop; `IMPORT_OLDER`, if it's chosen; a version-1 store made by the tests, SQLite's, Evolu's of two authors never synced, and the pair.
8. **The timings, the docs review,** then done said to cl-albo1.

**Parts 1 and 2 can be landed on the slice's branch while the rest is built.** I don't propose splitting the slice: 4, 5 and 7 are only true together, since a dalbo with the new kinds and no migration can't open anybody's store.

**The release, after the landing on `main`,** in order, devalbo's commands, given when the time comes:

1. **The shared store exported with `main`'s dalbo of today,** slice-003a2d's done-when 6. The migration waits for this: it's before `main` takes this slice, and its zip is kept.
2. cl-rv1's rehearsal on a copy, and its `review.md` read by devalbo.
3. `main` takes this slice. From here until 5, store commands on the shared store are refused as older.
4. `facts migrate`; its `old.zip` is compared with 1's zip. The same bytes, if nothing was written between; else the rows that differ are those written since, by id.
5. `facts migrate --reviewed <hash>` for SQLite, then for Evolu.
6. `dalbo init`, which writes `repoNamed`; `slices`, the same as before; a new export, kept.

## Timings

From `DALBO_TIMINGS=1`, three runs each, on scratch stores of the shared store's size, before and after: `slice add`, `slices`, `facts copy`, `facts export`, `facts import`; `facts migrate`'s two runs; and `pnpm check` whole. Reading 36 kinds in place
of 3 is the one I expect to show, in the pair most, as it reads every author's Evolu database. It's changed only if it does.

## Words, in docs

| Doc                                                                                | What changes                                                                | Whose, and where                              |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------- |
| `packages/dalbo/README.md`                                                         | the kinds, the folders, `--purpose`, migrate's two runs                     | mine, in the branch                           |
| `docs/dalbo/features/*.feature`                                                    | the kinds' names, the export and import lines, `facts-migrate`, `--purpose` | cl-rv1's region: agreed in the reconciliation |
| `docs/dalbo/slice-lifecycle.md`, `AGENTS.md`                                       | a purpose subslice's start; the schema's command                            | mine, in the branch                           |
| `docs/guide/data/`, `docs/guide/stores.md`, `docs/guide/commands.md`, on `records` | "designed" to "built"; what "Asked of the slice owner" settles              | cl-albo1's: sent                              |

## Before handoff

- Every test, helper, fixture and feature searched for `sliceUpdate`, `sliceStarted`, `"slice"` and the old set names: each changed, or under `v1/`.
- The parent merged in, `pnpm check --force` at the head, coverage 100%.
- **Risk: high.** It changes what every store holds and how every command reads it. What lowers it: the old store is kept whole, two zips beside it, and nothing is built that wasn't read.
- Asked: cl-rv1, the sign-off and the rehearsal; cl-rp1, the review into `main`; devalbo, `review.md`.
