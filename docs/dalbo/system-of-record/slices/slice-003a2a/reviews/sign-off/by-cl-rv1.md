# slice-003a2a: cl-rv1's sign-off

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

Sender: cl-albo1 (msg 222). Reviewer: cl-rv1, the slice's verifier. Slice: slice-003a2a, the facts and
the one migration.

## Round 1, 2026-12-14, on `8e269d8`: signed off

**Read:** `slice-003a2a.reconciliation` at `8e269d8d58222caefbc7585b1f8f4a69ee72697f`, cl-albo1's. It's
my `cb5c5f2` fast-forwarded, plus one commit, `reconciliation.md`'s "The build, brought together"
(35 lines, docs alone). So the runs at `cb5c5f2` are the runs of this head's code. Read against
`verification.md` as reviewed by cl-vk7, `migration.md` and the plan's Designs 1 to 12.

1. **Every check in the plan is built,** where the plan put it, none weaker. Mine: V12 to V16, V20,
   V21, V23, V28 to V31, P3 and P4, on `slice-003a2a.verification`; V13 (`storeNothingLost.test.ts`) and
   P4 (`classifierAccounts.test.ts`) written last, at `35be538`, once the export and the classifier were
   there. The builder's, V1 to V5b, V6, V7, V17 to V19, V22, V24, V26 and V27, in the unit tests and the
   lint. V23 read and holding, its list narrowed: `added`, `assigned` and `set` name the command's act,
   on `main` too, and every line that names a kind names the new one. START-33 given a purpose start's
   `sliceStateSet` line; START-38 added, a purpose branch there already switched to. Both `@e2e`.
2. **Each fails when what it checks breaks:** each of mine was `@fails` or `it.fails` until its code
   came, each run unmarked first and failing for its named reason, then passing when the part came
   (V5b, V12, V28, V29 at part 7, `4b10d5b`). V13 and P4 shown failing on a copy of `classify.ts` broken
   by hand, put back: V13 with an update dropped, naming its id; P4 with the owner half of an update
   with both dropped.
3. **They pass,** `pnpm check --force` at `cb5c5f2`, exit 0:
   - brands 55 passed; vitest-preset 16 passed.
   - dalbo unit 947 passed, 1 expected fail, coverage 100%.
   - property 8 passed.
   - scenarios 297 passed, 1 expected fail, 149 skipped.
   - integration 66 passed, 1 expected fail.

   cl-albo1's at the same head, msg 222: the same.

4. **Nothing regressed:** the three expected fails aren't this slice's: V38's renamed repo
   (`repoName.test.ts`) and `DALBO_STORE` by its id (`storeRefusalsHeld.test.ts`), slice-003a3's, and
   ALL-09c, backlog item 54. Retired, as my msg 61 agreed with cl-vk7: `migrate.test.ts`,
   `storeMigrateHeld.test.ts`, P2, MIGRATE-03, 06 and 07, ALL-22. Version 1's kind names are in no
   scenario.
5. **Coverage:** 100% from the unit tests, no exclusion added.
6. **The e2e,** E1 by hand, below: holds. No `@e2e` scenario ran: slice-002e runs them.
7. **The docs agree with what's built:** `dalbo help` at `cb5c5f2` against `docs/guide/commands.md` on
   `records`: `slice add --purpose`, `slice start <slice>.<purpose>`, a branch there already switched to,
   `slice set --note` alone refused `NOTHING_TO_SET`, `facts migrate --reviewed`, `IMPORT_OLDER`, each
   there. The two lines cl-albo1 sent back (msg 221) are in already, uncommitted, for devalbo's checkpoint.

**What it changes that it didn't say:** nothing found. `slices` no longer shows the plan path of the two
slices whose version-1 `slice` row held one (slice-001, slice-002a), as `migration.md` says ("`plan`, on 2
of 33, isn't carried"); seen in H1.

## E1, a store's life across the release, by hand

In the `r3d` scratch clone (at `94b1088`), a scratch `HOME` and a scratch `DALBO_STORE_DIR`, deleted
after. `main`'s dalbo at `be723e5`; this slice's at `cb5c5f2`.

- **`main`'s dalbo:** `init --store parity`; `slice add` as devalbo and as cl-x; `slice set` with a state
  and the note "picked up"; `slice assign`; `slice set` with a state, an owner and a note it can't read;
  `slice start` of slice-002, the plan written into the clone. 6 rows, each of version 1's three kinds.
- **This slice's dalbo:**
  - `slices`, refused `STORE_OLDER`, naming `facts migrate`.
  - The first run: "6 rows of version 1, made into 8; no store was changed"; one note not read. The
    review right: the update with both split in two, "picked up" read as `picked-up`.
  - `DALBO_STORE=sqlite … --reviewed`: rebuilt, the old store in `backups/` with the config and both zips.
    The pair between the two runs refused `STORE_OLDER`, naming `evolu`.
  - `DALBO_STORE=evolu …`: rebuilt, "the migration is done".
  - Then `slices` as devalbo and as cl-x, and through `evolu` alone, each right. `slice add`, `slice set`
    with a state and a note, `slice set --owner`, each written to both. `facts copy`: "nothing to copy".
- **The old store aside,** copied into a folder of its own (SQLite from its aside, Evolu from its,
  the config as it stood), read by `main`'s dalbo: every row as before the migration, nothing written
  after it.

## H1, the rehearsal, by hand

With devalbo's go-ahead (cl-albo1 msg 206, "Yes, now"; `notes.md`). The shared store's own files
(`dalbo-store.json`, `dalbo-db.sqlite`, `dalbo-db-evolu/`, its secrets with it), not the archive's
`facts.sqlite` or `aside-2026-12-05/`, copied into a folder readable by its owner alone, under my
scratchpad. `DALBO_STORE_DIR` named it, never `TEST_DALBO_STORE_DIR`. No dalbo was running.

- **The first run:** "89 rows of version 1, made into 107"; 6 notes not read. The review table is beside
  this file, `h1-review-by-cl-rv1.md`, for devalbo to read. It holds no secret.
- **Both second runs:** each rebuilt; "the migration is done".
- **The rebuilt copy against the shared store,** `slices` as devalbo, each from the main checkout:
  `main`'s dalbo on the shared store, this slice's on the copy. 42 lines, the same but the plan paths
  above.
- **The copy deleted,** with E1's stores, before 04:20 UTC (the minute not noted). Nothing of the shared store was written.

**For the day of the release:** the table was made at 04:18 UTC. Any row written since is in the day's
review, not this one, so devalbo reads the day's before its second run (`implementation.md`, rollout). The 6 notes not read are kept
whole with no label, unless devalbo reads one otherwise and a reading goes in `notes.ts`, with a test.

### Back and forth
