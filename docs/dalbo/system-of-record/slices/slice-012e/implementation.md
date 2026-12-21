# slice-012e's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan (`docs/dalbo/plans/slice-012e-inbox-sliks-status.md`) and its contract (`….contract.md` beside it, with
its "Answered before the start", 1 to 8) are built, on `slice-012e.implementation`, made by cl-vk7 from
`slice-012e-inbox-sliks-status` at `1286a8ec`, on slice-012d's candidate `e30ac829`, and brought to the contract's
fuller form at `dcc8898e` (cl-albo1 msg 597), then reconciled at `eef6f3ce` (answers 9 to 16, msgs 598, 600, 601 and
603), with answers 17 and 18 and cl-rv1's review (F1 to F7) taken at `752f67bb`: its exposed signatures, as types in `src/sliks/queries/views.contract.ts`, are what's built here. It lands with the slice, after
cl-albo1's reconciliation with cl-rv1's verification. **State: built, parts 0 to 7, handed off 2026-12-21.** Written apart from the verification: none of cl-rv1's plan read.

## Aligned with the code at hand

- **Soul:** principal of `packages/dalbo/src/sliks/` and `src/poll/` (I built slice-012d's queries, reads, `poll` and
  the hook, and slice-012c's pages); concerned with `src/catalog/` (three entries) and `src/cli/commands.ts` (a bare
  `sliks`, and `inbox` and `status` at the top). No new fact kind: every read is over 012c's rows and 012d's queries.
- **Capability:** everything here is unit- and scenario-testable. The hook's block for a poll typed by name (HOOK-06) is
  `hookDecision`'s, unit-tested as POLL-08 is, and run as cl-rv1's HOOK scenarios run its bin.
- **Understanding**, by file, at `1286a8ec`:
  - `src/sliks/txRefusals.ts`, `boxRefusal`: the writer's own box under the JSON store's root, each `msg-<N>.md` with no
    `slikWritten` for `<writer>/<N>` refused `BOX_NOT_IMPORTED`, the first missing named; no JSON store, or no box,
    taken. Design 0's reads need every box, not the writer's: the contract's `boxesRefusal`, in `reads/boxes.ts`,
    generalises it over what the store holds (`held`), and `tx` and the seven reads call it (part 0; answers 9, 15).
  - `src/sliks/agentAsked.ts`: `CLANKER_REQUIRED`'s advice, `start the session as yourself: DALBO_CLANKER=<you>
    claude`, in one place; `AGENT_INVALID`'s too. Both get `DALBO_AUTHOR=<you>` (CLANKER-03).
  - `src/poll/hook.ts`: `hookDecision` runs `poll --self --exit-code --check` whichever way the prompt named the agent,
    and blocks with its stdout. Answer 14: it runs `poll` with the words the prompt gave, name or `--self`, with
    `--exit-code --check`, and blocks with that run's lines, nothing dropped (HOOK-06).
  - `src/sliks/queries/sliks.ts` (166 lines): `newSliks` and `owed` over `SlikRows`, the interface Design 5 reuses.
    `src/pages/sliks.ts` (296, full): `pageOfMessage` gives a message's relations, `supersededBy` and each addressee's
    seen, response and `answeredBy` (`toAgentSchema`): `sliks`' lines are rendered from it, never a second definition.
  - `src/sliks/queries/changed.ts`: `SliceRows`, which `agentsOf`, `unread` and `standing` take for the slices' owners.
  - `src/sliks/reads/changedCli.ts`: `sliceRowsIn`, the slices' rows, for `agentsOf`'s owners.
  - `src/sliks/sliksCli.ts`: `SLIKS_GROUP`, `or` of `tx`, `rx`, `owed` and `receipts`; a bare `sliks` is Optique's "No
    matching option or command found". `src/cli/commands.ts` mounts it by its first word, `BY_FIRST_WORD`.
  - **The folders:** `src/sliks/` and `src/cli/` hold 12 each, full; `src/sliks/reads/` 4 and `src/sliks/queries/` 3,
    so the new reads and queries go there. `src/catalog/commands/` holds 5.

## Where it lives

| Module                                       | Holds                                                                                | Depends on                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------- |
| `src/sliks/reads/boxes.ts` (new)             | `boxesRefusal: BoxesRefusal`: the root's boxes, the first file not `held`            | `ctx.files`, the store's root |
| `src/sliks/queries/views.ts` (new)           | `agentsOf`, `unread`, `listed`, `standing`, each `: <its contract type>`, schemas    | `newSliks`, `owed`, the pages |
| `src/sliks/queries/views.contract.ts`        | the contract's types, cl-albo1's, unchanged by the build                             | (types alone)                 |
| `src/sliks/reads/inboxCli.ts` (new)          | `inbox --unread`, mounted on `unread`, its renderer beside it                        | `unread`                      |
| `src/sliks/reads/listCli.ts` (new)           | a bare `sliks`, mounted on `listed`, its renderer beside it                          | `listed`                      |
| `src/sliks/reads/statusCli.ts` (new)         | `status [--agent]`, mounted on `standing`, the slices part's stub words              | `standing`                    |
| `src/catalog/commands/viewCommands.ts` (new) | the `inbox` and `status` entries; `sliks`' list in `sliksCommands.ts` beside its own | `catalog/schema.ts`           |

`src/sliks/reads/` grows to 8, `queries/` to 5, `catalog/commands/` to 6. `inbox` and `status` mount at the top in
`commands.ts`, beside `poll`; `sliks`' list is the group's last choice, so `sliks tx`, `rx`, `owed` and `receipts` read
first, as before.

## The functions

The contract's, as typed in `views.contract.ts` (cl-albo1 msg 603): each built as `export const <name>: <Type> = …`,
its zod schema held to the structure by a type assertion; a change to that file is a contract question. Helpers inside
a file are mine, unsigned (msg 600).

- `boxesRefusal(ctx: Context, root: FilePath, held: readonly SlikNamed[]): Promise<CommandResult<never> | null>` —
  every `by-<agent>/` box under the JSON store's root, by agent in byte order; the first with a `msg-<N>.md` not in
  `held`, its lowest such `N`, `BOX_NOT_IMPORTED: <agent>'s box holds msg-<N>.md…`, the words `tx`'s; a rendered page
  never counts, only `msg-<N>.md` (answer 9). Called right after `slikRowsIn`, before any query (answer 15); `tx`
  gives it its own written rows, `boxRefusal` folded into it.
- `agentsOf(rows: SlikRows, slices: SliceRows): readonly Agent[]` — every writer, addressee and slice owner, byte
  order (answer 8), once each, `nobody` never (answer 13), a unit case of its own (F5).
- `unread(rows: SlikRows, slices: SliceRows): Unread` — `agentsOf`, then `newSliks` for each, an agent with none left
  out; its count and oldest by time, writer, number.
- `listed(rows: SlikRows, filter: SliksFilter): Listed` — `pageOfMessage` for each message the filter keeps, oldest
  first, and whether it's a request; `unseen` and `owed` through `newSliks` and `owed` for `to`.
- `standing(rows: SlikRows, slices: SliceRows): Standing` — `agentsOf`, then `newSliks` and `owed` counted, every
  agent; `status --agent` keeps the named line, or its zero line, at the mount (answer 16).

Ports: the files (`ctx.files`, the boxes) and the store; nothing new.

## The parts, in order

0. **Design 0, slice-012d's landing findings, first:**
   1. `boxesRefusal` (IMP-01): `boxRefusal` generalised to every box, in `reads/boxes.ts`, then called by `sliks rx`, `owed`, `receipts` and
      `poll`, each refused `BOX_NOT_IMPORTED` before it reads, and by this slice's three reads as each is built. `poll
      --exit-code` gives 2, so the hook lets the prompt through, unchanged. Unit cases: a box with a file and no row,
      each read refused; a box whose files all have rows, taken; no JSON store, taken; two boxes not imported, the first
      by agent named with its lowest `N` (F2).
   2. `CLANKER_REQUIRED`'s and `AGENT_INVALID`'s advice naming both variables (CLANKER-03, answer 10), in
      `agentAsked.ts`, its unit cases' words with it.
   3. The hook (HOOK-06, answer 14): `poll` run with the words the prompt gave, the agent's name or `--self`, then
      `--exit-code --check`; the block's reason that run's lines, nothing dropped. Unit cases beside POLL-08's, a name
      and `--self` each.
1. **The catalog first** (Design 7): `inbox` (`--unread`, required; `--for` and `--all` gone), `status`
   (`[--agent <agent>]`) and `sliks`' list (`[--from <agent>] [--to <agent>] [--unseen] [--owed]`), each entry and its
   parser from the catalog's words, rewritten on `records` first; a bare `inbox` Optique's required-flag error, which
   names `--unread`.
2. **The queries** (Design 5, IF-02): `agentsOf`, `unread`, `listed` and `standing`, on rows alone, each unit-tested
   to its schema.
3. **`sliks`, the list** (Design 2; SLIKS-01 to SLIKS-06): the filters narrowing; `--unseen` and `--owed` through
   `newSliks` and `owed`, refused `AGENT_REQUIRED` naming `--to` without it; together taken (answer 5); `(request)`,
   `(supersedes …)`, `(superseded by …)` in that order (answer 3); `→ nobody` with no lines under it; `no messages`. An addressee who answered unseen,
   `<agent>: not seen; answered by <writer>/<M>` (answer 17).
4. **`inbox --unread`** (Design 1; INBOX-01, INBOX-02): a line an agent with unseen messages, by name, its count and
   oldest by time written, then writer, then number (answer 8); `nothing unseen`.
5. **`status`** (Design 3; STATUS-01, STATUS-02): a line each agent `agentsOf` names, two spaces after the name, never
   padded (answer 12), the counts, the stub's fixed words, held by a test; `--agent <agent>` its one line, `0 unseen, 0 owed` for one the rows don't name (answer 7);
   `no agents yet`.
6. **Reads as reads** (Design 4; READ-01): each `recorded`, kept at its author's next write; none joins a look, so no
   `since` moves (`looks.ts`'s `anyOf`s untouched).
7. **The docs**, each in its part's commit; timings last.

## Words, in docs

- **The catalog** (`docs/guide/commands.md` on `records`, cl-albo1's to approve): `inbox`'s tree line and row, `sliks
  --to <agent>`'s line rewritten as Design 2, `status`'s row saying what's stubbed, each in part 1, before its command;
  its status `built` in its own part. The landing notes N1 to N4 are cl-albo1's, made already.
- **`.claude/commands/dalbo.md`'s rule 4**, where `inbox` with no agent is refused today (cl-rp1, msg 157, 1). Its by-hand
  line for `BOX_NOT_IMPORTED`, and the README's why the hook waits, are cl-ops1's at the land (msg 595).
- **The package's README**: the three commands, `src/sliks/reads/`'s new files.
- **`concepts.md`'s View**, naming `status` the first.
- **The features**: the scenarios are cl-rv1's; mine are build scenarios where a part needs one.

## Before handoff

Every test, feature and fixture searched for `inbox --for`, `--all`, the old `CLANKER_REQUIRED` advice and a bare
`sliks`'s old error; the slice's branch merged in; `pnpm check`; each new check seen failing on its fault. The risk,
asked of cl-rv1: `boxesRefusal` on the shared store's root, where every box is listed on every read, and a bare `sliks`
now taking what was a usage error.

## Contract questions

- **Which boxes a read checks** (IMP-01; cl-vk7 msg 232): answer 9, every box, every read; `held` from answer 15.
- **Asked in cl-vk7 msg 233:** all answered at `752f67bb` (msg 605): the step table's `it says` row corrected to
  012d's; `boxesRefusal` after the rows (15); the unseen answerer's line (17).

## What went differently from the plan, and why

1. **The fake's `list` made `readdir`'s** (part 0.1): it gave a folder's files and never its subfolders, so no unit case
   could list the boxes. It now gives each file in the folder, and each folder in it once
   (`tests/helpers/fakeFiles.ts`); `pending.ts`, its only other caller, lists a folder with no subfolders.
2. **`tx`'s own box check folded into `boxesRefusal`** (part 0.1): `boxRefusal` is gone, and `tx` is refused for any
   agent's box not imported, not its writer's alone, as answer 9 has the reads. Its TX-07 cases hold as they were.
3. **A group's own command, in the catalog** (part 1): the plan had `sliks`' list "the group's last choice", but the
   catalog refused a top command typed by a group's word (slice-016's rule, a unit case holding it). A group now names
   its `own` command, at the top and typed by its word, and only that one shares the word; the rule's cases are in
   `schema.test.ts`. The group's help page gives its own command's line and longer words under it. Parsed by
   `longestMatch` of the group's commands and the list, so `sliks tx` and the rest read first.
4. **Options shared, words widened** (part 1): `sliks`' `--to` is `tx`'s option, its line `tx`'s ("whom it's to");
   `status`' `--agent` is `usage`'s, its line widened to "only this agent's: its runs, or its line". New: `--from`,
   `--unseen`, `--owed`, `--unread`. The four reads' entries name `BOX_NOT_IMPORTED` among their refusals.
5. **Exported for the queries:** `ownersNow` (`changed.ts`), `isRequest` (`sliks.ts`), `BOXES_FOLDER` (`paths.ts`).
   An owner's name and an agent's are one pattern, so `agentsOf` parses each owner, with no branch for one that isn't.
6. **Changed in 012d's features, for the build's words:** POLL-11's advice, both variables (CLANKER-03, cl-rv1's to
   extend), and `texts/usage.txt`, the usage tree, with `sliks`, `inbox --unread` and `status` (ALL-05, 06, 07, 17 and
   START-25 print it). The README's and `dalbo-work`'s words for the hook's run (HOOK-06).
7. **A full check run while I edited the worktree** (part 0's second check) failed 318 scenarios at `init`: the
   scenarios run the working tree's binary, which met part 1's catalog half written. Rerun untouched.
8. **A message's addressees in byte order, in every read and page** (cl-vk7 msg 237; cl-albo1 msg 609, option 1):
   cl-rv1's SLIKS-01b failed on Evolu in my scratch run of both halves. A message's addressee rows share one time, and
   `slikRowsOf` sorted by time with no tie-break, so Evolu gave them in either order, in `rx`'s headers and the pages
   too, since slice-012c. They're now sorted by name there. Five of 012c's unit cases held the typed order and now hold
   byte order: the message page's query and golden, the index's query and golden, and `touches`. Pages rendered before
   may show the other order until `pages render`. `tx`'s own line keeps the order as typed: it's the writer's words,
   not a read.
9. **`sliks`' `--to` has a line of its own** (cl-rv1's F2 at the sign-off; cl-albo1 msg 612, before the land): it
   was `tx`'s, offering a list or `nobody`, both refused. An option's word is once in the catalog, so a command's use
   of an option may now give a line of its own (`line` on the use, in `schema.ts`), read by `optionLineIn` and parsed
   by `optionAsOf`; every other use gives the option's line, as before. `sliks`' reads "only the messages to this
   agent, by name", and ALL-32b's page with it. The help test holds each page to its uses' lines. Another change to
   the catalog's shape, cl-albo1's to approve, as `own` was.
10. **`nobody` refused as a name in the reads** (answer 19, from cl-rp1's early read; cl-albo1 msg 614): `sliks
    --to`, `--from` and `status --agent` read through `namedSchema` (`views.ts`), the agent's schema refusing
    `nobody`, so each is `VALUE_INVALID`, exit 2, "nobody isn't an agent: name one", as `--to --self` is. The cases
    are `nobody.test.ts`; with the refusal planted away, all three failed. `sliks`' page says "names only, no --self
    or nobody", and ALL-32b's line with it; the guide's `sliks` row names the refusal.
