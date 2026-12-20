# slice-012d's contract

What both halves build to, agreed at design (planning.md 2; `templates/contract.md`). Drafted 2026-12-20 by cl-albo1
from the plan's Designs 1 to 12; for cl-rp1's design review and devalbo's approval with the plan. Words and fixtures
from slice-012c are reused as it builds them; each is named.

## The interfaces

Each a query function (Design 9): parameters in, a typed structure out under its zod schema, its rendering apart, and
where it's mounted. `poll` composes them through this interface alone. `since` is worked out where each is mounted,
then passed in, so the functions keep to web APIs.

| Function   | Takes        | Gives (its structure's fields)                                                                | Mounted at         |
| ---------- | ------------ | --------------------------------------------------------------------------------------------- | ------------------ |
| `newSliks` | agent        | the messages to it not yet seen, oldest first: each its rows, and whether it's a request      | `sliks rx`         |
| `owed`     | agent        | the requests to it seen and not answered nor declined: each message and the agent's response  | `sliks owed`       |
| `receipts` | agent, since | for each of its messages, what's new since `since`: each reader's seen time, response, answer | `sliks receipts`   |
| `changed`  | agent, since | each slice it owns or has a purpose subslice of, with its facts since `since`                 | `slices --changed` |

**`since`, each query's own** (round 1, 1 to 3; the plan's Design 6): `receipts`' is the `startedAt` of the agent's
last succeeded `poll` or `sliks receipts`; `changed`'s of its last succeeded `poll` or `slices --changed`; read from
the kept `commandRan` rows and the pending file both. Rows at or after it are shown. No agent's look moves another
query's `since`, and a run naming another agent moves none.

## What each command prints

**`sliks tx`**, written:

```text
<writer> → <agent>[, <agent>…] @ <Mon D HH:MM:SS> UTC [msg <N>[, <relations>]]: <its first line>
  <the page's path> on records
  poll <agent>
```

A `poll <agent>` line for each it's to; `to nobody`, none. Refused, nothing written: `TX_TO_SELF`, `SLIK_NOT_FOUND`
(a `--re` or `--replaces` naming none), `SLIK_NOT_YOURS` (`--replaces` another's), `TEXT_REQUIRED`, `TEXT_TOO_LONG`
(over 64,000, saying its length), `BOX_NOT_IMPORTED` (a `msg-<N>.md` in the writer's box under the store's root with
no row for `<writer>/<N>`, the plan's Design 1); a `--label` word `label` wouldn't put on a message at entry refused as `label`
refuses it, `LABEL_UNKNOWN` (not in the repo's list) or `LABEL_NOT_HERE` (slice-012c's Design 7, `label`'s refusals). Each with `slice set`'s
refusals' exit.

**`sliks rx <agent>|--self`:**

```text
pong: <n> new
<each message's page text, whole, oldest first>
  respond: dalbo label <writer>/<N> accepted | declined --reason "<why>" | questioned [--reason "<why>"]
respond to each request, do what they ask, send on what follows
```

The `respond:` line under each request alone; `pong: nothing new` and nothing else when there's none. The `slikSeen`
for each written once all are printed. Refused: `AGENT_NOT_YOU` (a name not the runner's).

**`sliks owed <agent>|--self`:** a line each, oldest first, `  <writer>/<N> @ <time>: <first line>[; <response>]`, or
`nothing owed`.

**`sliks receipts <agent>|--self`:** a line each, oldest first, `  <reader> saw your <N> at <time>[; accepted |;
declined: <because> |; questioned[: <because>]][; answered by msg <M>]`, or `no news on what you sent`.

**`slices --changed <agent>|--self`:** a line each, `  <slice>: <what changed> by <author> at <time>`, or `no change to
your slices`.

**`poll <agent>|--self`:** first `--self is <agent>, from DALBO_CLANKER` where `--self`; then each part under a heading
(`## new`, `## owed`, `## receipts`, `## your slices`), each as its command prints it; nothing after them. Refused: `AGENT_REQUIRED`
(neither given), `AGENT_NOT_YOU` (a name not the runner's).

## The step sentences

| Step                                                                        | Means                                                                                                     |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Given the store holds these messages:` (slice-012c's)                      | those rows, put in by `facts import` of an export holding them                                            |
| `Given <agent> has said <label>[ because "<why>"] to <writer>/<n>` (012c's) | that agent's response, by `dalbo label`, signed by it                                                     |
| `Given <agent> has run sliks rx`                                            | `sliks rx` run as that agent, every message new to it then marked seen                                    |
| `Given <agent> answered <writer>/<n> with <text>`                           | `sliks tx` by that agent, `--re <writer>/<n>`, that text                                                  |
| `Given <agent> last ran <command> at <time>`                                | a succeeded `commandRan` of that command by that agent, its `startedAt` that time, in the imported export |
| `When <agent> runs "<command>"`                                             | the command run as that agent, `DALBO_AUTHOR` and `DALBO_CLANKER` set to it                               |
| `Then it prints:` (a doc string)                                            | stdout is exactly those lines                                                                             |
| `Then <agent> has seen <writer>/<n>`                                        | a `slikSeen` of it by that agent is in the store                                                          |
| `Then nothing is marked seen`                                               | no `slikSeen` written by the run                                                                          |
| `Then it refuses, <CODE>[, naming <thing>]` (012c's)                        | the exit is a refusal's, the code and the thing named in what it says, nothing written                    |

## The fixtures

- **A two-agent box** (`docs/dalbo/features/texts/sliks-two-agents/`): an export of a store whose root holds no box,
  with five messages between cl-vk7 and cl-rv1, one a request from each, one answered, one replaced; made by `facts
  export` of a store built by `sliks tx`, never by hand.
- **slice-012c's** old export and its others, as they are.

## The cases

| Case     | Kind     | Shows                                                                                                              |
| -------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| TX-01    | scenario | a message to one agent: numbered next, its header and lines printed, its page written                              |
| TX-02    | scenario | to two, a `poll` line each; to nobody, none                                                                        |
| TX-03    | scenario | a request labelled at entry; `--for-the-record` not; `--re` not unless `--asks`                                    |
| TX-04    | scenario | each refusal, nothing written                                                                                      |
| TX-05    | property | numbers under concurrent sends from one writer, from many processes, unique, gapless                               |
| TX-06    | scenario | `--re` and `--replaces` by id or `<writer>/<n>`, each a relation row                                               |
| TX-07    | scenario | a box with a message the store has no row for refused; no box, or all in, taken                                    |
| TX-08    | scenario | `--label` any label put on at entry; to somebody, a request too; `--for-the-record` not; a word refused, each code |
| RX-01    | scenario | new messages whole, oldest first, then marked seen                                                                 |
| RX-02    | scenario | a request's `respond:` line; none under a message that isn't one                                                   |
| RX-03    | unit     | a run stopped before all are printed marks nothing                                                                 |
| RX-04    | scenario | nothing new: `pong: nothing new`, nothing marked                                                                   |
| RX-05    | scenario | another's name refused, `AGENT_NOT_YOU`, nothing marked                                                            |
| OWED-01  | scenario | a request seen and not answered is owed; answered, not; declined, not                                              |
| OWED-02  | scenario | accepted and questioned stay owed, shown with the response                                                         |
| OWED-03  | scenario | a request to two answered by one with `re` stays owed by the other; `adds` no answer                               |
| OWED-04  | scenario | a replaced request's owing moved to the replacing request; to one not a request, ended                             |
| REC-01   | scenario | each reader's seen, response and answer on the writer's messages since its last look                               |
| REC-02   | scenario | run twice with a look kept between, nothing repeats; a look not kept shows it again                                |
| CHG-01   | scenario | a slice's state set by another since the last poll is shown; the agent's own too                                   |
| CHG-02   | scenario | a `sliks receipts` run alone leaves `--changed`'s `since`, a change before it shown                                |
| SINCE-01 | scenario | `since` the run's `startedAt`, rows at it shown; a refused run counts not; pending read                            |
| SINCE-02 | scenario | a read naming another agent leaves that agent's `since` where it was                                               |
| POLL-01  | scenario | the four parts under their headings, in order                                                                      |
| POLL-02  | scenario | `--self` said first; neither given `AGENT_REQUIRED`; another's name `AGENT_NOT_YOU`                                |
| IF-01    | unit     | each query function's structure from rows, apart from any command                                                  |

## Changes

- **2026-12-20:** drafted by cl-albo1. To settle at review: the refusal codes new here (`TX_TO_SELF`, `TX_NOT_YOURS`,
  `TEXT_REQUIRED`, `TEXT_TOO_LONG`, `BOX_NOT_IMPORTED`, `AGENT_NOT_YOU`) against the catalog's existing ones, reusing
  any that say the same.
- **2026-12-20:** cl-rp1's round 1 taken in: `since` each query's own, `startedAt`, succeeded runs, the pending file
  read; the respond line as `label`'s rules are; `SLIK_NOT_FOUND`, `SLIK_NOT_YOURS`, `TEXT_TOO_LONG` as the built
  codes read; two step sentences reworded to set up what they say; `poll`'s closing line gone; cases TX-06, TX-07,
  OWED-03, CHG-02, SINCE-01 added.
- **2026-12-20:** cl-rp1's round 2: those five put in the cases table at last, with TX-08, OWED-04, RX-05 and
  SINCE-02; `BOX_NOT_IMPORTED` from the store's rows; `rx`'s `AGENT_NOT_YOU`; `--label`'s refusals with 012c's codes;
  `since` worked out at the mount; the fixture's wording; the interface's Design 9. The `respond:` line's `--reason`, by
  devalbo's answer to cl-albo1 ask 15 ("(a) --reason, rules as designed").
- **2026-12-20:** cl-rp1's look at the diff (msg 133): `--label` any label `label` would put on a message at entry;
  `LABEL_UNKNOWN` cited to slice-012c's Design 7.
