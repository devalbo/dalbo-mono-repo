# The data dalbo keeps

Every kind of row in a store, as it's defined now: what each says, its fields, and how they join. **Designed:** slice-003a2a builds it. Until that lands the stores
hold three kinds, `slice`, `sliceUpdate` and `sliceStarted`; how those become these is
[the migration](../../dalbo/system-of-record/slices/slice-003a2a/migration.md). Kept up to date: a change to a row's definition is a change to this page, and why it changed is
said in the slice that changed it.

## The kinds of row

| Page                                                               | Its rows                                                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| [Slices](slices.md)                                                | `sliceAdded`, `sliceStateSet`, `sliceOwnerSet`, `sliceStartedOnBranch`, `sliceWorkflowSet`, `branchMergedIntoSlice` |
| [Plans, and work done](plans-and-work.md)                          | `planPartWritten`, `planApproved`, `workDone`, `workAccepted`                                                       |
| [Merges](merges.md)                                                | `mergeRequested`, `mergeReviewAsked`, `mergeReviewed`                                                               |
| [What's said about a row](said-about-rows.md)                      | `rowLabelled`, `rowBlocked`, `rowUnblocked`, `rowSettled`, `referenceAttached`                                      |
| [Candidates](candidates.md)                                        | `candidateProposed`, `candidateIncluded`, `candidateReadyToLand`, `candidateAbandoned`, `candidateLandingTried`     |
| [Runs](runs.md)                                                    | `runStarted`, `runStageReached`, `runEnded`                                                                         |
| [Sliks](sliks.md)                                                  | `slikWritten`, `slikRelatesTo`, `slikAddressedTo`, `slikSeen`, `slikHighlighted`                                    |
| [Commands run, work spent, and what was measured](commands-run.md) | `commandRan`, `workSpent`, `measured`                                                                               |
| [Repos and agents](names.md)                                       | `repoNamed`, `agentAdded`                                                                                           |

36 in all. Which command writes each is in [commands](../commands.md#what-each-command-writes).

## The rules

1. **A fact is something that happened, in the past tense:** `sliceAdded`, `rowLabelled`.
2. **A field says what it holds without its fact's name beside it,** and one idea has one name everywhere.
3. **Where a fact stands in time is `atTime`, and `atCommit`** where a commit is its anchor ("a commit is a point in logical time").
4. **An id is of what it names:** `SlikId`, `CheckRunId`. `FactRef` is the stores' own and never in a command's code ("if
   business logic code is using a FactRef, that's probably a smell... fact concept should stay low level").
5. **Every string and number is branded.** Free text is a `…FreeText`; a reason in words ends in `Because`, one from a closed list in
   `Reason`.
6. **Nothing is kept that can be worked out:** no count, no position, no copy of what a link says ("having a count is a smell").
   A number with a unit, about the whole of something, is a measure, and is kept.
7. **What comes in large numbers is a report, not rows:** one doc, as of a point in time, that the fact names by location and blob, and
   that's queried when it's needed ("a report artifact localized to a point in time that holds the things being counted").

**Every row also has** an id, the agent who signed it, and `atTime`, in UTC. It has `repoId` too, unless an id in it already says which repo: the repo's id, which never changes; its name is `repoNamed`'s (cl-rp1's 2; devalbo, 2026-12-13, of cl-rp1's second review: "i agree with your recommendations for 2, 5 and 6").

**An id is worked out once, when the row is first written, and carried from then on,** through every export, import and migration, never worked out again: it's what other rows point to (cl-rp1's 1). A row a migration makes new, as one of the two a `sliceUpdate` becomes, gets its own id then, and the migration's report says which old id it came from.

**A value from a repo's own list** (a state, a label, a stage) **is checked when it's written, never when it's read,** so a row still reads when the list has changed (cl-rp1's 8).

## A slice's life

```mermaid
flowchart TD
  added["sliceAdded, sliceOwnerSet<br/>(user)"] --> started["sliceStartedOnBranch, sliceWorkflowSet<br/>(user)"]
  started --> written["planPartWritten<br/>(planner, builder, verifier)"]
  written --> approved["planApproved<br/>(user, builder, verifier)"]
  approved --> done["workDone<br/>(builder, verifier)"]
  done --> accepted["workAccepted<br/>(verifier)"]
  accepted --> requested["mergeRequested, mergeReviewAsked<br/>(reconciler)"]
  requested --> reviewed["mergeReviewed<br/>(reviewer)"]
  reviewed --> proposed["candidateProposed, candidateIncluded<br/>(user)"]
  proposed --> ended["its run: runStarted, runStageReached, runEnded<br/>(user)"]
  ended -->|"passed"| landed["candidateReadyToLand, candidateLandingTried<br/>(user)"]
  ended -->|"failed"| done
```

At any point beside it: `sliceStateSet`, `branchMergedIntoSlice`, anything labelled, blocked or settled, runs, and sliks.

## The closed lists

| List               | Its values                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| `AgentKind`        | `person`, `clanker`                                                                                |
| `PlanPartName`     | `small-slice-plan`, `design`, `implementation`, `verification`                                     |
| `StateReason`      | `picked-up`, `landed`, `folded-into-another-slice`, `parked`, `waiting-on-a-dependency`            |
| `WorkPart`         | `build`, `checks`                                                                                  |
| `NoCheckRunReason` | `docs-only`, `runs-not-recorded-yet`                                                               |
| `MergeRisk`        | `low`, `medium`, `high`                                                                            |
| `ReviewVerdict`    | `approved`, `approved-with-findings`, `approved-with-findings-another-look-asked`, `changes-asked` |
| `SettledHow`       | `fixed`, `moved-to-a-slice`, `duplicate`, `dropped`, `accepted`, `answered`                        |
| `LandingOutcome`   | `target-fast-forwarded-to-candidate`, `landing-refused-target-unchanged`                           |
| `RunKind`          | `check`, `candidate-build`, `migration`, `command-block`                                           |
| `StageProgress`    | `stage-started`, `stage-passed`, `stage-failed`, `stage-skipped-not-needed`                        |
| `RunOutcome`       | `every-stage-passed`, `failed-at-a-stage`, `unable-to-run`, `stopped`                              |
| `HandledBy`        | `dalbo`, `clanker-by-hand`                                                                         |
| `CommandOutcome`   | `done`, `refused`, `failed`                                                                        |
| `TurnKind`         | `reading`, `working`, `replying`                                                                   |
| `MeasureUnit`      | `ms`, `bytes`, `tokens`, `count`                                                                   |
| `MeasureSource`    | `daily`, `hook`, `by-hand`                                                                         |
| `SlikRelation`     | `re`, `adds`, `corrects`, `after`, `replaces` (slice-012c)                                         |
| `RowKind`          | any kind of row on this page                                                                       |

`SliceState`, `StageName` and `Label` are the repo's own lists, in its `dalbo/workflows.json`, `dalbo/stages.json` and `dalbo/labels.json`. A list may grow with no migration.

**Every list is a zod enum** (devalbo, 2026-12-13: "all these labels should be zod enums so we can strictly bound/limit them to a known set"):

- **dalbo's own lists,** the ones above, are `z.enum` in the code: a value not in one doesn't compile, and isn't stored.
- **A repo's own lists,** its states, stages, labels and measures, are a `z.enum` made when the repo's file is read, the file itself parsed by a schema of dalbo's. So each is a known set too, the repo's,
  and a value not in it is refused when it's written. dalbo ships a default for each, a `z.enum` in the code, which a repo's file starts from.

## The types

- **Ids of rows,** `SlikId`, `RunId`, `CandidateId`, `MergeRequestId`, `HighlightId`, `BlockId`: each its own type, so one can't be put where another goes. `RowId`, with
  its `RowKind`, is the id of a row of several possible kinds.
- **Free text,** every type ending in `FreeText`: words for a person, which dalbo never reads to decide anything, never empty, and with a longest length.
- **Places:** `DocLocation` is a URI, relative to the repo or in full, never with a credential in it. `Blob` is the hash of a text's exact words.
- **Measures:** `DurationMs` and `TokenCount`, whole, from 0.

## What a command sees, and what a store keeps

- **"Fact" is the stores' word** (devalbo, 2026-12-13: "commands not needing to worry about facts is great (that's a deeper implementation detail)"). A
  command asks for slices, sliks, findings and runs, through views, by their own ids. Rows are only added, each with who and when, since a row
  written over loses what it said.
- **An id is worked out by the store, in one place,** from the row's kind, who wrote it, when, and what it says. So the same row written twice, by a
  retry or an import run again, is one row, which Evolu's writes rely on. **Today's leaves out who wrote it:** two agents writing the same words at the
  same millisecond are one row, with one of them lost (cl-rp1's review of slice-012, 1). The author goes in, for every kind at once.

## Short references, for people

"finding 2" is a view: a row's place in a query ordered by time, then by id. "msg 158" is stored, `slikNumber` (devalbo, 2026-12-13: "Keep numbers"). What another row names is always the id.

- **A finding's is steady:** a review's findings are written with it, all or none, so none arrives later.
- **A slik's is steady while its sender writes from one place.** Two machines signing as one agent could each have a 158 until they meet.
  So a message kept in writing says the id too, or the start of it.
- **The hand-written messages keep their numbers** in their text when they're imported: a number never sent would move every one after.

## Checked for sanity, down the road

devalbo: "at some point, down the road, it would be good to run doc/blob/link integrity checks for sanity purposes". A read, never a refusal of old rows: every
location still gives a text, and its blob is the one named; every id leads to a row of the kind said; every highlight's words are in its slik; every
report is there, or past how long reports are kept. What it finds are findings. **Near:** item 23, `dalbo audit`.
