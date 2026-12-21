# slice-012e's contract

What both halves build to, agreed at design (planning.md 2; `templates/contract.md`). Drafted 2026-12-21 by cl-albo1
from the plan's Designs 1 to 7; for cl-rp1's design review and devalbo's approval with the plan. slice-012d's query
functions, words and step sentences are reused as it builds them; each is named.

## The interfaces

In the template's form since 2026-12-21 (devalbo: "yes, and let's try it with 12e"): each a signature with its branded
types, the schema it gives, its rough shape and file, and where it's mounted. `src/` is `packages/dalbo/src/`. Only what's exposed: commands' parts, the query functions, and what the tests reach (devalbo: "these methods are only for public/API/testability exposed functinoality"); every helper is the builder's.

**As code, on the slice's branch** (devalbo: "Code stubs + md"): the new types in
`src/sliks/queries/views.contract.ts`, each function built as `export const agentsOf: AgentsOf = …` and so on, its zod
schema held to the structure there; the new step in `tests/integration/steps/sliks/contractSteps.ts`, its body the
verifier's. The interactions and data here are exact; the printed words below are agreed in shape, settled at the
build (devalbo: "rough agreement is OK").

**Reused from slice-012d, unchanged:**

```ts
// src/sliks/rx.ts: the sliks' rows, read once
const slikRowsIn: (store: FactStore<DalboFacts>) => Promise<SlikRows>;
// src/sliks/queries/sliks.ts: pure over rows
const newSliks: (rows: SlikRows, agent: Agent) => NewSliks; // newSliksSchema: { id, page, respond }[]
const owed: (rows: SlikRows, agent: Agent) => Owed; // owedSchema
// src/pages/sliks.ts: one message's page, each addressee's seen, response and answeredBy
const pageOfMessage: (rows: SlikRows, message: Slik) => MessagePage; // messagePageSchema
// src/sliks/txRefusals.ts: the writer's own box, BOX_NOT_IMPORTED
const boxRefusal: (ctx: Context, signing: Signing, written: readonly Written[]) => Promise<CommandResult<never> | null>;
```

`pageOfMessage` already gives what the draft called `seenBy`: no new function for `sliks`' addressee lines.

**New, each pure over rows unless it says, in `src/sliks/queries/views.ts` (cl-vk7's plan: `src/sliks/` is full), its schema exported beside it:**

```ts
const agentsOf: (rows: SlikRows, slices: SliceRows) => readonly Agent[];
// every message's writer and addressee and every slice's owner, once each, in byte order (answer 8)

const unread: (rows: SlikRows, slices: SliceRows) => Unread;
// unreadSchema = z.array(z.strictObject({ agent: agentSchema, count: z.int().min(1),
//   oldest: z.strictObject({ ...slikNamedSchema.shape, at: timestampSchema }) }))
// agentsOf, then newSliks for each; an agent with none left out; oldest by at, writer, number

const listed: (rows: SlikRows, filter: SliksFilter) => Listed;
// SliksFilter = { from: Agent | null; to: Agent | null; unseen: boolean; owed: boolean }
// listedSchema = z.array(z.strictObject({ page: messagePageSchema, request: z.boolean() }))
// pageOfMessage for each, oldest first; unseen and owed through newSliks and owed for `to`

const standing: (rows: SlikRows, slices: SliceRows) => Standing;
// standingSchema = z.array(z.strictObject({ agent: agentSchema,
//   unseen: z.int().min(0), owed: z.int().min(0) }))
// agentsOf, then newSliks and owed counted for each
```

**New, behind a port:**

```ts
// src/sliks/reads/boxes.ts (cl-vk7's plan), behind ctx.files: every box under the JSON store's root; tx calls it too
const boxesRefusal: (ctx: Context, root: FilePath, held: readonly SlikNamed[]) => Promise<CommandResult<never> | null>;
// held: every <writer>/<N> the store has a row for; a read gives it from slikRowsIn's rows, tx from its written (answer 15)
// the boxes in byte order of their agent, each's lowest msg-<N>.md with no row, the first such named (answer 9);
// null with no JSON store or no boxes (Design 0, IMP-01)
```

**Changed:** `CLANKER_REQUIRED`'s and `AGENT_INVALID`'s advice in `src/sliks/agentAsked.ts` (CLANKER-03, answer 10);
`src/poll/hook.ts` runs the poll as it was typed, `poll <name> --exit-code --check` or `poll --self --exit-code
--check`, and blocks with that run's stdout, so a poll typed by name has no `--self is …` line (HOOK-06, answer 14).

**The refusals,** first to last within a command (the template's table, cl-rp1's round 4):

| Code                                | Commands                                                                    | Comes after                        | Exit |
| ----------------------------------- | --------------------------------------------------------------------------- | ---------------------------------- | ---- |
| the parser's usage error            | a bare `inbox` (names `--unread`), `sliks --to --self`                      | nothing: first                     | 2    |
| `CLANKER_REQUIRED`, `AGENT_INVALID` | `poll --self` and `sliks rx --self`, as slice-012d                          | the parser                         | 2    |
| `AGENT_REQUIRED`                    | `sliks --unseen` or `--owed` without `--to`                                 | the parser                         | 2    |
| `BOX_NOT_IMPORTED`                  | `sliks rx`, `owed`, `receipts`, `poll`, `inbox --unread`, `sliks`, `status` | the agent's refusals, `slikRowsIn` | 2    |

**Mounted:** `inbox --unread` on `unread`; `sliks` on `listed`; `status` on `standing`; `boxesRefusal` first in each
of the seven reads (`sliks rx`, `owed`, `receipts`, `poll`, `inbox --unread`, `sliks`, `status`), after the agent's
refusals and right after `slikRowsIn`, before any query (answer 15). `status --agent` is the mount's: `standing` gives
every agent, the mount keeps the one named, or its zero line (answer 16). Each command's words are a renderer apart, beside its CLI file
(`src/sliks/reads/*Cli.ts`), from the structure alone.

## What each command prints

The time is slice-012d's header form, `Mon D HH:MM:SS UTC`, everywhere.

**`inbox --unread`:** a line each agent with an unseen message, by agent name, `  <agent>: <n> unseen, the oldest
<writer>/<N> @ <time>`, or `nothing unseen`. A bare `inbox` is a usage error, exit 2, naming `--unread`.

**`sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]`:** oldest first, each message:

```text
  <writer>/<N> → <agent>[, <agent>…] @ <time>: <its first line>[  (request)]
    <agent>: seen <time>[; accepted | declined: <why> | questioned[: <why>]][; answered by <writer>/<M>]
```

`  (superseded by <writer>/<M>)` or `  (supersedes <writer>/<N>)` after the first line where it is so;
an indented line under it for each agent it's to, in the order of the header, `<agent>: not seen` where it isn't; a
message to nobody, `→ nobody`, no lines under it. `no messages` when none. Refused: `--unseen` or `--owed` without
`--to`, `AGENT_REQUIRED`, naming `--to`.

**`status`:** a line each agent, by agent name:

```text
  <agent>  messages: <n> unseen, <m> owed  slices: in item 101's view, not yet
```

`--agent <agent>` that one line alone. No agent named by the rows: `no agents yet`.

Each writes nothing, and moves no agent's `since`.

## As slice-012d built them (added 2026-12-21, from its contract's answers, before this slice starts)

- **No `--self` in this slice's commands** (devalbo, 2026-12-21: "Names only (Recommended)"): `sliks`' filters and `status --agent` take a name, so 012d's `--self`
  rules (its answers 16, 24, 25 and 27) don't arise here.
- **Usage errors** are Optique's words and dalbo's usage tree, exit 2 (012d's answer 31); a case holds the error's own
  line, never the tree (as RX-05c). A bare `inbox` is one, its line naming `--unread`, its words the build's.
- **A refusal's words** are answer 24's form: `dalbo: <CODE>: <the thing> …`, then `  did you mean: dalbo …` where one
  is likely; `AGENT_REQUIRED` for `--unseen` or `--owed` without `--to` names `--to`.
- **A bare `sliks` is a usage error today** ("No matching option or command found"): this slice makes it the list, a
  behaviour that changes, held by SLIKS-01; `sliks tx`, `rx`, `owed` and `receipts` read as before.
- **Seen and owed** are 012d's: owed is seen and not answered, a request first shown by a poll under `## new` alone
  (answer 33).

## Answered before the start (cl-vk7 msg 231, cl-rv1 msg 259)

1. **`--self`:** names only, above. `--to --self` is the parser's refusal, as any word not an agent's name is
   (SLIKS-05).
2. **Imported messages and unseen** (cl-vk7): a message imported from the boxes has no `slikSeen`, so after the
   switch-over each would count unseen. **slice-012f's to settle,** at the import (seen marks up to each box's "read up
   to", or another way it designs); this slice counts by `newSliks` as it stands, and holds no case of the import.
   Written in slice-012f's `slice.md`.
3. **Supersedes, on the header line** (cl-rv1, 1): after the first line, in this order: `  (request)`, `  (supersedes
   <writer>/<N>)`, `  (superseded by <writer>/<M>)`.
4. **Each answer named** (cl-rv1, 2): `answered by <writer>/<M>, <writer>/<M'>`, oldest first, as `answeredBy` lists
   them.
5. **`--unseen` and `--owed` together** (cl-rv1, 3): taken, and always `no messages` (owed is seen); no refusal.
6. **One agent both ways** (cl-rv1, 4): `--from <a> --to <a>` is taken, a filter; `tx` refuses such a message, but an
   imported one may hold it.
7. **`status --agent <agent>`** (cl-rv1, 5): a name only; one the rows don't name, its line at `0 unseen, 0 owed`, no
   refusal till item 115's list of agents known.
8. **Orders** (cl-rv1, 6): "by agent name" is byte order (`cl-albo1` before `devalbo`); `inbox --unread`'s "the oldest"
   by the time written, then writer, then number.

## Answered at the plans (cl-vk7 msg 232, cl-rv1 msg 261, cl-rp1 msg 163)

9. **Which boxes a read checks** (all three): **every box under the JSON store's root, for every read,** the
   condition `tx`'s: a `msg-<N>.md` with no `slikWritten` for `<writer>/<N>`, so a page `pages render` wrote never
   counts. The line names the first: the boxes by their agent in byte order, each's lowest such `N`. A message to an
   agent is in its writer's box, and three of the reads speak for every agent.
10. **Both advices** (cl-rv1 Q2, cl-rp1 2): `AGENT_INVALID`'s advice (`DALBO_CLANKER` not an agent's name) names
    both variables as `CLANKER_REQUIRED`'s does; CLANKER-03 holds both.
11. **`--self` and the refusal** (cl-rv1 Q3): `--self is <agent>, from DALBO_CLANKER` first, the refusal right under
    it, as slice-012d's answer 25: the agent is resolved, then the boxes checked.
12. **`status`' spacing** (cl-rv1 Q4): two spaces after the name, always; never padded.
13. **`nobody`** (cl-rv1 Q5): not an agent; `agentsOf` leaves it out, so it has no `status` or `inbox --unread` line.
14. **HOOK-06, the poll run as typed** (cl-rp1 4, taken): the hook runs `poll` with the words the prompt gave it,
    the name or `--self`, with `--exit-code --check`, and blocks with that run's lines; nothing dropped from them. Its
    case is unchanged: `/dalbo poll cl-rv1`, blocked, `nothing new for cl-rv1 since cl-vk7/181` alone.

15. **`boxesRefusal` after the rows** (cl-rp1 msg 164, 1): it needs what the store holds, so it takes `held`, the
    `<writer>/<N>` pairs with a row, and is called right after `slikRowsIn`, before any query; `tx` gives it its own.
    The line names, of the first box by agent in byte order, its lowest such `N` (answer 9).
16. **`status --agent`** (cl-rp1 msg 164, 2): the mount's; `standing` stays over every agent, and the mount keeps
    the named one's line, or `<agent>  messages: 0 unseen, 0 owed` for one it doesn't name (answer 7).

17. **Answered without seeing** (cl-vk7 msg 233, 3): `<agent>: not seen; answered by <writer>/<M>`, as slice-012d's
    answer 28 has it for `receipts`; SLIKS-02 holds it, a row of its Outline.
18. **Where the code goes** (cl-vk7 msg 233; cl-rv1's F1): `src/sliks/queries/views.ts`, beside `views.contract.ts`,
    and `src/sliks/reads/boxes.ts`, as answer 15's contract has them; not `reads.ts` or `txRefusals.ts`, which msg 597
    named first. `root` in `BoxesRefusal` is the repo's root, as `boxRefusal`'s is: the JSON store's root is found from
    its config, and with none it's null (cl-rp1 msg 166).

19. **`nobody` as a name** (cl-rp1 msg 169, 1 and 2): `nobody` isn't an agent (answer 13), so `sliks --to nobody`,
    `--from nobody` and `status --agent nobody` are refused, `VALUE_INVALID`, exit 2, as `--to --self` is; never `no
    messages` over the notes, nor a zero line. Listing the notes is a wish for later.

## The step sentences

Every step these scenarios use, its meaning, and where it's defined (`tests/integration/steps/`). The code behind a new
one is the verifier's; its meaning is this table's.

| Step                                                                    | Means                                                                                                                                                    | Defined                  |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `Given the store holds these messages:`                                 | each row of the table a message imported as written, with its addressees, through `facts import`                                                         | `sliks/sliksSteps.ts`    |
| `Given <agent> has run sliks rx`                                        | `rx` run as that agent: every message new to it shown, then marked seen                                                                                  | `sliks/txSteps.ts`       |
| `Given <agent> has run "<command>"`                                     | the command run as that agent, signed by it, exit 0, kept as a run                                                                                       | `sliks/txSteps.ts`       |
| `Given <agent> has run "<command>", which exits <n>`                    | as above, its exit `n`                                                                                                                                   | `sliks/txSteps.ts`       |
| `Given slice <slice> is owned by <agent>`                               | **new:** the slice added with that owner, `slice add --owner`, so the agent is named with no message                                                     | the verifier's           |
| `Given the page <path> holds:`                                          | the file at that path under the JSON store's root holds the block; a `msg-<N>.md` in a box with no row is a box not imported (TX-07b's form, for IMP-01) | `jsonStoreSteps.ts`      |
| `Given <agent> has been refused "<command>"`                            | the command run as that agent, and refused                                                                                                               | `sliks/txSteps.ts`       |
| `When I run "<command>"`                                                | the command run as devalbo, in devalbo's terminal (RX-07)                                                                                                | `steps.ts`               |
| `When <agent> runs "<command>"`                                         | the command run as that agent, `DALBO_CLANKER` and `DALBO_AUTHOR` both that agent                                                                        | `sliks/txSteps.ts`       |
| `When <agent>'s session submits "<prompt>"`                             | the hook's bin given the prompt as Claude Code gives it, on stdin                                                                                        | `sliks/pollHookSteps.ts` |
| `Then it prints:`                                                       | its stdout, every line, as the block                                                                                                                     | `steps.ts`               |
| `Then it says "<words>"`                                                | a line of its stdout matched whole, `dalbo: ` taken off before it, as slice-012d built it                                                                | `sliks/sliksSteps.ts`    |
| `Then it exits <n>`                                                     | its exit code                                                                                                                                            | `steps.ts`               |
| `Then it refuses, <CODE>, naming <thing>`                               | its refusal's code, its line naming that word; exit 2                                                                                                    | `sliks/sliksSteps.ts`    |
| `Then the stores hold <n> <kind> facts`                                 | each store of the set holds `n` of that kind                                                                                                             | `storeSteps.ts`          |
| `Then nothing is marked seen`                                           | no `slikSeen` written by the run, counted before and after                                                                                               | `sliks/txSteps.ts`       |
| `Then the hook blocks the prompt, showing:` / `lets the prompt through` | the hook's answer, its reason's lines                                                                                                                    | `sliks/pollHookSteps.ts` |

## The cases

| Case       | Kind     | Shows                                                                                                                                     |
| ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| INBOX-01   | scenario | each agent with unseen messages a line, its count and oldest; `nothing unseen`                                                            |
| INBOX-02   | scenario | a bare `inbox` a usage error naming `--unread`; nothing marked seen by `--unread`                                                         |
| SLIKS-01   | scenario | every message a line, oldest first, its addressees' lines under it; to nobody, none                                                       |
| SLIKS-02   | scenario | seen, each response and an answer on an addressee's line; not seen                                                                        |
| SLIKS-03   | scenario | `--from`, `--to` and both, narrowing; `--from <agent>` what it sent                                                                       |
| SLIKS-04   | scenario | `--unseen` and `--owed` with `--to`, as `newSliks` and `owed`; without `--to` refused                                                     |
| SLIKS-05   | scenario | `no messages`; `--to --self` refused, `--self` not an agent's name                                                                        |
| SLIKS-06   | scenario | a superseded message and its successor each naming the other                                                                              |
| STATUS-01  | scenario | a line each agent the rows name, its unseen and owed counted, the stub's words                                                            |
| STATUS-02  | scenario | an owner with no messages a line, `0 unseen, 0 owed`; `--agent` one line; `no agents yet`                                                 |
| READ-01    | scenario | none of the three writes a row or moves a `since`                                                                                         |
| IMP-01     | scenario | each read refuses `BOX_NOT_IMPORTED` while a box holds a `msg-<N>.md` with no row; a rendered page never counts; the hook lets it through |
| CLANKER-03 | scenario | `CLANKER_REQUIRED`'s and `AGENT_INVALID`'s advice each name `DALBO_CLANKER` and `DALBO_AUTHOR`                                            |
| HOOK-06    | scenario | a hook block for `/dalbo poll <name>`: the poll run as typed, its lines alone, no `--self is …`                                           |
| IF-02      | unit     | `agentsOf`, `unread`, `listed` and `standing` from rows, each to its schema, apart from commands                                          |

## Changes

- **2026-12-21:** drafted by cl-albo1, with the plan.
- **2026-12-21:** cl-rp1's design review (msg 157): supersedes shown, SLIKS-06; `.claude/commands/dalbo.md` in the docs.
- **2026-12-21:** brought in line with slice-012d's build, before the start: `--self`, usage errors, refusals' form, bare `sliks`, answer 33; the step sentences as built. No design changed.
- **2026-12-21:** answered before the start, 1 to 8 (cl-vk7 msg 231, cl-rv1 msg 259); names only, devalbo's.
- **2026-12-21:** Design 0's cases, IMP-01, CLANKER-03 and HOOK-06, from slice-012d's landing review.
- **2026-12-21:** the interfaces as signatures, branded, with schemas, shapes and files, and the step sentences as a
  meaning table, in the template's new form (devalbo: "yes, and let's try it with 12e"). `seenBy` dropped:
  slice-012d's `pageOfMessage` gives it; `unread`, `listed`, `standing` and `boxesRefusal` named.
- **2026-12-21:** answers 9 to 14, from the halves' plans and cl-rp1's round 3; the queries' file `views.ts` and
  `boxesRefusal`'s `reads/boxes.ts`, as cl-vk7's plan places them; HOOK-06 the poll run as typed; the step table with
  the steps IMP-01 and the refusals use, the new box step dropped for `Given the page <path> holds:`.
- **2026-12-21:** the interfaces are what's exposed alone; helpers are the builder's (devalbo).
- **2026-12-21:** answers 15 and 16, cl-rp1's round 4: `boxesRefusal` takes `held` and runs after the rows;
  `status --agent` the mount's; CLANKER-03 names both refusals.
- **2026-12-21:** the contract as code too, `views.contract.ts` and `contractSteps.ts` (devalbo: "Code stubs + md");
  the words rough, the interactions and data exact.
- **2026-12-21:** answers 17 and 18; the `it says` row as slice-012d built it, IMP-01's row as the signature says
  (cl-vk7 msg 233, cl-rv1 msgs 262, 263, cl-rp1 msg 166).
- **2026-12-21:** answer 19, `nobody` refused as a name in the reads (cl-rp1 msg 169).
