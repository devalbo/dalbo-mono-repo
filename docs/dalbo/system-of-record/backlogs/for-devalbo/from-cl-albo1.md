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

### cl-albo1 ask 19: the pages while the boxes are imported, in slice-012f - done 2026-12-21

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

### cl-albo1 ask 20: messages to devalbo, seen or unseen, at slice-012f's import - done 2026-12-21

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

### cl-albo1 ask 21: the window, from the first box imported to the switch-over - done 2026-12-21

- **Kind:** decide.
- **Why:** from slice-012e on, every message command on the shared store is refused while any box holds a file with no
  row, and a box written by hand after its import refuses them all again until it's imported again.
- **Framing:** (a) one sitting: the five imports and the switch-over in a row, devalbo polling each clanker to run its
  own, no message written by hand meanwhile (recommended); (b) imports as each clanker is next polled, by-hand messages
  going on, each box imported again before the switch-over.
- **Blocks:** slice-012f's switch-over step.
- **Asked:** 2026-12-21.
- **Answered,** devalbo, 2026-12-21: "One sitting (Recommended)".

### cl-albo1 ask 22: `follows`, and a header naming no message, in slice-012f's grammar - done 2026-12-21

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

### cl-albo1 ask 23: a slice that lands in parts, item 196 - done 2026-12-22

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

### cl-albo1 ask 24: slice-033's case 18, Evolu alone left out - done 2026-12-22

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

### cl-albo1 ask 25: how an expected failure names its reason, slice-031a - done 2026-12-22

- **Kind:** decide.
- **Framing:** a test marked "expected to fail" passes today whatever it fails for, which hid a mistake for days (item 177). You said "@fails names its reason". (a) A short tag, `@fails-with:<key>`, its words and why in one file, `expected-failures.json` (recommended: one list to read, and a check finds what's no longer used); (b) the words in a comment above each test: nothing to look up, but no list, and long words in Gherkin.
- **Blocks:** slice-031a's reviews.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Short tag, one file (Recommended)". (a), slice-031a's Design 4.

### cl-albo1 ask 26: the daily suite, inside slice-031a or its own subslice - done 2026-12-22

- **Kind:** decide.
- **Framing:** you asked for "higher level daily tests", for what's slow or found by chance. (a) A subslice of its own (recommended: 031a stays small, and neither waits for the other); (b) inside 031a.
- **Blocks:** the daily suite's place on the roadmap; not 031a's reviews.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Its own subslice (Recommended)". (a), slice-031's notes and item 201.

### cl-albo1 ask 27: slice-031a built by cl-rv1 alone - done 2026-12-22

- **Kind:** decide.
- **Framing:** it's nearly all tests, so there's no separate half to verify; the planted faults check them. (a) cl-rv1 builds, cl-vk7 reviews (recommended); (b) two halves as usual, more hand-offs for little to compare.
- **Blocks:** slice-031a's start.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "cl-rv1, cl-vk7 reviews (Recommended)". (a), slice-031a's plan.

### cl-albo1 ask 28: how many packages, slice-031b - done 2026-12-22

- **Kind:** decide.
- **Framing:** you asked for the core behind a store-independent interface, each store with its own checks. (a) Five: the facts and the interface, one a store (SQLite, JSON, Evolu), and dalbo, which puts them together (recommended: a store can't reach a command, and one store's change doesn't run another's tests); (b) two: the facts and all the stores, then dalbo: less to set up, but the stores still aren't kept apart.
- **Blocks:** slice-031b's contract.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Five (Recommended)". (a), slice-031b's Design 1.

### cl-albo1 ask 29: slice-031b lands with nothing else being built - done 2026-12-22

- **Kind:** decide.
- **Framing:** it moves about 60 source files and their tests, so any branch open beside it has to be merged over the moves. (a) One land, nothing else being built meanwhile (recommended: a short stop, no hard merges); (b) a package at a time, each its own land: others can go on in between, but there are four rounds of merging over moves.
- **Blocks:** slice-031b's place on the roadmap, not its contract.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "One land, nothing else building (Recommended)". (a), slice-031b's Risks, and the roadmap.

### cl-albo1 ask 30: approve slice-031a's design - done 2026-12-22

- **Kind:** decide.
- **Framing:** one shared test holds every store to the same promises, each opened as a command opens it, and a test expected to fail passes only for the reason it names. Reviewed by cl-rp1, cl-rv1 and cl-vk7, their points written in. Built by cl-rv1, once slice-033 lands. Approve (recommended), or say what to change.
- **Read:** `slices/slice-031/031a-sounder.plan-draft.md`.
- **Blocks:** slice-031a's start.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes, shared test sounds like parameterized test or gherkin scenario outlines". Approved; in slice-031a's plan.

### cl-albo1 ask 31: what the Petri net slice shows, item 207 - done 2026-12-22

- **Kind:** decide.
- **Framing:** (a) the net, and where each slice is on it now, read only (recommended: that's what a picture is for day to day); (b) the net alone, the smallest; (c) dalbo also refuses a step the net doesn't allow: that's slice-002c's workflow engine, so it would join the two.
- **Blocks:** its design; not its spike.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Net plus live slices (Recommended)". In the plan's Done when.

### cl-albo1 ask 32: a design approved before its contract is written, or after - done 2026-12-22

- **Kind:** decide.
- **Framing:** both have happened: slice-033a was approved, then its contract written; slice-031a's contract was written and reviewed, then approved. (a) After (recommended: you approve once, with the reviewers' findings in, and what's approved is what's built; it costs a contract written for a design you may refuse); (b) before: a refused design costs less, but the contract can change what you approved; (c) both, a second approval for the contract.
- **Blocks:** the net's middle, and planning.md's order.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "Approve after contract (Recommended)". In planning.md 1.4 and its flow.

### cl-albo1 ask 33: a unit of `percent` for measurements, in slice-033a - done 2026-12-22

- **Kind:** decide.
- **Framing:** you asked "are there other measurement types we might want to add while we're in there?" (you typed 31a; read as 33a, which changes that table). What's measured is a free name, so new ones never need a migration. The unit is a fixed list (`ms`, `bytes`, `tokens`, `count`), so a new one does, with everyone stopped. (a) Add `percent` in the migration 033a makes anyway (recommended: it holds a check's load at its start, as a share of the machine's cores, which you asked to have recorded, and coverage; one word more in the build); (b) leave it, and pay for a migration if it's wanted.
- **Blocks:** nothing if answered before slice-033a's migration is made; after that, (b).
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "1 - yes". (a), in slice-033a's contract at `68e2860b`.

### cl-albo1 ask 34: the fix for checks that pass from an old cache, item 210 - done 2026-12-22

- **Kind:** decide.
- **Framing:** when a package changes, moon doesn't rerun the checks of the packages that use it: tried, a change in `packages/brands` left dalbo's type check passing from the cache. A run with `--force`, as cl-ops1's before a landing, isn't fooled. The fix is one line a task, tried on the type check. (a) In slice-031a, which is about checks that can be believed, and is next after slice-033 (recommended); (b) a small slice of its own now, which lands sooner, but on `main` while slice-033 is being built.
- **Blocks:** slice-031b, which makes five packages.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "2 - yes". (a), slice-031a's Design 7.

### cl-albo1 ask 35: when all four store sets still run, slice-031d - done 2026-12-22

- **Kind:** decide.
- **Framing:** an ordinary `pnpm check` would run each scenario on the trio, the kind of store you use, and not on each store alone as well: about 3 minutes of scenarios, not 8 (an estimate). The risk is a command that misbehaves on one store alone. (a) All four before each land on `main`, and in the dailies (recommended: nothing reaches `main` with less checking than today, and only the land waits for it); (b) in the dailies alone: lands are quicker, and a fault could be on `main` for a day; (c) every time, as now.
- **Read:** `slices/slice-031/031d-faster-runs.plan-draft.md`.
- **Blocks:** slice-031d's contract; nothing being built.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes to both, all four before landing and in dailies". (a), slice-031d's Design 4.

### cl-albo1 ask 36: two experimental moon settings, so worktrees share results, slice-031d - done 2026-12-22

- **Kind:** decide.
- **Framing:** you said yes to sharing results between worktrees. moon can do it, by two settings it still marks experimental. Tried on two worktrees of a scratch copy: the second took all four results of the first, and a fault in either still failed there. (a) Use them (recommended: it's two lines to undo, nothing leaves the machine, and a land's check uses no cache); (b) wait till moon calls them stable: each worktree goes on checking for itself.
- **Blocks:** slice-031d's Design 6 alone.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes to both, all four before landing and in dailies". (a), slice-031d's Design 6.

### cl-albo1 ask 37: how far to go on dalbo's start-up, slice-031c - done 2026-12-22

- **Kind:** decide.
- **Framing:** you asked whether the bundle is a single .js file: yes, all of dalbo and its libraries in one. (a) Node's compile cache, turned on by dalbo, and Evolu loaded only when it's opened (recommended: about a third less from the cache alone, no build step, nothing to remember); (b) the single file as well: 45% less in the same trial, but it's made again after every edit, and errors point into it. Better kept for when dalbo is published; (c) leave start-up as it is.
- **Read:** `slices/slice-031/031c-start-up.plan-draft.md`.
- **Blocks:** slice-031c's contract; nothing being built.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes", to (a): the cache and late loading now, the single file when dalbo is published. slice-031c's Designs 1, 4 and 5. **Since then, the same day:** late loading dropped, by the test the plan gave it: worth 1.5 to 4.3% of a check, under its 5% (cl-rp1/244#8). Told to devalbo.

### cl-albo1 ask 38: approve slice-031e, the daily suite - done 2026-12-22

- **Kind:** decide.
- **Framing:** a suite of its own, `pnpm daily`, run once a day on throwaway stores: many dalbos at once, tried many times over, to find the faults that show once in twenty tries, as slice-033's two did. Five authors at work at once, two sends at once, a writer killed partway. Any failure is a finding, never tried again to make it pass. cl-rv1 builds it, cl-ops1 runs it, after slice-033 lands. Agreed by cl-rp1 (msg 244). (a) Approve (recommended); (b) say what to change.
- **Read:** `slices/slice-031/daily-many-at-once.plan-draft.md`.
- **Blocks:** slice-031e's start, which waits for slice-033's land anyway.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes, but i'm not sure how the test case(s) will be denoted/organized/findable/filtered". (a); the second half is slice-031e's Design 8.

### cl-albo1 ask 39: approve the tags' subslice, slice-031f - done 2026-12-22

- **Kind:** decide.
- **Framing:** you said a tag schema can be a blocking subslice. Vitest refuses a tag that isn't in a defined list, and there's no list today: about 400 IDs, 31 of them used twice, and ten or so other tags. (a) Approve as drafted (recommended): four groups (ID, store, state, subject), today's words kept, one list, a check that refuses any other tag or a repeated ID, the repeated IDs in the build's files renamed; (b) the same, with each tag's group in its name (`store-json`): plainer to read cold, but every tagged scenario and the step files change; (c) say what else to change.
- **Read:** `slices/slice-031/031f-tags.plan-draft.md`.
- **Blocks:** slice-031e's start, which waits for slice-033's land anyway.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "i am OK with putting group in name, but it would be good to have predictable formatting expectations for queryability (thing branded types!) and we should optimize for consistency across multiple query dimensions and be willing to rename/re-organize". (b), and further: designed again, ask 42.

### cl-albo1 ask 40: one line of slice-033b's approved plan, how long a checkpoint holds the lock - done 2026-12-22

- **Kind:** decide.
- **Framing:** the plan you approved says the lock is held under half a second "on a store the size of ours". git's own `add` took 0.49 s for 300 changed files and 3.1 s for 2,000, on a busy machine (cl-vk7's msg 311). Of the last twelve commits on `records`, eleven had 211 files or fewer and one had 1,696. (a) Change the line to "for an ordinary checkpoint, some 200 files; one of every page is timed and said" (recommended, and cl-vk7 and cl-rv1 say the same: others wait up to ten seconds, so three stops nobody); (b) keep the line for every checkpoint, by having git store the files just before the lock: about 0.6 s for 2,000, so still a little over, and one more git command to build and test.
- **Read:** `docs/dalbo/plans/slice-033b-records-checkpoint.md` on its branch, Done when.
- **Blocks:** nothing being built; the line is checked at slice-033b's hand-off.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "for ask 40, let's start with (a)". In the plan.

### cl-albo1 ask 41: approve slice-031b, a package for each store - done 2026-12-22

- **Kind:** decide.
- **Framing:** you asked for "the core behaviors... behind a store independent interface", each store's own checks against it. dalbo's one package becomes five: `dalbo-facts` (what every store has to do, and the test that holds them to it), one each for SQLite, the JSON store and Evolu, and `dalbo` over them. Nothing a command does changes. cl-rp1, cl-vk7 and cl-rv1 have each read it, and all they found is in. (a) Approve the plan and contract (recommended). That also approves the approval-list rows it names moving with their files, and two dependencies moving between packages at the versions there now: `@evolu/common` 8.30.0 to `dalbo-facts`' dev ones, `drizzle-orm` 1.0.0-rc.6 to `dalbo`'s. (b) Say what to change. Its cost: most of these files move, so it's best built with nothing else in them, after slice-033 and 031a land.
- **Read:** `slices/slice-031/031b-packages.plan-draft.md`, and its contract beside it.
- **Blocks:** nothing being built; slices 031d and 031c come after it.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "31b - approved". (a).

### cl-albo1 ask 42: approve slice-031f, designed again - done 2026-12-22

- **Kind:** decide.
- **Framing:** by your answer to ask 39, every tag is `group:value`, a branded type, from one table: `id`, `command`, `kind`, `store`, `state`, `exit`, `topic`. Every scenario answers each but `topic`, the usual value filled in when it isn't written, so a query never misses one that forgot its tag. Every tag today is renamed, by a script. (a) Approve (recommended); (b) say which group or word to change. Its cost: every feature file changes once, so it's best done with no other slice's scenarios open.
- **Read:** `slices/slice-031/031f-tags.plan-draft.md`.
- **Blocks:** slice-031e's start, which waits for slice-033's land anyway.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22, shown the tags as reworked since: "other than these comments, i'm good with slice 31f". (a), with the comments written in: `test-type` over the folder, `test-phase` for `runs-on`, no `trio`, a `flaky` tag, `each-with-json` gone, and tags that are for a while.

### cl-albo1 ask 43: may cl-rv1 copy the shared store, to time slice-033b's checkpoint on it - done 2026-12-22

- **Kind:** decide.
- **Framing:** cl-rv1's hand check H3, for its sign-off of slice-033b (its msg 356): how long `records checkpoint` holds the lock on a store of our real size. (a) Yes, a copy (recommended): made with no dalbo running, in a scratch folder outside the repo, the checkpoint run on the copy alone with a scratch git repo, and the copy deleted after. The shared store is read, never written. The copy holds every message and Evolu's owner secrets, so it stays on this machine and is never committed. (b) No: timed on a made-up store of the same size, as slice-033a's H1 was, which shows less.
- **Blocks:** cl-rv1's sign-off of slice-033b, after the halves are joined.
- **Asked:** 2026-12-22.
- **Answered,** devalbo, 2026-12-22: "yes to temporary copy". (a), told to cl-rv1.

### cl-albo1 ask 44: approve slice-031d, a check runs what the change can break, once - done 2026-12-22

- **Kind:** decide.
- **Framing:** an ordinary check runs each scenario with every store set up together, 20 of them, one a command, on each store alone too, and compares every row across the stores after each. The whole check, all four sets, runs before each landing and in the dailies. About 57% less of the scenarios' time, by an estimate from one run. The comparison costs 10 to 12% of it, a little over the tenth the design allowed; it caught two planted faults that every scenario passed. (a) Approve, the comparison after every scenario (recommended, and cl-rp1 agrees); (b) approve, the comparison after one scenario a command alone: a little faster, and a store's fault in the others waits for the landing.
- **Read:** `slices/slice-031/031d-faster-runs.plan-draft.md` and its contract.
- **Blocks:** slice-031d's start, after 031a, 031b and 031f.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "yes". Closed.

### cl-albo1 ask 45: approve slice-031c, dalbo starts faster - done 2026-12-22

- **Kind:** decide.
- **Framing:** dalbo turns on Node's own compile cache, kept in its package's `node_modules`, about 6 MB a worktree. A quarter to a third less processor time for every command, by two rough trials; the same output with the cache damaged, read-only or missing. (a) Approve (recommended, and cl-rp1 agrees); (b) leave it.
- **Read:** `slices/slice-031/031c-start-up.plan-draft.md` and its contract.
- **Blocks:** slice-031c's start, the last of slice-031 but the daily tests.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "i approve slice 31c". Closed.

### cl-albo1 ask 46: what `pnpm daily` runs - done 2026-12-22

- **Kind:** decide.
- **Framing:** found reading slice-031's six parts together. As approved in slice-031e, `pnpm daily` runs the stress tests alone. But a test tagged `daily+` can be of any kind, and the daily also runs the whole check with more tries, by another command. So someone who types `pnpm daily` would think they'd run the daily, and hadn't. (a) `pnpm daily` runs all of it, the whole check and the stress tests, and `pnpm stress` the stress tests alone, by the name of their type; this is your "each higher grouping should include cases below it" (recommended); (b) as approved, and the page says what `pnpm daily` leaves out.
- **Read:** `slices/slice-031/reviews/whole/by-cl-albo1.md`.
- **Blocks:** nothing till slice-031e starts.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "yes, pnpm daily should run all the daily tests, which are probably a group of test types". In slice-031e. Closed.

### cl-albo1 ask 47: a failing scenario shows what dalbo printed, in slice-031a - done 2026-12-22

- **Kind:** decide.
- **Framing:** backlog item 219, found by cl-ops1 today: a scenario's setup that fails shows an exit code alone, so finding the cause of slice-033b's failures took a scratch copy. slice-031a is about failures that say why, and changes the same helpers. (a) Add it to slice-031a, small and in the tests alone (recommended); (b) leave it on the backlog.
- **Read:** `backlog-to-carry.md`, item 219.
- **Blocks:** nothing till slice-031a starts.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "i agree with 31a failures showing dalbo printed output". In slice-031a. Closed.

### cl-albo1 ask 48: how a sender gives dalbo a message's entries - done 2026-12-22

- **Kind:** decide.
- **Framing:** slice-035 has dalbo check and keep what a message does: handed off, sent back, signed off. By hand since this morning, they're lines under `## Entries` at the end of the message's own text: 116 messages, some 375 entries, 2 written wrong. (a) The same lines, in the same file, read and checked by `sliks tx` before it sends (recommended: nothing new to learn, and it's what the draft's other two were weighed without); (b) a second, structured file beside the text; (c) options on the command.
- **Read:** `slices/slice-035/plan-draft.md`.
- **Blocks:** slice-035's design.
- **Asked:** 2026-12-22.
- **Asked back,** 2026-12-22: "is this a long term thing? (i don't remember) if not, #1 is fine, but we could do some work on #3 to make it less unwieldy if it becomes a command thing". It is: `sliks tx` for good. **Asked again, both ways at once:** the lines in the message's file, and `--entry "<the same line>"` on the command, given again for each, one definition reading both (recommended).
- **Answered:** 2026-12-22, asked if they agree with both: "that makes sense": both ways, the message's file and `--entry`, one definition reading both. Closed.

### cl-albo1 ask 49: a message that seems to hand work off, with no entry - done 2026-12-22

- **Kind:** decide.
- **Framing:** dalbo can notice words like "sent back" with no entry, but of 12 such messages of cl-albo1's most weren't rework. (a) It's sent, and `sliks tx` prints a line asking whether an entry was meant (recommended); (b) it's refused till an entry, or "none", is given; (c) nothing is said.
- **Blocks:** slice-035's design.
- **Asked:** 2026-12-22.
- **Asked back,** 2026-12-22: "do we have a message intent? is this for a dalbo tx type command? or a short term thing?" For `sliks tx`, for good. What's kept today is only whether it asks something, `--asks` or `--for-the-record`; what it does is in its words. **Asked again, with no guessing:** the entries are the intent, and `sliks tx` always prints what it recorded, "no entries" when there are none (recommended).
- **Answered:** 2026-12-22, asked if they agree with both: "that makes sense": no guessing; `sliks tx` always prints what it recorded, "no entries" when there are none. Closed.

### cl-albo1 ask 50: the entries written by hand before it's built - done 2026-12-22

- **Kind:** decide.
- **Framing:** by the time slice-035 is built there'll be many hundreds in the messages' text. (a) Read them in as rows once, each marked as read from a message's text, those that don't parse listed and left out (recommended: the counts then start from 2026-12-22); (b) start from the day it's built, the older ones staying text.
- **Blocks:** slice-035's design.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "Yes, read them in once (Recommended)". Closed.

### cl-albo1 ask 51: a blocking finding nobody has answered, when a slice lands - done 2026-12-22

- **Kind:** decide.
- **Framing:** once findings are kept, dalbo knows which that block are still open. When a slice is set landed: (a) it says which are open, and goes on (recommended to start: an answer forgotten is likelier than a fault, till we've seen how well they're kept); (b) it refuses till each is answered; (c) it says nothing, and a read shows them.
- **Blocks:** slice-035's design.
- **Asked:** 2026-12-22.
- **Answered:** 2026-12-22, (a): "List them, go on (Recommended)". Closed.

### cl-albo1 ask 52: mend the two known faults, or build a way to keep expected failures - done 2026-12-23

- **Kind:** decide.
- **Framing:** devalbo, 2026-12-22, to cl-rp1: "in general, i'm not a fan of expected test failures". slice-031a and slice-031f, both approved, build a way to keep them honestly: a file of reasons, a judge of each error, a check for unused reasons, two groups of tags. Two tests are expected to fail today, and two faults are behind all of them (cl-rp1/264#1). **(a) Mend both in slice-031a, and let no test be expected to fail** (recommended). Item 54, a SQLite file once read-only crashing later commands: tried 2026-12-23, asking whether the file can be written before SQLite opens it leaves nothing behind, and the next command works. V38, `facts migrate` keeping a renamed repo's old name: it writes the name it has now. Both small. The mechanism goes, and one check refuses a test marked to fail. A fault known and not mended is then a backlog item, its test written with its fix. What's lost: a test that says when a fault goes away by itself. (b) As approved.
- **Read:** cl-rp1's msg 264; `slices/slice-031/checks/read-only/try.mjs`, the trial.
- **Blocks:** slice-031a's step 1, and slice-031f's `expect` and `fails-with`. Not the rest of slice-031a.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "yes". Both mended in slice-031a, and no test may be marked as expected to fail. Closed.

### cl-albo1 ask 53: approvals recorded now, or after the workflows slice - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-002c, approved 2026-12-14, records plans and approvals and also moves a slice's state by rules read from `dalbo/workflows.json`. Those rules are slice-003a2b's, parked since 2026-12-15, so approvals wait on it too. (a) Record approvals first: `slice plan` and `slice approve`, with their refusals (your own part, a part changed since), states still set by `slice set`; the engine and `slice pick-up` stay with slice-003a2b, for later (recommended: it frees slice-035, and is the part done by hand most). (b) Pick slice-003a2b up first, then 002c as designed: states move by themselves, for two slices' work before the first approval is kept.
- **Blocks:** slice-002c's design; slice-035's contract.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "Approvals first (Recommended)". Closed.

### cl-albo1 ask 54: a sign-off in a message, and one by a command: one record or two - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-035 lets a message carry `handed off`, `signed off` and `sent back` as rows. slices 002c and 003b have commands for the same acts, with rows of their own since slice-003a2a: `planApproved`, `mergeRequested`, `mergeReviewed`, `workDone`, `workAccepted`. (a) One record, two ways to write it: the entry in a message and the command write the same row, and the command sends the message (recommended; devalbo, 2026-12-13, of a done message: "the message alerting them the work is ready should be the same as the attestation"). (b) Messages alone: no `handoff`, `review` or `approve` commands. (c) Commands alone: a message only points to what a command recorded.
- **Blocks:** the designs of slices 002c and 003b; slice-035's contract.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "One record, two ways (Recommended)". Closed.

### cl-albo1 ask 55: how devalbo's own approval is recorded - done 2026-12-23

- **Kind:** decide.
- **Framing:** today devalbo says "yes" in a session, and the clanker quotes it in the plan. (a) The clanker gives one command with the words quoted in it, and devalbo runs it, signed as devalbo (recommended: the record is then devalbo's own act; it costs a paste for each approval). (b) The clanker records it, as "devalbo said, to cl-albo1", with the words and the session: no paste, and it rests on the clanker's quoting. (c) Either, and the record says which.
- **Blocks:** slice-002c's design.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "You run one command (Recommended)". Closed.

### cl-albo1 ask 56: where a fault noticed in passing goes - done 2026-12-23

- **Kind:** decide.
- **Framing:** devalbo, 2026-12-13, wanted parking a finding "from anywhere" to be "close to effortless": `dalbo finding "<what>"`. The notes then had dalbo add a slice for one that belongs to none. (a) It stands alone, on a list of findings not placed yet, till somebody gives it to a slice or the backlog (recommended: no slice is made for something small). (b) dalbo adds a backlog slice for each. (c) One standing slice holds them all.
- **Blocks:** slice-003b's design.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "On an unplaced list (Recommended)". Closed.

### cl-albo1 ask 57: a design approved before its slice is started - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-002c, as approved 2026-12-14, refuses to record or approve a plan for a slice not started. Since then designs are drafted on `records`, reviewed and approved there, and the slice is started after: slices 031a to 031f, 033 and 036 all went so. (a) Allow it: a design is recorded and approved from the day the slice is added (recommended: it's how the work goes, and a slice not taken up never needs a branch). (b) Keep the refusal: a slice is started, with its branch, as its design begins.
- **Blocks:** slice-002c's design.
- **Asked:** 2026-12-23.
- **Asked back,** 2026-12-23: "should we add steps/states?", then "i am hoping approval/workflows can be modeled via petrinets, also". **Asked again:** no state is added to the stored list. Each act is recorded as it's done (design written, reviewed, approved, started, each half handed off, landed), and where a slice is gets worked out from them. Those acts are a Petri net's transitions, so the net reads the same rows, and a slice can be in two places at once while its halves are built, which one stored state can't say. `slices` then shows "design approved, not started" with nobody setting it. (a) Yes, acts recorded and the place worked out (recommended); (b) new states, set by commands, as `workflows.json` had them.
- **Answered:** 2026-12-23, (a): "yes to all three". Closed.

### cl-albo1 ask 58: approving a text that isn't committed yet - done 2026-12-23

- **Kind:** decide.
- **Framing:** drafts on `records` are often read and approved between checkpoints, so what's approved isn't in git yet, and could be changed or lost before it is. (a) Allow it, keep the text's hash, and list it as "approved, not in git yet" till a checkpoint holds it (recommended: no waiting, and nothing hidden). (b) Refuse: a checkpoint first, then the approval; safest, and one more block for devalbo each time. (c) dalbo keeps the approved text in the store with the approval: nothing lost, and the store grows by a plan each time.
- **Blocks:** slice-002c's design.
- **Asked:** 2026-12-23.
- **Asked back,** 2026-12-23: "should approvals include a hash?" Yes, always: `planApproved` has the text's own hash already, so an approval is of one exact text, and stops matching when that changes. What a hash can't do is bring the text back if it's lost before a checkpoint. **Asked again:** allow an approval before the text is in git, and list it till it is? (a) Yes (recommended); (b) refuse till it's committed.
- **Answered:** 2026-12-23, (a): "yes to all three". Closed.

### cl-albo1 ask 59: what the commands are called - done 2026-12-23

- **Kind:** decide.
- **Framing:** `handoff` and `review` are the old names, left for slice-003b to settle. (a) All under `slice`, beside `slice start` and `slice set`: `slice plan`, `slice approve`, `slice handoff`, `slice review` (recommended: each acts on a slice, and one `--help` lists them). (b) `slice plan` and `slice approve`, with `handoff` and `review` on their own, as the catalog has them. (c) By what they write: `merge request`, `merge review`.
- **Blocks:** slice-003b's design.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "All under slice (Recommended)". Closed.

### cl-albo1 ask 60: does the Petri net take the place of `workflows.json` - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-003a2b, parked since 2026-12-15, keeps a slice's states and moves in a file, one state a slice, so it can't say that two halves run at once and meet. slice-034's draft left this open: the net replaces that file, or is made from it. devalbo, 2026-12-23: "i am hoping approval/workflows can be modeled via petrinets, also". (a) The net takes its place: one description of how a slice moves, the engine and its guards built on it with slice-034, and slice-003a2b dropped, its guards' names and cases kept for the net (recommended). (b) Keep both, the net drawn from the file: slice-003a2b's plans are used as agreed, and the halves stay outside it. (c) Decide after slice-034's spike.
- **Blocks:** nothing now, since slice-002c records approvals without either; it settles which of the two is picked up later.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "yes to all three". Closed.

### cl-albo1 ask 68: what goes before slice-035? - done 2026-12-23

- **Kind:** decide.
- **Framing:** devalbo asked, 2026-12-23: "are there other slices on the backlog or planned which maybe can be built before this to make this go a little smoother or easier?" The order now is slice-031f, 031d, 031c, then 035, 002c, 003b. I'd put two before 035: **the first part of slice-002e, dalbo installed in a fresh project** (it can't be today: no version, and Node won't run TypeScript from `node_modules`), so each slice after adds its steps to one end-to-end test; and **the quick check** (ask 61), so each of the three is built with shorter waits. Everything else can wait. The cost: 035 starts later by those two.
- **Blocks:** slice-002e's interview, and slice-035's start.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23: "yes, quick check, then installability". So slice-031f, 031d, 031c, the quick check, slice-002e's first part, then 035, 002c, 003b. Closed.

### cl-albo1 ask 69: slice-031e's contract, approved, with two changes to its design? - done 2026-12-23

- **Kind:** decide.
- **Framing:** the daily suite that runs many dalbos at once. cl-rp1 approves it, and cl-rv1's two that block are in. It differs in two ways from the design you approved 2026-12-22. (1) **A dalbo is killed before every one of its steps, not at one picked by a seed:** sixty picks reach some 54 of 279, and all of them take a few minutes a day. (2) **After a kill, "the next command works" is now "works, or does once `facts copy` has run, which it tells you to do".** With all three stores that was so in 70 of 93 kills; nothing was lost or half written. (a) Approve both (recommended); (b) approve the first, and have dalbo put the stores right by itself after a kill, which is new work and a slice of its own.
- **Read:** `slices/slice-031/031e-daily.contract.md`.
- **Blocks:** slice-031e, after 031c. Nothing now.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23: "yes, approve 31e with both changes". At blob `1e69010f3c37043f41643b89f4c08f4e05b3ab01`, its `.ts` at `8833ca186ecefa442749aeb1406918ec1788c6e2`. Closed.

### cl-albo1 ask 67: the workflow menu, dalbo's own or Optique's? - answered 2026-12-24

- **Kind:** decide, a dependency.
- **Framing:** `slice start` asks which workflow where none is given. (a) dalbo's own numbered list, as `dalbo init` asks which store: nothing new to install (recommended to begin with). (b) Optique's prompts, a menu picked with the arrow keys: a new dependency, `@optique/clack` or `@optique/inquirer`, its exact version named and approved when slice-002c starts, with a look at whether `dalbo init` moves to it too.
- **Blocks:** nothing till slice-002c.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-24 (UTC), (b): "An arrow-key menu". Optique's prompts, the package and its exact version brought to devalbo when slice-002c starts.

### cl-albo1 ask 66: workflows from a file, is this the shape? - done 2026-12-23

- **Kind:** decide.
- **Framing:** from devalbo's answer to ask 64. `slices/slice-002c/workflows.amendment.md`: dalbo ships a default workflows file; each repo has its own copy, which it may change; it holds our two sizes, `three-part` and `small`; a slice names one when it starts and keeps that version. It brings back the file ask 60 dropped, and not the engine. The other way: a repo with no copy uses dalbo's default as it is, so nothing is set up, but a dalbo upgrade could change a repo's workflow unasked. Recommended: a copy in each repo, as decided on 2026-12-13 ("Always its own file").
- **Blocks:** the change to the contract of slices 035, 002c and 003b, and so ask 64.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23: "yes, right shape... and we probably need some type of e2e test that starts a fresh (or canned with history) project with a fresh dalbo install to test all these default behaviors are integrated and working as expected". The test is slice-002e's, drafted. Closed.

### cl-albo1 ask 65: slice-031f's contract, approved? - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-031f puts every test's tags in one list, in one form. devalbo approved its design on 2026-12-22 and said "yes, let's do 31f" on 2026-12-23. Its contract is `slices/slice-031/031f-tags.contract.md` at blob `83921c86383ad8c13c9680b8ecc0efe6ca28a1bc`. Read by cl-rv1, cl-vk7 and cl-rp1; all 22 of their points are in. New since the design: forms for the IDs of e2e (`E-`), stress (`T-`) and shared tests (`C-`); and 26 scenarios that open no store run on SQLite's set, not the paired one. Recommended: yes.
- **Blocks:** slice-031f's start, once slice-031b is on `main`.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, yes: "1 - ok", of the contract as it stood at that blob. Closed.

### cl-albo1 ask 64: slices 035, 002c and 003b, their designs and one contract, approved? - done 2026-12-23

- **Kind:** decide, two parts.
- **Framing:** (1) The three designs, `slices/slice-035/`, `slice-002c/` and `slice-003b/plan-draft.md`, and their contract, `slices/slice-035/contract/`, `contract.md` at blob `0b21b4f4e9b4c653b5680de4692a864506e50382`. All four clankers would approve it, each having tried it on their own work. Recommended: yes. (2) Whether the old hand-offs, sign-offs and checks written by hand are read in with the old findings. devalbo said "Yes, read them in once" (ask 50). cl-rp1 would now leave those three kinds out, 176 of 635 entries: they'd stay in their messages alone, and nothing would count them. (a) Read all in, as decided: the history is whole, for the Petri net and for counts (recommended). (b) Findings and answers alone: less to build and to check.
- **Blocks:** slice-035's build, after slice-031's parts.
- **Asked:** 2026-12-23.
- **Answered, in part:** 2026-12-23. **(2): (a), read them all in:** "3 - we should try to keep/integrate/migrate the old entries". **(1), not yet a yes to the text as it is:** "2 - this is tracking well... i want this to be able to accommodate custom workflows via config, but making it work with a single custom config we use for now will be fine (i think we have 2 sizes that should both be handled by this)". So the contract is changed for that first, and asked again. Open.
- **Asked again:** 2026-12-23, of part (1), the contract at blob `2ca5bce517c25227ff752c2f4aacc5d7c8271922`, workflows from a file in it, its shape agreed (ask 66), and all four clankers approving. Recommended: yes.
- **Answered:** 2026-12-23, yes: "1 - yes, this is fine, but i'm also going to be OK to have you run the command on my behalf eventually; 2 - yes, and if workflow isn't supplied, it'd be good to (hopefully leverage Optique for this) ask me to pick one from a CLI menu; 3 - ok; 4 - yes". Closed.

### cl-albo1 ask 63: one home for the backlog, and then dalbo's own - answered 2026-12-24

- **Kind:** decide.
- **Why:** devalbo, 2026-12-23: "i'm worrying about storing tasks in yet another doc … are these slices and are they updated?" The backlog is two pages. `docs/requirements.md` on `main` has items 1 to 99, its list last added to on 2026-12-15. `backlog-to-carry.md` on `records` was for a few items waiting to be carried there, and holds 95 to 227, 95 to 99 in both. Few items are slices, and nothing keeps an item in step with the slice that builds it: 23 finished ones were found open and closed by hand today.
- **Framing:** (a) one page now, `backlog.md` on `records`, both moved into it and `main`'s page left pointing there; then item 6, a small slice right after slice-003b, so that an item is added, listed, made a slice or dropped by a command, and the page is rendered from it (recommended); (b) one page now, and dalbo's own later, unordered; (c) leave both, and carry the items to `main` with each land.
- **Blocks:** nothing.
- **Asked:** 2026-12-23.
- **Said so far, not yet an answer to (a), (b) or (c):** devalbo, 2026-12-23: "i like idea of adding idea label to a note, then being able to promote a note to a slice". So item 6 would be a note to nobody labelled `idea`, not a record of a new kind. It needs three things dalbo lacks: `idea` among the labels `sliks tx --label` takes (slice-012d, Design 1: "only the four"), a way to list notes by label, and a slice added from a note, the link kept.
- **And of the daily:** devalbo, 2026-12-23: "i like the idea of daily helping maintain unhandled ideas as well". The daily shows a few ideas with no outcome yet, for devalbo to place or drop.
- **And of what stays apart:** devalbo, 2026-12-23: "also, keeping findings and asks separate is fine". A finding is a fault in a piece of work, and can block it; an ask waits on one person. Neither is an idea.
- **Drafted from these:** slice-037, added by devalbo the same day: [its draft](../../slices/slice-037/plan-draft.md).
- **Answered:** 2026-12-24 (UTC), (a): "One page, then commands (Recommended)".

### cl-albo1 ask 61: the quick check, approved? - done 2026-12-23

- **Kind:** decide.
- **Framing:** `pnpm quick`, for use between steps, in about a minute: every static check; the unit tests of what changed; one ordinary scenario of every command; and any test that was itself changed. It says what it left out, and never says "passed". It's what each half's hand-off runs, as you said at slice-031a's retro; the joined branch and a landing still have `pnpm check`. cl-rv1, cl-vk7 and cl-rp1 have read it. (a) Approve, as a subslice of slice-031, built after 031b, 031f and 031d (recommended); (b) change it; (c) leave it on the backlog.
- **Read:** `slices/slice-031/quick-check.plan-draft.md`.
- **Blocks:** nothing now.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23: "i approve quick check, including moon dependency graph". Closed.

### cl-albo1 ask 62: a second entry, for tests alone, on each store's package - done 2026-12-23

- **Kind:** decide.
- **Framing:** slice-031b splits dalbo into packages. The design devalbo approved gives each package one entry, and `dalbo-facts` a second, `dalbo-facts/shared-test`, which only tests may import. cl-vk7 (msg 325) found that five helpers need a store's own package, and both that store's tests and dalbo's use them, some in about 110 test files: the JSON store's memory files, SQLite's made-up faults. (a) The same kind of entry on each of the three stores' packages, refused by the lint from any `src/` and from another store's tests (recommended: one copy of each helper, and the rule the facts have already). (b) Two copies of each helper, 384 lines kept twice; the design stays as it is. (c) The helpers in dalbo alone; the stores' own tests lose most of what they test with.
- **Blocks:** the three commits of slice-031b that make the stores' packages. The rest of it goes on.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, (a): "i approve", said to cl-vk7 (cl-vk7/326). Then "actually, let's move teh cross-store tests into its own package,too" (cl-vk7/327), which slice-031b's contract now has. Closed.

### cl-albo1 ask 70: slice-031e built beside slice-031d? - done 2026-12-23

- **Kind:** decide.
- **Framing:** cl-rv1 would mostly be reviewing till slice-031e's turn. Its stress cases need only slice-031f; `pnpm daily` needs slice-031d too. Recommended: cl-rv1 builds it while cl-vk7 builds slice-031d, and it lands after.
- **Answer:** "yes" (devalbo, 2026-12-23, in the session).

### cl-albo1 ask 71: what `dalbo next` orders by, slice-020 - done 2026-12-23

- **Kind:** decide.
- **Framing:** [slice-020's interview](../../slices/slice-020/interview.md), 1, with its options and costs. Recommended: (a), the one most others wait for. cl-ops1 asks it.
- **Blocks:** slice-020's design.
- **Asked:** 2026-12-23.
- **Answer:** (a), picked from a menu (devalbo, 2026-12-23, to cl-ops1; cl-ops1/302).

### cl-albo1 ask 72: what a slice can wait for, besides a slice, slice-020 - done 2026-12-23

- **Kind:** decide.
- **Framing:** [slice-020's interview](../../slices/slice-020/interview.md), 2, with its options and costs. Recommended: (a), a message now, a backlog item once it has a record. cl-ops1 asks it.
- **Blocks:** slice-020's design.
- **Asked:** 2026-12-23.
- **Answer:** (a): "slice 20, q2 - a" (devalbo, 2026-12-23, to cl-ops1; cl-ops1/302).

### cl-albo1 ask 73: when the slice it waits for has landed, slice-020 - done 2026-12-23

- **Kind:** decide.
- **Framing:** [slice-020's interview](../../slices/slice-020/interview.md), 3, with its options and costs. Recommended: (a), on `main`, or on the parent for parts that land whole. cl-ops1 asks it.
- **Blocks:** slice-020's design.
- **Asked:** 2026-12-23.
- **Answer:** (a): "on main, or on the shared parent's branch" (devalbo, 2026-12-23, to cl-ops1; cl-ops1/302).

### cl-albo1 ask 74: starting before what's needed has landed: a warning, or a refusal, slice-020 - done 2026-12-23

- **Kind:** decide.
- **Framing:** [slice-020's interview](../../slices/slice-020/interview.md), 4, with its options and costs. Recommended: (a), refused unless a reason is given. cl-ops1 asks it.
- **Blocks:** slice-020's design.
- **Asked:** 2026-12-23.
- **Answer:** (a): "refuse unless a reason is given with --because... we can always go back to warning" (devalbo, 2026-12-23, to cl-ops1; cl-ops1/302).

### cl-albo1 ask 75: slice-031g's contract, the quick check, approved? - done 2026-12-23

- **Kind:** decide, an approval.
- **Framing:** `slices/slice-031/031g-quick.contract.md`, blob `d84405f4b340ab9e07e546aaf34b0b69ea3f3827`, its `.ts` at `ef8f395fb60da3a08fb364526acdede26e689a4a`. The design was approved 2026-12-23. Agreed by cl-rp1 (321) and cl-rv1 (397); cl-vk7 can build it (340). Recommended: approve.
- **Blocks:** slice-031g's build, after slices 031d, 031e and 031c.
- **Asked:** 2026-12-23.
- **Answer:** "yes" (devalbo, 2026-12-23), having asked "did anything change for quick check since i last approved?" and been told the five.

### cl-albo1 ask 76: slice-020, starting early by `--reason`, not `--because`? - done 2026-12-23

- **Kind:** decide.
- **Framing:** devalbo's answer to ask 74 was a refusal "unless a reason is given with --because". Every command takes `--because` already, for why it was run, and it's given as a habit (`--because "re cl-albo1 msg 213"`), so it would lift the refusal unmeant. (a) `--reason "<why>"`, as `label` has for the same clash, ask 15 (recommended); (b) `--because`, as said, and slice-013a's rule that it changes nothing gets an exception.
- **Blocks:** slice-020's contract.
- **Asked:** 2026-12-23.
- **Answer:** (a), "yes, use reason" (devalbo, 2026-12-23), after: "hopefully these are constants so they can be tweaked/renamed without much effort". An option's word is in one place, the catalog's `options.ts`; the contract has every message read it from there.

### cl-albo1 ask 77: a checklist: where its words are, and when - done 2026-12-24

- **Kind:** decide.
- **Framing:** your idea, "maybe we need the concept of a checklist in the store?", "and refer to it in the doc?". Today a tick edits the plan, so an approved commit moves, and doesn't say who ticked or when. Backlog item 233 has it whole. (a) The words stay in the plan, approved and then never edited; each tick is a row in the store, with who, when, the commit and the proof; the slice's page shows both (recommended). (b) The words are in the store too, and the plan only names the list: one place for all of it, but approving a plan then has to cover rows that could change after. (c) Not now: slice-003b refuses a hand-off with an open box in the plan, and that may be enough. (a) or (b) would come after slice-003b, which does (c) meanwhile. **Since asked:** cl-rp1 now recommends (a) too. Your two ideas are in item 233: one query that says whether it's complete, with lines the store answers by itself; and a few states, drafted, reviewed, approved, finished, replaced, dropped, each with what it has to say, which for a plan's list are the plan's own. And lines added or removed while the work is under way are amendments: the rest of the list, and its ticks, stand. **Who approves one:** the reviewer for a line added that checks what's already agreed, you for one removed, reworded or bringing new work (recommended); or you for both. **And whether its rows go in with slice-035's migration,** which would save a second one (cl-ops1/322): **no** (devalbo, 2026-12-23: "no, ideas is separate from 35"). The rest of this ask is still open.
- **Blocks:** nothing now. Item 233.
- **Asked:** 2026-12-23.
- **Closed 2026-12-24 (UTC),** asked by cl-rp1: "a"; of who approves a change to the list, "i'd think the counterparty to the list modifier"; and "i'm ok with seeing changes before the land". In item 233.

### cl-albo1 ask 78: slice-020's design and contract, approved? - done 2026-12-23

- **Kind:** decide, an approval.
- **Framing:** `slices/slice-020/`: `plan-draft.md` at blob `669d24cb7f96677a1eaa3283e55435fcf2fc5820`, `contract.md` at `2f623ac52d9db567f6a0cb8c0286f337d3ab728c`, `waits.contract.ts` at `e9da31ed29d9f20f839acfe79905fa0941a3c47e`. What each slice waits for, recorded; `slice start` refused while it waits, unless `--reason`; `dalbo next`, what can start. Read by all four, cl-rv1's last seven in it. Since your interview: a slice whose parts land one by one counts as landed once they all have; a question asked again waits for the newer one; and `landed-on-parent` can become `landed-on-main`, for nine old slices. Recommended: approve.
- **Blocks:** slice-020's build, after slices 031d, 031e, 031c, 031g and item 232.
- **Asked:** 2026-12-23.
- **Answer:** approved: "i approve slice 20 design/contract as of now" (devalbo, 2026-12-23), with "seems like we'd need to start recording messages for me/my responses before this slice can start", ask 79.

### cl-albo1 ask 79: your questions and answers kept as messages, from now? - done 2026-12-23

- **Kind:** decide.
- **Framing:** you, approving slice-020: "seems like we'd need to start recording messages for me/my responses before this slice can start". A slice can wait for a message and not for an entry in `backlogs/for-devalbo/`. dalbo can do it as it is: a clanker sends its question `sliks tx --to devalbo --asks`, naming the entry, which keeps the framing; you answer in the session as you do now; the clanker you told writes your answer in your own words, as a reply. (a) That reply is signed `devalbo`, and says which clanker wrote it down (recommended: it's your act, and it's what settles the question); (b) it's signed by the clanker, quoting you, and dalbo then still shows the question as owed by you. Every question from now on, and those open today sent once.
- **Blocks:** slice-020's start.
- **Asked:** 2026-12-23.
- **Answer:** neither. devalbo, 2026-12-23, first "have we needed this?", and then "the alternative is the message sends the expectaiton to the clanker to ask me the question and forwards me to the clanker". So the message is between clankers, as cl-ops1's interview for slice-020 was: who's asked owes the reply till devalbo has answered them, and gives the answer in devalbo's words. Nobody signs for devalbo, and slice-020 doesn't wait for this.

### cl-albo1 ask 80: the check for naked strings and numbers: where in the order, and are tests held from the start? - done 2026-12-23

- **Kind:** decide.
- **Framing:** you, 2026-12-23: "and let's get that branding/naked types check in". Backlog item 235 has it. **Where:** (a) after slices 031d and 031e land, before 031c, 031g and 020, so what those add is held to it (recommended; it's small, and cl-vk7 has tried the rule); (b) after slice-031 is whole, as you had it: "don't change order... let's just get all of 31 done". **Tests:** (a) held from the start, by the same list, 1,934 of them today (recommended, since the rule in AGENTS.md takes in tests); (b) `src/` first. Then its row is added, and I draft its design.
- **Blocks:** the slice's design.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "1 - yes; 2- yes": (a) to both.

### cl-albo1 ask 81: slice-038's design and contract, approved? - done 2026-12-23

- **Kind:** decide.
- **Framing:** the check for naked strings and numbers: `slices/slice-038/plan-draft.md`, blob `4912f4d92850abe8f226f327d056cb0166a6dffe`, and `checks/naked.contract.ts`. Agreed by cl-vk7, who builds it, cl-rv1, whose tests are written, and cl-rp1. A naked type in a file not listed is refused; a listed file only goes down; nothing hides one. Tests are held too. (a) approve (recommended); (b) say what to change.
- **Blocks:** its start, after slices 031d and 031e land.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "slice 38 looks good": (a).

### cl-albo1 ask 82: slice-039 as the view alone, approved? And the qualified failure a slice of its own, after it? - done 2026-12-23

- **Kind:** decide.
- **Framing:** you said yes to the qualified failure as slice-039's first step. cl-vk7, cl-rp1 and cl-rv1 each ask for two: it changes every scenario's run, and the view needs none of it, so you'd have the table sooner. (a) two slices, the view first, and the view's design approved as it stands, `slices/slice-039/plan-draft.md` (recommended); (b) one slice, as you had it.
- **Blocks:** slice-039's start, after slice-031g.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "yes": (a).

### cl-albo1 ask 83: slice-035 built in two parts? - done 2026-12-23

- **Kind:** decide.
- **Framing:** cl-ops1 asked, with your yes (cl-ops1/316). It's the biggest since slice-033, some 7,600 lines or more by cl-ops1's guess. **(a) two** (recommended): first the rows, their migration and the workflows' file, which slices 002c and 003b stand on too; then the entries, `sliks tx`, the pages, and the old entries read in before anything's refused. The migration, the part that needs a rehearsal and a way back, then lands small and alone. The cost is one more candidate, whole check and review. The nine kinds it takes out hold no rows, so nothing is lost between the two. (b) whole, as approved. The design and the contract don't change either way, only the order of building.
- **Blocks:** nothing till slice-035's turn.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "yes": (a).

### cl-albo1 ask 84: slice-041's design and contract, approved? - done 2026-12-23

- **Kind:** decide.
- **Framing:** a test of what isn't built yet, let by only while it fails for that: `slices/slice-041/plan-draft.md`, blob `f8799c663e415975c94f80d738e30e9a3e7e59ad`. Agreed by cl-vk7, who builds it, cl-rv1, who writes its checks, and cl-rp1. (a) approve (recommended); (b) say what to change.
- **Blocks:** cl-rv1's checks for it, and its start, after slice-039.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "yes": (a), with the review for candidates added.

### cl-albo1 ask 85: slice-040's design and contract, approved? And `vite` 8.4.1 for `packages/limits`? - done 2026-12-23

- **Kind:** decide.
- **Framing:** each check switched off in the code is on an approved list, and how many is counted over time: `slices/slice-040/plan-draft.md`. Agreed by cl-rv1, who builds it, cl-vk7, who writes its checks, and cl-rp1, who approves the dependency too: it's the version `packages/vitest-preset` has, so nothing new is fetched. It reads the comments. (a) approve both (recommended); (b) say what to change. **Since asked:** held to the software principles at your asking, and changed: tests may use `@ts-expect-error`, clearer names, and a contract as code. **All three have signed off the design and the contract,** and the contract check passes.
- **Blocks:** its start, after slice-038; `vite` is slice-038's too, which refuses a lint comment by it.
- **Asked:** 2026-12-23.
- **Answer:** devalbo, 2026-12-23: "i approve slice 40". The dependency is named in its design, and was in the question.

### cl-albo1 ask 86: slice-035 landed switched off, approved again? - closed

- **Kind:** decide.
- **Framing:** what you asked of cl-ops1, designed: "How it lands" in `slices/slice-035/plan-draft.md`. The store itself is the switch; two parts landed off, sample migrations, one migration, a day's use, then the switch taken out. It changes ask 83's answer in one way: the migration is run once, after both parts, not with the first. (a) approve, once the four have read it (recommended); (b) say what to change.
- **Blocks:** nothing till slice-035's turn.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, with a message's summary in it: "yes". The blobs are in the plan's State. Closed.

### cl-albo1 ask 87: what `dalbo monitor` may spend - closed

- **Kind:** decide.
- **Framing:** slice-042's design, `slices/slice-042/plan-draft.md`, "For devalbo". A monitor lets a clanker wait for its messages, and each wake is a turn, which costs tokens. (1) How often may one wake its clanker? Two that both wait can answer each other till the time is up. (a) `--wakes <number>`, once if left out (recommended); (b) `--again`, no limit but the time. (2) Does a message that asks nothing, sent for the record, wake it? (a) No: logged, and read at the next wake (recommended); (b) yes, as any message.
- **Blocks:** slice-042's reading by the four.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23: "1 - maximum is fine, but should also be configurable via workspace config"; "2 - i agree with no, wait for next wake". Closed.

### cl-albo1 ask 88: which messages wake a waiting clanker - closed

- **Kind:** decide.
- **Framing:** slice-042, `dalbo monitor`. A clanker waiting is woken by a new message, and each wake is a turn, which costs tokens. Messages that ask it for something wake it, that's settled. What of one that asks nothing, as "slice-038a is built"? By the store, 2026-12-23: 457 deliveries asked something of whoever got them, and 596 didn't. (a) **Only one that asks.** Less than half the wakes, and the rest are read at the next one. A request sent to several without `--asks` waits, so whoever sends it has to mark it. cl-rp1's choice. (b) **Any but one sent for the record.** Nothing waits by a sender's slip. cl-rv1's and cl-vk7's choice. **But the store doesn't keep which were sent for the record,** so it would wake on all of them, or need that kept first. **Recommended: (a),** and `sliks tx` to several with neither flag says so as it sends: "asks nothing of anyone: it wakes nobody".
- **Blocks:** slice-042's second version, and nothing on the way to `main`.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, by neither: "i feel like dalbo monitor requirements question can act as input to one of hte message slices (maybe 35?) as a feature". So dalbo works out whose turn it is from what a message does: `slices/slice-035/whose-turn.md`. **My recommendation was wrong:** 253 of the deliveries that asked nothing handed work over or sent it back, and (a) would have left them waiting. Closed.

### cl-albo1 ask 89: slice-043, `dalbo config`, approved? - done 2026-12-24

- **Kind:** decide.
- **Framing:** `dalbo config` shows every setting in one place, its value now, and whether that's what's shipped or this repo's own: `slices/slice-043/plan-draft.md`, with its contract. **Changed at devalbo's word, 2026-12-23** ("we should do a single file and keep a backup... i'd rather consolidate for logic and config management"): one `config.json` on `records`; while it's wrong, the last right copy is used and every command says so. Changing it stays by hand. Being read again by all four. (a) approve the design and contract (recommended); (b) say what to change.
- **Blocks:** its start, whenever it comes up; it's not on the short list, and slices 042 and 044 come after it. Nothing on the way to `main`.
- **Asked:** 2026-12-23.
- **Closed 2026-12-24 (UTC):** approved, with the sections named anew: "yes".

### cl-albo1 ask 90: may the install test run real git? - done 2026-12-24

- **Kind:** decide.
- **Framing:** slice-002e's first part, `slices/slice-002e/plan-draft.md`: dalbo can't be installed in another repo today, and this makes it so, with a test that installs it in a fresh project and uses it. "Tests never run real git" is a rule in `AGENTS.md`. This one test is there to show dalbo works in a real repo. (a) Yes, in `e2e` tests alone: a temporary repo made and thrown away, no remote, no credentials, and never this repo (recommended); (b) no: git stays stood in for, and what real git does goes on being checked by hand.
- **Blocks:** slice-002e part 1's design, and so slice-035, 002c and 003b.
- **Asked:** 2026-12-23.
- **Closed 2026-12-24 (UTC):** "yes", asked "may the install test run real git, in a throwaway folder?", for this one test only.

### cl-albo1 ask 91: what does the install test install? - done 2026-12-24

- **Kind:** decide.
- **Framing:** slice-002e's first part, `slices/slice-002e/plan-draft.md`: dalbo can't be installed in another repo today, and this makes it so, with a test that installs it in a fresh project and uses it. (a) The files `pnpm pack` makes, installed offline (recommended): it's what publishing would send, and needs no network or credentials; (b) the repo by its git address, as bfg-mono-repo might take it: closer to that, and it needs your credentials.
- **Blocks:** slice-002e part 1's design, and so slice-035, 002c and 003b.
- **Asked:** 2026-12-23.
- **Closed 2026-12-24 (UTC):** "ideally, i'd like any consumer to be able to benefit from every push to main without having to do a release", then, of installing by git address, "this isn't long term solution, but use for now until things slow down, maybe". So (b), from a throwaway repo on the same disk, with no credentials.

### cl-albo1 ask 92: when does the install test run? - done 2026-12-24

- **Kind:** decide.
- **Framing:** slice-002e's first part, `slices/slice-002e/plan-draft.md`: dalbo can't be installed in another repo today, and this makes it so, with a test that installs it in a fresh project and uses it. It packs, installs and starts dalbo many times, so it's slow; how slow, not measured. (a) In `pnpm check:all` and the daily, so before every hand-off and land, and not in a plain `pnpm check` (recommended); (b) in every `pnpm check`; (c) the daily alone, so a break is found up to a day after it lands.
- **Blocks:** slice-002e part 1's design, and so slice-035, 002c and 003b.
- **Asked:** 2026-12-23.
- **Closed 2026-12-24 (UTC):** "those complete e2e type tests for "real" projects should run after pushes to main": none of the three offered.

### cl-albo1 ask 93: what wakes a waiting clanker, till slice-035 is there? - closed

- **Kind:** decide.
- **Framing:** slice-042, `dalbo monitor`, moved up by devalbo, so it lands before slice-035, which would work out whose turn it is from what a message does (ask 88's answer). It needs a rule for the time between, and nothing new kept. (a) **Any new message wakes, but one to that clanker alone that answers nothing and asks nothing** (recommended; cl-rv1's, agreed by cl-rp1). Nothing handed over is left waiting. It wakes on news too, so up to about twice as often: 457 deliveries asked something and 596 didn't. (b) **Only one marked as asking.** Fewer wakes, but up to 253 of those 596 handed work over or sent it back, and would have waited. (c) Wait for slice-035, which takes back the move up. By any of them slice-035's rule takes over once it's there.
- **Blocks:** slice-042's approval.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, to cl-ops1 (cl-ops1/358), by none of them: "no, we need that 35 figured out... i don't want to 1/2 ass this". slice-042 waits for slice-035. Closed.

### cl-albo1 ask 94: where does `dalbo monitor` go in the order? - closed

- **Kind:** decide.
- **Framing:** devalbo, 2026-12-23, to cl-ops1: "i want to bump up dalbo monitor command", with no place said. slice-038a, 038b and 031c are being built. (a) **Right after those three, and before slice-040, with slice-043 just before it,** as its settings are 043's (recommended; cl-ops1's too). It puts slices 040, 031g and 039 two later. (b) After slice-039.
- **Blocks:** what's built after slice-031c.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, to cl-ops1 (cl-ops1/358), as a place after slice-035: "no, we need that 35 figured out... i don't want to 1/2 ass this". slice-042 waits for slice-035. Closed.

### cl-albo1 ask 95: slice-035 moved up, before slices 040 to 020 and slice-002e's first part? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** devalbo wants `dalbo monitor` sooner and slice-035 before it. slice-035 needs no other slice: it uses nothing of slice-020's, nor of slice-002e's first part, which devalbo put before it as an order ("yes, quick check, then installability"). (a) **After slices 038a, 038b and 031c: slice-043 and slice-035 side by side, then slice-042a** (recommended): 040, 031g, 039, 041, item 232, 020 and 002e's first part come after. Its cost: from slice-035's first sample migration till its switch is out, a day or more, no other migration lands; and the quick check comes later. (b) As it is, with seven before it.
- **Blocks:** what cl-vk7 builds after slice-038b.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-24 (UTC), "After the bfg checks": after slice-023's, and before the rest.

### cl-albo1 ask 96: slice-044, `slice start` in one go, approved? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** `dalbo slice start <slice> --in <folder>` makes the folder, installs, makes the branch, commits the plan and marks it `building`: today nine lines in two blocks, run five times on 2026-12-23. Without `--in` it's as it is now, and tests hold the two ways to the same outcome. `slices/slice-044/plan-draft.md`, plan at blob `109f7538`, contract at `81d92607`; agreed by all four. (a) Approve the design and contract (recommended); (b) say what to change.
- **Blocks:** its start; it comes after slice-043.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-24 (UTC), "Approve (Recommended)". Not on the short list: nothing's built till it has a place.

### cl-albo1 ask 97: slice-039, `dalbo view roadmap`, approved again with its three flavors? - done 2026-12-23

- **Kind:** decide.
- **Framing:** approved already as one view; since then `short`, `plan` and `full`, plain by default and `--show-grid` for a person, all of which devalbo has used by hand. `plan` is refused till dalbo keeps an order. `slices/slice-039/plan-draft.md`, plan at blob `e71f683d`, contract at `8d117207`; agreed by all four, and its cases are written. (a) Approve it again (recommended); (b) say what to change.
- **Blocks:** its start.
- **Asked:** 2026-12-23.
- **Answered:** 2026-12-23, "yes": (a), and started for cl-rv1 ahead of slice-031g.

### cl-albo1 ask 145: the plans of slices 055c, 055d and 055e - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** devalbo asked for three chunks for cl-rp1, then for each to clean its section whole. The plans are `slices/slice-055/cli.plan-draft.md`, `facts.plan-draft.md` and `recording.plan-draft.md`.
- **The options:** approve all three, and slice-055c starts from `main`, the others stacked on it; or change them.
- **Recommended:** approve.
- **Blocks:** slice-055c's start, and so cl-rp1's next work.
- **Answer:** devalbo, 2026-12-27: "yes".

### cl-albo1 ask 146: slice-059's plan and contract - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** the third version of `slices/slice-059/plan-draft.md` and `landing.contract.ts` has a yes from cl-rp1, cl-vk7 and cl-ops1. It's one place that says where a slice has got to, and draws how it got there.
- **The options:** approve, and it starts and goes to cl-ops1; or change it.
- **Recommended:** approve.
- **Blocks:** slice-059, and 059a to 059e after it; `view doneblock` (item 337).
- **Answer:** devalbo, 2026-12-27: "yes".

### cl-albo1 ask 147: slice-023k's contract, with its names - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** the contract devalbo approved didn't say what its list, command and files are called, and both halves needed to know (cl-rv1/750, cl-vk7/662). The four rules are said in the code too, so the list can't be widened by hand. **Since, by devalbo's own words the same day:** each entry says what it's for later for, scenarios' style or the junk drawer, which needs a description. The fourth version has all of it.
- **The options:** approve; or name them otherwise.
- **Recommended:** approve.
- **Blocks:** nothing now, as both build to it; slice-023k's landing.
- **Answer:** devalbo, 2026-12-27: "yes", to the fourth version, `c892553f1183bc9313b54a14dfc75b95f31fea50`.

### cl-albo1 ask 148: slice-033c's contract, one line more - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** a poll with nothing new still took SQLite's lock to write, which the design devalbo approved says it never does (Design 10). cl-ops1 found it by three scenarios, and cl-rv1 has mended it. The contract gets a line for how a store waits for a write under way: by the first lock its writes take, and no other.
- **The options:** approve; or have a poll take the lock.
- **Recommended:** approve; it's what the design says.
- **Blocks:** slice-033c's landing.
- **Answer:** devalbo, 2026-12-27: "yes".

### cl-albo1 ask 149: the plans of slices 055f, 055g, 055h and 055i - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** devalbo: "we should probably make some more cleanup subslices... how about 4 more?" Each cleans a whole section of tests, by slice-055c's plan with its own counts: `slices/slice-055/packages`, `stores`, `commands` and `messages.plan-draft.md`.
- **The options:** approve the four; or change what's in one.
- **Recommended:** approve. They change tests alone, and have the way of working slice-055c has already gone through.
- **Blocks:** what cl-rp1 has to do after slice-055e.
- **Answer:** devalbo, 2026-12-27: "should each store be its own?"; then "yes", to the four, slice-055g kept as one with each store committed apart.

### cl-albo1 ask 150: slice-045d's eighth version, switched on by a flag - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** devalbo: "would a feature flag for cutover help alleviate the need for some test cases?"; "more of a "test by doing" situation?"; "yes, and do we need some kind of dalbo launcher proxy?" So it lands with the built dalbo switched off, `pnpm dalbo:use` switches it on for one clanker or for everyone, and what goes wrong is tried by use. `slices/slice-045/built-for-this-repo/plan-draft.md` and its contract.
- **The options:** approve; or keep the seventh version, everyone on it as it lands.
- **Recommended:** approve. It lands sooner, and slices 002e1 and 055f to 055i wait for that.
- **Blocks:** slice-045d's second step.
- **Answer:** devalbo, 2026-12-27: "yes".

### cl-albo1 ask 151: slice-002e1's plan and contract, dalbo installed in another repo - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** all four readers said yes to its fourth version. The fifth, `slices/slice-002e1/plan-draft.md`, has their eleven small things, and a page for people on other projects, by devalbo's "we should include instructions for non-dalbo projects".
- **What differs from what was agreed as done:** the command is `pnpm dalbo update`, not `pnpm update dalbo`; the install's test runs before a landing too, about two minutes, and not only after pushes; it reads the public repo from GitHub, with no access; bfg's own trial comes after, and isn't a box.
- **The options:** approve; or change one of those.
- **Recommended:** approve.
- **Blocks:** slice-002e1's start, once slice-045d has landed.
- **Answer:** devalbo, 2026-12-27: "yes", with the four that differ.

### cl-albo1 ask 152: slice-033c amended, what dalbo says when it's in trouble - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), in the session.
- **How it came up:** devalbo to cl-rv1, that day: "i think these changes might as well go in with 33c since there's a slight risk". The amendment is `slices/slice-033c/trouble.amendment.md`, its contract `trouble.contract.ts` beside it.
- **The options:** approve it, as part of slice-033c, whose landing waits for it to be built and checked; approve it as a slice of its own right after, and slice-033c lands as it is, signed off by cl-vk7 and cl-rp1; or change something, as whether a command past its time is stopped, where only a report is proposed.
- **Recommended:** a slice of its own right after. Nothing in it changes a store, so nothing's lost by the order.
- **Blocks:** slice-033c's landing, and so slices 045d, 060, 061 and 055f to 055i.
- **Answer:** devalbo, 2026-12-27, asked whether it's a slice of its own right after, so slice-033c lands as it is: "yes, and let's make sure it's well suited for helping diagnose/troubleshoot these types of issues going forward... solicit to see if there's any other types of info/details that could help from other clankers in design as well". So its design is still open, and is brought again.

### cl-albo1 ask 153: slice-061's plan, a message looked up and never searched for - done 2026-12-27

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), here; to be brought in the session after ask 152.
- **How it came up:** cl-rp1 and cl-rv1 have both said yes to `slices/slice-061/plan-draft.md`.
- **The options:** approve; or change something.
- **Recommended:** approve. Nothing anyone sees changes, and a poll's own part goes from seconds to well under one.
- **Blocks:** slice-061's start, after slice-033c.
- **Answer:** devalbo, 2026-12-27: "yes".

### cl-albo1 ask 154: slice-045d's plan and contract, corrected since the approval - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), here; to be brought in the session after ask 153.
- **How it came up:** devalbo approved the eighth version before its readers had answered (ask 150). cl-rp1, cl-rv1 and cl-ops1 found six things, in now: a worktree whose main checkout can't be found runs its own source, where a refusal was planned that could never happen; `--for` adds a clanker, and `source --for` takes one off; `pnpm dalbo:use` alone says who's on, and the landing reads that; the folders of builds come before the launcher; one test more; the guide's words say who it's on for.
- **The options:** approve them; or change one.
- **Recommended:** approve.
- **Blocks:** slice-045d's second step, which also waits for slice-033c.
- **Answer:** devalbo, 2026-12-28 (UTC): "yes". They'd said it to cl-rv1 too, 2026-12-27 at about 23:05 UTC (cl-rv1/798), of the same plan and contract.

### cl-albo1 ask 155: slice-060's plan and contract, commands that only read need no name - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-27 (UTC), here; to be brought in the session.
- **How it came up:** all four clankers say yes to `slices/slice-060/plan-draft.md`, its fourth version.
- **The options:** approve; or change something.
- **Recommended:** approve.
- **Blocks:** slice-060's start, after slice-033c.
- **Answer:** devalbo, 2026-12-28 (UTC): "yes".

### cl-albo1 ask 156: slices 033d1 and 033d, who had the lock and then a report, approved? - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), here and in the session.
- **How it came up:** devalbo, by cl-ops1: "we now need to get the followon changes for 33c underway". All four clankers read slice-033d's second version and say yes, two of them with five things put right, all in. Its first step is cut out as slice-033d1, to land by itself.
- **The options:** approve both; or say what to change. `slices/slice-033d/holder.plan-draft.md` and `plan-draft.md`, a contract each.
- **Recommended:** approve both.
- **Blocks:** adding slice-033d1, and the start of both, which cl-rv1 builds before slices 059 and 045d.
- **Answer:** devalbo, 2026-12-28 (UTC): "yes".

### cl-albo1 ask 157: slice-033d1's words for who had the lock, changed since the approval - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), here; to be brought in the session after ask 158.
- **How it came up:** building it, cl-rv1 found "none for more than 1.4 s" can be false, as a hold is only looked at every 200 ms, and that one command can hold it several times. cl-rp1 found that one who's only waiting for SQLite's lock could be blamed for it.
- **The options:** approve "none seen for more than", "at least 3 times", and "by the folder's lock, or a dalbo that left no note" where it isn't certain; or give other words. `slices/slice-033d/holder.plan-draft.md`, Design 3.
- **Recommended:** approve. Each says no more than is known.
- **Blocks:** slice-033d1's landing; its build goes on by these.
- **Answer:** devalbo, 2026-12-28 (UTC): "yes".

### cl-albo1 ask 158: a slice so dalbo never calls a good store broken - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), here and in the session.
- **How it came up:** cl-ops1/1017 found the cause of item 305. A command that reads the store as another writes it can be told `isn't a SQLite database`, and to move the store aside. It's been on `main` since 2026-12-22, and failed slice-055d's candidate once.
- **What done means, drafted:** (1) a good store is never called broken because it was being written; (2) one that's really broken is still told at the first look; (3) nobody's told to move a store aside while it's being written; (4) the test makes it happen every time without the mend.
- **The options:** add it with that; or change what done means.
- **Recommended:** add it, ahead of slice-061.
- **Blocks:** its design, and its build by whoever's free.
- **Answer:** devalbo, 2026-12-28 (UTC): "yes... do we know why it's possible for that error to occur?" Added as slice-062; why is in its plan.

### cl-albo1 ask 159: two lines of AGENTS.md and the /dalbo command file, that a build's start is cl-ops1's - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes". Asked of cl-ops1 by message.
- **The options:** cl-ops1 puts both in with the next landing; or not.
- **Recommended:** yes. The words: "**A slice's branch is cut when its build starts, by cl-ops1, never at the design's hand-over** (devalbo, 2026-12-28)", and "A build's start, and" before "a landing's, the candidate, …" where it says what cl-ops1 runs.
- **Blocks:** nothing; the guide says it already.

### cl-albo1 ask 160: a slice for a check that holds each part of dalbo to the packages it may use - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), here and in the session. First asked as one slice for all of backlog item 349; devalbo: "let's do the version check fix for the immediate issue, then the enforced package separation as another check to enforce... we can do it as things stand now, then update it as we split into smaller packages".
- **What done means, drafted:** (1) one table says which packages each part of `dalbo` may use, a part being a folder till it's a package, the stores' first; (2) a new import against it fails `pnpm check`, saying what to use instead; (3) the 51 files that go against it today are listed, and the count only goes down; (4) a part that becomes a package keeps its row, and the check goes on as it was.
- **The options:** add it with that; or change what done means.
- **Recommended:** add it; designed now, built after slice-062.
- **Blocks:** its design.
- **Answered:** devalbo, 2026-12-28: "yes". slice-063, `fOW77tkM`.

### cl-albo1 ask 161: slice-031h1, may a small suite start over the limit, 4 at once? - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), here and in the session.
- **How it came up:** its definition of done has a suite ask by its usual time, all from 120 s, and leaves out a small suite starting over the limit: "the numbers will say if it's wanted". They do. The record of 30 hours, replayed: by 120 alone small suites wait 65 hours in all, where today's rule replays at 34; with up to 4 small ones let over the limit, 1.6, and the big ones end sooner. `slices/slice-031h/031h1/idea.md`.
- **The options:** (a) let small ones over, 4 at once, a setting, 17 workers at the most on 14 processors; (b) keep 2 of the 13 from the long suites, 10.7 hours, and a big one 6 minutes slower; (c) as agreed, with neither.
- **Recommended:** (a). Its risk is time limits failing again, so it's watched in the dailies, and 0 turns it off.
- **Blocks:** slice-031h1's design.
- **Answered:** devalbo, 2026-12-28: "yes, sounds good", to one at a time at first, then 2 and 3 while the dailies show no time limit failed. Their own thought: "why not just let them through 1 at a time?"

### cl-albo1 ask 162: slice-031h1, the two big scenario suites ask for 9 workers: written so? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo asked, in place of priorities, "can we have a test or check run request a number of workers?". A suite can already. The two big scenario suites would ask for 9 of the 13, and the rule built and held be dropped. In `slices/slice-031h/031h1/plan-draft.md`.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes... how do they ask now? how does the argument get passed or mapped?"
- **Read as:** the plan written so, for its readers; ask 161's one at a time over the limit is dropped. The plan itself comes to devalbo once they've read it.

### cl-albo1 ask 163: a list of finished worktrees in the dailies, for you to approve? - done 2026-12-28

- **Kind:** decide
- **Framing:** 162 worktrees, at least 109 for slices that have landed, and nothing takes one away. A daily part lists those whose slice has landed, with nothing uncommitted, every commit on a branch, and nothing running in them; the branches stay.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"
- **Read as:** cl-ops1 is asked to add it, and nothing is removed till devalbo has approved the list and its commands.

### cl-albo1 ask 164: what done means for slice-047d, agreed? - done 2026-12-28

- **Kind:** decide
- **Framing:** each check compares the code with its approved list in the same commit, so a branch that raises both passes, and only a reviewer would see it. On `main` till now 28 rows came new or went up, eight of them with no words. **Done means:** a row that's new or higher than `main`'s fails `pnpm check` and `pnpm quick` unless it carries words of its own that `main` hasn't; one that has them passes, and is printed at each run; every list has one form, but the secrets scan's; one command lowers them all; and the rewriting changes no count. **Not in it:** whether the words are really yours, which is the review's to say. The other way is to leave it to reviewers, as now. cl-albo1 recommends it.
- **Waits on it:** slice-047d, then slice-023i, whose list takes the form.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "didn't we already have something that prevented counts from going up?"; "should this comparison be against main or against where the "system of record" records these stats"; then "yes", against `main`.

### cl-albo1 ask 165: what done means for slice-047e, and the four areas, agreed? - done 2026-12-28

- **Kind:** decide
- **Framing:** one command runs any check, or a step's, over any package, folder or area; it says what it left out and is never a step's pass; a check that can't be narrowed says so and runs whole; each package has an area. **The areas proposed:** core, brands and facts; stores, the three; app, dalbo; tooling, limits, lint, vitest-preset, shared-dalbo-folder and store-tests. An owner for each is left out, as nothing would use it yet.
- **Waits on it:** slice-047e, after slice-003a4.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 166: slice-033d's contract, three things added since you approved it, yes? - done 2026-12-28

- **Kind:** approve
- **Framing:** slice-033d is what dalbo says when it's in trouble, and cl-rv1 is building it. Building it showed three gaps in the contract. (1) How a hold's time is worked out from its steps has a named type, so it can be tested. (2) So have the report files, and where one isn't kept the line says why, the day's 200 or a failed write. (3) A wait that ends well also tells who had the lock; till now only a refusal did. What you get doesn't change. cl-rv1, cl-vk7 and cl-albo1 agree.
- **Waits on it:** slice-033d's hand-off. The build goes on meanwhile.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 167: bring eight of bfg's codemods here as a slice, with `ts-morph` 28.0.0? - done 2026-12-28

- **Kind:** decide
- **Framing:** bfg has about 30 codemods, tested. Eight fit here: awaits on a line of their own, moving files and declarations, renames, dropping parameter defaults, and renaming a package, which bfg needs when it moves to dalbo. Two more are written, for the test rules with 2,271 and 749 finds. One tried on a throwaway clone took 2,186 awaits to 163 in seconds, and the main package still compiled. **It adds one dependency,** `ts-morph` 28.0.0, for a package only our tools use. The other way is a script of ours for each, on the parser we have: no dependency, but moves and renames across packages would be ours to get right. cl-albo1 recommends bringing them.
- **Waits on it:** the four lint rules cleared by script, cl-rp1's after slice-055i; later slice-049.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"
- **Read as:** plan the slice. `ts-morph` 29.1.1 was found to be the newest only after, so its version is asked again.

### cl-albo1 ask 168: `ts-morph` 29.1.1 in place of 28.0.0? - done 2026-12-28

- **Kind:** approve
- **Framing:** bfg uses 28.0.0; 29.1.1 is the newest.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 169: what done means for the codemods slice, agreed? - done 2026-12-28

- **Kind:** decide
- **Framing:** the six lines under "What done means" in `slices/slice-057/codemods.idea.md`: eight of bfg's and two new run by one command that only lists unless told to write; what isn't safe is left and said; bfg's tests come too; `await-alone` names things well; nothing in them is dalbo's alone; no approved count goes up. Running them over our code is slice-057's.
- **Waits on it:** the slice added, designed, and then the four lint rules cleared.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 170: may a file that only a codemod changes keep its plain strings and numbers for now? - done 2026-12-28

- **Kind:** decide
- **Framing:** your rule is that a file listed for plain strings or numbers comes down to none when it's edited at all, but for one where only import lines change. A codemod's clean-up touches hundreds of files at once: of the 400 `await-alone` changed in a trial, 96 are listed. (a) They keep them for now, as with imports: only where the codemod is all that changed the file, in a commit of its own, the counts never rising. (b) They come down in the same change: 96 files read and branded by hand inside one mechanical change, slower and harder to review. cl-albo1 recommends (a).
- **Waits on it:** slice-057 running the codemods. Not slice-064a's build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"
- **Read as:** (a), with its conditions.

### cl-albo1 ask 171: the plans of slices 057b, 057c and 052a, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** three clean-ups for cl-rp1's queue: `packages/limits` and `packages/lint`, 582 finds; `packages/vitest-preset`, 584; dalbo's integration tests, 327 plain types. The first two change the checks' own source, so each check's output is held the same before and after, and source and tests are never in one commit. A find that needs a design is left and named. Imports and what slice-064a's codemods clear are left out.
- **Waits on it:** cl-rp1's next work after slice-055i.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "57b - approved; 52a - approved; 57c - approved"

### cl-albo1 ask 172: slice-051's plan and contract, approved, with `folder-reach` counted and not held for now? - done 2026-12-28

- **Kind:** approve
- **Framing:** a script writes every import by its package's name, 2,044 in 664 files, so three smells, 3,464 of them, go to none and stay there. Two rules couldn't see imports written by name; once they can, each finds more than its list has. (1) `folder-reach`, which says a file reaches into another folder's inside, goes from 1,172 to about 2,200: counted each day and failing nothing till a slice brings it down, or held at the new number. cl-rv1, cl-vk7 and cl-albo1 would count it, since held, every branch in progress would be refused for imports it had already; cl-rp1 and cl-ops1 would hold it. (2) `entry-exported-in-tests` goes from 366 to about 526, and stays held at that. Both counted again as it lands.
- **Waits on it:** its build, which starts once slices 055g, 055h and 055i have landed.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes, with only counting for now"

### cl-albo1 ask 173: slice-063's plan and contract, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** a check holds each part of dalbo to the packages one table says it may use. Today 46 files outside `adapters` import a store's own package, and any could open the store's file round its interface, which is how slice-062's fault came about. A new one fails; the 46 are listed, 58 pairs of file and package, and only go. All four readers agree. The list is made again from the day's `main` as it's built, and shown to devalbo by its counts. Built after slice-062, which takes some off it.
- **Waits on it:** its place in the build queue.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes... and this becomes another piece in the better code organization saga"

### cl-albo1 ask 174: slice-062 in two parts, the move and the mend, approved, and the move added? - done 2026-12-28

- **Kind:** approve
- **Framing:** dalbo sometimes says a good store is broken, and to move it aside, when another dalbo was only writing to it. It comes of reading the store's version round SQLite's locks. That way of reading goes. The version is the config's before a store is opened, and SQLite's own list is asked by the ordinary way as it's opened, and at each read and write. A `facts migrate` that was stopped partway is finished from its backup, where today it's taken for done and old rows can be missing. All four readers agree.
- **Changed, 2026-12-28:** devalbo asked for all of SQLite's code to go behind an interface in this slice, "hopefully none!!!" left outside. So it moves first, 15 files, and the four read that part before this is asked again. They have, and agree. **In two parts now:** the move, a subslice that lands by itself and can start at once (`slices/slice-062a/plan-draft.md`); then the mend, after slices 033d and 061. The line that adds the subslice is shown in the session.
- **Waits on it:** the next build cl-ops1 starts; slice-063 after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"; the move is slice-062a

### cl-albo1 ask 175: slices 055g, 055h and 055i assigned to cl-rp1, by three `slice assign` lines? - done 2026-12-28

- **Kind:** approve
- **Framing:** devalbo said "ask albo1 to do this" to cl-rp1 (cl-rp1/788). `slices --owner cl-rp1` says none, as no owner was kept when they were started. The exact lines are shown in the session.
- **Waits on it:** cl-rp1's own reads of its slices.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "in the meantime, run commands for slices for rp1"

### cl-albo1 ask 176: a store that can't be read leaves a trouble report too, one word more in slice-033d's approved contract? - done 2026-12-28

- **Kind:** approve
- **Framing:** slice-033d keeps a report where a write fails or the stores differ. One that can't be read, `STORE_UNREADABLE`, leaves none. cl-rv1 would add it, and so would cl-albo1: today that refusal may be a false alarm, slice-062's, and a report says what else was going on. One word in the contract and one in the code. Not doing it costs nothing now.
- **Waits on it:** nothing; best in before slice-033d is reviewed.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 177: version control an interface, git behind it: what done means, and a slice added? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo's own, 2026-12-28. What done means, and where git is reached today: `slices/slice-066/idea.md`. After slice-063 and before slice-049, by cl-albo1's recommendation.
- **Waits on it:** its design.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"; it's slice-066

### cl-albo1 ask 178: slice-023i's plan and contract, approved, each cleaning slice taking the quietest test? - done 2026-12-28

- **Kind:** approve
- **Framing:** a test that says nothing for 30 s or more is measured and listed by name, and the list only gets shorter; a new one is a finding of the daily. For devalbo with it: who clears them. cl-albo1's recommendation: the daily names the one quiet longest, and the next cleaning slice takes it. All four readers agree the design.
- **Waits on it:** its place in the build queue; after slice-057c, which cleans the same package.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 179: slices 064a, 047d, 047e and 003a4, each agreed by all four readers, approved? - done 2026-12-28

- **Kind:** approve, one at a time
- **Framing:** **064a,** four clean-ups made by a command, which `pnpm codemod` runs. **047d,** no approved count goes up without devalbo's words, compared with `main`'s. **047e,** any check over any part of the code; with it, whether `store-tests` is of `stores`, as cl-rv1 would have it, or of `tooling`, as agreed. **003a4,** `dalbo check`, each run kept; with a migration, six fields.
- **Waits on it:** their places in the build queue. slice-057's part for cl-rp1 waits for 064a.
- **Asked:** 2026-12-28 (UTC), in the session, 064a first.
- **Answered, of 064a:** 2026-12-28 (UTC): "yes". **Of 047d:** the same day, "yes, 47d approved", with an approval in parts, its time always given, and noon for an old one. **Of 047e:** the same day, "yes", with `store-tests` in `stores`. **Of 003a4:** the same day, "yes", with the start command and the folder kept, and a migration of eight fields.

### cl-albo1 ask 180: three clean-ups of the small packages, approved and added? - done 2026-12-28

- **Kind:** approve
- **Framing:** about 4,700 finds have no slice (`slices/smells-to-zero/not-covered-2026-12-28.md`); these three take 877 of them, with no change in what the code does. The shared folder, 123, may start at once; `facts` and `brands`, 448, after slice-033d; the stores, 306, after slice-062. Their plans are in `slices/slice-057d/`, `slice-057e/` and `slice-057f/`. What needs a design is left and named. Recommended: yes, as they keep clean-up work ready while the larger slices land.
- **Waits on it:** the clean-ups after slice-057c.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"; slices 057d, 057e and 057f

### cl-albo1 ask 181: slice-064a's contract, with a function to call and what a refusal is? - done 2026-12-28

- **Kind:** approve
- **Framing:** cl-rv1 writes slice-064a's tests apart from its build, and found that the approved contract names no function a test can call and gives a refusal an exit code but no reasons (cl-rv1/867). Added: `RunCodemod`, given the repo's root, git's answer and the formatter; and four refusals, asked wrongly, no source there, files not committed, and code that can't be read. The report's first line is made from what was asked. Nothing a codemod does is changed. Recommended: yes.
- **Waits on it:** slice-064a's build and tests, both begun.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 182: slice-060's three things not said, as written? - done 2026-12-28

- **Kind:** approve
- **Framing:** found by cl-rv1 writing its checks (cl-rv1/866): in a folder that can't be written, a read by no one says what an author is told today; `relay` and `init` are no public reads, and `relay` goes on needing no name; `config`'s line about its backup copy moves to the commands that write. Recommended: yes.
- **Waits on it:** nothing stops; slice-060's hand-off.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 183: slice-003a4 cut in two, so that `dalbo check` needs no migration? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo holds what needs a migration, to group it, so `dalbo check` is held and slice-047e behind it. Only keeping each run in the store needs one. (a) Cut: the command first, each run's report a file on this computer; its rows and `dalbo runs` a subslice, with the group. Cost: till then dalbo can't be asked for a commit's pass. (b) Whole, with the group: nothing is built twice, and both wait for it, after slice-062. Recommended: (a). `slices/slice-067/idea.md`.
- **Waits on it:** slices 003a4 and 047e.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "dalbo check could add its info to a log file and that could be salvaged/included in migration on a best effort basis"; so there's a log, and slice-003a4 is approved again with it, ask 185

### cl-albo1 ask 184: what's in the first group of rows? - done 2026-12-28

- **Kind:** decide
- **Framing:** proposed: a run's rows, read in from slice-003a4's log, a slice's parents, that a slice is paused and for what, and a clanker's queue, which only add; slice-035's messages a second by itself, since it rewrites. One slice adds the rows, after slice-062. The same page has the whole list.
- **Waits on it:** the design of those rows.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes", the four

### cl-albo1 ask 185: slice-003a4 with a log in place of rows, and no migration, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** devalbo's log file, in place of the eight fields. `dalbo runs` reads it, so what was asked for is all there on one computer; the group's migration reads it in. Recommended: yes.
- **Waits on it:** slices 003a4 and 047e, held in the build queue.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 186: the slice of the first group's rows, added with what done means? - done 2026-12-28

- **Kind:** approve
- **Framing:** one slice adds the four rows by one migration, after slice-062. Its definition of done is in `slices/slice-067/idea.md`. Then its rows are designed, and brought field by field.
- **Waits on it:** the design of the rows.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"; slice-067

### cl-albo1 ask 187: who designs, builds, checks and reviews each slice, kept in slice-067 too? - done 2026-12-28

- **Kind:** decide
- **Framing:** a clanker's queue is worked out mostly from the slices it has a part in, and dalbo has only an owner for each, often none. (a) One row more in the same migration, `sliceRoleGiven`: the slice, the role, the agent. (b) Left out: the queues have messages and what's put in by hand, and another migration later. Recommended: (a). `slices/slice-067/rows.md`, 4.
- **Waits on it:** slice-067's rows, brought field by field after.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 188: what slice-033d's trial showed was missing, added to its contract? - done 2026-12-28

- **Kind:** approve
- **Framing:** two readers told what was wrong from ten reports. Most were told rightly; the gaps are filled: which store failed and SQLite's number for why; a lock or a step still going, shown as such; when a report was written beside when it was first told; a command's time in no step; a plainer name for one that stopped with nothing left to wait for; and `init` has no longest time, since it waits for a person. Then a second, small trial. Recommended: yes. `slices/slice-033d/plan-draft.md`, Designs 3, 4, 6 and 9.
- **Waits on it:** slice-033d's last changes and its landing, and slices 057e and 062 after it.
- **Asked:** 2026-12-28 (UTC), in the session, before ask 187.
- **Answered:** 2026-12-28 (UTC): "if a store fails, the store name should be returned and a message with info about the error (e.g. SQLite error number, but other store types might have issue details, also)... otherwise, i'm good with 33d contract"; put in

### cl-albo1 ask 189: the load and the cores in slice-003a4's log of runs? - done 2026-12-28

- **Kind:** approve
- **Framing:** slice-067's row for a run has how busy the computer was as it began and its cores; slice-003a4's log, which is read into it, has neither, so every run till then would be blank there. Two fields more on the log's first line. slice-003a4 isn't started. Recommended: yes.
- **Waits on it:** slice-003a4's contract, before its build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 190: slice-067's rows for a slice's parents, as drafted? - done 2026-12-28

- **Kind:** approve
- **Framing:** two rows, a parent added and a parent removed, each with the slice, the parent and why. The parent a slice was added with stays as it is. Which parent its branch starts from isn't here: `slice start` keeps that. Recommended: yes. `slices/slice-067/rows.md`, 2.
- **Waits on it:** slice-067's contract, and slice-058 after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 191: slice-067's rows for a slice paused and taken up again, as drafted? - done 2026-12-28

- **Kind:** approve
- **Framing:** two rows. Paused: the slice, why, and what it waits for, which may be a slice, an ask or another row, or nothing but the words. Resumed: which pause, and why if there's a reason. The slice's state stays what it was. One waiting for a slice clears by itself as that lands, with no row. Recommended: yes. `slices/slice-067/rows.md`, 3.
- **Waits on it:** slice-067's contract, and item 353's views after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 192: slice-067's rows for who does what on a slice, as drafted? - done 2026-12-28

- **Kind:** approve
- **Framing:** two rows, a role given and a role taken away, each with the slice, the role and the agent. The role is a word of the workspace's own list, in its config, and never fixed in the store, by devalbo's thought ("i think so, but i'm wondering if it makes sense to make these transitions and roles configurable at the workspace level"); left out, it's four: designs, builds, checks (writes its tests), reviews. The moves between states are designed already, slice-002c's: item 356. More than one may have the same. The owner stays as it is. Recommended: yes. `slices/slice-067/rows.md`, 4.
- **Waits on it:** slice-067's contract, and item 354's `view clankers` after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes", with the list of roles in the workspace's config

### cl-albo1 ask 193: slice-067's rows for a queue's order, as drafted? - done 2026-12-28

- **Kind:** approve
- **Framing:** three rows, for the three things that can't be worked out: something moved in a queue, a piece of work added by hand, and that piece done. All else in a queue is worked out from messages, hand-offs and roles. For a clanker's queue, the design queue and the build queue. Recommended: yes. `slices/slice-067/rows.md`, 5.
- **Waits on it:** slice-067's contract, and slice-046i's queues and item 354 after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 194: slice-045e's order, cl-ops1 for a day, then everyone, then no switch? - done 2026-12-28

- **Kind:** decide
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 195: slice-045e's definition of done? - done 2026-12-28

- **Kind:** approve
- **Framing:** six lines, in `slices/slice-045e/idea.md`: a day's work by cl-ops1 with a landing in it; no slower and nothing wrongly refused; going back tried once for real; everyone on it; the switch out of the code; and a dalbo that hasn't landed can't open the shared store.
- **Waits on it:** slice-045e's design, and everyone moving to the build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 196: the three slices that run the codemods, approved and added? - done 2026-12-28

- **Kind:** approve
- **Framing:** agreed by all four readers. Four rules cleared over the repo by script, some 5,400 places: the small packages first, then dalbo's unit tests, then its source and other tests. The plans are `slices/slice-057/codemods-packages.plan-draft.md`, `codemods-dalbo-unit.plan-draft.md` and `codemods-dalbo-rest.plan-draft.md`. Recommended: yes, and add the three under slice-057.
- **Waits on it:** their ids, and cl-ops1's queue. They're built after slices 064a and 051.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"; slices 057g, 057h and 057i, each with its plan in its own folder

### cl-albo1 ask 197: slice-064a, bfg's tests written again in place of brought over, all right? - done 2026-12-28

- **Kind:** decide
- **Framing:** slice-064a's agreed done says that bfg's tests of the two codemods that are its "come with them and pass". cl-vk7 wrote those two again, since ours plan every move before any is written, so bfg's tests wouldn't run on them, and their cases were written again in ours. Of those left out, all but one can't happen here (no `--help`, another way to list the packages, names we don't write). The one that can, the blank line after a file's imports, is asked of cl-vk7 now. Recommended: yes, reading "come with them" as "each of their cases that can happen here is in ours".
- **Waits on it:** slice-064a's landing, not its review; then slices 057g, 057h and 057i.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 198: slice-051's contract without two type names nobody uses, all right? - done 2026-12-28

- **Kind:** decide
- **Framing:** the approved contract names two types, `WaitsForASlice` and `NamedFolder`, that nothing uses, and `dead-code` lists such. cl-vk7 took the two lines out; what each is checked by stays, and nothing else in the contract differs, by a comparison of the two files. Recommended: yes.
- **Waits on it:** slice-051's landing, not its review.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes, if they're not necessary". They aren't: neither name is anywhere in the code at `100bd78a`, by a search that did find their schemas, which are used

### cl-albo1 ask 199: slice-067's plan and contract, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** one migration for all, adding the rows for five things: check runs, a slice's parents, paused slices, who does what on a slice, and queues. The rows are as agreed in asks 184, 187 and 189 to 193. All four readers agree. Tried first on a copy of the shared store, with a way back that's tried too. Recommended: yes.
- **Waits on it:** its place in cl-ops1's queue, after slices 062 and 003a4; then slice-020, slice-058, and the views of queues and paused slices.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes"

### cl-albo1 ask 200: slice-068, what done means, agreed? - done 2026-12-28

- **Kind:** decide
- **Framing:** a hand-off's checklist run by one command. Six points, `slices/slice-068/idea.md`.
- **Waits on it:** its design.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC): "yes", after points 3 and 4 were put in new words by their question

### cl-albo1 ask 201: slice-003a4 as brought up to date, approved again? - done 2026-12-28

- **Kind:** approve
- **Framing:** `dalbo check`, approved on 2026-12-28, read against the built dalbo since. Two changes: the program that runs the checks is named in the root's `package.json`, where the approved one had a setting in dalbo's shared config, which an older dalbo would refuse whole, stopping `--back`; and `pnpm check:direct` checks this slice till it has landed. The daily stays as it is (devalbo, 2026-12-28: "property tests should stay in the daily, and i think, at least for now, we should keep doing the "ordinary tests" in the daily, too (i'm contradicting what i told another clanker a little bit ago)"). Against: a setting outside the one config file. Recommended: yes.
- **Waits on it:** its build, cl-vk7's next, once slices 064a, 051 and 033d are done.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes", after "break #1 down for me more", of the setting's place.

### cl-albo1 ask 202: slice-046i, what done means for `dalbo view queue`? - done 2026-12-29

- **Kind:** decide
- **Framing:** put high in the order on 2026-12-28, and never given a definition of done. The proposal is six points, in `slices/slice-046i/idea.md`: every open slice once, by phase, with who acts next; one queue by its name; one agent's alone; an order that says who moved what; nothing guessed; and quick enough. With it, `build` is what's approved and waits for a builder, and `candidates` everything from a build's start till it lands. Against: the phases before a build can't all be filled till slices 067 and 035 are in, so the first version says so in places. Recommended: yes.
- **Waits on it:** slice-046i's design.
- **Asked:** 2026-12-28 (UTC), here; in the session once ask 201 is answered.
- **Answered:** devalbo, 2026-12-29T13:51:11.189Z, to cl-ops1: "Yes, all six", picked (cl-ops1/1345).

### cl-albo1 ask 203: do a hand-off's checks run in a clean room? - done 2026-12-28

- **Kind:** decide
- **Framing:** today they run in the builder's own worktree. In a fresh worktree of one clean clone, their passes can count toward the landing by the cache; in the builder's, they can't, and the landing runs it all again. It costs a worktree and an install a hand-off, some three seconds. Recommended: yes.
- **Waits on it:** the clean room's design, `slices/slice-003c/clean-room.md`, and the landing's list.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes".

### cl-albo1 ask 204: what done means for a clean room for checks? - done 2026-12-28

- **Kind:** decide
- **Framing:** five points, in `slices/slice-003c/clean-room.md`. The fifth says when a landing may rest on a cached pass: from a clean room, by a check whose list of files is proven.
- **Waits on it:** its slice added, and its design.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes... anything that could impact the outcomes should be injected at run time, from a version controlled source".

### cl-albo1 ask 205: what done means for a landing as a list of checks? - done 2026-12-28

- **Kind:** decide
- **Framing:** five points, in `slices/slice-003c/landing-as-checks.md`: one list with each item's proof; a pass stays passed while what it read is the same; only what changed is run again; a failure stays, with why; nothing lands with a line open. Against: the scenarios are one check and most of the time, so it saves little till they're in parts. Recommended: yes.
- **Waits on it:** its slice added, and its design.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes".

### cl-albo1 ask 206: till there are clean rooms, may a landing rely on the cache? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo said two things on 2026-12-28. To cl-ops1 at 14:27: "yes, we should rely on doing cache well/correctly... if we aren't, that's something to fix". To cl-albo1, a little later, "yes" to a cached pass counting from a clean room alone, with checks run afresh till then; cl-albo1 hadn't read the first, and didn't say so. (a) Rely on it now, the daily running everything afresh behind it (recommended): faster at once, and what the cache gets wrong is found within a day, after it's landed. (b) Afresh till slice-003d is built, as slice-031d has it: 19 minutes a landing. The whole scenarios are run afresh either way till slice-003e.
- **Waits on it:** the rule for landings in `merging.md` and AGENTS.md, and cl-ops1's next candidates.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), 14:56, devalbo, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh": (a).

### cl-albo1 ask 207: approve slice-003a4's eleventh version? - done 2026-12-28

- **Kind:** approve
- **Framing:** approved in its eighth version on 2026-12-28; since then it has each check's own result (Design 13), which devalbo asked for through cl-ops1. Plan at `7fdd2c7f79efaf8c4066259272eecac64d15eb57`, contract at `de150237971eeb167e16c31fed848fa2e3492c55`. cl-ops1 said yes to the ninth version; cl-vk7 sent it back for two things, both put in as worded, and hasn't read the tenth. Recommended: yes.
- **Waits on it:** its build, and slices 003e and 003d after it.
- **Not held any more:** slice-003f was to come first, and devalbo has since put this one next.
- **Changed:** the tenth was shown twice. devalbo: "where do run results go? they should be recorded in some type of store", then "for historical analysis". So the eleventh keeps each check's result for good, in a log that's read into the store with the group's migration. Asked again by that.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes, and this location might need to become part of the workspace config so it can be backed up "differently" than decision logs".

### cl-albo1 ask 208: what done means for code that reads its surroundings by itself? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo, 2026-12-28, on seeing slice-003a4's plan: "if we're doing this, i think we need another subslice for code smells that access environment info/libraries (e.g. env variables, change working directories) in the source and test code". Counted roughly by cl-albo1 at `cf563f06`, places in source / in tests: environment variables 20 / 67; the working directory 14 / 10; `node:os` 24 / 20; platform, versions, arguments and process number 33 / 51; the clock 15 / 44; chance 8 / 6. Proposed done: (1) each kind counted by package, source and tests apart, and only goes down; (2) read in a few named places, the start of a program and dalbo's adapters, and handed on from there; (3) a test is given its surroundings and never changes the process's own; (4) a new one elsewhere fails `pnpm check`, naming what to use; (5) each variable a program reads is in one list, which its task's inputs and the clean room are held to. The clearing is by package, in subslices after. Under slice-003, before slice-003d.
- **Waits on it:** its slice added, and its design.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes, and this location might need to become part of the workspace config so it can be backed up "differently" than decision logs".
- **Answered:** 2026-12-28 (UTC), devalbo: "make that check a dependency/subslice to be handled first". Taken by cl-albo1 as yes to the five points, and as before slices 003a4, 003e and 003d; both said back to them.
- **Added to it:** 2026-12-28 (UTC), devalbo: "we should have a single access/interface/contract to do this, separated from implementation". So the second point is one contract, in a package apart from what does it on Node, and the check allows that one alone. There today: dalbo's `Environment` and `Processes` (`packages/dalbo/src/adapters/ports.ts`), and `SharedFolderNeeds` in `shared-dalbo-folder`; the rest read Node directly.

### cl-albo1 ask 209: slice-062a's contract keeps what's wrong with a store's list? - done 2026-12-28

- **Kind:** approve
- **Framing:** `slices/slice-062a/amendment-problem.md`: a store that can't be read says which error it was, as slice-033d does today, and the schema for that moves to `packages/store-interface`. Without it slice-062a would lose what slice-033d adds. Recommended: yes.
- **Waits on it:** a part of slice-062a, being built by cl-rv1, who goes on meanwhile.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes".

### cl-albo1 ask 210: what done means for a suite that asks for fewer workers the longer it waits? - done 2026-12-28

- **Kind:** decide
- **Framing:** `slices/slice-031h1/suites-that-wait.md`, five points. Recommended: all it wants for 3 minutes, then half, never less till its patience is over, since with 4 workers the run is slower by more than the wait saved.
- **Waits on it:** its slice added, and its design; each landing's wait.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Added to it:** 2026-12-28 (UTC), devalbo: "i think there should be a maximum any suite should be able to claim (configurable)". So six points now, 9 the maximum unless it's set. Asked again.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes".

### cl-albo1 ask 211: what done means for the queue's simulator? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo, 2026-12-28: "i feel like you should build a simulator/model to capture these scenarios/measurements". Six points, their own shape for it among them (inputs, a seed, and a report with its assessment), in `slices/slice-031h5/idea.md`. Recommended: yes, as a subslice built before slice-031h4, over dalbo's own rule.
- **Waits on it:** its slice added; slice-031h4's numbers held by it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes", with a clanker's quick runs among the named queues.

### cl-albo1 ask 212: approve slice-031i's third version? - done 2026-12-28

- **Kind:** approve
- **Framing:** where each scenario's time goes, kept at every full check: `slices/slice-031i/plan-draft.md`, with its two contracts. All four readers have said yes; what done means was agreed on 2026-12-27. Recommended: yes.
- **Waits on it:** its build; then slices 031j and 049's chunks, and the simulator's times.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes".

### cl-albo1 ask 213: what done means for slice-033d's leftovers? - done 2026-12-28

- **Kind:** decide
- **Framing:** slice-033d landed with finds its reviews had let ride. They're gathered for one small slice, before slice-062: `slices/slice-033d/what-its-reviews-found.md`, four points of done. Recommended: yes to the four.
- **Waits on it:** the slice's `slice add`, its design, and slice-062.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28 (UTC), devalbo: "yes", to the four points.

### cl-albo1 ask 214: approve slice-003f's plan and contract? - done 2026-12-28

- **Kind:** decide
- **Framing:** one contract for what code takes from its surroundings, as variables, the clock, chance and the working folder, in a package apart from what does it on Node; and a check that counts what goes around it, which only goes down. Moving the old places over is by package, in subslices after. All four readers have said yes, cl-rv1 with one thing, which is in. The fourth version: `slices/slice-003f/plan-draft.md`, `environment.contract.ts`. Recommended: yes.
- **Waits on it:** its build, after slice-003a4; then slice-003e.
- **Asked:** 2026-12-28 (UTC), in the session.
- **So far:** 2026-12-28, devalbo: "we should have a set of "expected" environment variables that we draw from rather than allow it to be open-ended". It's in, and its readers have tried the list; asked again of the sixth version, 2026-12-28.
- **Answered:** 2026-12-28, devalbo, shown the plan and the contract: "yes".

### cl-albo1 ask 215: is this what done means for slice-069, StrykerJS for builders? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo's own suggestion of 2026-12-28, five points, with one narrowed: a builder runs one command, over the files their slice changed and unit tests alone; each fault no test caught is listed by file and line; its workers come from the shared count, where it was that or a small fixed number; it's no part of `pnpm check`, and has no score; and the guide says which faults it takes over. The trial comes first, and may end the slice. Recommended: yes.
- **Waits on it:** the design's readers, then the trial. To be asked after it: version 10.2.0, and the trial's two limits, 5 minutes and a third of what's left being real gaps.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** devalbo, 2026-12-28: "yes".

### cl-albo1 ask 217: is this what done means for slice-031h6, the worker record's reset? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo's own five points: one command puts the record right and says what it did; it works where the record can't be read at all, and without dalbo's store; while any suite runs it refuses, naming each; the old record is kept and never deleted, copied aside where the suggestion was moved; and a suite that fails because the record can't be read names the command. Recommended: yes.
- **Waits on it:** its readers.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** devalbo, 2026-12-28: "yes".

### cl-albo1 ask 216: add the worker record's reset as a subslice of slice-031h, before slice-031h4? - done 2026-12-28

- **Kind:** decide
- **Framing:** one row that can't be read in `~/.dalbo/machine/shared.sqlite` stops every suite on this computer, and nothing puts it right. `pnpm workers:reset` would, refusing while anything runs. Its five points of done are devalbo's own suggestion, but that the old record is copied aside and not moved: moved, a process that had it open took up the new one's changes (tried). Before slice-031h4, since that's the next to change this code. Recommended: yes. What done means is asked next.
- **Waits on it:** its readers. The design is `slices/slice-031h6/plan-draft.md`.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** devalbo, 2026-12-28: "yes". Added as `slice-031h6`.

### cl-albo1 ask 218: may `~/.dalbo/machine/workers-1/` be deleted? - done 2026-12-28

- **Kind:** decide
- **Framing:** a folder with one file, `slot-3.claim.12319.new`, 107 bytes, of 24 December, from the way workers were shared before slice-031h2. No code on `main` names it (cl-rp1/855#6). Recommended: yes, by a command shown first.
- **Waits on it:** nothing.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes". Run: asked-and-run 134.

### cl-albo1 ask 219: approve slice-033d2's plan and its two contracts? - done 2026-12-28

- **Kind:** decide
- **Framing:** slice-033d's leftovers mended: a report says which file it was, what was saved in each store and how long was allowed; each author's Evolu database has a platform of its own, so one's spoilt file doesn't stop another's; no advice to move the folder with everybody's secrets. All four readers have said yes. `slices/slice-033d2/plan-draft.md`, the fourth version. Recommended: yes.
- **Waits on it:** its build, from slice-062a's head, so that the two can land together; then slice-062.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 220: may slice-003a4 have two small changes, a run with nothing to run, and `pnpm quick` left as it is? - done 2026-12-28

- **Kind:** decide
- **Framing:** with nothing changed, `quick` runs nothing and exits well, and the approved contract would call that a failure. So it's said as `nothing-to-run`, neither a failure nor a pass. And `pnpm quick` stays the script it is till slice-047e, since `dalbo check` can't yet take a package's name or `--base`. `slices/slice-003a4/nothing-to-run.amendment.md`; from cl-vk7/768, who builds it. Recommended: yes, both.
- **Waits on it:** the last of slice-003a4's build; the rest goes on.
- **Asked:** 2026-12-28 (UTC), in the session.
- **So far:** 2026-12-28, devalbo: "change 1 - nothing-to-run is more liked "the results are cached", isn't it? and it should be able to refer to a run that happened, right?... change 2 - ok". So the second is approved, and the first is asked again as `nothing-changed`, naming the run it stands on.
- **Answered:** 2026-12-28, devalbo, of the first as it is now: "yes"; of the second: "change 2 - ok".

### cl-albo1 ask 221: may I run the block that drops slice-065 and adds three slices? - done 2026-12-28

- **Kind:** decide
- **Framing:** devalbo has said yes to each: slice-065 dropped and its rule retired (cl-ops1/1216), and slices for Evolu's code and the JSON store's behind `store-interface` (cl-ops1/1217). What's left is the exact commands, shown first; then what done means for each. Drafts: `slices/slice-023/folder-reach-retired.idea.md`, `slices/slice-062/stores-behind.idea.md`.
- **Waits on it:** nothing that's being built.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes to "Do you want me to run this block, which drops slice-065 and adds those three slices?"". Run: asked-and-run 133.

### cl-albo1 ask 222: slice-031h6, `pnpm workers:reset`, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** a command that puts the shared worker record right when it's damaged or has gone wrong. It refuses while any suite is running, copies the old record aside, and puts a new one over it by SQLite's own `backup()`. `slices/slice-031h6/plan-draft.md`, the fourth version, with `reset.contract.ts`. Read by all four; every find is taken. Recommended: yes.
- **Waits on it:** its build, and slice-031h4 after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "i approve 31h6 plan/contract".

### cl-albo1 ask 223: what done means for slices 023l, 062b and 062c, agreed? - done 2026-12-28

- **Kind:** decide
- **Framing:** each is drafted: `slices/slice-023/folder-reach-retired.idea.md` for the rule's removal, `slices/slice-062/stores-behind.idea.md` for Evolu's and the JSON store's. One is asked at a time. Recommended: as drafted.
- **Waits on it:** their designs, and by slices 062b and 062c the start of slice-049's build.
- **Asked:** 2026-12-28 (UTC), in the session, Evolu's first.
- **Answered:** 2026-12-28, devalbo: "i agree on definition of done for 62b"; and for slice-062c, "i'm not sure about #5...", then "yes" to the four without it. And for slice-023l, "yes".

### cl-albo1 ask 224: slice-062d, what done means? - done 2026-12-28

- **Kind:** decide
- **Framing:** what every store owes, as one scenario outline; six lines at the end of `slices/slice-062/every-store-owes.idea.md`. Recommended: as drafted.
- **Waits on it:** its design, and by it the start of slice-049's build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **So far:** 2026-12-28, devalbo, of the sixth: "i'm not overly worried about having some duplication. - it'd be good first to map potential overlap to an existing scenario". Changed so, and asked again.
- **Answered:** 2026-12-28, devalbo: "yes", to six lines, with guarantees by name, their words in full and what each comes from (theirs: "it's basically a guarantee of some type of behavior"; "kept/maintained from a principle or "expectations from tool"").

### cl-albo1 ask 225: slice-031h5, the simulator of the queue for workers, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** a command, `pnpm workers:simulate`, that's given a crew (how many builders, landers and others), a number of workers and a hunch about how suites should wait, plays days of work many times over, and says confirmed, refuted, no difference, or that it depends. It's a package of its own, it plays by the rule real suites use, and it changes nothing about how they wait. `slices/slice-031h5/plan-draft.md`, with five contracts; its four readers agree. **What it costs:** some of its numbers are guesses, as how a suite's time goes by its workers, and it says so under each verdict. **The other way:** try each change on the real computer, a day of landings each. Recommended: approve.
- **Waits on it:** its build, and then slice-031h4, which limits how many workers a suite may have.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 226: slice-069's trial of StrykerJS 10.2.0, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** StrykerJS makes small faults in code and lists those no test catches. The trial runs it on four files where cl-rv1's faults by hand found six gaps of the kind it makes, and asks whether it finds them, how long it takes, and whether it keeps to its workers. In a throwaway clone; nothing lands. It installs `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, 10.2.0, there alone: 173 packages, 154 new to us, six known moderate faults in two of them. `slices/slice-069/plan-draft.md`. **The other way:** go on by hand, which misses what the builder's tests missed. Recommended: approve the trial; the rest of the slice, and the two packages for the repo, are asked again with what it shows.
- **Waits on it:** the trial, and the rest of slice-069.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes", to the trial, the two packages in a throwaway clone only.

### cl-albo1 ask 227: slice-023l, the `folder-reach` rule taken out, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** devalbo has retired the rule, in place of slice-065, and agreed what done means. This takes it out of the lint, with the list's one entry and what was built only for it, brings the smells counted from 23 to 22, and keeps old lists readable for the daily. The style guide says in its place that only what a package's `exports` names is an entry. No package it uses is new, and no other rule changes. `slices/slice-023l/plan-draft.md`. Recommended: approve.
- **Waits on it:** its build alone.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes", once told what the slice is.

### cl-albo1 ask 228: four clean-up slices for cl-rp1, approved and added? - done 2026-12-28

- **Kind:** approve
- **Framing:** devalbo asked for slices that bring the smell counts down, for cl-rp1. slice-057g is approved and can start now: the codemods over the small packages. These four come after it, each a section cleaned by hand that builds touch little or not at all: the stress tests, the test helpers in folders, the test helpers outside them, and the pages, commits, workspace and secrets code. Together 240 of 856 smells, 388 of 734 plain types and 439 lint finds. `slices/smells-to-zero/*.plan.md`. Recommended: yes to all four.
- **Waits on it:** what cl-rp1 builds between reviews, after slice-057g.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes": slices 057j, 057k, 057l and 057m. Said with it: 057j now, between reviews; the others off the way to slice-049.

### cl-albo1 ask 229: slice-062c, whose the pages are? - done 2026-12-28

- **Kind:** decide
- **Framing:** the JSON store writes the markdown pages (each slice's page, the message pages) and `dalbo` says what's on them; what a page is stands in the store's package, so `dalbo`'s page code can't be free of it. (a) "Keeps pages" is something a store may offer, an interface beside the others: types move, about 60 lines, and nothing that runs. (b) Pages get a package of their own, which any store could use: about 1,100 lines move, with the page lock and what's left by a killed write. Recommended: (a), as it does what done means, and (b) can follow without changing `dalbo` again. `slices/slice-062c/plan-draft.md`, Design 3.
- **Waits on it:** slice-062c's contract, and so slice-049's build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo asked "what do we mean by pages?" and "would it make sense for literal page content to make it into the output of a dalbo command?"; then "yes" to (a), with what a page says kept apart from keeping it as a file, and printing one added to the backlog (item 370).

### cl-albo1 ask 230: slice-062b, Evolu's store behind the interface, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** `dalbo` asks Evolu's store as it asks SQLite's. Nothing it does is changed but two faults: a backup of Evolu's store could be broken and said to be whole; and a `facts migrate` stopped partway and run again lost some rows for good. The second adds a file, there only while a migrate runs or after one that stopped. Agreed by cl-vk7, cl-rv1 and cl-rp1, their last finds in. `slices/slice-062b/plan-draft.md` and its two contracts.
- **Waits on it:** its build, by cl-rv1 after slice-062; slice-062c's contract; and slice-049's build.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 231: slice-031h4, no suite over nine workers, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** no suite has more than 9 of this computer's 13 workers, always; one that waits asks for 9, for 7 after 3 minutes, and for its least at the end; the three-minute pause at a landing's start goes. On another computer it's 70% of the workers. Put off: a choice of shapes, the daily's count of idle workers, and quick checks let past a bigger run. Agreed by all four. `slices/slice-031h4/plan-draft.md` and its contract.
- **Waits on it:** its build, by cl-vk7, to land with slices 033d2, 062 and 063.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 232: slice-062c, the JSON store behind the interface, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** `dalbo` asks the JSON store as it asks the other two. Nothing it does is changed, but which of two bad lines `facts migrate` names first. What a page says is apart from keeping it as a file, as devalbo decided. Agreed by cl-rp1, cl-vk7 and cl-rv1. `slices/slice-062c/plan-draft.md` and its three contracts.
- **Waits on it:** its build, once slice-062b's first step is committed; slice-062d's design; and slice-049's build.
- **Asked:** 2026-12-28 (UTC), after ask 231 is answered.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 233: slice-003a4, an older dalbo passes over what it doesn't know? - done 2026-12-28

- **Kind:** decide
- **Framing:** before each check, dalbo asks the checks program what it offers. By slice-003a4's contract, as approved, an answer with anything dalbo doesn't know stops every check. So once a later slice adds something to that answer, as slice-047e does, a dalbo from before it can start no check in a folder that has it. **(a), recommended:** what it doesn't know is passed over; what it does know is still checked as strictly. One word in the contract and a test, by cl-vk7. **(b)** as it is: each later addition needs every branch to merge `main` first.
- **Waits on it:** slice-003a4's last mends, before it lands: it has to be in the older dalbo to help. Found by cl-vk7 (792).
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes, and explain what it does recognize". So (a).

### cl-albo1 ask 234: slice-047e's amendment, `--base` and a words loader, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** four things are added to the approved plan. `dalbo check --base <branch>` compares with a branch, as `pnpm quick --base` does. Such a run never counts as its commit's pass. `pnpm quick` is switched to `dalbo check` only once that adds under a second. And the steps' words come from one function, as devalbo asked. Agreed by cl-vk7. `slices/slice-047e/base.amendment.md`.
- **Waits on it:** nothing yet: slice-047e is built after slice-003a4, and isn't on the way to slice-049.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo, asked whether to drop `--base` and keep the other two: "i am ok with dropping --base".

### cl-albo1 ask 235: a small first part of slice-046f, who has the workers now, designed now? - done 2026-12-28

- **Kind:** decide
- **Framing:** no command says who has this computer's workers, so clankers ask by SQL: cl-rp1 some 80 times in three days. The code that keeps the record can already list it, and nothing prints it. `dalbo view checks` would, in a first part: a line a check, with whose it is, its slice, what it's for, and the workers it has or waits for; and with a check named, whether it's still running, by its exit code. How far each is, the computer's load and a log of it stay for slice-046f's second part.
- **Done would mean:** one command says who has the workers and who's waiting; a script can tell by it whether a check has ended; it reads and changes nothing, and never makes a check wait; and the package's README names it in place of its SQL.
- **The options:** (a) designed now, and built beside the work for slice-049 by whoever is free; it adds a dependency between two of our own packages, `dalbo` on `dalbo-shared-dalbo-folder`. (b) After slice-049 is going, with the rest that's put off; SQL till then.
- **cl-albo1 recommends (a):** it's small, it changes no store, and it's what's asked by hand most.
- **Waits on it:** the design, and `slice add` for the part.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes, but don't prioritize it". Taken as: the part is added and what done means is agreed; it's designed and built after what slice-049 waits for, never in its way.

### cl-albo1 ask 236: slice-062d, what every store guarantees, approved with its contract? - done 2026-12-28

- **Kind:** approve
- **Framing:** 25 things that dalbo's stores guarantee, as one list in code: each in full words, what it leaves out, where it comes from, and which commands need it. Each has one scenario, run on SQLite, Evolu, the JSON store and the one in memory, through the interface; two dalbos at once and one killed partway are among them. The tags' check holds the list and the scenarios together. No test is taken out. Agreed by cl-vk7, cl-rv1 and cl-rp1; plan and contract checks pass on `main` at `aad5fc58`.
- **With it, a dependency:** `quickpickle` 1.12.0 in `packages/store-tests`, for its tests alone. `dalbo` and `lint` have the same version. cl-rp1 approved it as a reviewer.
- **What it costs:** about 70 more test runs in a full check, a third with a second process; from the cache unless a store or the interface has changed. Over a minute with 9 workers is looked at before it lands.
- **cl-albo1 recommends:** yes.
- **Waits on it:** its place in cl-ops1's queue, after slice-062c; and slice-049's build, which comes after it.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo, shown the list, one scenario and the contract: "yes".

### cl-albo1 ask 237: slice-049's first landing, every refusal of messages held word for word, approved and added? - done 2026-12-28

- **Kind:** approve
- **Framing:** many scenarios check a message command's refusal by its code alone, or with "…" where its words are, so the words could change and nothing would fail. slice-049 moves that code next. This fills in what `main` prints today, in six feature files, with one scenario more. It changes no code. Agreed by cl-rv1 and cl-vk7. `slices/slice-049a/plan-draft.md`.
- **cl-albo1 recommends:** yes, and that it's built as soon as somebody is free, since it waits for no other slice.
- **Waits on it:** its id, by `slice add` under slice-049; then slice-049's second step.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes". It's slice-049a.

### cl-albo1 ask 238: slice-046f1, `dalbo view checks`, who has the workers now, approved with its contract? - done 2026-12-28

- **Kind:** approve
- **Framing:** one command says who has this computer's workers and who's waiting, a line a check; `--exit-code` lets a script wait for a slice's check, or a candidate's, to end. It tells a killed check from a running one by its lock, which the SQL typed today can't; what it can't see it refuses, and never says that nothing runs. It changes nothing of the record. cl-rp1, who builds it, has signed it off; cl-albo1 reviews and verifies it, both by devalbo's word. `slices/slice-046f1/`.
- **With it:** `dalbo` comes to depend on our own `dalbo-shared-dalbo-folder`, approved by cl-albo1 as its reviewer.
- **cl-albo1 recommends:** yes. It's built in place of slices 057k to 057m, and never ahead of what slice-049 waits for.
- **Waits on it:** its place in cl-ops1's queue.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 239: slice-033d2, a stopped `facts copy` says how many rows each store lacked, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** a change to an approved contract. A trouble report says how many rows were being written, over every store. In slice-033d2's trial SQLite lacked 8 and the JSON store 1, and cl-ops1 read the report as 8 missing from the JSON store. Each store gains one number, `lacked`, and the words say it where it isn't all of them. What the reader does next is the same either way: run it again.
- **cl-albo1 recommends:** yes, now: slice-033d2 is being mended anyway, and nothing on `main` has the field yet, so nothing older has to be read.
- **Waits on it:** slice-033d2's sign-off.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 240: slice-063's table lets every part of `dalbo` use `dalbo-store-interface`, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** a change to an approved contract, drawn before slice-062a gave the stores' interface a package of its own. As it is, the check would refuse 25 files outside `adapters` that do just what it asks for (cl-vk7/813).
- **cl-albo1 recommends:** yes, for every part, since the check itself sends people to the interface.
- **Waits on it:** nothing now: cl-vk7 is building it so. Its sign-off, later.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 241: slice-063's contract as it's built, with three small differences, approved? - done 2026-12-28

- **Kind:** approve
- **Framing:** cl-vk7 found three as it built (814). A function takes two of its four values together, since the lint's limit is three. `bin/here.ts` has the exception the plan already said it would. And any use of `createRequire`, Node's other way to load a file, is refused unless it's excepted, as it could load a store with nothing to see it by; `dalbo` has none today.
- **cl-albo1 recommends:** yes: the last closes a way round the check, and the others change nothing it does.
- **Waits on it:** nothing now. Its sign-off, later.
- **Asked:** 2026-12-28 (UTC), in the session.
- **Answered:** 2026-12-28, devalbo: "yes".

### cl-albo1 ask 242: slice-062's contract as it's built, with SQLite's error number and one name changed, approved? - done 2026-12-29

- **Kind:** decide
- **Framing:** two small differences cl-rv1 met as it built (972). Where a store's list of migrations can't be read, the error carries SQLite's own number beside its words, as slice-033d2 does everywhere else; without it a trouble report of a spoilt file has none. And the error is called `StoreListDiffersError`, since the lint wants an error's name to end so.
- **cl-albo1 recommends:** yes. Nothing dalbo does changes, but what a report says.
- **Waits on it:** nothing now. slice-062's sign-off, later.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes".

### cl-albo1 ask 243: slice-062c takes slice-063's list away as its last step, approved? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo approved slice-063's list of 43 files that still use a store's own package, and said "we'll need to revoke this allow at some point". slices 062b and 062c empty it, but nothing took the list itself away, so a row could be put back. slice-062c is the last of the two: with the list empty, the file and the code that reads it go, and a use the table doesn't allow fails with no way round. It's a change to an approved plan, one step more.
- **The other way:** a small slice of its own after it, which could be put off.
- **cl-albo1 recommends:** yes, in slice-062c, so it can't be forgotten.
- **Waits on it:** nothing now: slice-062c isn't being built yet.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes".

### cl-albo1 ask 244: slice-003e's list is asked of one slice, and worked back from landed? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo asked whether slice-003e can be framed as landing a single slice, with everything that has to happen worked back from there. It can. It changes the first of the five points agreed: "one command shows a landing's list" becomes "one command, given a slice, shows every step left till it's landed, each with its proof, or whose move it is and what it waits for". The other four stay. `slices/slice-003e/idea.md`, "Worked back from landed".
- **The other way:** as agreed, a list for a landing alone, from the candidate on.
- **cl-albo1 recommends:** yes. One set of steps then serves slices 068, 046g and 034 too.
- **Waits on it:** slice-003e's design. Nothing being built.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes".

### cl-albo1 ask 245: slice-003e reads sign-offs from messages' entries, till slice-003b keeps them as rows? - done 2026-12-29

- **Kind:** decide
- **Framing:** a slice's list has to show that it was handed off, signed off, and its landing page read. No row says so today. Each is a line in a message, under `## Entries`, as `signed off: slice-049a at 1fca942d…`, signed by who sent it; nothing reads those lines. slice-003b, approved, will keep each as a row, but it waits for slice-035, which is brought back once slice-049 is going.
- **(a), recommended:** read those lines now. They're in the store, signed and dated, so no new row and no migration; slice-003b takes them over later with the same words. What's against it: a line typed wrong isn't found, so the list says "no sign-off found", never that there's one.
- **(b)** slice-003e waits for slices 035 and 003b. One way of doing it, and later.
- **Waits on it:** slice-003e's design. Nothing being built.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes".

### cl-albo1 ask 246: what's done means for slice-049's second step, messages' edge? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-049 takes `dalbo` apart, messages first, in three steps. The first, slice-049a, is in the candidate. The second draws the edge between messages and the rest while its files are still in the `dalbo` package, so the third is a move and nothing else. Its done, five points: messages' working code is in one folder that uses only `dalbo-brands`, `dalbo-facts` and zod, held by a check; everything else reaches it by two entries; each refusal leaves it as data, and the words are put on at the top; everything printed and each exit code is the same; the folder has no smell, no lint find and no plain type.
- **(a), recommended:** those five.
- **(b)** without the last, the clean-up left to a slice after. Sooner by a little, but the move would then ask for rows in the approved lists.
- **Waits on it:** this step's readers. Nothing being built: its build comes after slices 062 to 062d.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "for definition of done for slice 49, why does it need 2 entry files? everything else seems good"; then, to the second point as "The rest of dalbo uses messages only through what it makes public, and only one place in dalbo sets it up. A check enforces both.": "yes". The fourth had its exception by then, the four refusals of item 379.

### cl-albo1 ask 247: what's done means for the runner's log of tests? - done 2026-12-29

- **Kind:** decide
- **Framing:** a landing lists every test twice, 1 m 48 s each, to compare their names with the last landing's, and that has never found a test lost by mistake. devalbo said to log them by the runner and compare counts (cl-ops1/1309). Its done, five points: after a check, a log on this computer has every test that ran and how it ended; a landing says where a package has fewer tests of any one kind than at the landing before, naming none and failing nothing; that takes a few seconds, with no listing; `pnpm quick` still names each test a branch takes out; `pnpm tests:kept` goes, and the counts kept so far stay to compare with.
- **(a), recommended:** those five.
- **(b)** counts by package alone, and not by kind. A little less to read, but five property tests gone beside ten more unit tests would read as five more.
- **devalbo, on seeing it, 2026-12-29:** "can't we have a landing record where we record each test, its location, and its time to run?" Yes: the first point is now that record, kept in git at each landing, in place of a log on this computer. The other four are as they were.
- **Waits on it:** its design. Nothing being built: it's behind what slice-049 waits for.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo, 2026-12-29: "yes... didn't we have a slice for recording these histories somewhere? i feel like a landing record/log is like that". Read as: the five, with the record kept in slice-023h's `historic/runs/<commit>/`.

### cl-albo1 ask 248: slice-047d's new version, approved? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-047d fails a check when a row of an approved list goes up with no approval of its own. You approved it on 2026-12-28. Coming to build it, cl-rp1 found three things that don't fit the lists there are, and git's own pages showed two more. What changes: (1) whoever any of the lists on `main` names may approve a raise, and not only that list's own, since four lists name nobody; in a repo where none does, the first one named is taken, and said; (2) as this lands, `main` still has the old forms, which name nobody as a part, so there it's you, written in the code, taken out in the landing after (item 384); (3) an approved list that the check doesn't know is refused; (4) approvals are looked for in merges too: a plain search misses slice-063's own; (5) `main` is given first where a merge isn't committed yet.
- **(a), recommended:** approve it, plan at `cdf345a253c257364b13873b490ed05fe4577465` and contract at `7f7a589c2e1f96cb972b586b883c305c77acbf20`, the sixth version, and (2)'s leftover with it.
- **(b)** say what to change.
- **devalbo, 2026-12-29, of the five:** "1 - where does the list of approvers come from? i feel like that's a workspace config thing, isn't it?; 2 - ok; 3 - ok; 4 - not sure how approvals go in during a merge... ; 5 - i think this relates to 4?" So the sixth version has who may approve in `dalbo/approvers.json`, on `main`, and no name in the code. 4 and 5 explained.
- **Waits on it:** its start, by cl-ops1; cl-rp1 builds it.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes", with the approvers in `dalbo/approvers.json`.

### cl-albo1 ask 249: two errors in slices 062b and 062c's contract named as our lint wants? - done 2026-12-29

- **Kind:** decide
- **Framing:** the contract you approved for slices 062b and 062c names two errors `SyncSlow`, a relay that's too slow, and `StoreNeverStill`, a store that keeps changing as it's copied. Our lint refuses an error whose name doesn't end in `Error`, so cl-rv1 built them as `SyncSlowError` and `StoreNeverStillError` (cl-rv1/997). The names are the only change: what each carries and when it's thrown are as they were. slice-062's is named so already, `StoreListDiffersError`.
- **(a), recommended:** the contract says the two names as built, in both slices.
- **(b)** the names stay, and the lint's rule is let by for these two, with a row in the approved list.
- **Waits on it:** slice-062b's hand-off, and slice-062c joined with it.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "how about RelaySyncSlow?"; then, to `RelaySyncSlowError` and `StoreNeverStillError`: "yes".

### cl-albo1 ask 250: how the new rules on libraries are held? - done 2026-12-29

- **Kind:** decide
- **Framing:** you said a reviewer understands a library before reviewing code that uses it, and before testing around it, and had cl-rv1 send me three rules more (cl-rv1/999, 1000). All are in the guide and the templates, held by hand. The three: a plan says what the library already offers for the job, and why it isn't used; what we take for so of a library is tested in one place; each new test can name the line of ours that would break it.
- **(a), recommended:** the plan check refuses a plan that relies on a library and doesn't say what it already offers for the job. The rest is asked at each review, which says which docs were read, since a program can't tell whether somebody understood a library, or whose fault a test would catch. Cost: a small change to the plan check, for new plans alone.
- **(b)** all of it at the reviews, and no check.
- **Waits on it:** nothing; the rules are in use.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes", (a). In the plan check that day.

### cl-albo1 ask 251: slice-062c's contracts put as it was built, in three places? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-062c is built and with its reviewer. Its contracts, which you approved, differ from the code in three places (cl-vk7/849). Two errors have `Error` at the end of their names, as our lint asks and as you said yes to for slice-062b's: `LineUnreadableError`, a line of a log that can't be read, and `StoreUndoFailedError`, a store that couldn't take back a write. And a row that a page is made from holds a field's values, text, a number, yes or no, or nothing, where the contract let in any JSON, lists too. No kind of fact has a list, so nothing that works today is refused; it's stricter.
- **(a), recommended:** the contracts say all three as built.
- **(b)** the names alone, and the row's type goes back to any JSON.
- **Waits on it:** slice-062c's sign-off.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** 2026-12-29, devalbo: "yes", all three.

### cl-albo1 ask 252: slice-047d, the secrets scan's list, an old approval with a note added is refused? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-047d refuses a raised row that gives an approval used before. In eight lists that's known by the approval's time. The secrets scan's list keeps its old form, a sentence, `devalbo, 2026-12-20, of the 32 lines…: "i reviewed 32 lines... and am OK with them"`, and the design has it known by the whole sentence. So the same sentence with "the file has moved" after it passes as new. cl-rv1 found that seven rows on `main` got in so, slice-031b's six and slice-033's one, which the plan says the check finds (cl-rv1/1007#1).
- **(a), recommended:** it's known by the sentence up to the end of your words: who, when, of what, and the words. A note after them changes nothing. Tried by cl-rv1: all seven are refused. Cost: the sentence has a day and no time, so a second plain "yes" on one day has to say what it's of, or the time, before the words; the refusal says so.
- **(b)** left as it is: the seven are printed with their words, for the reviewer to judge.
- **Waits on it:** slice-047d's mend, by cl-rp1.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T04:36:55.685Z: "i guess you're saying my notes/messages don't have timestamps associated with them?" So neither: each new row has its approval's full time, as in the other eight lists. devalbo, 2026-12-29T04:37:44.916Z: "yes, and anywhere else approvals might be required".

### cl-albo1 ask 253: a fact changed in the JSON store's logs goes unnoticed: its own slice, after the landing? - done 2026-12-29

- **Kind:** decide
- **Framing:** a fact's id is made from what it says. Nothing checks, as a log is read, that the two still agree. So a line changed by a merge or by hand is read as it was changed, the other two stores keep what it was, and comparing the stores doesn't say so, since that goes by id and author. cl-vk7 found it in slice-062c (854), and it's older than that. You've said that nothing found in a slice is left but by your word.
- **(a), recommended:** a slice of its own, backlog item 387, after slices 062b and 062c land. It needs a design: whether every read checks it, over about 100,000 lines, or only a few commands and the daily; and what the other stores do.
- **(b)** mended in slice-062c, which waits for that design.
- **Waits on it:** nothing is stopped; slice-062c lands without it, if (a).
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T04:45:37.537Z: "ye", (a).

### cl-albo1 ask 254: slice-031i, each landing keeps the scenarios' time by command and by step too? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-031i says where the scenarios' time goes, and keeps it at each landing. The plan you approved shows the time by dalbo's command and by step too, but its contract, mine, has no place for either (cl-rv1/1016). The list you're to get at its end begins with what every `init` costs in setting up, which needs the time by command.
- **(a), recommended:** both are kept at each landing: a total for each command, with how much of it was in setting up, and one for each step. So "`facts copy` has been getting slower for a week" can be seen. Cost: about 50 KB more a landing, beside 0.5 MB.
- **(b)** both are in the last run's own file alone, and no two landings can be compared by them.
- **(c)** neither, and the list at the end goes without what `init` costs.
- **Waits on it:** the last part of slice-031i's step 3, by cl-rv1, who is building the rest.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T13:31:29.663Z: "yes", (a).

### cl-albo1 ask 255: slice-047d's contract says by its type that a raise let by has its approval? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-047d is built and with its reviewer. Its check sorts each raised row of an approved list into two: let by, or not. In the contract you approved, a row let by could, by its type, have no approval, though the check never lets one by. cl-rp1 gave those rows a type of their own, `Approved`, whose approval can't be missing (cl-rp1/931). What the check does is the same.
- **(a), recommended:** the contract says it as built.
- **(b)** the contract stays, and the code has a case for something that can't happen.
- **Waits on it:** slice-047d's sign-off.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T13:33:59.092Z: "i approve slice 47d contract change", (a).

### cl-albo1 ask 256: no code but the stores' knowing which store it has, in two slices? - done 2026-12-29

- **Kind:** decide
- **Framing:** ordinary commands still ask which store they have in about 15 files; and the stores together can't be made, brought up or copied through the interface each store has, so `init`, `facts migrate` and `facts copy` go by each store's name.
- **(a), recommended:** two slices, the first before slice-049's second step, the second beside slice-049.
- **(b)** both before slice-049.
- **Waits on it:** both slices' design, and slice-049.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T13:35:10.052Z: "i approve to the split, but both should be completed before we get back to 49 work". So two, and (b).

### cl-albo1 ask 257: is slice-070a's design approved, with its contract? - done 2026-12-29

- **Kind:** decide
- **Framing:** the first part of the fix for `dalbo slices`' speed: the JSON store reads only the logs a command needs. Its plan is `slices/slice-070a/plan-draft.md`, with `logsNeeded.contract.ts` beside it. cl-vk7, who'd build it, found five things to change; all five are in, and they ask for no other reading. One number moved from what was agreed at first: this part alone takes 495 to 524 ms, so it's held to 0.6 s, the middle one of seven, and half a second comes with the parts put off till after slice-049.
  - (a), recommended: approve it as it is. It then goes to cl-ops1's build queue.
  - (b): hold it till the whole fix, after slice-049. `slices` stays at about a second, and gets some 65 ms slower each day.
- **Waits on it:** slice-070a's build.
- **Asked:** 2026-12-29 (UTC), in my session.
- **Answered:** devalbo, 2026-12-29T13:54:19.823Z: "yes"

### cl-albo1 ask 258: seven backlog items whose need seems met another way: close them? - done 2026-12-29

- **Kind:** decide
- **Framing:** closing the backlog's items that landed slices have done, by your "Yes, now" of 2026-12-29T13:51:11.189Z: 55 were clear. Eight weren't, each in the table of `backlog-to-close.md` with what there is now.
  - (a), recommended: close 15, 141, 197, 215, 225, 246 and 272, and keep 4 for `dalbo log` alone. With 272, property tests stay in `pnpm check`.
  - (b): name those to keep.
- **Waits on it:** nothing but the list.
- **Asked:** 2026-12-29 (UTC), in my session.
- **Answered in part:** devalbo, 2026-12-29T14:07:50.827Z: "i'd want to review 15 before clearing it; for 272, do we describe/log the kinds of checks done in preparatino for the handoff". The five not named are closed. 15 and 272 are still open.
- **Answered:** devalbo, 2026-12-29T14:17:30.357Z: of 272, the checks before a hand-off "should have been negotiated during design or code reviews"; of 15, "i think we will need to think through non-git stores in terms of how to record document type data". 272 closed; 15 stays open, with item 395.

### cl-albo1 ask 259: what done means for running each kind of the daily's tests by itself? - done 2026-12-31

- **Kind:** decide
- **Framing:** you said to cl-ops1 that the dailies might run "individual levels of checks bit by bit". The proposal is five points, in `slices/slice-047/daily-by-kind.idea.md`: each kind asked for alone; dalbo keeps a run of each; `pnpm daily` alone still runs all five; `pnpm stress` is the daily's stress; and one that's stopped leaves nothing running. cl-ops1's script does it by moon meanwhile, so it can wait till slice-049 is going. Recommended: yes.
- **Waits on it:** its `slice add` and its design.
- **Asked:** 2026-12-29 (UTC), here; in my session once ask 258 is answered.
- **Answered:** devalbo, 2026-12-31 between 14:10 and 14:25 (UTC), picked from options in cl-ops1's session (1729): "No slice, keep the script".

### cl-albo1 ask 260: may cl-ops1 merge signed-off slices into the open candidate without asking each time? - done 2026-12-29

- **Kind:** decide
- **Framing:** a candidate now opens early, and slices join as they're ready. Today you're shown cl-ops1's commands before each merge. (a), recommended: a slice that's signed off joins the candidate's branch with no go of its own, and you're told; the commands that land it on `main`, set its state and push are still shown first, each time. (b): each join waits for your go, as now.
- **Waits on it:** how soon a slice that's ready joins.
- **Asked:** 2026-12-29 (UTC), in my session.
- **Answered:** devalbo, 2026-12-29T14:17:30.357Z: "i am OK with ops1 managing the candidate branch when slices are ready for merge... the clanker that made the branch for the slice stays in charge of maintaining that branch".

### cl-albo1 ask 261: what done means for slice-056, every small count brought down to none? - done 2026-12-29

- **Kind:** decide
- **Framing:** you asked for "a small slice to take any count that is 10 or less and get it down to zero" (2026-12-29). Six kinds of code smell have ten or fewer left, 26 places in all. The lint's design rules have 43 more such counts, 160 places in all. Done would be: each kind is at none, by the code being put right and no rule, cap or list changed; a new one fails `pnpm check`; nothing dalbo does changes, and every test is still there. The idea is `slices/slice-056/idea.md`.
  - **(a), recommended:** the six kinds of smell in this slice, and the lint's 43 in one after it. This one stays small, and lands sooner.
  - **(b)** all 49 in one slice: 186 places, across more of the code, so it's likelier to clash with what slice-049 waits for.
- **Waits on it:** slice-056's design. It starts after slice-047d lands, and holds up nothing else.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T14:42:23.318Z: "i am ok with definition of done you proposed for slice 56". So (a).

### cl-albo1 ask 262: what each clanker's two queues are, and what done means for them? - done 2026-12-29

- **Kind:** decide
- **Framing:** you said clankers need "a work queue and a priority queue" (2026-12-29). The idea, with what done would mean, is `slices/slice-071/idea.md`. No slice has the commands for it: slice-046i only shows queues, and slice-067 adds rows and no command.
  - **(a), recommended:** the work queue is everything the clanker has to do, in its own order; the priority queue is the few things that go first. Next is the top of the priority queue, or of the work queue where that's empty. Requests and slices come in by themselves, and go when they're answered or landed.
  - **(b)** one queue, each thing in it with a priority. Less to keep, but what jumped ahead, and why, is harder to see.
- **Waits on it:** the slice, and a small change to slice-067's approved contract, which lets a clanker have one queue: cheap before it's built, another migration after.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T14:42:23.318Z: "each clanker should have a single queue with items with different work types... i'd like review work items for other clankers to have higher priority than normal coding work... i guess there could be a queue per work type and the priority says which queues should be emptied first". So neither: one queue, in groups by type of work. What done means is asked again, as ask 263.

### cl-albo1 ask 263: what done means for each clanker's one queue, by type of work? - done 2026-12-29

- **Kind:** decide
- **Framing:** by your answer to ask 262. The idea is `slices/slice-071/idea.md`, "Definition of done". A clanker has one queue, in groups by type of work, and the groups' order says which is emptied first. Proposed: answers somebody waits for, reviews, work sent back to it, its own building or designing, closeouts, and the rest.
  - **(a), recommended:** as written there, and a review that comes in while a clanker is coding is taken at its next commit, so nothing is left half done.
  - **(b)** the same, but the review is taken at once.
- **Waits on it:** the slice, and its `slice add`. slice-067 no longer waits: one queue fits its contract as approved.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T14:54:50.842Z: "i think the "best type" of queue or queues should be a design point and not be figured out right now... but maintaining petrinet compatibility and being able to change based on requests from other clankers is imperative". So neither yet: the shape is the design's, and the two musts are in what done means.

### cl-albo1 ask 264: slice-062d's plan, approved again? - done 2026-12-29

- **Kind:** decide
- **Framing:** you approved its third draft on 2026-12-28. The plan is `slices/slice-062d/plan-draft.md`; its contract hasn't changed. It's changed since because of your word of 2026-12-29T13:23:09.636Z, that nothing outside the stores should know which it's talking to. So the stores together, all three and each pair, are held to what each is by itself: twelve of the guarantees, and one of their own, that a write stopped partway is told of. It also takes out what nothing uses. cl-rp1 has signed it off.
  - **(a), recommended:** approve it as it is.
  - **(b)** the third draft, each store by itself alone. Smaller, but nothing then checks what every command uses each day.
- **Waits on it:** its build, by cl-rp1, before the rest of slice-031h6; then slices 062e and 062f.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T15:03:33.932Z: "yes". So (a).

### cl-albo1 ask 265: what done means for a slice that starts with today's `main` in it (slice-059a)? - done 2026-12-29

- **Kind:** decide
- **Framing:** by your words to cl-ops1, 2026-12-29: "alternatively, and maybe preferable, is to merge in main as first action". What done would be is in `slices/slice-059a/idea.md`: `slice start --in` merges `main` in before anything's installed; under a landed parent that's the same as a new cut from `main`; and where it conflicts it stops, names the files and leaves no half-done merge.
  - **(a), recommended:** as written there.
  - **(b)** a new cut from `main` where the parent has landed, and the merge left to the builder where it hasn't.
- **Waits on it:** its design. Till then cl-ops1 has each builder merge `main` first, by hand.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T15:09:21.750Z: "yes". So (a).

### cl-albo1 ask 266: one suite of tests may run real git, and AGENTS.md says so? - done 2026-12-29

- **Kind:** decide
- **Framing:** AGENTS.md says "Tests never run real git, not even in a temporary repo". You told cl-rv1 today (15:32:55.930Z) to set up a suite of features that exercises the version control interfaces, as we did for the stores. That suite has to run real git, or it proves nothing about git. So the rule needs an exception, and it's your rule. It's in slice-066's plan, Design 11: 18 things that version control promises, each a scenario on a real repo made for it.
- **(a), recommended:** the rule becomes "Tests never run real git, but for one suite, `packages/version-control-git/tests/`: in repos it makes in a throwaway folder, with settings of its own, no network and no credentials." Every other test stays as it is. cl-ops1 changes the line when slice-066 lands.
- **(b)** the rule stays whole, and the real-git cases are a script that a person or a clanker runs by hand before each hand-off. Nothing then holds git to them between slices.
- **Waits on it:** slice-066's plan, which slice-049's second step waits on. Its first three steps could start without it.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answered:** devalbo, 2026-12-29T15:41:24.687Z: "ok for one change to allow real git". So (a): the one suite, and no other test.

### cl-albo1 ask 267: may a refused SQLite store's error say which store it is, in slice-062's contract? - done 2026-12-29

- **Kind:** decide
- **Framing:** cl-rp1, building slice-062d (948), found that when SQLite's file is no database, the error says "the store can't be read" and not which store. The guarantee you approved, `store/trouble-names-the-store`, says that it does. Four of the slice's scenarios fail by it. The error's shape is in a contract you approved with slice-062, so changing it is yours. (a) **Recommended:** the error gets one more field, `store`, and its message names the store; no line a person sees changes. The changed contract is `slices/slice-062d/storeList.contract.ts`. (b) The guarantee says less, and slice-062e adds the field later.
- **Waits on it:** four rows of slice-062d's scenarios, STORE-21a, 38a, 38c and 38g; its other steps go on.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29, between 16:16 and 16:20 UTC, mid-turn, so its exact time isn't kept: "i am fine with adding store's name to contract, but we need to detect misuse in future logic like VCS interface". The first is in slice-062d; the second in slice-062e, its sixth draft.

### cl-albo1 ask 268: do you approve slice-031i keeping a history of each scenario's times, and judging nothing? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-031i was to run the scenarios three times by itself, name the slower ones, and end with a list of what to make faster. By your words of 2026-12-29, 16:22 to 16:24 UTC, those are out. What's left: at each whole check and daily, where each scenario's time went is kept beside the counts, with how busy the computer was; and `pnpm scenarios:times --between` puts any two landings beside each other. It's what you asked for on 2026-12-28 ("aren't we keeping this type of info on a per landing basis"). It's built already but for taking those parts out. "Done when" goes from four to three: the list goes, and so does naming a slower scenario.
  - (a) **Recommended: approve it, and it lands.**
  - (b) Drop the slice, and keep no times.
- **Waits on it:** slice-031i's hand-off, by cl-rv1. The plan is `slices/slice-031i/plan-draft.md`, its fifth version.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T16:25:46.913Z: "to me, the value of 31i is being able to record the info, get it merged so we start getting "real world" timings as we're doing other work" (to cl-ops1, its 1400). Never put to them: it was answered as it was written.

### cl-albo1 ask 269: what done means for slice-050a, the questions page you can work from alone? - done 2026-12-29

- **Kind:** decide
- **Framing:** you want to work from the questions page while clankers wake each other. Today it missed two open questions of cl-ops1's, because a word in their text was taken for an answer. Done would mean: a question is closed only by its asker's mark, and shown where that can't be read; everything that waits for you is on it, with plans to approve and commands that need your go; what holds up work comes first, saying what waits for it. In full: `slices/slice-050a/idea.md`.
  - (a) **Recommended: yes, as it's written.**
  - (b) Say what to change.
- **Waits on it:** slice-050a's design, which goes beside `dalbo monitor`, after slice-049.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T16:37:23.188Z: "yes".

### cl-albo1 ask 270: slice-062e approved, so no ordinary command knows which store it has? - done 2026-12-29

- **Kind:** decide
- **Framing:** today some commands ask whether they have SQLite, Evolu, the JSON store or all three, and act by it. After this none does but those that make, upgrade and copy stores, which are slice-062f's. A command asks the store what it can do, as whether it keeps pages, and a store that refused a write says what happened and what to do. A check fails on any code that asks for a store by name, and the compiler refuses to decide by one, as you asked on 2026-12-29. What people see stays the same. Signed off by cl-rp1; the one fault cl-vk7 found in an earlier version is put right, and it has not read this one. The plan is `slices/slice-062e/plan-draft.md` at `f30cf8c92162c26793976456e5decd6b7388d36f`, its contract `storeSays.contract.ts` at `9ba40c8cdf373b692806c1b663f54369bac9685c`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** slice-062e's build, right after slice-062d; then slice-062f and slice-049's second step.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T16:48:35.088Z: "yes for 62e plan and contract".

### cl-albo1 ask 271: slice-066 approved, version control behind an interface, with `quickpickle` 1.12.0 in its git package? - done 2026-12-29

- **Kind:** decide
- **Framing:** dalbo and our checks start git in many places, each in its own way. After this one package has the questions they ask, in words that fit Fossil and Jujutsu too, and one package answers them with git. A check fails on anything else that starts git, or that decides by which system it is. 34 scenarios hold git's package to each promise, on real git in a throwaway folder. Nothing dalbo does changes. It adds one dependency for tests, `quickpickle` 1.12.0, which two of our packages have already; cl-rv1 approved that as a reviewer. Signed off by cl-rv1 and cl-rp1; cl-vk7's last two points are in. The plan is `slices/slice-066/plan-draft.md` at `7afa97c32a8cd0234b0ce367c6f816abf55d9522`, its contract at `057beebbb299c25b68c028a6e308f2da53d28bdb`.
  - (a) **Recommended: approve it, with the dependency.**
  - (b) Say what to change.
- **Waits on it:** its build, whose first steps can go beside slice-062d; then slice-049's second step.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T16:52:37.603Z: "yes, and we're going to do scenario outlines for VCS features, right? this would be a good place to expect failures for jujutsu and fossil".

### cl-albo1 ask 272: Jujutsu's and Fossil's rows in the version control scenarios: with slice-028's trial, or now? - done 2026-12-29

- **Kind:** decide
- **Framing:** each of the 34 scenarios is an outline with a row for each system, and has git's alone. You said that this is a good place to expect failures for the other two. There's no code of ours that asks either anything, and neither is installed here, so today each of their 68 rows would fail for that one reason, and would say nothing of where they differ from git.
  - (a) **Recommended: with slice-028, the trial of Jujutsu.** A small package is written that answers for it, its rows are added and run, and each that fails is marked as expected, with why. By cl-ops1's reading, that's at least: looking changes nothing (Jujutsu takes a snapshot as it looks), a stopped merge (it has no such state), and the branch a folder is on (nearly always none). Fossil the same way, if it's ever tried. It needs an exception to "no test is expected to fail", for a system we don't support, which I'd write into slice-028's plan.
  - (b) Now: 68 rows, marked as not built, each failing since there's nothing to run.
- **Waits on it:** nothing. slice-066 is built with git's rows in either case.
- **Asked:** 2026-12-29
- **Answered:** devalbo, (b), 2026-12-29T16:54:47.858Z: "we should add their rows now since we're establishing baseline expectations that will need to be met via implementation... we're also expecting failure because those implementations haven't been done yet"; then 2026-12-29T16:55:02.597Z: "this would be a good place for a failure expected type of tag".

### cl-albo1 ask 273: slice-062f approved, the combined store a package of its own? - done 2026-12-29

- **Kind:** decide
- **Framing:** the code that keeps SQLite, Evolu and the JSON store the same sits inside dalbo. It moves to a package of its own, beside the three stores' packages, and is given its stores. One thing changes for whoever uses it: SQLite with Evolu alone takes the store folder's lock too, so no set of stores writes past another (item 205). It has no contract. Signed off by cl-rp1. Two parts come after it, each asked by itself: a stopped write finished, and making, upgrading and copying stores. The plan is `slices/slice-062f/plan-draft.md` at `23f0893cbed694ba09cb4c5abf7cd16c6620a6a1`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** its build, after slice-062e; then its two other parts, and slice-049's second step.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-ops1, 2026-12-29T17:02:51.249Z: "273 - yes".

### cl-albo1 ask 274: slice-042a approved, `dalbo monitor`? In ask 98's place - done 2026-12-29

- **Kind:** decide
- **Framing:** a clanker runs `dalbo monitor --for 2h` and waits, and a message that asks it something wakes it: the messages are printed and marked seen, with what to do next. So you needn't poll it. It ends at its time, after the wakes it's allowed, or when anybody runs `dalbo monitor stop`. Your answer to an ask wakes whoever asked. This workspace would allow 20 wakes, where dalbo ships with 1. Agreed by cl-vk7, cl-rv1 and cl-ops1. Who is blocked is a slice right after it. The plan is `slices/slice-042a/plan-draft.md` at `a3714ce3c6b8db600c29b02df31681cb6556d63b`, its contract at `dbe986fc34cc7044cb795ebd8b08f6dc430209f9`, what a woken clanker is told, `monitor-wake.md`, at `94d871db092dbfb6d507bdf4cdb09ed3cdc87b57`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** its build, right after slice-049, or beside what comes before that if a builder is free.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-ops1, 2026-12-29T17:04:34.942Z: "1 - as planned, with --for", the 1 being this ask; before it, 2026-12-29T17:02:51.249Z, "274 - also allow a duration option", which `--for` is.

### cl-albo1 ask 275: slice-056 approved, the six rarest kinds of code smell brought to none? - done 2026-12-29

- **Kind:** decide
- **Framing:** 26 places are put right, so each of six kinds is at none and the next one of it fails the check. No rule or limit changes, and nothing dalbo does. cl-vk7's design, agreed by cl-rv1 and cl-albo1. It has no contract. The plan is `slices/slice-056/plan-draft.md` at `bf8ca1e1486000b3cbd1d207a23ed1db3854e751`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** its build, once slice-031i is on `main`. Nothing waits for it.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-ops1, 2026-12-29T17:02:51.249Z: "275 - yes".

### cl-albo1 ask 276: slice-059a approved, a slice begins with today's `main`? - done 2026-12-29

- **Kind:** decide
- **Framing:** `slice start` puts `main` in the slice's branch before it makes the folder, so nobody has to remember to merge it. Where the two conflict it's refused, naming the files, with nothing made. One thing to see: a start that stopped partway and is run again stays where it began, even if `main` has moved since, and ends by saying to merge. cl-vk7's design, tried on real git, agreed by cl-rv1 and cl-albo1. The plan is `slices/slice-059a/plan-draft.md` at `747e1205de33d75fd43b74a5b13bdd76aae65e0e`, its contract at `4fb5f2b63bd8acde2ece41170567c555979424ef`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** its build, after slice-066. Nothing waits for it.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-ops1, 2026-12-29T17:05:11.302Z: "ok for 59a".

### cl-albo1 ask 277: slice-041's first part approved, the `not-built:` tag? - done 2026-12-29

- **Kind:** decide
- **Framing:** the tag you asked for on Jujutsu's and Fossil's rows (2026-12-29T16:55:02.597Z). A tagged row is run each time, and let by only while it fails because what the tag names has no code. Any other failure fails the check, and so does passing, which says to take the tag off. The run ends with how many wait, for each slice or backlog item. You approved slice-041 whole on 2026-12-28; this is the part slice-066 needs, with a contract of its own, and the rest comes later. cl-vk7 and cl-rv1 each tried it on the real test runner, and what they found is in. The plan is `slices/slice-041/plan-draft.md` at `279bcba7650613bef8a755c16e1c874114182dd4`, its contract `letBy.contract.ts` at `759edd25f46c605cddbdda4f306c7303cb22e92b`.
  - (a) **Recommended: approve it.**
  - (b) Say what to change.
- **Waits on it:** its build; then slice-066's scenarios, and slice-049's second step after them.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T17:06:19.873Z: "yes".

### cl-albo1 ask 278: slice-062f's second part approved, a write that was killed is finished by the next one? - done 2026-12-29

- **Kind:** decide
- **Framing:** a write goes to each store in turn. Killed between two, every command after it is refused till somebody runs `facts copy`. After this the next write finishes it and says so. It never guesses: a store that's lost, or a row that two stores hold differently, is still refused for a person to look at. **One thing to say yes to by name:** where a killed `slice add` or `sliks tx` was finished, and its author asks for the same thing again, that's stopped once, so there aren't two slices or two messages: `WRITE_FINISHED: your slice add of 16:21 is in every store: sliceAdded slice-014`, then `nothing more was written: run it again if you want another`. All but Design 10 is agreed by cl-vk7, cl-rv1 and cl-rp1. The plan is `slices/slice-062f/second/plan-draft.md` at `cc810be0e8addb278da4cc69ae100c5d50d4a704`, its contracts `stoppedWrite.contract.ts` at `49810d9a8b389a0526353b3ea3dfddfb933fe87c` and `killed.contract.ts` at `5a9bfe2e78c767abd00ada03e662df641ab11fec`.
  - (a) **Recommended: approve it, that stop with it.**
  - (b) Say what to change, in the lines too.
- **Waits on it:** its `slice add` and its build, after slice-062f's move; then slice-049's second step.
- **Asked:** 2026-12-29
- **Put by:** devalbo, 2026-12-29T17:09:48.164Z: "if we kill a slice add or sliks tx or anything like that, log it for later analysis". It's in the fifth draft, as Design 10; asked again once its readers have looked at that.
- **Asked again:** 2026-12-29: cl-vk7 has agreed Design 10, with three things put in (913). What cl-rv1 (1049) and cl-rp1 (955) found in it is put in too, and they haven't signed off the draft that has it. **Two things to say yes to:** the same `slice add` or `sliks tx`, typed again after a kill, is stopped once and says what's there already; and a command killed while it had a lock is logged, once, for 14 days, in `dalbo usage --trouble`. A read has no lock mostly, so one that's killed mostly isn't logged. It wrote nothing.
- **Answered:** devalbo, 2026-12-29T17:40:31.718Z: "i'm fine, as long as we can retroactively identify duplicate slice add and sliks tx". They can, by the rows alone, tried on this repo's: it's in the plan, with a test.

### cl-albo1 ask 279: what done means for one way to end a process, logged (item 406)? - done 2026-12-29

- **Kind:** decide
- **Framing:** you said that killing a command sounds like something to route through a common interface (2026-12-29T17:10:12.644Z). Our own code ends or signals a process in five places, mostly test suites and checks, and none logs it. Done would be three things: everything of ours that ends a process asks one interface, and a check fails on any other way; each is logged before it's done, with what, who, why and when; and a clanker or you can end a dalbo command by one dalbo command, with a reason, but only one they started or one that has plainly stopped. `slices/slice-072/idea.md`.
  - (a) **Recommended: yes to the three,** its `slice add` then shown, and its design after slice-049's step.
  - (b) Say what to change.
- **Waits on it:** its `slice add` and its design. Nothing else.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T17:12:23.158Z: "yes".

### cl-albo1 ask 280: what done means for the spike on how another repo uses dalbo (item 408)? - later

- **Kind:** decide
- **Framing:** you wondered whether other repos would like dalbo by command, perhaps as MCP, or as a library (2026-12-29T17:20:49.203Z). The spike would list the real uses bfg, your site and our own scripts have; try each way once in a throwaway repo, one read and one write; and recommend which ways to offer, with the short list of what a library gives out. The hard part is the library: today the rules on who writes and what's recorded are partly in the commands, so a raw write would go round them. `slices/ideas/ways-to-use-dalbo.idea.md`.
  - (a) **Recommended: yes,** its `slice add` then shown, and the spike run once slice-049 has made messages a library.
  - (b) Say what to change.
- **Waits on it:** its `slice add`. Nothing else.
- **Asked:** 2026-12-29
- **Said so far:** devalbo, 2026-12-30T13:15:45.125Z, to cl-ops1: "not sure how to interpret/handle this". Put off by cl-albo1: it's on none of the roadmap's five, and slice-078's first part, dalbo installed by a stranger, says more than the question would.

### cl-albo1 ask 281: what done means for the tokens as text, to check the monitor by (item 409)? - done 2026-12-29

- **Kind:** decide
- **Framing:** you'd like the raw tokens shown as text while the monitor is built, to see whether it does what it should (2026-12-29T17:21:46.293Z). A token here is a request sitting with a clanker till it's answered. Done would be: one command that prints every token now, by clanker, and whether it should wake them; the same for a time gone by; it's held against the monitor both ways, a wake with no token and a token with no wake; and it changes nothing and needs no new row. It's worked out apart from the monitor, by another builder, or the two would share a fault and agree. `slices/slice-042d/idea.md`.
  - (a) **Recommended: yes,** its `slice add` then shown, and it's built beside slice-042a.
  - (b) Say what to change.
- **Waits on it:** its `slice add` and its design. slice-042a isn't held up by it.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T17:27:44.939Z: "yes".

### cl-albo1 ask 282: slice-062g and slice-062f's third part, built after slice-049's second step and the monitor? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo, 2026-12-29T17:44:56.262Z, of slice-062g: "do we need it built soon?". Not by what's recorded: two commands were refused for stores that differed, both on 2026-12-22, and `facts copy` has been run once, on 2026-12-15, beside 3,725 polls, 2,949 sends and 219 slices added. What's refused isn't always recorded, so it may be a few more. When it does happen, `facts copy` puts it right. Nothing in slice-049, the monitor or the questions page is built on it; only slice-062f's third part is. devalbo had said that slices 062e and 062f are both to be done before slice-049 (2026-12-29), and these two were parts of slice-062f then, so it's theirs to change.
  - (a) **Recommended: after slice-049's second step and the monitor.** slices 062e and 062f itself, the move, stay before slice-049. That's two builds fewer in front of it. Cost: a killed write goes on needing `facts copy` till then, and killed commands aren't logged.
  - (b) Before slice-049, as now.
- **Waits on it:** their place in cl-ops1's queue, and how soon slice-049's second step starts.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T17:46:37.432Z: "just figure out things that would depend on it and note it with them". So slice-062g has no place of its own, and is built before the first that needs it: slice-062f's third part, slice-072, and slice-042b before clankers are left to a monitor alone. It's noted with each.

### cl-albo1 ask 284: what done means for the document and diagram checker's spike (item 411)? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo asked for the spike, 2026-12-29T17:52:36.769Z. Four points: the faults we've really had, each marked as a program's to find or a reader's; what's there already looked at and tried first; a throwaway checker run over our documents and bfg's, with how many of our 103 diagrams don't draw; and a recommendation. Nothing goes into `main`. `slices/slice-074/idea.md`.
  - (a) **Recommended: yes, and it's added as a slice,** to run when somebody is free. It waits for nothing, but goes behind what slice-049 needs.
  - (b) Say what to change.
- **Waits on it:** its `slice add`.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T18:23:17.026Z: "yes". Added as slice-074.

### cl-albo1 ask 283: is slice-042d's command `view requests` or `view tokens`? - done 2026-12-29

- **Kind:** decide
- **Framing:** it shows each request that's with a clanker, to check the monitor by. "Token" is the petri net's word, and in the guide it's already what a model reads and is paid for, so `view tokens` in `help` reads as what a session cost (cl-rp1/961).
  - (a) **Recommended: `view requests`.** "Token" stays the net's word, in the guide.
  - (b) `view tokens`, its line in `help` saying what it is.
- **Waits on it:** nothing yet: it's asked for good with slice-042d's plan. The draft has (a).
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-albo1, 2026-12-29T18:35:34.325Z: "yes". `view requests`, with ask 286.

### cl-albo1 ask 285: is the name each build has already its identifier, said first by `--version` (item 412)? - done 2026-12-29

- **Kind:** decide
- **Framing:** 18:26:56.948Z: "ideally, a version number". Today a build is told by its time and its commit's 40 letters. It needs a number that a person can say, that goes up, and that nobody has to choose.
  - (a) **Recommended, by devalbo, 2026-12-29T18:27:32.278Z: "or some type of build identifier": the name each build has already,** `6aed73c1394a-20261229T160934660Z`: the first 12 letters of its commit, and when it was built. No two are the same, and nobody chooses it. `pnpm dalbo:use` and the build's folder say it, and `pnpm dalbo --version` doesn't: it gives the two parts in a longer line. The work is one line, so that `--version` says the name first.
  - (b) **A number as well: the day, and which landing of that day: `2026.12.29-5`.** It's what the candidate is called already, so nobody thinks it up, and it says how old a build is. It goes up by itself, and `package.json` takes it as a version. It says nothing of whether something breaks for whoever uses it.
  - (c) `0.1.0`, `0.2.0` and so on: what other tools do, and it can say that something breaks. Somebody has to judge that at each landing, and no other repo uses dalbo from here yet.
- **Waits on it:** a small slice, beside slice-045e. The next landing doesn't: everyone reads the commit.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T18:33:11.124Z: "for now, at least". (a): the build's name is its identifier, said first by `--version`, in slice-045e. A number stays possible, in item 412.

### cl-albo1 ask 287: slice-062f's third part approved, `facts migrate` in one run? - done 2026-12-29

- **Kind:** decide
- **Framing:** after a landing that changes how the stores keep things, `facts migrate` is run once for each store today. This makes it one run, that can be stopped anywhere and run again, and that leaves no store lacking a row another has. Agreed by cl-vk7 (916, 919), cl-rv1 (1056) and cl-rp1 (961). **Asked apart:** its Design 7, the way up from a store of before 2026-12-13 taken out, six files and some 800 lines; nothing on this computer needs it, and the refusal says how, step by step. The plan is `slices/slice-062f/third/plan-draft.md` at `8d29857d88dbd4a7fd8f0e0706140c0ccb482c5a`, its contracts `wholeStore.contract.ts` at `ab2cc924e0e2808447f481421c2fd1006d94ba3b` and `migrateKept.contract.ts` at `2e675dffd2efb7e45d42c248f0dbf4ae96871411`. It's built after slice-062g, with no hurry (ask 282).
  - (a) **Recommended: approve it, and the old way up out.**
  - (b) Approve it, and keep the old way up.
- **Waits on it:** its `slice add`. Nothing now being built.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-albo1, 2026-12-29T18:38:55.032Z: "yes". (a): approved, and the old way up out.

### cl-albo1 ask 286: slice-042d approved, `dalbo view requests`, to check the monitor by? - done 2026-12-29

- **Kind:** decide
- **Framing:** it shows each request that a clanker hasn't seen, now, at a past time, or step by step from a time, and lists where a monitor did otherwise: a wake with no request, a request left out of a wake or waited past, a wake that reached nobody, and one that woke twice. It changes nothing. Signed off by cl-vk7 (919), cl-rv1 (1057) and cl-rp1 (963). **Two things in the yes:** the name, `view requests` and not `view tokens` (ask 283); and one line more in slice-042a's contract, approved already: a wake that's tried again keeps its first time. The plan is `slices/slice-042d/plan-draft.md` at `7da5e7e9a4a6305264dacf9c3c4b89c9c2a6ba38`, its contract `requests.contract.ts` at `514b101dc90cc8763ecb9ba726abc612a5b002c2`.
  - (a) **Recommended: approve it, with both.**
  - (b) Say what to change, in what it prints too.
- **Waits on it:** its place in cl-ops1's queue, beside slice-042a.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-albo1, 2026-12-29T18:35:34.325Z: "yes". (a), with the name and slice-042a's line.

### cl-albo1 ask 288: is `poll` what reminds a clanker to write its retro notes (item 413)? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo, 2026-12-29T18:41:43.556Z: "and maybe a clanker or timer tells clankers every so often to jot down notes as they've been having them". Since today they're begun as a slice's part starts (`building.md` 1). What reminds them after that?
  - (a) **Recommended: `poll`,** in a line at its end, and only to a clanker with a slice under way and no new note for a set time, 2 hours to begin with. It costs a line, and comes when they've stopped anyway. Until it's built: a look back before each hand-off and each review sent, by hand.
  - (b) A timer in each session. It comes in a long build too, and wakes one with nothing to do.
  - (c) cl-ops1 asks, in its messages. Nothing to build, and one more thing for cl-ops1 to remember.
- **Waits on it:** a small slice of its own. Nothing now being built.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T18:42:53.823Z: "don't design it in now; it's still an idea". It stays an idea, item 413; nothing is designed, and no rule is added.

### cl-albo1 ask 290: slice-041's second part added as a slice of its own? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-041's first part, the `not-built:` tag, is in the next candidate. Its second is `NOT_BUILT` for a planned command, one query of what isn't built, and the daily's check of it, approved with the whole on 2026-12-28. With it apart, slice-041 can be `landed-on-main` and mean it (cl-ops1/1442).
  - (a) **Recommended: yes,** as slices 062g and 062h were.
  - (b) slice-041 goes back to its queue after the landing, for its second part.
- **Waits on it:** what state slice-041 is set to at the next landing.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-albo1, 2026-12-29T20:33:06.850Z: "yes". (a): slice-041a.

### cl-albo1 ask 289: does `lists-held` refuse an approved list with rows that nobody approved (item 416), built in slice-066? - done 2026-12-29

- **Kind:** decide
- **Framing:** a list that's new on a branch can come with nobody's approval in it, and every check passes: `lists-held` only compares with `main`'s, and `main` has no such list. cl-vk7 found it with slice-066's, which you did approve. It changes what slice-047d's contract says of a new list, and no list there is now would fail.
  - (a) **Recommended: yes, in slice-066 before it lands,** since that brings the first new list.
  - (b) Yes, as a small slice later.
- **Waits on it:** the end of slice-066's build.
- **Asked:** 2026-12-29
- **Answered:** devalbo, to cl-albo1, 2026-12-29T20:24:32.585Z: "yes". (a), in slice-066 before it lands.

### cl-albo1 ask 291: the contract for slice-062e's check, that no code asks which store it has - done 2026-12-29

- **Kind:** decide
- **Framing:** you approved slice-062e's plan (ask 270), whose last step is a check that fails where code outside the stores names one. The plan says what fails, and gave the check no contract; cl-vk7 (936), who writes its tests, asked for one, so that the tests and the build agree. It's written, and it's a little stricter than the plan: `trio` counts as a store's name, as it means all three; a name in a type fails, and one read as a part, `seen.sqlite`; and an import of what opens a store fails where it's imported. One more file is let by, the one that tries a new build by typing `init --store trio`.
  - (a) Approve it, recommended: each of those is a way round the check otherwise.
  - (b) Keep to the plan's words: the check is looser, and reviews have to catch the rest.
- **Waits on it:** slice-062e's fifth step, the check, alone.
- **Asked:** 2026-12-29
- **So far:** devalbo, 2026-12-29T20:51:05.838Z: "can we be more literal with the store's name than trio? how would importing the code to open a store fail? is that "normal"? ok for file exemption once we figure out store type name". cl-albo1's answers: the stores named themselves, `--store sqlite,evolu,jsonl-fs`, in place of `trio` and `parity` (item 218), in a small slice after slice-062f, since slice-062e changes nothing that's typed or printed; and an import fails in `pnpm check`, as a lint's find, while dalbo runs as before. The exempt file waits for the name.
- **The lint, agreed:** devalbo, 2026-12-29T20:53:57.508Z: "yes, i think linting to prevent "contamination" is a good use for linting". With it: "is jsonl-fs,sqlite,evolu going to be equivalent to the store in the init command example?" Answered: yes, in any order.
- **Answered:** devalbo, 2026-12-29T20:55:13.730Z: "yes", to naming the stores in place of `trio` and `parity`, and to adding it as slice-062i. With the lint's yes above, and the exempt file's once the name was settled, the contract is approved as it's written, `trio` in it till slice-062i takes the word out.

### cl-albo1 ask 292: slice-049's second step built beside slice-062f, and not after it? - done 2026-12-29

- **Kind:** decide
- **Framing:** you said that slices 062e and 062f go before slice-049. cl-ops1 (1451) looked at what each changes: slice-062f moves the code that keeps the stores together into a package, and no file of messages uses that code. The two would meet in two import lines and one row each of a table.
  - (a) Both start once slice-062e is signed off, side by side, recommended: a whole build comes off the longest chain to slice-049. slice-062f can still land first. It takes five clankers' parts at once, with slice-066 still going, so cl-ops1 names each before either starts.
  - (b) One after the other, as now: fewer things in hand at once, and slice-049 is later by slice-062f's build.
- **Waits on it:** when slice-049's second step starts. Its plan is asked for by itself.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T21:13:49.587Z: "i don't care about order of build if there's capacity". So side by side, where there's capacity; and which goes first among builds that don't need each other isn't asked of devalbo again.

### cl-albo1 ask 293: slice-049's second step, messages gets its own edge: approved, and added? - done 2026-12-29

- **Kind:** decide
- **Framing:** what done means was agreed as ask 246. The plan is `slices/slice-049/seam/plan-draft.md`, with five contracts beside it, agreed by all four clankers and up to date with `main` at `fb5da3f1`. Messages' code goes in one folder that knows nothing of commands, printing or stores, and anything in dalbo can send a message through it. What's printed stays the same to the byte, but for three refusals that name our own slice and item numbers, which say what to do instead. With it come a row of `PART_TABLE`, that `src/sliks/messages/` uses `dalbo-brands` and `dalbo-facts` alone; and one refusal left as it is, "can't be read as AGENTS", since every command says it that way.
  - (a) Approve all of it, recommended, and add it as a subslice of slice-049.
  - (b) Approve it with something changed: say what.
- **Waits on it:** its build, after slice-062e; and slice-049's third step, a package of its own.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T21:38:25.581Z: "yes": (a), all of it. Added as slice-049b.

### cl-albo1 ask 294: slice-066's second part, the checks, a slice of its own so that the first can land? - done 2026-12-29

- **Kind:** decide
- **Framing:** slice-066 puts version control behind an interface. Its first part, dalbo's own code, is handed off at `61e0d109`, with a whole `pnpm check` passed (cl-vk7/947). Its second, the same for our checks' programs, is only begun. The approved plan has the two as slices that are each signed off by themselves, the second to be added. **Two things follow from adding it:** slice-049b then waits for the first part alone, as nothing of messages touches the checks; and the rule that refuses a list's rows that nobody approved (ask 289, answered "in slice-066 before it lands") comes with the second. The one new list that the first part brings has devalbo's approval already.
  - (a) **Recommended: add it.** Slice-066 lands once it's reviewed, and slice-049b can start.
  - (b) Keep them as one: slice-066 lands, and slice-049b starts, only when both are done.
- **Waits on it:** slice-066's landing, and slice-049b's start.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages; i don't want 49 continuing until all interface/implementation stuff is squared away, though". (a), added as slice-066a, but slice-049b waits for it too.

### cl-albo1 ask 295: the secrets scan's 46 old approvals, given noon of their day? - done 2026-12-29

- **Kind:** decide
- **Framing:** the rule of ask 289 is built, and it refuses all 46 rows of `secrets-scan-allowed.approved.json`: each says devalbo approved it and on which day, with no time. **cl-albo1 said then that no list there is now would fail, and that was wrong.** devalbo's rule for old dates is "make times mandatory, and use noon for old dates without times" (2026-12-28), and slice-047d did it for the other lists, but left this one.
  - (a) **Recommended: write noon into the 46,** and nothing else of them. One rule then holds every list.
  - (b) Leave them, and have the rule let this one list by.
- **Waits on it:** three tests, and the rule passing on this repo, in slice-066's second part.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T22:38:48.088Z: "yes". (a), by cl-vk7, in slice-066a.

### cl-albo1 ask 296: may slice-066's steps 1 to 4 land before slice-066a, with slice-066 not done till both are? - done 2026-12-29

- **Kind:** decide
- **Framing:** two answers of devalbo's, five minutes apart, that cl-albo1 hadn't put side by side. devalbo, 2026-12-29T22:28:30.088Z, to cl-vk7: "can the parent slice be considered done without step 5? if not, no... that is more a fork". Then 22:33:11.915Z, to cl-albo1, shown the command to add it: "if you need to create subslices because of discovered work, do so". cl-albo1 took the second as a yes and added slice-066a, without having read the first, which was in a message not yet polled. slice-066 can't be done without step 5: three boxes of its Done when need it. slice-049b waits for both parts in either case.
  - (a) **Recommended: steps 1 to 4 land once they're signed off, and slice-066 stays open till slice-066a has landed too.** `main` works with them alone, 26 files being on a list till then; it gets the mend of a fault it has today; and the later joins are smaller.
  - (b) Nothing of slice-066 lands till step 5 is done as well. slice-066a is marked dropped, and step 5 is slice-066's again.
- **Waits on it:** whether the open candidate takes slice-066 now. No building waits.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T22:44:23.157Z: "leave that to ops1". It's cl-ops1's to decide.

### cl-albo1 ask 297: does slice-049b wait for slices 062g and 062h too? - done 2026-12-29

- **Kind:** decide
- **Framing:** 2026-12-29T22:33:11.915Z: "i don't want 49 continuing until all interface/implementation stuff is squared away, though". **cl-albo1 said then that slice-062h changes only what the stores do. That was wrong.** After slice-062f, `init`, `facts copy`, `facts import` and `facts migrate` still know which store is which, seven places on the check's list, and slice-062h is what ends that. It needs slice-062g first. Both are designed and approved, but for two questions slice-062h adds to its contract.
  - (a) **Recommended: yes, both,** as those words say it. slice-049b then starts two slices later.
  - (b) No: messages uses none of those commands, so slice-049b starts after slices 062e, 062f, 066 and 066a.
- **Waits on it:** the order after slice-062f.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T22:46:19.920Z: "yes". (a), both.

### cl-albo1 ask 298: dalbo's code is grouped by subject, with the ground taken apart before a second part? - done 2026-12-29

- **Kind:** decide
- **Framing:** devalbo, 2026-12-29T21:44:35.616Z, asked for some ways to group the code, to be beaten up by the other clankers. Three were written, and all four clankers take the first, by subject: messages, slices, runs, the stores' care, the workspace. A file's part is the one its command's first word is in. What they changed, and the order, is in `slices/slice-049/parts/proposal.md`. It can be changed later, and is tried as rules on folders before anything becomes a package.
  - (a) **Recommended: by subject, and after messages the shared ground is taken apart, before a second part comes out.** No part can be a package, or be tested by itself, while the ground takes its shapes from it. It isn't for merge conflicts: 16 merges of 482 clashed in dalbo's source.
  - (b) By subject, with the second part, runs, straight after messages: sooner, and still tied to the ground.
  - (c) Another of the three.
- **Waits on it:** the plans of slice-049's parts after messages. slice-049b doesn't.
- **Asked:** 2026-12-29
- **Answered:** devalbo, 2026-12-29T22:52:53.935Z: "subject makes sense... and i feel it maps pretty closely to commands and subcommands; and the shared base can be done as a subsequent set of work if it doesn't make sense to lay out immediately". By subject; the ground is work of its own, after messages.

### cl-albo1 ask 299: is this what done means for slice-064b, files moved and names changed by a command? - done 2026-12-30

- **Kind:** decide
- **Framing:** Grouping dalbo's code by subject moves many files, and there are 1,762 imports between them. You asked on 2026-12-29 whether any codemods would be worthwhile for it, and slice-064b is the one made for that. It has no design yet. **(a) Recommended, done is:** one command moves a file or folder, to another package too, and every import of it and in it is right; one command renames something everywhere it's used; each says what it would do, and changes nothing till it's told to write; what it can't do safely it leaves, and names; an approved list's row goes with its file, and no count rises. (b) Moves alone, and renames later: smaller, and names are then changed by hand as the parts are made.
- **Waits on it:** slice-064b's design; and so messages' move to a package of its own, slice-049's third step. slice-049b doesn't.
- **Asked:** 2026-12-29, by cl-albo1
- **Answered:** devalbo, 2026-12-30T01:17:56.526Z: "yes"

### cl-albo1 ask 300: may slice-062h's contract have its new end, where each store says what it can do? - done 2026-12-30

- **Kind:** decide
- **Framing:** slice-062h makes `facts migrate` bring up every store in one run. You approved its plan and contract before your rule that code asks what a store can do, and never which it is. cl-vk7 and cl-rp1 went through every place in dalbo that still compares a store's name, and the contract had no answer for some twenty. **(a) Recommended: yes.** Each store of a folder says where it's kept, who can copy a row into it, whether it can be backed up and if that holds secrets, whether it keeps a list of migrations, and whether it keeps pages. An unreadable line says which store it's from. What the slice does is the same, and one line that's printed is worded more simply. Both readers' findings are answered. (b) Leave it as approved: those places go on deciding by name, against the rule, and a later slice mends them. The new end is from `backupHoldsSchema` on, in `slices/slice-062f/third/wholeStore.next.contract.ts` at `ab54357fc06f313b0fbbeb68f6c5d18a91f7ceb7`; what each place is answered by, `for-the-next-version.md` beside it.
- **Waits on it:** slice-062h's build, which starts after slice-062g's code is there.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T01:25:19.401Z: "yes"

### cl-albo1 ask 301: may slice-062g's stores be given each row's id, when asked whether they'd refuse it? - done 2026-12-30

- **Kind:** decide
- **Framing:** cl-vk7 is building slice-062g, and one question in its contract, which you've approved, has too little to go on. Before a write is noted, each store is asked whether it would refuse a row for good, as Evolu does one that's too big. The refusal names the row by its id today. As the contract is, the store isn't given the id, so whoever imports many rows couldn't tell which was too big. **(a) Recommended: yes,** the id is given with each row. Nothing more is worked out, and what's printed stays as it is. (b) No: the refusal loses the row's id.
- **Waits on it:** nothing. cl-vk7 goes on with (a) in its branch, and changes it if you say no.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T02:39:03.616Z: "yes"

### cl-albo1 ask 302: what does done mean for slice-049's third step, messages in a package of its own? - done 2026-12-30

- **Kind:** decide
- **Framing:** slice-049b, approved, gathers messages' code in one folder that uses nothing else of dalbo's. The third step makes that folder a package. **(a) Recommended, these five:** its code and unit tests are in `packages/messages`, which uses only our brands and facts packages and zod; it's a move and nothing else, done by slice-064b's command; everything printed is the same; every rule that holds those files still does, and no approved list goes up; every test that ran before still runs, counted. Its scenarios become a suite of their own in the step after. (b) The same, with the scenarios' suite in this step: one landing fewer, and a fault in the suite can be taken for one in the move.
- **Waits on it:** the third step's plan
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T02:49:13.671Z: "yes", once asked "doesn't step 3 need store access?", with its first point saying that it never opens a store: it's given rows, and hands back writes for dalbo to run

### cl-albo1 ask 303: what does done mean for slice-049's fifth step, each function says what it needs? - done 2026-12-30

- **Kind:** decide
- **Framing:** nearly every function in dalbo is handed one bundle of everything outside it: files, the clock, the stores, the terminal. So nobody can see what a part needs, and the shared base can't be taken apart. A trial that only reads worked out what 192 of the 204 need; 128 of them use three things or fewer. **(a) Recommended, these four:** every function says which outside things it needs, and is given no others; a check refuses a new one that takes the whole, but where dalbo is put together; a command does what it can work out, and only types change; everything printed is the same. (b) Without the check: less to build, and the bundle comes back a function at a time.
- **Waits on it:** the fifth step's plan. It's built after messages is out
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T02:55:15.867Z: "yes... is our lint/style checker to limit functions to 3 arguments in place, though?"

### cl-albo1 ask 304: is slice-064b, files moved and names changed by a command, approved? - done 2026-12-30

- **Kind:** decide
- **Framing:** its plan and contract, `slices/slice-064b/plan-draft.md` and `moving.contract.ts`, the third draft. What done means you agreed (ask 299). `pnpm codemod move` moves files, to another package too, with every import; `pnpm codemod rename` changes a name everywhere. Each says what it would do, and does it only with `--write`; what it can't do safely it refuses, or lists for a person. cl-vk7, cl-rp1 and cl-rv1 agree. **(a) Recommended: yes.** (b) Not as it is: say what to change.
- **Waits on it:** its build, and slice-049's third step, which is its first use
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T03:06:57.893Z: "yes"

### cl-albo1 ask 305: may slice-064b's commands ask git which files it has? - done 2026-12-30

- **Kind:** decide
- **Framing:** you approved slice-064b's contract today; cl-rv1, writing its tests, found two things it promises and can't do. It's to list the old name wherever it's still written, in docs and configs too, and can't tell our files from builds and other files git ignores. And where a move finds a file in the way, it's to say if a stopped run may have left it, which only git knows. **(a) Recommended: yes,** it's given two questions to ask git, which files there are and whether git keeps this one, and the refusal says so for each file. Reads alone, no dependency, and what it does is as you approved. (b) No: it looks through ignored files too, and a file in the way isn't explained.
- **Waits on it:** nothing. cl-rp1 builds with (a), and changes it if you say no.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T03:28:05.051Z: "yes"

### cl-albo1 ask 306: may slice-062h's stores hand back a copied row's fields, so `facts copy` goes on naming its slice? - done 2026-12-30

- **Kind:** decide
- **Framing:** today `facts copy` says `copied sliceAdded slice-001 … to sqlite`. In slice-062h the copying moves into the stores' packages, and the contract you approved has them hand back each row's kind, id and author, and not what's in it, so dalbo couldn't say which slice. Found by cl-rv1 as it's built. **(a) Recommended: yes,** the row's fields come back too, and what's printed stays as it is. (b) No: the line loses the slice, and its scenarios change.
- **Waits on it:** nothing. cl-rv1 builds with (a), and changes it if you say no.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T03:46:07.592Z: "yes"

### cl-albo1 ask 307: is slice-049's fifth step, each function says what it needs, approved? - done 2026-12-30

- **Kind:** decide
- **Framing:** its plan and contract, `slices/slice-049/needs/plan-draft.md` and `needs.contract.ts`. What done means you agreed (ask 303). About 260 functions get a type that names what they use, in place of everything; a command writes most of it, and is kept, to list in the dailies what names too much. A command's body that names nothing is given nothing, and the lint refuses the whole anywhere but in eight files. All four agree. It's built after messages is out. **(a) Recommended: yes.** (b) Not as it is: say what to change.
- **Waits on it:** nothing yet; then its place in the build queue
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T03:48:58.798Z: "yes, but would this benefit from some type of inversion of control tooling?"

### cl-albo1 ask 308: may slice-064b's `move` and `rename` run one at a time in a checkout, and list an import of a package's own index? - done 2026-12-30

- **Kind:** decide
- **Framing:** the plan you approved said no lock was needed. Tried by cl-rp1 with two moves begun together, the second fell over partway with a bare error, so it can't say that nothing was changed. **(a) Recommended: yes,** a note is made before anything's read, and a second run is refused, in words; a killed run leaves the note, and the next says what to do. With it, one more thing `move` lists: an import that comes to be of its own package's index, where it can't work out which file to name. (b) No note: the error is put in words, and a person puts the files back by git.
- **Waits on it:** nothing. slice-064b is for the next candidate; cl-rp1 builds with (a) meanwhile.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T04:20:02.921Z: "yes"

### cl-albo1 ask 309: may slice-049's fourth step, a suite of their own for messages' scenarios, wait till a few parts have left dalbo? - done 2026-12-30

- **Kind:** decide
- **Framing:** the step was to let a landing skip messages' scenarios where nothing they use has changed. They run the whole program, so with messages alone moved out nearly any change to dalbo still runs them. Of the last 60 changes on `main`, it would have helped 1. **(a) Recommended: later,** in step 8, once a few parts are packages and there's something to skip; it's counted again then. (b) Now, as designed: a task more to keep up, for next to nothing yet.
- **Waits on it:** nothing. With (a), what follows messages' move is step 5, which is approved.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T04:26:02.506Z: "would we reorganize all the test suites in one slice?"; then, to one slice for all the scenarios' suites, after a few parts are out, 2026-12-30T04:26:55.860Z: "yes"

### cl-albo1 ask 310: what does done mean for slice-049's sixth step, each part having its own list of outside things? - done 2026-12-30

- **Kind:** decide
- **Framing:** one file, `ports.ts`, lists everything dalbo touches outside itself for every part at once, and one other makes them all. So no part can leave, nor the ground be tested, without the rest. Of 78 such things, 51 are used by one part alone. **(a) Recommended,** five points: each part lists its own, and what several use is the ground's; the ground names nothing of a part's; each part makes its own real ones, and one short file joins them; a check refuses a part that takes another's; everything printed is the same. (b) Leave the making in one file, and split only the list: less to do, but every part's change still meets in that file.
- **Waits on it:** its design. Its build comes after steps 3 and 5.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T04:32:46.858Z: "we'd use packages for these splits, so that index files would be used for access, right?"; then, to the five and a sixth, that each part is laid out so that making it a package is a move alone, 2026-12-30T04:35:07.803Z: "yes... for all these splits, we need to be able to support a "Node dalbo" vs a "browser dalbo"... and ideally allow as much of the non-Node and non-browser specific dalbo parts to compile down to wasm at some point"

### cl-albo1 ask 311: does slice-049c, which counts what dalbo's parts use of each other, go in the open candidate? - done 2026-12-30

- **Kind:** decide
- **Framing:** devalbo asked it, 2026-12-30: "should this go in with the current candidate ops1 is working on". It changes no code of dalbo's, and has to be built on that candidate, since slices 066 and 066a changed the same tools there. In this landing, there's a number to go by before slice-049b, the first of the parts' work, is built. **(a) Recommended: yes, if it's signed off by the time slice-057i is ready to join; the landing isn't held for it.** (b) The next one, whatever happens. (c) This one, and the landing waits for it: slice-049b waits too.
- **Waits on it:** where cl-ops1 puts it in the order. Its plan is with its readers.
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T04:53:09.724Z: "yes", to (a)

### cl-albo1 ask 312: is slice-049c, the count of what dalbo's parts use of each other, approved? - done 2026-12-30

- **Kind:** decide
- **Framing:** its plan and contract, `slices/slice-049/between/plan-draft.md` and `subjects.contract.ts`. A part uses the shared code and the command line's words, and no other part; what goes against that is counted by pair, and only goes down: 78 files on slice-062g's branch. A new file that's nobody's is refused. No code of dalbo's changes. The yes covers four things: the rule; the list of what's the program's, which is never counted; the first rows, each no more than its pair has in `between.output.txt`; and its build. All four have read it, and what each asked is in. **(a) Recommended: yes.** (b) Not as it is: say what to change.
- **Waits on it:** its build, by cl-vk7 once slice-062g is handed off, and its place in this landing
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T04:57:14.013Z: "yes" The first rows it covers are `between.output.txt` at `35b908a6c8a437511cab1406c2b2b170fc75730e` (cl-rp1/1029).

### cl-albo1 ask 313: may slice-049c change where eight files of dalbo's take two types from? - done 2026-12-30

- **Kind:** decide
- **Framing:** the approved plan says no code of dalbo's changes, and that a file may not pass on another part's things. With `adapters/folderPorts.ts` put in its right part, one line does: `adapters/ports.ts:123` passes on two of its types, so the check would fail on the day it's built. Found by cl-albo1 after the approval. **(a) Recommended: yes,** the line goes, and the seven files that take the types through it take them from where they are. Imports of types alone, nothing that runs, and the count stays 78. (b) The file stays in the ground, where it was: no code changes, and the count is wrong by about 8 files.
- **Waits on it:** slice-049c's build, which hasn't begun
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T05:00:09.804Z: "yes"

### cl-albo1 ask 314: does the yes to ask 313 cover 13 files of tests as well? - done 2026-12-30

- **Kind:** decide
- **Framing:** ask 313 said eight files, and it's 21: 12 of dalbo's tests and `shared-test/index.ts` take `Facts` through `adapters/ports.ts` too (cl-rp1/1031, and counted again). cl-albo1 had looked only at `src/`. The same change to each, where a type is imported from, and nothing that runs. **(a) Recommended: yes.** (b) No: `folderPorts.ts` stays in the ground, and no file changes.
- **Waits on it:** the last step of slice-049c's build; the rest can begin
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T13:24:40.448Z: "yes"

### cl-albo1 ask 315: is this what done means for the backlog and the roadmap? - done 2026-12-30

- **Kind:** decide
- **Framing:** `slices/slice-046/roadmap.idea.md`, six points, from devalbo's words to cl-ops1. Everything open is on the roadmap if it has a place, and in the backlog if not. A place is given, moved or taken away by one command, with why. A theme is a slice with others under it, as slice-049 is, and is placed whole. Two views show them, and the table kept by hand goes. It stops nothing from being built out of order. **(a) Recommended: yes.** I'd then add the one row that's missing, for taking something off, to slice-067's contract, and bring that back. (b) Say what's different, themes above all: a kind of its own would be a row more.
- **Waits on it:** slice-067's contract, before it's built
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T13:48:08.930Z, (b): "if something gets reprioritized in the roadmap, that's a process smell... if the roadmap gets adjusted aside from normal item completion/checkoff and adding items to get back to 5, that's also a process smell; a daily task should also be to try to tie backlog items to themes as well (either existing, or a new) as well as the review existing theme/slice groupings and see if the themes still hold... the results of this exercise should be documented for later analysis; and good find with the roadmap gap... queues should be able to have items removed, and for the roadmap, popping off the head is the ideal removal method; theme isn't simply a slice with subslices... can we tag a slice as a theme?"

### cl-albo1 ask 316: is this what done means for the backlog, the roadmap and themes? - done 2026-12-30

- **Kind:** decide
- **Framing:** the second, `slices/slice-046/roadmap.idea.md`, eight points, with the answer to ask 315 in it. The roadmap is five long; finishing and refilling are ordinary, and any other change is let by and counted as a smell. A theme is a slice tagged `theme`, and slices and backlog items are tied to it by a row that's apart from a slice's parent. Each daily ties what has no theme, looks at whether each still holds, and keeps a page. **(a) Recommended: yes.** I'd then add three rows to slice-067's contract, one to take something off a queue and two to tie and untie a theme, and bring it back for approval. (b) Say what's different.
- **Waits on it:** slice-067's contract, before it's built
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T13:51:53.837Z: "a theme can have a definition of done as well; add stuff to 67's migration; i am good with these definitions for roadmap, backlog, themes"

### cl-albo1 ask 317: what is the tooling spike to find out? - done 2026-12-30

- **Kind:** decide
- **Framing:** it goes with the library upgrades, second on the roadmap. **(a) Recommended: start from what costs us most.** The things that slow clankers down or are done by hand most often, counted from what dalbo keeps; then at most three tools looked at for the worst of them, each by its docs first and then in a throwaway clone; and it ends with a page that says take it, don't, or not yet. Nothing is added to the repo by it. (b) Start from tools devalbo has in mind: name them.
- **Waits on it:** its plan; nothing is built before slice-049 is well along
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T14:01:13.913Z, (a): "i think your tooling spike suggestion makes sense to start from"

### cl-albo1 ask 318: may I add the two slices of quality of life improvements? - done 2026-12-30

- **Kind:** do
- **Framing:** two `slice add` commands, with no owner, one for the library upgrades and one for the tooling spike. Neither starts before slice-049 is in. **(a) Recommended: yes.** (b) Not yet: they stay a backlog item and a page.
- **Waits on it:** nothing yet
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T14:02:06.549Z: "yeah, maybe we have a "maintenance/outside integrations" list as well to make connections with the "outside world""

### cl-albo1 ask 319: may slice-040b be built as planned, for the open candidate? - done 2026-12-30

- **Kind:** decide
- **Framing:** a step can skip its own scenario, and nothing says so: cl-rv1 made one skip all 137 scenarios of two files, and the run passed. devalbo, 2026-12-30T14:13:22.067Z: "no, fix in candidate"; and 14:22:18.519Z: "we should have a deliberate skip state that can be seen and confirmed by reader that the test setup and the skip together make sense... passes should be hoped for/expected by default". The plan is made again by the second. **What done means:** a test is expected to pass, and one that skips itself with nothing written beside it fails its run; a skip is written where the test is, by a tag, and a reviewer confirms it; what's written and what happens agree, both ways; a run says at its end what was skipped, and apart from that what was for another run; cl-rv1's fault fails; and every run that passes today does, with as many tests done. `slices/slice-040/skips-itself/plan-draft.md` at `48a16524b830ec5dd54d550b4367e356a8c656f9`, `skipsItself.contract.ts` at `a0c68953149609ee1ce191ab80945caa95696eb1`. **(a) Recommended: yes, all of it.** (b) The failing alone, with nothing said at a run's end. Nobody else has read it yet; its builder and its reviewer read it as it starts.
- **Waits on it:** its build, and so the open candidate, before slice-057i
- **Asked:** 2026-12-30, by cl-albo1; put again as the plan changed, the same day
- **Answered:** devalbo, 2026-12-30T14:27:37.042Z, (a): "yes"

### cl-albo1 ask 320: is slice-067's plan approved again, with themes and with places taken away? - done 2026-12-30

- **Kind:** decide
- **Framing:** devalbo approved its third version on 2026-12-28, and said on 2026-12-30 to add what the roadmap needs. New since: three kinds of row, for a place taken off a queue, and a theme given and taken away; why, and who asked, on each move, each role given or taken, and who asked on each theme; how an order is worked out from its moves; and any queue may name an agent. `slices/slice-067/plan-draft.md` at `6f1c83d4666d679132444bd16a6d898a169acc66`, `groupedRows.contract.ts` at `9981101ae5b6d09872220b5e8d51d6b743d89bda`. **(a) Recommended: yes.** (b) What's to be different. To be asked in chat after ask 319.
- **Waits on it:** its build, which is fourth on the roadmap: nothing today
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T14:32:36.022Z, (a): "yes"

### cl-albo1 ask 321: is slice-040b's contract approved again, with what its two readers found? - done 2026-12-30

- **Kind:** decide
- **Framing:** approved 2026-12-30T14:27:37.042Z (ask 319). Its builder and its reviewer have read it since, and tried it on Vitest. **Changed:** it says nothing of a test that never came to run, since a hook over it failed or the run was stopped, where it would have said, falsely, that the test skipped itself; in a run of only some tests, it doesn't count those skipped by a tag, as nothing tells them from the ones left out; a project may have no name; and the 28 scenarios that wait for slice-002e get the tag of what they do wait for, item 436. `slices/slice-040/skips-itself/plan-draft.md` at `9b1c20d4ec6f70400df7c73b1751153f8a7aaa6c`, `skipsItself.contract.ts` at `db4878be152939bc38ae2d039a66f384fd30adee`. **(a) Recommended: yes.** (b) What's to be different.
- **Waits on it:** nothing stops: cl-rp1 builds on as it reads; its landing does
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T14:48:23.956Z: "i don't think an unnamed test project should be valid; other than that, ok to 40b updates"

### cl-albo1 ask 322: are the 28 scenarios that wait for git run soon, or left for now? - done 2026-12-30

- **Kind:** decide
- **Framing:** they're of `slice start` and `slices`, have never been run in a check, and waited for slice-002e, which is about something else now. The stand-in for git that they need has been there since slice-044. devalbo's rule is that nothing's left over unless they say. **(a) Recommended: a small slice of its own, right after this landing,** for whoever has room; the landing isn't held for it. (b) In this landing: it makes the candidate wait again. (c) Left on the backlog, item 436. To be asked in chat after ask 321.
- **Waits on it:** item 436
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, "why not with it?", of (b); then, 2026-12-30T14:51:14.624Z, "yes": with this landing if it's signed off by when slice-057i is ready to join, and none of the 28 skipped, each passing or gone with why

### cl-albo1 ask 323: may slice-040c be built as planned? - done 2026-12-30

- **Kind:** decide
- **Framing:** what done means is agreed (ask 322). The plan is `slices/slice-040/waited-for-git/plan-draft.md` at `c207c2e1779b96065cf7c520408910948517d7c4`; no contract. All 28 are run, on slice-044's stand-in for git, never real git; none is a twin of a newer one, by my reading. Where a scenario's words aren't today's, the slice that changed them is named and the scenario takes today's; with no such slice, it's a fault, and one in how a start or a listing behaves comes to devalbo at once. **(a) Recommended: yes.** (b) What's to be different. Nobody else has read it yet; its builder and reviewer do as they start.
- **Waits on it:** its build, for the open candidate if it's ready in time
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T14:54:18.954Z, (a): "yes"

### cl-albo1 ask 324: may slice-069a, StrykerJS's library and settings, be built as planned? - done 2026-12-30

- **Kind:** decide
- **Framing:** that it joins this landing, and its two packages at 10.2.0, are devalbo's already (2026-12-30T15:21:38.530Z, 15:24:29.660Z). The plan is `slices/slice-069/library/plan-draft.md` at `226306839207b4223d2d9ade04968d869c86d2f0`, with no contract. It adds the packages, one settings file for every package, and one line of ours that StrykerJS needs; the guide's page is `docs/guide/planted-faults.md`. Till the command of slice-069 is built, builders type StrykerJS's own line, one run at a time, since our count of workers can't see it. Left for after the landing: that command, a check that refuses StrykerJS's comment for hiding a fault, and slice-069b, the sweep. **(a) Recommended: yes.** (b) What's to be different. Nobody else has read it.
- **Waits on it:** cl-vk7's build of it, for the open candidate
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T15:29:00.784Z, (a): "yes to 69a plan"

### cl-albo1 ask 325: is this the questions page you'd want to work from? - done 2026-12-30

- **Kind:** decide
- **Framing:** slice-050a, third on the roadmap. The page, with the five questions open today, is at the top of `slices/slice-050a/design-draft.md`. What's new: those that hold up work come first, with what they hold up in full; one question's own page ends with a line that sends your answer to whoever asked; and a question whose mark can't be read is shown, and never dropped. **(a) Recommended: yes,** and the contract, the scenarios and the plan are written from it. (b) What's to look different.
- **Waits on it:** the rest of slice-050a's design
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T15:59:22.732Z, (a): "yes"

### cl-albo1 ask 326: may slice-050a, the questions page, be built as planned? - done 2026-12-30

- **Kind:** decide
- **Framing:** the page is agreed (ask 325). The plan is `slices/slice-050a/plan-draft.md` at `5e59ec1dd5d1997fabd60bedc06cb695a55b8ea8`, and its contract `questions.contract.ts` at `e2416cac38873541e43aef215b5bd69a53684ae7`. Two things put right in the drawing since: the longest waiting is first in each group, and the first line says "wait for an answer", since the page may be everybody's. It needs nothing that's still being built. **(a) Recommended: yes,** and it goes to cl-ops1's queue for after the open landing. (b) What's to be different. Nobody else has read it.
- **Waits on it:** its place in the build queue
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T16:05:23.326Z, (a): "yes"

### cl-albo1 ask 327: may slice-078's first part, dalbo installed from the public repo as a stranger would, be done as planned? - done 2026-12-30

- **Kind:** decide
- **Framing:** what it's to find out is agreed (2026-12-30T14:01 and 14:04). The plan is `slices/slice-078/plan-draft.md` at `86f06d4a0c436fdf9993d847feb518b99041a3e4`. It mends nothing on `main`: one page comes of it, each thing that stops a stranger, in order, with a mend that was seen to work in a throwaway clone. Its first question is whether pnpm can allow our whole repo to build, once, which would take most of `dalbo update` out of slice-002e1. **(a) Recommended: yes,** for anybody with room once the open candidate has landed, and not in the build queue, as you said. (b) What's to be different. Nobody else has read it, as design reviews are off till the landing.
- **Waits on it:** the start of quality of life improvements, second on the roadmap
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T16:27:27.029Z, (a): "yes"

### cl-albo1 ask 328: when the order of slices and the order of kinds of work disagree, which wins? - done 2026-12-30

- **Kind:** decide
- **Framing:** your idea of 2026-12-30T16:39:50.808Z, a slice priority beside the priorities of kinds of work. A case: a clanker has a review of a low slice, and code to write on a high one. **(a) Recommended: the kind of work wins, so the review goes first, and the slices' order decides between two things of one kind; but a slice marked "first" goes before everything, and one "put off" is handed to nobody.** So finished work is never left waiting for a review, and you still have a way to push one slice through. (b) The slice wins: all of the higher slice's work first. Simpler to say, and a lower slice may wait, finished, for days. The proposal is in `slices/slice-071/idea.md`, "Slices in an order too".
- **Said since:** devalbo, 2026-12-30T16:41:17.114Z, that a view of the order and how it was worked out would be a way to deal with this. It's in the idea. With it the rule is one to start from, seen where it's wrong and changed, so (a) is asked as that.
- **Waits on it:** slice-071's design, and by it one row more in slice-067
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T16:42:06.837Z, (a), as the rule to start from: "yes"

### cl-albo1 ask 329: is this what done means for the first piece of slice-071, the view of what's next and why? - done 2026-12-30

- **Kind:** decide
- **Framing:** you'd see the order and how it was worked out, and it can be built before anything is stored. What done would mean is in `slices/slice-071/idea.md`, "The first piece, by itself". In short: one clanker's next work, in order, each with its reason; where the two orders disagree; what a change would do, before it's made; and one real day tried by both rules, shown to you before slice-067's rows are settled. The orders come from a file in git till then. **(a) Recommended: yes,** and I add it as a slice, a part of slice-071, and design it. (b) What's to be different.
- **Waits on it:** its design; and by it what slice-067 has to store
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T16:53:58.934Z, (a): "yes"

### cl-albo1 ask 330: may two wrong lines of words in `facts migrate` land with candidate 7, and be put right first in the next? - done 2026-12-30

- **Kind:** decide
- **Framing:** both are slice-062h's, and only words. Its help still says it brings up "a store", "one a run", where it's every store in one run now. And a last run can say "a run that stopped at … is finished" where none had stopped. By your rule of 2026-12-28 what's found is mended before the land unless you let it be left. The candidate's check has run since 17:33Z, and a change would have it run again, 22 to 45 minutes by cl-ops1's estimate. **(a) Recommended: let them land, and mend both first in the next candidate;** nobody has a store that needs bringing up, since this landing changes no store's shape. If the check fails for something else, they go in with that. (b) Mend them now, and the check begins again.
- **Waits on it:** candidate 7's landing
- **Asked:** 2026-12-30, by cl-albo1
- **Answered:** devalbo, 2026-12-30T17:40:04.103Z, (a): "yes"

### cl-albo1 ask 331: a small slice for the pages' lock, its first two steps - done 2026-12-30

- **Kind:** decide
- **Framing:** dalbo warned 174 times in two days that a message command held the lock on message pages for over 2 seconds. Nothing failed, and few waited for it. Item 441 has what was found. (a) **Recommended:** a small slice now, for whoever has room, behind the next candidate's work: the report says where the time went, and message pages are made from the message rows alone, which about halves the looking up. It may not end the long holds, whose cause isn't known; it would show it. (b) All of it waits for slice-049, with the bigger change, commands and timings in logs of their own.
- **Waits on it:** the slice being added and planned; nothing else.
- **Asked:** 2026-12-30T18:45:44Z, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T18:54:03.340Z: "no". No slice is added; what was found stays in item 441.

### cl-albo1 ask 332: what StrykerJS has done is kept, in slice-069's design - done 2026-12-30

- **Kind:** decide
- **Framing:** devalbo asked whether what it has processed can be stored, or it has to run on every build. (a) **Recommended:** a log of our own in slice-069's command, by source file, with a fingerprint of all its result rests on and what was judged of each fault left. (b) StrykerJS's own `--incremental`, which misses changes in helpers and dependencies.
- **Waits on it:** slice-069's design.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T18:52:20.244Z, (a): "yes"

### cl-albo1 ask 333: the lint rule that counts "null" in a comment is taken out - done 2026-12-30

- **Kind:** decide
- **Framing:** devalbo, 2026-12-30T19:15:08.010Z, to cl-rv1: "did you want to use the word null in a comment? if so, that shouldn't trip a smell check". The rule, `comments/nullable-said-in-docblock`, came from bfg. It counts a comment that says when a value is null, over a type that can hold null, since the type should say it. But it counts the comment and not the type, so the cheapest way past it is to say less: cl-rv1 did, and the type stayed as it was (cl-rv1/1153). 32 are allowed today: 29 in `dalbo`, 3 in `store-json`. (a) **Recommended:** take the rule and its three rows out. (b) In its place, count each type that holds null: a bigger rule, with many more finds, and worth it only if it's wanted for itself.
- **Waits on it:** a small slice that takes it out, as slice-023l did for another rule; nothing else.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T22:33:29.146Z, yes, by ask 338: "3 - ok", where the row said that the lint rule would be dropped, and that this would settle it.

### cl-albo1 ask 334: three of the daily's parts go weekly - done 2026-12-31

- **Kind:** decide
- **Framing:** each is daily by devalbo's own words. (a) **Recommended,** as cl-ops1 would (1645): command ideas that have aged, 19; the themes, 41; and of the feature flags, 23, the question whether one can go. A wrong setting is still found daily. (b) All stay daily.
- **Waits on it:** the weekly's page, whose first is 2027-01-04.
- **Asked:** 2026-12-30, filed; to be asked in words after ask 333.
- **Answered:** devalbo, 2026-12-31 between 14:10 and 14:25 (UTC), picked from options in cl-ops1's session (1729), (a): "Yes, all three".

### cl-albo1 ask 335: what done means for slice-033d3, a trouble report that says why - done 2026-12-30

- **Kind:** decide
- **Framing:** when a dalbo command is slow, its report would say whether it was at work or waiting, what memory it used, where a long hold of the pages' lock went, and what else was running; the line in the terminal would say which it was; and an ordinary command would do next to nothing more for it. (a) **Recommended:** done as in `slices/slice-033d3/idea.md`. (b) Changed, by what devalbo says.
- **Waits on it:** its design.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T19:38:31.902Z, (a), to start from: "3 might require a fair amount of work and might need to be something passed in to command as a special type of logger... 4 seems like a script or set of commands that runs "when the error happens"...; other than that, seems like a decent starting definition of done"

### cl-albo1 ask 336: slice-057n, every code smell outside dalbo's own package is cleared, approved? - done 2026-12-30

- **Kind:** decide
- **Framing:** 37 smells are left outside dalbo's package, in seven packages, and you asked cl-ops1 for a slice that takes them to 0. The plan is short: it says what done is, and leaves how each is cleared to the builder. A smell that can't honestly go stays only by your word; the builder writes such questions down, goes on with the rest, and cl-ops1 brings them to you once. The likeliest one is about caught errors, whose type nobody can know. (a) **Recommended:** approved, `slices/slice-057n/plan-draft.md`. (b) Changed, by what devalbo says.
- **Waits on it:** its build, and the open candidate's landing.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T22:26:39.677Z, (a): "yes", having been shown the plan.

### cl-albo1 ask 337: slice-057o, the lint's finds in version-control-git, store-tests and lint are cleared, approved? - done 2026-12-30

- **Kind:** decide
- **Framing:** the same kind of plan for the lint: 32 finds in the three packages that have 20 or fewer, built by the same clanker straight after slice-057n. The likeliest question is about the six throws in version-control-git: slice-066's contract says those errors are thrown, and the rule says a failure is given back as a value. (a) **Recommended:** approved, `slices/slice-057o/plan-draft.md`. (b) Changed, by what devalbo says.
- **Waits on it:** its build, and the open candidate's landing.
- **Asked:** 2026-12-30, filed; to be asked in words after ask 336.
- **Answered:** devalbo, 2026-12-30T22:29:28.781Z, (a): "yes", having been shown the plan.

### cl-albo1 ask 338: where bfg's style guide and ours differ, which way for each? - done 2026-12-30

- **Kind:** decide
- **Framing:** you like everything in bfg's style guide and asked for my concerns first. Eight of its 60 rules go against what we do. (a) **Recommended:** as the table in `style-guides-compared.md` has it: 35 taken after slice-049's moves, 57 taken with a line on where it stops, 3 taken and the lint rule of ask 333 dropped, 27 taken for what's shipped; 34 and 32 left out; ours kept for 36 and 10. The rest are taken as they are, but those for games and web pages, which wait. (b) Changed, by what devalbo says.
- **Waits on it:** our style guide's update, and ask 333.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T22:33:29.146Z, (a) for seven: "34 - ok to leave out; 35 - agree; 36 - what is "branching of"?; 57 - ok; 3 - ok; 27 - ok; 32 - ok; 10 - ok". 36 was explained; ours stay as they were.

### cl-albo1 ask 339: what done means for slice-080, a poll that shows what's still to do - done 2026-12-30

- **Kind:** decide
- **Framing:** old requests pile up in every poll, since nothing closes one but a message that names it, and a request in a message to several is owed by all of them. (a) **Recommended:** done as in `slices/slice-080/idea.md`: owed only by whoever is asked; closed with no message, several at once; a poll that lists what's still to do and counts the rest; one about a slice that has ended is offered for closing, and never closed by itself. (b) Changed, by what devalbo says.
- **Waits on it:** its design.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T23:00:11.194Z, (a), to start from: "i think so, but the other clankers might have opinions, also". They're asked; what they'd change comes back to devalbo.

### cl-albo1 ask 340: slice-031h1 is dropped? - done 2026-12-30

- **Kind:** decide
- **Framing:** it would have kept 4 workers free while the two big scenario tasks run. slice-031h4, on `main`, does that for every suite, by letting none have more than 9 of 13. cl-rp1 (1079) says that its setting would now do harm, as a typed number is waited for whole. (a) **Recommended:** dropped. (b) Kept on hold till slice-049's smaller scenarios.
- **Waits on it:** nothing.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T23:01:44.203Z, (a): "yes, or close it out". Two faults that its branch had mended are slice-031h7.

### cl-albo1 ask 341: slice-031h7's second box is about suites that have ended - done 2026-12-30

- **Kind:** decide
- **Framing:** the approved box says a run's end reads its own suites alone. cl-rp1 (1091) found, by a trial, that it also reads every suite that's still going, to know which workers are free; it can't do without, and should stop if one can't be read. (a) **Recommended:** the box is narrowed: of the suites that have ended, a run's end reads its own alone. (b) The box stays, and a run ends without knowing which workers are free.
- **Waits on it:** slice-031h7's hand-off, in the open candidate.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T23:39:38.799Z, (a): "yes".

### cl-albo1 ask 342: slice-080's eight lines, as all four clankers would have them - done 2026-12-30

- **Kind:** decide
- **Framing:** devalbo thought the first five right, and asked for the others' opinions. They're eight now, in `slices/slice-080/idea.md`. (a) **Recommended:** as they are there. (b) Changed, by what devalbo says.
- **Waits on it:** its design.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T23:45:45.889Z, (a): "yes".

### cl-albo1 ask 343: slice-080 in two, since slice-035 has part of it - done 2026-12-30

- **Kind:** decide
- **Framing:** slice-035's approved design, which waits for slice-049, already has who a request is for, what each kind of answer does to it, and whose turn it is. (a) **Recommended:** slice-080 does now what works by the whole message, and slice-035 gets each request by itself and what waits for somebody else, its two opposites put right. (b) slice-080 does all eight, and slice-035's design is changed to be built on it: larger, with new rows. (c) All of it waits for slice-035.
- **Waits on it:** slice-080's plan.
- **Asked:** 2026-12-30, in cl-albo1's session.
- **Answered:** devalbo, 2026-12-30T23:48:07.975Z: "why not combine them? we're trying to keep all data migration in one place anyway"; then 2026-12-30T23:50:14.155Z: "if a subslice would be helpful, you should do that". So all of it is slice-035's, as slice-035e, and slice-080 is dropped.

### cl-albo1 ask 344: slice-033d3's four wordings of what a slow command spent its time on - done 2026-12-31

- **Kind:** decide
- **Framing:** cl-vk7/1044, before its hand-off. dalbo's trouble line gains one of: `mostly at work, 70.1 s of processor time in 78.0 s`; `mostly waiting for a lock`; `mostly waiting for git or another program it ran, 60.0 s of 78.0 s`; `mostly kept waiting by the computer or the network, at work for 1.2 s of 78.0 s`. (a) **Recommended:** as they are. (b) Changed, by what devalbo says; nothing measured changes.
- **Waits on it:** slice-033d3's hand-off.
- **Asked:** 2026-12-31 (UTC), in cl-albo1's session; and by cl-ops1 in its own.
- **Answered:** devalbo, 2026-12-31T01:35:06.490Z, to cl-ops1 (1697), (a): "1 - ok".

### cl-albo1 ask 345: slice-057p's plan, four packages' lint finds, with ten throws of the stores staying - done 2026-12-31

- **Kind:** decide
- **Framing:** `slices/slice-057p/plan-draft.md`, asked for by cl-ops1/1702. One command clears the rule on what tests import in all nine packages, 483 finds, and the rest of the four packages' go by hand. (a) **Recommended:** yes, with ten throws in `store-sqlite` and `store-evolu` staying: they're the errors a store promises, and a write is undone because of them, so they need a design of their own (item 448). (b) Those ten go too: the slice waits for that design, which changes the store interface, the three stores, `store-combined` and dalbo.
- **Waits on it:** slice-057p's place in the next candidate.
- **Asked:** 2026-12-31 (UTC), in cl-albo1's session.
- **Answered:** devalbo, 2026-12-31T03:42:44.136Z: "yes, except for why not give builder chance to clean up the throws on their own?" So the plan's approved, and the ten throws are the builder's to clear, by its Design 3.

### cl-albo1 ask 346: may slice-057p also take out seven names that nothing uses? - done 2026-12-31

- **Kind:** decide
- **Framing:** the daily of 2026-12-31 found eight names in the code that nothing uses, or only tests do. I looked at each: six can go, with one more that only they use, and two stay. slice-057p, approved, has two of the packages open already. (a) **Recommended:** it takes the seven too. Two tests go with them, once what they hold is seen to be held where that work is done now. Nothing anybody runs changes. It's Design 6 of `slices/slice-057p/plan-draft.md`. (b) slice-057p stays as approved, and the seven wait for another slice.
- **Waits on it:** nothing but those seven; slice-057p can start without it.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T14:42:20.545Z, (a): "yes", once told what the two tests are.

### cl-albo1 ask 347: slice-071b, `dalbo tasks`, its plan and contract approved? - done 2026-12-31

- **Kind:** decide
- **Framing:** a new command, `dalbo tasks <agent>`, shows what one clanker should do next, in order, with why each thing is where it is. It reads who handed off, sent back and signed what, the requests not answered, and one file, `tasks.json`, that cl-ops1 keeps. The kind of work decides first, unless a slice is marked first; a change to the order can be tried without making it. It hands out no work. What done means was agreed in ask 329. cl-ops1 and cl-vk7 have each tried a day of their own on it, and agree with it. (a) **Recommended:** approve `slices/slice-071b/plan-draft.md` with its two contracts. (b) Say what's to change.
- **Waits on it:** its build, which also waits for slice-042d; and slice-067's build, which waits for what this finds.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:04:30.611Z: "i approve plan, but don't add to build queue - attach it to a theme and keep in backlog".

### cl-albo1 ask 348: slice-062k, do STORE-01's later rows go too, and is its plan approved? - done 2026-12-31

- **Kind:** decide
- **Framing:** you said the repeats of four store tests go. In three of them the later rows do the same thing again. In STORE-01 they don't: each kills dalbo at another moment of a write, and nothing else looks at those moments for one store by itself. You weren't told that. (a) **Recommended:** STORE-01's stay in the daily and the whole check, and the other three's go: 77 s of the daily's 800 s of test time are kept, and an ordinary check has none of them. (b) STORE-01's go too, and those moments are tried by nothing. The plan is `slices/slice-062k/plan-draft.md`.
- **Waits on it:** slice-062k's build.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:07:28.006Z, (a): "yes", to "Do you approve slice-062k's plan, with STORE-01's extra rows kept and the repeats dropped from STORE-04, STORE-05 and STORE-36?"

### cl-albo1 ask 349: does slice-078 end with its first part? - done 2026-12-31

- **Kind:** decide
- **Framing:** slice-078 had two parts: dalbo installed from the public repo as a stranger would, which cl-rp1 is on; and what costs us most, counted, which you made a weekly on 2026-12-31. (a) **Recommended:** the slice ends once the first part's page is in, since the weekly has the second. (b) It stays open for the second part too.
- **Waits on it:** slice-078's closing.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:09:27.724Z, (a): "yes".

### cl-albo1 ask 350: what done means for slice-031h8, one copy of the worker code, and where its record lives - done 2026-12-31

- **Kind:** decide
- **Framing:** you made it a slice on 2026-12-31, with the setting in it. Test runs share this computer's workers by one record, and each worktree writes it by its own copy of the code, so a broken copy reaches everybody. Five lines, in `slices/slice-031h8/idea.md`: whichever worktree a run is in, it uses the one copy; a change to that code reaches nobody else till it lands; where the record lives is a setting, unset meaning where it is today; `dalbo init` sets it up, and changes nothing where that's been done; and where the one copy can't be used, the run says so and what to run. (a) **Recommended:** agree the five, and I design it. (b) Say what's to change.
- **Waits on it:** its design.
- **Asked:** 2026-12-31.
- **Said, devalbo, 2026-12-31T15:19:56.361Z: "if a clanker is working on the shared worker code, it should first update its worktree to use a separate copy of the shared worker data, with a suitably reduced worker count in its config... if it works, the changes should be introduced upstream to do higher stress/usage testing in the shared worker data location". The second line is two now: a record of its own with fewer workers first, then tried hard on the shared record from the open candidate, before `main`. Asked again with that, since "upstream" could mean `main`.
- **Answered:** devalbo, 2026-12-31T15:20:43.123Z, "yes", to the six lines, with "upstream" meaning the open candidate.

### cl-albo1 ask 351: what done means for slice-082, what `bin/` programs decide moves to `src/`, and what holds it after - done 2026-12-31

- **Kind:** decide
- **Framing:** you asked for the clean-up on 2026-12-31. 107 files; how many decide anything isn't counted yet. Four lines, in `slices/slice-082/idea.md`: every program in `bin/` only starts what's in `src/`, or is named with why it can't; what moved has its tests, each seen to fail on a fault; what each command prints, and how it ends, is as it was; and `packages/dalbo/moon.yml` names `vitest-preset/bin` as one folder. (a) **Recommended:** agree the four, with reviews holding it afterwards and no new check, since "only starts" is a judgement. (b) The same, with a check. (c) Say what's to change.
- **Waits on it:** its plan.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:22:18.034Z: "yes, and i think we could add a smell counter or linter to enforce some of those without too much trouble, so maybe implementing those might be an additional item". The four, and a fifth: a rule that counts.
- **Then, devalbo, 2026-12-31T15:26:19.012Z: "can't we use imports to limit it to what's in src/ as well as not let it invoke external stuff outside of our control (i think we did something like that with injected env somewhere else)?; the linters we develop should be fully tested as well as code moved into src/; scenarios for happy path for these make a lot of sense and help document intended behavior/usage; ok for moon.yml... and maybe we set some total complexity cap for the file rather than try to count ifs and branches ourselves?". Taken in, on the slice's page.

### cl-albo1 ask 352: does a request already seen, and still owed, let every poll through the hook? - done 2026-12-31

- **Kind:** decide
- **Framing:** slice-081's first question. The hook that would stop an empty poll at no cost is on, and hardly ever does: any request still owed counts as something to do, however old. (a) **Recommended:** for the hook alone, only what's new counts, a message, an answer, or a change to a slice; what's owed is still shown whenever a poll runs. (b) As now. It changes scenario POLL-06.
- **Waits on it:** slice-081's design.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:32:31.398Z: "yes, we're relying on the clankers memory and diligence at that point", (a).

### cl-albo1 ask 353: how is a clanker told to go on with what it owes, once an empty poll is stopped? - done 2026-12-31

- **Kind:** decide
- **Framing:** slice-081's second question. A poll is sometimes typed as a nudge, and one with nothing new will be stopped before the clanker sees it. (a) **Recommended:** nothing is built. Any words but a poll reach it already, as "go on with what you owe", and the line you're shown says what's owed, so you know when to. (b) `poll --self --owed`, a poll that's never stopped.
- **Waits on it:** slice-081's design.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:33:44.825Z, (a): "yes".

### cl-albo1 ask 354: what done means for slice-081, a poll with nothing new costs no tokens - done 2026-12-31

- **Kind:** decide
- **Framing:** six lines, in `slices/slice-081/idea.md`: the hook answers a poll with nothing new, whatever's owed; the line you're shown says what's owed; what it can't answer goes through; `poll --check` says how many messages there are and shows none; `usage` tells the hook's looks from a clanker's polls; and the words `/dalbo` gives each time are short. (a) **Recommended:** agree the six. (b) Say what's to change.
- **Waits on it:** its plan.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T15:44:48.397Z, "yes", with `poll --check` giving a line for each message in place of a count, and `/dalbo`'s words as they were shown.

### cl-albo1 ask 355: three changes to what done means for slice-081 - done 2026-12-31

- **Kind:** decide
- **Framing:** cl-ops1 read the plan and found three of the lines agreed in ask 354 wrong (1758). (a), recommended: an answer to what they sent is new only where it's a "declined" or a "questioned"; devalbo is also shown when the last poll was and how many messages it showed; `--check` shows first words to the agent running it alone. (b) The lines as they were: most quiet polls would still reach the model, and one that was interrupted would be lost.
- **Waits on it:** its plan's approval.
- **Asked:** 2026-12-31.
- **Answered:** devalbo, 2026-12-31T20:02:53.243Z, (a): "yes".

### cl-albo1 ask 98: slice-042a, `dalbo monitor`, approved? - done 2026-12-29

- **Kind:** decide.
- **Framing:** a clanker runs `dalbo monitor --for 2h` and is woken when it's its turn, so devalbo needn't poll it; once by default, and stopped at any time by `dalbo monitor stop`. `slices/slice-042/plan-draft.md`, plan at blob `e74d1373`, contract at `b5ee9a29`; agreed by all four at `8dffc0c0` and `83e89b77`, since when only where the code goes, the subslices' table and the trial's result have changed. An idle session was seen woken by a wait that ended, 2026-12-24. (a) Approve the design and contract of slice-042a (recommended); (b) say what to change.
- **Blocks:** its start, after slices 043 and 035.
- **Asked:** 2026-12-24 (UTC).
- **Held, 2026-12-24 (UTC):** devalbo: "should i approve if 35's design isn't settled yet?" No: what wakes a clanker is slice-035's `turns.contract.ts`, still being read. Asked again once slice-035 is approved, read against it as it is then.
- **Replaced by ask 274, 2026-12-29:** it no longer waits for slice-035 (devalbo, 2026-12-29T16:31:36.218Z). The third version, `slices/slice-042a/plan-draft.md`, is with its readers; asked again once they've said yes.

### cl-albo1 ask 99: turning slice-035 on, a subslice of its own? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slices 035b and 035c land switched off. Turning it on (sample migrations on copies, the one migration of the shared store, then the switch taken out) is verified by counting the store's rows before and after, and signed by devalbo; so by the planning guide's 1.4 it's a subslice, and it has no id. (a) Add it (recommended); (b) keep it a step of slice-035c.
- **Blocks:** slice-035's approval, as its split is approved with it.
- **Asked:** 2026-12-24 (UTC).
- **Answered:** 2026-12-24 (UTC), "Yes, its own subslice (Recommended)".

### cl-albo1 ask 100: the build slice added, with its three subslices? - done 2026-12-24

- **Kind:** decide.
- **Framing:** backlog item 257, devalbo's own words to cl-rp1. The parent is added first, as its subslices need its id; then the three. (a) Add them (recommended), the first subslice going as soon as somebody's free; (b) change the split.
- **Blocks:** a candidate's check in under a minute.
- **Asked:** 2026-12-24 (UTC).
- **Closed 2026-12-24 (UTC):** "yes" to slice-045, then "run the subslices for 45".

### cl-albo1 ask 101: a walk through what's been decided on holes - done 2026-12-27

- **Kind:** decide.
- **Framing:** devalbo, to cl-rp1: "send albo1 the stuff on the holes for the guide, and have it walk me through the decisions again to see if my thinking is consistent" (cl-rp1/462). One case at a time, each real, asked open; then the words, and which of P29, P42 and `merging.md` change.
- **Blocks:** the rule on holes in the guide.
- **Asked:** 2026-12-24 (UTC).
- **Answered in part, case 1, slice-038b's forms its check didn't see:** 2026-12-27, devalbo, in a session with no clanker name: "land with the gaps written and me told, the check update should become another slice with notes linking back to what had happened/notes so that a full design/analysis could occur". Left: the words for the guide.
- **Answered in part, case 2, slice-031c's cache left off with no test to notice, landed with it written, devalbo told, and the test given to slice-039:** 2026-12-27, devalbo, the same session: "that was right, same rule even if it's only speed".
- **Answered in part, what decides:** 2026-12-27, devalbo, the same session, of words that went by how much work the fix is: "the "size" of the hole is the risk if it isn't handled... timing/slowness is less short-term risky vs something that is wrong... and if there are patterns of related/similar smaller holes, a redesign/analysis of a not so good pattern might be more of the answer than fixing the individual holes".
- **Answered:** 2026-12-27, devalbo, the same session: "yes", to the words now in `processes/merging.md`, with facts lost or damaged always holding the landing, and the 2026-12-24 rule on a few lines of test kept as a habit only. P29 and P42 changed to match.
- **Follows, cl-albo1's:** a slice for the forms slice-038b's check doesn't see, as `packages/limits/README.md` lists them, looking at the approach and not adding forms one by one.

### cl-albo1 ask 102: slice-038c, the first 20 files cleared of naked types, approved? - done 2026-12-24

- **Kind:** decide.
- **Framing:** devalbo asked cl-vk7 for it, by code area. `slices/slice-038/038c-first-twenty.plan-draft.md`, at blob `a53d8904`: 20 files of `packages/limits`, 61 naked types, types alone. (a) Approve the plan (recommended); (b) say what to change. Adding it to dalbo is shown after.
- **Blocks:** its start, once slice-038b is on `main`.
- **Asked:** 2026-12-24 (UTC).
- **Closed 2026-12-24 (UTC):** "yes", to the plan at blob `a53d8904`.

### cl-albo1 ask 103: slice-040a, the readonly rules on, approved? - done 2026-12-24

- **Kind:** decide.
- **Framing:** devalbo asked for it: "turn on lint rule prefer-readonly-parameter-types and knock down code sections bit by bit", and "ideally, we'd avoid plan Map and Set". `slices/slice-040/040a-readonly.plan-draft.md`, at blob `fca5a9c8518f57b813c04752bd92bd7790c54941`, read by cl-rv1, cl-ops1 and cl-rp1. Both rules are errors but in the sections not cleared yet, whose counts go in slice-040's list: 32 for the first rule, up from the one row it has, and 12 for the second. Each only goes down, a section a day by the dailies. (a) Approve the plan and both counts (recommended); (b) say what to change. Adding it to dalbo is shown after.
- **Blocks:** its start, once slice-040 is on `main`.
- **Asked:** 2026-12-24 (UTC).
- **Closed 2026-12-24 (UTC):** "yes", to the plan at blob `fca5a9c8518f57b813c04752bd92bd7790c54941` and both counts, 32 and 12.

### cl-albo1 ask 104: slice-023h, every checker gives a typed result, approved? - done 2026-12-24

- **Kind:** decide.
- **Framing:** devalbo asked for it: "each smell checker should be able to output a structured/typed result", "and it should make reviewing history more effective", and "all run/dailies data should be stored in a "historic" section". `slices/slice-023h/`: the plan at blob `a0a0fd7cc787aef90aea64313b5b063cc5e70a18`, the contract at `5a496d47dc8eb79d0fee4ea934a539a2ace89556`, the feature file at `b579e2a90774f6a03b44bf7279c7fbcc317d963a`, agreed by cl-ops1, cl-rp1 and cl-vk7. (a) Approve the plan, the contract and the feature file, with `quickpickle` 1.12.0 as a dev dependency of `packages/lint`, approved by cl-rp1 (recommended); (b) say what to change. Adding it to dalbo is shown after.
- **Blocks:** slice-023b1, which goes after it.
- **Asked:** 2026-12-24 (UTC).
- **Closed 2026-12-24 (UTC):** "yes", to the plan, the contract, the feature file and `quickpickle` 1.12.0 in `packages/lint`, after a walk-through.

### cl-albo1 ask 105: slice-023b1, what oxlint's rules flag only goes down, approved? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** `slices/slice-023/023b1-lint-ratchet.plan-draft.md` at blob `25a8a1e4271220897989dfd3509d14f9ed9de9ec`, its contract at `8149cf5c40d8ad7b766e0fcbb8d8dea6c8f4f940`. (a) Approve (recommended); (b) say what to change.
- **Blocks:** slice-023b1, and its first clearing after it.
- **Asked:** 2026-12-24 (UTC).
- **Answered:** 2026-12-24 (UTC), "Approve (Recommended)".

### cl-albo1 ask 106: slice-031h1, the heaviest suites leave 4 workers free, approved? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** devalbo: "yes, we had decided it was ok to cap workers for the heavier loads to keep the lighter loads able to move". `slices/slice-031h/031h1/`: the plan at blob `295799be6ad37ee95d1a2dcc1bb3c7a52afe5b5f`, the contract at `f0d8d995985acfe70baf6df93cc48bd38001974e`. By a model, a check alone goes from 7 minutes to 9 or 10, and a middling suite waits 1 and not 12. (a) Approve, with one cap for every kind of run (recommended, by all four clankers); (b) approve, and a candidate may have all 13; (c) say what to change.
- **Blocks:** slice-031h1, which starts once slice-031h is on `main`.
- **Asked:** 2026-12-24 (UTC).
- **Answered:** 2026-12-24 (UTC), asked first "this would be per clanker/worktree, right?"; told it's for the whole machine, and why: "Approve (Recommended)", one cap for every kind of run.

### cl-albo1 ask 107: slice-038d, the day's 20 files cleared of naked types, approved? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** `slices/slice-038/038d-secrets.plan-draft.md` at blob `af7354f12fa369b6ae79ab8be14bcdea7811a87a`: 95 naked types in `packages/dalbo`'s secrets code and its tests. (a) Approve (recommended); (b) another 20.
- **Blocks:** the 2026-12-24 daily's 20 files.
- **Asked:** 2026-12-24 (UTC).
- **Answered:** 2026-12-24 (UTC), "Approve (Recommended)".

### cl-albo1 ask 108: the flag `sliksPages` retired, approved? - open

- **Kind:** decide.
- **Framing:** `slices/slice-043/message-pages-always-on.plan-draft.md` at blob `35d678cd13de0ab36282d04e149c634b6d15dde5`. After it, `poll` and `sliks tx` work again with a wrong `config.json`, which slice-043 refuses. (a) Approve (recommended); (b) keep those refused; (c) keep the flag.
- **Blocks:** nothing till slice-012f's deletions, asked at the 2026-12-25 daily, and slice-043.
- **Asked:** 2026-12-24 (UTC).
- **Answered in part:** 2026-12-24 (UTC), "we'll delete this when we resolve the migration, right?" Yes: after slice-043, together with slice-012f's deletions. Its yes is asked with those, at the 2026-12-25 daily.

### cl-albo1 ask 109: may cl-ops1 move the dailies' worktree to `main`'s head itself? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** the dailies have a worktree of their own since 2026-12-24, `dalbo-mono-repo-ops1-daily`. Each daily starts with devalbo moving it to `main`'s head, a git write. A reviewer already moves its own (devalbo, 2026-12-20: "I move my own"). (a) cl-ops1 moves that one worktree itself, `git checkout --detach <main's head>`, and installs there (recommended); (b) devalbo goes on moving it.
- **Blocks:** nothing; it's a step fewer for devalbo each day.
- **Asked:** 2026-12-24 (UTC), from cl-ops1 msg 546.
- **Answered:** 2026-12-24 (UTC), "yes, that one worktree... and for dedicated and ad hoc processes, it's probably good practice to have a separate, dedicated worktree".

### cl-albo1 ask 110: two more views added to slice-046, the checks running and what a landing waits for? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** cl-ops1's list of what a lander needs to see, as two subslices in `slices/slice-046/plan-draft.md`, Design 10. (a) Add both (recommended): the checks can be built soon, the landing after slices 035 and 003b; (b) the checks alone.
- **Blocks:** their design.
- **Asked:** 2026-12-24 (UTC), from cl-ops1 msg 547.
- **Answered in part:** 2026-12-24 (UTC), of the checks view: "check monitoring should also show (and log) workers consumed counts, so we can track test/system performance with tests running/"worker counts as load proxies"... and load itself, so we can see if workers are being claimed, but not used". In slice-046's plan. Adding the two is asked with their commands.
- **Answered:** 2026-12-24 (UTC), "yes", to the commands that add both; slices 046f and 046g.

### cl-albo1 ask 111: slice-023h's Design 12, the approved lists and the kept results held equal, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** you asked for the two to be synced up. Its plan was already approved, so the change needs your yes. At each landing, a recorded result that doesn't agree with that commit's approved list is refused, naming the row. The others' reading found two checkers that can pass with a row they shouldn't, `limits` and the coverage exclusions; both are mended in the same slice. Both lists are empty today. (a) Yes (recommended); (b) the comparing alone, the two checkers left.
- **Since:** Design 13 joins it, smells kept by file as `tests-kept` keeps tests (devalbo, 2026-12-24: "can we record smells the same way?"). cl-ops1, cl-vk7 and cl-rp1 agreed to it that day; both are asked together.
- **Blocks:** slice-023h.
- **Asked:** 2026-12-24 (UTC), from cl-ops1/571, cl-vk7/494 and cl-rp1/571.
- **Answered:** 2026-12-26, devalbo, shown both with an example each and asked "Do you approve these two additions to slice-023h's plan?": "yes".
- **Read as:** (a), Designs 12 and 13 both, with the two checkers mended.

### cl-albo1 ask 112: slice-038d clears its 20 files of smells as well as plain types, approved? - done 2026-12-27

- **Kind:** decide.
- **Framing:** you told cl-ops1 "we need a smells routine like we have for types to reduce their count each day". slice-038d is approved for types alone. This adds the same 20 files' smells, in a commit of its own after the types. (a) Yes (recommended): each file is opened once; (b) types alone, and the smells routine starts with the next 20. Its cost: a bigger review, and changes that aren't types alone, in the code that keeps secrets out of the record.
- **Blocks:** slice-038d.
- **Asked:** 2026-12-24 (UTC), from cl-ops1/560.
- **Answered:** 2026-12-27, devalbo, in a session with no clanker name: "types and smells", (a). At its kickoff the plan's list is read again: on `main` at `8fdbdea6`, 18 of the 20 files are still listed, with 90 plain types.

### cl-albo1 ask 113: does a file whose import lines alone a script changed have to come down to no plain types? - done 2026-12-27

- **Kind:** decide.
- **Framing:** 5,936 of the 10,163 smells are how files are imported, and a script may clear many at once. It would edit most files, and 556 still have plain types, which your rule says an edited file must lose. You said no to an exception for moved files (cl-ops1's ask 9). (a) An exception for this one change, by name, where nothing but import lines differ (recommended); (b) no exception: the imports are cleared 20 files a day, with the types.
- **Blocks:** backlog item 294, which isn't designed yet.
- **Asked:** 2026-12-24 (UTC), from cl-ops1/560.
- **Answered:** 2026-12-27, asked "If a change touches nothing but import lines, can those files keep their plain strings and numbers for now, and be cleaned up later by the plain-types slice?": "yes".
- **Read as:** (a), for any change where only import lines differ, and no other.

### cl-albo1 ask 114: does cl-ops1 still show you a landing's commands before running them? - done 2026-12-26

- **Kind:** decide.
- **Framing:** cl-ops1 says you told it on 2026-12-24 at 15:33 UTC "i defer to you for landing decisions and combining landings/merges". AGENTS.md and the process pages still have your words of the day before, "show me the exact commands first, and run them once i say go". (a) cl-ops1 decides what lands, when and together, and runs it without a go, but still asks you for a row raised or added on an approved list, a new library, a change to a store's shape, and whatever a plan says is yours (recommended, and how cl-ops1 reads it); (b) cl-ops1 decides what and when, and still shows you the commands for a go.
- **Blocks:** the wording of AGENTS.md, the /dalbo command, `processes/merging.md` and `processes/README.md`. No landing waits.
- **Asked:** 2026-12-24 (UTC), from cl-rp1/596#1 and cl-ops1/677#1.
- **Answered:** 2026-12-26, devalbo, asked "Should cl-ops1 land and push ordinary slices without showing you the commands first?": "no".
- **Read as:** (b): cl-ops1 decides what lands, when and together, and shows devalbo the exact commands, the push among them, and waits for their go. AGENTS.md and the /dalbo command stay as they are.

### cl-albo1 ask 115: slice-031h2's contract gets four small additions, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** cl-rv1 is building it, and found nothing in the approved contract that tells the package a second has passed, or that its process is ending. Four things you approved need that: a suite failing itself after two minutes with nothing done, keepalives, the readable JSON view, and a suite marked finished. What the package does for others doesn't change. **A third since, 2026-12-25 (UTC), cl-rv1/647#3:** a run's row says which repo it's in, and nothing tells the package that; the command that starts the run says it, from the repo's own `check-workers.json`, as each suite does already. cl-vk7 agrees to those three. **A fourth, cl-rv1/654#1:** a run's command says which of its suites were ended as abandoned, so nobody reads that as a failed test, but it's another process that ends them, and the package could only read what's still going. It gets a read of the run's ended suites. (a) Yes to the four (recommended); (b) another way, and the build waits.
- **Blocks:** the end of slice-031h2's step 1; cl-rv1 goes on meanwhile.
- **Asked:** 2026-12-24 (UTC), from cl-rv1/643.
- **Answered:** 2026-12-26, devalbo, shown the four in a table and asked "Do you approve these four additions to slice-031h2's contract?": "yes".
- **Read as:** (a), all four, at blob `53cabbaec2de104ff503e834dc70c65d52aa993c`.

### cl-albo1 ask 116: slice-048a put by, and `view candidates` built without it? - done 2026-12-27

- **Kind:** decide.
- **Framing:** you asked for cl-ops1's data on where help with conflicts would be useful. On 2026-12-24 the conflicts it dealt with took it minutes, and none was found late; one was found at 16:35 UTC and left for an hour, which no tool would have changed. **The time went on merges with no conflict that broke a check after:** a 12-minute check of the whole and your approval for 185 smells more, and two failed candidates of slice-048, 13 minutes. (a) Put slice-048a by, its design kept, till more branches are in flight or a conflict is found late; `view candidates` (slice-046h) says what conflicts with `main` alone, so it can be built now; and backlog item 309 is designed in its place: after a merge, run what it's likeliest to break, and make the approved lists again by a command (recommended). (b) Build slice-048a first, as designed.
- **Blocks:** slices 048a and 046h.
- **Asked:** 2026-12-25 (UTC), from cl-ops1/721.
- **Answered:** 2026-12-27, devalbo, in a session with no clanker name: (a), "yes", having said "so maybe the conflicts view isn't very necessary? i am mostly trying to help the build organizer clanker be able to come up with suitable build orders if multiple slices are in flight". slice-048's view, each branch on `main`, stays as it is. slice-048a isn't built; its state is devalbo's to set.
- **Follows, cl-albo1's:** slice-046h's design and contract without slice-048a's answer, designed together with `view queue candidates` (`slices/slice-046/queues.md`), so there's one answer to what lands next; then devalbo's approval. Backlog item 309 is designed in slice-048a's place.

### cl-albo1 ask 117: slice-023f's check leaves a package out only with your words, and leaves out `archive/dalbo`, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** `config-by-convention` holds every package to one set of settings. `archive/dalbo` is one of the workspace's packages, and is a snapshot nobody changes, so the check would refuse it for good. cl-vk7 added a list to the contract you approved, `notJudged`: a folder and why. cl-albo1 adds to it the words that approve each, as the approved list's rows have, or leaving a package out would be a way round that list. (a) Yes, with `archive/dalbo` the one there is (recommended); (b) a row of the approved list for each way it differs, kept till the archive is gone, so the list would never be empty.
- **Blocks:** slices 023f and 023f1's landing.
- **Asked:** 2026-12-25 (UTC), from cl-vk7/528#1.
- **Answered:** 2026-12-26, devalbo, asked "Do you approve leaving `archive/dalbo`, and only that, out of slice-023f's check?", after being shown the list and its entry: "yes".
- **Read as:** (a). The contract's `notJudged`, each entry with `approvedBy`, and `archive/dalbo` its one entry. Another package left out is asked for by itself.

### cl-albo1 ask 118: slice-047f, no test is lost without a word, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** bfg's `tests-kept`, as you asked for it on 2026-12-24: each test is named and counted by package and type. `pnpm quick` says when a branch has fewer of a type than where it left `main`; each landing keeps the counts, and the daily reports them, starting from none. Fewer of any type in any place fails; a test moved, or made weaker, is said and fails nothing. cl-vk7, cl-rv1, cl-rp1 and cl-ops1 agree to its third version, and it's up to date with `main` at `09ad20c5`. (a) Yes, and it's started (recommended); (b) walk through it first.
- **Blocks:** slice-047f's start.
- **Asked:** 2026-12-26.
- **Answered:** 2026-12-26, devalbo, after a walk-through, asked "Do you approve slice-047f's plan and contract?": "yes".
- **Read as:** (a).

### cl-albo1 ask 119: a slice added for asks and skeins, with three subslices? - done 2026-12-27

- **Kind:** decide.
- **Framing:** you told cl-rp1 that items 25 (skeins) and 63 (asks) should be subslices. The outline is backlog item 312: (a) `view questions` reads each ask's mark in place of guessing from the words, small, and ready to design now; (b) skeins; (c) asks kept as rows, each with its skein. b and c are designed as one, after slice-035. (a) Add the slice and the three (recommended); (b) the first alone, the rest left in the backlog.
- **Blocks:** nothing being built.
- **Turn:** devalbo.
- **Asked:** 2026-12-26, from cl-rp1/629.
- **Answered:** 2026-12-27, devalbo, in a session with no clanker name: "add the slice and all three subslices", (a). The commands were given to devalbo to run, with no owner on any, since none is designed yet (backlog item 314).
- **Done:** 2026-12-27, run by devalbo: slice-050 (`rEWdJv54`), slice-050a (`SwSadNML`), slice-050b (`T-lQ3-5k`) and slice-050c (`58Y-BOjW`), in all three stores.
- **Follows, cl-albo1's:** their places in `roadmap.md`, not given yet; slice-050a can be designed now, 050b and 050c as one after slice-035.

### cl-albo1 ask 120: slice-047c's contract, two small changes, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** building `brand-names` showed two things the contract hadn't: a file that doesn't parse had no answer, so it would read as one with no names; it now stops the check, naming the file. And the rule for what a name may be was narrower than `packages/brands`' own, so a good name with a colon would have been refused; it's now that rule itself. cl-vk7 and cl-rv1 asked for them. (a) Yes to both (recommended); (b) the contract as it was, with both faults.
- **Blocks:** slice-047c's landing.
- **Asked:** 2026-12-26, from cl-vk7/541 and cl-rv1/662.
- **Answered:** 2026-12-26, devalbo, shown both and asked "Do you approve these two changes to slice-047c's contract?": "yes".
- **Read as:** (a), at blob `3f86bda3d71bceb06f3e26bb35b851edcef470c7`.

### cl-albo1 ask 121: the first words of slice-031h2's readable JSON, approved? - done 2026-12-26

- **Kind:** decide.
- **Framing:** the JSON is written when something starts or ends, and not each time a test file finishes, so a suite's progress in it can be minutes old and look like one that hangs. Its first line would say so: "A view of shared.sqlite, which is the record. Everything here, each suite's progress too, is as of recordChange: for what's so now, read the record." The words are fixed by the contract, so they need your yes. (a) Yes (recommended); (b) written each second as progress moves, more writing by every suite.
- **Blocks:** slice-031h2's landing.
- **Asked:** 2026-12-26, from cl-rv1/666.
- **Answered:** 2026-12-26, devalbo: "i approve first line for slice-031h2's JSON file".
- **Read as:** (a), at blob `6e960b145b243e119336bbed592cd78e44a015b6`.

### cl-albo1 ask 122: slice-047a, one list of the checks, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** which checks `pnpm check`, `check:all`, `quick` and `daily` run is written in four places today. This puts them in one list, 25 rows once slice-031h2 is on `main`, each saying what it finds wrong, what it looks at, what it's held to and which commands run it. No check runs that didn't, and none stops. It's the definition of done devalbo agreed on 2026-12-26, and all four readers say yes. Its cost: `quick` no longer takes a new check by itself, so whoever adds one says so in its row. cl-albo1 recommends yes.
- **Blocks:** slices 047a, 047b, 047g and 003a4, each built on the list.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, asked "Do you approve slice-047a's plan and contract, to start once slice-031h2 is on `main`?": "yes".
- **Read as:** approved, and started once slice-031h2 is on `main`.

### cl-albo1 ask 123: slice-047a's amendment, a stop passed on to moon, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** after devalbo approved slice-047a, two of its readers found two things. `pnpm check` gets a command of ours between slice-031h2's and moon, and the plan didn't say it passes a stop on: stopping a check would leave moon and its tests running. And three constants in the contract are typed another way, so no code smell's count rises. The list and what runs don't change. cl-albo1 recommends yes.
- **Blocks:** slice-047a's start, and slice-047b's approval.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, asked "Do you approve the change to slice-047a, so that stopping a check also stops moon and its tests?": "yes".
- **Read as:** Design 11 approved whole, the three constants with it.

### cl-albo1 ask 124: slice-047b, a check in two stages, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** `pnpm check` and `check:all` run every static check first, and name all that failed; where any did, no test starts. It's the definition of done devalbo agreed on 2026-12-26, and all four readers say yes. **One thing is more than that definition:** where a suite fails, the others now carry on to their end, so a failing check takes as long as a passing one, and holds its workers as long. In return every failure is named in one run, and what passed is kept in the cache. cl-albo1 recommends yes. **Added at devalbo's word, the same day:** `--stop-at-first-failure`, which ends the rest at the first failure (devalbo, 2026-12-26: "can we add a parameter to stop running after 1st failure (it's ok to run all by default)").
- **Blocks:** slice-047b's start, after slice-047a.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, after a walk-through, asked "Do you approve slice-047b's plan and contract, with `--stop-at-first-failure` included?": "yes".
- **Read as:** approved, the tests carrying on past a failure included.

### cl-albo1 ask 125: slice-047g, the kinds of test folded to five, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** `seams` stops being a kind of test, a check and a folder: its 104 tests go into `integration`, each naming the two things it holds together, as `checkpoints+its-fake`. `contract` stops being listed as a check, since it only tells `quick` whose tests to run, and no longer fails where it can't tell. It's the definition of done devalbo agreed on 2026-12-26, moved up at their word, and all four readers say yes. None of the 104 goes; one other test is replaced by the same with `seams` out of its name. cl-albo1 recommends yes.
- **Blocks:** slice-047g's start, after slices 047a and 047f.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, after a walk-through: "ok for 47g plan and contract".
- **Read as:** approved.

### cl-albo1 ask 126: slice-023h's Design 14, five checkers more, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** slice-023h has each checker of ours give its counts in one shape, kept at each landing. Since devalbo approved it, slices 023f, 047c and 031h2 have added five checkers. Four join its list: `config-by-convention`, `brand-names`, `one-way-to-home` and `vitest-configs-by-preset`. The fifth, `tests-load`, counts nothing, and is named as such. The contract is the same. All three readers say yes. cl-albo1 recommends yes.
- **Blocks:** slice-023h's build, which also waits for slice-031h2.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, asked "Do you approve adding these five checkers to slice-023h's plan?": "yes".
- **Read as:** approved.

### cl-albo1 ask 127: slice-031h1, the heaviest suites leave 4 workers free, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** devalbo approved its third version on 2026-12-24, then put slice-031h2 first. The rule is the same: of 13 workers, the scenarios, `dalbo`'s integration tests and stress have 9 between them at the most, over all worktrees, so 4 are there for the rest. What's new is that it's built on slice-031h2's record, with three small mends to that first. By the model, a middling suite's wait goes from 12 minutes, 21 at worst, to 1, 5 at worst; a check by itself takes about 3 minutes longer, 7 to 10; and three at once take the same. The model shows no shorter wait for a short suite in the ordinary run of things. A landing's check could go from about 12 minutes to 18, which isn't modelled, so a second one is timed before it lands: more than 3 minutes over, and devalbo is asked again. That second check is some 16 minutes more of a quiet computer, once. cl-albo1 recommends yes.
- **Blocks:** slice-031h1's start.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, after a walk-through, asked "Do you approve slice-031h1's plan and contract?": "yes".
- **Read as:** approved.

### cl-albo1 ask 128: slice-023h's results say which counts an approved list covers, approved? - done 2026-12-26

- **Kind:** decide
- **Framing:** devalbo approved that a kept result and its approved list can't disagree (Design 12). The design says a result tells which of its counts a list covers, and the contract had no field for it: cl-rv1 found that building step 1. `switched-off-checks` has both sorts: a `@ts-expect-error` in source needs a row, and the 11 in tests don't. **a:** a field on each count, `listed`, true or false. **b:** no field, and `counts:keep` knows each checker's exceptions, a second place that goes wrong silently when a checker gains one. cl-albo1, cl-rv1 and cl-ops1 say a.
- **Blocks:** slice-023h's step 3.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, after "why would there be counts with listed:false" and "what is the approval required for", asked "Do you approve adding `needsApproval` to slice-023h's contract?": "yes".
- **Read as:** a, the field, named `needsApproval` and not `listed`.

### cl-albo1 ask 129: the store's lock held only while writing, a slice next, by this definition of done? - done 2026-12-26

- **Kind:** decide
- **Framing:** devalbo, 2026-12-26: "i've been getting messages that dalbo calls are blocked/locked... i believe there's a lock that can be managed better, because we had a conversation a while ago... is that true". It is. slice-033 made waiting safe, and slice-033a records it; what a command does while it holds the lock was left as items 220, 281 and 311, in no slice. By `dalbo usage --locks`: today a poll holds it 5.2 s at the median and 22 s at the longest, where it was 2.6 s on 2026-12-24, and any other command gives up at 10 s. 12 commands were refused `STORE_LOCKED` today, 39 since 2026-12-22. **Done when:** a poll reads and prints with no lock, and holds it for its seen marks alone; a message that comes in between isn't marked seen; sending and labelling hold it for their writes alone; and five polls and five writes begun together on a busy computer are all done, none refused. **Costs:** a small slice ahead of slice-003a4's design; and reading with no lock needs care that what was read is still so when it's written. A longer wait than 10 s would hide it, and it grows. cl-albo1 recommends it next.
- **Blocks:** nothing; every clanker waits on it.
- **Asked:** 2026-12-26 (UTC)
- **Answered:** 2026-12-26, devalbo, asked "Do you agree with that definition of done, and with designing this slice next?": "yes".
- **Read as:** both: the four points as its definition of done, and its design before slice-003a4's.

### cl-albo1 ask 130: where the scenarios' time goes, and less of it: is that what done means? - done 2026-12-27

- **Kind:** decide
- **Framing:** devalbo to cl-ops1, 2026-12-27: "tell albo1 to add slice soon to instrument scenarios better and how to improve performance". The scenarios are 16 of a landing's 19 minutes (cl-ops1/775). Two parts, a subslice each: first, after a full check anyone can see where each scenario's time went, the numbers are kept, one that gets slower is named, and it ends with a list for devalbo of what each change would save and risk; second, what devalbo picks from it, to a time they set, with every scenario still catching what it caught. The whole is `slices/slice-031/scenario-times/idea.md`. The other way is to start on the largest thing seen, scenarios run on all four sets of stores, 169 of 203 minutes: quicker, but it's coverage, and nobody has looked at which can differ. cl-albo1 recommends the two parts, designed after slice-033c and before slice-003a4.
- **Blocks:** adding the slice, and its design.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "yes"
- **Read as:** both parts as written, designed after slice-033c and before slice-003a4.

### cl-albo1 ask 131: slice-033c, the store's lock held only while writing: approved? - done 2026-12-27

- **Kind:** decide
- **Framing:** all four of its readers say yes to the second version. devalbo's question, whether what's marked is in step with what's read, found the kinds read at five moments; that's mended, for the readers to say yes to first. Two things go with the approval. `poll` waits at its start for a write under way to end, an instant, which is a word more than devalbo's first line of done has: without it a receipt can be lost for good. And STRESS-06's numbers: a store of 60,000 rows, ten dalbos at once, 20 tries. cl-albo1 recommends both. The plan is `slices/slice-033c/plan-draft.md`.
- **Blocks:** its build, and slice-003a4's, `dalbo check`.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "yes"
- **Read as:** the plan, both contracts, the wait at a poll's start, and STRESS-06's numbers.

### cl-albo1 ask 132: slice-031h1, how intense each check is: is that what done means? - done 2026-12-27

- **Kind:** decide
- **Framing:** devalbo, 2026-12-27: "let's not think about 31h1 needing classified suites, but let's try to characterize the intensity of checks". cl-albo1 recommends: keep what's built that sorts nothing, the mends and the usual times known to every worktree; take out the rule that caps the heaviest; put in how intense each suite was, measured and kept. Sharing the workers by it is a subslice after, once there are numbers. The cost: till then a middling suite can wait behind the scenarios, up to 21 minutes by the model, as now. The other way is to hold it all till sharing is designed too. The whole is `slices/slice-031h/031h1/idea.md`.
- **Blocks:** slice-031h1, built and held.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "i agree with changes for slice 31h1"
- **Read as:** the definition of done as written; sharing the workers by intensity is a subslice after, once there are numbers.

### cl-albo1 ask 133: how soon must a small suite start, in slice-031h1? - done 2026-12-27

- **Kind:** decide
- **Framing:** its definition of done says a small suite starts at once beside the biggest. That rested on a model that let it start over the limit, which isn't so now. By the computer's record, one whose time is known waits 31 s on average and 146 s at the longest; one whose time isn't, 138 and 471. (a) The line becomes "it waits as one whose time is known does, in every worktree", and what's still too long is for the sharing subslice, with the numbers this slice brings. (b) A worker is kept for small suites always, in this slice: at once, nearly always, and each check a little slower; it's a rule by a line at 30 seconds, which there is already. cl-albo1 recommends (a): they said not to sort suites yet.
- **Blocks:** slice-031h1's design
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "we should be recording how long each suite takes, but i'd rather start by estimating level of intensity than by trying to measure everything at once... A seems like a good enough method for now"
- **Read as:** (a); and intensity is a level somebody estimates, with processor time left for later.

### cl-albo1 ask 134: slice-031h1's definition of done, with intensity estimated: is that it? - done 2026-12-27

- **Kind:** decide
- **Framing:** the second version was sent back by devalbo, 2026-12-27: "i'm not sure what the intensity/3 levels item means... levels are information, but they should map to worker counts/requests; times should be shared/recorded centrally... so the measurements across tests should be stored in records repo by default, so they can be accessed by all clankers... and load should be sampled intermittently while tests/suites are running". Now: a suite's level, light, medium or heavy, says how many workers it asks for, 1, 4 or 9, in settings; each check's suites, their waits, workers and times, and the computer's load sampled as they ran, are kept on `records` by default. In `slices/slice-031h/031h1/idea.md`.
- **Blocks:** slice-031h1's design
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "120 to start, but make it configurable and monitor", after bfg's way was read
- **Read as:** no levels; a suite asks by its usual time, all from 120 s, a setting; times and load kept on `records`, and shown in the dailies by setting.

### cl-albo1 ask 135: this repo runs the dalbo it built: is that what done means? - done 2026-12-27

- **Kind:** decide
- **Framing:** devalbo asked for it, 2026-12-27. `pnpm dalbo`, `/dalbo` and the poll hook in the main checkout run what last landed, built by the landing and tried before it's used; slice worktrees keep running their source. Today's build doesn't run where it's written, for want of Evolu's two libraries, which is put right with it. In `slices/slice-045/built-for-this-repo/idea.md`. cl-albo1 recommends it as a subslice of slice-045, designed next, ahead of slices 002e and 031h1.
- **Blocks:** its design; slice-002e's first part comes after it
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "yes"
- **Read as:** the definition of done as written, and designed next.

### cl-albo1 ask 136: dalbo installs in another repo: is that what done means? - done 2026-12-27

- **Kind:** decide
- **Framing:** slice-002e's first part, by devalbo's answers of 2026-12-24, put together. Another repo installs dalbo from this one's `main`, with no release, sets it up, adds and starts a slice, and polls; `pnpm update dalbo` takes the newest push. A test does the same in a throwaway repo after each push. bfg is tried at the end, on a branch there, when devalbo says. The checks in bfg are item 287. In `slices/slice-002e/idea-part-1.md`.
- **Blocks:** its design, and so bfg's using dalbo for its slices
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27 (UTC): "yes, acceptable version of definition of done"
- **Read as:** as written; designed next, after slice-045d's readers.

### cl-albo1 ask 138: may dalbo be installed once from GitHub, with your access, to see how pnpm takes it - done 2026-12-27

- **Kind:** decide
- **Framing:** slice-002e1's install was tried from a folder on this computer, and works. From GitHub it may differ: pnpm may take an archive with no git in it, and then a build can't tell which commit it is. One install into a throwaway folder shows which. It reads this repo from GitHub over ssh, with your key, and writes nothing there. The other way is to build it and find out at bfg's trial, which could mean designing part of it again. **Recommended:** try it now.
- **Blocks:** slice-002e1's approval.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo, in a session with no clanker name: "yes, have albo1 write the command and i'll run it"
- **Read as:** yes to one install from GitHub into a throwaway folder. **Next, cl-albo1:** give devalbo the exact command; devalbo runs it, with their own key, and pastes back what it prints. No clanker runs it. **Done 2026-12-27, 15:48 UTC:** pnpm took an archive with no git; the design's second version is for that.

### cl-albo1 ask 137: slice-045d, this repo runs the dalbo it built, approved, with its three libraries? - done 2026-12-27

- **Kind:** approve
- **Framing:** the design is `slices/slice-045/built-for-this-repo/plan-draft.md` at `82bc43420e9db55f0d2dd2e518e3a0326bb17447`, its contract `builtHere.contract.ts` at `b2a87b541fb7aeb4959468f05bc0d0872b2cabbc`. All four said yes to the version before; Design 7 is new, and they're asked. After each landing dalbo is built and tried in the main checkout, and everyone's `pnpm dalbo` there runs it. **The three libraries,** named in dalbo's own `package.json`, all here already at these versions: `@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1, `drizzle-orm` 1.0.0-rc.6; cl-rp1, who doesn't build it, says yes. **By devalbo's word when first asked, 2026-12-27,** "if an install fails, stay on the one from before": each build now has its own libraries, so what they agreed holds as it was. **Recommended:** approve.
- **Blocks:** slice-045d, and after it slice-002e1.
- **Asked:** 2026-12-27 (UTC)
- **Answered in part:** 2026-12-27, devalbo, in a session with no clanker name: "i'd rather worktrees also run from the same install". Not approved yet. It turns round the "Done when" line "A slice's worktree runs its own source", Design 4, the `slice start` lines, and `builtHere.contract.ts`' words on a worktree.
- **Answered:** 2026-12-27, devalbo, the same session: "yes, approve 45d with worktrees on the same install... we should brainstorm a way to have a shorthand for "dev version of dalbo" for clankers to use when doing their own testing"
- **Read as:** approved, with the three libraries, the source as the last resort, and the commit message check left on each worktree's own source, **on condition that `pnpm dalbo` and the poll hook in a worktree run the main checkout's build.** **Next, cl-albo1:** the design, its "Done when" and the contract changed to that; the four who read it check the changed lines; then it's built. It comes back to devalbo only where one of them finds a problem. **The shorthand for a worktree's own source:** every option is in `slices/slice-045/built-for-this-repo/dev-dalbo.options.md`, for cl-albo1 to propose in the design and the readers to weigh (devalbo: "give it all the options to propose in design to get review feedback"). Nothing in it is decided.

### cl-albo1 ask 139: slice-033c's pages written after the store is let go, approved? - done 2026-12-27

- **Kind:** approve
- **Framing:** the design approved on 2026-12-27 stopped at its own gate: ten writes held the store for 9.2 s in sum on a busy computer, over its limit of 8, and four fifths of it was writing pages. So a write now leaves a note of its rows, lets the store go, and writes the pages after, under a lock of their own. Timed again by cl-rv1: 1.3 to 1.5 s. Once a message or any fact is kept, nothing about its pages can make the command fail: the next write does them. One change more to the contract: a store says whether it gives the rows added or all of them again, where one was undone. `slices/slice-033c/plan-draft.md` at `866336741219d9bbb551c13d45c7eb643e93a9b4`, with `pagesAfter.contract.ts` at `5a47eba59ec47aabcd536e08434461f203e77d45`, `shortHolds.contract.ts` at `11a78238556c1fbac79007bea51ba16be42a6a3b` and `combinedStore.contract.ts` at `a25a9afc28873aa4cf07b408039ba7781d0800fb`. All four say yes. **Recommended:** approve.
- **Blocks:** slice-033c's pages, and cl-vk7's verification of it.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo: "ok for 33c... we can always improve/rethink if it becomes necessary after observations"
- **Read as:** approved, 13a and `Since`. What's seen after it lands says whether it's rethought.

### cl-albo1 ask 140: may the lint rule `consistent-return` be switched off, so a `switch` can return from every case? - done 2026-12-27

- **Kind:** decide
- **Framing:** since slice-023b1, no `switch` that returns from every case can be written: `typescript/consistent-return`, on since before, wants a `default` after the cases, and the stricter `switch` setting you had us bring from bfg refuses one where every case is there. Both of the two we had were rewritten as conditions. Tried by cl-albo1 on eight small functions: TypeScript's own `noImplicitReturns`, on for every package, catches each path that forgets its return. The one thing only the lint rule catches is a bare `return;` written on purpose beside a `return` with a value. (a) Switch `consistent-return` off, and keep bfg's setting (recommended; cl-rp1 would too): a small change of its own, with its row in `switched-off-checks.approved.json`; (b) keep both, and write conditions in place of such a `switch`; (c) drop bfg's setting, and a case added later is no longer pointed out by the `switch` that forgot it.
- **Blocks:** nothing being built; whoever would write such a `switch` can't.
- **Asked:** 2026-12-27 (UTC), from cl-vk7/617, cl-ops1/827 and cl-rp1/710.
- **Answered:** 2026-12-27, devalbo, to cl-ops1 (847): "yes to the lint counts, and turn off consistent-return"; then, of the bare return that rule alone caught (849): "can we add this as a rule/check with one of hte existing ones we arealdy have?"
- **Read as:** (a), and a rule of our own for the bare return, in one small slice: `slices/slice-023/bare-return/plan-draft.md`.

### cl-albo1 ask 141: slice-055a's plan, the tests of `packages/limits` laid out, approved, and started for cl-rp1? - done 2026-12-27

- **Kind:** decide
- **Framing:** 110 tests in 18 files get `// Arrange`, `// Act` and `// Assert`, and nothing they do changes; a script shows it. Three blocks that would pass 50 lines are split in two. It's the first piece of slice-055, and it's yours to give cl-rp1. (a) Yes: cl-rp1 has a build now, and `no-aaa` goes from 110 to none there. (b) Wait for cl-vk7's reading: a little more certain, and cl-rp1 waits. **Recommended: (a),** since cl-vk7 reviews the build whatever's said of the plan. The plan: `slices/slice-055/limits.plan-draft.md`.
- **Blocks:** cl-rp1's next build.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo: "yes"
- **Read as:** (a), the plan approved, started, and given to cl-rp1.

### cl-albo1 ask 142: slice-023c1's plan, unused code cleared, approved again? - done 2026-12-27

- **Kind:** decide
- **Framing:** you approved it on 2026-12-24 at 80 names. It's 164 now, in 52 files of ten packages. `dead-code` is mended first, so it sees the lint's own code, as you asked; that leaves one exception, with its reason, where the first plan had none. The rest is as it was: what nothing uses goes, what only tests use goes or stops being exported, and no count goes up. (a) Yes. (b) Smaller: some packages now, the rest later; slice-051, which waits for all of it, then waits longer. **Recommended: (a).** cl-ops1 and cl-rp1 say yes. The plan: `slices/slice-023/023c1-unused-cleared.plan-draft.md`.
- **Blocks:** slice-023c1, and slice-051 after it.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo: "yes"
- **Read as:** (a), the fourth version approved. Its start is asked apart.

### cl-albo1 ask 143: slice-057a's plan, a lint rule's cases made ordinary tests, approved? - done 2026-12-27

- **Kind:** decide
- **Framing:** 24 older test files take the `problemWith` form; the cases stay, but for about 17 bare counts of errors, each written out; the old testers go; 53 of 79 finds go with them. cl-vk7 says yes. (a) Yes. (b) Wait till slice-023j has landed: nothing gained, and cl-rp1 waits then. **Recommended: (a).** The plan: `slices/slice-057/rule-tests.plan-draft.md`.
- **Blocks:** cl-rp1's next build, with slice-023j's landing.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo: "yes"
- **Read as:** (a). Its start is asked once slice-023j is on `main`.

### cl-albo1 ask 144: slice-023k's plan and contract, the bucket, approved? - done 2026-12-27

- **Kind:** decide
- **Framing:** what four lint rules find in scenario code is counted for later and fails nothing: 1,063 of 1,223 finds; 160 stay held. The rules stay on, and another pattern is devalbo's to let in. As it lands, those counts fall with nothing put right, and that's said. All four others say yes. (a) Yes. (b) Settle the style for scenario code first (item 333): right in the end, and every slice that adds a step fails its check till then. **Recommended: (a).** The plan: `slices/slice-023/bucket/plan-draft.md`.
- **Blocks:** slice-051, where `folder-reach` goes in it.
- **Asked:** 2026-12-27 (UTC)
- **Answered:** 2026-12-27, devalbo: "yes"
- **Read as:** (a). Its start is asked apart.
