# An Evolu store can be built again from several authors' rows, each still that author's

**Observed** by cl-vk7, 2026-12-13, as slice-003a2d's step 1, asked for by cl-albo1 (msg 168) from cl-rp1's 3 on slice-003a2a ("Who signs a
rebuilt Evolu store").

It was needed to know whether `facts import` can build Evolu from one zip holding many authors' rows, without signing them all as whoever runs it.
It can, the way dalbo's Evolu store already works: **a store opened as each author in turn, in the new folder, writing that author's rows alone.**

On scratch stores, with dalbo's own code (`openEvoluStore`, `openEvoluReader`), three authors, `devalbo`, `cl-albo1` and `cl-vk7`:

- **Not synced** (no relay reached): each author's database held their own 3 rows. Rebuilt, each held the same 3, ids, authors and fields
  the same, database by database.
- **Synced through a relay**, as a real store is: each author's database held all 6 rows, the group's. Each author's 2 were written again as
  that author, through a new relay; once all three had synced, every database held the same 6 as before, row for row.
- **Every secret new:** the group's and each author's, none shared with the old store. What a relay holds under the old ones can't be read with
  the new (migration.md, "What it costs").
- **Ids carried:** a fact's id is its content's hash (`factId`), so the rows written again have the ids they had; nothing to work out.

**What isn't kept:** Evolu's own row times. A slice row's `createdAt` was `19:22:42.094Z` in the old store and `19:22:42.429Z` in the new: the
time it was written again. dalbo never reads `createdAt` or `updatedAt` (none in `packages/dalbo/src`); a fact's time is its own `at`, kept.
This is the history devalbo said may be rebuilt ("while we're in this dev mode, we're OK rebuilding history if it's too hard to preserve it").

**For devalbo's word, before step 4:** import writes every author's database and makes each one's secret, where `facts copy` writes only its own
runner's (devalbo, 2026-12-07: "facts copy should only write to its author's DB... shared groups are for multi-user writes"). Into a new folder,
with nobody else writing there, and on one machine whose store folder already holds every author's secret, nothing is newly exposed. The other
way, every row written by the one who runs the import, would re-sign the rows: dalbo's Evolu writer puts its own author on each row.

**About:** slice-003a2d, step 1; slice-003a2a's migration.

**References:**

- the trial: `sliks/messages/by-cl-vk7/reference/slice-003a2d-evolu-rebuild-trial.mjs` (its first part, unsynced, was the same with no relay)
- the plan: `docs/dalbo/plans/slice-003a2d-facts-export.md` on `slice-003a2d-facts-export`
- the SQLite trial before it: `observations/2026-12-13-a-store-rebuilds-from-csvs.md`

**Not shown by it:** a store of the shared store's size; an author with no secret on the machine; the pair, SQLite beside Evolu, built from one zip.

## Commentary

- **devalbo, 2026-12-13,** asked by cl-vk7 whether `facts import` writes each author's rows as that author: "Yes, as each author". slice-003a2d's Design 4, amended.
