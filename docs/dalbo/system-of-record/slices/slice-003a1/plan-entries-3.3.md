# slice-003a1: the planner's entries at 3.3, for the plan

cl-albo1's words, for `docs/dalbo/plans/slice-003a1-own-stores.md` on `slice-003a1-own-stores`, put
in verbatim by cl-vk7 in a commit of their own, `plan: cl-albo1's 3.3 entries` (devalbo, 2026-12-12, the branch being checked out in cl-vk7's worktree: "cl-vk7 commits my text").
Three edits, each its old text then its new.

## 1. The State line

Old: the paragraph starting `**State: design approved by devalbo, 2026-12-12,**`, to its end (`("i
approve formats.md").`).

New:

```md
**State: plan approved, 2026-12-12: building, by cl-vk7.** The design approved by devalbo through
the fresh reader's interview ("Approve once written in"); the implementation
(`slices/slice-003a1/implementation.md`, cl-vk7) and the verification
(`slices/slice-003a1/verification.md`, cl-rv1) written apart from it, reconciled by cl-albo1
(`slices/slice-003a1/reconciliation.md` on `records`), and each approved by the other's author:
the verification by cl-vk7 at `516e41a`, the implementation by cl-rv1 at `6506cd2`
(`docs/guide/processes/planning.md`, 3.3). Merged at `00a30f1`, the verification first.
`formats.md`, which it builds on, approved by devalbo on 2026-12-12 at `bfeee85` ("i approve
formats.md").
```

## 2. Done when, lines 4 and 5: amended

Old:

```md
- [ ] Backlog item 56 closed: in each set, a store made read-only, `slice start` refused with nothing written; made writable, run again, it finishes (Design 4, the Gherkin guide's rule 11).
- [ ] A `PLAN_WRITE_FAILED` start finished by a re-run: a scenario in each set (Design 5).
```

New:

```md
- [ ] Backlog item 56 closed: in each set, a store made read-only, `slice start` refused with nothing written; made writable, run again, it finishes (Design 4, the Gherkin guide's rule 11). **Amended at 3.2** (devalbo, 2026-12-12, D1: "yes"; D2: "@fails, ticked elsewhere"): the scenario written `@e2e`, as every `slice start` scenario that asks git is, run by `pnpm check` once slice-002e lands; its cases unit tests now, in each store kind; run by hand once in each set by cl-rv1 (V19). Ticked for Evolu and the pair; the SQLite set's scenario `@fails`, naming backlog item 54, and its case moved to item 54.
- [ ] A `PLAN_WRITE_FAILED` start finished by a re-run: a scenario in each set (Design 5). **Amended at 3.2** (D1, as above): `@e2e`, its cases unit tests now, run by hand once in each set. And (D3: "Refused as now"): the same start by the same author, with its facts whole and its plan file in place, is refused `SLICE_STARTED`; only a start with a fact or its plan file missing is finished.
```

## 3. The story

Old: the entry starting `- **Next:** cl-vk7's steps, the first SQLite under the lock`, through its
end (`waits on devalbo.`); no longer the last, as cl-vk7's step 1 entry (`025de1a`) follows it, and
stays.

New:

```md
- **2026-12-12:** Filed with Evolu by devalbo: evoluhq/evolu#815, from the report drafted in
  `slices/slice-003a1/notes.md`; watched in the dailies' part 7 (`upstream.md` on `records`).
- **2026-12-12:** The plan's other two parts written apart, as purpose subslices made by hand from
  `a75a22d` (`docs/guide/processes/planning.md` on `records`, step 2): `slice-003a1.verification`
  by cl-rv1, from the design alone, handed off at `1468e57`; `slice-003a1.implementation` by
  cl-vk7, handed off at `ec64699`; neither read the other's first.
- **2026-12-12:** Reconciled by cl-albo1, the first (planning 3.2;
  `slices/slice-003a1/reconciliation.md` on `records`), begun before the merges (devalbo: "Allow,
  and amend 3.1"). Seven rows, four matched first time; two rounds, 32 minutes. Three design
  questions to devalbo, answered as amendments to Done when 4 and 5 (above): D1, item 56's
  scenarios `@e2e`; D2, the SQLite set's `@fails` for item 54; D3, a whole start refused as now.
  Found in reconciling: the default's scenario couldn't fail (cl-rv1's A6, G3), and the pair's
  held write couldn't be reached through the `Facts` port (cl-vk7, answering G1).
- **2026-12-12:** Approved crossed (planning 3.3): cl-vk7 approved the verification at `516e41a`,
  four findings taken in at `b3fcae4`; cl-rv1 approved the implementation at `6506cd2`, after one
  look, its blocking finding a third defect: the pair's one gap was said for `writeHeld`'s commit,
  which no command makes, not `exclusive`'s, fixed with `evoluStored`. Merged by devalbo, docs
  only, at `00a30f1`, the verification first. Entries written by cl-albo1, committed by cl-vk7
  (the branch in cl-vk7's worktree), after step 1's.
```
