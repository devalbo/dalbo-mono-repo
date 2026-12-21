# slice-012e's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan (`docs/dalbo/plans/slice-012e-inbox-sliks-status.md`) and its contract (`….contract.md` beside it, with
its "Answered before the start", 1 to 8) are built, on `slice-012e.implementation`, made by cl-vk7 from
`slice-012e-inbox-sliks-status` at `1286a8ec`, on slice-012d's candidate `e30ac829`, and brought to the contract's
fuller form at `dcc8898e` (cl-albo1 msg 597): its interfaces as signatures are what's built here. It lands with the slice, after
cl-albo1's reconciliation with cl-rv1's verification. Written apart from the verification: none of cl-rv1's plan read.

## Aligned with the code at hand

- **Soul:** principal of `packages/dalbo/src/sliks/` and `src/poll/` (I built slice-012d's queries, reads, `poll` and
  the hook, and slice-012c's pages); concerned with `src/catalog/` (three entries) and `src/cli/commands.ts` (a bare
  `sliks`, and `inbox` and `status` at the top). No new fact kind: every read is over 012c's rows and 012d's queries.
- **Capability:** everything here is unit- and scenario-testable. The hook's block for a poll typed by name (HOOK-06) is
  `hookDecision`'s, unit-tested as POLL-08 is, and run as cl-rv1's HOOK scenarios run its bin.
- **Understanding**, by file, at `1286a8ec`:
  - `src/sliks/txRefusals.ts`, `boxRefusal`: the writer's own box under the JSON store's root, each `msg-<N>.md` with no
    `slikWritten` for `<writer>/<N>` refused `BOX_NOT_IMPORTED`, the first missing named; no JSON store, or no box,
    taken. Design 0's reads need every box, not the writer's: the contract's `boxesRefusal`, beside it, generalises it,
    and both `tx` and the reads call it (part 0).
  - `src/sliks/agentAsked.ts`: `CLANKER_REQUIRED`'s advice, `start the session as yourself: DALBO_CLANKER=<you>
    claude`, in one place; `AGENT_INVALID`'s too. Both get `DALBO_AUTHOR=<you>` (CLANKER-03).
  - `src/poll/hook.ts`: `hookDecision` runs `poll --self --exit-code --check` whichever way the prompt named the agent,
    and blocks with its stdout. For `/dalbo poll <name>` the block shows the `--self is …` line the typed poll wouldn't
    print (HOOK-06).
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
| `src/sliks/txRefusals.ts`                    | `boxesRefusal` beside `boxRefusal`: the root's boxes, the first file with no row     | `ctx.files`, the store's root |
| `src/sliks/queries/reads.ts` (new)           | `agentsOf`, `unread`, `listed` (`SliksFilter`), `standing`, each schema beside it    | `newSliks`, `owed`, the pages |
| `src/sliks/reads/inboxCli.ts` (new)          | `inbox --unread`, mounted on `unread`, its renderer beside it                        | `unread`                      |
| `src/sliks/reads/listCli.ts` (new)           | a bare `sliks`, mounted on `listed`, its renderer beside it                          | `listed`                      |
| `src/sliks/reads/statusCli.ts` (new)         | `status [--agent]`, mounted on `standing`, the slices part's stub words              | `standing`                    |
| `src/catalog/commands/viewCommands.ts` (new) | the `inbox` and `status` entries; `sliks`' list in `sliksCommands.ts` beside its own | `catalog/schema.ts`           |

`src/sliks/reads/` grows to 7, `queries/` to 4, `catalog/commands/` to 6. `inbox` and `status` mount at the top in
`commands.ts`, beside `poll`; `sliks`' list is the group's last choice, so `sliks tx`, `rx`, `owed` and `receipts` read
first, as before.

## The functions

The contract's, as signed there (cl-albo1 msg 597); a signature changed is a contract change, asked first.

- `boxesRefusal(ctx: Context, root: FilePath, written: readonly Written[]): Promise<CommandResult<never> | null>` —
  every `by-<agent>/` box under the JSON store's root, in byte order, then by number; the first `msg-<N>.md` with no
  row, `BOX_NOT_IMPORTED: <agent>'s box holds msg-<N>.md…`, the words `tx`'s. `boxRefusal` stays for `tx`, its own box.
- `agentsOf(rows: SlikRows, slices: SliceRows): readonly Agent[]` — every writer, addressee and slice owner, byte
  order (answer 8), once each.
- `unread(rows: SlikRows, slices: SliceRows): Unread` — `agentsOf`, then `newSliks` for each, an agent with none left
  out; its count and oldest by time, writer, number.
- `listed(rows: SlikRows, filter: SliksFilter): Listed` — `pageOfMessage` for each message the filter keeps, oldest
  first, and whether it's a request; `unseen` and `owed` through `newSliks` and `owed` for `to`.
- `standing(rows: SlikRows, slices: SliceRows): Standing` — `agentsOf`, then `newSliks` and `owed` counted.

Ports: the files (`ctx.files`, the boxes) and the store; nothing new.

## The parts, in order

0. **Design 0, slice-012d's landing findings, first:**
   1. `boxesRefusal` (IMP-01): `boxRefusal` generalised to every box, beside it, then called by `sliks rx`, `owed`, `receipts` and
      `poll`, each refused `BOX_NOT_IMPORTED` before it reads, and by this slice's three reads as each is built. `poll
      --exit-code` gives 2, so the hook lets the prompt through, unchanged. Unit cases: a box with a file and no row,
      each read refused; a box whose files all have rows, taken; no JSON store, taken.
   2. `CLANKER_REQUIRED`'s and `AGENT_INVALID`'s advice naming both variables (CLANKER-03), in `agentAsked.ts`, its
      unit cases' words with it.
   3. The hook (HOOK-06): for `/dalbo poll <name>`, the block's reason without the `--self is …` line and the blank
      line after it; for `--self`, as now. A unit case beside POLL-08's.
1. **The catalog first** (Design 7): `inbox` (`--unread`, required; `--for` and `--all` gone), `status`
   (`[--agent <agent>]`) and `sliks`' list (`[--from <agent>] [--to <agent>] [--unseen] [--owed]`), each entry and its
   parser from the catalog's words, rewritten on `records` first; a bare `inbox` Optique's required-flag error, which
   names `--unread`.
2. **The queries** (Design 5, IF-02): `agentsOf`, `unread`, `listed` and `standing`, on rows alone, each unit-tested
   to its schema.
3. **`sliks`, the list** (Design 2; SLIKS-01 to SLIKS-06): the filters narrowing; `--unseen` and `--owed` through
   `newSliks` and `owed`, refused `AGENT_REQUIRED` naming `--to` without it; together taken (answer 5); `(request)`,
   `(supersedes …)`, `(superseded by …)` in that order (answer 3); `→ nobody` with no lines under it; `no messages`.
4. **`inbox --unread`** (Design 1; INBOX-01, INBOX-02): a line an agent with unseen messages, by name, its count and
   oldest by time written, then writer, then number (answer 8); `nothing unseen`.
5. **`status`** (Design 3; STATUS-01, STATUS-02): a line each agent `agentsOf` names, the counts, the stub's fixed
   words, held by a test; `--agent <agent>` its one line, `0 unseen, 0 owed` for one the rows don't name (answer 7);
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

- **Which boxes a read checks** (IMP-01; cl-vk7 msg 232): answered by the contract at `dcc8898e`, `boxesRefusal`, "any
  box under the JSON store's root", the first in byte order.
- **Asked with this plan's update (cl-vk7 msg 233):** `Then it says` reads stdout, not stderr, and is defined in
  `sliks/sliksSteps.ts`; `boxesRefusal` takes the written rows, so it comes after the store's rows are read, not before;
  and what an addressee's line says who answered without seeing it.

## What went differently from the plan, and why
