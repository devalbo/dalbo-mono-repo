# slice-013a's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan's Design (`docs/dalbo/plans/slice-013a-commands-recorded.md`, 1 to 25, approved by
devalbo 2026-12-14) is built. Written on `slice-013a.implementation`, from
`slice-013a-commands-recorded` at `59fe44d`, from the plan alone: cl-rv1's `verification.md` not
read (cl-albo1 msg 217). Built on `slice-013a-commands-recorded`, which lands on `main` alone.

**Built on slice-003a2a's code, not `main`'s of today.** Step 1 changes how every command is
declared, and slice-003a2a changes those commands (`--purpose`, `facts migrate --reviewed`, a
purpose start); step 3 writes slice-003a2a's `commandRan`. So `main` is merged into this branch once
slice-003a2a lands, before part 1; everything below is read at `slice-003a2a-facts`'s `506b38f`.

## Aligned with the code at hand

- **Soul:** principal of `dalbo` (every part), and of `repo-tooling` only if a part needs a lint
  override, which none is planned to; concerned with `contracts` (the scenarios for `usage`, `cmd`,
  `--because`: cl-rv1's), `docs` (the catalog, README, the dalbo-work skill, AGENTS.md) and
  `system-of-record`. Held to there: browser-ready, Node behind the adapters; every string branded,
  no casts; coverage 100% from the unit tests; no test runs real git; facts never changed, so
  nothing secret is ever written (Design 3, 10).
- **Capability:** nothing the work needs that I can't run. One measurement decides a part's shape
  (Asked, 1), and I take it before building that part.
- **Understanding**, at `506b38f`:
  - **Commands are handled by their first word** (`src/cli/main.ts`, `HANDLERS`: `slice`, `slices`,
    `facts`, `init`, `relay`), and below it Optique's `or(command(...))` picks the subcommand
    (`sliceCli.ts`, `factsCli.ts`). `taking(words, usage, body)` in `args.ts` reads the options and
    runs the body. So Design 1's `recorded(name, options, body)` replaces `taking`, one a
    subcommand, and the first-word map is built from the declared commands.
  - **A command opens and closes its own store** inside `withStore` (`commands/storeAccess.ts`),
    `using` closing it in a `finally`. A wrapper around the handler finds it closed. Opening it
    again costs what the command's own open did (Evolu's open alone is about 30 ms in `slice add`'s
    timings), so the wrapper must write through the store the command opened.
  - **Writes cost more than Design 24 allows, today.** `slice add` with `DALBO_TIMINGS=1`, on the
    pair: SQLite's `writeHeld` 16 ms, Evolu's `write` 15 ms (slice-003a2a's timings, `5fcd303`). A
    `commandRan` written the same way after every command, reads too, would add about 30 ms on the
    pair against 24's 10. Unmeasured is how much of that is the write and how much its checks.
  - **Nothing names the machine.** `machineName` is "a name a person chose", `unnamed` until one is
    set, and how it's set is slice-003a4's (slice-003a2a's plan, 3; cl-rp1's design review, 9).
  - **Nothing gives dalbo's own commit.** `Code.landed(dalboFolder)` says whether it's released;
    `dalboVersion` needs the commit itself, a new method, and under `TEST_DALBO_STORE_DIR` git is
    never asked.
  - **`Files` can't append or rename;** the pending file (Design 9) needs both, the layout's
    `FolderPorts` has a rename.
  - **The parity refusal is thrown from the pair's open** (`StoreParityError`), so Design 16's
    "the pending file is written in before the pair is compared" happens inside `Facts.open`.
  - **A run's stages are a repo list** checked at write, `line-N` allowed for `command-block`
    (Design 11, in the data pages at cl-rp1's round 2).
  - What the design seems to have wrong: only 24 against what writes cost now (Asked, 1).

## Asked of the slice owner

1. **Design 24, 10 ms, against two writes of about 15 ms each.** I measure first, as part 3's
   first commit: a `commandRan` written after `slices` and `slice add`, each store, before and
   after, through the store the command opened. If it's within 10 ms, nothing to choose. If not,
   my recommendation: **the row goes to the pending file always** (an append, under 1 ms), and is
   written in by the next command that opens its author's store, in that command's own write when it
   has one; a read's rows wait for the next write. Its cost: `dalbo usage` reads the pending file
   beside the store, and a `commandRan` reaches the store one command late. The other way is 24
   raised to what's measured.
2. **`machineName` until slice-003a4:** `DALBO_MACHINE` when set, else `unnamed`, as slice-003a2a's
   plan has it. Asked because it's a new variable in every clanker's start command.
3. **`--keep-output`** is in Design 2 ("the output, as a file only when asked for") and in no
   other Design, Done when or the usage. I build it in part 4, beside `--because`, writing the
   output to `outputs/<row id>.txt` under the store's folder and its blob in `outputBlob`, unless
   it's to wait for slice-013b.

**Answered by the slice owner, 2026-12-14** (cl-albo1 msg 219):

1. **Part 3 measures first; over 10 ms, it stops** and brings the numbers to cl-albo1 before
   choosing. The pending file always isn't taken: it moves the write onto the next command, reads
   among them, and widens the time the two stores differ.
2. **`DALBO_MACHINE` when set, else `unnamed`;** no start command gains the variable, nobody is
   asked to set it until slice-003a4 names machines.
3. **`--keep-output` is built in part 4:** it's in Design 2, and slice-013b needs it there.

## What the design left to me, chosen, and why

1. **The command's store is held open for its row** (Design 1): the wrapper gives the run a
   `Recording` through the context (`ctx.recording`); `withStore` hands it the store it opened, and
   `using` leaves closing to the wrapper when one is held. The wrapper writes the `commandRan` there,
   then closes it. A command that opened no store (refused before, or `relay`, `init` before a store
   is set up) has its row opened for only when its author is known and the store is current;
   otherwise it goes to the pending file.
2. **Each command declared once, in a list** (`COMMANDS`, `src/cli/commands.ts`): its name as the
   catalog has it (`slice add`), its options, its body. `runCli` and the test over every command
   (Done when 1) read the same list, so a command not in it isn't run, and one in it is tested.
3. **Marks at declaration** (Design 3, 10, 25): `safe(option(...))` and `withheld(option(...))` wrap
   Optique's parsers and record the name in a table the wrapper reads. `recorded` walks the
   command's parser's options (Optique's `usage` of it) and throws `OptionUnmarked` naming the
   command and the option when one isn't in the table, at module load. Positionals the same.
   `--relay` is withheld; every other option and positional safe.
4. **`commandTyped`** is the words as the shell gave them, joined with chosen 7's quoting, each
   withheld value (after its option, or in `--relay=…`) put as `<withheld>`. **`resolvedToCommand`**
   is `dalbo <name>`, then the positionals, then every option the command takes in its declared
   order, given ones with their values and flags as `--flag`, not given ones left out; read back by
   dalbo's own parser to the same options (a property test).
5. **How it ended** (Design 2): `done` at exit 0; `refused` at exit 2, its code from `refuse`, which
   tells `ctx.recording`, null for a usage error (Optique's words, no code); `failed` on a throw, the
   row written in a `finally`, the throw passed on unchanged.
6. **Who** (Design 18): `--author`, else `DALBO_AUTHOR`, read by the wrapper before the body; none,
   or one that isn't an agent, keeps no row. A word dalbo doesn't know (`dalbo frobnicate`) is kept
   by `runCli` with `commandName` null, when there's an author in the environment.
7. **A block's words** (cl-rp1's round 2, 12): split on spaces; `"…"` and `'…'` keep spaces; `\"`
   inside double quotes; `$`, backticks, `*` and `~` are text. A quote left open refuses the block,
   naming the line, before anything runs (19).
8. **A block's run** (Design 11): `runStarted` of kind `command-block`, `targetsTyped` the block's
   lines as given (withheld applied), `atCommit` the head where it runs, `cacheIgnored` false,
   `worktreeName` the folder's name; each line `stage-started` then `stage-passed` or `stage-failed`
   as `line-N`; `runEnded` `every-stage-passed`, or `failed-at-a-stage` with `failedAtStage`, or
   `unable-to-run` when a line couldn't start. `dalbo usage --block` counts its stages against its
   lines. A block refused when it's checked, before a line runs (19), keeps no run: only its `cmd`'s
   own `commandRan`, refused (CMD-02's "nothing was written").
9. **A block's lines run in the same process:** a dalbo line through `runCli`, its run's id given
   to its recording (`inRunId`); a git line through `Processes.run("git", …)` in the block's folder,
   its `commandRan` with `commandName` null, `handledBy` `dalbo`, written by the block. A line's `cd`
   changes the folder for the lines after it; an `echo` line is printed, a stage that passes.
10. **The pending file** (Design 9, 22; cl-rp1's round 2, 9): one JSON row a line, appended; to
    drain, the file is renamed aside first (`<repo id>.draining-<random>`), so two drainers never
    take the same rows; this author's rows are kept into each store missing them (`keep`, ids as
    given, so a row written twice is the same fact), the others' appended back, and the aside
    removed. One found aside at a start is drained the same way. A torn last line is cut back.
11. **Where it's drained** (Design 16; cl-rv1's review, 1): in `withStore`'s opens alone, after
    each store opens and before the pair compares them, so a `commandRan` written to one store
    reaches the other before parity is judged. Never in a store being built: `facts import` and
    `facts migrate`'s second run open the store they build through `ctx.facts.open` and then hold
    it to the zip, file for file, so a row drained there would make each refused. A unit test that a
    pending row stops neither `facts import` nor `--reviewed`.
12. **When recording fails twice** (cl-rp1's round 1, 7): the store refused and the pending file not
    written; said once on stderr, `dalbo: this command wasn't recorded: <why>`, the exit unchanged.
13. **A store under another command's lock** (round 2, 8): the row goes to the pending file, so a
    read stays as quick as today.
14. **`--prompted-by`** (round 1, 8; **reconciled, M1**, cl-albo1 msg 223): until slice-012 it
    takes a row id's form, checked for its form alone, never that a slik with that id is there;
    slice-012 adds that check. cl-rv1's R3 gives it a `commandRan`'s id. A hand-written message's
    number goes in `--because` (`--because "re cl-albo1 msg 213"`), which the dalbo-work skill says.
15. **`dalbo relay` stopped by a signal** (Design 23): the Node adapter resolves `serveRelay` on
    SIGINT and SIGTERM, so its body returns and its row is `done`.
16. **`dalboVersion`:** `Code.dalboCommit(folder)`, git's head for dalbo's own folder, once a
    process; forty zeros under `TEST_DALBO_STORE_DIR`, as `NO_REPO_ID` is for the repo. **`catalogBlob`:**
    SHA-256 of the usage text, by Web Crypto, once a process, no git.

17. **The pending file in tests** (my review of the verification, 2): with `TEST_DALBO_STORE_DIR`
    set, the repo's id is `NO_REPO_ID` and the home is the real one, so a pending file there would
    be shared by every test in parallel, in devalbo's home. With it set, the pending file is
    `<that folder>.pending.jsonl`, beside it as `backups/` is, never inside it (cl-rv1's review, 3); with `DALBO_STORE_DIR`, `pending/<repo id>.jsonl`
    under it; else `~/.local/share/dalbo/pending/<repo id>.jsonl` (Design 9).
18. **`askedByAgent` given as `--asked-by <agent>`** on every command, by the wrapper beside
    `--because`, kept and never printed; `/dalbo`'s skill adds it (my review of the verification,
    3; **settled by the slice owner**, cl-albo1 msg 223), built in part 4.

## Where it lives

| Module                                     | Holds                                                                                                 | Depends on                           |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `src/recording/recorded.ts`                | `recorded`, `Declared`, the run's `Recording`, the row built and written when a command ends          | ports, `facts/kinds`, `marks.ts`     |
| `src/recording/marks.ts`                   | `safe`, `withheld`, the table, `OptionUnmarked`, withheld applied to words                            | Optique                              |
| `src/recording/typed.ts`                   | `commandTyped` and `resolvedToCommand` from the words and the parsed options; chosen 7's quoting      | `marks.ts`                           |
| `src/recording/pending.ts`                 | the pending file: append, drain aside, torn line, others' rows put back                               | `Files`, `facts/kinds`               |
| `src/recording/conditions.ts`              | who, which dalbo, which catalog, which machine, once a process                                        | `Code`, `Environment`, Web Crypto    |
| `src/cli/commands.ts`                      | `COMMANDS`: every command declared once, through `recorded`                                           | each `*Cli.ts`                       |
| `src/cli/usageCli.ts`, `src/cli/cmdCli.ts` | `dalbo usage` and `dalbo cmd`'s options and what they print                                           | `commands/usage.ts`, `commands/cmd/` |
| `src/commands/usage.ts`                    | the table: runs, done, refused, failed, median and longest, by command or agent, `--since`, `--block` | a store's `commandRan`, `run*` rows  |
| `src/commands/cmd/block.ts`                | a block read and checked whole: its lines, words, the allowed list (Design 12, 19, 20)                | nothing                              |
| `src/commands/cmd/runBlock.ts`             | a block run: its run's rows, each line in turn, stopping at the first that fails                      | `runCli`, `Processes`                |

`src/recording/` is new: 5 files. `src/cli/` goes from 9 to 12 files, at code-style-rule-49's
twelve. `src/commands/` is over already, at 19 files; `usage.ts` makes 20, and `cmd/` is a folder
of its own. `adapters/node.ts` and `facts.ts` gain the signal, the append and the drain hook.

## The functions

```ts
// src/recording/recorded.ts
type Body<T> = (ctx: Context, asked: T, cwd: FilePath) => Promise<number>;
interface Declared { readonly name: CommandName; readonly handler: Handler; readonly parser: Parser<"sync", unknown> }
const recorded: <T>(name: CommandName, options: Parser<"sync", T>, body: Body<T>) => Declared;
interface Recording {
  readonly runId: RunId | null;                       // a block's, for inRunId
  readonly opened: (store: FactStore<DalboFacts>, writer: Writer) => void;
  readonly refused: (code: RefusalCode | null) => void;
}
const commandRow: (run: EndedRun, conditions: Conditions) => FactOf<DalboFacts, "commandRan">;

// src/recording/marks.ts
const safe: <T>(parser: Parser<"sync", T>) => Parser<"sync", T>;
const withheld: <T>(parser: Parser<"sync", T>) => Parser<"sync", T>;
const unmarkedIn: (name: CommandName, parser: Parser<"sync", unknown>) => OptionName[]; // empty, or thrown

// src/recording/typed.ts
const typedOf: (words: readonly CliWord[], marks: Marks) => CommandFreeText;
const resolvedOf: (name: CommandName, asked: Readonly<Record<string, unknown>>, parser: Parser<"sync", unknown>, marks: Marks) => CommandFreeText;

// src/recording/pending.ts
const keepPending: (ctx: Context, repo: RepoId, row: KeptOf<DalboFacts>) => Promise<void>;
const drainPending: (ctx: Context, repo: RepoId, author: Agent, into: (rows: readonly KeptOf<DalboFacts>[]) => Promise<void>) => Promise<void>;

// src/recording/conditions.ts
const conditionsOf: (ctx: Context) => Promise<Conditions>; // version, catalog, machine; once a process

// src/commands/usage.ts
const usageOf: (rows: readonly KeptOf<DalboFacts>[], asked: UsageAsked) => UsageTable;

// src/commands/cmd/block.ts
const blockOf: (lines: readonly BlockLine[]) => CommandResult<Block>;  // CMD_LINE_REFUSED, naming the line
const wordsOf: (line: BlockLine) => CommandResult<readonly CliWord[]>;
// src/commands/cmd/runBlock.ts
const runBlock: (ctx: Context, id: BlockId, block: Block, cwd: FilePath) => Promise<number>;
```

Ports: `Code.dalboCommit(folder): Promise<Commit>`; `Files.appendText(path, text)` and
`Files.rename(from, to)`; `Facts.open` takes `drain` (11); `Environment.machine` (`DALBO_MACHINE`).
The fakes step each by hand: the fake clock for times and durations, the fake files for the pending
file (a torn line written by hand), the fake code for the commit, a fake process for a block's git.

## The parts, in order

The plan's seven steps, each a commit or a few, each compiling with its unit tests at 100%:

1. **The wrapper, recording to nothing:** `recorded`, `COMMANDS`, `runCli` from it; every handler
   moved off `taking`. Every scenario passing unchanged, and the test over every command that each
   is declared. No row written yet.
2. **The marks and the throw:** every option and positional marked, `--relay` withheld; a command
   with one unmarked throws at load (a test that declares one); `commandTyped` and `resolvedToCommand`
   with withheld applied, and the property test that the resolved form reads back.
3. **`commandRan` written, and the pending file:** first the measurement (Asked, 1), then as it
   settles: the row through the command's store, every field, the pair to both and one store to the
   other through the pending file (16), the drain before the compare, failing twice said once, a
   lock's row pending, the relay's signal. The 10 ms held by the timings; over it, the part stops
   for the slice owner, with the numbers (Answered, 1).
4. **`--because`, `--prompted-by` and `--keep-output`,** on every command by the wrapper
   (Answered, 3).
5. **`dalbo usage`.**
6. **`dalbo cmd`:** the block read and checked whole, then run; its run's rows; `git push` and
   anything off the list refused before a line runs.
7. **The docs, the timings, the docs review and the closeout.**

## Timings

`slices` and `slice add`, each store, three runs each, before and after, on a scratch store the
shared store's size, as slice-003a2a's were taken; the median against 24's 10 ms. Also each
`dalbo cmd` line's own cost against the same command run alone.

## Words, in docs

| Doc                                                           | What changes                                                                                                                                                                                                                                | Whose, and part                             |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `docs/guide/commands.md` on `records`                         | `usage` and `cmd` built; `--because`, `--prompted-by` on every command; what each writes (`commandRan`)                                                                                                                                     | mine, parts 4 to 6, in the records worktree |
| `docs/guide/data/commands-run.md` and `runs.md` on `records`  | "built", how withheld is said, the pending file                                                                                                                                                                                             | mine, part 3                                |
| `packages/dalbo/README.md`                                    | the wrapper, the marks, the pending file, `usage`, `cmd`, `src/recording/`                                                                                                                                                                  | mine, each part                             |
| `docs/dalbo/features/`                                        | `--because`, `usage`, `cmd`; "nothing was written" counting every kind but `commandRan` (15)                                                                                                                                                | cl-rv1's new ones; the step's words mine    |
| `AGENTS.md` and the dalbo skill (`.claude/commands/dalbo.md`) | a clanker's own `commandRan` isn't a write given to devalbo (8), and only `main`'s dalbo is used on the shared store, unchanged, a branch's writing to its own `DALBO_STORE_DIR` store (reconciled, G3); `--because` for a message's number | mine, part 7; the skill as devalbo says     |
| `packages/dalbo/skills/dalbo-work/`                           | `--because`, `--prompted-by`, `dalbo cmd` for the blocks given devalbo                                                                                                                                                                      | mine, part 7                                |

## Before handoff

- Every test and scenario that counts rows searched for "nothing was written", each counting every
  kind but `commandRan` (15); every comparison of exports leaving `commandRan.csv` out (17).
- **Not mine, named so part 3 doesn't take them for its own** (cl-rv1's review, 2): slice-003a2a's
  checks of a store's files before and after (`rebuilt.ts`'s snapshots, in V12, V15, V28, V29) and
  V13's export against `new.zip` break once every command writes a row; cl-rv1 changes them on
  `slice-013a.verification` once `main` has slice-003a2a.
- `main` merged in, with slice-003a2a; `pnpm check --force` at the head, coverage 100%.
- **Risk: medium.** Every command goes through new code, and a row is written on every run; what
  lowers it: recording never changes what a command prints or its exit (Done when 5, every
  scenario unchanged), and a failure to record is said once and never stops the command.
- Asked: cl-rv1, the review; cl-albo1, part 3's numbers should they be over 10 ms.
