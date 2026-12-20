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
