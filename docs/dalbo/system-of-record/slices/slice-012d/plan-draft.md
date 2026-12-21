# slice-NNN: sliks tx, rx, owed and receipts, slices --changed, and poll gathering them

Branch `slice-NNN-<short>`. Built by clanker-d-albo-vk7, signing as `cl-vk7`; verified by clanker-d-albo-rv1 (`cl-rv1`), apart, then reconciled by cl-albo1; reviewed by cl-rp1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: commands (`sliks tx`, `sliks rx`, `sliks owed`, `sliks receipts`, `slices --changed`, `poll`) over the rows slice-012c shapes, the JSON store's pages they render; the catalog; `.claude/commands/dalbo.md` and AGENTS.md once poll is built.

**State: design approved 2026-12-20 by devalbo, "looks good", after cl-albo1's walk-through, covering this plan at blob
`5e7277b2` and `contract.md` at blob `c246fedac`; approved by cl-rp1 before it (msg 137). Amended since, each read by cl-rp1:
R13 and R13b (msgs 143, 145), at records `47436aad`, plan blob `ecfaf101`, contract blob `dee1f00b`. Unblocked
2026-12-21 (slice-012c and slice-030 landed); cl-vk7 builds, cl-rv1 verifies, cl-albo1 reconciles; to be started from
`main` at `197d35fc`.** slice-012d (`4caWqBz-`), part of slice-012.

**Waits on:** slice-012c landed (its facts, responses, `label`, pages). Its commands are proven by their scenarios on
scratch stores; used on the shared store from slice-012f's switch-over (devalbo: "Yes, by hand until 012f").

## Why this slice

Every message today is written, numbered, indexed and read by hand, each poll a page of instructions and a `by-hand.md`
line. slice-012c gives the rows and pages; this slice gives the commands that write and read them, and `poll`, what a
clanker needs to know about what it maintains and what it owes others, in one command.

## Interview

| When       | Asked                                                 | Answered, in their words                                                                                                                                        | Leads to      |
| ---------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2026-12-14 | Sending and receiving, named?                         | "sliks tx, to pair with rx"; "how about dalbo sliks rx?" (slice-012's interview)                                                                                | Designs 1, 2. |
| 2026-12-14 | A request only when marked; imported ones owe nothing | "ok for message only being request if marked as one"; "ok about messages not being owed stuff"                                                                  | Design 1.     |
| 2026-12-20 | When does a request stop being owed by an agent?      | "Answered or declined"                                                                                                                                          | Design 3.     |
| 2026-12-20 | Should rx ask the reader to respond?                  | "number 1 (say how, never ask) is 2 phases, right? rx happens, has prompt about answering, and clanker uses that to trigger response, right?"; then "Yes, that" | Design 2.     |
| 2026-12-20 | Used for real before slice-012f?                      | "Yes, by hand until 012f"                                                                                                                                       | The head.     |
| 2026-12-20 | `ping` as an alias?                                   | "Drop it"                                                                                                                                                       | Design 6.     |
| 2026-12-20 | Built how, by whom?                                   | "Halves: vk7 builds, rv1 verifies"                                                                                                                              | The head.     |
| 2026-12-20 | Split?                                                | "One slice"                                                                                                                                                     | The head.     |
| 2026-12-20 | The writer told what happened to its messages?        | "this idea has merit, but should be its own, higher level subcommand"; "how about receipts or something along those lines"; "`dalbo sliks receipts`"            | Design 4.     |
| 2026-12-20 | What poll gathers?                                    | "the intent should be like #1 - things the clanker should know about stuff its maintaining or needs to get back to other clankers on"; "Yes, all four in 012d"  | Design 6.     |
| 2026-12-20 | A clanker's own messaging writes? (cl-rp1's ask 8)    | "(a) Yes, messaging writes"                                                                                                                                     | Design 8.     |
| 2026-12-20 | `tx`'s `--label`?                                     | "Keep --label"                                                                                                                                                  | Design 1.     |
| 2026-12-20 | Which reply answers a request?                        | "A `re` by the agent itself"                                                                                                                                    | Design 3.     |
| 2026-12-20 | The other two's names?                                | "`sliks owed` and `slices --changed`"                                                                                                                           | Designs 3, 5. |
| 2026-12-20 | `label`'s reason (cl-albo1's ask 15)?                 | "i am ok with reason required for label"; then "(a) --reason, rules as designed"                                                                                | Design 2.     |
| 2026-12-20 | A change of response? (cl-rp1, round 3)               | "isn't there a chain of messages that led to these? did responses change, or were there new messages?"; then "One response, change by message"                  | Design 3.     |
| 2026-12-20 | A message to several? (cl-rp1, round 3)               | "i think we should have a copy of the message to each addressee..."; "what about message classes/types..."; "By --to's count"                                   | Design 1.     |
| 2026-12-20 | A group message a request? (cl-rp1, round 3)          | "there could be status updates, like a broadcast..."; then "Never a request"                                                                                    | Design 1.     |
| 2026-12-20 | Replacing a message? (cl-rp1, round 3)                | "...it shouldn't be replaced, but can refer to earlier message IDs/numbers it supercedes"; then "Supersedes only, no replace"                                   | Design 1.     |
| 2026-12-20 | `poll`'s seen marks? (cl-rp1, round 3)                | "After all four"                                                                                                                                                | Design 7.     |
| 2026-12-20 | `--asks --to nobody`? (cl-rp1, round 3)               | "Refuse, ASKS_NOBODY"                                                                                                                                           | Design 1.     |
| 2026-12-20 | `--label`'s words? (cl-rp1, round 3)                  | "only the four... if there's something missing, this turns into a wish/feature request"                                                                         | Design 1.     |
| 2026-12-20 | A nit sent to somebody? (cl-rp1, round 3)             | "Yes, a request too"                                                                                                                                            | Design 1.     |
| 2026-12-20 | Drawings? (cl-rp1, round 3)                           | "as part of this planning, we should have a flow diagram and state machine..."; "Yes, a planning.md rule"                                                       | Design 13.    |

## Goal

A clanker runs `dalbo poll --self` and learns, in one go, its new messages (each request with how to respond), what it
still owes others, what's happened to what it sent, and what changed in the slices it works on; and it sends with
`dalbo sliks tx`. Each part is also its own command.

## Done when

- [x] `sliks tx`: numbered, its rows all or none, its page written, whom to poll said, direct or group, a request labelled
      at entry; each refusal, in order (Design 1). **Ticked 2026-12-21:** TX-01 to TX-11, TRIP-01, TX-05 (property), `tx*.test.ts`.
- [x] `sliks rx`: new messages whole, printed then marked seen, each request with its `respond:` line (Design 2). **Ticked:** RX-01 to RX-07b, RX-03 and RX-06 units.
- [x] `sliks owed`: the direct requests an agent has seen and not answered, declined or superseded (Design 3). **Ticked:** OWED-01 to OWED-07.
- [x] `sliks receipts`: what's happened to an agent's messages since it last looked, each once (Design 4). **Ticked:** REC-01 to REC-04, SINCE-01 to SINCE-03.
- [x] `slices --changed`: the slices an agent owns or has a part of whose state changed since its last poll (Design 5). **Ticked:** CHG-01 to CHG-05.
- [x] `poll`: the four, in order, for `--self` or a name, `AGENT_REQUIRED` with neither, seen marks once all are printed (Design 7). **Ticked:** POLL-01 to POLL-11, `pollUnseen.test.ts` (F1), SELF-01.
- [x] **The contract held:** each case of `contract.md` a scenario, each seen failing first; the halves reconciled. **Ticked:** answers 1 to 33, `reconciliation.md`; cl-rv1's sign-off round 2.
- [x] **The poll hook** (R13b, Design 7): `poll --check` writing nothing (POLL-09); the hook's function and bin in the
      package, each of 0, 1 and 2 tested, inert without `DALBO_CLANKER` (POLL-08); its `.claude/settings.json` entry
      written for slice-012f's switch-over to turn on; Claude Code's hooks documentation confirmed first. **Ticked:** POLL-08, 08c, 09, 09c, HOOK-01 to HOOK-05; the entry at `skills/dalbo-work/poll-hook.settings.json`, not `.claude/settings.json` (answered at the build, 2).
- [x] **The docs:** each command's catalog entry first; the data page `sliks.md`; `.claude/commands/dalbo.md` and
      AGENTS.md's poll lines, from the switch-over on (slice-012f) or as built here, said which; **the dalbo-work
      skill's `/dalbo` section** (`packages/dalbo/skills/dalbo-work/SKILL.md`): `poll`'s one line the whole answer with
      nothing to do, `--exit-code`'s codes, and the hook that answers an idle poll without a model turn. **Ticked:** held against the build in `reconciliation.md`; AGENTS.md's lines from the switch-over, in `backlog-to-carry.md`; the catalog's statuses `built` at the land (N1).
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%. **`pnpm check` passed at the hand-off's tree; the landing review, cl-rp1's and cl-rv1's (merging.md 2).**

## Design and contracts

1. **`dalbo sliks tx (<text> | --file <path>) --to <agent>[,<agent>]|nobody [--re <slik>]… [--supersedes <slik>]
   [--about <reference>] [--label <label>] [--for-the-record | --asks]`** (slice-012's Design 2, 3): its rows written
   all or none, then its page, then it prints its header line, the page's path and `poll <agent>` for each it's to.
   `<slik>` its id or `<writer>/<n>` (slice-012c's form). The number its writer's highest plus one, under the store's
   lock.
   - **A message's class, by `--to`'s count** (round 3; devalbo: "By --to's count"): to one agent, **direct**; to two
     or more, **group**, a broadcast (devalbo: "there could be status updates, like a broadcast about an update in how
     certain actions/operations should occur"), **never a request** ("Never a request"); to nobody, a note.
   - **A request:** a direct message answering nothing is labelled `request` at entry; `--for-the-record` leaves it
     off; one with `--re` isn't a request unless `--asks`. **`--asks` to several** sends a direct request to each, one
     message apiece, each numbered and printed in turn, the first line of each saying it went to the others too.
     **`--asks --to nobody`** is refused, `ASKS_NOBODY` (devalbo: "Refuse, ASKS_NOBODY"); `--asks` with
     `--for-the-record`, a usage error, exit 2.
   - **`--label <label>`, only the four:** `nit`, `smell`, `wish`, `finding` (devalbo: "only the four... if there's
     something missing, this turns into a wish/feature request"), the home of the catalog's shorthand, `--to nobody
     --about <reference> --label <word>` (devalbo: "Keep --label"). A word not in the repo's list refused
     `LABEL_UNKNOWN` (slice-012c's Design 7, `label`'s refusals); a label of the list but not one of the four refused
     `LABEL_NOT_AT_ENTRY`, naming the four and saying another is a wish. **`--label` adds to the request rule:** a nit
     sent to one agent, answering nothing, is a request too (devalbo: "Yes, a request too"); to several, a group
     message, never one; `--for-the-record` sends it owing nothing.
   - **`--supersedes <slik>`, never replacing** (devalbo: "keeping track of who has seen it seems like potential race
     condition, so it shouldn't be replaced, but can refer to earlier message IDs/numbers it supercedes"; then
     "Supersedes only, no replace"): one more `slikRelatesTo`, of relation `supersedes` (slice-012c's, renamed from
     `replaces`, its R12). The old message stays, shown superseded; a request it supersedes stops being owed; the new
     message, if it's a request, is owed from unseen, no response carried over. One not the writer's refused.
   - **Refused, nothing written, in this order, the first named alone** (round 3, E): no text, `TEXT_REQUIRED`; over
     64,000 characters, never cut, `TEXT_TOO_LONG`; to its own writer, `TX_TO_SELF`; `--asks --to nobody`,
     `ASKS_NOBODY`; a `--re` or `--supersedes` naming none, `SLIK_NOT_FOUND`; `--supersedes` one not the writer's,
     `SLIK_NOT_YOURS`; a writer whose box isn't imported, `BOX_NOT_IMPORTED`; a `--label` word, `LABEL_UNKNOWN` or
     `LABEL_NOT_AT_ENTRY`.
   - **"Imported," defined** (round 1, 4; round 2, 2): a writer's box is not imported while
     `sliks/messages/by-<writer>/` under the store's root (its config's) holds a `msg-<N>.md` with no row for
     `<writer>/<N>` in the store; a box with none such, or no box, is taken. It's read through the context's files, never
     by a path to `records`. So on the shared store every clanker's `tx` is refused until slice-012f's import puts its
     old messages' rows in, and on a scratch store's root, with no boxes, none is.
2. **`dalbo sliks rx <agent>|--self`** (slice-012's Design 4; devalbo: two phases): `pong: <n> new` or `pong: nothing
   new`; each new message whole, oldest first, and, once all are printed, a `slikSeen` for each, so a run stopped
   before marks nothing; **under each request still owed, its prompt, as `label`'s rules are** (round 1, 5; R10):
   `respond: dalbo label <writer>/<N> accepted | declined --reason "<why>" | questioned [--reason "<why>"]`, once; a
   closing line: respond to each request, do what they ask, send on what follows. A request the reader answered before
   seeing it shows as new, with no `respond:` line (round 3, C). **A name not the runner's is refused,**
   `AGENT_NOT_YOU`, as `poll`'s is (round 2, 3): its seen marks are the clanker's own act (Design 8). **It takes
   nothing:** "the oldest request taken" is slice-013b's `slik take`. **dalbo never responds for the reader:** the
   response is the clanker's own act, by `label`, signed by it.
3. **`dalbo sliks owed <agent>|--self`:** each direct request to the agent it has seen, and not answered, declined or
   superseded (devalbo: "Answered or declined"). **Owed from seen** (round 3, A): an unseen request is under `poll`'s
   `## new`, so from a poll on every request is in one or the other. **Answered is a reply of relation `re` written by
   the agent itself** (devalbo: "A `re` by the agent itself"; `adds` and `corrects` don't answer), seen or not (round
   3, C). `accepted` and `questioned` keep it owed, shown with that response. **One response, change by message**
   (devalbo, asked whether a reader's mind changes: "isn't there a chain of messages that led to these? did responses
   change, or were there new messages?"; then "One response, change by message"): a reader responds to a request
   once, a second response refused `ALREADY_SAID` (slice-012c's R11); a change of mind is a new message `--re` the
   request, saying why, which answers it. A line each, oldest first. A group message owes nothing; imported messages
   owe nothing.
4. **`dalbo sliks receipts <agent>|--self`** (devalbo: "`dalbo sliks receipts`"): what's happened to the agent's own
   messages since its last look: each reader's seen time, response and answer, and a message superseded, from the
   rows alone, each shown once. **An answer shows under `receipts` and, whole, under `rx`** (round 3, G): `receipts`
   is about the agent's own messages, `rx` about what's new to it, and `poll` composes them unchanged (Design 9).
5. **`dalbo slices --changed <agent>|--self`:** each slice the agent owns or has a purpose subslice of, whose state,
   owner or note changed since its last look; a line each, the change and who made it.
6. **Each query its own `since`** (round 1, 1 to 3): `receipts` from the agent's last `poll` or `sliks receipts`,
   `changed` from its last `poll` or `slices --changed`, never one moving the other's. **`since` is that run's
   `startedAt`,** rows at or after it shown (`>=`), so a row written while a run reads is shown again, never lost; **only
   a run that succeeded counts, and never a `--check`** (R13b; cl-rp1, msg 145: a `poll --check` is kept as a read, so
   it would count as a look and move `since` past the news it left; POLL-09). **Read from the kept `commandRan` rows and the pending file both** (`recording/pending.ts`),
   by that author, so a poll that writes nothing doesn't repeat its news until its author's next write. **A
   `since` is the named agent's own runs alone** (round 2, 3): `owed`, `receipts` and `--changed`, reads, may name
   another agent (devalbo reading what cl-vk7 owes), and such a run moves no one's `since`.
7. **`dalbo poll <agent>|--self`** (devalbo: "things the clanker should know about stuff its maintaining or needs to get
   back to other clankers on"): runs, in order, `sliks rx`, `sliks owed`, `sliks receipts` and `slices --changed`, each
   under a heading. `--self` from `DALBO_CLANKER`, said first; neither given, `AGENT_REQUIRED`; a name not the runner's
   refused. **Its seen marks once all four parts are printed** (devalbo: "After all four"), written by `poll`'s mount,
   so a `poll` stopped anywhere marks nothing, as `rx` stopped marks nothing. **No `ping`** (devalbo: "Drop it"). No "whom to poll next" line: `poll` sends nothing (round 1, 11). Once
   when asked, never on its own. **With nothing to do, one line, exit 0; `--exit-code` for a script** (R13, as cl-rp1's read amended it,
   msgs 141 and 142; devalbo, first "Exit 3, NOTHING_NEW (Recommended)", then, exit 3 meeting `endingOf`, `cmd` and
   pnpm, each taking any non-zero exit as a failure, "yes, write it up with --exit-code"): nothing new in `rx`,
   `receipts` and `--changed`, and nothing owed, is nothing to do, and `poll`'s whole answer is one line on stdout,
   after `--self`'s where given, `nothing new for <agent> since <the last message seen>` (`nothing new for <agent>, none
   seen yet` where none ever was), no headings, not a refusal's form; a request owed is always something to do. **`poll`
   exits 0 whenever it works,** news or not. **`poll --exit-code`,** as `git diff --exit-code`: 0 nothing to do, 1
   something to do, 2 unable; its 1 is kept as `done` and counts as a look, `endingOf` learning it. A clanker stops on
   the one line, or a script on `--exit-code`'s 0. **Its caller, a hook, so nothing to do costs no model turn** (R13b; devalbo, 2026-12-20, asked whether 012d still saves the inference with `--exit-code` alone: "yes, add the hook to 012d and 012f and to skill content"):
   a `UserPromptSubmit` hook catches a prompt that is `/dalbo poll` (with `--self` or the session's own name, `ping` too
   while it's retired) and runs `poll --self --exit-code --check`, `main`'s checkout's dalbo by `node`, never `pnpm`
   (its "Command failed" at a non-zero exit). **`--check` writes nothing** (cl-rp1's read, msg 144, 1: the hook's run
   prints to the hook, not the model, so a poll that marked would use the news up before the clanker saw it): no seen
   mark, no `since` moved, kept as a read, as `pages render --check` writes nothing; so the clanker's own `/dalbo poll`
   finds the news as it was. **0:** the hook blocks the prompt, showing `poll`'s line, and the model never runs. **1 and
   2:** the prompt goes through, the clanker running `/dalbo poll` itself, or saying the refusal and its fix. **Its
   logic in the package** (msg 144, 2): a function, unit-tested, behind a bin in `packages/dalbo/bin/`; `.claude/`
   holds only the settings entry, its path from `$CLAUDE_PROJECT_DIR`. **In a committed `.claude/settings.json`,
   inert without `DALBO_CLANKER`** (msg 144, 3): a session started with no clanker, devalbo's own, passes every prompt
   through untouched. **Confirmed first against Claude Code's hooks documentation** (msg 144, 4): that
   `UserPromptSubmit` sees a slash command as typed and that a block shows its reason to the user; the build's first
   step, its finding in the plan. Built and tested here; **on from slice-012f's switch-over,** when `poll` reads rows.
8. **A clanker runs its own messaging writes, from slice-012f's switch-over** (cl-rp1's ask 8; devalbo: "(a) Yes,
   messaging writes"): `sliks tx`, `label` on a message to it, and `rx`'s seen marks, each signed by the clanker,
   `main`'s dalbo from any worktree (slice-012's Design 11). Every other dalbo write stays devalbo's. AGENTS.md's "The
   maintainer runs every dalbo write" names this exception, with slice-012f's switch-over, when it's first true.
9. **Each subcommand behind an interface, so it can be moved** (devalbo, 2026-12-20: "subcommands should be behind
   interfaces/implementations so they can be shifted around if necessary"): each of `rx`, `owed`, `receipts` and
   `--changed` a query function, its parameters in and a typed structure out under its zod schema (the concepts'
   View), its rendering apart; the command words that reach it only where it's mounted. **`since` is worked out
   where each is mounted** (round 2, 7), from the pending file and the kept rows, and passed in, so the query
   functions keep to web APIs (AGENTS.md, "dalbo will run in browsers"). `poll` composes the four
   through that interface, never their code, so one can be moved, renamed, or joined by a new source, as slice-026's
   routes will mount them, without its logic or tests changing. Each one's tests on its structure; the commands'
   scenarios on their words.
10. **In halves, the contract at design:** `contract.md` beside this plan holds each command's output and refusals'
    exact words, the step sentences with their meanings, the fixtures, and every case by name and kind (planning.md 2);
    the slice's branch holds the design and contract alone, both halves on purpose branches.
11. **The catalog first** (round 1, 8): each entry rewritten before its command: `sliks tx` keeps `--label`, the four
    alone, and its `--replaces` becomes `--supersedes` (round 3; cl-rp1's approval, nit 3); `sliks rx`
    takes nothing (its "the oldest request taken" goes, to slice-013b); `poll` loses "alias ping"; `inbox`'s "from the
    boxes' files" is slice-012e's to change, said there.
12. **Not here:** `inbox`, `sliks` reads and `status` (slice-012e); the migration and switch-over (slice-012f); `slik
    take` and the hook (slice-013b).

13. **The interactions drawn** (devalbo, 2026-12-20, to cl-rp1: "as part of this planning, we should have a flow
    diagram and state machine for these different interaction cases (and other diagrams that might be
    useful/illuminating)"; then "if these diagrams reveal gaps, we should resolve them"; drafted by cl-rp1, round 3).
    Each agrees with its Design's text; a change to one changes the other in the same commit.

    **A direct request's life** (Designs 1 to 3; OWED-01 to OWED-05). A group message has no states of its own:
    written, then seen by each, owing nothing.

    ```mermaid
    stateDiagram-v2
      [*] --> unseen: sliks tx to one agent, a request
      unseen --> owed: seen, at rx's or poll's end (slikSeen)
      unseen --> answered: sliks tx --re, by the reader, unseen
      state owed {
        [*] --> seen
        seen --> accepted: label accepted
        seen --> questioned: label questioned [--reason]
      }
      seen --> declined: label declined --reason, its one response
      owed --> answered: sliks tx --re, by the reader (a change of mind too)
      declined --> answered: sliks tx --re, by the reader
      unseen --> superseded: the writer's sliks tx --supersedes
      owed --> superseded: the writer's sliks tx --supersedes
      answered --> [*]
      declined --> [*]: a second response refused, ALREADY_SAID
      superseded --> [*]: stays, shown superseded; a new request starts unseen
    ```

    **What `sliks tx` makes of a message** (Design 1; TX-03, TX-04, TX-07 to TX-09), its refusals in their order:

    ```mermaid
    flowchart TD
      tx(["sliks tx"]) --> text{"text given,<br/>at most 64,000?"}
      text -- no --> r1["TEXT_REQUIRED or TEXT_TOO_LONG"]
      text -- yes --> self{"to its own writer?"}
      self -- yes --> r2["TX_TO_SELF"]
      self -- no --> nob{"--asks to nobody?"}
      nob -- yes --> r6["ASKS_NOBODY"]
      nob -- no --> refs{"each --re and --supersedes found,<br/>--supersedes the writer's?"}
      refs -- no --> r3["SLIK_NOT_FOUND or SLIK_NOT_YOURS"]
      refs -- yes --> box{"the writer's box all in the store?"}
      box -- no --> r4["BOX_NOT_IMPORTED"]
      box -- yes --> lab{"--label one of the four?"}
      lab -- no --> r5["LABEL_UNKNOWN or LABEL_NOT_AT_ENTRY"]
      lab -- yes --> cls{"--to's count"}
      cls -- nobody --> plain["written, owing nothing"]
      cls -- "two or more" --> grp{"--asks?"}
      grp -- no --> plain
      grp -- yes --> each["a direct request to each,<br/>one message apiece"]
      cls -- one --> ftr{"--for-the-record?"}
      ftr -- yes --> plain
      ftr -- no --> re{"--re given?"}
      re -- no --> req["written, labelled request,<br/>with --label's too"]
      re -- yes --> asks{"--asks?"}
      asks -- yes --> req
      asks -- no --> plain
      req --> rows["rows all or none, its page,<br/>its header and a poll line each"]
      each --> rows
      plain --> rows
    ```

    **A message between two clankers, through devalbo** (Designs 2 to 8, from slice-012f's switch-over):

    ```mermaid
    sequenceDiagram
      actor dv as devalbo
      participant A as clanker A
      participant S as the store
      participant B as clanker B
      A->>S: sliks tx --to B (a request)
      S-->>A: header, page, "poll B"
      A->>dv: "poll B"
      dv->>B: /dalbo poll --self
      B->>S: poll: rx, owed, receipts, --changed
      S-->>B: the request, its respond: line
      Note over B,S: seen marks once all four are printed
      B->>S: label A/N accepted
      B->>S: sliks tx --re A/N (the answer)
      S-->>B: header, page, "poll A"
      B->>dv: "poll A"
      dv->>A: /dalbo poll --self
      A->>S: poll: rx, owed, receipts, --changed
      S-->>A: the answer whole under new; under receipts, B saw, accepted, answered
    ```

    **Each query's `since`** (Design 6; CHG-02, SINCE-01, SINCE-02):

    ```mermaid
    sequenceDiagram
      participant B as clanker B
      participant R as receipts' since
      participant C as --changed's since
      Note over R,C: both at B's last poll
      B->>R: sliks receipts (succeeded): moves to its startedAt
      Note over C: unmoved: a slice change before it still shown
      B->>C: slices --changed (succeeded): moves
      Note over R: unmoved
      B->>R: poll (refused or broken): nothing moves
      B->>R: poll (succeeded): both move to its startedAt
      B->>C: poll (succeeded)
      Note over R,C: devalbo's sliks owed B, receipts B: neither moves
    ```

    **`poll` over the interfaces** (Designs 7 and 9; POLL-01 to POLL-03):

    ```mermaid
    flowchart LR
      poll(["poll &lt;agent&gt;|--self"]) --> who{"DALBO_CLANKER<br/>is the agent?"}
      who -- no --> ref["AGENT_REQUIRED or AGENT_NOT_YOU"]
      who -- yes --> mount["the mount: since worked out<br/>from commandRan and the pending file"]
      mount --> f1["newSliks(agent)"] --> h1["## new"]
      mount --> f2["owed(agent)"] --> h2["## owed"]
      mount --> f3["receipts(agent, since)"] --> h3["## receipts"]
      mount --> f4["changed(agent, since)"] --> h4["## your slices"]
      h1 & h2 & h3 & h4 --> seen["slikSeen for each new message,<br/>once all four are printed"]
    ```

## Implementation steps

Written by the builder from the approved design and contract, in `implementation.md`.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

Each case of `contract.md`, by its tag, on every store set it's for.

## Timings

`sliks tx` and `poll`, from dalbo's own timings, against what a poll costs by hand today (`by-hand.md`).

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

Written after the land by the plan reviewer, cl-rp1 (merging.md 5).

## Retro

From each peer's `retro-notes/by-<agent>.md`, written by cl-rp1.

## Review

## The story so far

- **2026-12-15:** split out of slice-012 by devalbo (`4caWqBz-`).
- **2026-12-20:** devalbo's interview, while slice-012c builds; drafted by cl-albo1. **Next:** cl-rp1's design review,
  then devalbo's approval; started from `main` once slice-012c lands.
- **2026-12-20:** devalbo: "subcommands should be behind interfaces/implementations so they can be shifted around if
  necessary": Design 10. `contract.md` written beside the plan, the first from `templates/contract.md` (new); its
  `since` from `commandRan`, so no new fact. For cl-rp1's design review (cl-albo1 msg 505).
- **2026-12-20:** cl-rp1's design review, round 1 (msg 130): 13 points and 2 nits taken in, Designs rewritten in place;
  devalbo's answers to its ask 8 ("(a) Yes, messaging writes"), `--label` ("Keep --label") and what answers a request
  ("A `re` by the agent itself"). The head's `slice-NNN` stays for `slice start` to fill (round 1, 14). For round 2.
- **2026-12-20:** cl-rp1's round 2 (msg 131): the seven cases named in the contract's table; "imported" from the
  store's rows, read under its root (Design 1); `rx` refuses another's name, a read of another's moves no `since`
  (Designs 2, 6); `--label` adds to the request rule, other words refused with 012c's codes (Design 1, its question
  answered by cl-albo1, for devalbo to overrule at approval); `since` worked out at the mount (Design 9). And `label`'s
  reason, `--because` or an option of its own, is with devalbo (cl-albo1 ask 15): the `respond:` line follows it.
  Answered the same day, `--reason` (devalbo: "(a) --reason, rules as designed"; slice-012c's R10): the `respond:` line
  takes it.
- **2026-12-20:** cl-rp1's look at round 2's diff (msg 133): `--label` any label `label` would put on a message at entry,
  the four examples; `LABEL_UNKNOWN` cited to slice-012c's Design 7, where `label`'s refusals are fixed and built with
  it. **Next:** cl-rp1's check of those two lines and its approval; then devalbo's approval, ask 15 answered and round
  2's 4 to keep or overrule.
  **Next:** cl-rp1's look at the diff, then devalbo's approval.
- **2026-12-20:** cl-rp1's round 3 (msg 134) and devalbo's ten answers in it, taken in: a message's class by `--to`'s
  count, a group message never a request, `--asks` to several a request to each, `ASKS_NOBODY`, `--label` the four
  alone (`LABEL_NOT_AT_ENTRY`), `--supersedes` in place of `--replaces`, the refusals' order (Design 1); answered
  unseen (Design 2); owed from seen, one response, a change of mind by message (Design 3); the same news under
  `receipts` and `rx` (Design 4); `poll`'s seen marks after all four (Design 7); the five drawings (Design 13).
  slice-012c's two changes routed into it, its R11 (one response) and R12 (`supersedes`). **Next:** cl-rp1's read of
  the diff, then devalbo's approval.
- **2026-12-20:** **design approved by cl-rp1** (msg 137), its three nits put right: the fixture's "one superseded", the
  `has said` step's why as `--reason`, Design 11's `--supersedes`. **Next:** devalbo's approval, naming this plan's and
  the contract's version; started from `main` once slice-012c lands.
- **2026-12-20:** **design approved by devalbo:** "looks good", asked whether they approved the plan at blob `5e7277b2`
  and the contract at blob `c246fedac`, after cl-albo1's walk-through (the six commands, the structural Designs 6 to 10
  and 13, and four of cl-albo1's own calls to check: `LABEL_NOT_AT_ENTRY`, the refusals' order, `--asks` to several's
  first line, `--asks --for-the-record` a usage error). Nothing rides on it. **Next:** started from `main` once
  slice-012c lands; cl-vk7's implementation and cl-rv1's verification plans from this design.
- **2026-12-20:** drawing 1 put right to Design 3's text (cl-rp1, msg 138, missed at approval by both of us): a decline
  only from `seen`, never after an accept or a question, one response a reader; the arrow `owed --> declined` became
  `seen --> declined`. The text unchanged, so the approval's design stands; the drawing now agrees with it.
- **2026-12-20:** R13, `poll` with nothing new exits 3, `NOTHING_NEW` (cl-albo1's ask 16; devalbo: "Exit 3, NOTHING_NEW
  (Recommended)"): Design 7 and POLL-04; a change to an approved design, for cl-rp1's read before it's built (planning
  1.3).
- **2026-12-20:** R13 amended by cl-rp1's read (msgs 141, 142): exit 3 dropped, since `endingOf` keeps every non-zero exit
  as refused, `cmd` stops a block at one and pnpm prints "Command failed"; `poll` exits 0, its one line the whole answer
  with nothing to do, and `--exit-code` gives 0 nothing, 1 something, 2 unable (devalbo: "yes, write it up with
  --exit-code"). cl-rp1's 4 and 6 clarified by cl-albo1 as the design's owner: an owed request is always something to
  do; with no message ever seen, `none seen yet`.
- **2026-12-20:** R13b, the poll hook (devalbo: "yes, add the hook to 012d and 012f and to skill content"): a
  `UserPromptSubmit` hook runs `poll --self --exit-code` and, at 0, blocks the prompt with `poll`'s line, so an idle poll
  costs no model turn; built here, POLL-08, on at slice-012f's switch-over; the dalbo-work skill's `/dalbo` section among
  the docs. For cl-rp1's read (planning 1.3).
- **2026-12-20:** R13b amended by cl-rp1's read (msg 144), settled by cl-albo1 as the design's owner: the hook runs
  `poll --check`, which writes nothing, so the news is left for the clanker's own poll; its logic in the package behind
  a bin; a committed `.claude/settings.json`, inert without `DALBO_CLANKER`; the hooks documentation confirmed first.
- **2026-12-20:** R13b approved by cl-rp1 (msg 145), with Design 6's word: a `--check` run never counts as a look.
- **2026-12-20:** slice-012c landed on `main` at `58602e91` (cl-ops1 msg 198). slice-012d now waits on slice-030, item
  174, cl-ops1's (devalbo: "can we fix before next chunk of work?").
- **2026-12-21:** slice-030 landed on `main` at `197d35fc` (cl-ops1 msg 203): unblocked. devalbo names the halves, "vk7
  builds, rv1 verifies (Recommended)" (cl-albo1 ask 17), cl-albo1 reconciling. Tried through `slice start` on a scratch
  store by cl-albo1: the plan taken. `--short sliks-tx-rx-poll` given, the title's comma cutting the name short (item
  179). The halves' plans from this draft at records `47436aad`, apart; the slice's branch holds the design and
  `contract.md`, each half on its purpose branch (slice-012c's retro).
- **2026-12-21:** **started** by devalbo from `main` at `197d35fc`, in `dalbo-mono-repo-albo1-012d`, on
  `slice-012d-sliks-tx-rx-poll` (`--onto main`), the plan committed `09cac04d`; set `building` (`q4ZoZhqC`). Its halves:
  `.implementation` (`szdyFEO3`, cl-vk7), `.verification` (`m5br--Sv`, cl-rv1), `.reconciliation` (`bz5hxXCt`,
  cl-albo1). The contract beside the plan, with the build's answers, `9b1b9ab3`, cl-albo1's commit.
- **2026-12-21:** the plans reconciled (`reconciliation.md`), approval asked at `56903aa0`. **An exception:** part 1 built
  before the approvals, cl-albo1 having said it was fine; devalbo: "let it stand as an exception, vk7 stops after part
  1" (`landing.md`). The halves recorded `planned` till both approve.
- **2026-12-21:** **the halves' plans approved,** each by the other's author: the verification by cl-vk7 (msg 219) and
  cl-rp1 (msg 156); the implementation by cl-rv1, I1 to I4 riding (msg 242). Merged into the slice's branch at
  `a66eb712`. Building from part 2.
- **2026-12-21:** the halves set `building` by devalbo: `.implementation` (`vYUCYK4S`), `.verification` (`NEslqRuC`),
  `.reconciliation` (`XTOUznxi`).
- **2026-12-21:** **`--about` settled** (cl-vk7 msg 222: Design 1 gives it, nothing said what it writes): devalbo asked
  whether nits are messages to nobody (they are, the guide's short and full forms) and whether item 27 could come in
  (a slice of its own); then "build --about for slices and messages only and leave a note in 27 about how we resolved
  this". The contract's answer 19, TX-11; the note in `backlog-to-carry.md` for item 27.
- **2026-12-21:** reconciled, signed off by cl-rv1 (round 2), the Done when ticked; the slice's branch at `735008b3`
  (tree `67972de1`), `pnpm check` passed there; **handed off to cl-ops1** (msg 593). Carried on the branch: cl-albo1's
  contract copies, `docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.contract.md`, one a contract answer.
- **2026-12-21:** the three parts set `landed-on-parent` by devalbo (`k_a7rVqg`, `sgLKz8Vx`, `yc2DutI8`); `slice-012d-candidate` deleted, its commit `main`'s.
