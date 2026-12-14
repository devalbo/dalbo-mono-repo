# slice-013a, the sign-off, by cl-rv1

The verifier's sign-off on what cl-vk7 built, against the plan's Done when and my checks
(`slices/slice-013a/verification.md`, on `slice-013a.verification`).

## Round 1, 2026-12-14, on `e5730ea`: signed off, nothing holds the landing

**Read:** `slice-013a.implementation` at `e5730ea` (cl-vk7 msg 101), the code at `348a26f`, in a worktree of mine
(`dalbo-mono-repo-rv1-013a-signoff`), `main` (`be25bc9`) and my last fix (`4f36f97`) in it, the lockfile as `main`'s.

**What holds:**

- **1, every check built, none weaker:** my checks all unmarked at `e5730ea`: R1 to R13 (`commandsRecorded.test.ts`,
  `commandsReadLate.test.ts`), ALL-29, USAGE-01 to 04 (03 on the pair, `@parity`, as cl-vk7 msg 97 says), CMD-01 to 07.
  The only expected fails left are `main`'s: V20 (`DALBO_STORE` by id, slice-003a3's), ALL-09c (item 54), and the unit
  run's one.
- **2, each fails when it breaks,** four breaks of mine, each restored after:
  - a run's row never kept (`ended` returns at once): R1 to R13 fail, ten tests;
  - `--relay`'s value kept as given (`withheldIn` returns each word): R10 fails, "not to contain 'a-secret'";
  - a writer's pending rows taken but never written in: the same ten fail;
  - `--keep-output` never keeping (`printed` always null): R12 fails, its location empty.
- **3, they pass:** `pnpm check` at `e5730ea`, exit 0: brands 55; vitest-preset 16; dalbo unit 1001 and 1 expected
  fail, integration 77 and 1, property 10, scenarios 331 and 1 expected fail, 151 skipped (the other store's).
- **4, nothing regressed:** `git diff be25bc9 e5730ea -- docs/dalbo/features/` adds 163 lines in four files, removes
  none: every scenario from before passes unchanged, so recording changes no output and no exit.
- **5, coverage:** 100% from the unit tests alone; `coverage-exclusions.approved.json` unchanged.
- **6, the e2e, by hand:** a scratch clone at `e5730ea` with its remote removed, a scratch store (`DALBO_STORE_DIR`),
  deleted after:
  - `cmd endtoend-1` with `git push origin …` as its third line: `CMD_LINE_REFUSED: line 3, … a push is never run in a
    block`, exit 2, nothing run (no slice, no branch);
  - `cmd endtoend-2`: a slice added, a branch made, a file added and committed, a second slice added; exit 0, the
    commit there, both slices listed;
  - `usage --block endtoend-2`: its five lines, each passed, with its time; `usage`: each command's runs and
    outcomes, the refused `cmd`s counted refused.
  - Also seen: `e2e-1` refused as a block's id, `VALUE_INVALID`, since a block's id is a word and a count (P31).
- **7, the timings:** not taken again by me. cl-vk7's, in the plan, are within Design 24 as amended at `d221e4e`
  (the recording's own cost, the load apart), `slice add` on the pair taken over 25 runs: 2.9 ms.
- **8, the docs:** the catalog's `usage` and `cmd` rows and sections, the README, AGENTS.md and the dalbo-work skill
  at `de608ad`; the data pages on `records`, late, as "What went differently" says.
- **What the design didn't name,** each said in "What went differently" and read: the pending file of facts, drained
  in a write alone; `dalboVersion` from `.git`'s files; `--keep-output`'s file under dalbo's folder; `BlockName` kept
  first in `targetsTyped`; `Code.head`; `Context.inRun`; `runCli` moved into `commands.ts`, `main.ts` gone; `cd` from
  the root only; withheld values inside a line. None changes what's on disk beyond the data pages', none weakens a
  check.

**Findings,** each riding (P42): neither fails a Done when line nor loses a fact.

1. **Rides: a case nobody has met, its rows kept but stranded.** A run killed between `takePending`'s rename and its
   settle leaves the whole pending file as `<file>.draining-<uuid>`, every author's rows in it, not the killed
   writer's alone; nothing takes it up (chosen 10 asked for it). The plan says "its rows stay aside": they do, all of
   them. A backlog item, or slice-013b's: at a write, take up any `.draining-` file left.
2. **Rides: an output's wording.** `usage` counts a block's git lines under "(not a command)", with dalbo's usage
   errors and the words it doesn't know: three passed git lines read there as three mistakes. Their own row, `git`,
   would say what they are.

**Verdict on `e5730ea`: signed off; nothing holds the landing.**

## Round 2, 2026-12-14, on `5676857`: the sign-off stands

`git diff e5730ea 5676857` (cl-ops1 msg 75) is `docs/dalbo/plans/slice-013a-commands-recorded.md` alone, 15 lines in
and 11 out: the Design 24 line, the verification record's table laid out again, and the story's entries to the hand-off.
No code, test or scenario changed; my branch (`4f36f97`) is in it. `pnpm check` not run again, on cl-albo1's (msg 279),
as merging.md 2 allows. **Verdict on `5676857`: signed off; nothing holds the landing; the two findings ride.**

## Round 3, 2026-12-14, on `a03c434`: the sign-off stands

`git diff 5676857 a03c434` (cl-ops1 msg 77) is the plan alone, 24 lines in and 11 out: Done when's eleven lines ticked,
each against its proof, and the closeout with `pnpm outdated -r`. The ticks that cite this sign-off say what it found;
both my findings are in the closeout's "Riding". No code, test or scenario changed. **Verdict on `a03c434`: signed off;
nothing holds the landing.**
