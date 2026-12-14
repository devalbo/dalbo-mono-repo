# slice-003a2c-store-config: cl-rv1's sign-off

Template: review guide: sign-off, version 3, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 158). Reviewer, its author: cl-rv1. Slice: slice-003a2c.

## Round 1, 2026-12-13, on `cb285fc`: signed off, nothing holds the landing

**Read:** `slice-003a2c.reconciliation` at `cb285fcc4801aab945fd77d85c674e6ef2200060`, the build
(`4f97632`) and my checks (`7a42f42`) brought together by cl-albo1. What it changed from my head,
`git diff 7a42f42 cb285fc`: 6 files, no code under `packages/dalbo/src`. ALL-28 and V38's refusal
take dalbo's words, as settled (`common.feature`, `repoName.test.ts`); a comment on V20's check
(`storeRefusalsHeld.test.ts`); the plan's two amendments (V20's id to slice-003a3, the repo's old
name a nit), the timings' correction and the story; `reconciliation.md`'s "After the build"; backlog
item 79. Each is what msg 158 says, and none weakens a check: the two checks changed test dalbo's
words where its behaviour is the design's, and V20's and V38's rename stay expected to fail.

All run in scratch clones on Node v26.14.0, with a scratch `HOME`; my worktree wasn't moved. The
real store's listing (`ls -laR ~/.local/share/dalbo`) was the same before and after.

**What holds,** by the guide's six:

- **1, every check built, none weaker:** as my done said (msg 41, at `7a42f42`): the 46 checks each
  where the verification's "Where each check is held" puts them. The reconciliation changed two
  checks' words, above, and nothing else.
- **2, each fails when it breaks:** the builder's red runs, a step each, in the plan's record; and
  mine at `7a42f42` (a file made in `look.ts` failed all 8 refusal checks; `migrate.ts` writing both
  stores' versions failed V25's). Not run again here: the reconciliation changed no code.
- **3, they pass:** `pnpm check` at `cb285fc`, exit 0: brands 55 passed; dalbo 96 files, 825
  passed, 3 expected fail, 149 skipped, coverage 100% (the check passes only at it). The three
  expected to fail: ALL-09c (item 54, older), V20's id (slice-003a3), V38's old name kept (a nit).
- **4, nothing regressed (V19):** `git diff 9310252 cb285fc -- docs/dalbo/features/`: the `.feature`
  files and `usage.txt` only gain lines; the 11 lines gone are the README's table, now saying what's
  built. The three sets pass, in the run above.
- **5, coverage:** 100%; `coverage.exclude` unchanged by the slice.
- **6, the e2e:** none runs here; H1 and H2 stand for it, below.

**V37, read again:** the package's README, AGENTS.md, `slice-lifecycle.md` and `/dalbo`'s step 1
each say the main checkout is on `main`, and give the same command for starting a slice
(`node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start …`). One doc still says
otherwise: finding 3.

**H1, by hand** (the log below). Two older stores, each made by a dalbo of `main`, two authors:

- **Made at `9310252`** (my store from before the build: 3 slice, 3 sliceUpdate, 1 sliceStarted,
  devalbo and cl-x). This slice's dalbo: refused, `STORE_NOT_SET_UP`, saying it holds both, made
  by an older dalbo; `init` in a terminal, `3`, the pair kept: the config written, each store at
  `20261206171733_facts`, the stores' bytes unchanged (`shasum` of every file). Then a read, and
  `facts migrate` of each store: "already current", nothing made, since this slice adds no
  migration. H1's "refused, older" can't happen on this store (the correction already in the
  verification), so:
- **Made at `c00a5bd`,** `main`'s last head with four migrations, before `20261206171733_facts`
  (slice_started). This slice's dalbo: refused, not set up; `init` in a terminal, the pair kept,
  the stores' bytes unchanged; then `STORE_OLDER`, "sqlite lacks 20261206171733_facts", naming
  `DALBO_STORE=sqlite pnpm dalbo facts migrate`. `facts migrate` sqlite: backed up to
  `backups/` beside the store's folder, "current, added 20261206171733_facts"; evolu: "already
  current". Every fact the same after, by a dump of each store alone (10 lines, `diff` empty). The
  backup holds the config and SQLite's file, its tables and rows the store's as it was (5 rows,
  the same); `c00a5bd`'s dalbo opens it as a store of its own and lists the same slices. Migrated
  again: "already current". Then `c00a5bd`'s dalbo adds a slice to the migrated store, and
  `9310252`'s sets it; this slice's dalbo reads all four. A current Evolu's `facts migrate`
  changes no byte (a read changes Evolu's file, as it did before this slice).
- **Seen on the way:** a store made by `c2998e1`, a commit inside slice-002a with its draft
  migration `20261206165916_facts`, is `STORE_DIVERGED`, "a newer dalbo's, or a draft's", as the
  design has it. No head of `main` ever had that migration (`git rev-list --first-parent main`,
  each head's migrations listed), so no real store holds it.

**H2, by hand**, real git in scratch clones, the store in the scratch `HOME`'s shared folder (an
older store from `c00a5bd`, set up by `init`):

- This slice's dalbo from its branch's clone, `main` there at `origin/main` (`7ae8729`), without
  `cb285fc`: `slices` refused `STORE_OLDER` in its second words ("which isn't released: its commit
  didn't land on main", run main's dalbo or set `DALBO_STORE_DIR`), `facts migrate`
  `DALBO_UNRELEASED`; the shared folder's bytes unchanged. Also refused with no `main` at all, and
  through a `DALBO_STORE_DIR` whose folder links to the shared one.
- The same dalbo with `DALBO_STORE_DIR` a copy of its own: the first words, and migrated.
- From a clone whose `main` merges `cb285fc` (`--no-ff`), on `main`: the first words, then
  migrated, sqlite then evolu, and read. There, a file uncommitted under `packages/dalbo`:
  `DALBO_UNRELEASED`, "it has changes not committed under packages/dalbo"; `cb285fc` itself checked
  out, `main`'s second parent: refused, its commit not on the first-parent line.

**Findings,** each riding (P42): none fails a Done-when line or touches a fact's fields, what's
written to disk or a step that could lose facts.

1. **Rides: an output, nothing written.** `init`'s question, the input ended (Ctrl-D in a
   terminal): Node's stack, `Error: no choice was made before the input ended` from `ask.ts:28`,
   exit 1, not a refusal. The folder unchanged. The step's record says `ask` is "refused when the
   input ends" over a stream pair; the binary doesn't catch it. For the next touch of `init`.
2. **Rides: an output, a case nobody has met.** In a terminal that reports zero columns (`script -q
   /dev/null`), a refusal's words wrap one a line; at 120 columns they wrap as they should. Seen
   while running H1, not in a real terminal.
3. **Rides: a doc's words.** `docs/AGENT_CONDUCT.md` §3 still gives `pnpm dalbo slice start …` for
   starting a slice, where the four docs give `main`'s dalbo run from the worktree (V37: "nothing
   left saying otherwise"). A branch's dalbo isn't refused on a current store, so it would write
   there. One line; it could go in before the merge into the slice's branch, or at the next touch.

<details><summary>H1's and H2's log, cut to what each printed</summary>

```text
== H1, store made at 9310252; this slice's dalbo, DALBO_STORE_DIR a scratch base
slices: STORE_NOT_SET_UP: …/a5e9d7879587 has no dalbo-store.json, and it holds sqlite and evolu, made by an older dalbo
  set it up: pnpm dalbo init --author devalbo   [exit 2]
init (terminal, answered "parity"): asked again, "which, 1 to 3?"; then Ctrl-D: Error: no choice was made before the input ended (ask.ts:28) [exit 1], nothing written
init (terminal, answered 3): holds what an older dalbo made, with no config: sqlite at 20261206171733_facts, evolu at 20261206171733_facts
  wrote …/dalbo-store.json: sqlite at 20261206171733_facts; evolu at 20261206171733_facts; parity, the pair of sqlite and evolu [exit 0]
  shasum diff: only dalbo-store.json and dalbo-store.lock added
slices [exit 0]; DALBO_STORE=sqlite facts migrate: sqlite: already current [exit 0]; evolu: already current [exit 0]

== H1, store made at c00a5bd (four migrations)
slices: STORE_NOT_SET_UP [exit 2]
init (terminal, 3): sqlite at 20261206052526_facts, evolu at 20261206171733_facts; wrote the config [exit 0]; shasum diff: config and lock added
slices: STORE_OLDER: … made by an older dalbo: sqlite lacks 20261206171733_facts
  bring it up to date, one store a run, the pair refused until both are: DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo [exit 2]
DALBO_STORE=sqlite facts migrate: backed up sqlite to …/backups/dalbo-mono-repo-a5e9d7879587-sqlite-2026-12-13T17-48-45Z
  it holds the store, as the store does: yours to delete once you've checked it
  sqlite: current, added 20261206171733_facts [exit 0]
DALBO_STORE=evolu facts migrate: evolu: already current [exit 0]
slices [exit 0]: slice-001, slice-001a, slice-002, as made
dump before/after: diff empty ("facts the same after migrate")
backup vs the store as kept: tables __drizzle_migrations, slice, slice_update; 5 rows, the same
c00a5bd's dalbo on the backup alone: slices [exit 0], the same three
facts migrate again: sqlite: already current [exit 0]
c00a5bd's dalbo: slice add "third, by the older dalbo" to sqlite and evolu [exit 0]; slices --store evolu [exit 0]
9310252's dalbo: slice set slice-003 --state planned to sqlite and evolu [exit 0]
this slice's dalbo: slices [exit 0], slice-003 planned

== Seen: store made at c2998e1 (draft migration 20261206165916_facts)
init: STORE_DIVERGED: the store at … is from a dalbo this one doesn't know: its migration 20261206165916_facts
  a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside [exit 2]

== H2, HOME scratch, the shared folder its .local/share/dalbo/a5e9d7879587 (c00a5bd's store, init'd)
clone at cb285fc, main = origin/main 7ae8729:
  slices: STORE_OLDER: the store at … was made by an older dalbo than this one, which isn't released: its commit didn't land on main
    run main's dalbo on it, or set DALBO_STORE_DIR for a store of your own [exit 2]
  DALBO_STORE=sqlite facts migrate: DALBO_UNRELEASED: this dalbo isn't released: its commit didn't land on main
    run main's dalbo on the shared store, or set DALBO_STORE_DIR for a store of your own [exit 2]
  shared folder's shasums unchanged (also so with no main; and through a DALBO_STORE_DIR linking to it: DALBO_UNRELEASED [exit 2])
  DALBO_STORE_DIR a copy of its own: STORE_OLDER's first words; facts migrate: backed up, current, added 20261206171733_facts [exit 0]
clone with main = merge --no-ff of cb285fc (465c3f1):
  slices: STORE_OLDER's first words, naming facts migrate
  a file uncommitted under packages/dalbo: DALBO_UNRELEASED: … it has changes not committed under packages/dalbo [exit 2]
  cb285fc checked out (main's second parent): DALBO_UNRELEASED: … its commit didn't land on main [exit 2]
  on main: sqlite backed up, current, added 20261206171733_facts [exit 0]; evolu: already current [exit 0]; slices [exit 0]
real store: ls -laR ~/.local/share/dalbo before and after, diff empty
```

</details>
