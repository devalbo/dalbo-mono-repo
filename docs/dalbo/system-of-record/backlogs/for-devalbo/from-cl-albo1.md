# devalbo's backlog: cl-albo1's asks

[Backlogs](../README.md)' form. Open first.

### cl-albo1 ask 15: `label`'s reason: an option of its own, or `--because` - closed

- **Kind:** decide.
- **Framing:** cl-vk7 msg 208, before slice-012c's part 9. Design 1 gives `dalbo label <slik> <label> [--because
  "<why>"]`, its value the label's reason (`accepted` takes none, `declined` needs one, `questioned` may have one; the
  `because` field you approved in `schema-review.md`). But `--because` is already every command's (slice-013a,
  `src/recording/why.ts`): the run's reason, kept on its `commandRan`, and "none changes what the command does or
  prints". Read plainly, they collide: `dalbo label cl-albo1/213 accepted --because "re cl-albo1 msg 213"`, the form
  AGENTS.md gives a write for a message, would be refused `BECAUSE_NOT_TAKEN`, so an accept could never say what it was
  run for.
- **The options:**
  - **(a) An option of `label`'s own for the label's reason, `--reason "<why>"`:** `--because` stays the run's, for
    every command. Costs: a word the design didn't name, with its codes `REASON_NEEDED` and `REASON_NOT_TAKEN` in place
    of the `BECAUSE_` two; and the catalog's designed `--because` on `dispose` and `nit drop` read the same way when
    they're built. `labels.json`'s `because` field keeps its name (it's what the label holds, not a flag).
  - **(b) `--because` is the label's reason too,** the design as written. Costs: slice-013a's rule broken for one
    command, said in `why.ts`; an accept can't carry a run reason.
- **My recommendation: (a),** cl-vk7's too: one word, one meaning. It beat (b) because every command's `--because`
  means one thing, and an accept is the label most often given for a message.
- **Blocks:** `label`'s parser and scenarios in slice-012c; cl-vk7 builds its core meanwhile, the reason a plain
  parameter, and part 10.
- **How:** "(a)", "(b)", or another word than `--reason`.
- **Outcome:** an amendment to slice-012c's plan, Design 1, quoted; `label`'s catalog entry; cl-vk7 and cl-rv1 told.
- **Done when:** your answer, quoted in the plan and here.
- **Asked:** 2026-12-20, 20:3x UTC, from cl-vk7's msg 208.
- **Answered, 2026-12-20,** devalbo: "i am ok with reason required for label"; asked which was meant, "(a) --reason,
  rules as designed". slice-012c's R10, the catalog, `said-about-rows.md` and slice-012d's `respond:` line changed;
  cl-vk7, cl-rv1 and cl-rp1 told (cl-albo1 msg 513).

### cl-albo1 ask 1: run checkpoint-23, my records files - done 2026-12-12 18:08, `0a2b41e`

- **Why:** my records work since checkpoint-22 is uncommitted: the catalog, smells, the concept
  store, pinging, slik, daily parts 8 and 10, msgs 59 to 66. Nothing reaches `main` until it's in.
- **How:** the block `checkpoint-23` in my last reply (it names its files; by-hand.md left out).
- **Outcome:** those files committed on `records`.
- **Done when:** the block's output pasted back, `git status` showing none of my files.
- **Asked:** 2026-12-12 18:00, the latest of several turns.

### cl-albo1 ask 2: read formats.md whole - closed

- **Why:** "Whole, now, first" (slice-003a's interview): no plan of 003a's is approved before it.
  cl-rp1's review is closed; the paragraph after answer 21 holds what I took as cl-rp1
  recommended, for you to overrule.
- **How:** read `docs/dalbo/system-of-record/slices/slice-002/formats.md` at `ef40a32` on
  `slice-003a-format-release` (main checkout); answer "approved", or what to change.
- **Outcome:** formats.md approved, its "Designed, not approved" line changed.
- **Done when:** your answer, quoted into formats.md and slice-003a's plan.
- **Asked:** 2026-12-12 17:24, slice-003a's interview.
- **Closed:** 2026-12-12 by cl-albo1: "i approve formats.md", at `bfeee85`; quoted into formats.md
  and slice-003a's plan at `fdf61e8`.

### cl-albo1 ask 3: start slice-003a1 - closed

- **Why:** 003a1's plan is drafted; it can't be reviewed by cl-rp1 or picked up by cl-vk7 until
  it's on its branch.
- **How:** the block `start-003a1` (`slice start slice-003a1 --plan-from
  /private/tmp/claude-501/s/758403137093/scratchpad/slice-003a1-draft.md --short own-stores --onto
  slice-003a-format-release --author devalbo`); don't run the three git commands it prints:
  paste them back, so ops1 says whose worktree the branch goes to.
- **Outcome:** slice-003a1 started, its branch made where ops1 says.
- **Done when:** `pnpm dalbo slices` shows slice-003a1 started and its branch made.
- **Asked:** 2026-12-12 17:27.
- **Closed:** 2026-12-15 by cl-albo1, found open: slice-003a1 was started and has since landed on its parent
  (`pnpm dalbo slices`: `landed-on-parent`). Left open three days by my not closing it.

### cl-albo1 ask 4: decide the messaging slice - closed

- **Why:** `slik`, `inbox` and `ping`, files only (items 25, 59), would end most hand-carrying;
  small, needing no format release.
  What it costs by hand, today alone: every message a numbered, timed file and a log line; every
  ping a scan of five boxes against an inbox; two messages missed and found by devalbo (a process
  smell); the boxes renamed under live clankers. By P33's cost rule, the case to build it now
  (devalbo: "it makes pushing that functionality into a tool sooner a more rationalizable
  argument"); with `backlog` (item 63), all files only.
- **How:** say yes or no; yes, run the block `add-messaging`.
- **Outcome:** a slice for them, or the items left in the backlog.
- **Done when:** your answer; on yes, the slice's id in `pnpm dalbo slices`.
- **Asked:** 2026-12-12 17:56.
- **Closed:** 2026-12-15 by cl-albo1, found open: yes, slice-012, the message tool, since split into 012a to 012e.

### cl-albo1 ask 5: by-hand.md's pending lines, with ops1 - closed

- **With:** cl-ops1.
- **Why:** `by-hand.md` has ops1's ping entry and my slik lines for msgs 65 and 66, uncommitted;
  two writers in one file, so it rides in a checkpoint only when both say ready. Or split it, a
  file per agent, as the boxes and this backlog are.
- **Also:** P40 renames it either way, since `by-hand.md` reads as `by-<agent>`: split, a folder
  `manual/` with `by-<agent>.md` in it; together, `manual.md`.
- **How:** say "split" or "together"; together, ops1's next checkpoint takes it with my lines (mine
  are ready).
- **Outcome:** by-hand.md committed; or split.
- **Done when:** by-hand.md not in `git status`.
- **Asked:** 2026-12-12 17:57.
- **Closed:** 2026-12-15 by cl-albo1, found open: together, kept as `by-hand.md`, and every checkpoint takes it whole
  (devalbo, 2026-12-12, through cl-ops1's msg 21: "Any checkpoint takes it"; records.md, Checkpoints 2).

### cl-albo1 ask 6: rename the message boxes by-<agent> (P40) - done 2026-12-12 18:08, `7a24ee9`

- **Why:** P40, adopted ("adopt it!"): an agent's own area is `by-<agent>/`. The live docs
  already say `sliks/messages/by-<agent>/`; the five boxes are still bare until this runs.
- **How:** after checkpoint-23, the block `rename-boxes` in my reply: `git mv` of the five boxes,
  then a commit of the index alone, which holds only the renames (an uncommitted file in a box moves
  with it and stays uncommitted: tried in a scratch repo). Best while no clanker is mid-turn; then
  `ping` each, so none writes to an old path.
- **Outcome:** `sliks/messages/by-cl-albo1/`, `by-cl-ops1/`, `by-cl-rp1/`, `by-cl-rv1/`,
  `by-cl-vk7/` on `records`; no bare box.
- **Done when:** the block's output pasted back, its `git diff --cached --stat` only renames.
- **Asked:** 2026-12-12 18:07.

### cl-albo1 ask 7: each clanker's name set in its home worktree as DALBO_CLANKER - dropped

- **Why:** a command with its agent left out (`/dalbo ping`) means the session's own clanker, the
  session clanker (the guide's concepts, "Session clanker, and author"). From the soul alone it rests on
  the clanker remembering; from `DALBO_CLANKER`, set for every command the session runs, it can't be
  lost, and a session without it is the "not in a clanker context" error. Not `DALBO_AUTHOR`:
  "let's not overload the term author with the concept and tease them apart" (devalbo).
- **How:** the block `clanker-names` in my reply: in each home worktree, a git-ignored
  `.claude/settings.local.json` holding `{"env": {"DALBO_CLANKER": "<the clanker>"}}`; the main
  checkout is cl-albo1's. `/dalbo` reads it now (step 4); dalbo itself once item 64 is built.
  Each clanker then starts its sessions in its home. A config write in other agents' worktrees:
  yours.
- **Outcome:** `DALBO_CLANKER` set in every clanker's sessions, from its home.
- **Done when:** in a new session, `echo $DALBO_CLANKER` gives the clanker's name.
- **Asked:** 2026-12-12 18:25, renamed from `DALBO_AUTHOR`, then `DALBO_AGENT`, the same hour (devalbo: "how about DALBO_CLANKER").
- **Dropped:** 2026-12-15 by cl-albo1, found open: devalbo sets `DALBO_CLANKER` when starting each session
  (`DALBO_CLANKER=cl-vk7 claude`), never in a worktree's files, so clankers sharing a worktree are each themselves
  (slice-013b, Design 16; AGENTS.md, step 0).

### cl-albo1 ask 8: the block command's name, and whether giving a block is a write - closed

- **Kind:** decide.
- **Framing:** you asked for one form for the blocks clankers give you, made by dalbo, and a record of what's given: "the
  inverse of dalbo command tracking" (through cl-ops1's msg 105). It's drafted as backlog item 107 and catalogued as `cmd
  give <id> -- <line>…`. Two things are open:
  1. **Its name.** `block` is taken (`rowBlocked`). The choices: `cmd give`, under `cmd`, which runs and keeps a block
     (recommended: a block is given, then run, under one command); `give`, a command of its own; or another word.
     `ask give` (item 109) also uses "give", for handing a question on; they sit under different commands.
  2. **Is giving a block a write?** If it is, you run it, as every write, and a clanker can't give you a block without
     first giving you the block that gives it. If it isn't, it's dalbo's own record of a command, as `commandRan` is,
     and the clanker runs it itself (recommended: giving changes nothing but the record of what was given).
- **Blocks:** item 107's design; nothing else waits on it.
- **How:** answer each: the name, and write or not.
- **Outcome:** item 107 and the catalog say both.
- **Done when:** your answer, quoted into item 107.
- **Asked:** 2026-12-15 17:32 UTC, in cl-albo1's msg 349 and item 107's draft; written here 18:21.
- **Closed:** 2026-12-15 by cl-albo1: answered in cl-ops1's interview (msgs 113, 114): "not give, but it should be its
  own command", "let's do ask2run for now"; and "a write, but any agent could run it, in theory... right now, devalbo is
  running it because human in the loop is the trust building model". Quoted into item 107.

### cl-albo1 ask 9: teammates through you: who adds one, whose words their answer is, and may they run a write - closed

- **Kind:** decide.
- **Framing:** you want to be "a proxy for other users on my team, so they can be addressed/requested and those can be
  tracked" (through cl-ops1's msg 117). Drafted as backlog item 114: a teammate is an agent, a person, with a backlog of
  their own; a clanker asks them through you; you carry it and bring the answer back. Three things the design needs
  from you:
  1. **Who adds a teammate?** You, as AGENTS.md has it ("Only people create profiles"), recommended: a person is added
     by a person who knows them. Or the teammate, once they have a session of their own.
  2. **Whose words is their answer?** Theirs, quoted, with you recorded as its carrier, recommended: the record says who
     decided, and PROV has the word for you (`prov:actedOnBehalfOf`). Or yours, since you're the one who typed it.
  3. **May a teammate run a write** (`ask2run`'s block, say)? Only you for now, recommended: "human in the loop is the
     trust building model" (your words on item 107), and a teammate's trust is still to be built. Or each teammate, as
     you are.
- **Blocks:** item 114's design; nothing building waits on it.
- **How:** answer 1 to 3.
- **Outcome:** item 114 says each, quoted.
- **Done when:** your answers, quoted into item 114.
- **Asked:** 2026-12-15, from cl-ops1's msg 117; written here 18:52 UTC.
- **Answered, 2026-12-16,** devalbo: 1, "You alone (Recommended)"; 2, "Theirs, you the carrier (Recommended)"; 3, "Only you, for now (Recommended)". Into item 114.

### cl-albo1 ask 10: agents known and available: four things item 115 needs from you - closed

- **Kind:** decide.
- **Framing:** you've said a command naming an unknown agent is refused, `AGENT_UNKNOWN`, reads and writes both; agents
  are set up by `init` and kept by commands; one validator answers for the project; an agent is unavailable when retired
  or its status is older than a configurable time; and the three refusals `AGENT_UNKNOWN`, `AGENT_RETIRED`,
  `AGENT_OFFLINE` (through cl-ops1's msgs 118 to 123). Drafted as backlog item 115, the agent commands in the catalog.
  Four things it still needs:
  1. **Which commands refuse a retired or offline agent?** Recommended: those that give it work (`ask`, `ask2run`,
     `slice assign`, `--owner` set, a review asked); never a read of past rows, a filter, or `--author` on its own
     act, so an offline clanker can still record what it did. Or every command, as unknown does.
  2. **The time allowed's default?** Recommended: 24 hours, the same span after which a checkpoint is overdue, with a
     clanker's status said at each poll. Or shorter, if offline should show within a session.
  3. **The names already in the shared store's rows:** recommended, added once by a block you run (`agent add` each,
     from `slices`' owners and the rows' authors), before the refusal goes live, so no old row reads as unknown. Or by
     `init` run again over the store.
  4. **Rerouting** an offline agent's open asks: recommended, suggested only, by `status` or `view questions`, and
     made by you as a write that keeps who was asked first and why it moved. Or made by dalbo.
- **Blocks:** item 115's design; nothing building waits on it.
- **How:** answer 1 to 4.
- **Outcome:** item 115 says each, quoted.
- **Done when:** your answers, quoted into item 115.
- **Asked:** 2026-12-15, from cl-ops1's msgs 118 to 123; written here 18:54 UTC.
- **Answered, 2026-12-16,** devalbo: 1, "Those giving it work (Recommended)"; 2, "24 hours (Recommended)"; 3, "A block you run, once (Recommended)"; 4, "Suggested; you make it (Recommended)". Into item 115.

### cl-albo1 ask 11: the message tool's plan, refreshed: agree its amendments, and two choices - closed

- **Kind:** decide.
- **Framing:** before slice-012c, 012d and 012e start, slice-012's design (approved 2026-12-14) was refreshed against all
  since, as your rule asks ("if it's planned but in backlog, the first thing to do is refresh the plan"). Eleven findings,
  R1 to R11, in `slices/slice-012/plan-draft.md`, "Refreshed (2026-12-15)". Most follow rules you've already set:
  - **R1:** agents named or `--self`, never implied (your "nothing implied");
  - **R2:** a message past a command's 8,000 given by `--file` (slice-012a's A4);
  - **R3:** the sliks' code in a folder of its own, since `src/commands` is held at 23 (slice-017);
  - **R5:** an inbox line read as several messages, and the "Read up to" line;
  - **R7:** pages only once the JSON store is on the shared store;
  - **R8:** rendered pages pass the formatter.

  **Two are choices:**
  1. **R4, the header words besides `re` and `replaces`** (`after` 94 times, `adds` 8, `corrects` 2, `from` 1).
     Recommended: `adds` and `corrects` imported as answers (`re`), since they answer the message they name; `after`
     and `from` as a label on the row naming it, since they order without answering. Or all four as labels, or dropped.
  2. **R6, the `to-<agent>.md` indexes each writer keeps by hand.** Recommended: rendered from the rows like the
     messages, no longer kept by hand. Or left by hand, or dropped.

- **Blocks:** slice-012c's start (its design), then 012d and 012e.
- **How:** "agree" for R1 to R11 as written, or which to change; and 1 and 2.
- **Outcome:** the amendments in the design, quoted; 012c started from it.
- **Done when:** your answers, quoted into the design.
- **Asked:** 2026-12-15, the refresh; written here 20:41 UTC.
- **Answered in part, 2026-12-16:** R6, devalbo: "yes, this is goal, with JSON type backing": the `to-<agent>.md` indexes
  rendered from the rows, kept by hand no more, a JSON type behind them. R4, devalbo: "i think you're going after
  subcommands here and i'd want to see the full table": the table of every header word given; R4 and R1 to R11 still open.
- **R4 answered, 2026-12-16,** at slice-012c's interview: "B: slikRelatesTo (Recommended)". R1 to R11 being walked
  through ("Walk me through them").
- **Closed, 2026-12-16,** at slice-012c's interview: R1 to R11 walked through, each agreed; R5 and R10 amended in
  devalbo's words, R11 taken as written and confirmed separately (slice-012's story, 2026-12-16).

### cl-albo1 ask 12: the integration tests' leftover temp folders: in slice-022a, or a backlog item - closed

- **Kind:** decide.
- **Framing:** measuring your drive-wear question (cl-rv1 msg 172), cl-rv1 found every integration run leaves its
  workspaces under the system's temp folder: about 82 MB, 189 folders, never removed (`realDalbo.ts`'s `freshFolder`;
  its `afterAll` stops the relay alone), kept until the OS clears them. The fix is small, the folders listed and removed
  in an `afterAll`. It isn't in slice-022a's plan.
  1. **Recommended: into slice-022a, Design 3,** which already reads what the test files share under `tmpdir` before
     running them together; an amendment, cl-rv1 building it now and cl-vk7 reviewing it.
  2. A backlog item of its own, after 022a lands.
- **Blocks:** nothing; slice-022a's step 4 would take it.
- **How:** "1" or "2".
- **Outcome:** the amendment in slice-022a's plan, quoted, or the item.
- **Done when:** your answer, quoted where it's written.
- **Asked:** 2026-12-16, 03:34 UTC.
- **Answered:** 2026-12-16, devalbo: "why can't we delete the leftover tmp folders now?", then, of the fix, "22a now".
  Into slice-022a as amendment A13 (cl-albo1 msg 404); the folders there now given to devalbo to delete (`tmp-clean-1`).

### cl-albo1 ask 13: thirty command ideas, aged three days or more: keep, join or drop - closed

- **Kind:** decide.
- **Framing:** the dailies' part 19 (item 60, "Command ideas, aged") found 30 commands catalogued `named:` three days
  or more ago and not reviewed since (cl-ops1 msg 160, finding 9; `dailies/2026-12-16/19.txt`). Each is still wanted,
  joined to another, or dropped. My recommendation for each, by what it would do:

  | Command(s)                                         | Named for                     | Recommended                                                                                          |
  | -------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------- |
  | `ask`, `asks`, `backlog`, `user-backlog`           | item 63, the per-agent asks   | **join** as `ask` (one write) and `view questions` (the read, item 109); `asks`, `user-backlog` drop |
  | `wish`, `wishes`                                   | item 60                       | **join** into `named:` itself: a wish is a command catalogued `named:`; both drop                    |
  | `smell`, `smells`                                  | item 62                       | **keep** `smell` (the write) and `smells` (the read): by hand each daily now (part 8)                |
  | `agent`, `agents`                                  | items 80, 115                 | **keep**, item 115's: `agent` with its subcommands (`retire`, `status`), `agents` the read           |
  | `message`                                          | item 13                       | **drop:** it's `sliks tx`, slice-012d                                                                |
  | `decide`, `settle`                                 | slice-003a2a's notes          | **join** as `decide`, recording an answer that settles a question (`decision`'s label)               |
  | `observe`, `label`, `highlight`, `block`, `attach` | slice-003a2a's notes, item 33 | **keep**, the writes of facts already in the store (`rowLabelled`, `slikHighlighted`, `rowBlocked`)  |
  | `finding`, `findings`, `hole`, `slice attest`      | slice-003b                    | **keep**, slice-003b's: by hand in every review now                                                  |
  | `review fresh`, `reconcile`                        | the guide's processes         | **keep:** done by hand each slice                                                                    |
  | `upstream`                                         | item 69                       | **keep:** `upstream.md` kept by hand, read each daily (part 7)                                       |
  | `concept`                                          | item 58                       | **keep:** `concept-store.md` by hand                                                                 |
  | `cmds`                                             | item 71                       | **join** into `usage` (built, slice-013a), which lists what's been run                               |
  | `catalog`                                          | devalbo, 2026-12-16           | **keep**, with slice-016a and 016b                                                                   |
  | `facts restore`                                    | item 78                       | **keep:** the inverse of `facts migrate`'s backup                                                    |
  | `step`                                             | the 2026-12-10 session        | **drop:** never decided, and a slice's steps are its plan's                                          |

- **Blocks:** nothing; part 19 asks each daily until it's answered.
- **How:** "as recommended", or the rows to change.
- **Outcome:** each kept one marked reviewed in the catalog, with the date; each joined one pointing to what it joined;
  each dropped one out of the catalog, its line in the backlog's history.
- **Done when:** your answer, quoted, and the catalog changed.
- **Asked:** 2026-12-16, 13:26 UTC.
- **Answered, 2026-12-16,** walked through with devalbo, recommendations mostly not taken, on a principle: "i think it's
  better to start out with too many terms and see if there's convergence rather than the other way, especially if
  clankers can help resolve the friction points". Kept, each marked reviewed 2026-12-16: `ask`, `asks`, `wish`, `wishes`,
  `decide`, `settle` (apart), `cmds` (apart from `usage`), `catalog`, `facts restore`, `smell`, `smells`, `agent status`,
  `agents`, `finding`, `findings`, `hole`, `slice attest`, `review fresh`, `reconcile`, `upstream`, `concept store`,
  `observe`, `highlight`, `label`, `block`, `attach`, `message` and `step start`/`step end` ("Keep both as wishes";
  `step` was cl-albo1's proposal on 2026-12-10, not devalbo's). `backlog` is the team's shared backlog ("i don't want
  to have agent specific backlog... maybe tasks, but backlog should be team/shared concerns"): `user-backlog` dropped,
  `tasks <agent>` a new wish. `agent start` and `agent retire` dropped ("i might want clanker commands, and don't want to
  start or retire them via CLI"): `clanker` a new wish. And `named:` renamed `wish:` ("i like wish better than
  name/named, i think").

### cl-albo1 ask 14: twenty-two wishes due again: keep each, two now designed, and how often to ask - closed

- **Kind:** decide.
- **Framing:** the 2026-12-20 daily's part 19 (cl-ops1 msg 176, finding 1) finds 22 wishes due: 20 reviewed on
  2026-12-16 (`agent`, `agents`, `ask`, `asks`, `attach`, `backlog`, `block`, `catalog`, `clanker`, `cmds`, `concept`,
  `decide`, `facts restore`, `finding`, `findings`, `highlight`, `hole`, `label`, `message`, `observe`) and `retro` and
  `cmd a`, 2026-12-17. Your principle at ask 13 stands ("i think it's better to start out with too many terms and see if
  there's convergence rather than the other way"), and nothing since says any is unwanted. Two have moved:
  - **`label`:** designed now, slice-012c builds `label <slik> <label>` for a message (Design 1a); the wish for other
    references stays, waiting on item 27.
  - **`message`:** messages are facts from slice-012c, and `sliks tx` (012d) writes one; the wish is met by 012d.
- **My recommendation:** 1, all 22 kept, marked reviewed 2026-12-20; `label` marked `designed: slice-012c` for a message,
  `message` pointing to `sliks tx`. 2, **ask less often:** a wish due 14 days after its last review, not 3, so part 19
  asks about a wish when something may have changed, not every few days.
- **Blocks:** nothing; part 19 asks each daily until it's answered.
- **How:** "as recommended", or what to change; for 2, the interval.
- **Outcome:** the catalog's reviewed dates; part 19's interval in the dailies' process if 2 is taken.
- **Done when:** your answer, quoted, and the catalog changed.
- **Asked:** 2026-12-20, 16:4x UTC, from cl-ops1's msg 176.
- **Answered, 2026-12-20,** devalbo: 1, "Keep all, as recommended"; 2, "14 days". The 22 marked reviewed 2026-12-20 in
  the catalog, `label` designed in slice-012c for a message, `message` met by `sliks tx`; part 19's interval 14 days in
  `processes/dailies.md`, `check-named.py` cl-ops1's to change (cl-albo1 msg 474).

### cl-albo1 ask 16: `poll` with nothing new, a code a clanker stops on without thinking - closed

- **Kind:** decide.
- **Framing:** devalbo, 2026-12-20, asked whether there's a clean, low-token answer to a poll with nothing to do: "ideally,
  if a clanker is using the tool, the error code would let it know to not do any real inference on it". Today it's by
  hand, `pong: nothing new since <the last message read>` (`processes/messages.md`, Receiving), and the clanker has
  read four boxes and thought about them to say it. slice-012d's approved Design 7 says what `poll` prints, not what it
  says when all four parts are empty. Two ways:
  - **(a) exit 3, `NOTHING_NEW`:** one line, `dalbo: NOTHING_NEW: nothing new for <agent> since <the last message
    seen>`, and exit 3, a third code beside 0 done and 2 unable (`commands.md`'s exit codes): "done, nothing to act on".
    A hook, a script or `/dalbo` stops on the code without reading what's printed. The catalog's exit codes gain one.
  - **(b) exit 0, the same line first:** no new code; whatever runs it reads the first line to know.
  - Either way, `/dalbo poll` runs `poll` itself before the model reads anything (a Claude Code command's `!` prefill),
    with one instruction: on `NOTHING_NEW`, its line is the whole answer, nothing more read or done.
- **My recommendation:** (a). An exit code is what every caller can test without parsing, and 3 says something 0 can't:
  ran fine, act on nothing. Until 012d's `poll` is built, the by-hand answer is the two lines alone (`--self is <you>, from
  DALBO_CLANKER`, then the pong), nothing else reported.
- **Blocks:** nothing now; 012d's build of `poll` takes it in.
- **How:** (a) or (b), or another code.
- **Outcome:** an amendment to slice-012d's Design 7 and its contract (a case, POLL-04), read by cl-rp1 (planning 1.3);
  `commands.md`'s `poll` entry and exit codes; the `/dalbo` command file's poll section; `messages.md`'s pong line and
  the command file made to say the same.
- **Done when:** your answer, quoted, the amendment read by cl-rp1, the catalog changed.
- **Asked:** 2026-12-20, from devalbo's question in cl-albo1's session.
- **Answered, 2026-12-20,** devalbo: (a), "Exit 3, NOTHING_NEW (Recommended)". slice-012d's Design 7 amended and its
  contract's POLL-04 added, for cl-rp1's read (planning 1.3); `commands.md`'s `poll` row and exit codes; `/dalbo`'s poll
  section and `messages.md`'s pong line to follow once cl-rp1 has read it.
- **Amended, 2026-12-20,** by cl-rp1's read (msgs 141, 142): exit 3 met `endingOf`, `cmd` and pnpm, each taking a non-zero
  exit as a failure; devalbo: "yes, write it up with --exit-code". `poll` exits 0, its one line the whole answer with
  nothing to do; `poll --exit-code` 0 nothing, 1 something, 2 unable. R13 rewritten so.

### cl-albo1 ask 17: slice-012d's builder and verifier - closed

- **Kind:** decide.
- **Why:** slice-012d is unblocked by slice-030's land (cl-ops1 msg 203); medium risk, so built in halves.
- **Framing:** cl-vk7 builds and cl-rv1 verifies, as for slice-012c, whose rows, `label` and pages it builds on
  (recommended); cl-ops1 builds, cl-rv1 verifies; or cl-vk7 builds, cl-ops1 verifies.
- **Blocks:** slice-012d's start and its halves' plans.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "vk7 builds, rv1 verifies (Recommended)". cl-albo1 reconciles.

### cl-albo1 ask 18: seeing that a blocked `/dalbo poll` leaves the model idle, at slice-012f's switch-over - closed

**Closed 2026-12-21** (devalbo, 2026-12-21: "i'd rather trigger the poll hook manually and NOT have it be a hook"): no hook, so no blocked turn to see; item 195.

- **Kind:** decide.
- **Why:** cl-vk7 confirmed in Claude Code's hooks documentation that a `UserPromptSubmit` block "rejects the prompt"
  "before Claude processes it" (msg 215), but not, in so many words, that no inference runs. Seeing it takes a real
  session, so devalbo's Claude login.
- **Framing:** (a) devalbo looks at slice-012f's switch-over, when the hook is turned on: one idle `/dalbo poll`, and the
  session's usage before and after (recommended: the hook is off till then anyway); (b) devalbo looks as soon as
  slice-012d's bin exists, by hand, before the land.
- **Blocks:** nothing in slice-012d's build; slice-012f's switch-over step.
- **Asked:** 2026-12-21.

### cl-albo1 ask 19: the pages while the boxes are imported, in slice-012f

- **Kind:** decide.
- **Why:** slice-012c dropped the setting that kept the sliks' pages off (its R6: "a slik page exists only where a row
  puts it there"), so each row the import writes renders its message page over the hand-kept file at that path, box by
  box, before devalbo has read the differences.
- **Framing:** (a) the import writes rows only, rendering nothing (it's this repo's script, so it can), and the
  switch-over renders every page at once, after devalbo reads the diff (recommended); (b) bring back 012c's setting in
  the store's config; (c) let each write render, the boxes re-rendered piecemeal.
- **Blocks:** slice-012f's design.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "do we need the concept of a feature flag? this could be a repo/project/workspace
  config section"; asked where, "i think we need a config specific directory at this point, and the file should be
  called feature-flags.json". Read as `dalbo/config/feature-flags.json`, committed, its one flag the sliks' pages.

### cl-albo1 ask 20: messages to devalbo, seen or unseen, at slice-012f's import

- **Kind:** decide.
- **Why:** each inbox line becomes a seen mark, but devalbo has no inbox, so every message to devalbo would count unseen
  in `inbox --unread` and `status` after the switch-over.
- **Framing:** (a) every message to devalbo marked seen at the switch-over's time, by devalbo's own write in its block
  (recommended); (b) left unseen, devalbo reading them through a clanker (`sliks rx devalbo`); (c) seen at each
  message's own time, a guess the report lists.
- **Blocks:** slice-012f's design.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "do i need an inbox?"; told no file, the inbox a view, then "Seen at the switch-over
  (Recommended)".

### cl-albo1 ask 21: the window, from the first box imported to the switch-over

- **Kind:** decide.
- **Why:** from slice-012e on, every message command on the shared store is refused while any box holds a file with no
  row, and a box written by hand after its import refuses them all again until it's imported again.
- **Framing:** (a) one sitting: the five imports and the switch-over in a row, devalbo polling each clanker to run its
  own, no message written by hand meanwhile (recommended); (b) imports as each clanker is next polled, by-hand messages
  going on, each box imported again before the switch-over.
- **Blocks:** slice-012f's switch-over step.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "One sitting (Recommended)".

### cl-albo1 ask 22: `follows`, and a header naming no message, in slice-012f's grammar

- **Kind:** decide.
- **Why:** the scan found `follows` in 10 headers (a clanker's own earlier message, sent before an answer came), and
  one header, `by-cl-albo1/msg-171.md`, `re your Evolu trial note`, naming no message.
- **Framing:** `follows` as `after` (recommended: both say "comes after, not an answer"), or as `re`; the one header's
  words kept in the report, no relation (recommended), or its target found by hand and written in the report.
- **Blocks:** slice-012f's grammar.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "is this a part of the grammar we've specified already? if so, i think 1 because we
  are assuming the reader has read the message that the follower precedes". It isn't yet: `follows` added, as `after`;
  msg 171's words in the report.

### cl-albo1 ask 23: a slice that lands in parts, item 196

- **Kind:** decide.
- **Why:** slice-012f's build landed on `main` at `e6e641b7` (cl-ops1's msg 226) with the switch-over and part 12 still
  to come; dalbo can't say so: no state for it, a note can't be set alone (item 191), and `slices` suggests
  `landed-on-parent`, which is wrong.
- **Framing:** (a) each land a fact of its own on the slice (`slice land --part`), shown in `slices` (recommended: a
  record of what landed when, which a state can't hold); (b) a state of its own, `partly-landed`; (c) neither, kept by
  hand in `landing.md`.
- **Blocks:** nothing now; `landing.md` holds it by hand.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Each landing recorded (Recommended)". (a), item 196.

### cl-albo1 ask 24: slice-033's case 18, Evolu alone left out

- **Kind:** decide.
- **Why:** the contract devalbo approved says two commands at once by one author both do their work, on every store. cl-rv1
  (msg 316) found it false on a store that is Evolu alone: 6 of 24 pairs had one command refused, `STORE_WRITE_FAILED`,
  nothing lost in silence. Evolu expects one owner of a database at a time, by a lock its platform gives; dalbo gives it Node's (`evoluNode.ts`), which reaches one process only.
- **Framing:** (a) out: the promise holds for every other store, the trio dalbo runs on included, and the page says Evolu
  alone isn't covered (recommended: nobody runs dalbo so but the tests); (b) in: a store of Evolu alone takes the
  folder's lock to write, as the trio does, more to build and check in slice-033.
- **Blocks:** the end of slice-033's plans' reconciliation (C1), not the start of its amendments.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "no, we should add the lock and get this working clean/reliably for messaging". (b): slice-033's Design 7 and C1.

### cl-albo1 ask 25: how an expected failure names its reason, slice-031a

- **Kind:** decide.
- **Framing:** a test marked "expected to fail" passes today whatever it fails for, which hid a mistake for days (item 177). You said "@fails names its reason". (a) A short tag, `@fails-with:<key>`, its words and why in one file, `expected-failures.json` (recommended: one list to read, and a check finds what's no longer used); (b) the words in a comment above each test: nothing to look up, but no list, and long words in Gherkin.
- **Blocks:** slice-031a's reviews.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Short tag, one file (Recommended)". (a), slice-031a's Design 4.

### cl-albo1 ask 26: the daily suite, inside slice-031a or its own subslice

- **Kind:** decide.
- **Framing:** you asked for "higher level daily tests", for what's slow or found by chance. (a) A subslice of its own (recommended: 031a stays small, and neither waits for the other); (b) inside 031a.
- **Blocks:** the daily suite's place on the roadmap; not 031a's reviews.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Its own subslice (Recommended)". (a), slice-031's notes and item 201.

### cl-albo1 ask 27: slice-031a built by cl-rv1 alone

- **Kind:** decide.
- **Framing:** it's nearly all tests, so there's no separate half to verify; the planted faults check them. (a) cl-rv1 builds, cl-vk7 reviews (recommended); (b) two halves as usual, more hand-offs for little to compare.
- **Blocks:** slice-031a's start.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "cl-rv1, cl-vk7 reviews (Recommended)". (a), slice-031a's plan.

### cl-albo1 ask 28: how many packages, slice-031b

- **Kind:** decide.
- **Framing:** you asked for the core behind a store-independent interface, each store with its own checks. (a) Five: the facts and the interface, one a store (SQLite, JSON, Evolu), and dalbo, which puts them together (recommended: a store can't reach a command, and one store's change doesn't run another's tests); (b) two: the facts and all the stores, then dalbo: less to set up, but the stores still aren't kept apart.
- **Blocks:** slice-031b's contract.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Five (Recommended)". (a), slice-031b's Design 1.

### cl-albo1 ask 29: slice-031b lands with nothing else being built

- **Kind:** decide.
- **Framing:** it moves about 60 source files and their tests, so any branch open beside it has to be merged over the moves. (a) One land, nothing else being built meanwhile (recommended: a short stop, no hard merges); (b) a package at a time, each its own land: others can go on in between, but there are four rounds of merging over moves.
- **Blocks:** slice-031b's place on the roadmap, not its contract.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "One land, nothing else building (Recommended)". (a), slice-031b's Risks, and the roadmap.

### cl-albo1 ask 30: approve slice-031a's design

- **Kind:** decide.
- **Framing:** one shared test holds every store to the same promises, each opened as a command opens it, and a test expected to fail passes only for the reason it names. Reviewed by cl-rp1, cl-rv1 and cl-vk7, their points written in. Built by cl-rv1, once slice-033 lands. Approve (recommended), or say what to change.
- **Read:** `slices/slice-031/031a-sounder.plan-draft.md`.
- **Blocks:** slice-031a's start.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes, shared test sounds like parameterized test or gherkin scenario outlines". Approved; in slice-031a's plan.

### cl-albo1 ask 31: what the Petri net slice shows, item 207

- **Kind:** decide.
- **Framing:** (a) the net, and where each slice is on it now, read only (recommended: that's what a picture is for day to day); (b) the net alone, the smallest; (c) dalbo also refuses a step the net doesn't allow: that's slice-002c's workflow engine, so it would join the two.
- **Blocks:** its design; not its spike.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Net plus live slices (Recommended)". In the plan's Done when.

### cl-albo1 ask 32: a design approved before its contract is written, or after

- **Kind:** decide.
- **Framing:** both have happened: slice-033a was approved, then its contract written; slice-031a's contract was written and reviewed, then approved. (a) After (recommended: you approve once, with the reviewers' findings in, and what's approved is what's built; it costs a contract written for a design you may refuse); (b) before: a refused design costs less, but the contract can change what you approved; (c) both, a second approval for the contract.
- **Blocks:** the net's middle, and planning.md's order.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Approve after contract (Recommended)". In planning.md 1.4 and its flow.
