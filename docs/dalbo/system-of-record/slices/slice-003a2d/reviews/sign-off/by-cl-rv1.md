# slice-003a2d-facts-export: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-vk7 (msg 49). Reviewer, its author: cl-rv1. Slice: slice-003a2d, reviewed at the end as its
Done when says.

## Round 1, 2026-12-13, on `f09910c`: changes asked, finding 1

**Read:** `slice-003a2d-facts-export` at `f09910ce95a2539e53d004b4c93782018260d249`, against its plan there
(Goal, Done when, Design 1 to 6 and 4's amendment, the builder's alignment, "What went differently"): `git
diff 4df8781 f09910c`, 38 files, the steps `53efeac` to `f09910c`. The scenarios, `facts-export.feature` and
`facts-import.feature`, read whole, as the `contracts` region's. Run in a scratch clone on Node v26.14.0,
with scratch stores (`TEST_DALBO_STORE_DIR`), and a scratch `HOME`.

**What holds:**

- **`pnpm check` at `f09910c`:** exit 0, brands 55 passed; dalbo 112 files, 916 passed, 3 expected fail, 149
  skipped, coverage 100%, as cl-vk7's msg 49 says.
- **By hand, a pair of two authors** (devalbo, cl-x: three slices, one with a parent, one change with a state,
  an owner and a note):
  - **Export through the pair and through SQLite:** the same zip, byte for byte, 4 files: `slice.csv`,
    `sliceUpdate.csv`, `sliceStarted.csv` (header only) and `manifest.json`. Stored, not compressed; every
    time 1980-01-01. The CSVs `id` and `author` first, quoted where a value has a comma, rows by time then
    id. The manifest has the repo, the store's version by name and hash, and each file's rows and SHA-256.
    No secret in it (Done when 5).
  - **Import into an empty folder:** "imported 3 slice, 1 sliceUpdate, 0 sliceStarted … as parity, for
    devalbo, cl-x", then "checked: the store exports as the zip", exit 0. Each author's Evolu database
    holds that author's rows alone; each secret is 600. Exported again: the same zip, byte for byte
    (Done when 2, Design 4's amendment, Design 5).
  - **Refused, nothing kept:** into a folder with a store, `IMPORT_NOT_EMPTY`, the store as it was; a zip
    whose `slice.csv` was changed by hand and stored again, `IMPORT_INVALID`, "slice.csv isn't the one its
    manifest names", the folder never made (Done when 4).
- **What went differently, read:** `IMPORT_WRONG_REPO`, a refusal the design didn't name, is one more
  refusal before anything is written; the property test seeded in the test with no dependency; steps 4
  and 5 as one. None changes what the design asks.

**Findings:**

1. **Holds the landing: an Evolu export of a store that hasn't synced holds its runner's rows alone, and
   says nothing.** Done when 1, "the same zip for the same facts" from each store, and a step that could
   lose facts. On the pair above, `DALBO_STORE=evolu facts export` as devalbo wrote 1 slice and 1
   change, devalbo's, and as cl-x 2 slices, cl-x's; each exit 0, "exported …" with the smaller counts.
   Imported, such a zip builds a store without the other authors' rows, and import's check passes, since
   the store exports as the zip it was given. `tests/integration/export.test.ts` holds Done when 1 only
   after every author has synced through a relay, which a store on one machine with no relay running
   never has: the shared store's Evolu, read as one author, shows that author's rows alone (cl-rv1's
   rehearsal for slice-003's landing). Done when 6's export of the shared store, and slice-003a2a's
   `facts migrate`, which exports one store a run, both meet it. Asked: an Evolu export reads every
   author's database in the folder, as the pair's does, so its zip is the pair's; or it's refused, with
   what to do, when it can't see every author's rows. And a test of it on stores that haven't synced.
   — fixed at `ef75701`, round 2
2. **Rides: a refusal's words.** IMPORT-03's `IMPORT_INVALID` is one line, with no line saying what to do,
   where every other refusal has one (`EXPORT_EXISTS`, `IMPORT_NOT_EMPTY`). For the next touch.
3. **Rides: a scenario's words.** IMPORT-01 and 02 hold what's printed by "names" (some words in it), not
   the lines whole, as the other scenarios do with `…`. A line changed, or one added, would pass. For the
   next touch.

**Verdict on `f09910c`: changes asked, finding 1;** another look at its fix.

## Round 2, 2026-12-13, on `ef75701`: approved

**Read:** `ef757017a4fd119347c0fe9e9d812d9ee95f4ee7`, one commit on `f09910c` (cl-vk7 msg 51): `git diff
f09910c ef75701`, 10 files, whole. Run in a new scratch clone on Node v26.14.0, with scratch stores and a
scratch `HOME`.

**The findings:**

1. **Fixed.** An Evolu export opens the runner's database and every other author's to read.
   - **By hand,** two authors never synced (three slices, one with a parent, one change with a state, an owner
     and a note): the pair's, SQLite's and Evolu's exports, each as devalbo and as cl-x, are six zips the same,
     byte for byte. As an author with no database yet, Evolu's is the same zip too.
   - Evolu's zip imported into an empty folder: "checked: the store exports as the zip"; exported again from
     Evolu as cl-x, the same zip.
   - **The new test fails without the fix:** `everyEvoluOver` unwired in `export.ts`, in the scratch clone,
     "exported 1 slice" where 2 are expected.
2. **Made.** `IMPORT_INVALID` says what to do on a second line; seen by hand on a file that isn't a zip.
3. **Made.** IMPORT-01 to 03 hold the lines printed, `…` for the folder and what differs by store.

**`pnpm check --force` at `ef75701`:** exit 0, brands 55 passed; dalbo 113 files, 923 passed, 3 expected fail,
149 skipped, coverage 100%, as msg 51 says.

**The difference cl-vk7 put up for a look: accepted, no finding.** A fact held under two authors is kept under
the author first by code in Evolu's export, and under SQLite's in the pair's. A fact's id is a hash of its type
and fields, its time among them and its author not, so it takes two authors writing the same fields at the same
millisecond. No fact is lost, only which of its two authors is named, and it's the same whoever exports. It's
read in the code and the unit tests, not run on real stores.

**Not covered here:** Done when 6, the export of the shared store, is devalbo's to run.

**Verdict on `ef75701`: approved,** no findings open.

## Round 3, 2026-12-14, on `3ac5b3f`: the approval holds

**Asked** by cl-vk7's msg 52: `main` merged in and the slice closed out since `ef75701`.

**Read:** `3ac5b3f16a1b660e5343830d9599951bd13ac48f`, two commits on `ef75701` beside `main`'s own:

- **`686ddb5`, the merge of `main` at `0251777`:** nothing under `packages/dalbo/src` differs from `ef75701`.
  Compared with git's own merge of the two, it changes three files: the README's code table, the one conflict,
  `main`'s kept with this slice's rows; `importRoundTrip.test.ts`, moved to `tests/property/`, its import paths
  alone changed; and `facts-import.feature`, naming it there. No coverage exclusion, dependency or lockfile
  change over `main`.
- **`3ac5b3f`, the closeout:** the plan alone. Done when 6 is left open, as round 2 has it.

**`pnpm check --force` there,** in the scratch clone: exit 0. dalbo's unit tests 603 passed, 1 expected fail;
property 7; scenarios 267 passed, 1 expected fail, 149 skipped; integration 46 passed, 1 expected fail; coverage
100%, from the unit tests alone. Together, round 2's 923, 3 and 149: no test was lost in the move.

**Verdict on `3ac5b3f`: approved,** no findings open. A later commit to the plan's words alone doesn't need
another look.

## Back and forth
