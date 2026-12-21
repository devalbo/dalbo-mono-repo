# slice-012e: inbox --unread, sliks listed, and status with its message part

Branch `slice-012e-inbox-sliks-status`. Built by clanker-d-albo-vk7, signing as `cl-vk7`; verified by clanker-d-albo-rv1 (`cl-rv1`), apart, then reconciled by cl-albo1; reviewed by cl-rp1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: commands (`inbox --unread`, `sliks`, `status`) over slice-012c's rows and slice-012d's query functions; the catalog; the package's README.

**State: design approved 2026-12-21 by devalbo, "yes, i approve 012e's design", after cl-albo1's walk-through, covering
this plan and `contract.md` as approved by cl-rp1 (msg 158, round 2, risk low); the approval's blobs, the plan's before
this line, `907a8666`, and the contract `cda2973a`. Not started: it starts from `main` once slice-012d lands.** slice-012e (`VUIyQdLW`), part of slice-012.

**Waits on:** slice-012d landed: its query functions (`newSliks`, `owed`, its Design 9 interface) are what these reads
are made of, and its `sliks tx` is what makes messages to read. Known cleared when slice-012d is `landed-on-main`.
Nothing else.

## Why this slice

slice-012d gives each clanker its own view, `poll`. devalbo's questions are about everyone: whom to tell to poll, what a
message said and who has seen it, and how each agent stands. Today each is answered by reading the boxes by hand, or by
asking a clanker. slice-012f switches the boxes over only once these reads exist (devalbo, 2026-12-20: "i don't think
migration should happen until sliks are complete").

## Interview

| When       | Asked                                                      | Answered, in their words                                                                                     | Leads to |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- |
| 2026-12-15 | `status`: its own command, or one view with item 101's?    | "One status view, two sources (Recommended)" (slice-012's)                                                   | Design 3 |
| 2026-12-14 | A bare `inbox`: every clanker's?                           | "no, how about an --unread type of argument" (the catalog's)                                                 | Design 1 |
| 2026-12-21 | `status` isn't built: whole, its message part, or out?     | "can we build stub for non message parts of status?"                                                         | Design 3 |
| 2026-12-21 | `inbox`, with `poll --check` covering one agent?           | "inbox --unread only (Recommended)"                                                                          | Design 1 |
| 2026-12-21 | devalbo never runs `rx`: in `status` and `inbox --unread`? | "can't i ask a clanker to run on my behalf?"; then "clankers can give me commands to run in my own terminal" | Design 3 |

## Goal

devalbo, or any agent, sees from one command each whom a poll is worth sending, what was said and who has it, and how
each agent stands on its messages; each read writes nothing.

## Done when

- [ ] **First, slice-012d's landing findings** (Design 0): the reads refuse an unimported box; `CLANKER_REQUIRED`'s
      advice names both variables; a hook block for a poll typed by name without the `--self` line.
- [ ] `inbox --unread`: a line an agent with messages it hasn't seen, how many and the oldest; nothing written
      (Design 1).
- [ ] `sliks`: every message a line, filtered by writer, addressee, unseen and requests owed, each with who has seen it
      and who has answered (Design 2).
- [ ] `status`: a line an agent, its message part built, its slices part the stub item 101 fills (Design 3).
- [ ] **The contract held:** each case of `contract.md` a scenario or unit case, each seen failing first; the halves
      reconciled.
- [ ] **The docs:** each command's catalog entry first, `inbox --for` and `--all` gone, `sliks`'s line rewritten,
      `status`'s row saying what's stubbed; `.claude/commands/dalbo.md`'s rule 4, where `inbox` with no agent is refused
      today (cl-rp1, msg 157, 1); the package's README; `concepts.md`'s View naming `status` the first.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

0. **First steps, from slice-012d's landing review** (cl-rp1, `slices/slice-012d/reviews/landing/by-cl-rp1.md`;
   cl-ops1, msg 207; devalbo, 2026-12-21, of slice-012d's landing findings: "do them as first steps for 12e... and it's not like this is in production yet"), before Designs 1 to 3, an amendment to the approved design, for cl-rp1 to read:
   - **The reads refuse a box not imported,** as `tx` does (its Design 1): `sliks rx`, `owed`, `receipts`, `poll`, and
     this slice's `inbox --unread`, `sliks` and `status`, each `BOX_NOT_IMPORTED: <agent>'s box holds <file>`, exit 2,
     in place of "nothing new" while the boxes hold messages as files (cl-rp1's 1). The hook, seeing exit 2, lets the
     prompt through, as it does now. **IMP-01.** The words at the land are cl-ops1's (`.claude/commands/dalbo.md`'s
     by-hand line at 1, the README's why the hook waits).
   - **`CLANKER_REQUIRED`'s advice names both variables:** `start the session as yourself: DALBO_CLANKER=<you>
     DALBO_AUTHOR=<you> claude`, as `souls/STARTING.md` reads (cl-rp1's 2; `agentAsked.ts`, `poll.feature`, the
     catalog). **CLANKER-03.**
   - **A hook block for a poll typed by name** drops the `--self is …` line its `poll --self` printed, showing what the
     poll typed would (cl-rp1's 3, a nit). **HOOK-06.**

1. **`dalbo inbox --unread`** (devalbo: "inbox --unread only (Recommended)"; the catalog's 2026-12-14 answer): every
   agent with a message to it not yet seen, a line each, by agent name:

   ```text
     <agent>: <n> unseen, the oldest <writer>/<N> @ <Mon D HH:MM:SS> UTC
   ```

   or `nothing unseen`. Takes no agent, so devalbo's own shell can run it. **No `--for` and no `--all`:** one agent's
   unseen is `poll <agent> --check` (slice-012d's R13b), or `sliks --to <agent> --unseen` (Design 2). A bare `inbox`,
   without `--unread`, is a usage error, exit 2, naming `--unread`, so a later `inbox <agent>` isn't ruled out by habit.
   Its "unseen" is slice-012d's `newSliks`, per agent: the same rule, one definition.

2. **`dalbo sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]`:** every message, oldest first, a
   line each, the filters together narrowing:

   ```text
     <writer>/<N> → <agent>[, <agent>…] @ <Mon D HH:MM:SS> UTC: <its first line>[  (request)]
       <agent>: seen <time>[; accepted | declined: <why> | questioned[: <why>]][; answered by <writer>/<M>]
   ```

   A message to nobody prints `→ nobody` and no lines under it. **A superseded message and its successor say so**
   (cl-rp1, msg 157, 2), on the header after the first line: `  (superseded by <writer>/<M>)` and `  (supersedes
   <writer>/<N>)`, both always listed, so the history reads whole. The second line, one for each agent it's to, says who
   has seen it and what came of it; an agent that hasn't seen it, `<agent>: not seen`. `--unseen` and `--owed` need
   `--to` (refused `AGENT_REQUIRED` without it, naming `--to`): the messages that agent hasn't seen, or the requests it
   owes, by slice-012d's `newSliks` and `owed`. `--from <you>` is "what I sent", the catalog's `--sent` (slice-012's Design 5) without a word of its own. **Names only, no `--self`** (devalbo, 2026-12-21: "Names only (Recommended)"): a filter is no act, and `--to --self` would read `--self` as `--to`'s agent. None found: `no messages`. Writes nothing.

3. **`dalbo status`: one view, two sources, its slices part stubbed** (slice-012's R9; devalbo: "can we build stub for
   non message parts of status?"). A line an agent, by name:

   ```text
     <agent>  messages: <n> unseen, <m> owed  slices: in item 101's view, not yet
   ```

   **The agents** are those the rows name: every message's writer and addressee, and every slice's owner, devalbo among them. **devalbo reads through a clanker** (cl-rp1, msg 157, 3; devalbo: "can't i ask a clanker to run on my behalf?", then "clankers can give me commands to run in my own terminal"): a clanker runs `sliks --to devalbo --unseen`, a read, and tells devalbo what's there, then gives devalbo `pnpm dalbo sliks rx devalbo --author devalbo` to run in their own terminal, which marks them seen as devalbo's act; so devalbo's unseen count falls as anyone's does; item 115's list of agents known replaces this when it's built. **The message part** is slice-012d's
   `newSliks` and `owed`, counted. **The slices part is a stub:** the same fixed words on every line, so the layout is
   set and item 101's view fills it without moving the message part; a test holds the words, so the stub is never
   mistaken for a result. `status --agent <agent>` (the catalog's) is one line, the drill-in item 101 designs. Writes
   nothing.

**Said, not settled here** (cl-rp1, msg 157, 4 to 7): `sliks` unfiltered prints every message, about 1,200 after
slice-012f, with no limit for now, a limit or paging left to use; a long first line is printed as it is, never cut;
no drawing, the drawing rule (slice-012d's Design 13) being for interactions, and reads having none, though one of
Design 8's overlaps would help item 182's review; `answered by <writer>/<M>` here against `receipts`' `answered by
   msg <M>`: here the answer's writer is any addressee, so it's named, where in `receipts` it's the reader the line
begins with.

4. **Reads, recorded as reads:** each is kept as a `commandRan` at its author's next write (slice-013a), moving no
   agent's `since` (slice-012d's Design 6: only `poll`, `sliks receipts` and `slices --changed` count as looks).

5. **The query functions, slice-012d's, reused:** `newSliks` and `owed` (its Design 9 interface), each read through it,
   never a second definition; `pageOfMessage` for `sliks`'s addressee lines; `agentsOf`, `unread`, `listed` and `standing` new beside them (the contract's interfaces), each a structure under its zod schema,
   its rendering apart.

6. **In halves, the contract at design** (as slice-012d's Design 10): `contract.md` beside this plan, the slice's
   branch holding the design and contract alone. **Risk: low**, reads alone, no new fact kind, over queries slice-012d
   builds and tests; halves kept as slice-012 planned them ("Halves for each"), unless devalbo says otherwise at its
   start.

7. **The catalog first:** `inbox`'s tree line and row rewritten (`--for`, `--all` gone; "from the boxes' files" gone,
   slice-012d's Design 11 handing it here); `sliks --to <agent>  the inbox: --unread, --awaiting` rewritten as Design
   2; `status`'s row saying what's stubbed.

8. **Overlaps, noted for review, not settled here** (devalbo, 2026-12-21: "if we have duplicative capabilities across
   commands, make notes for now so we can review for later"; backlog item 182). Each answer has one definition beneath
   it, the query function, so the overlaps are in the commands' words, not their rules:
   - `inbox --unread`'s counts and `status`'s `unseen`: the same number, per agent.
   - `sliks --to <agent> --unseen`, `poll <agent> --check`'s `## new` and `sliks rx`: the same messages, `rx` alone
     marking them.
   - `sliks --to <agent> --owed` and `sliks owed <agent>`: the same requests.
   - `sliks --from <you>` and `sliks receipts --self`: what came of what was sent, all of it or since the last look.
   - `status --agent <agent>` and `poll <agent> --check`: one agent's standing, counted or listed.

9. **Not here:** `status`'s slices part, `--agent`'s drill-in and the other views (item 101); agents known (item 115);
   the critical path (item 117) and the questions waiting (item 109); `slik show` and `slik read` (item 25); the
   switch-over (slice-012f).

## Implementation steps

Written by the builder from the approved design and contract, in `implementation.md`.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

Each case of `contract.md`, by its tag, on every store set it's for.

## Timings

`status` and `sliks` on the shared store's size of messages, against reading the boxes by hand today (`by-hand.md`).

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

- **2026-12-15:** split out of slice-012 by devalbo, 012e `VUIyQdLW`: the reads, `status`'s message part.
- **2026-12-21:** **designing,** devalbo: "yes, start designing 012e while 012d builds". Interviewed: `status` stubbed
  past its message part ("can we build stub for non message parts of status?"); `inbox --unread` alone ("inbox --unread
  only (Recommended)"). Drafted by cl-albo1, with `contract.md`; next, cl-rp1's design review.
- **2026-12-21:** cl-rp1's design review (msg 157): changes asked, risk low. 1, `.claude/commands/dalbo.md` in the docs; 2,
  supersedes shown both ways, SLIKS-06; 4 to 7 said in the plan; 3, devalbo kept in `status` and `inbox --unread`,
  reading through a clanker (devalbo: "clankers can give me commands to run in my own terminal"). Back to cl-rp1 (msg 573).
- **2026-12-21:** **approved by cl-rp1,** round 2, risk low (msg 158); next, devalbo's approval.
- **2026-12-21:** **approved by devalbo:** "yes, i approve 012e's design". Starts once slice-012d lands.
- **2026-12-21:** its owner cl-albo1, with the approval's note, set by devalbo (`QEc7CngF`).
- **2026-12-21:** made ready to start: `contract.md` brought in line with slice-012d's build (its answers 16, 24, 25, 27,
  31 and 33, a bare `sliks` today a usage error, the step sentences as built), no design changed; the plan in 012d's
  form, which `slice start --plan-from` took.
- **2026-12-21:** before the start, the halves' contract questions (cl-vk7 msg 231, cl-rv1 msg 259): `sliks`' filters take
  names only (devalbo: "Names only (Recommended)"), `status --agent` too; the rest answered in `contract.md`.
- **2026-12-21:** slice-012d's landing findings 1 to 3 made this slice's first steps, Design 0 (devalbo: "do them as
  first steps for 12e"); for cl-rp1 to read as an amendment.
- **2026-12-21:** **started** by devalbo on slice-012d's candidate, `e30ac829` (devalbo: "let's be optimistic about
  candidate"), named `slice-012d-candidate`: `EGsF4uMQ`, `gOoYoMv9`; the branch `slice-012e-inbox-sliks-status`,
  `681e4dd4`; set `building` (`6XmzP-gI`). The halves added and assigned, `.implementation` cl-vk7 (`YoyJCGWz`,
  `zJvneL8L`), `.verification` cl-rv1 (`H7Wo7QLm`, `2XyfLWAI`), `.reconciliation` cl-albo1 (`TerGFikh`, `oZWD-1VH`),
  after a first try that started them before adding them, refused, nothing written. The contract committed at
  `1286a8ec`; the halves to plan (msg 596).
