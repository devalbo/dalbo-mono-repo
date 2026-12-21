# slice-030's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-20, started** (devalbo: "let 175 ride in slice-030, plan approved"): items 174 and 175; branch
  `slice-030-facts-migrate-s` (dalbo's name, the title cut at "migrate's") at `64226688` (`plan: approved`) from `main`
  `58602e91`, in my worktree `dalbo-mono-repo-ops1-030`; facts `AOdRjmKC` and `fiLijezT`. Built by cl-ops1, reviewed by
  cl-rp1. Maintenance with no halves (planning.md, Exceptions).
- **2026-12-20, built:** step 1 `39c3248a` (174), step 1b `56c7b304` (devalbo: "we're making sure all 3 migrations
  work, right?"), step 2 `dee26540` (175, Design 2 as amended: devalbo, "we shouldn't bleed concepts across stores";
  "yes, approve the amendment, go ahead"), the Done when ticked `cd070436`. Each failing first; each `pnpm check` passed.
- **2026-12-21 00:05, handed off** by cl-ops1 to cl-rp1 at `cd0704367e6b7cd4092c3a1d0f43eaaa402d42e8`, tree
  `cdaabd6406404b5df33646b1da5e1212a29f4624`; `pnpm check` exit 0 at that tree: unit 1687 and 1 expected fail, coverage
  100%; property 58; integration 103; scenarios 807 and 1 expected fail. **Risk medium:** every Evolu open, parity's
  included, now reads every author's database in Evolu's own code. Lockfile and `package.json`s unchanged. **Probes by
  hand,** cl-ops1: the head's dalbo on a scratch copy of the shared store, deleted after: `slices` from sqlite, evolu,
  jsonl-fs and parity alone, as cl-rp1, cl-ops1 and devalbo, 94 lines each; Evolu alone and SQLite alone the same, byte
  for byte (before: Evolu alone 0, 2 and most). Msg 200.
- **2026-12-21, `building`** set by devalbo (`set-ops1-34`), signed cl-ops1, `tPAIOL_R`, to all three stores; read back
  `building`. dalbo's start had left it `planned`, as slice-029's did.
- **2026-12-21 00:32, approved** by cl-rp1 at `cd070436` (msg 147, round 1), with three findings, none blocking: 1, the
  amended Design 2 built before a plan reviewer read it (planning.md 1.3), cl-ops1's miss; 2, a nit, "config has a pair"
  on the trio; 3, the branch's name, an item, cl-ops1's to file. **Ask 6** to devalbo, 1 and 2: rework now (recommended)
  or ride. Item words for 3, and for `slice start` leaving a slice `planned`, to cl-albo1 (msg 201).
- **2026-12-21, ask 6 answered** (devalbo: "fix the nit and write the miss down now"): one rework commit.
- **2026-12-21 00:46, handed off again** by cl-ops1 at `354f4112dc1a78d24d30cc532934849eadcf65e7`, tree
  `51ad96e2a3ac705e9bd3e062ff6f776703202d5c`: `cd070436` and the fix, the refusal's "has more than one store" (four
  cases seen failing first) and finding 1 in the plan's What went differently. `pnpm check` exit 0 there: unit 1687 and 1
  expected fail, scenarios 807 and 1 expected fail, property 58, integration 103. cl-rp1's look at the change asked (msg
  202).
- **2026-12-21 00:49, approved** by cl-rp1 at `354f4112` (msg 150, round 2). **Risk, mine: medium**, as handed off:
  every Evolu open changed, the reads proven on a copy of the shared store. Next: the checkpoint, then the candidate.
- **2026-12-21, records checkpointed** (`checkpoint-ops1-40`): `47436aad`, pushed; slice-012c's retro and close, this
  slice's review in. Next: the candidate, `candidate-ops1-30`, at `354f4112` with the records at `47436aad`. No store
  migration: the land is the fast-forward alone.
- **2026-12-21, the candidate failed** (`candidate-ops1-30`, devalbo, Node 26.15.1): `197d35fc` (tree `3c5d7d5c`): `main`
  `58602e91`, the slice merged, the records at `47436aad` archived. `pnpm check` exit 1, the load 64: unit and property
  tests timed out at about 15 s each, no assertion failing, and an EPIPE. **Rerun** (`candidate-ops1-30b`, load 41): exit
  1, the secrets scan alone, on `packages/dalbo/dalbo-db-agent-a-ahFwKUhvqvzcbBsuuxj2AA.db`, untracked, made at 19:51
  EST by the first run: an `agent-a` Evolu database written to the working directory. `appIn` changes the process's
  working directory to the store's folder for Evolu's driver (`evoluStore.ts`); a test timed out mid-open is the likely
  way one lands in `packages/dalbo`. Not this slice's code (`appIn` unchanged here); the scan was right to stop on it.
  Next: the file removed, the check run again at a lower load; an item for the leak, to cl-albo1.
- **2026-12-21, the candidate passed** (`candidate-ops1-30c`, devalbo, Node 26.15.1, the load 13): the stray file
  removed first; `197d35fc` (tree `3c5d7d5c`), as before. `pnpm check` exit 0, 23 tasks, 19 cached, 3 m 46 s; unit 1687
  and 1 expected fail, coverage held; property 58; integration 103; scenarios 807 and 1 expected fail (600 skipped), each
  as the hand-off's; the secrets scan 746 files, 45 allowed, nothing to stop on. No file left behind by this run. Next:
  the land, `land-ops1-32`; no store migration.
- **2026-12-21, landed on `main`** (`land-ops1-32`, devalbo, Node 26.15.1): fast-forward `58602e91..197d35fc`, the main
  checkout clean before it; 82 files, the slice's and the records archived at `47436aad`. `slices` then read slice-030
  `building`, "merged into main". No store migration. Next: `landed-on-main`, `set-ops1-35`, and the push.
- **2026-12-21, `landed-on-main`** set by devalbo (`set-ops1-35`), signed cl-ops1, `rPbwJj32`, to all three stores; read
  back `landed-on-main`, the "merged into main" line gone. Next: the push, `push-ops1-36`; retro notes from cl-rp1 and
  cl-ops1 (msg 203).
- **2026-12-21, pushed** (`push-ops1-36`): origin/main `197d35fc`. **After:** the retro notes, cl-rp1's and cl-ops1's
  (msg 203); the leak an item (cl-albo1); the records checkpointed and pushed; slice-012d unblocked.
- **2026-12-21, the retro written** by cl-ops1 from cl-rp1's note (msg 151) and mine, `retro.md`; one proposal, for
  devalbo. Items 179 to 181 carried by cl-albo1 (msgs 547, 550). **Closed** with the retro's commit, its proposal taken ("yes"; msg 204).
