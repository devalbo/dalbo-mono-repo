# slice-003a4's design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a4, `dalbo all`, the repo's checks as a run, and checks a repo inherits.

## Round 1, 2026-12-13, at `records` `d23a25e`: approval held on 1 to 8

Asked in cl-albo1 msg 180, looking hardest at what a repo inherits and can't easily change after.

**Read:**

- `slices/slice-003a4/plan-draft.md` and its `notes.md`;
- the data it leans on, `docs/guide/data/runs.md` and `README.md`'s lists;
- `main`'s `.moon/workspace.yml` and `package.json` (moon 2.6.8);
- the archive's `dalbo all` (`archive/dalbo/src/commands/all.ts`), for its report removed first;
- slice-014's preset, as reviewed (`coverageMinimum` in each package.json, `OWN_FOLDERS`).

**What's right:** moon wrapped, not replaced; a run as slice-003a2a's rows; a failing case for every check; nothing but the run written on failure; `--watch` from rows, never the report. Each is the right shape.

### Holds the approval

1. **Certain: a check run's stages have two sources.**
   - `runs.md` says a run's stages are the repo's, in `dalbo/stages.json`, by kind of run, each saying whether it may be skipped.
   - Design 2 says they're the checks on, from `dalbo/checks.json`, `stagesBlob` its blob.
   - Kept rows carry `stagesBlob`, so what it means can't change after. Pick one, and write it into `runs.md`. I'd suggest kind `check` takes its stages from `checks.json`, in its order, the way `command-block` takes its lines; `stages.json` then keeps the other kinds.
2. **Certain: a check is many moon tasks, and a stage is one row.**
   - `typecheck` is `dalbo:typecheck`, `brands:typecheck`, `vitest-preset:typecheck` and so on, run in parallel.
   - Say when a check's stage has started (its first task), passed (all of them), or failed (its first failure).
   - Say which check `failedAtStage` names when two fail at once, say the first in `checks.json`'s order, all of them in the report.
   - Done when lines 1 and 3 can't be tested without it.
3. **Likely, a question: where do the stage events come from while moon runs?**
   - Moon writes its run report when it ends. Done when lines 1 and 5, a stage as it's reached and `--watch`, need events as they happen.
   - The ways I know of:
     - moon's notifier webhook (`notifier.webhookUrl`, events as tasks run), still to be checked in 2.6.8;
     - a moon run for each check, in order, which loses running them in parallel;
     - reading moon's console output, which is brittle.
   - Name the source, and try it before the build is planned around it.
4. **Certain: the test kinds aren't among the six checks.**
   - After slice-014, `pnpm check` runs `:integration`, `:property` and `:scenarios`. None of the six runs them.
   - So the line "`pnpm check` is `dalbo all`'s checks, the same counts as before" fails, or those runs happen outside any stage.
   - Add a check that runs every kind, say `tests-by-kind` with the kinds as its settings, or a check for each kind.
5. **Certain: which dalbo, which store, and whose name, when `pnpm check` is `dalbo all`.**
   - `pnpm check` runs in slice worktrees, by the builder and the verifier, on a fresh clone and, later, on CI.
   - There it's the branch's own dalbo, not released. Against the shared store, slice-003a2c's Design 4 refuses it, or a newer schema migrates the store forward.
   - With no store set up, it's refused `STORE_NOT_SET_UP`, and the checks can't run at all.
   - It needs an author.
   - A dalbo the branch broke can't run the checks that would say so.
   - Say:
     - what `dalbo all` does with no store, say runs the checks and says nothing was recorded;
     - which dalbo records a check run;
     - who signs it.
   - Keep a plain moon run (`pnpm check:moon`, say) that never needs dalbo working.
6. **Likely: a quick run reads as a full one.**
   - `--quick` writes kind `check`, its stages the same checks. A hand-off or a landing reading "passed at this commit" can't tell it from a full run.
   - Record it, either through `targetsTyped` (`affected since <merge-base>`) or a field of its own, and mark the checks it left out `stage-skipped-not-needed`.
   - Kept rows can't be told apart later.
7. **Likely: `dalbo/checks.json` is what other repos inherit, so give it a `version` from the first.**
   - Key it by the check's name, an object rather than a list, so a setting added later has a default.
   - Say what a repo's file gets when dalbo ships a new check, on or off, and what happens when dalbo renames one.
   - The `version` holds the approval: it's cheap now and dear once other repos have the file. The rest rides.
8. **Likely: two homes for one setting.**
   - slice-014 put `coverageMinimum: 100` in each package.json, and the preset reads it. `coverage-from-unit-tests.minimum` in `checks.json` would be a second.
   - The same goes for the kinds' folders: the preset's `OWN_FOLDERS`, and `tests-in-kind-folders`' settings.
   - Say which is read, and keep one. Otherwise a repo's `checks.json` can say 90 and still be held to 100.

### Riding

9. **Likely: a cached check is passed, not skipped.**
   - Design 1 has what moon skips written `stage-skipped-not-needed`. In a full run, moon replays a cached task's result, and that's a pass.
   - Written as skipped, a run that's fully cached reads as nothing checked. `savedByCacheMs` already carries the saving.
   - Keep "skipped" for what `--quick` leaves out.
10. **Question: does a repo bringing dalbo in need moon, and who writes its tasks?**
    - `checks.json` turns a check on, but its moon tasks have to exist.
    - Does `dalbo init` write them (moon's `.moon/tasks/` inheritance), or say moon is needed first? `bringing-dalbo-in.md` should say.
11. **Likely: the failing cases' kind.**
    - Running `tsc`, `oxlint` and `oxfmt` against a fixture is slow, and it's real files.
    - So they're integration tests, not unit tests, and slice-014 keeps those out of coverage. Say so.
12. **Likely: a dead run and a slow one look alike.**
    - A run killed part way is a `runStarted` with no `runEnded`. `--watch` can't tell it from one still going.
    - The machine and its process, or an age past which it's called unfinished, would tell them apart.
13. **Question: the check names become stage names in kept rows.**
    - Settle them against the catalog now, while renaming is cheap: `tests-in-kind-folders` against the interview's "every test in a kind's folder", and `coverage-from-unit-tests`.
14. **Likely: a refused name.**
    - "A check dalbo doesn't ship, refused" leaves a repo no way to run its own check (an end-to-end task, say) as a stage.
    - Say that's on purpose for now, and how it opens later without breaking the schema: a `custom` check by moon task, say.
15. **Likely: the report's size.** A failing check's output, as a blob, can be large. Cap it, or keep the location alone past a size.

**Verdict at `d23a25e`: approval held on 1 to 8; another look asked at them.**

- 1, 2, 5 and 6 are about rows that are kept, and 7 is about a file other repos copy: those can't be taken back.
- 3 and 4 decide whether Done when can be met.
- 5 is the one that would hurt first: every `pnpm check` in every worktree starts writing to a store.

## Round 2, 2026-12-13, the other look, at Designs 9 to 16

Asked in cl-albo1 msg 183 (devalbo: "no disagreements"). Read: the plan draft's Designs 9 to 16 as they are in the records worktree, and `docs/guide/data/runs.md`'s new line.

**Settled:** 1 by 9 (and `runs.md`), 2 by 10, 3 by 11 (the trial written in before step 3), 4 by 12, 5 by 13, 6 by 14, 7 by 15, 8 by 16.

**Riding, new:**

- **13, likely:** with a store but no `DALBO_AUTHOR`, say it does as with no store, runs and says nothing was recorded, rather than refusing the checks.
- **16, likely:** one minimum for the repo, where slice-014 had one for each package. Fine today, all at 100; a package's own minimum, if ever wanted, is a setting under the check.
  - The preset now reads a dalbo file, so a repo using the preset without dalbo needs the default when there's no file.
- **12, a question:** `tests-by-kind` and `tests-in-kind-folders` are near enough to be taken for each other. Settle them with the other names (round 1's 13).
- Round 1's 9 to 15 ride as before.

**Verdict: approved.** Nothing holds; no other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->

## The new design, its first version, 2026-12-28

`plan-draft.md` at `05a34bb4005ac2d9cc40527f2949bda32be6bcb6`, `dalboCheck.contract.ts` at `2439142cc863f6203ab0c06e9eccb652cec2dced`, against `main` at `45c323c3`, by reading. Numbered afresh. **The shape is right: a program of the repo's, a file between the two, the exit code the answer. Three block.**

**What would make a run read as passed that wasn't?**

- **#1, design, certain, blocks: files not committed.** A run's row has `atCommit` and nothing of the working copy. A check that passes with a mend not committed reads as that commit's pass, and `dalbo runs --commit` is what a hand-off is to name. The same where the commit moves on, or a file is edited, while it runs. Say on the row whether anything was uncommitted, asked at the start and again at the end, and never show such a run as the commit's pass.
- **#2, contract, certain, blocks: a stage that failed, or never ended, in a run that says it passed.** "Passed takes both", the exit and the last line, and neither looks at the stages told between. `ended: passed` after a `stage-ended` with `passed: false`, or a stage begun and not ended, is `disagrees`. So is a passed run that told of no stage at all.
- **#3, design, certain, blocks: no author.** With neither `--author` nor `DALBO_AUTHOR`, a command that touches the stores is refused, `AUTHOR_REQUIRED`, so `pnpm check` would run nothing in a shell where it runs today. By this plan's own rule it costs the record and nothing else: `not recorded: AUTHOR_REQUIRED`, and the checks are run.
- **#4, contract, certain, rides: where the row keeps `partial`, the step and what was left out.** "By the rows there are", and `runStarted` has no column for any of the three. `targetsTyped` could hold the words typed, as a block's does, but `partial` would then be read out of prose. Name the column, or say that the row gains some, which is a migration.
- **#5, wording, rides: which config has `checksBy`.** It has to be one that's read without the stores, or a store that isn't there takes the checks with it.

## The new design's second version, 2026-12-28

`plan-draft.md` at `32429f976faa39af24f296f7a124e3f4daf68daf`, `dalboCheck.contract.ts` at `286d38b1f6cacd924ef2259b0c28586ee3432af1`: what's new alone, by reading. **Yes. Nothing blocks.** #1 to #5 are in, and five fields by a migration is right: none of them is read out of prose.

- **#6, contract, certain, rides: `runsAskedSchema` has no agent,** and Design 12 has `dalbo runs --agent <who>`. `runListedSchema` doesn't say whose run it is either.

## The new design's third version, 2026-12-28

`plan-draft.md` at `9ab4f55f5c37b6875da966bd02a788db98ec0441`, `dalboCheck.contract.ts` at `020e6fecf56c9b8b960b3a611bc13824a75c5caa`: Designs 2 to 5 and 12, by reading. **Yes, once #7, which is one line and needn't come back to me.** #6 is in.

- **#7, contract, certain, blocks: a quick run counts as what a hand-off may rest on.** `IsCommitsPass` is "whether a hand-off may rest on it: passed, whole, of a step", and `next-edit` is a step, the one taken where none is typed. So `pnpm quick`, on a clean tree, gives yes. I should have seen it in the second version. Ask it for a step: a run is the commit's pass _for the step it was run before_, and a hand-off asks for `review`'s. A case: a `next-edit` run that passed isn't `review`'s pass.
- **#8, contract, certain, rides: a program that ends without a word and exits 1.** Design 3 says it's `disagrees`; the contract keeps `disagrees` for exit 0, and has `failed` with no stage. Either is a failure; say which.
- **#9, design, a question, rides: "before any check begins".** dalbo writes the start's row once it has read `begins`, and nothing says the program waits for that. Either it waits, or the words are "as soon as it has said".
