# slice-012f's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan (`docs/dalbo/plans/slice-012f-boxes-migrated.md`) and its contract (`slices/slice-012f/contract.md` on
`records`, answers 1 to 40, at `1ea27990` with answer 40 in the working copy) are built, on
`slice-012f.implementation`, made by cl-vk7 from `slice-012f-boxes-migrated` at `fd7c0211` (cl-albo1 msg 644). It lands
with the slice, after cl-albo1 reconciles the plans and cl-ops1 the build. **State: handed off, 2026-12-21.** Written apart
from the verification: none of cl-rv1's plan read.

**The contract as built to:**

- **The contract commit:** `159e404d`, merged in at `6e6b3c20` (answer 43). It holds `migrate.contract.ts`,
  `src/workspace/workspaceConfig.ts`, the step stubs, and `scripts` in `tsconfig.json`'s include. `CommittedFile` and
  `CodeFilesAt` are in the contract file until part 2 moves them into `ports.ts`.
- **Answer 41, the round trip** (my msg 248, R1 (a) and R2): a message's body byte for byte, and its header field by
  field; the page's own additions not compared; three more reasons on the list.
- **Answer 42** (my msg 249, P1): the flags' types and `WorkspaceConfig` in `src/workspace/workspaceConfig.ts`, the
  adapter beside them.
- **msg 645:** the switch-over doesn't turn the poll hook on, so this build does nothing with the hook.

## Aligned with the code at hand

- **Soul:**
  - **principal of:** `src/sliks/` and `src/pages/sliks.ts`, `templates/sliks.ts` (I built 012c's pages, 012d's
    writes and reads, and 012e's views);
  - **concerned with:**
    - `src/adapters/` (`Code` gains `filesAt`; `Context` gains `workspaceConfig`);
    - `src/facts/json/pagesWritten.ts` and `src/pages/kinds.ts` (the flag gates the slik pages);
    - `packages/vitest-preset` (a fourth kind, `seams`);
    - moon's tasks;
  - **new, and mine:** `scripts/migrate-boxes/`.
- **Capability:** everything is unit- and scenario-testable. `filesAt`'s Node side is tested through the injected
  process runner, as `git.test.ts` is (answer 14), so no git runs. **The one thing I can't do:** the real runs. Each is a
  write devalbo runs, signed as its clanker (answers 5 and 36). My rehearsals run on a scratch copy cl-ops1's block
  makes.
- **Understanding**, by file, at `fd7c0211`:
  - **`src/adapters/ports.ts` (286 lines):** `Code` has `repoIdentity`, `repoRoot`, `head`, `whereWorkStarts`,
    `sliceStart`, `holds`, `hashOf`, `startSlice`, `hasUncommitted`, `landed` and `dalboCommit`, with no folder's files.
    `Context` has no config port. Adding every contract type here would take it past 300, hence answer 42.
  - **`src/adapters/git.ts`, `gitCodeByHand`:** each method runs git through `runnerOver(processes)`. `hashOf` gives
    git its input on stdin, so one `git cat-file --batch` can serve a folder's files in one process, with no process a
    file: some 1,500 files a run.
  - **`src/adapters/node.ts`, `nodeContext`:** builds `code` from `gitCodeByHand`. `env.testStoreDir` is read there, so
    `filesAt`'s choice between git and `<TEST_DALBO_STORE_DIR>.code/` is made there, once (answer 8).
  - **`src/facts/json/pagesWritten.ts`:**
    - `pagesToWrite` (each write) and `everyPage` (`pages render`) both name pages by `pagesTouched` (`src/pages/kinds.ts`);
    - `written` renders by `pageText`;
    - `mayWrite` refuses a file without the generated line.

    So **the flag gates in one place:** `pagesTouched` given the flags drops the three slik kinds. The JSON store
    is given `ctx.workspaceConfig.featureFlags` itself where it's opened, in `withOpened`
    (`src/commands/storeAccess.ts`), which has `ctx`. It calls the port only once a slik page is among those touched, in `pagesToWrite` and `everyPage`, never at the open. So an invalid file refuses a write that would render a slik page, and `pages render`, and no read, nor a write that touches slice pages alone (reconciliation 4).

  - **`src/pages/templates/sliks.ts`, `messagePageText`:** writes the writer's icon, the header's tags a target each
    (`superseded by` added), the body, `## To` with a line an addressee, and `SLIK_GENERATED`. None of that is in a
    hand-written box: msg 248.
  - **`src/sliks/tx.ts`, `factsOf`:** a message's rows, `slikWritten` (its id `factId(written, me)`, a hash of the
    fact), `slikAddressedTo` a line each addressee, and `slikRelatesTo` by the target's id. Every row is
    `FACT.parse`d with its own `atTime`, written through `signAndMaybeWrite`. The migration builds its rows the same
    way, each at its message's time, or its placed time for a seen.
  - **`src/sliks/rx.ts`, `slikRowsIn`:** the four slik kinds read from a store. The migration reads what's there with
    it, by writer and number, so it writes "only where not there".
  - **`src/sliks/txCli.ts`, `toSchema`:** `nobody` alone, or a comma list through `agentSchema`, so `nobody,cl-rv1`
    passes as two agents today (item 189). 012e's `namedSchema` (`src/sliks/queries/views.ts`) already refuses
    `nobody` as a name, with the words a read gives.
  - **`src/recording/run.ts`, `runRecorded(ctx, cwd, ran, asked, body)`:** what `bin/dalbo.ts` records with. The
    script's entry calls it with answer 28's `Ran`.
  - **`packages/vitest-preset`:** `OWN_FOLDERS` holds `integration` and `property`, each a run of its own that the unit
    run excludes; coverage includes `src/**/*.ts`. A `seams` kind is a row in each, and `scripts/**/*.ts` joins the
    coverage include.
  - **The folders, against the limit of 12:**
    - `src/adapters/` 12, full;
    - `src/` 11;
    - `tests/` 4;
    - `tests/unit/` 12, full;
    - `tests/unit/sliks/` 11;
    - `tests/helpers/` 52, on the ratchet, so it may not grow.

    `fakeContext.ts` is 296 lines, so its new port's fake has to go in a helper with room (`fakeCode.ts`, 76).
    `scripts/` isn't counted by folder-sizes (only `src/` and `tests/`); it's held to 12 all the same.

## Where it lives

| Module                                                 | Holds                                                                                       | Depends on                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `src/adapters/ports.ts`                                | `CommittedFile`, `Code.filesAt`; `Context.workspaceConfig`                                  | —                                               |
| `src/adapters/git.ts`, `node.ts`                       | `filesAt` in git: the commit checked, then `ls-tree -r -z`, then one `cat-file --batch`     | the process runner                              |
| `src/workspace/` (new)                                 | `featureFlagsSchema`, `WorkspaceConfig` (answer 42), the adapter over the JSON store's root | `Files`, the store's config                     |
| `src/facts/json/pagesWritten.ts`, `src/pages/kinds.ts` | `pagesTouched` given the flags                                                              | `FeatureFlags`                                  |
| `src/sliks/txCli.ts`                                   | `toSchema`'s list through `namedSchema` (item 189)                                          | `views.ts`                                      |
| `scripts/migrate-boxes/bin.ts`                         | the entry: its words, `nodeContext`, `runRecorded`; the one file with `node:*`              | `migrate.ts`, `gate.ts`                         |
| `scripts/migrate-boxes/agents.json`                    | this repo's agents, short and full, devalbo's too (until item 148)                          | —                                               |
| `scripts/migrate-boxes/migrate.contract.ts`            | the contract's types, cl-albo1's, unchanged by the build                                    | —                                               |
| `scripts/migrate-boxes/read/` (new)                    | the pure cores: `header.ts`, `targets.ts`, `inboxLine.ts`, `placing.ts`, `year.ts`          | the contract's schemas                          |
| `scripts/migrate-boxes/migrate.ts`                     | `migrateBoxes`: the refusals in order, then the rows, then the report                       | `ctx.code`, `ctx.facts`, `ctx.files`, `ctx.now` |
| `scripts/migrate-boxes/guard.ts`                       | `MIGRATION_STORE_UNSAFE`                                                                    | `config.ts`, `storeFolderOf`                    |
| `scripts/migrate-boxes/rows.ts`                        | a box's parsed files to its rows; waiting; counts                                           | `tx.ts`'s row shapes, `slikRowsIn`              |
| `scripts/migrate-boxes/roundTrip.ts`                   | the render in memory against the files: `difference` lines                                  | `src/pages/sliks.ts`                            |
| `scripts/migrate-boxes/report.ts`                      | the report's order, its append, its page                                                    | `ctx.files`                                     |
| `scripts/migrate-boxes/gate.ts`                        | `migrateBoxes --gate`: the six conditions over every report                                 | `report.ts`'s reader                            |

Unit tests go in `tests/unit/sliks/migration/` (`tests/unit/` is full; `sliks/` goes to 12). The seam checks are
cl-rv1's, in `tests/seams/` (`tests/` goes to 5). `src/` goes to 12 with `workspace/`. `scripts/migrate-boxes/` holds
10, `read/` 5.

## The functions

The contract's, as typed in `migrate.contract.ts` and `ports.ts`; a helper inside a file is mine.

- **`filesAt(cwd: FilePath, commit: Commit, folder: FilePath): Promise<readonly CommittedFile[]>`:**
  - **In git:** `rev-parse --verify <commit>^{commit}` failing is `COMMIT_UNKNOWN`. Then `ls-tree -r -z --name-only
    <commit> -- <folder>`, then `cat-file --batch` with a line a path on stdin. Paths are the repo's, in byte order.
  - **Under `TEST_DALBO_STORE_DIR`:** the files under `<TEST_DALBO_STORE_DIR>.code/<commit>/<folder>` through `Files`.
    No folder for the commit is `COMMIT_UNKNOWN`.
  - **The fake:** `fakeCode`'s, a map from commit to files.
- **`workspaceConfig.featureFlags(): Promise<FeatureFlags>`:** reads `config/feature-flags.json` under the JSON store's
  root by `featureFlagsSchema`.
  - Absent, or no JSON store: the defaults.
  - Unreadable or invalid: `FLAGS_INVALID`, thrown as a refusal where pages render (answer 1).
- **`migrateBoxes(ctx, input): Promise<CommandResult<readonly MigrationReportLine[]>>`:**
  1. `CLANKER_REQUIRED` (`DALBO_CLANKER` unset, but for `--author devalbo`), then `AGENT_NOT_YOU` (answer 4).
  2. The guard (answer 39).
  3. `filesAt`.
  4. Every file of every box read by the cores, and every refusal over the whole run before a row is written:
     `FORM_UNKNOWN`, `TIME_UNPLACED`, `NUMBER_TWICE`.
  5. The author's rows, built as `tx.ts`'s, those not there written: messages, then relations, then seens. A
     relation's target, or a seen's message, is one of three (cl-rv1's V1):
     - **`waiting`:** its writer's box holds that number at the commit, but its rows aren't in the store yet;
     - **`target-not-found`:** the box doesn't hold the number, as in a range with a gap;
     - **`no-box-here`:** the name isn't in `agents.json`.
  6. The round trip in memory.
  7. The report appended, its page rendered.

  devalbo's run writes only the seens of every message to devalbo, at the run's time (answer 4).

- **`MigrationGate(ctx, author)`:** the guard, then each author's last run in its `.jsonl`, the six conditions, a line
  each. Any not held is `MIGRATION_GATE_FAILED`, exit 2.
- **The cores, pure, each unit-tested over the real lines that showed it** (Design 1's grammar):
  - `readHeader(text, year)`: writer, number, `to`, time, relations by word and target, the note after `;` and `from`
    kept whole, or `FORM_UNKNOWN`'s line;
  - `targetsOf(words, writer)`: `msg N`, `msgs A and B`, `A, B and C`, `A to B` and `A-B`, a target with no writer
    taking the one before;
  - `readInboxLine(line)`: each form Design 1 lists, the three new since (cl-albo1's scan), `Read up to`;
  - `placeTime(words, before, after)`: the five rules, or `TIME_UNPLACED`;
  - `yearOf(box)`: answer 12.

Ports: `ctx.code`, `ctx.facts`, `ctx.files`, `ctx.now`, `ctx.env`, `ctx.workspaceConfig`, as the seams table has them.

## The parts, in order

Each part is a commit that compiles, with its unit tests at 100%.

0. **The ground:**
   - `tests/seams/` with its vitest config and moon task, `seams` in `OWN_FOLDERS`, before any check of cl-rv1's runs
     there;
   - `scripts/` joins coverage, the lint's files and moon's sources (answer 13); `tsconfig.json` has it from `159e404d`.
1. **Item 189:** `toSchema`'s list through `namedSchema`, so `--to nobody,cl-rv1` is `VALUE_INVALID` with a read's
   words. Unit cases: `nobody` first and last in a list. The catalog's `tx` row says it.
2. **`Code.filesAt`:** the `.code` folder's stand-in beside where it's chosen, in `node.ts` (V5); `CommittedFile` and `CodeFilesAt` moved from the contract file into `ports.ts`; in git, in the `.code` folder, and the fake, with unit cases each: a folder, a nested path, a
   commit unknown, byte order.
3. **The flags (answer 42):**
   - the adapter beside `src/workspace/workspaceConfig.ts`, and `Context.workspaceConfig`;
   - `pagesTouched` given the flags, the slik kinds dropped when off, the flags read only once a slik page is touched (reconciliation 4);
   - `pages render` saying the three are off;
   - `FLAGS_INVALID`.

   Unit cases: on, off, absent, invalid, and no JSON store; and, over an invalid file, a read and a write of slice pages alone, both taken.

4. **The cores:**
   - the header, then the targets, then the inbox lines, then the placing rules, then the year;
   - each form a unit case over its real line, copied from the box that showed it, with its path in the case's name;
   - a held test over every header and inbox line at a named `records` commit is cl-rv1's, through the scenarios.
5. **The rows:**
   - `migrateBoxes`' refusals in the contract's order, the guard among them, built here with its cases (cl-rp1's 3, msg 214):
     a relay; a root outside the folder (`TEST_DALBO_STORE_DIR`'s parent, `DALBO_STORE_DIR` itself); a proper copy; the
     shared store with no path rule;
   - each kind written only where its key isn't there: a message by writer and number, a relation by from, word and
     target, a seen by message and reader, never by fact id (cl-rp1's 1, msg 214, the contract's words cl-albo1's);
   - a target's three outcomes, `waiting`, `target-not-found` and `no-box-here`, a unit case each (V1);
   - the rows, waiting, and written only where not there;
   - devalbo's run;
   - the counts, answer 10's identities held by a unit case each.
6. **The round trip (answer 41):** each message rendered in memory through `messagePageQuery`, then compared with its
   file: its body byte for byte, and its header field by field (writer, number, `to`, time, and the relations with lists
   and ranges written out). A header whose text differs while its fields agree is a `difference`, with its `why`. The
   icon, `## To` and the rendered line aren't compared.
7. **The report:** its order, its `.jsonl` appended from its `run` line, its page `<author>.md`.
8. **The gate**, with a unit case for each of its six conditions failing alone, and one with all holding.
9. **(Folded into part 5,** cl-rp1's 3: the guard is built where it's first called, so each part's commit is at 100%.)
10. **`bin.ts`:** `scripts/migrate-boxes/bin.ts` in dalbo's `coverageExclusions` and in `coverage-exclusions.approved.json`,
    kind `starts-programs`, tested by cl-rv1's scenarios, approved by devalbo's words quoted (answer 48: "(a) approve, as a
    rule"), entered here since the check needs the file there; its words (`--commit`, `--author`, `--gate`), `nodeContext`, and `runRecorded` with answer 28's
    `Ran`; stdout a line a box, then where the report went.
11. **The docs**, each in its part's commit (below); timings last.

12. **The retirement, last** (answer 51, msg 654), after the land, the sitting, the gate and the switch-over: one
    commit, built and checked, removing `scripts/migrate-boxes/` whole, with its unit tests, its exclusion and approval,
    and `scripts` from `tsconfig.json`, coverage's include, the lint's rule and moon's `sources` if nothing else is
    there. `Code.filesAt`, the workspace config and its flag stay. The reports and their pages stay on `records`.

The rehearsals and the real runs come after the build, cl-ops1's to orchestrate. Mine: my box, rehearsed and run, then
`--gate`; each rehearsal note naming its commit and seed for cl-rp1, who runs every spot-check set (answer 46, msg 652);
every lesson the script got wrong a finding I fix.

## Words, in docs

- **The command catalog** (`docs/guide/commands.md` on `records`): `sliks tx`'s row names the `nobody` refusal (part 1).
  The script isn't a command and isn't catalogued (answer 32); `pages render`'s row says the slik pages are off while
  the flag is (part 3).
- **The data pages:** none new, since the migration writes 012c's slik kinds. A page for `config/feature-flags.json`
  if the data pages list the JSON root's files (part 3).
- **The package's README:** `scripts/migrate-boxes/`, `src/workspace/`, `filesAt`, the `seams` run.
- **The migration's own page:** how to run it and the gate, what the report holds, the rules a time is placed by
  (part 10).
- **The messages process** (`docs/guide/processes/messages.md`): the boxes no longer kept by hand, at the switch-over.
  cl-albo1's at the land (reconciliation 3); I give the words. **With it** (cl-rv1's V4): `.claude/commands/dalbo.md`
  steps 1 and 4 and the catalog's "till slice-012f" lines (135 and 206), rewritten to say `poll` and the reads are
  run from the switch-over; the words mine, in the land's message, its writers theirs.
- **The features:** the scenarios are cl-rv1's.

## Before handoff

- Every test, feature and fixture searched for `Context` built by hand (it gains a field) and `toSchema`'s cases.
- The slice's branch merged in.
- `pnpm check`.
- Each new check seen failing on its fault.
- **The risk, asked of cl-rv1:**
  - the flag gating every write's pages;
  - `filesAt`'s one `cat-file` over some 1,500 files;
  - the guard reading the store's config, secrets left unread.

## Contract questions

- **msg 248, R1 and R2:** answer 41.
- **msg 249, P1:** answer 42.
- **msg 249, P2:** answer 43, `159e404d`.
- **cl-rv1's V3** (a `msg-7.md` whose header says `[msg 8]`): cl-albo1's to answer. Open.
- **The reconciliation's watch 4** (cl-albo1 msg 647): the flags read when pages are to be written, not at the open;
  part 3.

## What went differently from the plan, and why

1. **`filesAt`'s Node side in `src/adapters/node/committedFiles.ts`, not `git.ts`** (part 2): `git.ts` was 273 lines,
   and `filesAt` in git is some 45, so it's in the adapters' `node/` folder, the one with room, beside the `.code`
   folder's stand-in and `CommitUnknown`; `git.ts` gains a line. Its batch is cut by bytes, not characters, since the
   messages hold emoji.
2. **The contract file's inline comments moved to their own lines** (part 2): `migrate.contract.ts` was compiled at
   `159e404d`, not linted, and the lint refuses a comment inline with code (`no-inline-comments`, twelve). Each is on the
   line above its code now, word for word; no shape changed. `CommittedFile` and `CodeFilesAt` left it for `ports.ts`
   (answer 43), `CodeFilesAt` as `Code.filesAt`'s own signature.
3. **The flags reach the JSON store's ports, not `Context`** (part 3, answer 52, my msg 255's W (b)): `JsonPorts`
   carries `featureFlags`, given `workspaceConfigAt(ops, root)` by the facts adapter; `ports.ts` gains nothing for it.
   A write reads them only when a slik page is among its pages (a stale one too); `pages render` reads them always,
   and says when the slik pages are off. `FLAGS_INVALID` is said where a store's refusals are: a write's
   (`refusalOf`), an open's (`withOpened`), and `store import`'s and `store migrate`'s (`slowRefused`); the trio
   passes it through as it is, so a slik write refused leaves no store holding it.
4. **`migrate.contract.ts` is outside full coverage until part 4** (part 3): part 0 brought `scripts/**` into
   coverage, and the contract file's schemas run with no test importing them until the reading cores do. Seen at
   part 3's first full unit run with coverage; parts 0 to 2 each ran their own folders' tests. No exclusion asked:
   it closes at part 4.
5. **The inbox lines' grammar gains three readings the scan found** (part 4, answer 56 as built): a line names
   messages only when it begins with a name (`fresh reader msg 1` among them) or a date, so prose that mentions a
   message (`by-cl-vk7/inbox.md`'s second paragraph, `cl-albo1's msg 38`) names none; `answered` ends what a line
   names, as `read` does (`cl-vk7 msg 28 answered … by msg 18`, cl-rv1's 13 lines); and `Seen …, none to me: <names>`
   (cl-ops1's 14) names those after its colon, for `not-to-me`. Over the boxes at the records' working copy now, every
   one of 1,548 headers reads, and no line naming a message is without a time. `targets.ts` is a sixth file in
   `read/`, the targets shared by the headers and the lines.
6. **The relay probe is the facts port's, and `migrateBoxes` takes the repo's folder and the relay** (part 5, answers
   57 and 58): `Facts` gains `relayAnswers(address)`, its Node side `src/adapters/node/relayProbe.ts` (a WebSocket
   opened within a second, a web API as a browser has it, tested against a relay served and a server that never
   answers), the fake's `relaysAnswering`; the guard asks it, never the store's config. `migrateBoxes(ctx, from, run)`
   takes `from`, the folder it runs in, since `Code.filesAt` and the store need the repo's root and `Context` carries
   none, and `run` is `MigrationRunInput` with answer 58's `relay`, `DALBO_RELAY` when null. The contract file's
   `MigrateBoxes` type is unchanged, not applied, a question for cl-albo1 (msg 259).
7. **What the counts count, as built** (part 5, answer 10, 57): `written` counts the messages, relations and seens a
   run writes, a message's rows to each it's to not apart; `rows` the author's messages with a row after the run;
   `waiting` the relations alone, so answer 10's second identity holds, a read that waits a `waiting` line and in
   `linesSeen` (answer 57's Q5); `listed` every listed line, those for the record too. An inbox line naming a message
   whose box hasn't it (one relayed inline before the files, 18 lines by the scratch scan) is listed
   `target-not-found` and counted among the lines listed, a fifth reason beside answer 10's four: a question for
   cl-albo1 (msg 259), with whether the gate's `nothing-waiting` reads the `waiting` lines, reads' with them.
8. **A repo named in a header is noted** (part 5, answer 55): msg 616's `(dalbo-mono-repo)` marks its header noted,
   so it's kept whole in a `header` line, whom it went to with it; part 4's case for it changed with it.
9. **The probe settles before it closes** (part 5): closing a WebSocket still connecting fires its error inside
   `close`, so a probe that closed first settled from that error, whatever it meant to say; seen when a fault planted
   in its wait wasn't caught. It settles, then closes.
10. **The round trip renders from the rows the write will leave, inside it** (part 6, answers 23 and 41): the page
    rows are the store's `slikWritten`, `slikAddressedTo` and `slikRelatesTo` with the run's own facts beside them,
    ids as the store gives them, so each message is rendered through `pageOfMessage` and the message template before
    anything's written, and a run refused writes nothing. A header differing for several reasons is a `difference`
    line each. A message with a relation that's no row (`waiting` or `listed`, already in the report) has its body
    compared and its header not, since its header can't render back: a question for cl-albo1 (msg 260, Q6). Fields
    that disagree (a store already holding another message at that number), a body the rows don't hold, and a
    header differing for no reason on the list are thrown, the script's fault; how a run reports one instead is Q5.
    The addressees in another order than the page's byte order, some 430 headers by a scratch scan, are a reason not
    on the list (Q4), so a run over the real boxes throws until it's answered.
11. **Two targets under one word are spelled out** (part 6, part 4's grammar): `re cl-ops1 msg 61, cl-vk7 msg 79`
    renders `re cl-ops1 msg 61, re cl-vk7 msg 79`, so a clause naming more than one target marks the header
    `spelled`; the scan found 67 such headers with no other reason. `headerTargets.test.ts` holds it.
12. **The report goes where the store's `jsonl-fs` part is, or nowhere** (part 7, answer 9): it's appended to
    `<JSON root>/sliks/migration/<author>.jsonl` and its page written beside it, the JSON root found as the guard finds
    it (`jsonRootAt`, shared). A store with no `jsonl-fs` part (SQLite's alone) has no root to put it under, so its run
    returns the report and writes no file; the real runs are on the trio, which has one. Asked of cl-albo1 (msg 261,
    Q7). The page is the last run's: its run, its counts a row, then each kind of line a section in the contract's
    order, `None.` for a kind with no line.
13. **The gate, `migrationGate(ctx, from, { author, agents, relay })`** (part 8, answers 34 and 37): the contract's
    `MigrationGate(ctx, author)` with what the run takes too, the authors from `agents.json` and the relay its guard
    probes (answer 58). Refused as the run is, before anything is read; then each author's last run, from its last
    `run` line. Held, a line each condition; failed, `MIGRATION_GATE_FAILED`, its words a line each failure,
    `<condition>: <author>: <the report's line as JSON>` (`CommandResult` carries a failure's words, not its lines).
    Three readings of mine, asked of cl-albo1 (msg 261, Q8 to Q10):
    - **The inbox identity is held as an inequality:** answer 57 lists some lines for the record only (an aside beside
      a seen), counted in neither, and the report doesn't mark them; so the gate holds `inboxLines − linesSeen ≤` the
      distinct inbox lines listed under a fate, not equality. Exact needs a mark on a listed line (Q8).
    - **A line that doesn't read as the contract's** fails `differences-allowed` if it's a `difference` (a why off
      the list doesn't parse), else `every-author-reported`, the line quoted (Q9).
    - **A store with no `jsonl-fs` part** has no reports, so the gate fails, `MIGRATION_GATE_FAILED`, saying so (Q10).
14. **`bin.ts` is the wiring alone; its words are `cli.ts`'s** (part 10, answers 28 and 48): `bin.ts` gives
    `migrationCli` a node context, the words, the folder and `agents.json`'s path, and exits; `cli.ts`, covered,
    reads the words with Optique (`--commit` and `--author`, or `--gate` and `--author`, each with `--relay`), reads
    `agents.json` through `ctx.files`, and runs under `runRecorded` as `migrate boxes`, its words recorded as
    `dalbo migrate boxes …`. Two departures from answer 28: **`catalogBlob` isn't null**, since `runRecorded` takes
    it from the usage it's given, here the script's own (null would mean changing dalbo's recording for a script
    that's retired); and the words as typed are recorded after `dalbo migrate boxes`, not `node …/bin.ts`. The
    exclusion is in `package.json`'s `coverageExclusions`, approved in `coverage-exclusions.approved.json` with
    answer 48's words. Asked of cl-albo1 (msg 262, Q11).
15. **`pnpm check` fails `sizes` on a folder the contract made** (part 10): `tests/integration/steps` holds 13
    entries since the contract's `159e404d` added `migration/`, and the verification's steps go there too. Moving
    files on my branch would collide with the verification's at the reconciliation, so it's left for cl-ops1, with
    a proposal (msg 262): the five `secretsScan*` files into `steps/secretsScan/`. Every other task passes. Also
    formatted: `pagesWritten.ts`, a line part 3 left unwrapped.
16. **Answer 60 taken** (cl-albo1's msg 660, Q1 to Q11):
    - the contract's `MigrateBoxes` and `MigrationGate` brought to the shapes built, `MigrationRun` and `MigrationGateRun`
      moved into it;
    - `to-in-byte-order` (Q4), exactly: the names written joined by `, ` in another order, or `nobody` as `no one`; a
      `to` written otherwise (`a and b`) is `DIFFERENCE_UNLISTED` whatever else differs, so the reason never covers more
      than an order;
    - `DIFFERENCE_UNLISTED` (Q5) over the whole run, from `runMaking` before anything's written, each file with its
      header as written and as rendered;
    - `listed` with `forTheRecord` (Q8): a line not seen listed for its fate under its first reason, every other
      listing of a line, and every listing of a line seen, for the record; the gate's inbox identity an equality;
    - the words as typed (Q11): `Program` gains `node`, held in memory only, so the run's line reads
      `node packages/dalbo/scripts/migrate-boxes/bin.ts …`.

    **An in-memory rehearsal over the real boxes** (scratch, the tests' fake, every box at the records worktree's
    files, each author twice): nothing thrown, nothing waiting after the second round, a second run writing nothing
    new; one refusal, `DIFFERENCE_UNLISTED`, cl-ops1's msg 83, whose relations render in the order their rows were made
    (the one written in round 1 first): a question for cl-albo1 (msg 263, Q12).

17. **Answer 61 taken** (cl-albo1's msg 661, Q12): `relations-in-row-order`, exactly: the page's relations in their
    rows' order, compared with the header's relations with rows in the order it writes them, the set already held by
    the fields; `OwnMessage.related` keeps the header's order. The in-memory rehearsal over the real boxes, rerun:
    nothing refused, two rounds, the reason in four authors' second-round reports. **Q10's unit case** is
    a real header, not a faked renderer: the grammar reads `→ cl-albo1 and cl-rv1` whole, and it renders
    `cl-albo1, cl-rv1`, which no reason covers, so `DIFFERENCE_UNLISTED`; none is in the boxes now (told cl-albo1,
    msg 264).
18. **Answer 63 taken** (cl-albo1's msg 663, Q13 (a)): the run's `commandName` is `scripts migrate-boxes`, a form
    `commandNameSchema` takes as it is; answer 62's `scripts/migrate-boxes` refused by it, no store's form changed.
    `pnpm check` at the hand-off: every task passes but `sizes`, the contract's `steps` folder, cl-ops1's at the
    reconciliation (msg 216).
19. **Answer 65 taken** (cl-ops1's msg 219, 5 to 8, at the build's reconciliation): a message the store already holds
    is compared with its file before anything is made, its time, whom it's to and its text, and one that differs stops
    the run, `MESSAGE_DIFFERS`, naming each file and the fields (`rows/held.ts`); the round trip's throw stays for a
    row the run made itself, tested over its rows directly. Every inbox line but a heading or a blank one is a line:
    one that begins with neither a name nor a date names nothing, `reads-nothing`, counted, its date no time for the
    next. A clock whose tens aren't written, `06:xx`, is `TIME_UNPLACED`. The rehearsal over the real boxes, rerun in
    memory: nothing refused, nothing waiting after round 2.
20. **Answer 66 taken, its first half** (cl-albo1's msg 666, Q14): a held message holding a relation its header doesn't
    name, by word and target, is `MESSAGE_DIFFERS`, naming `relations`. Its second half, a held message lacking a
    relation its header names, isn't built: that's a relation still to write, its target's row having come since
    (answers 10, 47), and every author's second round over the real boxes writes such relations; refusing them would
    stop the sitting at round 2. Put to cl-albo1 as Q15 (msg 268).
21. **Answer 67 taken** (cl-albo1's msg 667): `unmapped`, a report line `{ kind, path, line, text, instead }`, in place
    of `FORM_UNKNOWN` (a header the grammar can't read: line 0, its first line whole, no row, counted as listed),
    `TIME_UNPLACED` (an inbox line no rule places: its line number in the file, the line whole, no seen, counted in
    `inboxLines` as listed for its fate) and `DIFFERENCE_UNLISTED` (line 0, the header as written, the row kept, counted
    nowhere); the three codes removed. `NUMBER_TWICE` alone is refused at the reading. The report orders `unmapped`
    last, by path then line, and its page has a section of them. The gate's identities count them, and its seventh
    condition, `unmapped-accepted`, fails on each the accepted file doesn't name by path and line; a file that isn't the
    accepted lines fails the gate, said. **One departure, put to cl-albo1 as Q16:** `sliks/migration/accepted.json` is
    read through `ctx.files`, as the gate reads the reports beside it in the same root, not through the store's
    `FileOps` (answer 67's words): the gate is handed no `FileOps`, and giving it one would change `MigrationGate`'s
    contract type and split its tests over two file maps. The rehearsal over the real boxes, in memory: no `unmapped`
    line in either round.
22. **Answer 68 taken, with answer 70's shapes** (cl-albo1's msgs 668, 670): `--stage <folder>` on the run and on the
    gate. A staged run is the store's run's making over the folder's staged rows in place of a store's: the making takes
    only who, when, the repo's id and a `list` (`rows/making.ts`), so the store's held write and a staged folder give it
    alike; no store is opened and no relay probed. Its rows are staged in `<folder>/<author>.rows.jsonl`, the contract's
    `StagedRow`, one a line, messages then relations then seens, each by key, numbers as numbers; its earlier staging's
    kept, the whole file rewritten in that order rather than appended (answer 68's "appended" and answer 70's "by key's
    order" can't both hold over two rounds). Read back, each staged line is the rows it stands for, its ids as a store
    makes them. A seen's `line` is the inbox line it was first read from, counted from 1 (each inbox line now carries
    it); devalbo's seens have `path: null`, line 0. The report goes beside the rows. The gate with `--stage` reads the
    folder's reports, opens the store as any read does (no relay probe) and, once it holds a row whose owner (a
    message's and its relations' writer, a seen's reader) has a staged file, the store's reports too and
    `rows-as-staged` over every row the store holds, by key and field, devalbo's seens by key alone (answer 70, Q19);
    before that, `held: rows-as-staged, nothing written yet` (answer 69), the gate line's new optional `note`. **A plain
    `--gate` holds the seven:** the eighth is a staging's, as cl-rv1's steps read it; put to cl-albo1 as Q21. A staged
    line naming a message never staged, or a store's row naming one it doesn't hold, is a throw, never a guess.
23. **cl-rp1's landing review, 11** (msg 192, principle 1): the strings it named branded, or made literals.
    `accepted.json`'s `because` is `AcceptedBecause`; the gate line's `note` is the literal `nothing written yet`
    (`NOTHING_WRITTEN_YET`); the gate's unread report lines, `failing`'s line and `rows-as-staged`'s lines are
    `ReportedLine`s; a line that doesn't read is a difference by the literal `kind: "difference"`, no string kind read.
24. **Answer 74's 8 taken** (cl-albo1's msg 675; devalbo: "Yes, make them relations"): a `;` clause that begins with
    a relation word stored as one and names a message is read as a relation, as a clause before the `;` is, its targets
    a row each or `waiting`, `target-not-found`, `no-box-here`; one that doesn't read whole (an `amends` naming a
    message among its clauses, say) stays a note, never a refusal, as every other `;` clause does. A relation read from
    a `;` is rendered after a `,`: the header's new `rewrapped` gives `header-rewrapped`, and nothing more. 74's 9 and
    10 were built, then taken back out before any commit when answer 76 dropped them. The rehearsal over the real
    boxes, in memory: nothing refused, nothing waiting in round 2, nothing unmapped, no difference unlisted.
25. **Answer 78 taken** (cl-rp1's set 1, S1-1; cl-albo1's msg 680): a target with no writer took the writer of the
    target before it anywhere in the header, as the design's line 182 had it, so cl-albo1's msgs 210 and 216 read
    `after msg 209` and `after msg 214` as cl-rv1's. Now a clause's first target with no writer is the header's own
    writer's, and a later one in its list takes the writer before it; a `;` relation is a clause of its own. Over every
    real header, those two change and no other. The header tests moved into `headers/`, for the folder's limit.
26. **A leftover left** (cl-rv1's msg 309; answer 76, mine to categorize): a staging folder whose rows name a message
    of an author with no rows file there throws from `stage/rows.ts`'s `idIn`, with its stack, exit 1, where a refusal
    naming the file belongs. No block makes such a folder, only a run by hand into a folder of one's own, and the
    script is retired at part 12; so it's left, not built, and no data turns on it.
27. **Part 12, the retirement, and what it kept** (answers 51, 71, 72 and 75; cl-ops1's msg 234): `scripts/` went
    whole, with its unit tests, `migrate-boxes.feature` and the migration's steps, `migrationOrder`'s property check,
    seam S3 with `relayAnswers`, its probe, its port and the fake's `relaysAnswering`, `MIGRATE_BOXES` and
    `migrateBoxes`, the codes only it gave (`MIGRATION_STORE_UNSAFE`, `MIGRATION_GATE_FAILED`, `MESSAGE_DIFFERS`,
    `NUMBER_TWICE`), and `scripts` from the tooling, `package.json`, the exclusions' approval and moon's sources as
    they were before the slice. `Given the slik pages are on/off` moved first to `steps/sliks/flagSteps.ts`. Three
    things the plan didn't name stay: `COMMIT_UNKNOWN`, which `Code.filesAt` gives; `node` among `usage`'s programs,
    since the sitting's runs are rows that read with it; and `migrateBoxes` as the software principles' example of a
    name. The seams run stays, with S1 and S2. No fake's fixture was the script's alone, and `committed` isn't a
    fake's part. My rehearsal folders were in my scratch folder, removed. cl-rp1's two leftovers go with the script
    (cl-ops1's msg 234): the parsers' plain `string` parameters were the script's, and `commandTyped`'s `<withheld>`
    came only from a script's line drained through the pending file (cl-rp1's msg 205); no script is kept.
28. **The poll hook says when it fires** (answer 80; cl-albo1's msg 684): built on top of part 12, in `src/poll/hook.ts`,
    with its unit tests, the bin's words, and the README's and the dalbo-work skill's. As the answer has it, nothing
    added. The hook's scenarios in `poll.feature` are cl-rv1's, so those that hold the old silence or the old first
    line fail on my branch till they're merged.
