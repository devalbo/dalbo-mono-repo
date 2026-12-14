# slice-003a2a: the migration, from then to now

How the rows in the stores today become the ones [the data page](../../../../guide/data/README.md) defines, and what each kind was called in the design before. By cl-albo1 with
devalbo, 2026-12-13. What was asked and answered on the way is in [the schema review](schema-review.md).

## The migration: exported, classified, rebuilt

devalbo, 2026-12-13: "before migrations we should export all data to CSVs in a single zip... and with CSVs history, we can rebuild evolu from
that... in fact, that should be how we "reconstitute DBs" so we have a backup plan if migrations go wonky". So a store isn't changed in
place: it's read out, its rows are made into the new ones, and a new store is built from them. The old store is moved aside, whole.

1. **Exported:** `dalbo facts export`, one zip: a CSV for each kind of fact, every column with its id and author, in time order, and a manifest (the
   store's version, the dalbo that wrote it, each file's rows and hash). No secret is in it. An empty cell is an empty field: no text is ever
   stored empty, so the two can't be confused.
2. **Classified:** one pure function from the old rows to the new ones, CSV to CSV, with no store open. **Fuzzy columns become classified ones** here, as
   a step of its own ("a deliberate migration step should be taking "fuzzy columns" into "classified state columns"").
3. **Reviewed:** the new rows beside the old, by devalbo and cl-rv1. `facts migrate` stops here, and goes on only with `--reviewed <hash>`, the zip's that was read (clarified, 2026-12-13). A row the classifier isn't sure of says so, and a person decides it.
4. **Rebuilt:** `dalbo facts import`, into new stores only, SQLite and Evolu from the same zip.
5. **Checked:** each new store exported again, and the export the same as step 2's classified CSVs, row for row in one order, time then id (cl-rp1's 4). Then the new store takes the old one's place.

**The way back is the same commands, of the dalbo that wrote the zip** (clarified, 2026-12-13, cl-rp1's finding 1 on slice-003a2d): a store that's gone wrong is rebuilt from the last good zip; one written before this release is refused by the dalbo after it, `IMPORT_OLDER`, so it's imported by one from before, then migrated. One is kept from every migration.

**Tried, 2026-12-13,** on a copy of the shared store's SQLite, by a script, `reference/facts_csv.py`, kept as the start of the command's: 33 `slice`, 36 `sliceUpdate` and 5 `sliceStarted` out to three CSVs and back into an
empty database, every row equal. The zip was 5 kB. **Every row has a time,** to the millisecond, and no two of a kind share one, from 2026-12-06 on.

**What becomes what:**

- `sliceUpdate` is sorted by its fields: 25 set a state, 10 an owner, 1 both; 37 facts from 36.
- **17 have a note, and they fall into kinds:** picked up, landed, folded into another slice, parked, waiting on a dependency, and what the slice is. So
  `sliceStateSet` has **`stateReason`** and **`atCommit`** for rows written from now on. **A migrated row leaves them empty:** what the classifier reads in its note is a `rowLabelled`, signed by
  whoever classified it, never by the note's author (cl-rp1's 5; devalbo, 2026-12-13, of cl-rp1's second review: "i agree with your recommendations for 2, 5 and 6"). `note` keeps the words.
- **Who approved isn't made into a fact:** "plan approved by cl-rv1" as a `planApproved` would sign for cl-rv1 what cl-rv1 never signed.

**Who signs a rebuilt Evolu store,** holding many authors' rows, is the first thing the export and import subslice tries (cl-rp1's 3).

**What it costs:** Evolu's new databases have new secrets, so what a relay holds under the old ones can't be read. With one machine ("we're not going to
have multiple machines for a little while") nothing else reads it.

## Stored today

| Today, stored               | Its fields                                         | Becomes                | How                                                                                                                                                                    |
| --------------------------- | -------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slice`                     | `repo`, `slice`, `name`, `parent`, `plan`, `at`    | `sliceAdded`           | `repoId`, `sliceId`, `sliceName`, `parentSliceId`, `atTime`; `plan`, on 2 of 33, isn't carried: the same path is in the zip, and in the slice's start where it has one |
| `sliceUpdate` with a state  | `repo`, `slice`, `state`, `note`, `at`             | `sliceStateSet`        | `stateReason` and `atCommit` empty; what the note says is read into a `rowLabelled`, signed by the classifier; `note` kept whole                                       |
| `sliceUpdate` with an owner | `repo`, `slice`, `owner`, `note`, `at`             | `sliceOwnerSet`        | the owner as recorded; 11, mostly the builders                                                                                                                         |
| `sliceUpdate` with both     | 1 row                                              | one of each            | the same time and note                                                                                                                                                 |
| `sliceStarted`              | `branch`, `onto`, `plan`, `planBlob`, `from`, `at` | `sliceStartedOnBranch` | `sliceBranchName`, `startsFromBranchName`, `docLocation`, `docBlob`, `planDraftedIn`                                                                                   |
| nothing                     |                                                    | `repoNamed`            | written once by `dalbo init`, after                                                                                                                                    |

## Designed before, never stored

Only names to change in the designs and documents, with no row to move.

| Now                                          | Was                                     |
| -------------------------------------------- | --------------------------------------- |
| `repoNamed`                                  | `repo`                                  |
| `sliceWorkflowSet`                           | `sliceWorkflow`                         |
| `branchMergedIntoSlice`                      | `sliceTakes`                            |
| `planPartWritten`                            | `planPart`                              |
| `slikHighlighted` with a `rowLabelled`       | `finding`                               |
| `rowSettled`                                 | `findingSettled`                        |
| `slikHighlighted`                            | new                                     |
| `referenceAttached`                          | new                                     |
| `commandRan`                                 | new, items 4 and 61's                   |
| `rowBlocked`, `rowUnblocked`                 | new, with item 36's                     |
| `rowLabelled`                                | new                                     |
| `candidateProposed`                          | `candidate`                             |
| `candidateIncluded`                          | `candidateBranch`                       |
| `candidateReadyToLand`, `candidateAbandoned` | `candidateEnded`                        |
| `candidateLandingTried`                      | `candidateLanded`                       |
| `runStarted`                                 | `runStarted`, now of any kind of run    |
| `runStageReached`                            | `candidateStage`                        |
| `runEnded`                                   | `runEnded`, `candidateEnded`, `taskRun` |
| `slikWritten`                                | `slik`                                  |
| `slikAddressedTo`                            | `slikTo`                                |

**Gone:** `taskRun` (in the run's report), `mergeOrder` (worked out from what each branch has merged in: the one another holds goes first),
`numberFromSender` and `numberInReview` (worked out: [the data page](../../../../guide/data/README.md), "Short references, for people"), `slice.plan` (in `planPartWritten`), and every count.

## What's hard, and what isn't

|                             | How hard                   | Why                                                                                                                                                         |
| --------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The renames                 | not                        | nothing else names these fields yet                                                                                                                         |
| Splitting `sliceUpdate`     | not                        | sorted by its fields                                                                                                                                        |
| Export, import              | some                       | items 15 and 43's, brought forward into this release; and `facts migrate`, built in slice-003a2c, comes to use them                                         |
| Evolu, rebuilt from the zip | hardest; to be tried first | each author's facts are signed into that author's own database; built new, nothing has to change in place                                                   |
| `sliceOwner`                | a matter of meaning        | most of the 11 owners recorded were the builders; a slice owner is now who sees it through. Moved as recorded, then set again by devalbo where it's changed |
| Where reports live          | open, slice-003a4's        | one for every run is too many for git; a folder beside the stores, kept for a while, is likely. The run's fact stays when its report is gone                |
| The size of slice-003a2a    | it grows                   | every slice command and its tests change names                                                                                                              |
