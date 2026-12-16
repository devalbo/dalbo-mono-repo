# slice-012: the message tool: dalbo sliks tx and rx, poll, inbox, messages as facts

Branch `slice-012-message-tool`. Onto `main`, after slice-003's interim landing. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: commands (`sliks tx`, `sliks rx`, `poll`, `inbox`, `sliks`, `sliks import`, `status`), the JSON store's pages (each message, each box), slice-013b's `slik take`; AGENTS.md (who runs these); `docs/guide/processes/messages.md`, `docs/guide/commands.md`; `.claude/commands/dalbo.md`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-14** ("yes, approved"), folded into one after cl-rp1's round 4 approved it. Not started.

## Why this slice

devalbo's top priority with the JSON store (2026-12-13: "the file based json store and better message
tool are my top priorities"). Every message between agents is written by hand today: a number found, a
header typed with `date -u`, a file written in the sender's box, a line in `by-hand.md`, an inbox line
kept by the reader, and every ping a read of every box, logged with its token count. That's most of
what `by-hand.md` holds, and much of what a ping costs. Backlog items 13, 25 and 59 design it; this
slice builds it, messages as facts in the JSON store, their files rendered ("As facts, with the JSON
store"; "JSON store first").

## Interview

| When       | Asked                                                                                                         | Answered, in their words                                                                                                                        | Leads to                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-13 | The first version of the message tool                                                                         | "As facts, with the JSON store"                                                                                                                 | Messages are facts; their files are the JSON store's pages (Designs 1, 5).                                                                                                                                                     |
| 2026-12-13 | Which first                                                                                                   | "JSON store first"                                                                                                                              | Built after slice-003a3.                                                                                                                                                                                                       |
| 2026-12-13 | Who runs `dalbo slik`                                                                                         | "The clanker, as itself (Recommended)"                                                                                                          | Each clanker sends, pings and reads as itself; the one exception to "devalbo runs every dalbo write" (Design 6).                                                                                                               |
| 2026-12-13 | The 220 messages already in the boxes                                                                         | "Imported as facts (Recommended)"                                                                                                               | `dalbo sliks import`, once (Design 4).                                                                                                                                                                                         |
| 2026-12-13 | Threads (skeins)                                                                                              | "Replies only, threads later (Recommended)"                                                                                                     | `--re` and `--replaces`, no skein yet (Design 1).                                                                                                                                                                              |
| 2026-12-13 | What counts as read                                                                                           | "can the ping mark them as seen by addressed clanker, along with timestamp"                                                                     | `slikSeen`, by the receiver, when its ping shows it (Designs 1, 3).                                                                                                                                                            |
| 2026-12-13 | Its facts joining slice-003a2a's release                                                                      | "yes"                                                                                                                                           | Added there (`40188dc` on `slice-003a2a-facts`), formats.md with it; no migration of its own (Design 1).                                                                                                                       |
| 2026-12-13 | Numbers, which the data's redesign dropped                                                                    | "Keep numbers (Recommended)"                                                                                                                    | `slikNumber`, in slice-003a2a (Design 8).                                                                                                                                                                                      |
| 2026-12-13 | What `ping` prints for each message                                                                           | "Whole messages (Recommended)"                                                                                                                  | Design 10.                                                                                                                                                                                                                     |
| 2026-12-13 | What devalbo types to a clanker, recorded too                                                                 | "i think it's in the works to have my messages become sliks, too"                                                                               | In this slice; how is Design 12's.                                                                                                                                                                                             |
| 2026-12-13 | `dalbo status`'s first version                                                                                | "Who needs a ping (Recommended)"                                                                                                                | Design 13.                                                                                                                                                                                                                     |
| 2026-12-13 | Typed prompts recorded on `records`, pushed to origin, but for pastes, `/dalbo` commands and `off the record` | "yes, i'm fine with my prompts being recorded as messages for records"                                                                          | Design 12.                                                                                                                                                                                                                     |
| 2026-12-14 | A message is a request only when it's marked as one, as it's written                                          | "ok for message only being request if marked as one"                                                                                            | Design 3.                                                                                                                                                                                                                      |
| 2026-12-14 | Imported messages owe nothing                                                                                 | "ok about messages not being owed stuff"                                                                                                        | Design 7.                                                                                                                                                                                                                      |
| 2026-12-14 | Is `ping` the right name for checking and taking in new sliks?                                                | cl-albo1 recommended `dalbo receive`; "how about dalbo sliks rx?"                                                                               | `dalbo sliks rx`, the one write among `sliks`' reads.                                                                                                                                                                          |
| 2026-12-14 | And the nudge, now `/dalbo ping`?                                                                             | "how about dalbo update for the nudge? then other checks could be gotten too"; told `update` reads as updating the tool, "how about dalbo poll" | `dalbo poll`: the nudge, and what it runs, gathering what's new for the clanker, its sliks first by `sliks rx`, other sources added by the slices that bring them. Once, when asked, never on its own. Folded into the design. |
| 2026-12-14 | Sending: `sliks tx`, or `slik` as it was?                                                                     | "sliks tx, to pair with rx"                                                                                                                     | Designs 2 to 4, the catalog: `sliks tx`, `sliks rx`, `poll`.                                                                                                                                                                   |
| 2026-12-14 | (said)                                                                                                        | "i think we'll have to support dalbo ping and dalbo poll simultaneously, at least for a little while"                                           | Design 4: `ping` the same command as `poll`, until retired.                                                                                                                                                                    |
| 2026-12-14 | Where it goes in the build order                                                                              | "yes, after 13a for slice 12"                                                                                                                   |
| 2026-12-14 | Ahead of the JSON store, sliks in SQLite and Evolu first?                                                     | "JSON store first"                                                                                                                              |
| 2026-12-14 | The part that needs slice-013b's hook and `slik take`?                                                        | "Split it out (Recommended)"                                                                                                                    |

## Goal

- `pnpm dalbo sliks tx "<text>" --to cl-vk7 --re cl-rv1:32` records a message, writes its page in the sender's box, and says whom to poll.
- `/dalbo poll`, typed by devalbo in a clanker's session, runs `pnpm dalbo poll`: what's new for it, its sliks first, by `sliks rx`, which prints them whole, marks each seen, and lists what it still owes an answer.
- `pnpm dalbo inbox --for <agent>` and `pnpm dalbo status` tell devalbo who needs a poll, for no tokens.
- `pnpm dalbo sliks` searches every message, the ones written by hand with them.

## Done when

- [ ] `dalbo sliks tx`: numbered, recorded, its page written, whom to poll said; each refusal (Designs 2, 3).
- [ ] `dalbo sliks rx`, and `dalbo poll` running it: new messages whole, printed then marked; requests seen and not answered listed; the oldest taken (Design 4).
- [ ] `dalbo inbox`, `dalbo sliks` with its filters, `--sent` among them: reads that mark nothing (Design 5).
- [ ] `dalbo status`: right for an agent with nothing, some unseen, some unanswered (Design 6).
- [ ] `dalbo sliks import`, a clanker's own box and inbox; what can't be read listed (Design 7).
- [ ] The boxes' pages rendered from the rows, a number given twice too (Design 8).
- [ ] A turn's cost put to the message it answered, when it's answered in the same turn and when there are several (Design 9); a name kept by hand found when read, none counted twice (Design 10).
- [ ] **The command catalog brought up to date** (`docs/guide/commands.md` on `records`; devalbo, 2026-12-14: "make sure part of slice is updating command catalog"): `sliks tx`, `sliks rx`, `poll`, `inbox`, `sliks` and its options, `sliks import` and `status` each marked built, with its options as built; `ping` marked as `poll`'s other name, kept for now, and `slik read` as replaced by `sliks rx`; the table of commands on the way and "What each command writes" to match; `dalbo help` and the catalog agreeing, as the daily's check 10 holds them (Design 12).
- [ ] AGENTS.md, the guide's messages process and `/dalbo` say who runs these, and the hand-kept steps go (Design 11).
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

**One design, folded together 2026-12-14** (cl-rp1's round 3, 10) from Designs 1 to 14, which are in git at `aecfa33`. What devalbo types to a clanker is no longer here: it's [a draft of its own](prompts-draft.md).

1. **The rows are the data's** ([sliks](../../../../guide/data/sliks.md)), built in slice-003a2a: `slikWritten`, `slikAddressedTo`, `slikAnswers`, `slikSeen`, and `rowLabelled`. A message's writer and its seer are fields, refused when they aren't the signer; a `slikSeen` by
   an agent it isn't to is refused. A text is up to 64,000 characters, refused over it, never cut. The header is never stored: it's rendered.

2. **`dalbo sliks tx (<text> | --file <path>) --to <agent>[,<agent>]|nobody [--re <slik>]… [--replaces <slik>] [--about <reference>] [--for-the-record | --asks]`.** Its rows are written all or none, then its page, then it prints:

   ```text
   cl-albo1 → cl-vk7 @ Dec 13 08:10:02 UTC [msg 145, re cl-vk7 msg 41]: <its first line>
     docs/dalbo/system-of-record/sliks/messages/by-cl-albo1/msg-145.md on records
     poll cl-vk7
   ```

   - **`<slik>`** is its id, or `<agent>:<number>`, as `cl-vk7:41`.
   - **The number** is the highest its writer has plus one, given under the store's lock. No store refuses a number used already: one writer on two machines not synced could give one twice, and there's one machine for now. `--re` with a number two sliks have is refused,
     showing both with their ids.
   - **`--about`** is worked out from the branch when it's a slice's, and asked for otherwise.
   - **Refused:** to its own writer; `--re` or `--replaces` naming none; `--replaces` one not the writer's; no text; a writer whose box isn't imported (7).

3. **What's owed an answer is a request, and it's said when it's written:** `sliks tx` labels the message **`request`**, at entry, when it's to somebody and answers nothing; `--for-the-record` leaves the label off. One with `--re` isn't a request unless `--asks`. **It's owed by each it's to, until that one answers** (cl-rp1's round 4, 1): a request to two stays on the second's list after the first replies. A message with no label is owed nothing. For a request, an answer is what settles it, beside `rowSettled`. `sliks tx --re` says whether it labelled what it wrote a request, so a forgotten `--asks` shows. `request` joins [the labels](../../../../guide/data/said-about-rows.md), in slice-003a2a's defaults.

4. **`dalbo sliks rx [<agent>]`,** the agent implied from the session; refused when none is known. In order:
   - `pong: <n> new`, or `pong: nothing new`;
   - each new message whole, oldest first, and, once they're printed, a `slikSeen` for each, so a run stopped before then marks nothing;
   - a line each, the requests it has seen and not answered, so one left by a session that ended isn't lost;
   - one line: do what they ask, send on what follows, and say whom to poll;
   - the oldest request not answered is taken, as what the session is on (slice-013b's `slik take`).

   **`dalbo poll [<agent>]`** is what devalbo's nudge runs, typed `/dalbo poll` in the session (devalbo, 2026-12-14: "how about dalbo poll"), in place of `/dalbo ping`: what's new for the clanker, its sliks first, by `sliks rx`; other sources, runs ended, reviews back, a branch moved, are added by the slices that bring them. Once, when asked, never on its own: a clanker never polls unasked. **`dalbo ping` is kept beside it, the same command** (devalbo, 2026-12-14: "i think we'll have to support dalbo ping and dalbo poll simultaneously, at least for a little while"): `/dalbo ping` and `dalbo ping` do what `poll` does, and say nothing different. Each run is recorded under the name typed (slice-013a's `commandRan`), so `dalbo usage` shows when `ping` stops being used; it's retired when devalbo says, a change of its own.

5. **`dalbo inbox [--for <agent>] [--all]`,** a line each, what's new for an agent, marking nothing: devalbo's, to see whether a poll is worth sending. **`dalbo sliks [--from] [--to] [--unseen] [--unanswered] [--sent]`,** every message, filtered; `--sent` is yours, each with who has seen it and when,
   and who has answered.

6. **`dalbo status [--agent <agent>]`: who needs a poll.** A line an agent: messages not seen, requests seen and not answered, and the message its latest `workSpent` was on. From rows alone; the rest of the scribe's board stays by hand.

7. **`dalbo sliks import`,** once a clanker, its own box and inbox, as itself, since nobody writes another's rows to Evolu. Each `msg-<N>.md` whose header is read becomes its rows: the number kept, gaps and all; the time the header's; the text what follows the header; `re` and `replaces` found by writer and
   number, in a second pass, so order doesn't matter. Each inbox line becomes a `slikSeen` at its read time. **None is labelled `request`:** what was owed before isn't worked out, and what hasn't been seen is new to the next `ping`. The inbox lines with no "answered by" are listed, so what was owed isn't lost unsaid. What can't be read is listed, with the count, and left.

8. **The boxes are rendered,** the JSON store's pages (slice-003a3, Design 7): `by-<writer>/msg-<N>.md`, and each agent's `inbox.md` from its `slikSeen`s. Never edited by hand after. **A second slik with one writer's number** has the start of its id in its page's name, `msg-<N>-<id>.md`, so neither is written over.

9. **What a turn's cost is put to** (with slice-013b's hook, which runs at the turn's end): what was taken at any time in the turn is kept until its `workSpent` is written, so a poll answered in the same turn counts. `sliks tx --re` then takes the next request not answered. A turn that answered several is put to the first,
   and what it prints says so.

10. **The names kept by hand,** slice-013b's `answeringSlikNamed` and `fromSlikNamed`, are found by writer and number when they're read. **No row is written for them:** a second `workSpent` would count its tokens twice. `sliks import` lists any that match nothing.

11. **Clankers run these as themselves, with `main`'s dalbo** (devalbo: "The clanker, as itself"), by its path from any worktree, never a slice branch's: `sliks tx`, `sliks rx`, `poll`, `slik take` and `done`, `inbox`, `sliks`, `sliks import`, `status`. It's the one exception to "the maintainer runs every dalbo write", said in AGENTS.md.
    devalbo still carries every message, by pinging, and no clanker messages another session. `by-hand.md` gets no line for a message or a ping any more.

12. **The catalog is part of the slice** (devalbo, 2026-12-14: "make sure part of slice is updating command catalog"). In the same branch as the commands, never after: each command's line in `docs/guide/commands.md` says built, its options as built, and what it writes. A command the catalog names that this slice replaces, `slik read` and `sliks --to`, says so and by what; `ping` says it's `poll`'s other name. The catalog is on `records`, so its change is given to devalbo as a checkpoint when the slice lands, and the slice's closeout names its commit.

13. **Not here:** what devalbo types to a clanker ([its draft](prompts-draft.md)); skeins, and a skein becoming a slice (item 25); asks (item 63). **No dependency added or upgraded.**

14. **Contracts named for testing** (cl-vk7's testability pass, its msg 77, as planning 1.3 asks), taken in by cl-albo1:
    - **A header's year** (7 left it unsaid; a header reads `Dec 14 05:09:17 UTC`): the year of the inbox line that read it, where one did, else the year the box was begun (each box's index says "Begun 2026-12-…"). The header's form is unchanged. A pure function: a header's text to its writer, number, `re`, `replaces` and time, or why it can't be read.
    - **`sliks rx` shows and marks seen, and takes nothing until the hook's part** (4, by devalbo's split: `slik take` is slice-013b's, built after this). What it prints says the request is the oldest owed, not taken.
    - **Printed, then marked** (4): a `slikSeen` is written only after the output has been handed over, so a context whose output fails writes none; one unit test, no process killed.
    - **`sliks import` writes only what isn't there,** by writer and number (7): a second run writes nothing and says so, and a run stopped part-way is finished by running it again.
    - **Who and what, from the context** (2, 4): the agent from `DALBO_CLANKER` through the context's environment, refused when unset; `--about` from the branch through `Code`, which slice-003a2b's git seam answers in the tests; asked through the context's `ask` in a terminal, else refused naming `--about`.
    - **Pure cores, each a contract:** an inbox line to a `slikSeen`; the rows to what's owed by each agent (3); the rows to `status`'s line (6); the rows to a box's page and an inbox page (8), held to golden pages, through slice-003a3's renderer.
    - **From cl-rv1's pass** (its msg 78): **with no JSON store there's no page,** and `sliks tx`'s line says so in words given, so each feature set runs the same scenario; times through slice-003a3's `TEST_DALBO_NOW`, so a scenario holds `sliks tx`'s first line whole; **two `sliks tx` by one writer at once get two numbers,** an integration test as V9 does `init`; **a number given twice,** which no command makes, is made in a scenario by `facts import` of an export made for it, a step named, `--re` with it refused showing both, and both pages rendered; **`sliks import` reads the boxes under the JSON root,** in the tests `<test folder>/records/`, fixtures put there; **`ping` and `poll` alike,** a scenario each, outputs equal, `commandRan` naming what was typed.

**Lands after slice-003a3** ("JSON store first") **and slice-013a,** whose wrapper its commands are declared through. **Its hook's part is split out** (devalbo, 2026-12-14: "Split it out"): Design 9, a turn's cost, Design 10's names kept by hand, and `slik take` and `done` in 11, go to a subslice of their own, added when it's next, built after slice-013b, whose hook and `slik take` they use. The rest is this slice's.

## Implementation steps

cl-vk7's, in `implementation.md` on `slice-012.implementation`, brought together with the verification
on `slice-012.reconciliation` (`planning.md` 3, as amended 2026-12-13).

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on `slice-012.verification`, written without reading the
implementation. Run in each feature set, `features-json` among them (slice-003a3 makes it).

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own, never the shared one.

## Timings

`dalbo poll` and `dalbo sliks tx`, against what a ping costs by hand today (`by-hand.md`'s token counts).

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The split (2026-12-15)

**Split by subject** (devalbo, 2026-12-15: "yes, let's split 12, especially since i think parts are in progress or done
already", then "Three by subject (Recommended)"). This design stays the one design; each part's plan is written from it, its
Done when lines the ones its designs carry. Already done: Design 1's rows (slice-003a2a), and the renderer Design 8 uses
(slice-003a3, Design 7). Each part's commands go into the command catalog as slice-016a makes it, JSON entries, not
`commands.md` lines (Design 12, read so once 016a lands).

| Part           | What it lands                                                                                                 | Designs                                                 | Needs first           |
| -------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------- |
| **slice-012c** | `sliks import`: the hand-written boxes and inboxes into rows, as each clanker; the boxes and inboxes rendered | 7, 8; 14's header year, import's source, a number twice | 012a, 016a            |
| **slice-012d** | `sliks tx`, `sliks rx`, `poll` and `ping` alike; requests owed; who runs them (AGENTS.md, `/dalbo`)           | 2, 3, 4, 11 but its hook commands; 14's rest            | 012c                  |
| **slice-012e** | `inbox` and `sliks` and their filters, `--sent` among them; `status`'s message part                           | 5, 6                                                    | 012d; item 101's view |
| hook part      | a turn's cost, names kept by hand, `slik take` and `done`                                                     | 9, 10, 11's hook commands                               | 012d, 013b            |

- **012c first,** since `sliks tx` refuses a writer whose box isn't imported (Design 2): the history is in rows before a
  message is written by the tool.
- **`status` is one view with two sources** (devalbo, 2026-12-15: "One status view, two sources (Recommended)"): item 101's
  view, built from the slices' states and owners; 012e adds each agent's messages not seen and requests not answered to it,
  in place of Design 6's own command. One `dalbo status`.
- **Halves for each,** as the design was planned: built by cl-vk7, verified by cl-rv1, reconciled by cl-albo1, unless
  devalbo says otherwise when each starts.

## Refreshed (2026-12-15)

By the planner, as planning.md's "A plan written a while ago is refreshed first" asks, before 012c, 012d and 012e are
started: the design approved 2026-12-14 swept against what's landed and been decided since (slice-003a3, slice-013a,
slice-012b, slice-017 on `main`; slice-012a handed off; the guide's rules since), and against the boxes as they are.
Each finding is proposed as an amendment, for devalbo to agree (cl-albo1's ask 11), or says why nothing changes.

| #   | Part       | What changed under the design                                                                                                                                                                                                              | Proposed                                                                                                                                                                                                                                                                                                                                                |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | 012d, 012e | **Nothing implied** (devalbo, 2026-12-14: "clankers should give the same errors as command catalog would list"; slice-015's `poll` and the catalog's `<agent>` line): Designs 4 and 5 imply the agent from the session.                    | `sliks rx (<agent> \| --self)`, `poll (<agent> \| --self)`, `inbox (--for <agent> \| --self) [--all]`; `--self` said back from `DALBO_CLANKER`; none given, `AGENT_REQUIRED`. A message's writer is its author (`--author`, `DALBO_AUTHOR`), as every write's, not `DALBO_CLANKER` (Design 14's first line).                                            |
| R2  | 012d       | **A command past its most is refused** (slice-012a's A4, 8,000 characters, `COMMAND_TOO_LONG`); a message's text may be 64,000 (Design 1).                                                                                                 | A text past the command's most is given by `--file`; `sliks tx`'s refusal says so. The message's text is kept as written (slice-012a's Design 2: only the command's record is scrubbed).                                                                                                                                                                |
| R3  | 012c, 012d | **`src/commands` is at 23 entries, listed by slice-017's ratchet, and may not grow.**                                                                                                                                                      | The sliks' commands in a folder of their own under `src/` (`src/sliks/`, `src/` 6 to 7), or `src/commands` regrouped first in a commit of its own; the builder's choice, said in its plan.                                                                                                                                                              |
| R4  | 012c       | **The boxes hold 834 messages, not 220,** and headers say more than `re` and `replaces`: `after` 94, `adds` 8, `corrects` 2, `from` 1 (a grep of `[msg N, <word>` over every `by-*/msg-*.md`).                                             | Each kept, not dropped: `adds` and `corrects` as `--re` (they answer it); `after` and `from` as a label on the row naming the message (`rowLabelled`, `after cl-albo1:368`), since they order without answering. **Asked of devalbo.**                                                                                                                  |
| R5  | 012c       | **An inbox line now reads several messages,** ("cl-ops1 msgs 104, 105, cl-rv1 msg 119 read 2026-12-15 17:31 …"), some times are inexact ("20:3x"), and each inbox has a "Read up to" line. Design 14 maps a line to one `slikSeen`.        | A line to a `slikSeen` for each message it names, at its time; a time that can't be read, the line listed and left; the "Read up to" line a floor, every message of that writer up to its number seen by then, where no line says sooner.                                                                                                               |
| R6  | 012c       | **Each box has `to-<agent>.md` indexes,** kept by its writer, and cl-ops1's `board.md`; Design 8 renders the messages and `inbox.md` alone.                                                                                                | `to-<agent>.md` rendered from the rows as well, its line the message's first line, and no longer kept by hand; `board.md` stays by hand until `status` (012e) and item 101's views. **Asked of devalbo.**                                                                                                                                               |
| R7  | 012c       | **No JSON store on the shared store yet:** it waits on slice-012a on `main`, `scrubCheck` over an export and the pending file finding nothing, and devalbo's go (roadmap, "Blockers now"). With no JSON store there's no page (Design 14). | 012c's rows can be written before; its pages render once the JSON store is on the shared store. **Cleared 2026-12-15:** the JSON store is on the shared store (cl-ops1 msg 143), its root `records`. Its "Waits on" says so, a trigger. A gate run that finds rows A2 withholds (cl-rv1's run found 5) goes to devalbo, as Design 4 of slice-012a says. |
| R8  | 012c       | **Every doc on `records` passes the formatter** (records.md, Checkpoints), and a message is formatted before it's sent.                                                                                                                    | A rendered page passes `oxfmt --check` as written, a golden page's test holding it, so no page goes in `.oxfmtignore`.                                                                                                                                                                                                                                  |
| R9  | 012e       | **`status` is one view with two sources** (item 101), and gains the critical paths (item 117), the questions waiting (item 109) and agents' availability (item 115) since.                                                                 | 012e builds its message part alone, as split; the rest is item 101's slice and those items'. Nothing here changes.                                                                                                                                                                                                                                      |
| R10 | all        | **Agents are validated** (item 115, `AGENT_UNKNOWN`), not built yet.                                                                                                                                                                       | Nothing now; `--to` an unknown agent is refused once item 115's validator is built, by it, not by this slice.                                                                                                                                                                                                                                           |
| R11 | 012d       | **A message's words begin with a dash, now and then;** slice-012b's one reading takes words after `--` as positionals.                                                                                                                     | Nothing changes: `sliks tx -- "<text>"` reads as written; a scenario holds it.                                                                                                                                                                                                                                                                          |

**Unchanged by the sweep:** Designs 1, 3, 9 to 13 (the hook's part still split out, after slice-013b), and the order:
012c first, since `sliks tx` refuses a writer whose box isn't imported.

## The story so far

Dated entries; resume from the last.

- **2026-12-13:** Added by devalbo as slice-012 (`0cyWqygF`); interviewed and drafted by cl-albo1.
- **2026-12-13:** Its facts added to slice-003a2a's release (devalbo: "yes").
- **2026-12-13:** cl-rp1's review, round 1 (msg 33): approved, with findings, another look asked at 1 to 4.
  All eight written in; `from` and `by` in the facts on `slice-003a2a-facts` at `8adf77f`.
- **2026-12-13:** cl-rp1's other look (msg 34): **approved**, no other look needed; its note on the
  signer-only facts answered in slice-003a2a's design.
- **2026-12-13:** **Approved** by devalbo ("yes").
- **2026-12-13:** Amended for slice-003a2a's redesigned data, and devalbo interviewed again on what it changed (Designs 8 to 14). cl-albo1 had told devalbo this slice had only notes, without opening its folder.
- **2026-12-13:** Design 12 agreed by devalbo.
- **2026-12-14:** cl-rp1's round 3 (msg 50): held on 1 to 5. 3, 4 and 5 and the riding 6 to 10 written in, all of them; 1 and 2, both of typed prompts, taken out with Design 12 into `prompts-draft.md`, as cl-rp1 offers, for devalbo's answer again. The interview's "Leads to" numbers are the old designs'.
- **2026-12-14:** cl-rp1's round 4 (msg 51): approved once its 1 is in, a request owed by each it's to; in (Design 3), with its riding points (3, 7). The interview's "Leads to": old 1 is new 1; 2 is 2; 3 is 4 and 5; 4 is 7; 5 is 8; 6 is 11; 8 to 14 are 1, 2, 4, 10, the prompts draft, 6, and Done when.
- **2026-12-14:** Named `sliks tx`, `sliks rx` and `poll` (the interview). **Approved** by devalbo ("yes, approved").
- **2026-12-14:** **Ordered and split by devalbo:** built after slice-013a and slice-003a3 ("yes, after 13a for slice 12"; "JSON store first"), and its part needing slice-013b's hook split out to a subslice built after slice-013b ("Split it out"). The roadmap's build order: 013a, 003a3, 012, 013b, 012's hook part, 003a2b, 003a4.
- **2026-12-14:** cl-vk7's testability pass (msg 77): its 1, 2, 3, 5 and 6 taken in as Design 14, contracts for testing; a header's year from the inbox line or the box's start; `sliks rx` takes nothing until the hook's part; Validation 2's fourth set put right.
- **2026-12-14:** cl-rv1's testability pass (msg 78, its 6 to 11): taken into Design 14, no page without a JSON store, the clock, two at once, a number twice, import's source, `ping` and `poll` alike.
- **Next:** `slice start` when it's next; its plans ahead, when they're free.
- **2026-12-14:** Two riders from slice-015 (its retro), for Design 11's docs: item 59 still says "the agent implied" under
  its settled line, and AGENTS.md says "ping" outside the renamed rule. slice-012a, the Optique fixes, comes first.
- **2026-12-15:** **Split by devalbo** into 012c (import and pages), 012d (tx, rx, poll), 012e (the reads, `status`'s message part), and the hook part, as "The split" has it; `status` one view with item 101's; added by devalbo: 012c `66JDHJOy`, 012d `4caWqBz-`, 012e `VUIyQdLW`.
- **2026-12-15:** **Refreshed** by cl-albo1 before 012c to 012e are started (planning.md): eleven findings, R1 to R11, in
  "Refreshed (2026-12-15)"; their amendments asked of devalbo, cl-albo1's ask 11.
- **2026-12-16:** ask 11 in part: R6 taken (devalbo: "yes, this is goal, with JSON type backing"), the indexes rendered
  from rows with a JSON type behind them; R4's full table asked ("i'd want to see the full table").
- **2026-12-16:** **slice-012c's interview,** by cl-albo1 (devalbo: "interview me anyway"): R4, **B**, one `slikRelatesTo`
  fact in place of `slikAnswers` and `replacesSlikId`, `relation` one of `re`, `adds`, `corrects`, `after`, `replaces`, a
  row per message named, a migration and a data-schema review with devalbo before approval ("B: slikRelatesTo
  (Recommended)"); its builder and reviewer "decide later"; **halves** ("Halves"); R1 to R11 to be walked through ("Walk me
  through them").
- **2026-12-16:** **R1 to R11 walked through with devalbo,** at slice-012c's interview, each agreed as an amendment
  unless said: R1, R2, R8, R9 "Agree (Recommended)"; R3 "Agree, builder's choice (Recommended)"; R6 and R4 as above;
  R7 cleared 2026-12-15. **R5 amended:** "how about agree, it's unreadable, but here's our best guess based on how [it]
  might be possible": a time that can't be read is imported at a best guess, bounded by what it could be ("20:3x", 20:30
  to 20:39) and by the lines before and after, and said as one, by a field on `slikSeen` ("A field on slikSeen
  (Recommended)": `atTime` the guess, a nullable `atTimeGuessedBecause` saying how), in the same data-schema review as
  R4's B. **R10 amended:** "define interface for validator and an implementation that lets anything through... we can
  swap out implementaiton later": an agent validator as a port, its contract defined in slice-012d, with an
  implementation that lets every name through, swapped for item 115's when it's built. **R11:** not answered on its own
  (the question paired it with R10); taken as written until devalbo says otherwise, and asked.
- **2026-12-16:** R11 confirmed by devalbo: "Agree (Recommended)".
