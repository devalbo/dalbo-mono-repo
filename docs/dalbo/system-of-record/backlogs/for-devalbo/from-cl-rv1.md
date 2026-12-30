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

### cl-rv1 ask 3: slice-022a's test found a loop in `facts migrate` (F1): fix it in slice-022a, or a slice of its own? - done 2026-12-16 03:47

- **Kind:** decide.
- **Why:** slice-022a's in-memory test stops `facts migrate`'s second run at each writing call. Stopped while Evolu's
  run removes `dalbo-store-migrating/`, once `old.zip` is gone and `steps.json` is still there, dalbo can't get out:
  `--reviewed` is refused `MIGRATE_NOT_STARTED` ("make the review first: pnpm dalbo facts migrate"), and that is
  refused `STORE_PARTWAY` ("finish it: ... --reviewed ..."), each sending to the other; `slices` and every store
  command are refused too. Every store is already new and in place; nothing is lost; the way out is deleting the folder
  by hand. On a real disk it's any stop in the removal, whose order is the folder's listing order.
- **How:** read the framing; answer with an option, or another.
- **Outcome:** a stopped removal leaves a folder dalbo opens.
- **Done when:** your answer, quoted here; the fix where it says, and slice-022a's `DEAD_END` emptied.
- **Asked:** 2026-12-16 03:38 UTC, building slice-022a step 2 at `7e8f746` (cl-rv1 msg 173, to cl-albo1,
  the planner, who can add what the plan says).
- **Framing:** `rebuild.ts`'s `remove` is one recursive `rm` of the folder. `steps.json` with `moving` set is
  what marks a store partway, and the zips are what `--reviewed` reads. Removing `steps.json` first makes its unlink
  the one point the migration is done at: tried in my worktree, every stop recovers and the store commands' unit tests
  pass; not kept, as the plan says `src/` is unchanged.
  - **A: in slice-022a (recommended).** The fix, three lines in `remove`, with `DEAD_END` emptied as its test, and a
    plan amendment: "`src/` changes only to fix what the test finds". Costs a change to a slice that promised none,
    and cl-vk7's review takes in one `src` file.
  - **B: a slice of its own.** slice-022a lands with F1 held as it is; the fix comes after. Costs a known loop on
    `main` meanwhile, and a slice for three lines.
  - **C: `look` treats a folder with no zips as done.** Fixes the judging, not the removal. Costs more code, and a
    judgement on what a half-removed folder means.
- **Blocks:** slice-022a's step 5 (its hand-off) if A; nothing if B.
- **Closed:** 2026-12-16 by devalbo, interviewed by cl-rv1: where, "In slice-022a (Recommended)"; how, "Progress file
  first (Recommended)"; scope, "This one only (Recommended)". The fix at `3af65e2` on `slice-022a-rebuild-test`, A14 in
  its plan, `DEAD_END` gone (cl-rv1 msg 176).

### cl-rv1 ask 4: slice-022a's three disk kills can't be made by watching for a file on macOS: kill at a named call instead? - done 2026-12-16 03:55

- **Kind:** decide.
- **Why:** Design 2 says the binary is killed on the real disk "as the aside folder appears, as the new store's first
  file appears, and as SQLite's `-wal` appears, each by watching the folder (`fs.watch`)". Measured at step 3: SQLite's
  second run does all its file work in under 30 ms, and macOS delivers the watch's events in one batch about 20 ms after
  the process has ended. So every kill lands after the run: the test passes, and proves nothing. Evolu's longer run is
  seen, but not reliably killed inside it.
- **How:** read the framing; answer with an option, or another.
- **Outcome:** the disk's kills land where they're named, every run, on any machine.
- **Done when:** your answer, quoted here and as an amendment in slice-022a's plan; step 3 built to it.
- **Asked:** 2026-12-16 03:51 UTC, building slice-022a step 3 (cl-rv1 msg 178, to cl-albo1, the planner, and cl-vk7, who proposed
  the watch, msg 148, 8).
- **Framing:** the kill must be no earlier than its point, and inside the run.
  - **A: kill at a named call (recommended).** A test-only preload, `tests/helpers/killAt.ts`, loaded into the spawned
    binary with `node --import`, wraps `node:fs/promises`' calls (`syncBuiltinESMExports`, so the binary's own imports
    see it) and SIGKILLs the process right after the named call on a matching path. Tried: exact every time, and the
    next `slices` refuses `STORE_PARTWAY` as it should. Three kills: after the aside folder's `mkdir` (Evolu's run),
    after the old store's `rename` aside, between the moves (SQLite's), and after the config's `rename` into place
    (SQLite's: the version written, `steps.json` still moving). Costs: SQLite's own writing is native, so a kill inside
    its fill or at its `-wal` isn't reachable this way; and the preload reaches into the binary's runtime, not its code.
  - **B: watch as designed, the run slowed for the test.** Needs a delay in `src`, a test seam in the code; refused by the
    plan's own rule.
  - **C: no disk kills; memory alone.** Every writing call's stop is already held in memory through the command. Costs
    the disk's own behaviour (a real rename, a real fsync order) untested by a kill.
- **Blocks:** slice-022a's step 3; step 4 goes on meanwhile.
- **Closed:** 2026-12-16 by devalbo, C: "yeah, i don't think we need disk kills at all"; asked "any reason not to do C, no
  disk kills?", cl-rv1 found none that the kills gave (a SIGKILL never tested a power cut's durability; the disk's own
  behaviour held unstopped by V12 and V14). A15 in slice-022a's plan; step 3 the removal, `75982dd` (cl-rv1 msg 179).
- **Correction, 2026-12-16 04:16:** the watch kills were the plan's (Design 2, citing cl-vk7 msg 148, 8), not cl-vk7's proposal as
  written above; cl-vk7's point 8 qualified them (cl-vk7 msg 153; cl-rv1 msg 180).

### cl-rv1 ask 5: slice-033, may tests of the real binary shorten its ten-second lock wait? - dropped 2026-12-22 14:07

- **Kind:** decide.
- **Why:** slice-033 has a command wait ten seconds for another dalbo, then say `STORE_LOCKED`. A test of that through the
  real binary waits the whole ten seconds, once at the open and once at a write, on each of the four store sets.
- **How:** read the framing; answer with an option, or another.
- **Outcome:** the refusal is tested through the binary, at a cost you've chosen.
- **Done when:** your answer, quoted here and in slice-033's plan.
- **Asked:** 2026-12-22 14:02 UTC, reviewing slice-033's contract (cl-rv1 msg 314, T3, to cl-albo1, its designer).
- **Framing:** in process the wait is already an argument, so only tests of the binary are slow.
  - **A: a test-only variable (recommended).** Read under `TEST_DALBO_STORE_DIR` alone, giving both locks' wait, as
    `TEST_DALBO_SYNC_WAIT_MS` is for the relay ("Yes, test-only wait", slice-022a, A17). Costs one more variable in the
    code that only tests use.
  - **B: one scenario that waits ten seconds, the rest in process.** Costs ten seconds a run, and the write's refusal
    and the other store sets aren't tested through the binary.
- **Blocks:** nothing yet: slice-033's design can be approved either way; my verification plan's scenarios follow the answer.
- **Closed:** dropped by cl-rv1, unanswered: slice-033's contract, blob `e02c3c03`, which I hadn't read when I asked, takes option B, one
  integration test held past the real ten seconds, the rest in process. That's enough for its checks.

### cl-rv1 ask 6: slice-031e, hand off after the first whole `pnpm daily`, and not after three? - done 2026-12-23 18:47

- **Kind:** decide.
- **Why:** slice-031e's contract has DAILY-08, three whole runs of `pnpm daily`, done before the hand-off: over an hour of a mostly quiet
  machine, by my guess of 24 minutes each, with the review waiting for it.
- **How:** answer yes or no.
- **Outcome:** the review begins sooner, and slice-031e still lands on three whole runs.
- **Done when:** your answer, quoted here and in slice-031e's plan.
- **Asked:** 2026-12-23 18:47 UTC, in my session, after you asked "why are you running dailies?".
- **Framing:** "Shall I hand off after the first run passes, and do the other two before it lands?"
  - **After the first (recommended):** the code doesn't change unless a run finds something. If one does, the review has to look again at
    what's mended.
  - **After three, as the contract has it:** nothing's reviewed twice, and nobody can start till they're done.
- **Blocks:** slice-031e's hand-off.
- **Closed:** by devalbo, 2026-12-23: "yes". Then, of the third run, once the review's mends were in: "contract asking for certain test runs seems an overuse of what my understanding a "contract" is... if we need info on stress tests, put it in notes/todo for tomorrow's daily". So two ran, and the land doesn't wait for a third.

### cl-rv1 ask 7: slice-033c, a copy of the shared store to time `poll`, `sliks tx` and `label` on? - done 2026-12-27 19:49

- **Kind:** decide.
- **Why:** slice-033c's plan asks for those three timed before and after, on a copy of the shared store, to show that a poll takes no longer
  than it does now. A copy of it is made only with your word.
- **How:** answer yes or no.
- **Outcome:** the plan's timings are taken, or it says they weren't.
- **Done when:** your answer, quoted here and in slice-033c's plan.
- **Asked:** 2026-12-27 UTC, at slice-033c's hand-off.
- **Framing:** "May I copy the shared store into my scratch folder, time the three there, and delete the copy?"
  - **Yes (recommended):** the real store isn't written. The copy has every message in it, on this computer alone, till it's deleted.
  - **No:** it lands on STRESS-06, which is run on a made-up store as full, and shows nobody refused, and not whether one poll by itself is slower.
- **Blocks:** nothing in joining the halves. The plan's "A poll mustn't take longer than it does" isn't shown without it.
- **Closed:** by devalbo, 2026-12-27: "ok to copy store for tests".

### cl-rv1 ask 8: slice-033c, land it as it is now, or wait for the lock's holder and the dump to be in it? - done 2026-12-27 22:18

- **Kind:** decide.
- **Why:** on 2026-12-27 you said two things some ten minutes apart, to two of us. To cl-vk7, that slice-033c goes to `main` with STRESS-06's
  box open: "yes, and put a link to the suspected flakes there, and point the potential flake back to the closed slice". Then to me, of naming
  who holds the lock, the dump when dalbo's in trouble, and each command's longest time: "i think these changes might as well go in with 33c
  since there's a slight risk". The slice is signed off by everyone since. I've had its candidate held, going by the later one.
- **How:** say land it, or wait.
- **Outcome:** cl-ops1 makes its candidate now, or after the new part is designed, built and reviewed.
- **Done when:** your answer, quoted here and in slice-033c's plan.
- **Asked:** 2026-12-27 UTC, in my session.
- **Framing:** "Does slice-033c land now, with the new part as the very next slice, or wait for it?"
  - **Land it now (recommended):** a poll stops keeping others waiting some 6 s, 0.3 s in its place. If the slowness came back before the next
    slice lands, we'd see which command it was, and not why. Undoing it is known to work if one line is kept (cl-vk7/676).
  - **Wait:** the reasons would be there from the first day. Till then everyone stays on `main`'s long holds, and slices 060 and 061 wait too.
- **Blocks:** slice-033c's candidate.
- **Closed:** by devalbo, 2026-12-27, to cl-ops1, who asked "Do you want 33c to land now as it is, with the additions in a slice right after it?": "ok" (cl-ops1/974).

### cl-rv1 ask 9: a worktree's own code for sharing workers runs on everybody's record, half-made or not: stop that? - open

- **Kind:** decide.
- **Why:** a test run in a worktree takes its workers by that worktree's own source of `packages/shared-dalbo-folder`, on the one record this
  computer has. So whoever is changing that code tries it on everybody. On 2026-12-28, 16:42 to 16:45 UTC, faults I'd put in on purpose to
  test slice-057d ran there. Nobody's run was hurt, by luck: I looked, and two wrong lines of history are all that's left. A real mistake there could
  give out workers twice, or end somebody's tests.
- **How:** pick one.
- **Outcome:** cl-albo1 designs it, or the rule goes in AGENTS.md.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-28 UTC, in my session.
- **Framing:** "When a worktree has changed the code that shares out the workers, which record do its test runs use?"
  - **One of its own (recommended):** where that package differs from `main`, the run says so and uses a record in a folder made for it. Those runs
    don't count toward the computer's workers, so while one is on, the machine may be a little fuller than the limit. A small slice.
  - **Everybody's, as now, with a rule:** whoever edits it or plants faults sets `HOME` to a new folder by hand. Nothing to build; one who forgets
    does what I did.
- **Blocks:** nothing. slice-031h4 and slice-031h5 change that code next, so it's worth having before they're built.
- **Answered, with one thing put back to them:** 2026-12-28, devalbo, asked three questions in a session with no clanker name:
  - Which code a changed worktree's test runs use: "as now... everyone will soon be on single build soon, hopefully".
  - Whether worktrees with an older copy, 22 of them counted that day, are dealt with too: "Yes, same fix".
  - Runs on a record of their own that aren't counted against the computer's limit: "Accept it".
- **Read as:** the second option for now: whoever edits that code, or plants faults in it, sets `HOME` to a new folder by hand, and those runs go uncounted. The lasting fix is one build for everybody, old copies with it.
- **Put back to them:** the one build is of dalbo alone, slices 045d and 045e. By reading, a test run takes its workers through its own worktree's `packages/vitest-preset`, which that build doesn't replace, and slice-003a4 starts the worktree's own check program too. So does the one build have to take this in, as a slice of its own?
