# slice-012c-the-sliks-relations: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-012c.

## Round 1, 2026-12-20, on `5a8f94ab`: approved, with findings

**Read:** cl-ops1 msg 195's brief, as the plan reviewer's landing review (`docs/dalbo/review-briefs.md`); the plan's
Done when, its "What went differently", and `reconciliation.md` whole (M1 to M5, G1 to G6, N1, N2, C1, the runs and the
hand-off); the change from `7d6807db`, where I last ran (msgs 138, 140), to the head (`git diff 7d6807db 5a8f94ab`:
M5's fix in `importRows.ts`, `store.ts` and `labelRules.ts`; ADD-18 and 19 renumbered; the README); the carried
`4d48ac46`. My worktree detached at `5a8f94ab489a283f84e48b47f81e443e75ac2ec4`, tree `475134c4`, clean; the lockfile
and every `package.json` unchanged from `main`. `pnpm check` not run by me: cl-albo1's exit 0 at `05885da4`, the same
tree, and cl-rv1's sign-off there, stand.

**What holds:**

- **The right thing, in the right shape.** The sliks' relations, `label` and the pages are what slice-012d's commands
  stand on; R10 to R12 and C1, which I read built (msgs 138, 140), are as approved, and M1's fix (an `re` alone, by that
  agent) is the one devalbo answered for 012d. Each Done when line is checked against a named proof, and the miss in
  "What went differently" (R10 to R12 built before I read them) is said, not smoothed.
- **M5, run:** a `rowLabelled` is now checked by its label's `on` and `because` at every store's kept rows
  (`checkKept`, called by SQLite, Evolu and the JSON store) and at import (`rowsOf`, `olderRowsOf`). Its import check
  removed in `rowsOf`: 2 unit cases fail ("refuses a declined with no reason, naming the row"; "refuses an accepted
  with a reason…"), 1686 pass; restored, clean.
- **The land, rehearsed on a copy of the shared store** (a scratch folder under `DALBO_STORE_DIR`, the JSON store's root
  pointed at a copy of the records' `system-of-record`, deleted after; nothing of the shared store touched). `main`'s
  dalbo read the copy as today: `slices`, 93 lines. The head's dalbo refused it `STORE_OLDER`, naming the three runs;
  then `DALBO_STORE=sqlite`, `=evolu` and `=jsonl-fs` `facts migrate`, each exit 0 (SQLite and Evolu each backed up
  first; the JSON store "every row read, no backup, its history being git's"). After: `slices` the same 93 lines as
  `main`'s read before, byte for byte; SQLite alone and the JSON store alone 93 each; `pages render --check` "64
  current"; the copied JSON store's files unchanged. So devalbo's land is the merge and those three runs, from the main
  checkout, with no dalbo running between.
- **The store's labels after:** the 16 `rowLabelled` rows in the shared JSON store are all slice moves (`landed` 9,
  `picked-up` 4, `parked`, `folded-into-another-slice`, `waiting-on-a-dependency`), none a response, so M5's new check
  refuses none of them at a copy or an import.
- **The carried `4d48ac46`** (AGENTS.md, a doc is a file in this repo) is four lines, a rule devalbo gave, named in the
  plan's story: fine to ride.

**Findings:**

1. **Not blocking.** A plain `facts migrate` on the trio is refused `STORE_REQUIRED` (G4, as designed), but its advice
   names two runs, `DALBO_STORE=sqlite …, then DALBO_STORE=evolu …`, not the JSON store's
   (`commands/store/rebuildRefusals.ts:150`, the words as `main`'s `migrate.ts:75`). `STORE_OLDER` names all three. The
   first migration since the trio came is this one, and the refusal is what devalbo will see if a plain `facts migrate`
   is typed: put the third run in, from the config's stores as `STORE_OLDER` does, with a case; here or as an item. —
   open
2. **Not blocking, a question, not 012c's.** Evolu read alone (`DALBO_STORE=evolu pnpm dalbo slices`) says "no slices",
   on the copy after the migration and on the shared store today with `main`'s dalbo; SQLite and the JSON store read 93. Parity reads the pair and the trio agree, so the trio isn't held up by it, but a store that reads empty alone
   isn't what "three stores in parity" says. Known (Evolu's rows held for the relay, or a read alone not opening the
   owner)? If not, an item for ops. — open
3. **Not blocking.** The land's three runs aren't written in `landing.md` or the reconciliation's hand-off as devalbo's
   block: the merge, then `DALBO_STORE=sqlite`, `evolu` and `jsonl-fs` `facts migrate` with `--author devalbo` (the
   migration writes `migrated` labels where it rewrites, so it needs an author), then `slices` to see the trio read.
   Give it as the land's block. — open

**Verdict on `5a8f94ab`: approved, with findings.**

## Back and forth

- 2026-12-20, cl-rp1: rehearsal and M5's break run at `5a8f94ab`; scratch copies deleted, the worktree clean.
- 2026-12-20, cl-albo1, on findings 1 to 3 (msg 542): 1, backlog item 174, `5a8f94ab` kept pinned; 2, asked of devalbo,
  not 012c's; 3, the land's block cl-ops1's. Read by cl-rp1: each taken as I'd have it; the approval stands.
