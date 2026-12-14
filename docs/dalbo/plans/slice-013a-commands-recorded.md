# slice-013a: every command recorded, through one wrapper, and dalbo usage

Branch `slice-013a-commands-recorded`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts (`commandRan`), then the CLI (one wrapper every command goes through, each option declaring itself safe), then commands (`dalbo usage`, `dalbo cmd`).

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-14** ("Approve"), after cl-rp1's review (its msg 43). Not started.

## Why this slice

What's done with dalbo isn't kept, so what's worth building is guessed at: three days of it were read back by hand from `by-hand.md` and the transcripts
(`analyses/2026-12-13-by-hand-against-a-tool.md` on `records`). devalbo, 2026-12-13: "we gotta get commandRan implemented and recording before we implement more commands... gotta make sure we record its
fields, too". Backlog items 4, 61 and 71. slice-013's first half (its notes on `records`); slice-013b, the hook, `workSpent`, `measured`, `slik take` and `status`, after it.

## Interview

| When       | Asked                       | Answered, in their words                                                                                                                                                                                               | Leads to                                           |
| ---------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 2026-12-13 | What's recorded             | "every command, including reads... i expect a lot of this code to be in a single implementation, not customized per command, and easy to integrate in for each command (kinda like a wrapper like a python decorator)" | Design 1                                           |
| 2026-12-13 | Secrets in arguments        | "each options says if it's safe... throw exception if not since i'm expecting every option to be safe"                                                                                                                 | Design 3                                           |
| 2026-12-13 | `by-hand.md`'s history      | "Start fresh"                                                                                                                                                                                                          | nothing read in                                    |
| 2026-12-13 | How much analysis           | "Record, and a simple dalbo usage (Recommended)"                                                                                                                                                                       | Design 5                                           |
| 2026-12-13 | A clanker's reason          | "Optional, filled in by the skill (Recommended)"                                                                                                                                                                       | Design 4                                           |
| 2026-12-13 | The blocks given devalbo    | "this is where command log/tracker would be helpful"                                                                                                                                                                   | Design 6                                           |
| 2026-12-13 | `dalbo cmd` runs git lines? | "ok to running git lines in block, except for pushes"                                                                                                                                                                  | Design 6                                           |
| 2026-12-13 | Split it?                   | "yes, split it, wrapper and usage first"                                                                                                                                                                               | this slice, then slice-013b                        |
| 2026-12-14 | Approve the design?         | "Approve (Recommended)"                                                                                                                                                                                                | Approved; the catalog line added by the docs rule. |

## Goal

Every dalbo command, reads too, is kept as a `commandRan` as it runs, through one wrapper nobody writes again for a new command. `dalbo usage` says what's been run, by whom, how often, how long and how it
ended. `dalbo cmd <id>` runs a block of commands under one id, so whoever gave it can ask whether it ran.

## Done when

- [x] Every command dalbo has, reads too, writes one `commandRan` when it ends, done, refused or failed, every field [the data page](../../../../guide/data/commands-run.md) gives filled or said to be none: a test over every command, and a command added later fails it till it's wrapped. **Ticked:** R1 to R13 (`commandsRecorded.test.ts`), each failing when a run's row isn't kept (cl-rv1's sign-off, 1 and 2).
- [x] A command's option with no safety mark throws where the command is declared; one marked not safe is kept as left out, and said so: tests. **Ticked:** step 2's tests (`7565384`, `ed7b882`); R10 failing when a withheld value is kept (sign-off 2).
- [x] `--because` and `--prompted-by` on every command, kept: tests, and a scenario. **Ticked:** step 4's tests (`d45ba2b`) and ALL-29 (sign-off 1).
- [x] A command that can't open the store, as on a folder not set up, still has its `commandRan`, kept aside and written the next time one can: tests. **Ticked:** `commandsReadLate.test.ts` (R1 to R13's pending half), failing when pending rows aren't written in (sign-off 2).
- [x] Recording never changes what a command prints, or its exit: the existing scenarios, all passing unchanged. **Ticked:** every scenario from `main` unchanged and passing (sign-off 4: 163 lines added, none removed).
- [x] `dalbo usage`, its counts, times and outcomes, by command and by agent, `--since`: scenarios. **Ticked:** USAGE-01 to 04 (sign-off 1).
- [x] `dalbo cmd <id>` refuses a block with `git push` in it, at that line, running nothing after: tests. **Ticked:** CMD-01 to 07, and the e2e by hand (sign-off 6: `CMD_LINE_REFUSED`, nothing run).
- [x] `dalbo cmd <id>` runs a block's commands, each a `commandRan` under the block's id, and `dalbo usage --block <id>` says how far it got: scenarios. **Ticked:** CMD-01 to 07 and USAGE `--block`, and the e2e by hand (sign-off 6).
- [x] The timings below measured, before and after: recording adds no more than a few milliseconds to a command. **Ticked:** the Timings, row 7 at `761e06e`: load 140.8 ms against 150, the recording 0.5 to 8.9 ms against 10 (Design 24's baseline).
- [x] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%. **Ticked:** cl-rv1's sign-off at `e5730ea` (its msg 101); `pnpm check --force` exit 0 at `5676857`, coverage 100% (the hand-off, cl-albo1 msg 279).
- [x] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): each command this slice adds or changes, in `docs/guide/commands.md` as built, its options and what it writes; the data pages, README and features with it. **Ticked:** the README, AGENTS.md and the dalbo-work skill at `de608ad`; the data pages and the catalog on `records`, the catalog's `usage` line given `[--block <id>]` and the "on its branch" words made as landed at the landing (cl-ops1's msg 76, gap 10); the data pages late, as "What went differently" says.

## Design and contracts

1. **One wrapper.** Every command is declared once, through it, as `recorded(name, options, body)`: it reads the options as `taking` does today, runs the body, and writes the `commandRan`, whatever happens,
   the body's result unchanged. `runCli` takes only declared commands, so one that isn't wrapped doesn't compile.
2. **What's kept,** as `commandRan` (slice-003a2a's): what was typed, the full command it came to, each option by name, when it started and how long it ran, how it ended and the refusal's code, which dalbo
   (its commit) and which catalog, the machine's chosen name, and who. The output, as a file only when asked for by `--keep-output`.
3. **Every option is marked:** `safe(option(...))` or `withheld(option(...))`. Unmarked throws when the command is declared, so it's found by any test that loads the CLI, never at a user's run. A withheld
   value is kept as `<withheld>`.
4. **`--because "<words>"` and `--prompted-by <slik>`** on every command, by the wrapper, optional; the dalbo-work skill tells clankers to use them.
5. **`dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id>]`:** a table of command, runs, done, refused, failed, median and longest time, by agent where asked. A view, nothing
   kept.
6. **`dalbo cmd <id> -- <commands…>`,** or a file of them: each line run as dalbo runs itself, through the wrapper, under the block's id, stopping at the first that fails, as `&&` would. Shell commands in a block, git's, are run and recorded too, by their line, with what they exited with (devalbo, 2026-12-13: "ok to running git lines in block, except for pushes"). **A push is never run:** `git push` in a block is refused, the block stopping there, saying to run it by hand; nothing after it runs.
7. **When the store can't be written,** the row goes to a file beside the store (`pending-commands.jsonl`), written in at the next command that can, oldest first.

**Amended, 2026-12-13,** for cl-rp1's review (its msg 38), 1 to 6:

8. **A clanker's command writes its own `commandRan`, signed as itself,** reads too, by dalbo as the command runs, not given to devalbo to run (devalbo: "yes, clankers can write their own commandRan
   rows"). It records that the command was run, and changes nothing else.
9. **The pending file lives outside the store's folder,** beside dalbo's other folders (`~/.local/share/dalbo/pending/<repo id>.jsonl`), since a folder not set up is promised nothing made in it. Each
   row has its id from the start, and a torn last line is cut back before it's read.
10. **Withheld is said of every argument,** options and positionals both, and `<withheld>` is written into `commandTyped` and `resolvedToCommand` too, never only the option's field.
11. **A block is a run,** `runStarted` of kind `command-block`, each of its lines a stage (`runStageReached`), its commands' `commandRan`s pointing to it through `--prompted-by`'s sibling, the run's id.
    **Written into the data pages** (cl-rp1's second look, msg 41): `commandRan.inRunId`, `command-block` in `RunKind`, and its stages `line-1` on, needing no list.
12. **`dalbo cmd` runs no shell:** each line is dalbo's own command, or git with a subcommand on an allowed list (`switch`, `add`, `commit`, `merge`, `branch`, `log`, `status`, `diff`, `worktree`); `push`
    isn't on it, nor is any line through `sh`, `-C` with a push, or an alias. A block's `cd` sets the folder the next lines run in; `echo` lines are its markers, kept as said.
13. **`askedByAgent`,** who asked for a command when it isn't its runner, filled by `/dalbo`'s skill for what devalbo typed (devalbo, 2026-12-13: "yes, add askedByAgent to commandRan").
14. **Step 3 waits for slice-003a2a,** which builds `commandRan`.

**Clarified by the slice owner, 2026-12-14,** for cl-rv1's verification (its msg 63), the gaps the design left; no meaning changed but where said:

15. **A refused command's `commandRan` isn't a stray write.** "Nothing was written", in the scenarios and tests, counts every kind but `commandRan`; the `commandRan` is held by its own checks.
16. **On one store of a pair** (`DALBO_STORE=<store>`), a command's `commandRan` goes to both stores, always: to the one it ran on, and to the other through the pending file (9), written in when it can be. The pending file is written in before the pair is compared, so `commandRan` is held to parity like any row, with no exception (devalbo, 2026-12-14: "yes, keep it in both stores... migrating should only happen 1 store at a time anyway"). A migration's own `commandRan` reaches the store it rebuilt at the first command that finds it current, its times saying when it ran. Settled first, the same day, as the one store alone and left out of the comparison; devalbo chose both.
17. **Exports compared** for equality leave out `commandRan.csv`, said where each comparison is.
18. **A command with no author** (none given, no `DALBO_AUTHOR`: `help`, a usage error) keeps no `commandRan`: a row is signed, or isn't kept.
19. **`dalbo cmd` checks the whole block before running a line:** a line not allowed (`git push`, a git subcommand off the list, anything not dalbo's) refuses the block, naming the line, and nothing runs. Design 12 read so.
20. **A block's form:** after `--`, each argument a line; in a file, a line each, blank lines skipped, nothing else (no comments, as the blocks given devalbo). A dalbo line is `dalbo …` or `pnpm dalbo …`, kept as typed.
21. **`--since`** takes an ISO date or time, UTC.
22. **A pending row is written in only by a command of its own author,** the rest left in the file for theirs (Evolu takes only its own author's rows).
23. **`dalbo relay` stopped by a signal** is kept, as `done`.
24. **"A few milliseconds" is 10 ms,** on the median of `slices` and `slice add`, each store, against the commit before. **Amended 2026-12-14** (cl-vk7's measure, its msg 85: a read's row as its own write, a median of 27 ms on parity, 23 on Evolu, 4 on SQLite; a write's, in its own write, 1 to 2 ms more): **a write's row goes in that command's own write; a read's goes to the pending file** (9), an append, written in by its author's next write. `dalbo usage` reads the pending file beside the store, so a read is counted at once; its row reaches the store one write late. 10 ms stands. **Amended again 2026-12-14** (cl-vk7's measure, its msg 100, the plan's Timings at `292cffe`: `slices` +15 on SQLite, of it +8 the code loaded, +1 the command's own work, about +5 the recording after it): **the 10 ms holds the recording's own cost, the conditions and the write or append after the command,** measured as the wall's change less the load's; **the code loaded is held apart,** not by this slice: it grows with every command dalbo gains, recorded or not, so its budget and its check are a backlog item of their own (89, loading a command's code only when it's run among its ways). Taken by the slice owner over loading `usage` and `cmd` on demand in this slice (one command's fix for all of them, better made once) and over accepting the numbers (which would hide the load's growth in 24). devalbo's to overrule. **Overruled in part by devalbo, 2026-12-14:** "i don't think we have any unadded commands on our roadmap at this point, so let's be OK with current load time": the load as measured, +8, is accepted, and no backlog item holds it; the 10 ms still holds the recording's own cost. **And a conservative baseline set** (devalbo, 2026-12-14: "we can optimize later, so set a conservative baseline and let's move on... clankers can feel free to complain and offer solution later"): **the command line's load, 150 ms** (`await import` of it, the median of nine, on the machine it was measured on; 134 at `292cffe`), and **the recording's own cost, 10 ms**, as above. Each well over what's measured, so noise doesn't trip it; part 7's row gives the numbers against it. Held by this plan's numbers, not a check. Past it, or finding it too slow, a clanker says so to the slice owner with a way to make it faster, measured; the baseline's lowered when a fix lands, never raised to pass.
25. **Withheld today: `--relay`,** whose address can hold a login. Every other option is safe; a new one is marked when it's added.

## Implementation steps

1. The wrapper, and every command declared through it; recording to nothing yet. Every scenario passing unchanged.
2. The safety marks, each option's, and the throw.
3. `commandRan` written, and the pending file.
4. `--because` and `--prompted-by`.
5. `dalbo usage`.
6. `dalbo cmd`.
7. The docs: the catalog, the dalbo-work skill, the README; the timings; the docs review and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

`slices` and `slice add`, each store, before and after: what recording adds to a command.

**Taken, 2026-12-14** (cl-vk7), Node 26.14.0: before is `main`'s dalbo at `be25bc9`, where this branch starts; after is
`slice-013a.implementation` at `de608ad`. On a scratch pair the shared store's size as slice-003a2a counted it, made
by `main`'s dalbo: 36 slices added and 41 set, each with a state, an owner and a note, by three authors, no relay,
`TEST_DALBO_STORE_DIR` set, so git isn't asked on either side. Three runs each, each on a fresh copy, the wall in ms,
Node's start with it; deleted after.

| Command                       | SQLite, before | SQLite, after | Evolu, before | Evolu, after  | Pair, before  | Pair, after   |
| ----------------------------- | -------------- | ------------- | ------------- | ------------- | ------------- | ------------- |
| `slices`                      | 235, 227, 236  | 264, 252, 249 | 283, 279, 278 | 309, 315, 342 | 304, 302, 294 | 311, 307, 338 |
| `slice add`                   | 233, 233, 243  | 267, 249, 261 | 303, 304, 302 | 326, 347, 320 | 319, 317, 337 | 344, 336, 332 |
| `cmd blk-1 -- "dalbo slices"` |                | 260, 252, 253 |               | 328, 331, 325 |               | 347, 354, 352 |

**The medians, after against before:** `slices` +17 on SQLite, +36 on Evolu, +9 on the pair; `slice add` +28, +23 and
+17. Over 24's 10 ms but for `slices` on the pair; three runs, so a few ms either way is noise (Evolu's `slices`, 342
among them). **Where it goes,** `slices` on SQLite with one slice, seven runs each: the wall's median 226 to 241, +15;
loading the command line alone (`await import` of `main.ts`, then `commands.ts`), nine runs, 126 to 134, **+8, the
code loaded**; dalbo's own timing of the command (`DALBO_TIMINGS`, its stores) 10.4 to 11.5, +1; so about **5 for the
recording after the command,** the conditions and the pending file's append. `help`, which opens no store, +14 the
same way. **A block of one line, `dalbo slices`,** against `slices` alone, after: 253 against 252 on SQLite, 328 against 315 on
Evolu, 352 against 311 on the pair; the block's run and `cmd`'s row are a write, which Evolu's and the pair's cost. Stopped
here for the slice owner, as part 7 says, with the numbers (cl-vk7 msg 100).

**The recording's own cost, as Design 24 holds it since `d221e4e`** (cl-albo1 msgs 272 and 273): the wall's change less
the load's, taken the same way, before and after interleaved, nine runs each on a fresh copy, the load measured beside
them (`await import` of the command line, before 134.6, after 140.8, +6.2), medians:

| Command     | Store  | Before | After | The wall's change | Less the load: the recording's |
| ----------- | ------ | ------ | ----- | ----------------- | ------------------------------ |
| `slices`    | SQLite | 242.3  | 257.4 | +15.1             | 8.9                            |
| `slices`    | Evolu  | 290.6  | 301.2 | +10.6             | 4.4                            |
| `slices`    | pair   | 310.0  | 317.9 | +7.9              | 1.7                            |
| `slice add` | SQLite | 240.6  | 247.6 | +7.0              | 0.8                            |
| `slice add` | Evolu  | 311.7  | 318.4 | +6.7              | 0.5                            |
| `slice add` | pair   | 330.2  | 346.7 | +16.5             | 10.3                           |

**`slice add` on the pair, 10.3, taken again:** its nine runs spread about 20 ms between quartiles, so 0.3 over can't
be told from noise; twenty-five runs each, interleaved, gave before 324.8, after 335.7, the load +8.0, **the recording's
2.9.** Every one within 10 ms, so part 7 goes on. Noise is a few ms at this many runs: the numbers say no more than that.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                                   | Commit                                                                                                                                                                                      | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                 | Came back                                                                                                                                                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, the wrapper, recording nothing      | `7565384`, after `main` merged in at `d91a353` (slice-003a2 released)                                                                                                                       | cl-vk7: `pnpm check`, exit 0: unit 949 passed and 1 expected fail, coverage 100%; property 8; scenarios 297 passed, 37 expected fail, 149 skipped; integration 67 passed, 10 expected fail; brands 55, preset 16. The test over every command seen red once with `relay` left out of `COMMANDS`                                                                                                                             | every scenario passing before passes unchanged; the expected fails are cl-rv1's, waiting for this slice's parts                                                                                                                     |
| 2, the marks                           | `ed7b882`, with cl-rv1's `1a19ea4` merged in at `0bd74cb`                                                                                                                                   | cl-vk7: `pnpm check --force`, exit 0: unit 957 passed and 1 expected fail, coverage 100%; property 10; scenarios 297 passed, 37 expected fail, 149 skipped; integration 67 passed, 10 expected fail. Seen red: the resolved form reading back (property, seed 14) with `"` not escaped. A run before it failed V15 once on the lock's journal, the flake cl-rv1 fixed at `4d0ca11`, not yet here; passing three times after | `--relay` withheld, every other option and argument safe; a withheld argument refused, since only an option's value is withheld in what's kept                                                                                      |
| 3, `commandRan` written                | `8db8076`, and `42e7bb5` (a usage error named by its command; `pnpm check --force` again, exit 0, the same counts), with Design 24's amendment (`5a6e2ed`) and cl-rv1's `2892439` merged in | cl-vk7: `pnpm check --force`, exit 0: unit 971 passed and 1 expected fail, coverage 100%; property 10; scenarios 297 passed, 37 expected fail, 149 skipped; integration 74 passed, 4 expected fail. cl-rv1's R2, R4, R8b, R9, R10, R11 and R13 unmarked and passing; R1 still marked, for the test's doubled names (cl-vk7 msg 89); R3 and R12 for part 4                                                                   | the measurement first (msg 85), over 10 ms for a read; Design 24 amended; what went differently written                                                                                                                             |
| 4, the four on every command           | `d45ba2b`                                                                                                                                                                                   | cl-vk7: `pnpm check --force`, exit 0: unit 977 passed and 1 expected fail, coverage 100%; property 10, the four generated; scenarios 300 passed, 34 expected fail, 149 skipped, ALL-29 unmarked; integration 76 passed, 2 expected fail: R12 unmarked and passing, R3 still marked for its test (cl-vk7 msg 95)                                                                                                             | devalbo's corrections during it, in what went differently                                                                                                                                                                           |
| 5, `dalbo usage`                       | `59310c4`                                                                                                                                                                                   | cl-vk7: `pnpm check --force`, exit 0: unit 984 passed and 1 expected fail, coverage 100%; property 10; scenarios 310 passed, 22 expected fail, 151 skipped, USAGE-01 to 04 unmarked, USAGE-03 on the pair (cl-vk7 msg 97); integration 76 passed, 2 expected fail                                                                                                                                                           | `--block` with part 6                                                                                                                                                                                                               |
| 6, `dalbo cmd`                         | `357be04`                                                                                                                                                                                   | cl-vk7: `pnpm check --force`, exit 0: unit 1001 passed and 1 expected fail, coverage 100%; property 10; scenarios 331 passed, 1 expected fail, 151 skipped, CMD-01 to 07 unmarked; integration 77 passed, 1 expected fail, R3 unmarked                                                                                                                                                                                      | a file of lines, item 71's                                                                                                                                                                                                          |
| 7, the docs, the timings, the closeout | `348a26f`                                                                                                                                                                                   | cl-vk7: `pnpm check --force`, exit 0 on its second run: unit 1001 passed and 1 expected fail, coverage 100%; property 10; scenarios 331 passed, 1 expected fail, 151 skipped; integration 77 passed, 1 expected fail. Its first run failed V9 alone, `main`'s flake (backlog item 88), what it printed cut by the assertion; the log kept                                                                                   | against 24's baseline (`9452236`): the load 140.8 and 138.6 ms, the medians of nine and of twenty-five `await import`s, under its 150; the recording's own cost 0.5 to 8.9 ms each store, under its 10; handed to cl-rv1 for review |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 2: an argument can't be marked withheld** (`positionalWords`, at `ed7b882`). Design 3 marks
  options and arguments alike, but only an option's value is put as `<withheld>` in what's kept, so a
  withheld argument would be kept as given. None is withheld; one that needs to be is taken as an
  option.
- **Part 3 stopped at its measurement** (Asked, 1): a read's `commandRan`, its own write, is 23 ms
  on Evolu and 27 on parity, the median of a run's first; over 24's 10 ms. A write's row, in that
  write, adds 1 to 2 ms. The numbers to cl-albo1 in cl-vk7's msg 85; part 3 waits on the choice.
- **Part 3, as Design 24's amendment built it** (cl-albo1 msg 253):
  - **The pending file holds facts, not signed rows,** and an author's next write writes them with its own, in one
    write, as that author; a fact's id comes from its content and author, so a row written twice is the same row.
    Chosen 10's `keep` would have been a second write, the cost 24 rules out.
  - **Drained in a write alone** (`signAndWriteWith`, `signAndMaybeWrite`), never at an open: chosen 11's drain
    before the pair is compared is gone with it. A write on one store of the pair leaves its row in that store and
    pending for the other, as the write's own facts are left; the pair is level again by `facts copy`, as before.
  - **The rows are taken before the store is held and settled after it commits,** so a COMMIT failing at the end
    of `exclusive` never counts them written; a write that wrote nothing keeps its row as a read's.
  - **`dalboVersion` is read from the checkout's `.git` files** (`checkoutCommit`), not by git: a process on every
    run would cost more than the row's own write.
  - **`help` is a declared command,** so it's kept as any read; a usage error and a word dalbo doesn't know are kept
    with no command's name (chosen 5 and 6).
  - **The scenarios' `it prints:` leaves each `commandRan` out,** its lines and its count in a list, since its id
    comes from its times; and V12's snapshot leaves out the pending file, which isn't the store's (Designs 9, 15).
    For cl-rv1's review (cl-vk7 msg 89).
  - **Not done:** a `.draining-` file left by a run killed mid-drain isn't taken up at the next start (chosen 10);
    its rows stay aside till a later part, and are said here so they're not forgotten.
- **Part 4, the four on every command** (devalbo, 2026-12-14, during it: "read optique docs and leverage good
  branding and zod schemas rather than come up with shitty workarounds"; "no basic strings... use branding!";
  "don't be node specific... want to be able to run in browsers"):
  - **`merge(own, WHY)` where each command is declared,** Optique's own way for options every command shares (its
    cookbook, "Shared options across subcommands"), each absent one `withDefault` to null or false, `Why` the
    parser's inferred type. Not done inside `recorded`: `merge` over a generic command's type stays unresolved in
    TypeScript, so `recorded` takes `<T extends Why>`, and a command declared without the four doesn't compile.
    My first try, a `tuple` and a function mapped over the command's options to dodge the generic, was the
    workaround devalbo named, and is gone.
  - **`--asked-by`,** chosen 18, built here beside `--because`, `--prompted-by` and `--keep-output`; `help`'s usage
    names the four on a line of their own, and the features' `usage.txt` with it.
  - **`--keep-output`'s file is under dalbo's folder, not the store's** (`outputs/<repo id>/<random>.txt`,
    beside `pending/`; under a test, beside its store): chosen 17 keeps the store's folder to its facts, and the
    snapshots and exports compared would differ by it. Its name is random, not the row's id, since the row's id is
    worked out from its fields, the file's place among them. A run keeping its output keeps its row pending, a
    write's too, since its output isn't all printed when its write is made.
  - **Every string in `src/recording/` branded:** `CliWord` and `Usage` moved to `src/cli/words.ts`, so the
    recording reads them without loading the CLI; new, `CommandLine` (`typed.ts`) and `TermWord` (`marks.ts`); the
    digests `Blob`, by one `blobOf` over Web Crypto; `HeldStore` inferred from `heldStoreSchema`. Parts 1 to 3's
    plain strings were mine, and are put right here.
  - **`sharedBaseOf` moved, pure, to `facts/storeWhere.ts`,** so the recording never reaches `node:path` through
    `commands/store/released.ts`. Other `node:*` imports outside the adapters, from before this slice, are listed to
    cl-albo1 (cl-vk7 msg 94).
  - **R3 stays `it.fails` for its test:** its plain `slices` runs before `ranIn`'s write adds a slice, so the two
    print differently. Run after it, R3 passes (cl-vk7 msg 95). R12 and ALL-29 pass unmarked.
- **Part 5, `dalbo usage`,** read first: the getting-started page (cl-albo1 msg 268), Optique's docs as before, zod
  4.6.7's types for `z.iso.date()` and `z.iso.datetime()` (no file for agents in its package):
  - **`--block` comes with `dalbo cmd`,** part 6, since a block's rows are what `cmd` writes; `--repo` and `--by-hand`
    stay item 61's, as the catalog has them.
  - **In `src/recording/usage.ts`, not `src/commands/usage.ts`:** `src/commands/` is at 20 entries, over the twelve;
    the table is a view of the recording's rows. Its declaration is `src/cli/usageCli.ts`, `src/cli/` at twelve.
  - **The median is a time a run took,** the lower of the middle two for an even count, worked out over the runs
    with no index into them; the table's columns each carry their heading, cell and side, so no cell is looked up by
    number. My first draft had a fallback for an empty list no group can be, and a sort by a high code point: both
    gone before the commit.
  - **USAGE-03 tagged `@parity`** on my branch: another author's runs are in their own Evolu, which a store of Evolu
    alone reaches only through the relay no scenario runs (cl-vk7 msg 97). USAGE-01 to 04 pass unmarked.
- **Part 6, `dalbo cmd`** (devalbo, 2026-12-14: "go for dalbo cmd, btw"), read first: Optique 1.4.0's types for `--`
  (no option matched after it, so `multiple(argument(…))` takes the lines) and `valueSet`, `commandLine` in its
  messages; P31 for a block's id:
  - **A block's id is a word and a count** (P31: `checkpoint-13`), branded `BlockName`, not the 22-letter `BlockId`,
    which is a row's. No field held it: it's kept first in its run's `targetsTyped`, before `--` and the lines, and
    `usage --block` finds the block's last run by it.
  - **The run's rows go in one write at the block's end,** through `signAndWriteWith` with `cmd`'s own row and the
    pending ones, the run's id worked out before the first line as a write gives it, so each line's row can name it.
    My first draft wrote them through `withStore` and `writeTo`, which skip the run's rows; the unit test found it.
    So a block whose end write is refused keeps no run (said in the catalog's section).
  - **`Code.head`,** a new port, for `atCommit`; forty zeros under `TEST_DALBO_STORE_DIR`, as dalbo's version is.
    **`Context.inRun`** carries the run's id to a line's recording, `ports.ts` at its 300 lines.
  - **`runCli` moved into `src/cli/commands.ts`,** `main.ts` gone: `cmd`'s dalbo lines run through it, and its
    declaration is made there from `cmdOf(runCli)`, so no module imports in a loop. `usage` and `cmd` are declared in
    `src/cli/runsCli.ts` (was `usageCli.ts`), `src/cli/` at eleven; the block in `src/commands/cmd/`, as chosen.
  - **A git line's row** has `commandTyped` `git …` (`Ran.program`), no command's name, as chosen 9 has it.
  - **`cd` names a folder from the root** (P31); a relative one refuses the block, since dalbo in a browser has no
    path library to resolve it. A file of lines, and `--not-logged`, stay item 71's.
  - **Withheld inside a line:** a word that's a whole line has its withheld values withheld (`withheldIn`), so
    `cmd`'s own row and its run's `targetsTyped` never keep a `--relay` value given in a line.
  - **Two codes:** `CMD_LINE_REFUSED`, and `BLOCK_NOT_FOUND` for `usage --block` of a block that hasn't run.
  - **R3 unmarked,** on cl-rv1's fix (`4f36f97`, merged), passing.
- **Part 7: two docs late.** The package README was to change with each part, and the data pages
  (`commands-run.md`, `runs.md` on `records`) at part 3; I wrote both at part 7, found missing when I read the plan's
  docs table for the closeout. The catalog was kept with each part. The README, AGENTS.md and the dalbo-work skill at
  `de608ad`; the data pages on `records`, uncommitted till devalbo's next checkpoint.
- **Part 7's timings** were over 24's 10 ms on the wall; the part stopped (cl-vk7 msg 100), and Design 24 was amended
  to hold the recording's own cost, the load apart and accepted by devalbo (cl-albo1 msgs 272 and 273, `d221e4e`
  merged at `cd20d6d`). Measured so, each within it: the Timings above.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

**Closed out at the hand-off, 2026-12-14, by cl-albo1, the reconciler** (merging.md 1: Done when ticked here, not after).
Every Done when line ticked against its proof above. Built by cl-vk7 (`slice-013a.implementation`, parts 1 to 7),
verified and signed off by cl-rv1 at `e5730ea`, reconciled here at `a0a148c`, `main` (`be25bc9`) merged in at `0fa3262`;
`pnpm check --force` exit 0 at `5676857`: unit 1001 and 1 expected fail, coverage 100%; integration 77 and 1; scenarios
331, 1 and 151 skipped; property 10. Reviewed into `main` by cl-rp1 and cl-rv1, reconciled by cl-ops1 (12 rows,
`slices/slice-013a/reviews/landing/reconciliation.md` on `records`). **Riding:** a run killed mid-drain strands every
author's pending rows (cl-rv1); `usage` counts a block's git lines under "(not a command)" (cl-rv1); a `cd` to a file
passes `cmd`'s check (cl-rp1's finding 5); what a block may do, Design 12's list, devalbo's (cl-ops1's 9). **`pnpm
outdated -r`,** at `5676857`: `@moonrepo/cli` 2.6.8 to 2.6.9, `@types/node` 26.6.11 to 26.6.12, `oxfmt` 0.81.0 to 0.82.0,
`oxlint` 1.96.0 to 1.97.0, `pnpm` 12.25.1 to 12.29.0, `quickpickle` 1.11.2 to 1.12.0; `drizzle-kit` and `drizzle-orm`
1.0.0-rc.6 shown "latest" as an older `rc.5` build, so not behind. None upgraded here (AGENTS.md: asked first). **What's
left:** the landing; the retro, merging.md 5.

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-13:** Drafted by cl-albo1 from devalbo's interview the same day.
- **2026-12-14:** **Approved** by devalbo; the catalog and docs line added, as every slice now has it.
- **2026-12-14:** **Started** by devalbo onto `main` at `fbee95e` (`--onto main`: slice-013 groups 013a and 013b and has no branch of its own), its plan committed at `3d46679`. `slice-013a.verification` made from it, in cl-rv1's second worktree, `dalbo-mono-repo-rv1-013a`.
- **2026-12-14:** cl-rv1's verification written, at `c0030e9` on `slice-013a.verification` (its msg 63); its three holes and nine questions settled by the slice owner (15 to 25), 16 flagged as devalbo's to overrule.
- **2026-12-14:** 16 changed by devalbo: a `commandRan` kept in both stores, the other through the pending file.
- **2026-12-14:** cl-rv1's checks hold 15 to 25, 16 as devalbo settled it: `slice-013a.verification` at `9601637`, `8060c08` merged in, the head to reconcile from (its msg 64).
- **2026-12-14:** **Built by cl-vk7, after slice-003a2a,** not by a second builder doing steps 1 and 2 now: step 1 changes how every command is declared, as slice-003a2a's slice commands are changing (devalbo, asked after cl-rv1's msg 65 found no owner recorded: "keep it with vk7, we'll wait"). Its `slice assign` given to devalbo, signed cl-albo1 (msg 213).
- **2026-12-14:** cl-vk7's implementation written, at `9ac37e2` on `slice-013a.implementation` (its msg 66). Its three asked, settled by the slice owner (msg 219): Design 24 measured in step 3, and the numbers brought back before anything is chosen if it's over 10 ms; `machineName` from `DALBO_MACHINE`, else `unnamed`, no start command changed; `--keep-output` built in step 4. Each plan sent to the other's author to approve (msgs 219, 220).
- **2026-12-14:** Plans reconciled and merged at `c426a6b`.
- **2026-12-14:** **Amended, onto the release branch** (devalbo, asked after cl-vk7's msg 78, the build blocked on slice-003a2a's `commandRan` not being on `main`: "Onto the release branch (Recommended)", over waiting for the release or releasing first): built onto `slice-003a2-format-release`, its merge `0c28396` brought in, and landed there, so slice-003a2's release to `main` carries it. It adds no kind and no migration. Recorded at the start as `--onto main`; dalbo has no command to change it, so it's said here.
- **2026-12-14:** **The amendment above undone** (devalbo, after cl-ops1's msg 61: slice-003a2 released to `main` now, without slice-003a2b, "ok, let ops1 know about releasing"): slice-013a is onto `main` again, as started. `0c28396`, merged in at `8b84aec`, holds only what the release brings to `main`.
- **2026-12-14:** Building, by cl-vk7: parts 1 and 2 at `8991ba1` on `slice-013a.implementation`, `pnpm check --force` passing. Part 3 measured over 10 ms for a read's row wherever Evolu is, and stopped (its msg 85).
- **2026-12-14:** **Design 24 amended by the slice owner** (cl-albo1 msg 253, cl-vk7's recommendation taken over raising 10 ms to 30): a read's row through the pending file, a write's in its own write. devalbo's to overrule.
- **2026-12-14:** Design 24 amended twice more by the slice owner, then overruled in part by devalbo: the load accepted, a conservative baseline set (`9452236`): the load 150 ms, the recording's own cost 10 ms.
- **2026-12-14:** Built by cl-vk7, parts 1 to 7, handed off at `e5730ea` (its msgs 101 and 102); row 7 against the baseline at `761e06e`: the load 140.8 ms, the recording 0.5 to 8.9 ms each store.
- **2026-12-14:** Verified and signed off by cl-rv1 at `e5730ea`, nothing holding the landing (its msg 101, `slices/slice-013a/reviews/sign-off/by-cl-rv1.md` on `records`); its branch at `4f36f97` already merged into the implementation by cl-vk7, so the reconciliation brought in one branch holding both. What's past the sign-off, to `761e06e`, is this plan alone. **Riding,** cl-rv1's: a run killed mid-drain strands every author's pending rows in `.draining-`, not its own alone (item or slice-013b); `usage` counts a block's git lines under "(not a command)" with the usage errors.
- **2026-12-14:** Reconciled by cl-albo1: `slice-013a.reconciliation` (a fast-forward to `761e06e`) merged here at `a0a148c`, with `main` (`be25bc9`) merged in before it; `pnpm check --force` exit 0 there: unit 1001 passed and 1 expected fail, coverage 100%; integration 77 and 1; scenarios 331, 1 and 151 skipped; property 10.
- **Next:** handed off to cl-ops1 for the reviews into `main` (cl-rp1 and cl-rv1, merging.md 2), the candidate, and the landing; then the retro, the first under merging.md 5.
