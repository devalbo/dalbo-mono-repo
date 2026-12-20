# slice-012d's contract

What both halves build to, agreed at design (planning.md 2; `templates/contract.md`). Drafted 2026-12-20 by cl-albo1
from the plan's Designs 1 to 10; for cl-rp1's design review and devalbo's approval with the plan. Words and fixtures
from slice-012c are reused as it builds them; each is named.

## The interfaces

Each a query function (Design 10): parameters in, a typed structure out under its zod schema, its rendering apart, and
where it's mounted. `poll` composes them through this interface alone.

| Function   | Takes        | Gives (its structure's fields)                                                                | Mounted at         |
| ---------- | ------------ | --------------------------------------------------------------------------------------------- | ------------------ |
| `newSliks` | agent        | the messages to it not yet seen, oldest first: each its rows, and whether it's a request      | `sliks rx`         |
| `owed`     | agent        | the requests to it seen and not answered nor declined: each message and the agent's response  | `sliks owed`       |
| `receipts` | agent, since | for each of its messages, what's new since `since`: each reader's seen time, response, answer | `sliks receipts`   |
| `changed`  | agent, since | each slice it owns or has a purpose subslice of, with its facts since `since`                 | `slices --changed` |

**`since`, the agent's last look** (no new fact): the time of its last `poll` or `sliks receipts` run, as `commandRan`
keeps it for that author. A run not yet kept (a read kept at its author's next write) shows its news again, never
loses it; nothing is marked looked at by the reading itself.

## What each command prints

**`sliks tx`**, written:

```text
<writer> → <agent>[, <agent>…] @ <Mon D HH:MM:SS> UTC [msg <N>[, <relations>]]: <its first line>
  <the page's path> on records
  poll <agent>
```

A `poll <agent>` line for each it's to; `to nobody`, none. Refused, nothing written: `TX_TO_SELF`, `SLIK_UNKNOWN`
(a `--re` or `--replaces` naming none), `TX_NOT_YOURS` (`--replaces` another's), `TEXT_REQUIRED`, `TEXT_TOO_LONG`
(over 64,000, saying its length), `BOX_NOT_IMPORTED` (the writer's box not migrated, slice-012f). Each with `slice set`'s
refusals' exit.

**`sliks rx <agent>|--self`:**

```text
pong: <n> new
<each message's page text, whole, oldest first>
  respond: dalbo label <writer>/<N> accepted|declined|questioned [--because "<why>"]
respond to each request, do what they ask, send on what follows
```

The `respond:` line under each request alone; `pong: nothing new` and nothing else when there's none. The `slikSeen`
for each written once all are printed.

**`sliks owed <agent>|--self`:** a line each, oldest first, `  <writer>/<N> @ <time>: <first line>[; <response>]`, or
`nothing owed`.

**`sliks receipts <agent>|--self`:** a line each, oldest first, `  <reader> saw your <N> at <time>[; accepted |;
declined: <because> |; questioned[: <because>]][; answered by msg <M>]`, or `no news on what you sent`.

**`slices --changed <agent>|--self`:** a line each, `  <slice>: <what changed> by <author> at <time>`, or `no change to
your slices`.

**`poll <agent>|--self`:** first `--self is <agent>, from DALBO_CLANKER` where `--self`; then each part under a heading
(`## new`, `## owed`, `## receipts`, `## your slices`), each as its command prints it. Refused: `AGENT_REQUIRED`
(neither given), `AGENT_NOT_YOU` (a name not the runner's).

## The step sentences

| Step                                                                        | Means                                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `Given the store holds these messages:` (slice-012c's)                      | those rows, put in by `facts import` of an export holding them                         |
| `Given <agent> has said <label>[ because "<why>"] to <writer>/<n>` (012c's) | that agent's response, by `dalbo label`, signed by it                                  |
| `Given <agent> has seen <writer>/<n>`                                       | a `slikSeen` of it by that agent, by `sliks rx` run as it                              |
| `Given <agent> answered <writer>/<n> with <text>`                           | `sliks tx` by that agent, `--re <writer>/<n>`, that text                               |
| `Given <agent> last looked at <time>`                                       | a `commandRan` of `sliks receipts` by that agent at that time, kept                    |
| `When <agent> runs "<command>"`                                             | the command run as that agent, `DALBO_AUTHOR` and `DALBO_CLANKER` set to it            |
| `Then it prints:` (a doc string)                                            | stdout is exactly those lines                                                          |
| `Then <agent> has seen <writer>/<n>`                                        | a `slikSeen` of it by that agent is in the store                                       |
| `Then nothing is marked seen`                                               | no `slikSeen` written by the run                                                       |
| `Then it refuses, <CODE>[, naming <thing>]` (012c's)                        | the exit is a refusal's, the code and the thing named in what it says, nothing written |

## The fixtures

- **A two-agent box** (`docs/dalbo/features/texts/sliks-two-agents/`): an export of a store holding cl-vk7 and cl-rv1's
  boxes imported, five messages between them, one a request from each, one answered, one replaced; made by `facts
  export` of a store built by `sliks tx`, never by hand.
- **slice-012c's** old export and its others, as they are.

## The cases

| Case    | Kind     | Shows                                                                                 |
| ------- | -------- | ------------------------------------------------------------------------------------- |
| TX-01   | scenario | a message to one agent: numbered next, its header and lines printed, its page written |
| TX-02   | scenario | to two, a `poll` line each; to nobody, none                                           |
| TX-03   | scenario | a request labelled at entry; `--for-the-record` not; `--re` not unless `--asks`       |
| TX-04   | scenario | each refusal, nothing written                                                         |
| TX-05   | property | numbers under concurrent sends from one writer are unique and gapless                 |
| RX-01   | scenario | new messages whole, oldest first, then marked seen                                    |
| RX-02   | scenario | a request's `respond:` line; none under a message that isn't one                      |
| RX-03   | unit     | a run stopped before all are printed marks nothing                                    |
| RX-04   | scenario | nothing new: `pong: nothing new`, nothing marked                                      |
| OWED-01 | scenario | a request seen and not answered is owed; answered, not; declined, not                 |
| OWED-02 | scenario | accepted and questioned stay owed, shown with the response                            |
| REC-01  | scenario | each reader's seen, response and answer on the writer's messages since its last look  |
| REC-02  | scenario | run twice with a look kept between, nothing repeats; a look not kept shows it again   |
| CHG-01  | scenario | a slice's state set by another since the last poll is shown; the agent's own too      |
| POLL-01 | scenario | the four parts under their headings, in order                                         |
| POLL-02 | scenario | `--self` said first; neither given `AGENT_REQUIRED`; another's name `AGENT_NOT_YOU`   |
| IF-01   | unit     | each query function's structure from rows, apart from any command                     |

## Changes

- **2026-12-20:** drafted by cl-albo1. To settle at review: the refusal codes new here (`TX_TO_SELF`, `TX_NOT_YOURS`,
  `TEXT_REQUIRED`, `TEXT_TOO_LONG`, `BOX_NOT_IMPORTED`, `AGENT_NOT_YOU`) against the catalog's existing ones, reusing
  any that say the same.
