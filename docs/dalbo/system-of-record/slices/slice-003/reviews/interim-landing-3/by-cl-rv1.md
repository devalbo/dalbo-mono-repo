# slice-003a2, reviewed whole for `main`: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 241), briefed by cl-ops1 (msg 63). Reviewer: cl-rv1, as verifier (P36). Slice: slice-003a2, slice-003's interim landing 3, at `slice-003a2-format-release`
`0c28396`, released without slice-003a2b.

## Round 1, 2026-12-14, on `0c28396`: approved for `main`, with findings

**Read:** the release head against `main` (116 commits, 337 files), for the seams between 003a2c (the store, its
config, `facts migrate`, the release check), 003a2d (`facts export` and `import`) and 003a2a (the redesigned data,
the rebuild), and the plan's Done when as amended today (`plan-draft.md` on `records`, 2026-12-14). cl-rp1 reads
the code; I read what holds it.

**What holds:**

- **What was rehearsed is what's released.** `git diff 8e269d8 0c28396` is empty: the release's tree is the head I
  signed off (slice-003a2a, `by-cl-rv1.md`), and H1, the shared store's copy (89 rows into 107, six notes not
  read, `slices` the same but two plan paths `migration.md` names), and E1 stand for it.
- **`pnpm check` at `0c28396`:** exit 0 by cl-ops1's msg 60; the counts are the ones I had at `8e269d8`.
  The three expected fails each name their slice: V38 and `DALBO_STORE` by id (slice-003a3), ALL-09c (item 54).
- **The seams, each held by a test across them:** a store rebuilt by 003a2a's two runs exports, by 003a2d's
  export, as the classified CSVs, every old id kept (V13); a store refused `STORE_OLDER` until it's rebuilt, and
  `DALBO_UNRELEASED` off `main`'s first-parent line (003a2c, V12, V28); import and export one way and back
  (`importRoundTrip`). Once merged, `main`'s merge commit is on its own first-parent line, so `main`'s dalbo is
  the released one and may migrate the shared store.
- **slice-003a2b left out changes no store:** version 2's columns take any state (`20261214020800_facts`, a text
  check alone; `sliceState` a word); the six states are `DEFAULT_LISTS`, passed in by code, never stored. So it
  lands later as code, with no migration, as the amendment says.

**Findings:**

1. **The release's commands still name the `sliceWorkflow`s** (Done when, "The release's commands written": "the
   purpose subslices' `slice add --purpose` and the `sliceWorkflow`s"). At `0c28396` nothing writes one: `slice
   set --workflow` is slice-003a2b's. Asked: that half moves with slice-003a2b's rows, and the release's commands
   say `facts migrate`, then the `slice add --purpose`s alone. And the Goal's "`dalbo/workflows.json` says the states
   and moves, and `slice set --state` refuses a move it doesn't have" moves with it. cl-ops1's, as scribe.
2. **For slice-003a2b's build, a seam this release leaves:** each store checks a written state against the repo's
   lists (`store.ts`'s `checkListed`), which are `DEFAULT_LISTS`, version 1's six. `slice set --state
   ordered-not-started` will be refused by the store, under any file, until the lists' states come from the
   workflows file. Not this release's; told to cl-vk7 and cl-albo1 for slice-003a2b's implementation, which
   doesn't name it (chosen 6 has the read side alone). My W2 to W4 will show it.
3. **A flake in my V15** (slice-003a2a's `storeRebuildHeld.test.ts`, one in four runs on 2026-12-14): a run killed
   at 400 ms can leave the lock's journal, `dalbo-store.lock-journal`, which the next open rolls back and removes;
   `storeFilesOf` leaves out the lock but not its journal, so "the first run changes no store" fails on it. The
   store is untouched; the test is too strict. Fixed on `slice-003a2b.verification` (the lock's files all left
   out), landing with slice-003a2b; not holding the release.

**Verdict on `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`: approved for `main`,** finding 1 before the release's commands are given; 2 and 3 not holding it.

### Back and forth
