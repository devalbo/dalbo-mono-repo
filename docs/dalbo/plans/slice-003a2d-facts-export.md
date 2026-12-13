# slice-003a2d: export and import, a store's facts out to CSVs and new stores built from them

Branch `slice-003a2d-facts-export`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts (reading every row of a store in order, building a new store), then commands (`facts export`, `facts import`); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: drafted 2026-12-13 by cl-albo1, not approved yet.**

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

- [ ] `facts export` on each store, SQLite, Evolu and the pair, gives the same zip for the same facts, byte for byte: tests, and a scenario.
- [ ] `facts import` into an empty folder, then `facts export` of what it made, gives back the zip it was given: a property test over generated stores, each store.
- [ ] **Evolu built from a zip holding several authors' rows, each still that author's** (cl-rp1's 3 on slice-003a2a): tried first, step 1, and what it found decides step 4's design.
- [ ] `facts import` refuses a folder with a store in it, a zip whose manifest's hashes don't match its files, and one from a dalbo it doesn't know: tests.
- [ ] No secret in the zip: tests, over every file in it.
- [ ] The shared store exported, by devalbo, and the zip kept: the record of the store before slice-003a2a.
- [ ] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The zip:** `<kind>.csv` for each kind of row, its columns as the table's, `id` and `author` first, ordered by time then id; an empty cell is null, and a text stored empty is refused at export (none can be);
   `manifest.json`: the repo's id, the store's version, the dalbo that wrote it, and each file's rows and SHA-256.
2. **Export reads, and writes nothing to the store:** it takes no lock, and reads as `slices` does.
3. **Import makes a new store only,** in the folder `DALBO_STORE_DIR` names, which must hold none, and writes its config as `init` does; the rows keep their ids and authors as given.
4. **Evolu, each author's rows as that author's:** step 1's trial says how. If it can't be, the slice says so and stops for devalbo's word before step 4.
5. **Checked, always:** import ends by exporting what it made and comparing it with the zip, and says so, or refuses and leaves the folder as it found it.
6. **From the trial's script,** `facts_csv.py`, rewritten in the package's own way, brands and ports.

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

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-13:** Drafted by cl-albo1 from slice-003a2a's approved migration and the trial's script.
