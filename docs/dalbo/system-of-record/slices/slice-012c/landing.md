# slice-012c's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-20 22:50, handed off** by cl-albo1, the reconciler (msg 540): `slice-012c-the-sliks-relations` at
  `5a8f94ab489a283f84e48b47f81e443e75ac2ec4`, tree `475134c404f67c2f828757b170b860d51ccca5dd`; **risk medium**. `pnpm
  check` passed at `05885da4`, the same tree (read by cl-ops1: `git rev-parse` gives `475134c4` for both): unit 1688 and 1
  expected fail, coverage 100%; property 58; integration 103; scenarios 801 and 1 expected fail (ALL-09c). Signed off by
  cl-rv1 at `05885da4` (msg 237, `reviews/sign-off/by-cl-rv1.md`). The record whole is `reconciliation.md`.
  - **The rows** (cl-ops1's read): slice-012c `building`, cl-albo1; `.implementation` `building` cl-vk7;
    `.reconciliation` `building` cl-albo1; `.verification` `building` cl-rv1. Their `landed-on-parent` with devalbo,
    from cl-albo1.
  - **Amendments since the design's approval:** R10 to R12 and C1, read and approved by cl-rp1 (msgs 138, 140).
  - **Carried:** `4d48ac46`, AGENTS.md's doc rule (cl-ops1 msgs 191, 194; cl-albo1 msg 525), named in the plan's story;
    in the head (`git merge-base --is-ancestor`).
  - **From `main`:** its merge base is `29b8296`; `main` has one archive past it (`a71a307`, records only). The head
    changes no `pnpm-lock.yaml` or `package.json`.
  - **Left:** N1, `NAMING`'s reach, for whoever next touches `ID_BRANDS`; N2, `concepts.md` and the messages' header
    saying `replaces`, item 13; `oxlint-tsgolint`'s peer warning (msg 525), from slice-027, ops'.
- **2026-12-20, acknowledged; review asked** (merging.md 2, as slice-012a's): cl-rp1, a plan reviewer's landing review at
  `5a8f94ab`, R10 to R12 and C1 read already; cl-rv1's sign-off, at the same tree, stands as the verifier's (cl-ops1 msg
  195).
- **2026-12-20 22:55, approved** by cl-rp1 at `5a8f94ab` (msg 146, round 1), with three findings, none blocking; it
  rehearsed the land on a copy of the shared store. cl-albo1's answers (msg 542): 1, backlog item 174, the head kept
  pinned; 2, asked of devalbo, not 012c's; 3, cl-ops1's. **Reconciled** by cl-ops1 (`reviews/landing/reconciliation.md`):
  14 rows, 11 matched, 3 gaps placed, no mismatch. **Risk, mine: medium,** as handed off: every store's old rows
  rewritten at the land.
- **2026-12-20, ask 4 to devalbo:** finding 1, ride as item 174 or fix first; the candidate waits on it.
- **The land's block (finding 3),** given once the candidate passes, with its hash: from the main checkout, `nvm use`,
  `git merge --ff-only <the candidate>`, then `DALBO_STORE=sqlite`, `DALBO_STORE=evolu` and `DALBO_STORE=jsonl-fs`
  `pnpm dalbo facts migrate --author devalbo`, each alone, as `STORE_OLDER` names them and cl-rp1's rehearsal ran them,
  no other dalbo running between; then `pnpm dalbo slices --author devalbo`, to see the trio read as before (93 lines in
  the rehearsal). Then `landed-on-main` set, and the parts' `landed-on-parent`, cl-albo1's.
- **2026-12-20 23:01, ask 4 answered** (devalbo: "can we fix before next chunk of work?"): finding 1 rides this land; item
  174 is fixed before slice-012d starts. The candidate at `5a8f94ab`.
- **2026-12-20, the candidate passed** (`candidate-ops1-29`, devalbo, Node 26.15.1 by `nvm use`): `58602e91` (tree
  `4d959fcb`): `main` `a71a307`, the slice merged at `7959d7f5`, the records at `83da2c4` archived. `pnpm check` exit 0,
  23 tasks, 14 cached (the other three packages' tasks, every `exclusions`, `limits`), 3 m 31 s; unit 1688 and 1 expected
  fail, coverage held; property 58; integration 103; scenarios 801 and 1 expected fail (594 skipped), each as the
  hand-off's; the secrets scan 747 files, 45 allowed, nothing to stop on. Next: the land, `land-ops1-31`, then the
  migrations, `migrate-ops1-1`.
- **2026-12-20, landed on `main`** (`land-ops1-31`, devalbo, Node 26.15.1 by `nvm use`): fast-forward
  `a71a3077..58602e91`, the main checkout clean before it; 248 files, the slice's and the records archived at `83da2c4`.
  Next: the stores migrated, `migrate-ops1-1`.
- **2026-12-20 23:24, the stores migrated** (`migrate-ops1-1`, devalbo, signed devalbo): sqlite backed up, then
  `20261220162356_facts` added; evolu backed up, current for its six authors; jsonl-fs current, the migration added,
  every row read, no file changed. `slices` exit 0, 95 lines: the rehearsal's 93 and two more, dalbo seeing slice-012c's
  branch merged into `main` while its row still said `building`. The three parts' `landed-on-parent` read in.
- **2026-12-20, `landed-on-main`** set by devalbo (`set-ops1-33`), signed cl-ops1, `zqP22RZ0`, to all three stores; read
  back `landed-on-main`, the "merged into main" line gone. dalbo's advice named `landed-on-parent`; slice-012c went into
  `main`, as slice-012b did, so `landed-on-main`.
- **2026-12-20, pushed** (`push-ops1-35`): origin/main `58602e91`. **After:** the retro notes, each peer's (merging.md 5);
  item 174 before slice-012d starts (ask 4); the records checkpointed and pushed.
- **2026-12-21, the retro written** by cl-rp1 from all five notes (msg 148); devalbo answered its seven proposals, six
  taken, 2 dropped (msg 149); carried by cl-albo1, the guide's four lines and items 176 to 180 (msg 547). **Closed** with
  the retro's commit, the next checkpoint.
