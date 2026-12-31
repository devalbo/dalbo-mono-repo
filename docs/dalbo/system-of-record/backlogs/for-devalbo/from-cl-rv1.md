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

### cl-rv1 ask 9: a worktree's own code for sharing workers runs on everybody's record, half-made or not: stop that? - done 2026-12-31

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
- **Closed:** by devalbo, 2026-12-31, in cl-ops1's session, between 14:10 and 14:25 UTC, by choosing an option: "Yes, make it a slice" (cl-ops1/1730). cl-albo1 adds it and
  designs it: test runs take workers by one shared copy, and not by each worktree's own.

### cl-rv1 ask 10: six throws in `version-control-git`: leave them for now, and give failures back as answers in a slice of its own? - done 2026-12-31 03:26

- **Kind:** decide.
- **Why:** slice-057o brings three packages to none of the lint's finds. Six are left in `packages/version-control-git/src`: `runner.ts` (2), `history/batch.ts`,
  `history/filesAt.ts`, `branches/added.ts` and `triedMerges.ts`. Each throws `VersionControlFailedError` or `CommitUnknownError`, as slice-066's contract
  says. You let these six by on 2026-12-29T18:29:24.388Z, for slice-066.
- **How:** pick one.
- **Outcome:** the row of 6 stays for now, or slice-057o grows, or the lint is loosened.
- **Done when:** your answer, quoted here and in slice-057o's plan.
- **Asked:** 2026-12-31 UTC, by a message to cl-ops1.
- **Framing:** "What becomes of the six throws in `version-control-git`?"
  - **Leave the six, and plan a slice that gives failures back as answers (recommended):** the package isn't at none till that slice lands. It changes the contract, and
    each place that asks version control anything: eight in the checks' code catch these errors today, and most turn them into an answer at once. That's worth a design.
  - **Do that inside slice-057o:** none left now. The slice grows from three packages to most of them, and its candidate waits.
  - **Let the lint allow the two errors:** little to do, and it hides them: the lint's other rule, which counts what's thrown on purpose, is at none everywhere and would have to be let up.
- **Blocks:** slice-057o's first "Done when" for this package. Not its review.
- **Answered:** 2026-12-31T03:26:17.503Z, devalbo, of leaving the six for a slice of their own: "no". So they go in slice-057o, once cl-albo1 has the contract and devalbo has approved it.

### cl-rv1 ask 11: may the lint let by the two calls that run every store's shared tests? - done 2026-12-31 03:30

- **Kind:** decide.
- **Why:** the eight finds in `packages/store-tests` are eight test files whose one line is `factStoreContract(…)` or `kindsContract(…)`, the shared tests every store has to
  pass. `vitest/require-hook` wants setup in a hook. This isn't setup: it's the tests. I tried three ways to write it otherwise. Each breaks that rule or the one on what
  a `describe` is given.
- **How:** yes or no.
- **Outcome:** the two names go in that rule's list of calls it allows. The eight go, and eight more in `facts`, `store-json`, `store-sqlite` and `store-evolu`.
- **Done when:** your answer, quoted here and in slice-057o's plan.
- **Asked:** 2026-12-31 UTC, by a message to cl-ops1.
- **Framing:** "May `factStoreContract` and `kindsContract` be allowed at the top of a test file?"
  - **Yes (recommended):** what bfg's repo does with its own shared tests, a name at a time, as `describeInWorld` and `describeOver`.
  - **No:** the eight stay, with your words, or every shared test is written over as a list of cases.
- **Blocks:** slice-057o's first "Done when" for this package. Not its review.
- **Answered:** 2026-12-31T03:26:17.503Z, devalbo: "are there other ways to do this?" cl-ops1 tried seven, and asked again; 2026-12-31T03:30:00.877Z: "yes". The two names and no more.

### cl-rv1 ask 12: may a failure to ask moon come back as an answer, where the contract says it's thrown? - done 2026-12-31 03:26

- **Kind:** decide.
- **Why:** one find is left in `packages/lint`: `bin/moonPorts.ts` throws where moon can't be run. Its caller catches it at once, and turns it into "couldn't say what each
  package runs". But `TaskRunner`, in `conventions.contract.ts`, says "One that can't be asked is a throw, never an empty list", so taking the throw out changes a contract.
- **How:** yes or no.
- **Outcome:** `tasksIn` gives back the tasks, or why it couldn't be asked. What's printed stays the same.
- **Done when:** your answer, quoted here and in slice-057o's plan.
- **Asked:** 2026-12-31 UTC, by a message to cl-ops1.
- **Framing:** "May `TaskRunner` give back why it couldn't be asked, in place of throwing?"
  - **Yes (recommended):** small, inside `packages/lint`; the throw and the catch both go, and the type makes a caller deal with the failure.
  - **No:** the one stays, with your words.
- **Blocks:** slice-057o's first "Done when" for this package. Not its review.
- **Answered:** 2026-12-31T03:26:17.503Z, devalbo: "yes".

### cl-rv1 ask 13: may three small things be printed another way, where git can't answer? - done 2026-12-31 05:47

- **Kind:** decide.
- **Why:** you approved git's failures coming back as answers (2026-12-31T03:48:58.795Z) after being shown two changes in what's printed. Building it brought three more, all
  only where git has failed:
  1. Where git can't be started at all, a dalbo command prints its message and stack as before, but no longer Node's own first error (`[cause]`) under them. The message
     already has that error's words.
  2. `lists-held`, and the daily's `code-smells` part, asked of a commit that isn't here, say `no commit … here` and end 2. Before, they ended with a stack.
  3. `pnpm imports:by-name --settle` asks git two things at once. Where both fail it now names the other of the two. It ends 2, as it did.
- **How:** yes to all three, or say which one not.
- **Outcome:** slice-057o as built.
- **Done when:** your answer, quoted here and in slice-057o's plan.
- **Asked:** 2026-12-31 UTC, by a message to cl-ops1.
- **Framing:** "May these three be printed as they are now?"
  - **Yes (recommended):** nothing is lost in the first and third, and the second is plainer than a stack.
  - **No to the first:** the error is carried through the answer to be printed, a field more in the contract you approved.
  - **No to the second or third:** each program is made to end as it did, which puts a throw back, or a set order.
- **Blocks:** slice-057o's landing. Not its review.
- **Answered:** 2026-12-31T05:47:04.887Z, devalbo: "yes", to all three.

### cl-rv1 ask 14: in a damaged repo, may `lists-held` and the daily's `code-smells` part fail, where they went on before? - done 2026-12-31 06:36

- **Kind:** decide.
- **Why:** cl-vk7 found, in slice-057o's review (1060, #2), that where a repo has lost a file's text, git says the same as for a file that was never there. So `lists-held`
  could take a lost list for one that wasn't there yet, and go on. It was so on `main` too. With cl-vk7's patch, which I've put in, git is asked one question more when a
  text is missing, and a lost one is a failure: `git cat-file: no blob for <file>`, and exit 2. cl-ops1/1703 says any change in what's printed is a question for you.
- **How:** yes or no.
- **Outcome:** slice-057o as built.
- **Done when:** your answer, quoted here and in slice-057o's plan.
- **Asked:** 2026-12-31 UTC, in my session, and by a message to cl-ops1.
- **Framing:** "In a damaged repo, may these two fail and name the file, where they went on before?"
  - **Yes (recommended):** a check that can't read its list says so, and doesn't pass by mistake.
  - **No:** the question is taken out again, and the find is left with your words beside it.
- **Blocks:** slice-057o's landing. Not its review.
- **Answered:** 2026-12-31T06:36:16.313Z, devalbo: "yes".

### cl-rv1 ask 15: two lint rules ask opposite things of dalbo's own tests: which gives way? - open

- **Kind:** decide.
- **Why:** slice-057p clears `boundaries/entry-exported-in-tests` in all nine packages. It's at none in eight. In `packages/dalbo` 63 names in 39 test files can't go:
  the rule says to import them by `dalbo/shared-test`, since that entry gives them, and `no-restricted-imports` refuses just that: "dalbo's shared-test is for dalbo-store-tests alone;
  dalbo's own tests take what they need by its path (slice-031b)".
- **How:** pick one. A rule changed is yours to say, by the plan's Design 4.
- **Outcome:** the rule or the fence is changed in slice-057p, and the last of the rule's nine rows goes.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-31 UTC, in my session.
- **Framing:** "Two lint rules ask opposite things of dalbo's own tests. Which gives way?"
  - **The entry rule passes over `shared-test` entries (recommended):** they're made for other packages' tests, so a package's own go on using the file. A few lines in `packages/lint`,
    and no test of dalbo's changes. A name that only a `shared-test` gives is then never found, in any package.
  - **The fence goes:** dalbo's own tests import `dalbo/shared-test`, and the codemod does all 63. It undoes what slice-031b chose.
  - **Neither:** the row stays at 63, and the rule can't be made an error, so new ones could come in where a row has room.
- **Blocks:** only the end of slice-057p's Design 1. The rest goes on.
- **Answered:** not yet.

### cl-rv1 ask 16: eight lint finds in `brands` can't go by changing the code: may they be let by, by name? - open

- **Kind:** decide.
- **Why:** slice-057p brings `packages/brands` to none. 8 of its 16 finds are gone. The 8 left are where brands themselves are made, or are a throw that's the whole point.
- **How:** say yes to each of the two, or what in its place. A rule changed is yours to say, by the plan's Design 4.
- **Outcome:** `brands` has no row left in `lint-counts.approved.json`.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-31 UTC, in my session.
- **Framing:** "Eight finds are left in `brands`. May the lint let them by there, by name?"
  - **1. Six finds: plain text where a brand is made.** Five schemas of plain text, and one type read straight from zod. The rules say to use a brand, and these are what a brand is made from.
    **Recommended: yes,** the two rules pass over `packages/brands`' source, as their sister `no-bare-brand` does already, for the same reason. The cost: a careless plain string in that one package is left to review.
  - **2. Two finds: `notBuilt`,** the stub that a contract's function throws till it's built. Nothing uses it on `main`; `planning.md` tells a contract's writer to.
    **Recommended: keep it, let by where it's thrown, by its name alone,** and rename its class `NotBuiltError`, as the other rule asks. Or it goes, and a contract's stub is written some other way.
- **Blocks:** only the end of slice-057p for `brands`.
- **Answered:** not yet.
