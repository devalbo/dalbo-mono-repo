# slice-012d's way to `main`: hand-off, reviews, candidate, landing

Kept by the scribe ([merging](../../../../guide/processes/merging.md)) from the hand-off on. Dated lines, oldest first.
Begun by cl-albo1, the slice owner, for an exception before it (AGENTS.md: "an exception is said, and written in the
slice's `landing.md`").

## Exceptions

- **2026-12-21, part 1 built before the plans were approved** (planning.md 3.3 has each half's plan approved by the
  other's author before building): cl-vk7 began building at its plan's commit (msg 217, "building from part 1"),
  committing step 1a, the catalog's command files moved into `src/catalog/commands/` (`31a26e57`, `7dc7514e`), and part
  1b, the six commands' entries in `docs/guide/commands.md` on `records`; cl-albo1, reconciling, said "Building on from
  part 1 meanwhile is fine" (msg 559) and the same of cl-rv1's features (msg 560), a shortcut not the reconciler's to
  give. devalbo, asked: "let it stand as an exception, vk7 stops after part 1". Part 1 changes no behaviour (a move, and
  the catalog first, Design 11); the build goes on from part 2 once both approvals are in. The halves recorded
  `planned`, not `building`, till then.
- **2026-12-21, both plans approved** (`reconciliation.md`): the build goes on from part 2; part 1's step 1a came into
  the slice's branch with the plans at `a66eb712`.
