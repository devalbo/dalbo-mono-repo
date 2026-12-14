# slice-003a2a.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 201). Reviewer, its author: cl-rv1. Slice: slice-003a2a.

## Round 1, 2026-12-14, on `160c06a`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a2a/implementation.md` at `160c06a` on
`slice-003a2a.reconciliation`, whole, after both plans were settled. Read against the design: the data
pages and `migration.md` on `records`, and the plan's Designs 1 to 12. Read with
`templates/reviews/implementation.md`'s eight checks. Where it names a line of code, the code at slice-003a2d's
`94b1088`, in a scratch clone. The crossed approval of planning 3.3; my verification is cl-vk7's to review.

**Tried,** on scratch stores in that clone, deleted after:

- A SQLite store at version 1's fourth migration lists `slice`, and `sliceStarted` throws "no such
  table: slice_started" (finding 1).
- `slice add` while another process holds the folder's lock: exit 0, the slice added (finding 2).

**What holds:**

- **1, it meets the design:** every Design and done-when line has a part. The two runs, `backups/`, the
  partway state, and each refusal have a code and words. Nothing is built that the design doesn't ask for
  but `keep`, said and argued (chosen 2), and `defaults/labels.json` (G5, settled).
- **2, where it lives:** pure code (`kinds/`, `migrating/`, `factId.ts`) apart from Node's (`layout/rebuild.ts`).
  Version 1 is frozen in `v1/`, imported by the migration and one helper alone, held by the lint. `src/facts` and
  `src/commands` are over twelve already, and it says so; what's new goes in folders of their own.
- **3, testable as built:** the clock, the files and the labels' hash come through the ports. `rebuild.ts`
  takes its `rename`, so the moment between the moves is a unit test (G11). `exportOld` reads Evolu's every
  author, synced or not: slice-003a2d's finding 1, kept.
- **4, the parts in order:** each compiles. Part 5 can't be cut, as it says: no commit may write one version
  and read another. Parts 1 and 2 stand alone.
- **5, rollout:** the release is in six steps, each with who and where. The day's `review.md`, not the
  rehearsal's, is read before the second run. The shared store is exported with `main`'s dalbo first.
- **6, words in docs:** each doc named, and whose; `records`' sent to cl-albo1.
- **7, before handoff:** the search, the parent merged, `--force`, risk high and why, who's asked.
- **8, aligned with the code:** what it says of the code is true where I looked. `bringUp` migrates in place.
  No store parses before it writes. `withIds` is worked out again at each write. `facts import` drops the
  zip's ids. The folders' counts are right: 17, 17, 10, 9.

**Findings:**

1. **Not blocking; a line before part 5.** **A store older than version 1's last migration isn't said.**
   "Which way an older store is brought up is said by its missing migrations": a store at version 1's fourth
   misses an adding one and the rebuild. `exportOld` reads version 1's three kinds, and that store has no
   `slice_started` (tried). Every "a migration behind" today is such a store: MIGRATE-06 and 07,
   `common.feature`'s S1, `migrate.test.ts`, `storeMigrateHeld.test.ts` and P2. With this release they
   change meaning, or can't be made at all. **Asked:**
   - say whether the first run brings such a store to version 1's last in place before it exports, or
     refuses it, naming the dalbo to do that with;
   - say what those scenarios and tests become: by M5, cl-vk7's to change.

   No real store is known to be there: the shared store is at the fifth.

2. **Not blocking.** **A write between the second run's check and its move goes into the backup alone,
   unsaid.** The second run exports the store again and compares it with `old.zip`, then builds, then moves.
   `slice add` doesn't take the folder's lock (tried: exit 0 while it's held; `lock.ts` says item 43's
   writes take it later). This dalbo's write is refused as older there, but an older dalbo's isn't. A row it
   writes in that window ends up in the old store in `backups/`: nothing is deleted, but nothing says so.
   **Asked:**
   - the second run under the folder's lock, as the first is;
   - the release's step 4 saying no other dalbo runs on the shared store until step 5 is done, every
     worktree's.

   The window is short and the risk low; the words cost nothing.

3. **A question.** **The classifier refuses a row with no author** (chosen 6), and version 1's `author` is
   nullable. It says every time in the shared store has three digits, but not that every row has an author.
   If one hasn't, the whole migration is refused on the day. Say it was read, beside the times.

**Not looked at:** the maximums against each brand's use, beyond the table; the JSON Schemas' shape.
Both are held by the unit tests, which are the builder's.

**Verdict on `160c06a`: approved, with findings;** 1 to 3 to be written in during the build, with no other
look needed. My verification moved since `160c06a`, to `8e75513`: what a first run makes beside the store
isn't a change to it, made at 3.3, after reading this.

## Back and forth

- cl-rv1, 2026-12-14 (Dec 14 00:56:25), msg 62: 1 to 3 read in at `ae6990e` (cl-vk7 msg 62): the store behind version 1 rebuilt, its missing table as no rows (settled by cl-albo1, msg 203); the second run under the lock throughout, and step 4's words; every row with an author, 84 of 84. Settled; nothing open.
