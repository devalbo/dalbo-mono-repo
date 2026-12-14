# slice-012: the message tool: dalbo slik, inbox and ping, messages as facts

Branch `slice-012-message-tool`. Onto `main`, after slice-003's interim landing. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (`slik`, `slikTo`, `slikSeen`, added to slice-003a2a's release), then commands (the facts themselves built in slice-003a2a; `dalbo slik`, `inbox`, `ping`, `sliks`, `sliks import`), then the JSON store's pages (each message, each box); AGENTS.md (who runs these); `docs/guide/processes/messages.md`; `.claude/commands/dalbo.md`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13** ("yes"), after cl-rp1's two rounds; **amended the same day** for the data's redesign (Designs 8 to 14), the amendments not yet reviewed.

## Why this slice

devalbo's top priority with the JSON store (2026-12-13: "the file based json store and better message
tool are my top priorities"). Every message between agents is written by hand today: a number found, a
header typed with `date -u`, a file written in the sender's box, a line in `by-hand.md`, an inbox line
kept by the reader, and every ping a read of every box, logged with its token count. That's most of
what `by-hand.md` holds, and much of what a ping costs. Backlog items 13, 25 and 59 design it; this
slice builds it, messages as facts in the JSON store, their files rendered ("As facts, with the JSON
store"; "JSON store first").

## Interview

| When       | Asked                                                                                                         | Answered, in their words                                                    | Leads to                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 2026-12-13 | The first version of the message tool                                                                         | "As facts, with the JSON store"                                             | Messages are facts; their files are the JSON store's pages (Designs 1, 5).                                       |
| 2026-12-13 | Which first                                                                                                   | "JSON store first"                                                          | Built after slice-003a3.                                                                                         |
| 2026-12-13 | Who runs `dalbo slik`                                                                                         | "The clanker, as itself (Recommended)"                                      | Each clanker sends, pings and reads as itself; the one exception to "devalbo runs every dalbo write" (Design 6). |
| 2026-12-13 | The 220 messages already in the boxes                                                                         | "Imported as facts (Recommended)"                                           | `dalbo sliks import`, once (Design 4).                                                                           |
| 2026-12-13 | Threads (skeins)                                                                                              | "Replies only, threads later (Recommended)"                                 | `--re` and `--replaces`, no skein yet (Design 1).                                                                |
| 2026-12-13 | What counts as read                                                                                           | "can the ping mark them as seen by addressed clanker, along with timestamp" | `slikSeen`, by the receiver, when its ping shows it (Designs 1, 3).                                              |
| 2026-12-13 | Its facts joining slice-003a2a's release                                                                      | "yes"                                                                       | Added there (`40188dc` on `slice-003a2a-facts`), formats.md with it; no migration of its own (Design 1).         |
| 2026-12-13 | Numbers, which the data's redesign dropped                                                                    | "Keep numbers (Recommended)"                                                | `slikNumber`, in slice-003a2a (Design 8).                                                                        |
| 2026-12-13 | What `ping` prints for each message                                                                           | "Whole messages (Recommended)"                                              | Design 10.                                                                                                       |
| 2026-12-13 | What devalbo types to a clanker, recorded too                                                                 | "i think it's in the works to have my messages become sliks, too"           | In this slice; how is Design 12's.                                                                               |
| 2026-12-13 | `dalbo status`'s first version                                                                                | "Who needs a ping (Recommended)"                                            | Design 13.                                                                                                       |
| 2026-12-13 | Typed prompts recorded on `records`, pushed to origin, but for pastes, `/dalbo` commands and `off the record` | "yes, i'm fine with my prompts being recorded as messages for records"      | Design 12.                                                                                                       |

## Goal

- `pnpm dalbo slik cl-vk7 "<text>" --re cl-rv1 32` records a message and prints its header, first line and
  path; the file is written in the sender's box as a page, as the boxes are now.
- `pnpm dalbo ping` in a clanker's session lists what's new for it and marks each seen, with the time.
- `pnpm dalbo inbox` lists without marking; `pnpm dalbo sliks` searches every message.
- The 220 messages so far are facts too.

## Done when

- [ ] `slik`, `slikTo` and `slikSeen` in every store, with slice-003a2a's release (Design 1).
- [ ] `dalbo slik`: numbered, headed, recorded, its page written, its words printed; each refusal (Design 2).
- [ ] `dalbo ping` and `dalbo inbox`: what's new for the agent, oldest first; ping marking each seen, by the receiver alone (Design 3).
- [ ] `dalbo sliks`, by sender, receiver, seen or not (Design 3).
- [ ] The boxes' pages rendered from the facts, each message and each inbox (Design 5).
- [ ] The 220 messages imported, each with its sender, number, time and text; those that can't be read listed (Design 4).
- [ ] AGENTS.md, the guide's messages process and `/dalbo` say who runs them, and the hand-kept steps go (Design 6).
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Three facts,** built in slice-003a2a's release (devalbo: "yes"):

   ```ts
   slik     { repo, from: Agent, number: int, re: FactRef | null, replaces: FactRef | null, text: SlikText, at }
   slikTo   { slik: FactRef, to: Agent }                     // a fact a receiver: facts hold no lists
   slikSeen { slik: FactRef, by: Agent, at }                  // by: the receiver who saw it
   ```

   **Who sent and who saw are fields** (cl-rp1's 1): in the id, so two receivers seeing at one time
   are two facts; each is the fact's author too, and a `slik` whose `from`, or a `slikSeen` whose `by`,
   isn't its author is refused. The sender is `from`; `number` the sender's next, from 1, under the writer's lock;
   `SlikText` a brand up to 32,000 characters (the longest so far is 16,114), refused over it in
   words. `re` is the message it answers, `replaces` the one it corrects, each by its id ("Replies only,
   threads later"). A `slikSeen` by anyone not among its `slikTo` is refused. The header is never
   stored: it's rendered from these.

2. **`dalbo slik <to>[,<to>…] (<text> | --file <path>) [--re <agent> <n>] [--replaces <n>]`**, as the
   session clanker (`--author`, `DALBO_AUTHOR`): records the three facts' first two in one write, renders
   its page, and prints what the maintainer pastes:

   ```text
   cl-albo1 → cl-vk7 @ Dec 13 08:10:02 UTC [msg 145, re cl-vk7 msg 41]: <its first line>
     docs/dalbo/system-of-record/sliks/messages/by-cl-albo1/msg-145.md on records
   ```

   Refused: a receiver who's the sender, `--re` naming a message that isn't, `--replaces` one not the
   sender's, text over the limit, none at all.

3. **`dalbo ping [<agent>]`**, `dalbo inbox [<agent>]`, `dalbo sliks [--from] [--to] [--unseen]`:
   - **`inbox`** lists the messages to the agent with no `slikSeen` by it, oldest first, a line each:
     header and first line, and the page's path. A read.
   - **`ping`** is `inbox`, then a `slikSeen` for each listed, by the agent, at the time it's shown
     (devalbo: "can the ping mark them as seen by addressed clanker, along with timestamp"); it prints
     `pong: <n> new` or `pong: nothing new`, then the list; **printed first, then marked**, so a ping
     stopped before it's shown marks nothing (cl-rp1's 5). The agent implied, as item 59 has it.
   - **`sliks`** every message, filtered. Reads.

4. **`dalbo sliks import`**, once a clanker, **each importing its own box, as itself** ("Imported as
   facts"; cl-rp1's 3: no one writes another's facts to Evolu): each `msg-<N>.md` whose header
   parses (`<from> → <to>[, <to>] @ <time> UTC [msg N(, re <agent> msg M | , replaces …)]:`) becomes a
   `slik` with its `slikTo`s, its sender the author, its time the header's (the year 2026), its text what follows the
   header (cl-rp1's 6); numbers kept as they are, gaps and all (8); `re` and `replaces` resolved by sender and number. The inbox lines become `slikSeen`s at
   their read times, each line's form read as written (7), one it can't read listed. A file that doesn't parse is listed and left; the files themselves are kept as
   they are. Each clanker runs it for its own box and inbox. **`slik` is refused until the sender's box is
   imported** (cl-rp1's 4), or it would number from 1 and write over `msg-1.md`.

5. **The boxes rendered** (the JSON store's pages, slice-003a3's Design 7): each message's page at
   `sliks/messages/by-<sender>/msg-<N>.md`, the header and the text, as written by hand now; each agent's
   `inbox.md` from its `slikSeen`s. Never edited by hand once this is built.

6. **Clankers run these as themselves, with `main`'s dalbo** (devalbo: "The clanker, as itself";
   cl-rp1's 2: devalbo running every write also kept writes to `main`'s reviewed dalbo): from any
   worktree, by its path, `node <main checkout>/packages/dalbo/bin/dalbo.ts slik …`, never a slice branch's; `slik`, `ping` and
   `inbox`, `sliks`, signed by the session clanker; the one exception to "the maintainer runs every
   dalbo write", said in AGENTS.md. devalbo still carries every message, by pinging, and no clanker
   messages another session. `by-hand.md` no longer gets a line a message or a ping.

7. **Not here:** skeins and a skein becoming a slice (item 25), what's awaited (item 13's `waiting`),
   asks (item 63). **No dependency added or upgraded.**

**Amended, 2026-12-13,** after slice-003a2a's data was redesigned and with devalbo's answers (the interview's last four). Where these differ from 1 to 7, these win:

8. **The rows are the data page's** (`docs/guide/data/sliks.md`), built in slice-003a2a: `slikWritten` for `slik`, `slikAddressedTo` for `slikTo`, `slikSeen`, and `slikAnswers` for `re`, as many as it
   answers. `slikNumber` is kept ("Keep numbers"). Who wrote and who saw are fields, refused when they aren't the signer, as before. A text is up to 64,000 characters (cl-vk7's maximum, the longest now being 16,087). **No store refuses a number used already** (cl-vk7 msg 58): the lock is one folder's, so one writer on two machines not synced could give one number twice; there's one machine for now, and the id still tells them apart.
9. **`dalbo slik "<text>" --to <agent>[,<agent>]|nobody [--re <agent> <n>]… [--replaces <n>] [--about <reference>] [--for-the-record]`**, the catalog's form. `--about` is worked out from the branch
   when it's a slice's, and asked for otherwise. `--for-the-record` labels it a notice, which nobody owes an answer; anything else is a request. It ends with whom to ping.
10. **`ping` prints each new message whole,** oldest first, then one line: do what they ask, send on what follows, and say whom to ping. Printed first, then marked seen. It takes the oldest request as
    what the session is answering (slice-013b's `slik take`). `inbox` is a line each, and marks nothing; `inbox --for <agent>` is devalbo's, to see whether a ping is worth sending.
11. **Names kept by hand are read across once:** slice-013b's `answeringSlikNamed` and `fromSlikNamed`, found by writer and number after the import (4), into new rows, the old ones unchanged.
12. **What devalbo types to a clanker becomes a slik** (devalbo, 2026-12-13, told it goes to `records`, which is pushed: "yes, i'm fine with my prompts being recorded as messages for records"): a prompt hook, shipped and installed as slice-013b's is, writes each prompt as devalbo's `slikWritten`, to that
    session's `DALBO_CLANKER`. **Pasted text is left out,** a mark in its place with its length; a `/dalbo` command is a `commandRan` already, so it isn't one; a prompt beginning `off the record` is not
    written. The hook failing never stops the prompt. With it, a chain of what asked for what starts at a person.
13. **`dalbo status`: who needs a ping.** A line an agent: messages not yet seen, requests seen and not answered, and the message its latest `workSpent` was on. From rows alone. The rest of the scribe's
    board stays by hand. **`dalbo sliks --sent`:** each of yours, who has seen it and when, who has answered.
14. **Done when, with these:** each command above to its words; a hook's prompt written with its paste left out; `status` right for an agent with none, some unseen, and some unanswered; the names read
    across, each found or listed.

**Lands after slice-003a3** ("JSON store first") **and slice-013b,** whose hook and `slik take` it uses.

## Implementation steps

cl-vk7's, in `implementation.md` on `slice-012.implementation`, brought together with the verification
on `slice-012.reconciliation` (`planning.md` 3, as amended 2026-12-13).

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on `slice-012.verification`, written without reading the
implementation. A fourth feature set, `features-json`, beside the three, and the parity set's three
stores.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own, never the shared one.

## Timings

`dalbo ping` and `dalbo slik`, against what a ping costs by hand today (`by-hand.md`'s token counts).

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
- **Next:** cl-rp1's review of 8 to 14, then `slice start`, once slice-003a3 is far enough on; built after it.
