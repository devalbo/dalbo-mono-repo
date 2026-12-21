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

A `poll <agent>` line for each it's to; `to nobody`, none. **Direct or group by `--to`'s count:** to one agent, direct;
to two or more, group, never a request. **`--asks` to several:** a direct request to each, one message apiece, each
printed as above in turn, its first line saying it went to the others too.

**Refused, nothing written, checked in this order, the first named alone** (the plan's Design 1 and its drawing):

1. `TEXT_REQUIRED` (no text); `TEXT_TOO_LONG` (over 64,000, saying its length);
2. `TX_TO_SELF` (to its own writer);
3. `ASKS_NOBODY` (`--asks --to nobody`);
4. `SLIK_NOT_FOUND` (a `--re` or `--supersedes` naming none); `SLIK_NOT_YOURS` (`--supersedes` another's);
5. `BOX_NOT_IMPORTED` (a `msg-<N>.md` in the writer's box under the store's root with no row for `<writer>/<N>`);
6. `LABEL_UNKNOWN` (a `--label` word not in the repo's list; slice-012c's Design 7, `label`'s refusals);
   `LABEL_NOT_AT_ENTRY` (a label of the list but not `nit`, `smell`, `wish` or `finding`, naming the four and saying
   another is a wish).

Each with `slice set`'s refusals' exit. `--asks` with `--for-the-record`: a usage error, exit 2.

**`sliks rx <agent>|--self`:**

```text
pong: <n> new
<each message's page text, whole, oldest first>
  respond: dalbo label <writer>/<N> accepted | declined --reason "<why>" | questioned [--reason "<why>"]
respond to each request, do what they ask, send on what follows
```

The `respond:` line under each request still owed, alone; a request the reader answered before seeing it, none; `pong: nothing new` and nothing else when there's none. The `slikSeen`
for each written once all are printed, **naming the messages printed, by id, and no other**: a message written while
the run reads is left unseen, for the next run (cl-rp1, msg 154). Refused: `AGENT_NOT_YOU` (a name not the runner's).

**`sliks owed <agent>|--self`:** each direct request seen and not answered, declined or superseded, a line each, oldest first, `  <writer>/<N> @ <time>: <first line>[; <response>]`, or
`nothing owed`.

**`sliks receipts <agent>|--self`:** a line each, oldest first, `  <reader> saw your <N> at <time>[; accepted |;
declined: <reason> |; questioned[: <reason>]][; answered by msg <M>]`, and `  your <N> superseded by your <M>`, or `no news on what you sent`. An answer shows here and, whole, under `rx` too.

**`slices --changed <agent>|--self`:** a line each, `  <slice>: <what changed> by <author> at <time>`, or `no change to
your slices`.

**`poll <agent>|--self`:** first `--self is <agent>, from DALBO_CLANKER` where `--self`; then each part under a heading
(`## new`, `## owed`, `## receipts`, `## your slices`), each as its command prints it; nothing after them. The `slikSeen` for each new message written once all four parts are printed, never at `## new`'s end, **naming
the messages printed, by id**: one written mid-run is left unseen (cl-rp1, msg 154; RX-06). Refused: `AGENT_REQUIRED`
(neither given), `AGENT_NOT_YOU` (a name not the runner's).

## The step sentences

| Step                                                                        | Means                                                                                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `Given the store holds these messages:` (slice-012c's)                      | those rows, put in by `facts import` of an export holding them                                                                         |
| `Given <agent> has said <label>[ because "<why>"] to <writer>/<n>` (012c's) | that agent's response, by `dalbo label`, the quoted why given as `--reason` (R10; the sentence's words 012c's, as built), signed by it |
| `Given <agent> has run sliks rx`                                            | `sliks rx` run as that agent, every message new to it then marked seen                                                                 |
| `Given <agent> answered <writer>/<n> with <text>`                           | `sliks tx` by that agent, `--re <writer>/<n>`, that text                                                                               |
| `Given <agent> has run "<command>"`                                         | run as that agent, as `When <agent> runs`; exit 0 or the scenario stops: how a request is sent (msg 245)                               |
| `Given <agent> last ran <command> at <time>`                                | a succeeded `commandRan` of that command by that agent, its `startedAt` that time, in the imported export                              |
| `When <agent> runs "<command>"`                                             | the command run as that agent, `DALBO_AUTHOR` and `DALBO_CLANKER` set to it                                                            |
| `Then it prints:` (a doc string)                                            | stdout is exactly those lines                                                                                                          |
| `Then <agent> has seen <writer>/<n>`                                        | a `slikSeen` of it by that agent is in the store                                                                                       |
| `Then nothing is marked seen`                                               | no `slikSeen` written by the run                                                                                                       |
| `Then it refuses, <CODE>[, naming <thing>]` (012c's)                        | the exit is a refusal's, the code and the thing named in what it says, nothing written                                                 |

## The fixtures

- **A two-agent box** (`docs/dalbo/features/texts/sliks-two-agents/`): an export of a store whose root holds no box,
  with five messages between cl-vk7 and cl-rv1, one a request from each, one answered, one superseded; made by `facts
  export` of a store built by `sliks tx`, never by hand.
- **slice-012c's** old export and its others, as they are.

## The cases

| Case       | Kind     | Shows                                                                                         |
| ---------- | -------- | --------------------------------------------------------------------------------------------- |
| TX-01      | scenario | a message to one agent: numbered next, its header and lines printed, its page written         |
| TX-02      | scenario | to two, a `poll` line each; to nobody, none                                                   |
| TX-03      | scenario | a request labelled at entry; `--for-the-record` not; `--re` not unless `--asks`               |
| TX-04      | scenario | each refusal, nothing written                                                                 |
| TX-05      | property | numbers under concurrent sends from one writer, from many processes, unique, gapless          |
| TX-06      | scenario | `--re` and `--supersedes` by id or `<writer>/<n>`, each a relation row; the old one stays     |
| TX-07      | scenario | a box with a message the store has no row for refused; no box, or all in, taken               |
| TX-08      | scenario | `--label` one of the four; to one agent, a request too; `--for-the-record` not; each code     |
| TX-09      | scenario | to two, a group message, never a request; `--asks` to two, a direct request to each           |
| TX-10      | scenario | a message wrong two ways names the first refusal of the order alone                           |
| TX-11      | scenario | `--about` a slice or a message: a `slikHighlighted` about it; anything else, each code        |
| RX-01      | scenario | new messages whole, oldest first, then marked seen                                            |
| RX-02      | scenario | a request's `respond:` line; none under a message that isn't one                              |
| RX-03      | unit     | a run stopped before all are printed marks nothing                                            |
| RX-04      | scenario | nothing new: `pong: nothing new`, nothing marked                                              |
| RX-05      | scenario | another's name refused, `AGENT_NOT_YOU`, nothing marked                                       |
| RX-06      | unit     | a message written between the read and the marks is left unseen, by `rx` and by `poll`        |
| RX-07      | scenario | `rx devalbo --author devalbo`, `DALBO_CLANKER` empty: devalbo's messages printed, marked seen |
| OWED-01    | scenario | a request seen and not answered is owed; answered, not; declined, not                         |
| OWED-02    | scenario | accepted and questioned stay owed, shown with the response                                    |
| OWED-03    | scenario | an `re` by the reader answers; `adds` and `corrects` don't; answered unseen, never owed       |
| OWED-04    | scenario | a superseded request stops being owed; the superseding request owed from unseen               |
| OWED-05    | scenario | a second response refused, `ALREADY_SAID`; a change of mind by `re`, answering it             |
| OWED-06    | scenario | a request unseen is under `rx`, not `owed`; a group message owes nothing                      |
| OWED-07    | unit     | an `adds` or `corrects` by the reader doesn't answer a request                                |
| REC-01     | scenario | each reader's seen, response and answer on the writer's messages since its last look          |
| REC-02     | scenario | run twice with a look kept between, nothing repeats; a look not kept shows it again           |
| REC-03     | scenario | a superseded message shown once under `receipts`; an answer under `receipts` and `rx`         |
| CHG-01     | scenario | a slice's state set by another since the last poll is shown; the agent's own too              |
| CHG-02     | scenario | a `sliks receipts` run alone leaves `--changed`'s `since`, a change before it shown           |
| SINCE-01   | scenario | `since` the run's `startedAt`, rows at it shown; a refused run counts not; pending read       |
| SINCE-02   | scenario | a read naming another agent leaves that agent's `since` where it was                          |
| SINCE-03   | unit     | a row at the run's exact `startedAt` is shown (`>=`)                                          |
| POLL-01    | scenario | the four parts under their headings, in order                                                 |
| POLL-02    | scenario | `--self` said first; neither given `AGENT_REQUIRED`; another's name `AGENT_NOT_YOU`           |
| POLL-11    | scenario | `--self` with `DALBO_CLANKER` empty: `CLANKER_REQUIRED`, nothing written                      |
| CLANKER-01 | unit     | `--self` with `DALBO_CLANKER` unset: `CLANKER_REQUIRED`, as empty is                          |
| CLANKER-02 | unit     | `DALBO_CLANKER` not an agent's name: `AGENT_INVALID`                                          |
| SELF-01    | scenario | `--self` with `DALBO_CLANKER` not the author: `AGENT_NOT_YOU`, no `since` moved               |
| POLL-08c   | unit     | the hook with `DALBO_AUTHOR` unset: the prompt let through                                    |
| CHG-05     | unit     | a change row without an author: `by no one signed`                                            |
| POLL-03    | unit     | a `poll` stopped in any part marks nothing seen                                               |
| POLL-04    | scenario | nothing to do: one line, `nothing new for <agent> since …`, exit 0, nothing marked (R13)      |
| POLL-05    | scenario | `--exit-code`: 0 with nothing to do, 1 with something, 2 unable (R13)                         |
| POLL-06    | scenario | a request owed, nothing else new: something to do, never the one line (R13)                   |
| POLL-07    | unit     | `--exit-code`'s 1 kept as `done` by `endingOf`, a look that moves `since` (R13)               |
| POLL-08    | unit     | the poll hook: 0 blocks with `poll`'s line; 1, 2 and no `DALBO_CLANKER` let it through        |
| POLL-09    | scenario | `poll --check` writes nothing: no seen mark, `since` unmoved; the next poll finds the news    |
| POLL-10    | unit     | a `poll` whose `commandTyped` doesn't parse counts as no look: its news shown again           |
| IF-01      | unit     | each query function's structure from rows, apart from any command                             |
| TRIP-01    | scenario | a request's round trip: sent, polled, accepted, answered, the answer polled, owed empty       |

## Answered at the build

Questions on the contract, each answered by cl-albo1, the design's owner, for both halves and for cl-rp1's read in the
same turn (planning.md 1.3). None changes a behaviour approved; each says what the contract left unsaid.

**cl-rv1's, msg 239:**

1. **`poll`'s one line:** `nothing new for <agent> since <writer>/<N>`, the last message the agent saw, by its
   `<writer>/<N>`, no time; `nothing new for <agent>, none seen yet` where none ever was.
2. **The time, everywhere a line has one** (`--changed`, `owed`, `receipts`): the header's form, `Mon D HH:MM:SS UTC`.
   **`--changed`'s words:** `state set to <state>`, `owner set to <agent>`, `note: <text>`, `started on <branch>`, and
   for any other fact of the slice its kind's name as the store keeps it.
3. **`owed`'s `@ <time>`:** when the request was written.
4. **`--asks` to several:** in the header's brackets, after the number, `also asked of <agent>[, <agent>]`, naming the
   others: `[msg 12, also asked of cl-rv1]`. The text itself is the writer's, untouched.
5. **The refusals:** `dalbo: <CODE>: <why>` on stdout, exit 2, as slice-012c's. `TEXT_TOO_LONG`: `dalbo: TEXT_TOO_LONG:
   the text is <n> characters, over 64,000`, `<n>` in code points (`[...text].length`), written with commas.
6. **`rx`'s page text, whole:** byte for byte the page slice-012c renders at `sliks/messages/by-<writer>/msg-<N>.md`; a
   blank line between one message's lines (its `respond:` line included) and the next's.
7. **The two-agent fixture:** made by the builder with its built `sliks tx`, by `facts export`, before its hand-off.
   Until then the checks use slice-012c's `Given the store holds these messages:`, which stays a sentence of the
   contract; the fixture is a convenience, never the only way a case is set up. **Never for `tx`'s own cases** (cl-rp1, msg 152,
   1): TX-01 to TX-10 and TRIP-01 set up by that sentence or the steps' own `tx` runs, since state made by the code
   under test agrees with it.
8. **TX-05:** real processes of the binary on one scratch store, the processes and sends each generated (2 to 4, 1 to
   5), few runs; a property test that runs processes, in the property set, **its timeout set for the full check's load**
   (cl-rp1, msg 152).
9. **A store with no JSON store:** `tx` writes its rows and no page, and its path line is left out; never refused.
   `rx` renders each page's text from the rows, writing nothing.

10. **`rx`'s page text, refined** (cl-rv1, msg 246, 1): each page's text up to and including its `## To` list, so
    without the page's last two lines, the blank line and `SLIK_GENERATED` (`Rendered by dalbo from the store's day
    logs…`, `pages/templates/sliks.ts`), which is the file's note, not the message's, and untrue where no page is kept.
    So `rx` prints the same on every set.
11. **The closing line** (msg 246, 2): a blank line between the last message and `respond to each request, do what they
    ask, send on what follows`.
12. **An empty `DALBO_CLANKER` is unset** (msg 245, 2), as an empty `DALBO_AUTHOR` is: `--self` and the hook read it so,
    and POLL-02's and POLL-08's "no `DALBO_CLANKER`" is the empty value in a scenario, the runner clearing it as it clears
    `DALBO_AUTHOR`.

13. **`--changed`'s order** (msg 247, 1): oldest first, across all the agent's slices.
14. **OWED-03's `adds` and `corrects`** (msg 247, 2): `sliks tx` makes neither, so that half is **OWED-07**, a unit case,
    the build's; OWED-03 keeps the `re` that answers and the answer given unseen.
15. **`owed`'s response** (msg 247, 3): `; accepted`, `; questioned`, or `; questioned: <reason>`, as `receipts` words
    them; a declined request isn't owed.
16. **`--self` with `DALBO_CLANKER` unset or empty** (msg 247, 4; the design's gap): refused, exit 2, nothing written,
    a new code beside `AUTHOR_REQUIRED`, for every command taking `--self`, now and to come (devalbo: "shouldn't
    exception happen in any case, not just poll?"; the catalog's rule for `--self`):
    ```text
    dalbo: CLANKER_REQUIRED: --self needs DALBO_CLANKER, and it isn't set
      start the session as yourself: DALBO_CLANKER=<you> claude
    ```
    The hook never reaches it: unset, it lets the prompt through first (POLL-08).
17. **`poll`'s layout** (msg 247, 5): one blank line between blocks, the `--self is …` line being a block, and each part
    its heading then its lines; none after the last. With nothing to do, `--self`'s line and the one line, no blank
    between, as the idle pong (R13).
18. **SINCE-01's boundary** (msg 247, 6): a row at the run's exact `startedAt`, shown (`>=`), is **SINCE-03**, a unit case
    on `sinceOf`'s use, the build's; SINCE-01 holds a pending look counting and a refused one not.

19. **`--about <reference>`** (cl-vk7, msg 222; devalbo, 2026-12-21: "build --about for slices and messages only and
    leave a note in 27 about how we resolved this"): a slice id or a message's `<writer>/<N>`, writing a `slikHighlighted`
    of the whole message about it, with the message's rows, all or none (the guide's short and full forms,
    `said-about-rows.md`). Refused with the `SLIK_NOT_FOUND` step of the order (4): a slice the store hasn't,
    `SLICE_NOT_FOUND`; a message it hasn't, `SLIK_NOT_FOUND`; anything else, `REFERENCE_NOT_YET`, `label`'s code, its words
    saying item 27 brings other references. **TX-11.**
20. **The text's two limits** (msg 222): a typed text over 8,000 characters is `COMMAND_TOO_LONG`, as every command
    line is, so `TEXT_TOO_LONG` is reached by `--file`; a `--file` that isn't there is `TEXT_REQUIRED`, `no text: no file
    at <path>`. Both as built.

21. **`--about`'s row** (cl-rv1, msg 248; as cl-vk7 built it, msg 223): a `slikHighlighted` for each message sent,
    `highlightedText` null (the whole message), about the slice's `sliceAdded` row (`aboutKind` `sliceAdded`, `aboutId`
    its id) or the message's `slikWritten` row, as `ROW_KINDS` reads them.
22. **`DALBO_CLANKER` unset, not only empty** (msg 248, 16): the scenarios' runner always sets it, so unset is
    **CLANKER-01**, a unit case, the build's.

23. **"The runner" is the author** (cl-rp1, msg 158, from slice-012e's Design 3): `AGENT_NOT_YOU`, `rx`'s and `poll`'s,
    compares the name with the run's author (`--author`, or `DALBO_AUTHOR`), never with `DALBO_CLANKER`, which only
    `--self` reads. So `sliks rx devalbo --author devalbo` in devalbo's terminal, `DALBO_CLANKER` unset, marks devalbo's
    messages seen, devalbo's act. **RX-07.**

24. **`rx`'s words, as cl-vk7 built them** (msg 224), taken whole:
    - `AGENT_REQUIRED`, neither given: `dalbo: AGENT_REQUIRED: sliks rx needs an agent: name one, or --self`, then
      `  did you mean: dalbo sliks rx --self`.
    - `AGENT_NOT_YOU`: `dalbo: AGENT_NOT_YOU: <agent> isn't who's running this: you're <author>`, then `  did you
      mean: dalbo sliks rx <author>`.
    - `--self is <agent>, from DALBO_CLANKER` and a blank line first, as `poll`'s (answer 17), before a refusal too.
    - `DALBO_CLANKER` not an agent's name: `dalbo: AGENT_INVALID: DALBO_CLANKER is <value>, not an agent's name`, then
      `  start the session as yourself: DALBO_CLANKER=<you> claude`. **CLANKER-02**, a unit case, cl-vk7's.
    - An agent and `--self` both: a usage error, exit 2.
    - The order: `AGENT_REQUIRED`, `CLANKER_REQUIRED`, `AGENT_INVALID` before the store opens; `AUTHOR_REQUIRED`; then
      `AGENT_NOT_YOU` under the held write. `poll`, `owed`, `receipts` and `slices --changed` the same, their own
      names in the words.

25. **No blank line before a refusal** (cl-vk7, msg 225, correcting answer 24's misreading of msg 224): `--self is …`
    then the refusal right under it; the blank line comes only before what a run shows.
26. **`slices --changed`'s usage** (msg 225, 1): `dalbo slices [--state STATE] [--owner AGENT] [--changed] [(AGENT |
    --self)]`, `--changed` a flag, the agent beside it as `rx` takes it, so `slices --changed <agent>|--self` is typed as
    designed. `--changed` with neither, `AGENT_REQUIRED`; an agent or `--self` without `--changed`, or `--changed` with
    `--state` or `--owner`, a usage error, exit 2.
27. **`--self` must be the signer** (msg 225, 2; devalbo, 2026-12-21: "Refuse the mismatch (Recommended)"): every
    command taking `--self` refuses it `AGENT_NOT_YOU` when `DALBO_CLANKER` isn't the run's author, since `--self` means
    whoever runs it and a look is kept by its author. No schema change. **SELF-01**, a scenario, cl-rv1's.
28. **A reader who answered without a `slikSeen`** (msg 225, 3): `  <reader> hasn't seen your <N>[; <response>][;
    answered by msg <M>]`, as built.
29. **`poll`'s looks** join `since` at part 6, as Design 6 has it (msg 225, 4).

30. **The hook's author is the session's `DALBO_AUTHOR`, no fallback** (cl-rp1, msgs 159 and 160; devalbo, 2026-12-21:
    "no... it should be set"): sessions start with both variables, so the hook inherits both. With `DALBO_AUTHOR`
    unset, the hook lets the prompt through, as with `DALBO_CLANKER` unset. **POLL-08c**, cl-vk7's unit case with the
    hook's others.

31. **`slices --changed`'s words as built** (cl-vk7, msg 226), in place of answer 26's usage line: Optique draws
    `dalbo slices [--state STATE] [--owner AGENT] [--author AGENT] [--relay URL] [--changed [(AGENT | --self)]]`. An
    agent without `--changed`: ``dalbo: Required flag `--changed` is missing.`` and the usage; with `--state` or
    `--owner`: ``dalbo: `--changed` lists changes, never with a filter``, then the usage; each exit 2. Its lines,
    `  <slice>: <change> by <author> at <time> UTC`, oldest first, `by no one signed` for a row without an author, or
    `no change to your slices`.

32. **Answer 31's remainders** (cl-rv1, msg 254): `--self` without `--changed` is refused as an agent is, Optique's
    `Required flag` error, exit 2. `by no one signed` is **CHG-05**, a unit case, cl-vk7's, since a scenario can't
    write a row without an author.

33. **A request new in this poll is under `## new` alone** (cl-vk7's review, msg 229, 4): owed is "seen and not
    answered", and `poll`'s seen marks are written after all four parts are shown, so a request first shown in this
    poll is under `## new` with its `respond:` line, and under `## owed` from the next poll on (POLL-06), never twice in
    one answer; OWED-06 the same for `rx`. POLL-01 drops its `## owed` line for it.

**E1, a request's round trip:** taken, TRIP-01.

**cl-vk7's, msg 215:**

1. **A `--check` run in `commandRan`:** (a), `since` reads a `poll` run's `commandTyped` through `poll`'s own parser
   and skips one with `--check`. Nothing new stored; the parser is the one that ran it. **A `commandTyped` that doesn't
   parse** (an older dalbo's line, or one the scrubber changed) **counts as no look**, so news is shown again, never
   hidden (cl-rp1, msg 152, 2); a unit case, POLL-10.
2. **The hook's settings entry before slice-012f:** (a), written as a file the switch-over puts in place
   (`packages/dalbo/skills/dalbo-work/poll-hook.settings.json`), as the Done when's "written for slice-012f's switch-over
   to turn on" meant; nothing in `.claude/settings.json` till then.
3. **Whether a block leaves the model idle:** devalbo's look, in a real session, at slice-012f's switch-over, when the
   hook is turned on; asked of devalbo.
4. **Found beyond the design, taken:** the hook prints nothing when it lets a prompt through (stdout at 0 reaches the
   model); `suppressOriginalPrompt` set on a block; the `timeout` given explicitly, 10 seconds, **a hook that times out letting the prompt through** (cl-rp1, msg 152; a
   POLL-08 case); workspace trust said
   in the switch-over's steps.
5. **`--changed`'s note** (msg 221): (a), a `note: <text>` line of its own after the set it came with, once a write; a
   state and an owner set together, with a note, three lines. Each line says one thing.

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
- **2026-12-20:** cl-rp1's round 3 (msg 134) and devalbo's ten answers in it: direct or group by `--to`'s count, a
  group never a request, `--asks` to several; the refusals in order, `ASKS_NOBODY` and `LABEL_NOT_AT_ENTRY` new,
  `--label` the four alone (round 2's second word undone, by devalbo); `--supersedes` for `--replaces`; one response;
  `poll`'s seen marks after all four; cases TX-09, TX-10, OWED-05, OWED-06, POLL-03, REC-03 added, TX-06, TX-08,
  OWED-03, OWED-04 rewritten.
- **2026-12-20:** cl-rp1's approval (msg 137), its nits: the fixture's "one superseded"; the `has said` step's why given
  as `--reason`, its words 012c's as built.
- **2026-12-21:** cl-rv1's nine questions (msg 239) and cl-vk7's three (msg 215) answered under "Answered at the
  build"; TRIP-01 added, cl-rv1's E1. For cl-rp1's read (cl-albo1 msg 553).
- **2026-12-21:** cl-rp1's read of the answers (msg 152), approved, two added: the fixture never for `tx`'s own cases; a
  `commandTyped` that doesn't parse counts as no look, POLL-10; TX-05's timeout; a timed-out hook lets the prompt
  through.
- **2026-12-21:** cl-rp1's question (msg 154): the seen marks name only the messages printed, by id; one written mid-run
  left unseen; RX-06, a unit case, the build's.
- **2026-12-21:** cl-rv1's question (msg 245): `Given <agent> has run "<command>"`, the sentence a request is sent by,
  as the steps' own `tx` runs that answer 7 names.
- **2026-12-21:** cl-rv1's 10 to 12 (msgs 245, 246) and cl-vk7's 5 (msg 221) answered.
- **2026-12-21:** cl-rv1's six (msg 247), answers 13 to 18: OWED-07 and SINCE-03, unit cases; `CLANKER_REQUIRED` new, POLL-11.
- **2026-12-21:** cl-vk7's msg 222: `--about` for slices and messages (devalbo's answer), TX-11; the text's two limits.
- **2026-12-21:** answers 21 and 22 (cl-rv1 msg 248): `--about`'s row as built; CLANKER-01.
- **2026-12-21:** answer 23 (cl-rp1 msg 158): the runner is the author; RX-07.
- **2026-12-21:** answer 24 (cl-vk7 msg 224): `rx`'s words as built, the order; CLANKER-02.
- **2026-12-21:** answers 25 to 29 (cl-vk7 msg 225); 27 devalbo's; SELF-01.
- **2026-12-21:** answer 30 (cl-rp1 msgs 159, 160; devalbo): the hook's author, no fallback; POLL-08c.
- **2026-12-21:** answer 31 (cl-vk7 msg 226): `slices --changed`'s words as built.
- **2026-12-21:** answer 32 (cl-rv1 msg 254): `--self` without `--changed`; CHG-05.
- **2026-12-21:** answer 33 (cl-vk7 msg 229): a request new in this poll under `## new` alone.
