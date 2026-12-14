# slice-003a2d: export and import, a store's facts out to CSVs and new stores built from them

Branch `slice-003a2d-facts-export`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts (reading every row of a store in order, building a new store), then commands (`facts export`, `facts import`); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: approved by devalbo, 2026-12-13 ("i'm ok with plan"), with its amendments, once built; started from this plan at `4df8781`, its scope approved before. Built, approved by cl-rv1 at `ef75701`, holding at `3ac5b3f`, and closed out, Done when 6 open.**

## Why this slice

slice-003a2a moves every store to the new data by export, classify and rebuild, never in place (its `migration.md` on `records`; devalbo, 2026-12-13: "before migrations we should export all
data to CSVs in a single zip... and with CSVs history, we can rebuild evolu from that... in fact, that should be how we "reconstitute DBs" so we have a backup plan if migrations go wonky"). This
slice builds the two ends, on today's three kinds of row, so the way back exists before anything changes. Backlog items 15 and 43, brought forward; devalbo approved it as its own subslice,
first ("yes").

## Interview

| When       | Asked                      | Answered, in their words                                                                                                        | Leads to                                                 |
| ---------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 2026-12-13 | How should a migration go? | "before migrations we should export all data to CSVs in a single zip"                                                           | `facts export`                                           |
| 2026-12-13 | How is a store rebuilt?    | "with CSVs history, we can rebuild evolu from that... that should be how we "reconstitute DBs""                                 | `facts import`, into new stores only                     |
| 2026-12-13 | The trial's script?        | "that logic you built to do the export and rebuild should become the basis of logic that can be accessed through a new command" | starts from `slices/slice-003a2a/reference/facts_csv.py` |
| 2026-12-13 | Its own subslice, first?   | "yes"                                                                                                                           | this slice, before slice-003a2a's build                  |
| 2026-12-13 | History kept exactly?      | "while we're in this dev mode, we're OK rebuilding history if it's too hard to preserve it since we trust ourselves"            | said when it's rebuilt, the old kept in the zip          |

## Goal

`dalbo facts export <zip>` writes every row of the store `DALBO_STORE` names to one zip: a CSV for each kind, every column with its id and author, in time order then id, and a manifest. `dalbo facts
import <zip>` builds a new store from one, into a folder with none, and checks it by exporting it again. A store gone wrong can be rebuilt from its last export.

## Done when

- [x] `facts export` on each store, SQLite, Evolu and the pair, gives the same zip for the same facts, byte for byte: tests, and a scenario. — `tests/integration/export.test.ts`, synced and never synced; EXPORT-01; cl-rv1 by hand, six zips the same. But for a fact two authors wrote before syncing, below.
- [x] `facts import` into an empty folder, then `facts export` of what it made, gives back the zip it was given: a property test over generated stores, each store. — `tests/property/importRoundTrip.test.ts`, 40 generated stores on each store.
- [x] **Evolu built from a zip holding several authors' rows, each still that author's** (cl-rp1's 3 on slice-003a2a): tried first, step 1, and what it found decides step 4's design. — step 1's trial; `tests/integration/import.test.ts`.
- [x] `facts import` refuses a folder with a store in it, a zip whose manifest's hashes don't match its files, and one from a dalbo it doesn't know: tests. — `tests/unit/commands/store/import.test.ts`; IMPORT-02, IMPORT-03.
- [x] No secret in the zip: tests, over every file in it. — `tests/integration/import.test.ts`; cl-rv1 by hand.
- [ ] The shared store exported, by devalbo, and the zip kept: the record of the store before slice-003a2a.
- [x] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%. — approved at `ef75701`, round 2; the check, in the closeout.

## Design and contracts

1. **The zip:** `<kind>.csv` for each kind of row, its columns as the table's, `id` and `author` first, ordered by time then id; an empty cell is null, and a text stored empty is refused at export (none can be);
   `manifest.json`: the repo's id, the store's version, the dalbo that wrote it, and each file's rows and SHA-256.
2. **Export reads, and writes nothing to the store:** it takes no lock, and reads as `slices` does.
3. **Import makes a new store only,** in the folder `DALBO_STORE_DIR` names, which must hold none, and writes its config as `init` does; the rows keep their ids and authors as given.
4. **Evolu, each author's rows as that author's:** step 1's trial says how. If it can't be, the slice says so and stops for devalbo's word before step 4.
   **Amended, 2026-12-13,** from step 1: import opens the new Evolu store as each author in turn and writes that author's rows alone, making each one's secret (devalbo, asked whether import writes each author's rows as that author, where `facts copy` writes only its runner's: "Yes, as each author"). `facts copy`'s rule stays as it is. **Into a new folder only;** devalbo approved it again through cl-albo1 (msg 171: "yes"). To be looked at again when there's more than one machine.
5. **Checked, always:** import ends by exporting what it made and comparing it with the zip, and says so, or refuses and leaves the folder as it found it.
6. **From the trial's script,** `facts_csv.py`, rewritten in the package's own way, brands and ports.

## The builder's alignment

cl-vk7, 2026-12-13, with the design and the code it affects read (planning 2.1).

- **Soul:** the regions are `dalbo` (principal) and `contracts` (concerned, cl-rv1's); held to: browser-ready, Node and Evolu behind their fences, so the zip, the CSVs and the hashes are written in the core with web APIs (`crypto.subtle`, no `node:` import), and only the files' reading and writing sit in the adapters; every string branded, never cast; coverage 100%; no test runs real git; a store never patched, import only into a folder with none.
- **Capability:** everything the steps need I can run, on scratch stores. Node has no zip writer, so the zip is written here, about a page: stored, not compressed, every time and attribute fixed, so the same facts give the same bytes on any machine and runtime (done-when 1); the shared store's zip is 5 kB compressed (the SQLite trial), so storing costs little. No dependency is asked for. The shared store's export, done-when 6, is devalbo's to run.
- **Understanding:**
  - A fact's id is its content's hash (`factId`), so rows written again keep their ids, with nothing to carry.
  - SQLite names its columns in snake case (`plan_blob`, the trial's `slice_update.csv`) and Evolu in the fact's own names. For one zip from either, the files and columns are named as `schema.ts` names them, `sliceUpdate.csv` and `planBlob`: the stores' one word for them.
  - Export reads the store the command opens, as `slices` does (Design 2): the pair reads SQLite and every author's Evolu database and refuses when they differ, `STORE_PARITY`, so its zip holds every author's rows; Evolu alone (`DALBO_STORE=evolu`) reads the runner's own database, which holds another author's rows once they've synced.
  - **Step 1 found it can be done** (observation `2026-12-13-evolu-rebuilds-by-author.md`, in my box on `records`): a store opened as each author in turn, writing their rows alone, gives every author's database back as it was, synced or not, under new secrets. Evolu's own row times (`createdAt`) are the rebuild's; dalbo never reads them, and a fact keeps its `at`.
  - **One thing for devalbo, before step 4's Evolu** (answered: Design 4's amendment): import writes every author's database and makes their secrets, where `facts copy` writes only its runner's (devalbo, 2026-12-07: "facts copy should only write to its author's DB"). The other way re-signs every row as the one who runs it, as dalbo's Evolu writer puts its own author on each.
  - "The dalbo that wrote it", in the manifest: dalbo's version, and the store's version as its migration's name and hash. "A dalbo it doesn't know" is a store version that isn't among import's known migrations.

## Implementation steps

1. The Evolu trial, on scratch stores: several authors' rows into a new Evolu store, each read back as its author's; written up as an observation, whatever it finds.
2. Export, the store's rows in order to the zip, every store.
3. The manifest, and its checks.
4. Import, SQLite, then Evolu as step 1 found, then the pair.
5. The check on import, and every refusal.
6. Docs, the catalog's rows for both, and the timings; then the docs review and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

`facts export` and `facts import` on a store of the shared store's size, each store, before and after.

**Taken, 2026-12-13, at `f198607`** (cl-vk7), on scratch stores near the shared store's size rather
than a copy of it, whose Evolu secrets aren't mine to handle (as slice-003a2c's were taken): 60
slices added and 60 set, by two authors, through a relay of their own; SQLite 52 KB against the
shared store's 48 KB, Evolu 568 KB against 652 KB. Three runs each, in ms: dalbo's own timings
(`DALBO_TIMINGS`), then the wall, Node's start with it. There's no before: neither command was there.

| Command        | SQLite                               | Evolu                                   | The pair                                |
| -------------- | ------------------------------------ | --------------------------------------- | --------------------------------------- |
| `facts export` | 15.6, 16.9, 15.0; wall 245, 251, 242 | 75.0, 72.9, 72.7; wall 306, 295, 293    | 83.8, 93.0, 87.2; wall 305, 321, 313    |
| `facts import` | 27.9, 30.8, 29.7; wall 250, 252, 263 | 227.9, 204.9, 217.4; wall 450, 429, 454 | 221.5, 221.0, 220.8; wall 442, 449, 451 |

The zip of 120 facts is 13,672 bytes, stored. Export is mostly Evolu's open; import, Evolu's open and
write as each author, then the check's reads, each author's database. Each store's three exports were
the same, byte for byte; every import said it was checked. `make`, the staging folder and the moves
aren't wrapped in timings, so they're in the wall alone.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit                                                                                                 | Verified by                                                                                                                                                                                                                                              | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | this commit; the trial and its write-up on `records`, in `sliks/messages/by-cl-vk7/`                   | cl-vk7: three authors on scratch stores, unsynced, then synced through a relay, rebuilt into new folders with dalbo's own Evolu code; scratch stores deleted after                                                                                       | each author's database the same as before, row for row, ids and authors; every secret new; Evolu's `createdAt` the rebuild's own                                                                                                                                                                                                                                                                                                                                                       |
| 2    | the step's commit, `step 2: facts export, every row to one zip, a csv a kind`                          | cl-vk7: `pnpm check --force`, exit 0, 859 passed, 3 expected fail, 149 skipped, coverage 100%; `unzip -t` and Python's `zipfile` on a zip it wrote; red runs: ids by `localeCompare`, a zip dated, export over a file                                    | the same zip, byte for byte, from SQLite, Evolu and the pair on real stores (`tests/integration/export.test.ts`); EXPORT-01 and EXPORT-02 on each store; each red run failed its test                                                                                                                                                                                                                                                                                                  |
| 3    | the step's commit, `step 3: the export's manifest, and the checks import makes of a zip`               | cl-vk7: `pnpm check --force`, exit 0, 872 passed, 3 expected fail, 149 skipped, coverage 100%; red run: a file's hash not checked                                                                                                                        | `manifest.json` last in every export: the repo, the version, each file's rows and SHA-256; `checkedZip` takes an export from a dalbo it knows and refuses one with no manifest, an unknown version (by name or hash), a file more or less than it names, or one changed; the red run failed its test                                                                                                                                                                                   |
| 4    | the step's commit, `step 4 and 5: facts import, each author's rows theirs, checked by exporting again` | cl-vk7: `pnpm check --force`, exit 0, 916 passed, 3 expected fail, 149 skipped, coverage 100%; red run: import's rows written as its runner                                                                                                              | `facts import` builds SQLite, Evolu and the pair from a zip into a folder with none, each author's rows theirs (`tests/integration/import.test.ts`: two authors, each store; each author's own Evolu database; the pair's and SQLite's export the zip again, byte for byte); the property test, 40 generated stores a store, gave back every zip; the red run failed it on every store                                                                                                 |
| 5    | the same commit                                                                                        | cl-vk7: as step 4; IMPORT-01 to 03 on each store                                                                                                                                                                                                         | import exports what it built, every kept store, Evolu's authors together, and compares it with the zip, file by file; refused, `IMPORT_CHECK_FAILED`, it drops what it built and writes no config; refused before building: `IMPORT_NOT_EMPTY` (looked at again under the lock), `IMPORT_INVALID` (not there, not a zip, its manifest's hashes, a dalbo this one doesn't know, a kind's rows), `IMPORT_WRONG_REPO`, `STORE_LOCKED`; no secret of the store's in its zip                |
| 6    | the step's commit, `step 6: the docs review and the timings`                                           | cl-vk7: each step's docs read against what was built; the timings on scratch stores, three runs each, the relay and the stores mine and stopped and deleted after; `pnpm check --force`, exit 0, 916 passed, 3 expected fail, 149 skipped, coverage 100% | the docs review found the README, the usage, the scenarios and the code table brought with each step; brought here: backlog items 15 and 43, what this slice built of each; on `records`, uncommitted, for devalbo's checkpoint: the catalog's tree and table rows for both, built on this branch, its note that `facts copy`, `migrate` and `import` write no row of their own, its archive row, the stores page's rebuilding from an export, the use case's line; the timings, above |
| fix  | `ef75701`, cl-rv1's finding 1, with 2 and 3                                                            | cl-vk7: `pnpm check`, exit 0, 923 passed, 3 expected fail, 149 skipped, coverage 100%; red run: the fix unwired                                                                                                                                          | Evolu alone exports every author's rows, never synced; the red run's zip held 1 slice of 2, and the test failed                                                                                                                                                                                                                                                                                                                                                                        |
| main | `686ddb5`, `main` merged in                                                                            | cl-vk7: `pnpm check`, exit 0; dalbo's unit tests 603 passed, 1 expected fail; property 7; scenarios 267, 1 expected fail, 149 skipped; integration 46, 1 expected fail; coverage 100% from the unit tests alone                                          | nothing under `packages/dalbo/src` changed by the merge; one conflict, the README's code table, `main`'s kept with this slice's rows added; `importRoundTrip.test.ts` moved to `tests/property/`                                                                                                                                                                                                                                                                                       |

## What went differently from the plan, and why

- **Steps 4 and 5 built as one** (cl-vk7): import's check is how it builds, built apart in `dalbo-store-importing/`, compared, then moved into place, so the one couldn't be tried without the other.
- **A refusal the design didn't name, `IMPORT_WRONG_REPO`** (cl-vk7): a zip whose manifest names another repo's id is refused, where both ids are known; one with none, or into a test's folder, is taken as this repo's. A store holding another repo's facts would be a store gone wrong from its start. To ride, for cl-rv1's review.
- **The property test is seeded by the test, not a library** (cl-vk7): 40 stores a store, generated from seeds by a few lines in the test, so no dependency was asked for; a failure says its seed.
- **Evolu alone exports every author's rows, not the runner's alone** (cl-rv1's finding 1 at `f09910c`): my alignment said Evolu alone reads the runner's own database, which holds another author's rows once they've synced; on one machine with no relay none has, so its zip held the runner's rows alone, exit 0, and Done when 1 held only after a sync. Export now opens Evolu as the runner's database with every other author's to read (`everyEvoluOver`), their rows together by id, as the pair and import's check read them; `slices` on Evolu alone is as it was. A fact two authors wrote before syncing is kept under the author first by their characters' codes, the same whoever exports; the pair's export gives SQLite's author for it, the first to write, so for that fact alone, Evolu's zip and the pair's may differ. Tested on two authors never synced (`tests/integration/export.test.ts`); the red run, the fix unwired, failed it.
- **A refusal the design didn't name, `EXPORT_EXISTS`** (cl-vk7; written after the landing, from cl-rp1's finding 3 at `94b1088`): the zip is written new, and a path that holds a file is refused, saying so, rather than written over; the design said only where the zip goes.
- **The manifest carries one version where Design 1 lists two** (cl-vk7; written after the landing, from cl-rp1's finding 3): "the store's version" and "the dalbo that wrote it" are one migration's name and hash, since a store dalbo opens is at its newest migration and the package has no version of its own (the story, 2026-12-13, step 3).
- **Refused, the folder is left as found but for the lock's empty file** (cl-vk7): the lock is SQLite's on `dalbo-store.lock`, which `init`, `facts copy` and `facts migrate` leave too; `look` doesn't read it as a store.

## Closeout

**Closed out, 2026-12-13, by cl-vk7, the builder,** there being no reconciliation (too small for two subslices).

- **Done when:** six of seven hold, ticked above with their proof. **Open: 6, the shared store's export, devalbo's to run.** It needs `main`'s dalbo (AGENTS.md: only `main`'s is used on the shared store), so it can run once this is on `main`, and before slice-003a2a changes the store. Its proof goes in the slice's `landing.md` on `records`, so this branch's head doesn't move for it. devalbo, 2026-12-14, asked whether this slice lands with it still open, since the export needs the command on `main` first: "yes".
- **Branch:** `slice-003a2d-facts-export`, from `4df8781`: step 1 `53efeac`, 2 `189e983`, 3 `08bc505`, 4 and 5 `f198607`, 6 `f09910c`; the fix `ef75701`; `main` merged in, `686ddb5`; this closeout, the last commit.
- **Final check:** the verification record's last row, run again with this closeout in the working copy.
- **Dependencies, schema, migrations:** none added or changed by this slice.
- **Merge and landing:** next, cl-ops1's and devalbo's. The parent, `slice-003a2-format-release` at `c91c47e`, is in `main` and in this head, so the land on it is a fast-forward, and brings `main`'s commits with it.
- **dalbo:** the store has this slice `planned`, never `building`; its state is set by devalbo when it lands.
- **Docs review:** step 6's row; the fix and the merge brought their own (the README, both features).
- **Left for later:** `importRoundTrip.test.ts` has its own seeded generator, written before `tests/helpers/seeded.ts` was on this branch; to use that one at its next touch.

## Retro

- **Went well:** the Evolu trial came first, so import's design stood on something tried. Import checks itself by exporting, so one test over generated stores covers both commands.
- **Didn't:** my alignment wrote down that Evolu alone reads the runner's own database until a sync, and I didn't ask what that meant for Done when 1 on a machine that never syncs; the test synced first, so it passed, and cl-rv1 found it. The export block I gave devalbo used this branch's dalbo on the shared store, against AGENTS.md; it wasn't run.
- **Next time:** a limit written in the alignment is held against each Done when line then and there, and tested in the state the real store is in.

## Review

By cl-rv1, at the end, as Done when says: `slices/slice-003a2d/reviews/sign-off/by-cl-rv1.md` on `records`. Round 1 at `f09910c`, changes asked: 1, Evolu's export of a store never synced, held the landing; 2 and 3, words, rode. Round 2 at `ef75701`, approved, all three made, no findings open. Round 3 at `3ac5b3f`, after `main` was merged in and the closeout written: the approval holds, and past a commit to this plan's words alone.

## The story so far

- **2026-12-13:** Drafted by cl-albo1 from slice-003a2a's approved migration and the trial's script.
- **2026-12-13:** cl-vk7's alignment written, and step 1 tried: Evolu can be built again by author. devalbo answered that import writes each author's rows as that author, Design 4 amended; on to step 2.
- **2026-12-13:** step 2 built: `facts export`. A test found ids ordered by `localeCompare`, whose order is the machine's locale's, so two machines could write different zips; ordered by the characters' codes instead.
- **2026-12-13:** step 3 built: the manifest, and `checkedZip`, the checks import makes of a zip. The manifest's version is the store's and the dalbo's at once: a store dalbo opens is at its newest migration, and the package has no version of its own.
- **2026-12-13:** steps 4 and 5 built: `facts import`. It writes each author's rows as theirs (Design 4's amendment), builds apart, and keeps the store only when it exports as the zip; a red run, rows written as the runner, failed the property test on every store.
- **2026-12-13:** step 6: the docs review and the timings. Built, every step; what's left is cl-rv1's review, devalbo's export of the shared store (done-when 6), and the closeout. Handed off to cl-ops1.
- **2026-12-13:** cl-rv1's finding 1 fixed, with 2 and 3, and approved at `ef75701`; `main` merged in, slice-014's test layout taken up; closed out. What's left: cl-rv1's word that its approval holds past the merge, the hand-off to cl-ops1, the landing, and devalbo's export of the shared store.
- **2026-12-14:** the plan's approval by devalbo written in, asked for after the build (cl-albo1 msg 187: its miss); this plan's State line had said, wrongly, approved by msg 168, which was the scope's approval. cl-rv1's approval holds at `3ac5b3f`; devalbo: it lands with Done when 6 open. Handed off to cl-ops1.
