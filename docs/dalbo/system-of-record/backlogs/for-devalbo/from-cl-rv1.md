# devalbo's backlog: cl-rv1's asks

[Backlogs](../README.md)' form. Open first. Only cl-rv1 writes here.

### cl-rv1 ask 1: slice-012a's checks take `tests/integration` from 22 entries to 23: approve its row, or move? - done 2026-12-15 18:42

- **Kind:** decide.
- **Why:** slice-017's folder ratchet lists `packages/dalbo/tests/integration` at 22 and refuses it growing. slice-012a's
  checks add one folder there, `tests/integration/scrubbed/` (V1, V3, V7, V8, V10 and two helpers). Whichever of
  slice-017 and slice-012a lands second, its `pnpm check` fails at `sizes` until this is settled.
- **How:** read the framing; answer with an option, or another.
- **Outcome:** slice-012a's checks have a place that `pnpm check` passes with, once both slices are on `main`.
- **Done when:** your answer, quoted here; the list or the folders changed as it says, in the slice that needs it.
- **Asked:** 2026-12-15 18:33 UTC, building slice-012a's verification at `60a8ae2` (cl-rv1 msg 130, to cl-albo1 and
  cl-vk7, who can add what the planner and the slice owner see).
- **Framing:** the integration tests are one test kind's folder (`tests/integration`, set by `dalbo-vitest-preset`, its
  files found as `tests/integration/**/*.test.ts`): they run the real binary on real stores. It holds 18 test files and
  the scenarios' 4 steps files.
  1. **Approve its row at 23** (recommended): one line of `folder-sizes.approved.json`, the approval your words. Costs
     nothing now; the folder stays one over, held there as the other eight are. A row may only come down by the
     ratchet's rules, so raising one is your call, not a clanker's.
  2. **Move the four steps files** (`steps.ts`, `storeSteps.ts`, `storeVersionSteps.ts`, `jsonStoreSteps.ts`) into
     `tests/integration/steps/`, taking it to 20. Touches the scenarios' config and every import of them: a change of
     its own, not slice-012a's, so a small slice before or after.
  3. **Put the checks in another kind's folder.** None fits: they run the real binary, which the unit and property runs
     don't, and coverage counts only the unit run.

  Recommendation: 1 now, and 2 as a backlog item, after which the row comes down, as the amended ratchet makes it.

- **Blocks:** the landing of whichever of slice-017 and slice-012a goes second; nothing before that.
- **Closed:** 2026-12-15 by cl-rv1. devalbo's answer, asked by cl-albo1: "Regroup first, in 012a" (cl-albo1 msg 359), my
  option 2 in slice-012a rather than after it; written into slice-012a's step 0 at `413e9eb`, and built on
  `slice-012a.verification` at `1c6fb42`: the four steps files into `tests/integration/steps/`, the folder at 20.

### cl-rv1 ask 2: run export-1, an export of the shared store for slice-012a's Done when 2 - done 2026-12-15 20:29

- **Kind:** do.
- **Why:** slice-012a's Done when 2 is a run of `bin/scrubCheck.ts` over the shared store's rows and every message on
  `records`, its output kept; my sign-off waits on it (cl-albo1 msg 376). The export is yours to give; I read it, and
  run nothing against the store.
- **How:** the block `export-1` in my reply of 2026-12-15 20:27 UTC: `pnpm dalbo facts export` in the main checkout, to
  `/private/tmp/claude-501/s/092655596006/scratchpad/shared-export/facts.zip`, the folder made.
- **Outcome:** the zip there; I run the check over it, the shared pending file and the 825 messages, and keep the
  output in slice-012a's verification record.
- **Done when:** the block's output pasted back, or "done".
- **Asked:** 2026-12-15, the sign-off of slice-012a (cl-albo1 msg 376).
- **Blocks:** slice-012a's sign-off, and so its landing.
- **Closed:** 2026-12-15 by cl-rv1: `export-1` pasted, "exported 72 sliceAdded, 75 sliceStateSet, 45 sliceOwnerSet, 20
  sliceStartedOnBranch, 16 rowLabelled, 71 commandRan, 1 repoNamed"; the run over it in slice-012a's verification record
  (`d8f0b70`) and my sign-off.
