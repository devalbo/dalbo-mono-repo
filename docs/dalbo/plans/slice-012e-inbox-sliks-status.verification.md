# slice-012e: the verification

Template: verification, version 8, as on `records` at the start. Written by cl-rv1, the verifier, apart from the build
(planning.md 2), from the design alone: the plan and `.contract.md` beside it at `dcc8898e`, the contract in its fuller form (msg
597), with its "Answered before the start" 1 to 8 (msg 592) and Design 0 (msg 595). Reviewer: cl-vk7.

**State: written 2026-12-21 at `1286a8ec`; brought to the contract at `eef6f3ce` the same day (merged `952c3726`), its
answers 9 to 16 and the contract as code (msgs 598, 600, 601, 603). My questions Q1 to Q5 are its answers 9 to 13;
Q6 and Q7 (msg 262) are answered at `752f67bb` (msg 605), with answer 17; merged, `dec5be5b`. cl-vk7's review (rounds
1 and 2) taken in. I test through what's exposed alone (msg 600).**

## The tests already in the area, read

At `1286a8ec`, slice-012d's candidate:

- **Leveraged as they are:**
  - `sliks-tx.feature`'s TX-07b and TX-07c: `tx`'s `BOX_NOT_IMPORTED` on the JSON set, a message file in the writer's
    box with no row, and the pages `pages render` writes, which never count. IMP-01 takes their form for the reads.
  - `sliks-rx.feature`, `sliks-owed.feature`, `sliks-receipts.feature`, `slices-changed.feature`, `poll.feature`: what
    `newSliks`, `owed` and the `since`s are, case by case. 012e's reads count by them, so its cases check the counting
    and the words, never the rules again. RX-07 is how devalbo's own marks are made ("reads through a clanker").
  - The steps, each as the contract's table means it. Past the table I use, as slice-012d built them: `Given <agent>
    has been refused "<command>"`, `When I run "<command>"`, `Then it doesn't say "…"`, `Then its first line is "…"`,
    `Then it refuses, <CODE>, naming <thing>`, `Then the stores hold <n> <kind> facts` and `Then <agent> has(n't) seen
    <writer>/<N>`. **The one new step is mine** (the contract's table): `Given slice <slice> is owned by <agent>`,
    through `slice add --owner`, its body written in place in `steps/sliks/contractSteps.ts`. IMP-01's box file is
    `Given the page <path> holds:`, as TX-07b's (answer, msg 598), no new step.
  - `facts-import.feature`: messages with `--supersedes` and `re` set up by rows, for SLIKS-02 and 06.
- **Extended:**
  - `poll.feature`: POLL-11's two refusals, their advice's line naming both variables (CLANKER-03); the Rule "The hook,
    as Claude Code runs it" gains HOOK-06, and IMP-01's hook case.
  - `sliks-tx.feature`: none of its cases change, but each `rx`, `owed`, `receipts` and `poll` gains IMP-01's case
    beside TX-07b, in its own feature.
  - `common.feature`: ALL-31's form, a command's `--help` exact, for `inbox`, `sliks` and `status`.
- **Replaced:** none. No test holds a bare `sliks` as a usage error today (searched `docs/dalbo/features` and
  `packages/dalbo/tests` for `runs "pnpm dalbo sliks"` with nothing after); SLIKS-01 holds what it becomes.
- **To read at the build:** every case printing `CLANKER_REQUIRED`'s advice (`grep -rn "DALBO_CLANKER=<you>"`): today
  POLL-11 alone, and the unit cases under `tests/unit/sliks/`, which are the build's.

## What's new, and where it's tested

| What the design adds or changes                                          | Covered already, by     | Where it's best tested, and why                                                                 |
| ------------------------------------------------------------------------ | ----------------------- | ----------------------------------------------------------------------------------------------- |
| the reads refuse a box not imported (D0)                                 | TX-07b, `tx` alone      | scenarios, IMP-01, one a command, `@json-store`: boxes are files only under a JSON root (A9)    |
| the hook lets a refused read through (D0)                                | HOOK-01b, exit 2        | scenario, IMP-01's hook case: a box not imported, the prompt through                            |
| `CLANKER_REQUIRED`'s advice, both variables (D0)                         | POLL-11, one variable   | scenario, POLL-11 extended (CLANKER-03), both its refusals (A10)                                |
| a hook block for `/dalbo poll <name>`: the poll as typed (D0, A14)       | HOOK-02, `--self` only  | scenario, HOOK-06                                                                               |
| `inbox --unread`: a line an agent, count and oldest (D1)                 | none                    | scenarios, INBOX-01: two agents, byte order, ties for the oldest (answer 8)                     |
| a bare `inbox`, a usage error naming `--unread` (D1)                     | none                    | scenario, INBOX-02, its first line                                                              |
| `sliks`: every message, oldest first, the addressees' lines (D2)         | none                    | scenarios, SLIKS-01, every set                                                                  |
| the addressee's line: seen, response, answers, unseen answered (A4, A17) | none                    | scenarios, SLIKS-02, an Outline, one row a state, `not seen; answered by …` one (cl-vk7's 2)    |
| `--from`, `--to`, both, one agent both ways (D2, answers 1 and 6)        | none                    | scenarios, SLIKS-03                                                                             |
| `--unseen`, `--owed`, both, and without `--to` (D2, answer 5)            | `rx`, `owed`, their own | scenarios, SLIKS-04: the same messages `poll --check` and `owed` list                           |
| `no messages`; `--self` not a name (D2, answer 1)                        | none                    | scenarios, SLIKS-05                                                                             |
| supersedes, both ways, in order with `(request)` (D2, answer 3)          | none                    | scenario, SLIKS-06                                                                              |
| `status`: a line an agent, counts, the stub's words (D3)                 | none                    | scenarios, STATUS-01, the words exact                                                           |
| an owner with no messages; `--agent`; unknown; `no agents yet` (D3, 7)   | none                    | scenarios, STATUS-02, with the one new step, `Given slice <slice> is owned by <agent>`          |
| reads write nothing, move no `since` (D4)                                | POLL-09's form          | scenario, READ-01: the three, then `receipts` and `slices --changed` finding their news unmoved |
| `agentsOf`, `unread`, `listed`, `standing` to their schemas (D5)         | none                    | the build's unit tests, IF-02; read at the sign-off                                             |
| each command's `--help` (D7, the catalog first)                          | ALL-31's form           | scenarios, one each, exact, against the catalog's entry                                         |

## Holes in the existing tests

None found yet. To look at again once the build names its files: whether the unit cases of 012d's reads (`rx`, `owed`,
`receipts`, `poll`) still reach every branch once each checks the boxes first, which the build's coverage shows.

## Acceptance criteria

Each of the plan's "Done when", by the cases above: `inbox --unread` (INBOX-01, 02), `sliks` (SLIKS-01 to 06),
`status` (STATUS-01, 02), Design 0 (IMP-01, CLANKER-03, HOOK-06), writing nothing (READ-01), the contract held (every
case built, each seen failing first), the docs (H2). Coverage at 100% is the build's, read at the sign-off.

## Unit coverage, and the kinds past it

The build brings `packages/dalbo`'s unit tests to 100% of what it adds and changes. The contract's unit case, IF-02,
is the build's; I read it at the sign-off against its row and put a fault into each of `agentsOf`, `unread`, `listed`
and `standing` to see it caught. `boxesRefusal` is behind a port, so IMP-01's scenarios hold it, each read's. Past it:

- **Integration (the scenarios):** every case of kind scenario, in `docs/dalbo/features/`, one feature a command:
  `inbox.feature`, `sliks.feature` (the list; `sliks-tx` and the rest keep theirs) and `status.feature`. Design 0's
  cases go where the command they change is: IMP-01 a case in each read's feature, CLANKER-03 and HOOK-06 in
  `poll.feature`. READ-01 in `sliks.feature`, as an Outline over the three. **Each runs on every set**, but IMP-01's,
  which are `@json-store`: a box is files, and only a JSON root has them. `@json-store` runs in the `jsonl-fs` set
  and the trio's (`parity`), so the trio's box check is run too (cl-vk7's review, 5).
  - **Times:** `<time>` in the header form. A `Given the store holds these messages:` row sets it, and is matched
    exactly; one the store sets is matched by its form (`… UTC`), as 012d's are.
  - **devalbo among the agents** (D3): STATUS-01's rows name devalbo as an addressee, and RX-07's `When I run "… sliks
    rx devalbo --author devalbo"` takes their count down, as devalbo's own act.
- **Property:** none. Each read is a count or a list over `newSliks` and `owed`, whose rules 012d's cases hold; the
  orders (answer 8) are a sort, shown by INBOX-01's tie and SLIKS-01's three messages.
- **Conformance, browser, repo:** none. No new format crosses a boundary; the query functions keep to web APIs, which
  the lint holds.
- **e2e: STATUS-03, devalbo's look round, as devalbo and a clanker would run it:**
  1. cl-vk7 sends cl-rv1 a request, and devalbo a message for the record;
  2. devalbo runs `inbox --unread`: two lines, cl-rv1 and devalbo, one each;
  3. a clanker runs `sliks --to devalbo --unseen`, then devalbo runs `sliks rx devalbo --author devalbo`;
  4. cl-rv1 polls and labels the request `accepted`;
  5. `status` reads cl-rv1 `0 unseen, 1 owed`, cl-vk7 and devalbo `0 unseen, 0 owed`, three lines, cl-vk7 the
     writer (cl-vk7's review, 3); `sliks` shows the request seen by cl-rv1, accepted, and the message seen by devalbo;
  6. cl-rv1 answers; `status` reads `0 owed`, and `sliks` names the answer.

  No server, so it's a scenario on every set.

- **Misbehaviour:** each refusal in the contract, `AGENT_REQUIRED` (SLIKS-04), the usage errors (INBOX-02, SLIKS-05)
  and `BOX_NOT_IMPORTED` (IMP-01), each checked to write nothing.
- **Things at once, and kills:** none. The reads write nothing, so there's nothing to race or leave half done.

## The schemas (the unit tests')

`unreadSchema`, `listedSchema` and `standingSchema`, and `agentsOf`'s list (D5, IF-02): the build's. Their refusals
of a count under 1 (`unread`) or 0 (`standing`) too.

## Design 0 (the scenarios)

- **IMP-01,** for each of `sliks rx`, `sliks owed`, `sliks receipts`, `poll`, `inbox --unread`, `sliks` and `status`:
  `Given the page sliks/messages/by-cl-vk7/msg-7.md holds:`, then the read is refused `BOX_NOT_IMPORTED`, naming
  cl-vk7 and the file, exit 2, nothing marked seen. The box is another agent's than the reader's, since every box is
  looked in (A9). Two boxes each with files with no row: the first agent by byte order named, its lowest `N` (A9).
  Once `pages render` has run, as TX-07c, taken: a page with its row never counts. With `--self`, `--self is …`
  first, the refusal right under it (A11). After the agent's refusals: `poll cl-vk7` by cl-rv1 with a box not
  imported is refused `AGENT_NOT_YOU`, not `BOX_NOT_IMPORTED` (the refusals table). The hook's case: the same box, `/dalbo poll
  --self` submitted, the prompt through.
- **CLANKER-03:** POLL-11's two rows, `CLANKER_REQUIRED` with and without `--exit-code`, print `start the session as
  yourself: DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude` (A10). **A third row, `AGENT_INVALID`**, `DALBO_CLANKER`
  set to a word that isn't an agent's name, its first line `dalbo: AGENT_INVALID: DALBO_CLANKER is <value>, not an
  agent's name`, then the same advice (cl-vk7's review, 1).
- **HOOK-06:** `Given cl-rv1 has run sliks rx`, then `/dalbo poll cl-rv1` submitted: blocked, showing `nothing new for
  cl-rv1 since cl-vk7/181` alone, since the hook runs the poll as typed (A14). **HOOK-06b,** typed `/dalbo ping
  cl-rv1`: the same line, then `ping is poll's old name, being retired` (cl-vk7's review, 4).

## The commands

- **Each `--help`** exact, as ALL-31's, matching the catalog's entry word for word (Design 7).
- **Each example run** in the contract's "What each command prints", as a scenario printing it exactly. `status`'s
  layout: two spaces after the name, never padded (A12), held with names of two lengths. `nobody` has no `status` or
  `inbox --unread` line (A13). `status --agent` for a name the rows don't have: its zero line (A7, A16).
- **Each refusal:** `it refuses, <CODE>, naming <thing>`, and nothing written.
- **The usage errors:** a bare `inbox` and `sliks --to --self`, exit 2, their first line alone, never the tree (as
  RX-05c).

## By hand, once

- **H1, the plan's Timings:** `status` and `sliks` on a scratch store holding 1,200 messages (slice-012f's size), from
  `DALBO_TIMINGS=1`, against reading the boxes by hand (`by-hand.md`'s polls). Made by `facts import` of rows, never a
  copy of the shared store.
- **H1b, the box check's cost** (the risk cl-vk7's plan asks of me): on a scratch JSON store with 1,200 messages as
  files in their boxes, each with its row, each of the seven reads timed by `DALBO_TIMINGS=1`, against `poll` at `main`
  without the check.
- **H2, the docs, read against the build:**
  - the catalog: `inbox`'s tree line and row, `--for` and `--all` gone; `sliks`' line; `status`'s row saying what's
    stubbed;
  - `.claude/commands/dalbo.md`'s rule 4, and its by-hand line at 1 (cl-ops1's, at the land);
  - the package's README; `concepts.md`'s View naming `status` the first.

## What it changes that it didn't say

To be found at the sign-off, by reading the whole change against the plan's "Affects". What I'll look for:

- a bare `sliks` no longer a usage error, now a list (said, SLIKS-01);
- `rx`, `owed`, `receipts` and `poll` refusing on the JSON set where they answered before (said, Design 0), and
  whether any other command does, unsaid;
- POLL-11's advice changed, and any test or doc quoting it;
- `sliks --help` changed by the list's options;
- nothing in `.claude/settings.json`.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once, run alone in each set it runs in
  and read to have run (Gherkin rule 14).
- **At the merge of the build:** every failure placed, its reason named; the run's
  output searched for `Ambiguous step` and `Undefined` by name.
- Nothing regressed: the search above, with what matched run; the head's `--quick`; the full check at the candidate.
- IF-02 read, a fault put in, caught.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, naming each run, in `slices/slice-012e/reviews/sign-off/by-cl-rv1.md` on `records`.

## Questions on the contract

Q1 to Q5 (msg 261) are the contract's answers 9 to 13; each check above names its answer as A9 and so on.

- **Q6 and Q7** (msg 262): answered at `752f67bb` (msg 605): `it says` as 012d built it, a stdout line, and IMP-01's
  row a `msg-<N>.md` with no row.

## What went differently from the plan, and why

1. **IMP-01 is one Outline in `poll.feature`, not a case in each read's feature:** the seven reads, and `poll
   --check`, share one set-up and one refusal, so one Rule holds them, with `--self` (IMP-01b), two boxes (IMP-01c)
   and the hook (IMP-01h) beside it.
2. **Two guards:** IMP-01d (rendered pages never count) and IMP-01e (`AGENT_NOT_YOU` before the box) pass
   before the build and must after; they can't be seen failing first, and are kept as guards, as TX-07c is.
3. **INBOX-01's tie by writer and number is the unit tests':** a table's messages are written a second apart, so no
   scenario can make two at one time without a step of its own; IF-02's `unread` holds the order.
4. **The `--help` pages wait for the catalog's entries** (part 1 of the build, on `records`): ALL-31's form for
   `inbox`, `sliks` and `status` is written from them once they're there.
5. **Each new case seen failing before the build at its own step:** run unmarked, each failed at its first `Then`
   (`inbox` 7, `sliks` 28, `status` 7, `poll` 16 on the JSON set), its set-up having run.
6. **No `@fails` marks** (devalbo, 2026-12-21: "i don't know that it makes sense to mark tests to fail until merged";
   "we know they're going to fail until reconciliation is complete"): written marked, then taken off before the
   hand-off. The branch's `pnpm check` fails on the checks waiting on the build, each named in the hand-off. The process
   docs say so now (`building.md` 1, `gherkin.md` rule 9, the verification template's rule 9, on `records`).
7. **TX-07d and ALL-32, added at the build's hand-off** (cl-albo1 msg 607): `tx` refused for another agent's box,
   which the build added past the contract (answer 9 applied to the write); and the three commands' pages, their usage
   and what each does from the guide's catalog, made exact at the merge from the build's pages.
8. **IMP-01f, added at the sign-off** (round 1, F3): with a fault in `boxesRefusal` that counted any writer's row of
   that number, every check passed; IMP-01f catches it.
9. **SLIKS-05c and STATUS-02e, added after the sign-off** (cl-albo1 msg 614, the contract's answer 19): `nobody` isn't
   an agent's name, so `sliks --to nobody`, `--from nobody` and `status --agent nobody` are refused `VALUE_INVALID`, with
   a note to nobody held. Each was seen failing at its first `Then` on `4dbbf4b6`, exit 0 there, in every set.
