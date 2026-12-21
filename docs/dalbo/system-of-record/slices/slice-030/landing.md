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
