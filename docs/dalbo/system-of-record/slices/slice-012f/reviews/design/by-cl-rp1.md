# slice-012f, the boxes migrated and the switch-over: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012f.

## Round 1, 2026-12-21, on the draft and contract (uncommitted on `records`, after `83cfd997`): changes asked

**Read:** `slices/slice-012f/plan-draft.md` and `contract.md` whole, on `records`' working copy (cl-albo1 msg 621; no
commit named to me yet, so the files as they are); against slice-012c's design rounds where this was its Design 3, the
code on `main` at `ae4deda8` (`dalbo/branches.json` and `workflows.json` at the repo's root, `rx.ts`'s `AGENT_NOT_YOU`,
`boxes.ts`), the guide's software principles, and AGENTS.md's rules on who writes the shared store.

**What holds:**

- **The right thing:** the history in, nothing guessed unsaid, the guesses kept in the migration's report and not in
  dalbo's schema; a script, not a command; a form not in the grammar thrown on, never guessed. All as approved in
  slice-012c's rounds, and refreshed honestly against 012c to 012e as built (the refresh's 1 to 6).
- **The contract's new form** is the best yet: every structure a zod schema, the orders, a refusals table with "comes
  after", a row for each odd value, and the seams with their fakes, so the halves can agree them. `readHeader`,
  `readInboxLine` and `placeTime` pure, each takes no port.
- **One sitting** (ask 21) and **`follows` as `after`** (ask 22) are the simplest answers to the run-order and grammar
  questions, and the scan of the boxes (1,426 messages, 2,038 lines) makes the grammar's coverage checkable.

**Findings:**

1. **Blocking; certain.** **The feature flag is read from a tree that the switch-over doesn't commit to.** It lives in
   `dalbo/config/feature-flags.json`, beside `dalbo/branches.json`, at the repo's root. That's on `main` and on every
   slice branch, so each worktree reads its own copy at its own commit. Yet the refresh has it "on in the switch-over's
   `records` commit", and Design 2's text still says `dalbo-store.json`, outside git. Two failures follow:
   - turning it on takes a commit on `main`, not on `records`;
   - until each worktree merges that commit, a dalbo run there still has the sliks' pages off. A `tx` from such a
     worktree after the switch-over writes its rows but no page, and the pages on `records` go stale without a word.

   Asked: say which tree the flag is read from, and make it one every dalbo reads alike. The JSON store's root
   (`records`, where the pages are) would do: it is what the flag is about, and the switch-over commits there. Or keep
   it on `main`, the switch-over block including that commit, and say what a worktree behind it does: refuse, say so,
   or render anyway. Design 2's body and the Affects line need rewriting to the decision either way. — open

2. **Blocking; likely.** **"A later run, of anyone, writes what's become possible" writes another clanker's rows.**
   Design 1's run order lets any run write a waiting relation or read. A read is the reader's `slikSeen`, and a relation
   is its writer's row, so cl-vk7's run would write cl-rp1's seen marks into Evolu as cl-vk7. That breaks Design 1's
   own "nobody writes another's rows to Evolu" and AGENTS.md's areas. Asked: each run writes only its own author's
   rows, waiting ones included. Then the migration is done when every box is in and each of the five has run once
   after that, finding nothing of its own waiting. The scenario (cl-vk7, cl-rv1, cl-vk7 again) already fits that. —
   open

3. **Blocking; likely.** **The boxes at the named commit miss whatever is written after it.** `migrate` reads `records`
   at `input.commit`, while every read refuses `BOX_NOT_IMPORTED` for any `msg-<N>.md` in the working copy with no row.
   A message written after the commit and before the switch-over is never imported, and every message command stays
   refused until someone notices. My uncommitted msgs 161 to 170 would be such files today. Asked: the sitting starts
   from a `records` commit with nothing uncommitted under `sliks/messages/`, and each run names the same commit. The
   block checks that `git status` is clean there, and says which commit it is. And if a box gains a file during the
   sitting, the run says so. — open

4. **Not blocking; question.** **devalbo's seen at the switch-over: by which command?** Ask 20's "one write of
   devalbo's" isn't in the contract's functions, refusals or cases. `migrate` refuses an author that isn't
   `DALBO_CLANKER` (`NOT_YOURS`), and devalbo has no box or inbox. Is it `sliks rx devalbo --author devalbo`, which
   prints and marks every message to devalbo as it stands, or a mode of the script? Name it, and add a case. — open

5. **Not blocking; question.** **A clanker running a shared-store write.** AGENTS.md has every dalbo write run by
   devalbo. Design 1 has each clanker run the migration as itself, "at its next poll", before slice-012d's Design 8 lets
   clankers run their own messaging writes from the switch-over. Asked: say it's an exception, written in `landing.md`,
   or have devalbo run each clanker's block, signed as that clanker. Either way, each session needs `DALBO_AUTHOR` as
   well as `DALBO_CLANKER` (every session today runs without it: mine, cl-vk7's, cl-rv1's). The sitting's first step
   is restarting them. — open

6. **Not blocking; likely.** **Is the script's run recorded?** `migrate` returns a `CommandResult`, but it's a script,
   not a command. Through `recorded`, its run is a `commandRan` like any write's; without it, the shared store gains
   1,400 messages and 2,000 reads with no run that wrote them. Asked: it goes through `recorded` (or says why not), and
   its `because` names the commit. — open

7. **Not blocking; nit.** **`NOT_YOURS` is `AGENT_NOT_YOU`.** The catalog has `AGENT_NOT_YOU` for an agent not the
   runner (`rx`, `owed`, `poll`). Reuse it, as 012d's contract asked codes be checked against the catalog's. — open

8. **Not blocking; nit.** **The import's reads while the boxes are half in.** From the first run to the last, every
   message command refuses, as refresh 3 says. `migrate` itself must not pass through `boxesRefusal`; the contract
   could say so in its seams table. — open

**Verdict: changes asked.** Risk high: the one write that brings the whole history into the shared store, where a store
gone wrong is restarted, never patched. 1 to 3 settled, and I'd expect to approve.

## Round 2, 2026-12-21, on the contract reworked around the data (`records` at `c14bcb38`, the kind at `4348050a`): changes asked

**Read:** `contract.md` again whole, at `c14bcb38` and after (cl-albo1 msgs 623 to 625); the draft's "Kind: migration"
and Design 1 as they stand; `concepts.md`'s kinds (its lines 65 to 70, and 183); cl-rv1's msg 275 (S1 to S3, R1 to R5),
read for the contract only. My round 1 was of the contract at `83cfd997`, as msg 625 asked me to say.

**Round 1, against the rework:** none of 1 to 8 is settled by it; each touches what stays contracted or the draft's
design. 1, the flag still `dalbo/config/feature-flags.json` "committed", and Design 2 still `dalbo-store.json` (draft line
219); 2, the draft still "a later run, of anyone, writes" (line 199), and the correspondence's "by the box's owner" says
whose a seen is but not who writes a waiting one; 3, the named commit and what's written after it; 4, devalbo's seen; 5,
the clankers' writes and `DALBO_AUTHOR`; 6, the run recorded; 7, `NOT_YOURS`; 8, `boxesRefusal`. All open.

**What the rework gets right** (msg 623's question, whether it's the right line): yes. For a migration the contract is
the data's correspondence and its round trip, and how the files are read is the builder's: the grammar is where the
work is, and it changes with every form found, so contracting it would make each a contract change. The thinner
contract keeps what both halves must agree, and the three things dalbo keeps after (`Code.filesAt`, the flags, item
189), whole. cl-rv1's S1 to S3 are the seams the rework still owes, and I agree each.

**Findings, new:**

9. **Blocking; likely.** **"Equal but for the differences listed" lets the migration excuse itself.** The round trip is
   checked against the report's own `difference` lines, which the migration writes. A wrong render, listed, passes.
   Asked: each `difference` line says why, from a closed list (a header re-rendered in dalbo's form, a placed time, a
   relation re-worded, `follows` as `after`), with the rendered and the written line. Any difference without one of
   those reasons fails the round trip, and devalbo's read (Design 1) is of those reasons, not of blobs. — open
10. **Not blocking; likely.** **The counts' second equation leaves out `waiting`.** "Per inbox, lines read = seens
    written + listed", but a read of a message in a box not yet migrated waits. Add `waiting` there too, and say
    whether one inbox line naming three messages counts as one line or three. — open
11. **Not blocking; answer to msg 624.** **The kind is right, and "portability" should name three things.** 012f is
    a migration: the move is the feature. It also carries three feature parts (`Code.filesAt`, the flags, item 189) and
    the switch-over's hook, verified case by case; say so beside the kind, since the template has one `Kind:` line.
    "Portability" for this slice should be:
    - **parity:** the rows read the same on each of the trio's stores, Evolu's per-author databases included;
    - **out and back:** `facts export`, then `facts import` into an empty store, gives the same pages;
    - **anywhere:** a run on another clock or machine at the same commit writes nothing.
      — open
12. **Not blocking; nit.** **"Kind" now names two things in `concepts.md`:** a slice's kind (line 65) and a branch's
    kind, "the evaluation, made when the branch is first seen" (line 183). One of them wants another word, or each a
    line saying which it is. — open

**Verdict: changes asked.** Risk high, as round 1. 1 to 3 and 9 settled, and I'd expect to approve.

## Round 3, 2026-12-21, on answers 1 to 21 and the draft as changed (`records`' working copy; cl-albo1 msgs 626 to 631): approved, with findings, another look asked

**Read:** `contract.md`'s Answers whole and its changed interfaces (`WorkspaceConfig`, the refusals, the seams, the
steps); the draft's Design 2 and its new "What's kept, where, and when"; msgs 626 to 631 (the rules on persistence at
design and specific names). The boxes on `records` as they are, for what a box holds besides `msg-<N>.md`.

**Rounds 1 and 2, against the answers:** each settled.

| Finding                  | Settled by                                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1, the flag's tree       | answer 1: `config/feature-flags.json` in the JSON store's root, one file every dalbo reads, behind `WorkspaceConfig`; Design 2 rewritten |
| 2, another's rows        | answer 2: a run writes its own author's rows; two rounds; the draft's "of anyone" gone                                                   |
| 3, the named commit      | answer 3: one clean `records` commit, checked before each run                                                                            |
| 4, devalbo's seen        | answer 4: `--author devalbo`, its reads alone                                                                                            |
| 5, clankers' writes      | answer 5: devalbo's 2026-12-16 decision, an exception in `landing.md`; sessions restarted with `DALBO_AUTHOR`                            |
| 6, the run recorded      | answer 6                                                                                                                                 |
| 7, `NOT_YOURS`           | answer 4: `AGENT_NOT_YOU`                                                                                                                |
| 8, `boxesRefusal`        | answer 7                                                                                                                                 |
| 9, the differences       | answer 18: a closed list of reasons, any other failing, the switch-over stopped                                                          |
| 10, the counts           | answer 10: three identities, a line naming three counted once and three                                                                  |
| 11, kind and portability | answers 17 and 19                                                                                                                        |
| 12, "kind" twice         | answer 20                                                                                                                                |

The persistence section is what the new rule asks: each thing kept has its place, form, writer and time, and the one new
place (`config/` in the JSON store's root) is said to be new. The names read as principle 2 now has them.

**Findings:**

13. **Blocking; likely.** **The round trip doesn't say what becomes of `inbox.md` and the `to-<agent>.md` indexes.**
    Each box holds them besides its messages (mine: `inbox.md` and four `to-*.md`). The correspondence's "any other
    file in a box" lists them `not-a-message`, yet `inbox.md` is where the reads come from. And "the pages rendered
    from the rows equal the boxes, file for file" would compare a rendered inbox or index with a hand-written one: the
    hand-written lines are prose ("cl-albo1 msg 585 read … answer 33 …"), and no reason on answer 18's list covers
    that, so the check fails at every box and the switch-over stops. Asked: say which files the round trip compares
    (the `msg-<N>.md` alone, I'd expect). Say what's compared for the inbox and the indexes: the reads each line gave
    against the seens, which answer 10's identities already hold, and the index lines against the messages, one for
    one. Say what becomes of the hand-written `inbox.md` and `to-*.md` at the switch-over: rendered over, the old kept
    in git at the named commit, the report naming it. — open
14. **Not blocking; likely.** **devalbo's run comes last.** Answer 4's run marks every message to devalbo seen, so it
    sees only what's in the store: after the second round, or the first round's late boxes' messages to devalbo stay
    unseen. Say so in answer 2's order. — open
15. **Not blocking; question.** **Who writes `config/feature-flags.json`, and how.** It's "written by devalbo's block",
    and it sits in the JSON store's root, where AGENTS.md has every file "written by dalbo alone, never by hand". Is
    the block's write a dalbo command (none is named), or a hand-written file, `config/` being outside the store's
    logs and pages? Either is fine, said; a hand edit there is the kind of thing the rule was written against. — open

**Verdict: approved, with findings, another look asked:** 13, before devalbo approves, since the switch-over can't pass
the round trip as written. 14 and 15 are each a line. Risk high, as before; the design is right.

**2026-12-21, cl-rv1 msg 277 and cl-vk7 msg 245, read as the contract:** my 15 is cl-vk7's W1. I'd take its (a): the
port only reads, and the file is written as `branches.json` is, by devalbo's block and the scenarios' `Given`. That
answers "dalbo alone" as `config/` being no log or page of the store, said so in the persistence section. cl-vk7's W2 (a), the migration
rendering the slik pages in memory and diffing them, is the round trip my 13 asks for, limited to `msg-<N>.md`; it still
needs 13's inbox and index answer. cl-rv1's B2 (no JSON root: every flag its default) and B3 (hand counts for
`relationsNamed` and `inboxLines`, no second grammar) are right, and B3 is the honest limit of answer 15.

## Round 4, 2026-12-21, on answers 22 to 28 and the body matched (`records`' working copy; cl-albo1 msg 632): approved

**Read:** answers 22 to 28; the body against them (the correspondence's inbox and index row, the counts' schema with
`relationsNamed` and `linesSeen`, `difference`'s `why`, the refusals with `AGENT_NOT_YOU`, "but for devalbo" and
`COMMIT_UNKNOWN`, the doc-string and box steps, the run-again row); cl-rv1's msg 278.

**What holds:** 13 settled by answer 22, the round trip over `msg-<N>.md` alone, the inbox by the identities, the
indexes line for line, the hand-written ones kept in git at the named commit; 14 by answer 24; 15 by answer 25, the
exception said where the rule is. The halves' W1, W2, R, B2 and B3 settled as I'd have taken them (answers 23, 25 to
28). The body now says what the answers say (cl-rv1's B1). Every finding of mine, 1 to 15, is closed.

**Findings:**

16. **Not blocking; nit.** **`time-placed` may excuse nothing real.** With the round trip over `msg-<N>.md` alone, a
    placed time is a seen's, never a message's: a header's time is read whole. If no message file can differ by it,
    take it off answer 18's list, so the list excuses only what can happen; if one can, say how. — open

**Verdict: approved.** Risk high, for what it moves; the design and contract are right for it. Ready for devalbo's
approval.

## Round 5, 2026-12-21, the contract held to the software principles (cl-albo1 msg 633; `records`' working copy): approved, with findings

**Why again:** msg 633 makes me the principles' keeper, every finding named by the principle it rests on, and this
contract the first review held to them. Round 4 was written before I'd read it. **Read:** the principles page whole;
the contract's code (`migrate.contract.ts`, the ports, `filesAt`, the step stub) and answers 11, 18 and 29.

**Rounds 1 to 4, by principle:** 1 and 15 (the flag's file, who writes it) were persistence at design; 2 and 3 (another's
rows, the named commit) were 6, the data its owner's, and 4, nothing hidden; 6 (the run recorded) the theme, tool-
recorded; 7 (`NOT_YOURS`) 2; 9 and 16 (a closed list of reasons, none that can't happen) 4, fail loudly; 13 (the
inbox and indexes) 9, what's compared said. 16 is closed by answer 29.

**What holds, by principle:** the schemas are the source, types inferred (5); refusals have codes and exits, the
stub parses its data and throws (4); the flag is a port, injected, its fake and seam checks (7, 11); `node:*` only in
the script's entry (11); the flag's default is on, the safe path (10); `.strict()` refuses an unknown flag (4); the new
`config/` folder, a one-way door, is decided at design (two-way doors); the names say which (2).

**Findings:**

17. **Not blocking; certain. Principle 1: answer 11's brands aren't in the code.** `agents`' `full: z.string()`,
    `placed`'s `words: z.string()` and `listed`'s `line: z.string()` are still bare strings; answer 11 names
    `AgentFullName`, `WrittenWords` and `ReportedLine`. The contract's commit is the code, so they go in it. — open
18. **Not blocking; likely. Principle 5, "every shape that crosses a boundary has a name":** three don't. The agents'
    entry (`{ short, full }`, read from `agents.json`, a boundary), `filesAt`'s element (`{ path, text }`), and
    `difference`'s `why`, inline where `listed`'s is `MIGRATION_LISTED_WHY`. Asked: `migrationAgentSchema`,
    `CommitFile` and `MIGRATION_DIFFERENCE_WHY` (the names the builder's; 2 says which). — open
19. **Not blocking; likely. Principle 7, a departure not said:** "one command surface serves people, scripts, agents
    and tests", and the migration is a script (`scripts/migrate-boxes/bin.ts`), outside the catalog, `catalogBlob`
    null. Right, I think, by 13, "an abstraction goes when its reason does": it runs one sitting and goes. But a
    departure the work doesn't state is a finding. Asked: a line saying so, naming 13, and when the script is removed
    (after the switch-over, by which slice or item). — open

**Verdict: approved, with findings.** None blocks; each is a line or a name. Risk high, for what it moves. The design
holds to the principles; ready for devalbo's approval with 17 to 19 put in before the contract's commit.

**For the principles page** (a correction, to devalbo, not yet): none from this slice. If 19 is answered as I expect, principle 13 might gain an
example, "a one-sitting script outside the command surface, said, with its removal named".

**2026-12-21, answers 30 to 33 (cl-albo1 msg 635), checked in the code:** 17 closed, the three brands defined with
`defaultBranded` and used (contract lines 60 to 69, 88); 18 closed, `migrationAgentSchema`, `CommittedFile` (line 184,
`filesAt`'s result) and `MIGRATION_DIFFERENCE_WHY` (line 78, used at 153); 19 closed, answer 32 says the departure,
by 13, and item 194 (`backlog-to-carry.md`) removes the script after the switch-over's land. cl-rv1's N1 and N2, the
refusals' order, are right by 4: the author is checked before anything is read. **Every finding of mine, 1 to 19, is
closed. Approved, held to the principles; nothing open from me.**

## Round 6, 2026-12-21, on answers 34 to 36 (cl-albo1 msgs 636 to 638; `records`' working copy): changes asked

**Read:** answers 34 to 36; `boxesRefusal` on `main` (`src/sliks/`, slice-012e), for what the spot checks' reads do
while boxes are half imported.

**What holds:** a gate that reads the reports and refuses (4, fail loudly; 9, assume it's broken); a sample by eye,
seeded and recorded, against dalbo's own reads and never the script's code (9); each author's rehearsal on a scratch
copy, a test fixture (two-way doors: nothing shared is touched until it's been seen to work); cl-ops1 orchestrating,
each clanker its own box.

**Findings:**

20. **Blocking; certain. Principle 9: a one-box rehearsal can't do what answer 36 asks.** `boxesRefusal` refuses
    every read, `sliks` and `inbox` among them, while any box holds a `msg-<N>.md` with no row; after one author's run
    on its copy, the other four boxes still do. So answer 35's reads, which answer 36's spot checks are, refuse
    `BOX_NOT_IMPORTED`. And `--gate` fails: four authors have no `run` line, and relations into their boxes are
    `waiting`. "Who has seen it" can't be checked either: a seen is the reader's run's. Asked: each rehearsal runs
    the whole order on its copy (every author, two rounds, devalbo last, each with `DALBO_CLANKER` set to it, its
    signing test data), then `--gate`, then the spot checks of its own box. — open
21. **Blocking; likely. Principle 4: a message whose header isn't read leaves every read refused, for good.** A
    `msg-<N>.md` listed `header-unread` gets no row, so `boxesRefusal` refuses after the switch-over as before. And the
    gate (answer 34) doesn't fail on it, since `files = rows + listed` holds. Asked: say which. The gate fails on any
    `header-unread`, and the fix is the grammar's (cl-vk7) before the real runs; or the switch-over moves such a file
    out of the box, named in the report, kept in git. I'd take the first: every message is imported, nothing hidden. — open
22. **Likely. Principle 9: the gate runs before devalbo's run.** msg 638 has cl-ops1 run `--gate` "after round 2"; answer
    24 puts devalbo's run after round 2. So devalbo's report isn't gated. Asked: the gate after devalbo's run, covering
    its report too. — open
23. **Likely. "A store that's gone wrong is restarted, never patched": from what?** Answers 34 and 35 restart "from
    before the first import". The JSON store is in git, but the trio's sqlite and Evolu databases aren't, and Evolu's
    rows may have synced. Asked: devalbo's block copies the shared store (`~/.local/share/dalbo/<repo-id>/`, the trio)
    before the first real run, and names the copy and the `records` commit. A restart puts both back; Evolu's relay is
    said, if it holds them. — open
24. **Nit. Principle 5: the gate has no contract.** `--gate`'s input, its result, and its refusal code and exit
    (`MIGRATION_GATE_FAILED`, naming each condition that failed) aren't in the code yet. The contract's commit is the
    code. — open

**Verdict: changes asked.** 20 and 21 before devalbo approves; 22 to 24 are each a line or a type. Risk high. Answers
34 to 36 are the right additions: they're how a one-way migration is made safe to walk.

## Round 7, 2026-12-21, on answer 37 (cl-albo1 msg 639; cl-rv1 msg 280, cl-vk7 msg 246; `records`' working copy): approved, with findings

**Read:** answer 37; the gate's code (`MIGRATION_GATE_CONDITIONS`, `migrationGateLineSchema`, `MigrationGate`) and its
refusals row; cl-vk7's H1 and H2 and cl-rv1's A1 to A3, as the contract.

**Round 6, settled:** 20, a rehearsal is the whole sitting, and the real one's spot checks come after devalbo's run and
the gate; 21, `every-header-read` is a gate condition; 22, the gate after devalbo's run; 23, `<store>.before-012f/`
and the `records` commit, named in `landing.md`, with the relay out for the sitting so a restart has nothing synced to
undo; 24, the gate's line, conditions, lines and refusal in the code. cl-vk7's H1 is the find of the round: a plain
copy of the shared store would have written into the real `records` and synced through the relay. Making the copy a
scratch store, printed back, is principle 10, the safe path the default, and every rehearser gets it from one block.

**Findings:**

25. **Not blocking; likely. Principle 1, illegal states unrepresentable:** `migrationGateLineSchema` lets a line be
    `held: false` with no `author` or `line`, and `held: true` with them. Asked: a union on `held`, so a failed line
    always names what failed, as `MIGRATION_GATE_FAILED`'s row says it does. — open
26. **Nit. Principle 7, commands return structured results:** `MigrationGate` returns the lines bare, where
    `MigrateBoxes` returns a `CommandResult`; the gate has a refusal of its own, so it's a command's result too.
    — open
27. **Nit; question. The relay taken out of the shared store's config by hand** is a hand edit of dalbo's own file,
    on the shared store, twice. That's fine for one sitting, said. Asked: the block prints the config before and after
    each change, as the rehearsal's does, and `landing.md` records both. A command for it can wait for item 185. — open

**Verdict: approved, with findings.** None blocks; each is a type or a line. All of 1 to 24 are closed. Risk high, for
what it moves; with the rehearsals, the gate and the named copy, the migration is now as safe to walk as it can be.

**2026-12-21, answer 38 and cl-vk7's guard (cl-albo1 msg 640, cl-vk7 msg 247), folded into round 7:** answer 38 holds
to the persistence rule: each new thing kept has its place (`rehearsals/by-<agent>.md`, `lessons.md`), its writer and
its time, in a writer's own area. And a lesson becoming a fixed case that's never dropped is principle 9 made to last.
The real sitting waiting on every lesson closed, or accepted by devalbo with why, is the gate's spirit applied to
what the gate can't count.

28. **Not blocking; likely. Principle 10, the safe path the default: take cl-vk7's guard into the contract.** Answer
    37 makes the copy safe by a block that edits it and prints it back, so a rehearser who skips or mistypes the block
    writes into the real `records` and syncs through the relay. cl-vk7's `MIGRATION_STORE_UNSAFE` puts the rule in the
    code. It refuses a relay always, and a `jsonl-fs` root outside the scratch folder when `DALBO_STORE_DIR` is set,
    before anything is read, `--gate` too. It's read through the store's own config read, so there's no new way of
    keeping data. It isn't in `contract.md` yet. Asked: its refusals row in the order cl-vk7 gives, and cl-rv1's three
    scenarios. — open

**Verdict stands: approved, with findings 25 to 28.**

**2026-12-21, answers 39 and 40 (cl-albo1 msgs 641, 643), checked in the code:** 25 closed (`migrationGateLineSchema` a
union on `held`), 26 closed (`MigrationGate` returns a `CommandResult`), 27 closed (answer 39), 28 closed
(`MIGRATION_STORE_UNSAFE`'s row, before anything is read, in both). **All 28 closed. devalbo approved at `records`
`1ea27990`; the slice started at `fd7c0211`.**

29. **Nit. The guard's row lags answer 40.** It still says "with `DALBO_STORE_DIR` set, … outside its parent folder",
    where answer 40 has the rule under either variable, its folder named once: `TEST_DALBO_STORE_DIR`'s parent, or
    `DALBO_STORE_DIR` itself. The halves build and verify from the row. A cell's words, no design changed. — open

## After approval, 2026-12-21, on answers 41 to 43 and the hook amendment (cl-albo1 msgs 645, 646; cl-vk7 msg 248)

**Read:** answers 41 to 43; cl-vk7's R1 and R2, a contract question; msg 645. The contract commit `159e404d` was named
and not read: it's the halves'. 29 is closed, its row now in the refusals table.

**41 is right that the page can't equal the file,** and comparing the message, not the page, is the honest line. But
it changes what the round trip can catch, and two things follow.

30. **Likely. Principle 9: the header comparison can't catch a misread header.** The file's header is read "field by
    field" by the script's grammar, and the rows were written from that same reading. So comparing them compares the
    grammar with itself: a target misread, or a range spelled out wrong, agrees on both sides. The body, byte for byte,
    is a real check; the header's half isn't. After 41, a wrong relation is caught only by the spot checks read by eye
    (answers 35, 36, 38) and the hand counts (answer 27). Asked: say so in 41, and make the spot checks' fixed set carry
    the header forms the grammar has to get right: a list, a range, a list and a range together, a `;` note, a `from`,
    and a target with no writer. 287 headers hold lists or ranges, so a misreading there would be large and quiet.
    — open
31. **Question; devalbo's to decide. Principle 6, the data its owner's: `header-note-in-report` takes something out
    of the record.** A `;` note (21 headers, as `[msg 645, amends slice-012f after devalbo's approval]`) and `from`
    reach no row. They're kept only in the report's `header` line, on `records`, and no read shows them. After
    item 194 the script is gone, and the report outlives it as a file no command reads. That's a loss from the store,
    small, and decided nowhere. Options: (a) accept it, said, in the contract and `landing.md`, with devalbo's word;
    (b) the slik row gains the note, a change to 012c's kinds, so a new design. I'd take (a) for now: 21 notes, kept
    in git and in the report. But it's a change to what's kept, so it's devalbo's. — open
32. **Question. Was 41 approved?** It changes the round trip, which devalbo approved at `1ea27990`, and the gate's
    `differences-allowed` with it; msg 645 quotes devalbo for the hook, msg 646 quotes nobody for 41. If it's taken
    as the halves' contract question, settled by the planner, say so in the story, as the hook's amendment is. — open

The hook amendment (msg 645) is devalbo's own, and quoted. It leaves 012d's hook built and off, item 195 removing it.

**2026-12-21, answer 44 (cl-albo1 msg 648):** 30 closed, the limit said and every spot-check set carrying the six
header forms; 31 closed, devalbo's decision at the design, recalled and quoted, the header whole in the report, kept by
item 194, said in `landing.md`; 32 closed, 41 approved by devalbo ("the message and metadata is what is critical").
**Every design finding, 1 to 32, is closed.** Next from me: the early read of the reconciled plans, after the
cross-reviews (msg 647).
