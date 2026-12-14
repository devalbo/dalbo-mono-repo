# slice-NNN: what a clanker's work costs, what was measured, and where each agent stands

Branch `slice-NNN-<short>`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: commands (`dalbo record work`, `dalbo record measure`, `slik take`, `slik done`, `status`, `sliks --sent`), on slice-013a's wrapper; `dalbo/measures.json`; the skills,
dalbo-work and dalbo-init, with the Claude Code hook they install.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-14**, with Design 18 ("i approve, but i don't want this to be specific to claude code..."), after cl-rp1's three rounds. Not started.

## Why this slice

slice-013a keeps every command; most of what a clanker spends is between commands, thinking and writing, and that isn't kept: three days' cost was read back from transcripts by hand
(`analyses/2026-12-13-dalbo-its-first-days.md`). Numbers the dailies take (timings, test counts, store sizes) are kept as text. And nobody can see what another agent is on, or whether a message was
seen, without asking devalbo: cl-ops1's board does it by hand. devalbo, 2026-12-13: "it's a little sad a sender can't see if an agent has seen/acknowledged their message"; and of the hook: "set it
up as skill and install to clankers via skill, as part of slice 13". slice-013's second half (its notes on `records`).

## Interview

| When       | Asked                                                | Answered, in their words                                                                                                                                                                                                                                                                   | Leads to                                                                              |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| 2026-12-13 | When the clankers' hook is set up                    | "set it up as skill and install to clankers via skill, as part of slice 13"                                                                                                                                                                                                                | Design 2                                                                              |
| 2026-12-13 | What else is in it                                   | "workSpent, from the hook", "measured", "slik take and done", "dalbo status"; "maybe there should be an option to input multiple with a single command invocation"                                                                                                                         | Designs 1 to 6                                                                        |
| 2026-12-13 | workSpent or measured                                | "keep workspent its own thing since its bounded and we think we know what we mean"                                                                                                                                                                                                         | Design 1                                                                              |
| 2026-12-13 | What measured is for                                 | "stuff that might be useful, but we want to get it out of our brain/into a recorder"                                                                                                                                                                                                       | Design 4                                                                              |
| 2026-12-13 | Entering a slik                                      | "seems like we might need to enter/exit a context when claude answers a slik?"                                                                                                                                                                                                             | Design 3                                                                              |
| 2026-12-13 | Seen and status                                      | "maybe an agent could set its status somewhere so other agents can see"; then "yes"                                                                                                                                                                                                        | Design 5                                                                              |
| 2026-12-13 | How it's split                                       | "yes, split it, wrapper and usage first"                                                                                                                                                                                                                                                   | after slice-013a                                                                      |
| 2026-12-13 | A message's id before slice-012                      | "Own name field (Recommended)"                                                                                                                                                                                                                                                             | `answeringSlikNamed`, cl-rp1's 1                                                      |
| 2026-12-13 | A transcript the hook can't read                     | "Write nothing, warn (Recommended)"                                                                                                                                                                                                                                                        | cl-rp1's 3                                                                            |
| 2026-12-13 | Who signs the hook's row                             | "DALBO_CLANKER (Recommended)"                                                                                                                                                                                                                                                              | cl-rp1's 4                                                                            |
| 2026-12-13 | Where `status` and `sliks --sent` go                 | "Into slice-012 (Recommended)"                                                                                                                                                                                                                                                             | Design 7, cl-rp1's call                                                               |
| 2026-12-13 | Reading a message against doing its work             | "i guess i'm trying to get a clearer sense of what this might look like asking what token usage was like for processing the message itself vs. doing the work to fulfill the message"; then "Yes, turnKind (Recommended)"                                                                  | `workSpent.turnKind`: reading, working, replying                                      |
| 2026-12-13 | The note of what a clanker is answering, by worktree | "i feel like there's this underlying assumption that clanker and worktree have to go together and i don't think that necessarily makes sense... i agree that clankers should have a "home worktree", but don't want to preclude them from coordinating how to share working in a worktree" | kept by clanker alone, never by worktree; a clanker's **home worktree** a concept     |
| 2026-12-13 | A turn's tokens counted once                         | "Discuss more"; then "clankers spend tokens responding to messages, and that's what i want to track at the clanker/message level"                                                                                                                                                          | tokens kept on `workSpent`, by clanker and message; a command dalbo runs carries none |
| 2026-12-14 | Approve the design?                                  | "i approve, but i don't want this to be specific to claude code... skill should assist other coding agent frameworks to get to similar behaviors/operation"                                                                                                                                | Approved, with Design 18.                                                             |

## Goal

What a clanker's turn spends is kept as `workSpent`, by a hook the skills install, about the slik it was answering; any number worth keeping is `measured`, several at once; and `dalbo status` and
`dalbo sliks --sent` show, from rows, what each agent is on and what it has seen.

## Done when

- [ ] `dalbo record work` writes a `workSpent` from a turn's usage, about the slik taken, or none, for the bucket: scenarios, each store.
- [ ] The Claude Code hook, shipped in the dalbo-work skill, reads a turn's usage from its transcript and calls it; a turn whose hook fails loses nothing else: tests, the transcript a fixture.
- [ ] `dalbo slik take` and `done` keep the slik in the session's own file, never the store; `ping` takes, `slik --re` leaves: scenarios.
- [ ] `dalbo record measure` takes several, by names from `dalbo/measures.json`, all written or none: scenarios.
- [ ] `dalbo status` and `dalbo sliks --sent`, from rows alone: scenarios.
- [ ] The dailies' numbers recorded as `measured`, the dailies saying so.
- [ ] Each clanker's hook set up with devalbo's say, in its own worktree; the skills say how.
- [ ] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%.
- [ ] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): each command this slice adds or changes, in `docs/guide/commands.md` as built, its options and what it writes; the data pages, README and features with it.

## Design and contracts

1. **`workSpent`, as the data has it** (`docs/guide/data/commands-run.md`): started, how long, model, the four token counts, about the slik it answered or none. Written by **`dalbo record work
   --started <at> --ms <n> --model <name> --in <n> --cache-written <n> --cache-read <n> --out <n>`**, signed by the clanker; the slik from the session's taken one. Its own row, not a measure.
2. **dalbo gives one way in; how it's called is the agent's.** The dalbo-work skill ships a Claude Code Stop hook: it reads the turn's usage from the session's transcript and calls `dalbo record work`.
   Another tool or model calls it however it can. dalbo-init installs it, in the clanker's own `.claude/settings.json`, with devalbo's say. A hook that fails writes to stderr and never stops the turn.
3. **`dalbo slik take <slik>` and `dalbo slik done`:** the slik a session is answering, kept in the session's own scratch file, never the store. One at a time: taking another leaves the first, with a
   `workSpent` for the turns between. Mostly nobody types them: `ping` takes what it found, `slik --re` leaves it. On the hand-kept message ids (`cl-rp1 msg 41`) until slice-012's rows.
4. **`measured`, by a name from `dalbo/measures.json`** (each with its unit), a zod enum read from the file and checked when written. **`dalbo record measure <name>=<value> [<name>=<value>…] [--about
   <kind> <id>] [--from-slik <slik>]`**, all or none. A name not on the list is refused, naming the list; asking for a new one is a slik. A count dalbo can work out from rows isn't a measure.
5. **`dalbo status [<agent>]`,** each agent from rows: the slik it has taken, its latest `workSpent`, what it waits on, what it hasn't read, its latest slik labelled `status`. **`dalbo sliks --sent`:**
   what you sent, who has seen it and when, who has answered. Answered is acknowledged; no row of its own.
6. **The dailies' numbers move in:** the `dalbo slices` timing, test counts by kind, store sizes, the two trend smells' numbers, each a `measured` by the daily.
7. **Lands after slice-013a,** whose wrapper every command here is declared through; `slikSeen` and sliks' rows are slice-012's, so `status` and `sliks --sent` read the hand-kept boxes until then, or wait for it: the reviewer to say which.

**Amended, 2026-12-13,** for cl-rp1's review (its msg 45), with devalbo's answers (the interview above):

8. **Design 7 settled: `dalbo status` and `dalbo sliks --sent` move to slice-012,** with the rows they read; the board and the boxes stay by hand until then. Done when line 5 and step 4 go with
   them.
9. **Before slice-012, a message is named, not linked:** `workSpent.answeringSlikNamed` and `measured.fromSlikNamed`, "or none", as hand-kept (`cl-rp1 msg 41`), beside the `SlikId` fields, which stay
   none till then; slice-012 reads the names across once, into new rows, never changing these.
10. **A transcript the hook can't read writes nothing,** never a zero or half a turn: no usage found, or a field it doesn't know, is a line on stderr. Its test data includes a shape it refuses.
11. **The hook signs as `DALBO_CLANKER`,** set with the session as devalbo starts it (Design 16); unset, nothing is written.
12. **`workSpent.turnKind`,** a zod enum, `reading`, `working`, `replying`: a turn begun by `/dalbo ping` is reading; one that sent a slik, replying; the rest, working. So what a clanker spent on a
    message splits into taking it in and doing it.
13. **A turn's tokens are counted once, on its `workSpent`,** by clanker and message (devalbo: "clankers spend tokens responding to messages, and that's what i want to track at the clanker/message
    level"). A command dalbo runs carries none; one done by hand, `handledBy` `clanker-by-hand`, carries its turn's. Written into `commands-run.md`.
14. **What a clanker is answering is kept by clanker, never by worktree,** in its own folder outside any repo (`~/.local/share/dalbo/agents/<clanker>/answering`), so a clanker that works elsewhere,
    or two sharing a worktree, are each right (devalbo: "don't want to preclude them from coordinating how to share working in a worktree").

**Amended again, 2026-12-13,** for cl-rp1's other look (its msg 47):

15. **A by-hand turn is counted once too:** a `clanker-by-hand` `commandRan` carries tokens only when no hook covers its turn, so before a clanker's hook is installed, and never after. In
    `commands-run.md`.
16. **`DALBO_CLANKER` is set with the session, never in a worktree's files:** devalbo starts each clanker's session with it (`DALBO_CLANKER=cl-vk7 claude`), so two sharing a worktree are each
    themselves. **And a clanker fusses when it isn't** (devalbo, 2026-12-13: "when i assign clanker sould at start of session, it should fuss unreasonably about the variable not being set and tell
    me how i should have started claude"): once told which soul it is, it checks `DALBO_CLANKER`; unset, or another clanker's, it says so loudly, before anything else, with the exact command the
    session should have started with, and keeps saying so at every write it would sign until it's right. The dalbo-work skill and AGENTS.md's first step say it; the hook writes nothing without it.
17. **A ping answered in the same turn is `replying`:** replying wins over reading (cl-rp1's riding point).

**Amended at approval, 2026-12-14** (devalbo: "i don't want this to be specific to claude code... skill should assist other coding agent frameworks to get to similar behaviors/operation"):

18. **Not Claude Code's alone.** What dalbo builds is the one way in, `dalbo record work`, and what it takes: a turn's start, length, model, its four token counts, the slik it answered, signed by `DALBO_CLANKER`. The dalbo-work skill says, for any coding agent, how to call it at a turn's end: from a hook where the
    framework has one, from a wrapper around the agent's command where it doesn't, or by the agent itself as the turn's last step. It ships the Claude Code hook, and for each other framework a section of what that framework offers, its usage's shape, and the call, kept as frameworks are tried; one
    not yet tried says so. A turn whose usage the framework doesn't give writes `workSpent` with the counts it has, said as missing, never guessed. Design 12's `/dalbo ping` reads as `/dalbo poll` or `ping` (slice-012).

## Implementation steps

1. `dalbo record work`, and the session's taken slik: `slik take`, `slik done`.
2. The hook, in the dalbo-work skill; dalbo-init installing it.
3. `dalbo/measures.json`, `dalbo record measure`.
4. `dalbo status`, `dalbo sliks --sent`.
5. The dailies' numbers as measures; the docs; the timings; the docs review and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The hook's time added to a turn's end; `dalbo status` and `sliks --sent` on this repo's store.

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

- **2026-12-13:** Drafted by cl-albo1 from slice-013's notes and devalbo's interview of the same day.
- **2026-12-14:** **Approved** by devalbo, with Design 18, not Claude Code's alone; the catalog and docs line added.
