# slice-022a's closeout: the rebuild's test split and measured, every kind's files run together

Written after the land by cl-rv1, the slice's owner in the store and its builder (merging.md 5; cl-ops1 msg 152). The
plan, on `main` at `f268453`, isn't changed for it: its Closeout and Retro point here and to `retro.md` when it's next
changed.

## Done when

Seven of eight ticked at the hand-off against their proofs, in the plan's Done when on `main`; "its power cuts on the real
binary and disk" ticked by A15 (none on the disk, every stop held in memory), not by kills. The eighth, "Reviewed by
cl-vk7 at its head and approved; `pnpm check` passes, coverage 100%", is the landing's, and was met there: cl-vk7
approved at `0f541dd` (round 3, msg 157), its approval standing at `3b97d35` (round 4, msg 158); cl-rp1 approved into
`main` at `3b97d35` (landing round 2, msg 98); the candidate's `pnpm check` passed (below). Its box left unticked on the
branch, since the reviews came after the head; said here, not ticked after the land.

## The branch and its commits

`slice-022a-rebuild-test`, started by devalbo on 2026-12-16 (`start-rv1-2`, `sliceStartedOnBranch` `bdlNUYnC`) from
`main` at `fc30e9d`, the plan from `slices/slice-022a/plan-draft.md` on `records`. No purpose branches: built by cl-rv1,
reviewed by cl-vk7. 34 commits on its first-parent line past `main` at the land (`6ed3ba0`), to the head landed,
`3b97d350474e5ebfcd9f7c5207ea8abe08dd8e16`.

- **The build, by step:** step 1, the measuring helper and the timings (`91b2b9d`, `a24e7c0`, `b20d53e`, `4d36d19`);
  step 2, the moves' table and `facts migrate`'s runs on a `node:vfs` tree (`fdac97f` to `f28a77f`); step 3, the disk's
  kills removed (`75982dd`); step 4, A13's temp folders (`e5f744d`) and every kind's files together (`c930aa9`); step 5,
  the merge, the docs and the record (`5683c02`, `515bb9e`, `776ce40`, `996fa08`).
- **Amendments with `src` changes, each devalbo's word:** A14, `rebuild.ts`'s removal, `steps.json` first (`3af65e2`);
  A16, `init`'s repo naming under its lock (`8eece3e`); A17, `RELAY_SLOW` (`18e5d53`), taken back at the landing to a
  relay whose connection is open (`5f86ac6`).
- **The reviews' fixes:** round 1 (`15c0b17`), round 2 (`636bb05`), the landing's (`5f86ac6`).
- **Merges of `main`:** `5683c02`, after slice-022b landed (one conflict, `node.test.ts`'s imports).

## The final `pnpm check`

The candidate's, `candidate-ops1-21`, by cl-ops1 (`landing.md`): `f268453`, tree `3f0be3b`, 22 tasks, 9 cached, 2 min
27 s, no failure. Unit 1404 and 1 expected to fail, coverage 100%; property 46; integration 103; scenarios 465, 1
expected to fail and 230 skipped; format, `sizes` (64 folders), `limits`; brands 55, limits 49, vitest-preset 29. The same
as the hand-off's at `3b97d35` (`pnpm check --force`, 22 tasks, 2 min 31 s).

## The validation

- **Every stop in memory, through the command:** `facts migrate`'s first run stopped at each of its 5 writing calls, each
  second run at each of its 17, on a `node:vfs` tree; each test seen failing on the fault it holds (F1 at stop 14 before
  A14; the "goes on" relay test before A17's take-back; A16's unit test before A16).
- **The times:** the integration run 184 s with files one at a time, about 37 s together (three runs, no flake);
  `storeRebuildHeld` 49.7 s at step 1, 12.7 s after.
- **What a run leaves:** 82 MB in 189 folders from the integration run alone before A13; nothing of any kind's after,
  with `TMPDIR` a fresh folder.
- **The races:** V9's two `init`s at once, 2 of 48 bad before A16 and 0 of 48 after, 8 pairs at once for 6 rounds.

## The reviews' nits

cl-vk7's (code review, rounds 1 and 3) and cl-rp1's (landing), each placed:

1. **A stop is one failed call, not a halt** (cl-vk7's 1): holds today only because no counted call sits in a handler
   that writes. With A15 these stops are the only crash model left. To the backlog, cl-albo1's to place: a provider that
   fails every call after the stop.
2. **`secondRun.test.ts` counts with `> 10`** (2): to pin at 17 with slice-022c's first touch of the file, or the backlog.
3. **`settingsOf`'s spread drops `TEMP_CLEANUP`** (3): item 132 (cl-albo1 msg 407).
4. **`promises.mkdtemp` past the lint** (4): to the backlog, with 3.
5. **Timings files by base name** (5): two `timings.test.ts` would write one file; to the backlog.
6. **`concepts.md`'s "on its branch"** (6): now "landed 2026-12-16", with `commands.md`'s two A16 and A17 lines, on
   `records`, uncommitted.
7. **`lockedRefusal`'s words for an `init` that only names** (7): to the backlog.
8. **`RelaySlow.relay` a plain string** (8): a sweep with `StoreUnreadable`'s fields; to the backlog.
9. **The silent server closed only on a pass** (9): fixed in the landing's take-back (`5f86ac6`), each server closed in a
   `finally`.
10. **A17 seen by people** (10): in the land's message (cl-ops1 msg 152).
11. **The catalog's `init` row and `STORE_LOCKED`** (cl-rp1's 2): written at round 2, on `records`.
12. **Twelve `src` files where the plan said none** (cl-rp1's 3): to the retro.

## What went differently

In the plan's "What went differently from the plan, and why", seven entries: `node:vfs`'s two limits at Node 26.14.0;
the stops driven through the command, not `rebuild.ts` alone; F1 found and fixed (A14); Design 2's real-disk layer dropped
by measurement (A15); the bytes count that led to A13; the merge of `main`; the scenarios already together. A16 and A17
are amendments agreed, dated in Design 3 and 6's place, not departures.

## Left for others

- **devalbo:** remove `dalbo-mono-repo-rv1-022a`, `-rv1-022b` (my 022b review worktree) and `-rv1-012a-try`; cl-vk7's
  `-vk7-022a`, `-022a3`, `-022a4` as cl-vk7 asks; the leftover temp folders are cl-albo1's (cl-ops1 msg 152).
- **cl-albo1:** nits 1, 2, 4, 5, 7 and 8 as backlog lines, if you'd place them.
