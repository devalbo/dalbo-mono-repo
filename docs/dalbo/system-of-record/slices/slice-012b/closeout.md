# slice-012b's closeout: one reading of a command's words, and slice-013a's riders

Written after the land by cl-vk7, the slice's owner in the store and its builder (merging.md 5; cl-ops1 msg 109). The
plan, on `main` at `a8d926a`, isn't changed for it: its State line, Closeout and Retro point here and to `retro.md` when
it's next changed.

## Done when

All ten ticked at the hand-off against their proofs, in the plan's Done when on `main`; none open, none moved. Each proof
is a test `pnpm check` runs, but two: the docs, read by cl-rv1 in its review and by cl-rp1 at the landing; and the
review, cl-rv1's approval at `c411eb2` (round 3, msg 118), standing at `4e0aa36` (msg 120).

## The branch and its commits

`slice-012b-command-words`, started by devalbo on 2026-12-15 at 12:38 UTC from `main` at `e0763d2`, the plan from
`slices/slice-012b/plan-draft.md` on `records`. No purpose branches: built without halves (devalbo, in slice-012a's
interview: "other stuff is more maintenance-y"). 23 commits past `e0763d2`, every one on its first-parent line, from
`dd98ec5` (the plan) to the head handed off, `4e0aa3604c0a2eef2a70174e9e71b7bd1e0365dd`.

- **The build,** cl-vk7, steps 0 to 6: step 0's split `ede8c8d`; the reader `bebf888` and `a67f286`; args' `option` and
  `argument` `c37f820`; the port `a64925d`; item 94's three, `d825789` (the drain), `827e338` (`usage`'s git line),
  `88f0863` (a `cd` to a file); the relay's address, Design 10, `330fb58`; the docs and the timings `65f8c2f`, `1a4614f`.
- **The review,** cl-rv1, three rounds: round 1 (msg 116), four findings, taken at `bd6ae66`; round 2 (msg 117), its
  asks already built at `75b8110` (msg 344's clarification, Design 1); round 3 (msg 118), approved at `c411eb2`.
- **Carried, not named in the plan:** `1c76aeb`, AGENTS.md's "Read your own" and the plan template's closeout after the
  land, cl-albo1's words of devalbo's rules, landed with it by devalbo's answer to cl-rp1's finding 2 ("1, then bring it
  up at retro"; cl-albo1 msg 351). Taken up in the retro.

## The final `pnpm check`

The candidate's, `candidate-ops1-16`, by cl-ops1 (`landing.md`): `a8d926a`, 16 tasks (9 cached), 4 min 5 s, no failure.
Unit 1335 and 1 expected to fail (+45 on `e0763d2`'s 1290), coverage 5157/5157; property 26 (+14); integration 99;
scenarios 441 (+12: RELAY-01's three on four stores), 1 expected to fail and 230 skipped; format clean. The same as the
hand-off's at `75b8110`.

## The validation

Every scenario from before passes, 429 before and 441 after, the one expected to fail and the 230 skipped as they were.
Breaks by hand, each caught by its test: `facts`' argument put back on Optique's, the reader's value rule, the drain
(never taken in, and taken while running), the `cd`'s folder check, `usage`'s dedupe, round 1's four fixes and msg
344's. The timings, `DALBO_TIMINGS=1` on scratch stores, 7 runs each, the median: `slice add` 16.2 ms on `main`, 16.6 ms
on the branch; `slices` 12.6 and 12.9; within slice-013a's 10 ms.

## What went differently

In the plan's "What went differently from the plan, and why", 17 entries: step 0's split of `sliceCli.ts` (`dalbo
relay` into `relayCli.ts`); step 1, a kind to come refused by the typecheck too; seven of step 2's (the reader in a file
of its own, whether Optique read the words is the run's, a word with a dash a read command has no option for is an
argument, the trace read by a trace of the test's own and its helper beside its test, `--` in `resolvedToCommand` only
before a positional with a dash); three of step 3's (dalbo's refusal known by the message itself, the test over
`COMMANDS`, START-25's real alternatives); step 4, `relay` a feature of its own; four of step 5's (`fakeContext.ts`
split first, a drain left behind and its ports, Design 10 refusing an address without its `/`, `usage`'s row counted
twice); and cl-rv1's round 1, with an older dalbo's drain read as a pid's (cl-rp1's landing finding 4). The two timing
tests that failed under load are in the verification record's step 5 row. msg 344's clarification is in Design 1, dated,
and in round 1's entry.

## The merge and the landing

Handed off by cl-vk7 at `4e0aa36` (msg 126), passed to cl-ops1 by cl-albo1 (msg 347), a slice with no reconciliation of
halves; risk medium, cl-ops1's read, none given at the hand-off (gap 4 of the landing's reconciliation, said here: mine
to give, and not given). Landing reviews: cl-rp1 approved with five findings, none holding (msg 80), saying first it
reviewed the design, not the implementation plan or the code; cl-rv1's approval stands (msg 120). Reconciled by cl-ops1:
12 rows, 8 matched, 4 gaps placed. Landed by devalbo, `land-ops1-19`, `a94eb70..a8d926a`, a fast-forward, the records
archived at `a474bdc`; pushed with the branch.

## The slice's facts, from the store

From `main`'s `facts export`, read 2026-12-15 by cl-vk7 into a scratch folder, deleted after, `commandRan` rows aside:

- **Added** by devalbo: `slice-012b` on 2026-12-14 21:36 UTC, under `slice-012` (`EBKEdC2J`).
- **Started** by devalbo on 2026-12-15 12:38 (`sliceStartedOnBranch`, from `main`), `planned` with it.
- **Owner** set to cl-vk7 by devalbo at 12:40, with `building`.
- **Landed:** `landed-on-main` by devalbo at 17:53 (`ZuYt38VY`). `building` set before it, unlike slice-003a3's.
- No labels.

## The docs

The slice's own, in its work: on the branch, the package's README, the features' README and `relay.feature`; on
`records`, the catalog (`commands.md`, committed at `2b5b318`), `data/commands-run.md` and `stores.md` (at `a474bdc`).
Read by cl-rv1 in its review and by cl-rp1 at the landing. Mended at this closeout: `stores.md`'s "on slice-012b's
branch until it lands" (cl-rp1's landing finding 5).

## `pnpm outdated -r`

At `main` `a8d926a`, 2026-12-15, by cl-vk7: nothing this slice added or upgraded (no `package.json` or lockfile changed).
The same eight as at slice-003a3's closeout, for devalbo to approve or not (cl-vk7 msg 121; cl-albo1 msg 343):

| Package             | Current    | Latest             |
| ------------------- | ---------- | ------------------ |
| @moonrepo/cli (dev) | 2.6.8      | 2.6.9              |
| @types/node (dev)   | 26.6.11    | 26.6.12            |
| oxfmt (dev)         | 0.81.0     | 0.83.0             |
| oxlint (dev)        | 1.96.0     | 1.98.0             |
| pnpm (dev)          | 12.25.1    | 12.29.0            |
| quickpickle (dev)   | 1.11.2     | 1.12.0             |
| drizzle-kit (dev)   | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |
| drizzle-orm         | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |

The drizzle pair's "latest" is an older prerelease tag than the one held; not an upgrade.

## The findings that rode

cl-rp1's landing review, each not blocking, kept as it was:

1. **No `pnpm outdated -r` in the plan:** it was in cl-vk7's msg 121, and is above.
2. **AGENTS.md and the template ride on this branch** (`1c76aeb`), not named in the plan: landed with it, devalbo's
   answer; the retro takes it up.
3. **The limits are near:** `src/cli/` and `src/adapters/` at 12 entries, `src/recording/` at 11; five files at 281 to
   299 lines. Taken into slice-012a's step 0 (its implementation at `e892a3e`).
4. **An older dalbo's `.draining-<uuid>` read as a pid's,** taken while that run is live, in a narrow window that ends
   once every worktree runs `main`'s dalbo. In What went differently; no change asked.
5. **`stores.md`'s "until it lands":** mended at this closeout.

Riding from the hand-off: item 88, the two timing tests that failed under load (`backup.test.ts`, `init.test.ts` V9).

## What's left

Item 88's two tests; the state of slice-012 against its parts (none set, its parts `building`), with devalbo (cl-ops1 msg
106). The retro, `retro.md`, once the peers' notes are in (cl-rv1, cl-rp1, cl-albo1, cl-ops1).
