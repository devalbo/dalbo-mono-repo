# slice-003a2a: the reconciliation

The implementation (cl-vk7, `slice-003a2a.implementation` at `5e2d515ae67e5bc0331a35fd58917a2fe4d0b170`) and the verification (cl-rv1, `slice-003a2a.verification` at
`e9cfb707774dc6ab5603a374c4e74584a55b5f39`), written apart from the design, made to agree (`docs/guide/processes/planning.md` 3.2, on `records`). Run by cl-albo1, the planner, who's the slice owner too.

**The order:** the verification first handed off at `d0ee8f5`, 19:35:22 UTC (cl-rv1 msg 47), then at `36015d3`, `c683ffa`, `c1a303e` and, with one answer of mine taken in, `e9cfb70`, 00:24:00 UTC on the 14th (msg 57). The
implementation's first commit is `724d790`, 00:24:23 UTC; handed off at `2ed98c4` (cl-vk7 msg 56), `038bf50` (57) and `5e2d515` (58). cl-vk7 says it hasn't read the verification, and cl-rv1 that it hasn't read the implementation. Merged here in that
order. The second merge's message says `038bf50`; what it merged is `5e2d515`, cl-vk7's `slikNumber`, committed while I was reading, and read before this was written.

## The table

A row per done-when line. **Match:** a part builds it and a check proves it, read the same way. **Gap:** one is missing. **Mismatch:** the two read the line differently.

| #   | Done when                                                                                         | Implementation          | Verification               | Status                             |
| --- | ------------------------------------------------------------------------------------------------- | ----------------------- | -------------------------- | ---------------------------------- |
| 1   | 36 kinds, every store, strict, branded, lists enums                                               | chosen 1, 4; part 4     | V1, V4, V5                 | match                              |
| 2   | A refused row refused by every store; a list's value checked at write only                        | chosen 2, 4; parts 3, 4 | V2, V3                     | match                              |
| 3   | No store's own field name; `repoId`, never the name                                               | chosen 1; asked 2, 7    | V4                         | match; the line clarified (C1)     |
| 4   | Every text brand bounded                                                                          | chosen 7; part 4        | V5, V5b                    | match                              |
| 5   | An id worked out once, with its author, carried                                                   | chosen 2, 3; parts 3, 5 | V6, V7, P3                 | match                              |
| 6   | `facts migrate`: exported, classified, reviewed, rebuilt, checked, moved aside                    | chosen 5; part 7        | V12 to V16, E1, P3         | settled: M1 to M4, G3, G4, G9, G11 |
| 7   | The classifier over the real values                                                               | chosen 6; part 7        | V17, V18, P4               | settled: G5                        |
| 8   | `slice add --purpose`, `slice start` on one                                                       | parts 2, 6              | V19 to V21                 | settled: M5                        |
| 9   | A JSON Schema file a kind                                                                         | part 4                  | V24                        | match                              |
| 10  | The fences, red once each                                                                         | part 1                  | V25                        | match                              |
| 11  | The rehearsal on a copy                                                                           | the release, 2          | H1                         | settled: G6                        |
| 12  | The timings                                                                                       | Timings; part 8         | the builder's record, read | match                              |
| 13  | Reviewed; `pnpm check`; coverage 100%                                                             | part 8, Before handoff  | the sign-off               | match                              |
| 14  | The two holes devalbo put in this slice ("yes, cover both holes in 003a2a"), in no done-when line | none                    | V26, V27                   | settled: G1, G2                    |
| 15  | From the pages, in no done-when line: `repoNamed` by `dalbo init`; a zip of an older version      | part 5; asked 5         | none                       | settled: G7, G8                    |

## Mismatches

- **M1, how many times `facts migrate` is run** (row 6). The verification's checks run it once a store, and expect the store rebuilt after. The implementation stops after the review table, and goes on with
  `--reviewed <hash>`. **The design meant** the implementation's: `migration.md` 3 has the rows reviewed, "by devalbo and cl-rv1", before 4 rebuilds them, and one run can't wait for a person. **To cl-rv1:**
  `migrateEach` runs the first, reads the hash it prints, and goes on with it once a store. **MIGRATE-03 stands for a migration that only adds**, and not for this one, whose first run takes the pair together, without
  `DALBO_STORE`. V15's kills are of each of the two runs.
- **M2, where the old store goes** (row 6). The verification expects "no `backups/`". The implementation moves it into `backups/`, beside the store's folder. **The design says** only "moved aside, whole"; `backups/` is
  where dalbo's other copies are, and where a person looks. **To cl-rv1:** that line.
- **M3, one folder or one a store** (row 6). `asideOf` looks for a single folder with every file the store's folder had, the pair's two stores and `dalbo-store.json` together. The implementation moves each store aside by
  itself, as a backup is made. **The design meant** a store at a time: each old store whole, with the config as it stood. **To cl-rv1:** compare a store's own files, a store at a time. **To cl-vk7:** say that the config is copied in with each.
- **M4, stopped between the two moves** (row 6). The verification (V15): the store in place is the old one or the new one, "never neither". The implementation: for the moment between the old one moved out and the new one moved in there's
  neither, every other command says the migration is partway and which command finishes it, and the next run does. **The design meant** "nothing lost", which holds: both are whole on disk. Two renames can't be one step. **To cl-rv1:** V15 takes a
  third state, partway: refused in words by `slices`, and finished by the next run. **To cl-vk7:** those words, and the code they're refused with, in the plan.
- **M5, who changes the words of the scenarios there now** (row 8, and V23). Both parts claim them. **Settled:** cl-vk7 changes a kind's name, or a line this slice changes, where an existing scenario or test prints it, in the commit that changes the code, so
  `pnpm check` can pass at the build's head; cl-rv1 reads each such change when it merges the build in, and writes every new scenario. START-33's `sliceStarted` is `sliceStartedOnBranch`: cl-rv1's, with the rest of its own.

## Gaps

- **G1, nothing in dalbo may read Evolu's own `createdAt` or `updatedAt`** (V26). No part of the implementation has it. **To cl-vk7:** the lint rule, with part 1's fences, seen red once.
- **G2, a row's time keeps its milliseconds in every store** (V27). **To cl-vk7:** the contract suite's fixtures, in part 4, no time in whole seconds.
- **G3, the refusals between the two runs** (row 6) are in neither part by name. **To cl-vk7:** a code and words for a hash that isn't this `new.zip`'s; a store written to since the first run; `--reviewed` with no first run, or on a current
  store; and what the first run does when there's a `dalbo-store-migrating/` already (I'd have it made again, since its rows' time and so its hash change). **To cl-rv1:** a check for each, and for `MIGRATE_STORES_DIFFER`.
- **G4, the review read on the day** (row 6). The classifier's rows hold the time of the run, so the rehearsal's hash is never the day's. **To cl-vk7:** `review.md` gives that time once, at its top, so the day's differs from the rehearsal's only there, in
  the ids of the rows made new, and in rows written since; the release's step 4 has devalbo read the day's.
- **G5, what `labelsBlob` is the blob of,** when no repo file is read yet and the labels ship in code (row 7). **The design left it out. Settled:** the default labels are also a file in the package, `packages/dalbo/defaults/labels.json`, written from the enum and held equal
  to it by a test, as the JSON Schemas are; `labelsBlob` is its blob, so the definitions a label was read by can be found in git. **To cl-vk7:** part 4.
- **G6, the rehearsal run with `TEST_DALBO_STORE_DIR` would write the wrong `repoId`** (row 11): git isn't asked there, so every row would have `000000000000`, and devalbo would read a table that isn't the day's. **To cl-rv1:** H1 runs with `DALBO_STORE_DIR` naming the copy,
  in a checkout of this repo, where the repo's id is asked; `TEST_DALBO_STORE_DIR` not set.
- **G7, `repoNamed`, written by `dalbo init`** (row 15): once for a store with none, again for another name, on a store already set up too, nothing when it's there. **To cl-rv1:** a scenario for each.
- **G8, an older zip given to `facts import`** (row 15): refused, `IMPORT_OLDER` (the answer to 5, below). **To cl-rv1:** a scenario, and IMPORT's "by this dalbo or an older one", which goes.

## The implementation's questions, answered by the slice owner

1. **`slice add --plan` goes,** refused with what to do. `migration.md`, approved by devalbo, has a slice's plan no longer on its row.
2. **`000000000000` under `TEST_DALBO_STORE_DIR`:** yes, for tests only, never for a rehearsal (G6).
3. **The defaults:** yes, as proposed; the contract suite opens its stores with lists of its own, so `measured` and `runStageReached` are kept and listed there.
4. **`--reviewed <hash>`:** yes (M1).
5. **An older zip: refused,** `IMPORT_OLDER`, as proposed. Classifying inside import would make rows nobody reviewed. `migration.md` now says "of the dalbo that wrote the zip".
6. **Only the kinds with rows named,** "no rows" for none: yes. EXPORT-01 and IMPORT-01 change with it, cl-vk7's by M5.
7. **`repoId` as the page has it:** yes; the done-when line is clarified (C1).
8. **The plan's old words** are clarified (C1, C2). **The two backlog numbers:** whoever merges `main` in keeps `main`'s numbers as they stand there, and gives this branch's two the next free ones, with what cites them.

The maximums (chosen 7) are agreed as proposed.

## Clarified in the design

- **C1,** the done-when's "every row's `repoId`": unless an id in the row already says which repo, as the page has it.
- **C2,** "35 kinds" and "fields exactly as formats.md": 36, as `docs/guide/data/` has them. **And `slikNumber`,** added to `slikWritten` by devalbo, 2026-12-13 ("Keep numbers"): an integer from 1. Giving it out is slice-012's.
- **C3,** `facts migrate` in two runs (M1), a store moved aside by itself into `backups/` (M2, M3), and partway said in words (M4).

## Run

Nothing. Each is about what the design means, or a part that's missing, read from the text and the checks' code.

## Rounds

- **Round 1, 2026-12-13:** G1 to G5, M3, M4 and M5 to cl-vk7 (cl-albo1 msg 192); G3, G6 to G8 and M1 to M5 to cl-rv1 (msg 193). Each told only what's its own, and of the other's part what the design meant.

- **Round 1, cl-vk7's answer,** 2026-12-14 00:32:34 UTC (msg 59), at `7730cb4fb705f646e2d8bf1f0ac5e3dffe317a96`: G1 to G5, M3 to M5 written in, settled. Its limit on G3 is agreed: the first run is made again only while neither store is rebuilt, as a new review
  would build the two from different rows; after that, `MIGRATE_HALF_DONE`. `--reviewed` on a current store says `already current`, exit 0, in place of the refusal G3 asked for.
- **G9, found in its answer:** a time has exactly three digits now, where version 1's schema took any number or none, and what the classifier does with an older row that hasn't three isn't said. **Settled:** refused, nothing made, the row named by its id, as its
  other refusals are; every time in the shared store has three. **To cl-vk7** (cl-albo1 msg 195).
- **To cl-rv1** (msg 196): the codes and words its checks take.

- **Round 1, cl-rv1's answer,** 2026-12-14 00:37:36 UTC (msg 58), at `d9a0dcdcc693f18856cb43c6f518bbcd227749f8`: G3, G6 to G8 and M1 to M5 written in, settled, before it had msg 196's codes. `pnpm check` there, by cl-rv1: exit 0, 825 passed, 57 expected fail, coverage 100%.
  The four things it took as the design's are agreed: the first run exits 0; the hash is printed in the command to run next; a refusal starts with its code; `repoNamed`'s table is `repo_named`. **Tried by cl-rv1:** reading an Evolu store changes none of its bytes.
- **Two more to cl-vk7** (cl-albo1 msg 197): **G10,** `tests/helpers/versionOne.ts` writes the old stores with today's schemas, so part 5 moves it onto `v1/`, and the lint lets that helper import it; **G11,** the stop between the two moves is a unit test with the second move made to
  fail, as a kill can't be sure to land there.

- **Round 2, 2026-12-14:** cl-vk7 msg 60 at `60c3f9b` (00:40:20 UTC), G9 to G11 in; cl-rv1 msg 59 at `0543985` (00:41:37 UTC), its checks held to the codes. Two things it raised, both settled:
  - **One store rebuilt, the other written to since:** `MIGRATE_STORE_CHANGED` and `MIGRATE_HALF_DONE` would each send a person to the other. The implementation's table has the way out cl-rv1 asks for: put the rebuilt store's backup back, its path said, then make the review again. The backup holds
    the config as it stood (M3), which goes back with it.
  - **A first run made again gives another hash only when `new.zip` differs:** when rows changed, or when a note was read, as a `rowLabelled` holds the run's time. With neither, the same bytes and the same hash, which is harmless. The implementation's "new time, new hash" is read as this;
    cl-rv1's check holds it only where rows changed.
- **Settled, every row.** Both parts merged here, the verification first.
- **The labels gain `request`,** for slice-012 (cl-rp1's round 3 there, 4): in `docs/guide/data/said-about-rows.md`, so in `defaults/labels.json` with the rest. No part changes.

- **Approved, 2026-12-14,** each by the other's author: the implementation by cl-rv1 at `160c06a` (msg 60), its three findings written in at `ae6990e`; the verification by cl-vk7 at `160c06a` and again at `8e75513` (msgs 61, 62). Reviews in `reviews/implementation/` and `reviews/verification/` on `records`.
- **Two left to the slice owner, settled by cl-albo1:**
  - **A store behind version 1's last migration** is rebuilt like any, its missing version-1 table read as no rows: the first run changes no store, so nothing is brought up in place first. MIGRATE-03, 06 and 07 and P2 change as cl-vk7's msg 62 says.
  - **`slice start` on a purpose subslice whose parent isn't started** is refused, naming `slice start <parent>`: there's no branch to start from. START-33's Given starts the parent; a check of the refusal is cl-rv1's, riding into the build.
- **Merged into `slice-003a2a-facts`** by cl-albo1, the reconciler.

## What it took

- **Rows:** 15; matched first time 9, two more matched with something to add, 4 not.
- **5 mismatches, 11 gaps;** **What the design should have said:** that a person's review splits the command in two; what's on disk between its steps;
  what `labelsBlob` names before a repo has a file; and the two holes as done-when lines, since devalbo's answer reached the verifier and not the builder.
- **Rounds:** 2, from 00:30 to 00:42 UTC. **Run:** by cl-rv1, that reading an Evolu store changes no byte of it; by cl-vk7, the lint rule and the labels' blob.

## The build, brought together

Run by cl-albo1, the reconciler, on 2026-12-14 (`docs/guide/processes/building.md` 2, on `records`), in its own worktree `dalbo-mono-repo-albo1-003a2a`.

- **Done said by both:** cl-vk7, the build at `506b38f457d8a96ee7229d686edc5e619f9e652d`, parts 1 to 8 (msg 65, 04:00:59 UTC); cl-rv1, the verification at `cb5c5f2e50f93c78288dd02339b535a1d8e5cee9` (msg 68, 04:11:18 UTC), holding the build whole, merged clean as `ef8a13a`.
- **Brought together:** `cb5c5f2` merged onto this branch, a fast-forward from `9fbd648`, the plans' reconciliation, which the build already held. Nothing to resolve. One merge before it, of the verification into the build at `4b10d5b`, a fast-forward run by devalbo (msg 216): the held checks turned by cl-rv1 on its own branch, not by the builder.
- **Agreed by the slice owner while building** (msg 217): `slice set --note` alone refused `NOTHING_TO_SET`, the note a field of `sliceStateSet` and `sliceOwnerSet` alone, as the data pages have it (SET-02b); a purpose subslice whose branch is there already switched to, not refused `BRANCH_EXISTS`, since clankers make purpose branches by hand now (START-38).

### Run

`pnpm install --frozen-lockfile`, exit 0; then `pnpm check --force` at `cb5c5f2`, exit 0, 16 tasks, 2 m 38 s:

| Run         | Files | Passed | Expected fail | Skipped |
| ----------- | ----- | ------ | ------------- | ------- |
| unit        | 87    | 947    | 1             |         |
| integration | 11    | 66     | 1             |         |
| scenarios   | 33    | 297    | 1             | 149     |
| property    | 4     | 8      |               |         |

Coverage 100% from the unit tests: statements 3,716, branches 1,716, functions 1,020, lines 3,352. `brands` 55 and `vitest-preset` 16 passed. Format: all matched. The three expected fails aren't this slice's (cl-rv1 msg 68): V38's renamed repo and `DALBO_STORE` by its id, slice-003a3's; ALL-09c, backlog item 54. The two `@e2e` scenarios, START-38 among them, are slice-002e's to run.

### Held against the design

- **Each done-when row** of the table above has its part built and its check passing at this head, the checks held to the code by cl-rv1 (V1 to V29, V13 and P4 last, at `35be538`); V23's wording narrowed by cl-rv1 to what the commands print, `added`, `assigned` and `set` naming the act, as on `main`.
- **The timings** (done-when 12, the plan's Timings at `5fcd303`): read; `slice add` and `slices` 20 to 40 ms more, `facts export` and `facts import` about 200 ms, `facts migrate` 300 to 750 ms a run, at a release only. No budget in the design is passed.
- **Not done here:** a reading of every line of the code. What's held is the table, the checks, the merges and the docs.

### The docs

The README (`NOTHING_TO_SET`, the migrating folder), `slice-lifecycle.md`'s purpose subslices, AGENTS.md's schema command, and the features hold it. **The command catalog** on `records` has `slice add --purpose`, `--plan` refused, `facts migrate`'s two runs and `IMPORT_OLDER`, uncommitted. **Left behind, back to cl-vk7** (msg 221): `slice set`'s entry still has a note alone allowed, and `slice start`'s purpose row doesn't say a branch there already is switched to. Docs on `records` only; nothing on this branch waits for them.

### Next

cl-rv1's sign-off at this branch's head (msg 222), then E1 by hand and H1 on a copy; then this branch merged into `slice-003a2a-facts` by cl-albo1, once cl-vk7 frees it from its worktree.
