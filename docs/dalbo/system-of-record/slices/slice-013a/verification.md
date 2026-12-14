# slice-013a's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the design alone, as approved at `3d46679`: `docs/dalbo/plans/slice-013a-commands-recorded.md`, its Goal, Done when and Designs 1 to 14 (8 to 14 the amendments), with `commandRan` as
`docs/guide/data/commands-run.md` on `records` has it, and `command-block` runs as `runs.md` there has them. The implementation isn't written yet, and I haven't read anything of it. Written on
`slice-013a.verification`, 2026-12-14. The code read where it names a file is `main` at `3d46679`. Where Design 7 and 9 differ (the pending file in the store's folder, or outside it), 9, the
amendment, is read; and where 6 and 12 differ (shell lines run, or no shell), 12.

**Checked by running:** every new check below was run at `3d46679` and fails for the reason it names: the export has no `commandRan.csv`, or `usage` and `cmd` aren't commands yet. R8 passes, as it should
today.

## The tests already in the area, read

- **Leveraged as they are:**
  - **Every scenario in `docs/dalbo/features/`** (Done when 5): what each command prints and exits, unchanged by recording. The parts of them that recording changes are below.
  - **`tests/unit/cli/main.test.ts` and `mainWrites.test.ts`:** the usage, refusals, each command's output, on the fake context. They hold that the wrapper changes no output.
  - **`tests/integration/bin.test.ts`:** the binary's usage and exit codes, stderr clean under `FORCE_COLOR`, and timings after the output. It holds the same for the real binary.
- **Changed, by the slice, the words being the builder's** (as slice-003a2a's M5 has it: a line the slice changes, where a scenario or test prints it, in the commit that changes the code):
  - **`nothing was written`** (`tests/helpers/featureWorld.ts`, `storeCounts.ts`): it counts every kind of row in the stores, so once a refused command writes its `commandRan`, 51 scenarios' "nothing was written" fail. **Hole H1,** the slice owner's.
  - **`tests/integration/export.test.ts`, "gives the same zip, byte for byte, from SQLite, Evolu and the pair":** it exports with `DALBO_STORE=sqlite`, then `evolu`, then the pair. Each export now writes its row, to the one store it ran on, so the next zip differs, and the pair's export is refused as differing. **Hole H2.**
  - **The features' words that say a read "writes nothing"** (`slices.feature`'s description, `common.feature`'s): a read writes its `commandRan` now.
- **To read when it's built:** every test or fixture that counts a store's rows or compares two exports, found by searching for `storeCounts`, `exported`, `toHaveLength` over listed rows, and `.zip`, each kept or changed.

## What's new, and where it's tested

| What the design adds or changes                                                              | Covered already, by       | Where it's best tested, and why                                                                 |
| -------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------- |
| Every command kept as it ends, reads too, every field filled or none (Done when 1; 1, 2)     | none                      | integration, R1: only the real binary shows what's in the store after a run                     |
| A command added later, unwrapped, fails the check (Done when 1)                              | none                      | integration, R1, whose commands are those `help` names; and the unit tests, as it won't compile |
| How it ended, and the refusal's code (2)                                                     | none                      | integration, R2; the failed outcome the unit tests' (a fault the binary can't be made to meet)  |
| An option unmarked throws; one withheld kept as `<withheld>` everywhere (Done when 2; 3, 10) | none                      | unit: it's how commands are declared                                                            |
| `--because` and `--prompted-by` on every command, kept (Done when 3; 4)                      | none                      | integration, R3; a scenario, ALL-29                                                             |
| The store not reachable: kept aside, written next time, oldest first (Done when 4; 7, 9)     | none                      | integration, R4; the torn last line and the file's place, the unit tests'                       |
| Recording changes no output or exit (Done when 5)                                            | every scenario, the CLI's | the existing scenarios and tests, once H1 is settled                                            |
| `dalbo usage` and its filters (Done when 6; 5)                                               | none                      | scenarios, USAGE-01 to 04                                                                       |
| `dalbo cmd`: lines run, a push refused, no shell (Done when 7, 8; 6, 11, 12)                 | none                      | scenarios, CMD-01 to 07, needing no git; git's lines, the unit tests' and the e2e               |
| A block is a run, its lines stages, its commands in it (11)                                  | none                      | scenario CMD-07, through `usage --block`; the rows themselves, the unit tests'                  |
| `askedByAgent` (13)                                                                          | none                      | unit: the CLI takes it from `/dalbo`'s skill, which the e2e uses                                |
| The timings (Done when 9)                                                                    | `DALBO_TIMINGS`, bin.test | the builder's record, read                                                                      |
| A command of one store of a pair leaves the pair level                                       | none                      | integration, R8: holds today, and is there so recording can't break it unseen                   |

## Holes in the existing tests

Each the slice owner's to decide. **Settled, 2026-12-14** (cl-albo1 msgs 209 and 210), in the plan's Designs 15 to 17.

| What isn't held, and where                                                                                                                                          | What could go wrong unseen                                                                                                                                                                                                        | Decided                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **H1. "Nothing was written"** counts every kind of row (`storeCounts.ts`). Once a refused command keeps its `commandRan`, it's never true.                          | Either 51 scenarios fail, or the step is loosened unseen and stops catching a refused command's stray write.                                                                                                                      | **Design 15:** it counts every kind but `commandRan`, its words unchanged; R1 to R4 hold the `commandRan` itself. Changed in `storeCounts.ts` (mine), with nothing to drop today.                                            |
| **H2. A command run on one store of a pair** (`DALBO_STORE=sqlite`, as `facts migrate` and `facts import` must be, and any read) keeps its row in that store alone. | The pair then differs, and every next command is refused `STORE_PARITY` until `facts copy`; slice-003a2d's export test fails; slice-003a2a's second `facts migrate` run, a store at a time, leaves the pair differing at its end. | **Design 16** (devalbo: "yes, keep it in both stores"): the row goes to both, the other through the pending file, written in before the pair is compared. R8 holds the pair level; R8b, the row in both.                     |
| **H3. Two exports of one store** no longer give the same bytes, as each run adds a row.                                                                             | A check comparing two exports for equality, as slice-003a2d's and slice-003a2a's do, fails, or is changed to pass without saying why.                                                                                             | **Design 17:** comparisons leave out `commandRan.csv`, said where each is. slice-003a2d's `export.test.ts` is the builder's to change, in the commit that records (M5's rule); slice-003a2a's are mine, when it's merged in. |

## Questions for the slice owner

Not holes in tests: things the design left out, which the checks need. **Settled, 2026-12-14,** in the plan's Designs 18 to 25 (cl-albo1 msg 209): Q1, no author, no row (18, R9); Q2, the
whole block checked first, nothing run (19, CMD-02 to 06); Q3 and Q4, each argument a line, `dalbo` or `pnpm dalbo` (20); Q5, an ISO date or time, UTC (21); Q6, a pending row written in only by
its own author's command (22, the unit tests'); Q7, the relay stopped by a signal kept as done (23, R11); Q8, 10 ms on the median (24); Q9, `--relay` withheld (25, R10). As asked:

- **Q1. A command run with no author** (none given, none in `DALBO_AUTHOR`; `help`; a usage error) has no one to sign its `commandRan`. Kept unsigned, kept aside, or not kept? R1 runs every command with an author, so it doesn't decide this.
- **Q2. A block with a push in it:** Done when 7 says "refuses a block with `git push` in it, at that line, running nothing after", and Design 6 "the block stopping there". Are the lines before it run, or is the whole block checked first and nothing run? CMD-02 has the lines before it run, as the design reads; I'd rather the whole block were checked first, since a block that stops halfway is what's hard to put right.
- **Q3. How a block is given:** `dalbo cmd <id> -- <commands…>`, "or a file of them". The scenarios take each word after `--` as a line; the file's form isn't said.
- **Q4. A line's dalbo:** a block's lines say `pnpm dalbo …`, as devalbo's blocks do. Is that the line's form, or `dalbo …`, or both?
- **Q5. `--since`'s form:** USAGE-04 gives an ISO time.
- **Q6. A pending row of another author.** The pending file is one per repo. A row kept by cl-vk7, written in by devalbo's next command: SQLite takes any author's, but Evolu takes only its own author's rows (slice-003a2a's `keep`). Per author, or left until that author runs dalbo?
- **Q7. `dalbo relay`** runs until it's stopped. Is it kept when it's stopped by a signal, and as done?
- **Q8. "A few milliseconds"** (Done when 9): the number the timings are held to. I'd hold `slices`' and `slice add`'s median to 10 ms more than before, each store.
- **Q9. The withheld options:** which they are, today, isn't said. `--relay`'s address can hold a login (the data page: "a login in an address"). Marked withheld, or refused when it has one?

## Acceptance criteria

The plan's Done when, each with its checks:

1. Every command kept, every field: R1, with R2 for the outcome and code; the unit tests for a command added unwrapped.
2. An unmarked option throws; withheld kept as left out: the unit tests' (Design 3, 10).
3. `--because`, `--prompted-by`, kept: R3, ALL-29.
4. Not reachable, kept and written later: R4; the unit tests for the file and its torn line.
5. No output or exit changed: every existing scenario and CLI test, with H1 settled.
6. `dalbo usage`: USAGE-01 to 04, and CMD-07 for `--block`.
7. A push refused at its line, nothing after: CMD-02 to 05.
8. A block run, each line a `commandRan` under its id, `usage --block` how far: CMD-01, CMD-07.
9. The timings: the builder's record, read: the median of `slices` and `slice add`, each store, no more than 10 ms over the commit before (Design 24).
10. Reviewed and `pnpm check`: the sign-off.
11. The catalog and docs: read at the sign-off, `docs/guide/commands.md` against each command's `help`.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes; the behaviours below marked as the unit tests' are theirs to show. Past them:

- **Integration** (`tests/integration/commandsRecorded.test.ts`, mine): what's in the store after real runs, read back through `facts export`, by the data page's columns, never dalbo's schema:
  - **R1:** each command `help` names, run once, has one `commandRan`, every field the page says is always there filled, `handledBy` `dalbo`, no tokens. A command added to `help` and not wrapped fails it.
  - **R2:** a read done, a write refused with the code it printed first, each signed by who ran it; what was typed and what it came to.
  - **R3:** `--because` and `--prompted-by` kept on a read and on a write, what each prints the same as without.
  - **R4:** a command in a folder not set up, refused; once the store is set up, its row is there, before `init`'s, and written once.
  - **R8:** a command of one store of a pair leaves the pair level (H2). It holds today, and is there so recording can't break it unseen.
  - **R8b:** its row is in the other store too, once the pair has run (Design 16).
  - **R9:** a command with no author keeps no row (Design 18).
  - **R10:** a login in `--relay`'s address is in no field, `<withheld>` in what was typed and what it came to (Designs 10, 25).
  - **R11:** `dalbo relay`, stopped by SIGTERM, kept as done (Design 23).
  - **R12:** `--keep-output` (Design 2; the reconciliation's G1, made after it): asked, the row's `outputLocation` names a file holding what the command printed, and `outputBlob` is that file's git blob, worked out by the test; not asked, both none; what it prints the same either way.
- **Property:** none of mine. The laws here (each kept row written once, whatever fails when; a withheld value never in any field) are of the wrapper and the pending file, whose inputs the unit tests reach, and through the binary they'd cost a spawn a case for nothing more. Said to cl-vk7: those two as properties in its unit tests.
- **Conformance, browser, repo:** none: no new store, no browser code, no files in the repo.
- **e2e, by hand** (`@e2e`, until slice-002e): in a scratch clone, a block as devalbo is given them: `echo` markers, a `cd`, `pnpm dalbo slice add`, `git switch -c`, `git add`, `git commit`, then `git push` refused, then `dalbo usage --block <id>`. Then the same block given to `/dalbo` by a clanker, `askedByAgent` filled.
- **Misbehaviour:** a store made read-only mid-command (the features' `Given the store's SQLite file is read-only`): the row goes to the pending file and the command prints as before. R4 holds the path; the rest is the unit tests'.

## The schemas (the unit tests')

`commandRan`'s, slice-003a2a's; what this slice adds is in what it writes, not the schema: `commandTyped` and `resolvedToCommand` with `<withheld>` in place of a withheld value, never the value; `durationMs`
whole and from 0; `startedAt` before or at `atTime`; `inRunId` set only for a block's commands; `refusalCode` set only when refused.

## Designs 1 to 14 (the unit tests', or the kind that shows it)

- **1, one wrapper:** `runCli` takes only declared commands (unit); R1 for every one.
- **2, what's kept:** R1, R2.
- **3 and 10, every option marked, withheld everywhere:** unit; an unmarked one throws where it's declared, found when any test loads the CLI.
- **4, `--because`, `--prompted-by`:** R3, ALL-29.
- **5, `dalbo usage`:** USAGE-01 to 04.
- **6, 11, 12, `dalbo cmd`:** CMD-01 to 07; git's allowed list, `cd`, the `-C` and alias cases, the unit tests'.
- **7 and 9, the pending file:** R4; its place, its ids from the start, the torn last line, the unit tests'.
- **8, a clanker's own row, signed as itself:** R2 (`cl-vk7`'s `slices`).
- **13, `askedByAgent`:** the unit tests', and the e2e.
- **14:** the order of building, nothing to check.

## The commands

- **`dalbo usage`** (`docs/dalbo/features/usage.feature`, mine): USAGE-01, each command named with its outcome; 02, `--command`; 03, `--agent`; 04, `--since` a time to come names none. Its table's layout isn't
  given by the design, so these hold the names it shows; once the design gives the lines, they hold the lines.
- **`dalbo cmd`** (`docs/dalbo/features/cmd.feature`, mine): CMD-01, a block run, each line, `dalbo` and `pnpm dalbo` both; 02, a push refused naming its line, nothing run (Design 19); 03 to 06, `sh -c`,
  `git -C . push`, an alias, a git subcommand not on the list, each refused naming line 1, nothing written; 07, a line refused as it runs stops the block there, and `usage --block` says how far it got.
  A block from a file (Design 20) is the unit tests', its form on the command line not given.
- **Every command:** ALL-29, a read with `--because`, printed as without.
- **Each `--help`,** and `help`'s usage, matching the catalog: read at the sign-off.

**Steps added** (`tests/integration/storeVersionSteps.ts`): `what it prints doesn't name …`, for a view's filters; `dalbo usage --block <id> names …`, asked after a block has run.

## By hand, once

The e2e above, in a scratch clone, with `DALBO_STORE_DIR` naming a scratch store, recorded in the sign-off.

## What it changes that it didn't say

Read from the design, before it's built; read again against the change at the sign-off.

- **Every read now writes.** A clanker's `slices` writes to the store (Design 8 says so). AGENTS.md's "The maintainer runs every dalbo write" needs a line for it, and so does its rule that only `main`'s
  dalbo is used on the shared store, since a read by a branch's dalbo now writes there too. Told: cl-albo1, for AGENTS.md and the dalbo-work skill.
- **The stores grow by a row a command,** and Evolu syncs each through the relay. Told: in the timings.
- **Two exports of one store differ** (H3), and so does `facts copy`'s count of what it copied.
- **`slices` and every read open the store for writing** where they only read before; a read-only store now sends the row to the pending file.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it checks is broken.
- Nothing regressed: the search of every test and fixture for what the slice changes, with what matched run; the head's `--quick`; at the candidate, the full check.
- The e2e's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by cl-rv1, naming each run, in `docs/dalbo/system-of-record/slices/slice-013a/reviews/sign-off/`.

## slice-003a2a's checks, once `main` had it (2026-12-14)

`main` merged in at `be25bc9`, slice-003a2 with it. H3's half that's mine: V13 (`storeNothingLost.test.ts`)
compares a store rebuilt and exported again with `new.zip` without `commandRan.csv`, each side, said there (Design
17); every other kind still whole, so a lost row still fails it. Read and kept as they are: the store's snapshots in
`rebuilt.ts` (V12, V15, V28, V29), since the pending file is outside the store's folder (Design 9) and a write to
an older store is none, which they're there to catch; `slices` compared before and after, which shows no
`commandRan`. slice-003a2d's `export.test.ts` and `import.test.ts` stay the builder's (H3).

## Design 24 amended (2026-12-14)

cl-albo1 msg 253, at `5a6e2ed`: a write's row in its own write; a read's to the pending file, written in by its author's
next write. Every check reading back a read's row through `facts export` (R1 to R4, R8b to R12) would have failed on the
build for that alone, so each now writes its readers' rows in first: `ranIn` runs a write by each author named (`slice
add`, named `written-in-by-<author>`, its row left out) before it exports. R2 names both its authors. R8b writes in on
the pair, then reads each store as it stands. A refused write's row reaches the store by the same write, whichever way
it's built.

- **R13** (`tests/integration/commandsReadLate.test.ts`), new: a read's row isn't in the store before its author's next
  write, nor after another author's, and is after it, once. Run unmarked at `1a19ea4`'s code, it fails as it should: no
  row kept.
- **Unchanged:** the scenarios. `usage` reads the pending file beside the store, so a read counts at once; ALL-29 reads
  no row.
