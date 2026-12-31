# devalbo's backlog: cl-rp1's asks

[Backlogs](../README.md)' form. Open first. Only cl-rp1 writes here.

Written down on 2026-12-15 at 18:45 UTC, once AGENTS.md asked for it (`406e280`, through cl-albo1 msg 361). Asks 1 to 3
were asked earlier the same day in my landing reviews, and answered before this file existed. They're here closed, with
the answers quoted.

### cl-rp1 ask 1: slice-012b carries `1c76aeb`, a commit its plan doesn't name: land it with the slice? - done 2026-12-15 17:37 UTC

- **Kind:** decide.
- **Why:** slice-012b's landing. The commit holds AGENTS.md's "Read your own", the template's closeout after the land,
  backlog items 95 to 99 and the plan's step 0.
- **How:** read the framing; answer with an option.
- **Outcome:** the commit lands with slice-012b or is taken off its branch, and `landing.md` says which.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 17:30 UTC, my landing review of slice-012b at `4e0aa36`, finding 2 (cl-rp1 msg 80).
- **Framing:** the words were already approved by you, but the plan doesn't name the commit. The options were to land it
  with a line in `landing.md`, which costs nothing, or to take it off the branch and land it separately, which costs a
  rebuilt head and the reviews again. I recommended landing it with a line.
- **Blocks:** nothing; it didn't hold the landing.
- **Answered:** "1, then bring it up at retro", 1 being "land it with 012b" (devalbo, 2026-12-15, through cl-albo1 msg 351).

### cl-rp1 ask 2: slice-017 carries `e2ab35e`, a commit its plan doesn't name: the same answer as slice-012b's? - done 2026-12-15 18:17 UTC

- **Kind:** decide.
- **Why:** slice-017's landing. The commit holds AGENTS.md's "Ask dalbo about your work before you act on it".
- **How:** read the framing; answer yes, or otherwise.
- **Outcome:** `landing.md` says it lands with slice-017, or it's taken off the branch.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 18:08 UTC, my landing review of slice-017 at `d1a1c76`, finding 2 (cl-rp1 msg 82).
- **Framing:** it's the same case as ask 1. `landing.md` named it already, but the plan didn't. I recommended the same
  answer.
- **Blocks:** nothing; it didn't hold the landing.
- **Answered:** "Land it, take it to retro" (devalbo, 2026-12-15, through cl-albo1 msg 358).

### cl-rp1 ask 3: slice-017's folder ratchet doesn't keep a shrink: should a shrink lower its row? - done 2026-12-15 18:17 UTC

- **Kind:** decide.
- **Why:** a listed folder regrouped from 23 entries to 15 could grow back to 23 and pass. bfg's ratchet at `7ce6e0d` is
  the same.
- **How:** read the framing; answer yes or no, and when.
- **Outcome:** the check either fails a listed folder below its row until the row is lowered, or stays as bfg's.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 18:08 UTC, my landing review of slice-017 at `d1a1c76`, finding 3 (cl-rp1 msg 82).
- **Framing:** keeping bfg's rule costs nothing now, but a regrouping can be undone unseen. Lowering the row costs a
  change to `check.ts` with a test, and a line in the list each time a folder shrinks. I asked whether it should be a
  backlog item, without recommending either way.
- **Blocks:** nothing at the time; your answer moved slice-017's head, so its reviews are asked again.
- **Answered:** "yes, shrinks should lower their row" (devalbo, through cl-ops1 msg 112), and "Yes, in slice-017 now"
  (through cl-albo1 msg 358).

### cl-rp1 ask 4: slice-012a keeps an agent-valued option's value in a command not read, whatever it is: fix how? - done 2026-12-15 20:48 UTC

- **Kind:** decide.
- **Why:** slice-012a's landing. A token or `ws://u:p@h:9/` given to `--owner` in a mistyped command is kept in its row.
- **How:** read the framing; answer with an option.
- **Outcome:** the leak is closed before the land, and the plan says how.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 20:45 UTC, my landing review of slice-012a at `b76bc42`, finding 1 (cl-rp1 msg 86), and in this
  session after you asked whether it means parsing the values as branded values.
- **Framing:** the one-line fix checks `agentNameSchema` for the three agent-valued options alone. The design change is
  that any option's value in a command not read is kept only when it parses through that option's own branded schema, so
  the hand-kept list goes. The design change costs an amendment from the planner, a take-back and a review of the change.
  I recommended the brand rule.
- **Blocks:** slice-012a's land.
- **Answered:** "we should probably go back and rework this in to the slice" (devalbo, 2026-12-15).

### cl-rp1 ask 5: my soul's lines for the closeout and retro, the review that runs, and my worktree: which words? - done 2026-12-20 16:18 UTC

- **Kind:** decide.
- **Why:** cl-albo1 msg 465 makes closeouts and retros the plan reviewer's from slice-012c on, and says my soul's words
  are devalbo's to change. Reading the soul for that line, two more were out of step: its coverage line against
  reviews.md's "A reviewer runs as well as reads" (2026-12-20), and its worktree block against what I did this session.
- **How:** devalbo asked me to ask ("ask me about soul line"); three questions, each with options.
- **Outcome:** the soul's words, given to devalbo for its writer.
- **Done when:** your answers, quoted here.
- **Asked:** 2026-12-20 16:16 UTC, in my session.
- **Framing:**
  1. The closeout and retro line: a full line with the steps, or a short line pointing to merging.md 5; either way
     `closeout.md` and `retro.md` added to my own areas. I recommended the full line.
  2. The soul's "a doubt about coverage is named as a test case for the verifier, never settled by a run by hand"
     (cl-rp1 msg 89, 2026-12-15) against reviews.md's newer rule: replace it, or keep both, the newer winning where they
     differ. I recommended replacing it.
  3. The soul's "I give devalbo the block for my own worktree", where at cl-ops1's word (msg 170: "Your worktree is
     yours to move") I moved `dalbo-mono-repo-rp1` myself, detached at `3922f33` and `6bed12a`, though AGENTS.md has a
     checkout as the maintainer's: I move my own, or I give the block and this session's was a slip. I recommended
     moving my own.
- **Blocks:** nothing; slice-012c's closeout is the first that needs 1.
- **Answered** (devalbo, 2026-12-20): 1, "Full line"; 2, "Keep both"; 3, "I move my own".

### cl-rp1 ask 6: slice-012c's R8 rewrites a `slikWritten`, changing its id: rewrite every row that points at it, or keep the old id? - done 2026-12-20 17:20 UTC

- **Kind:** decide.
- **Why:** my round 7 of slice-012c's design, point 21 (cl-rp1 msg 122). A fact's id is a hash of its type, author and
  fields, and a message's id is its `slikWritten`'s. R8 rewrites a `slikWritten` without `replacesSlikId`, so its id
  changes, and every row naming it (seen, addressed, answered, highlighted, labelled, replaced by) points at nothing.
- **How:** read the framing; answer with an option.
- **Outcome:** R8 built without losing a message's references.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-20 17:15 UTC, in round 7 and msg 122, to cl-albo1 for you.
- **Framing:**
  - **(a) Rewrite in order:** every row naming a changed id is rewritten too, each with its `migrated` label, the old ids
    mapped to the new in the migration's report. It keeps an id the hash of its row, which the stores and parity rely on.
    It costs more rows rewritten and more labels.
  - **(b) Keep the old id:** the rewritten row keeps its old id, no longer its hash, and `migrated` says so. Fewer rows
    change, but only safe if nothing works an id out again from a stored row; the builder would have to check.
  - I recommend (a).
- **Blocks:** R8's part of slice-012c's build (cl-vk7 is at part 4).
- **Answered:** "21 - do (a)" (devalbo, 2026-12-20, in my session); and of 22, the `migrated` label's time, "The old
  row's time".

### cl-rp1 ask 7: slice-027's retro, five proposals: which do you take? - done 2026-12-20 18:55 UTC

- **Kind:** decide.
- **Why:** slice-027's retro (`slices/slice-027/retro.md`), the first I've coordinated; a process change goes to you as a
  proposal, never straight into a rule (P15, merging.md 5, 2).
- **How:** take, change or leave each by number.
- **Outcome:** each taken one written into the guide or the backlog, quoted and dated.
- **Done when:** your answers, quoted here and in the retro.
- **Asked:** 2026-12-20, in the retro and cl-rp1 msg 125.
- **Framing:** 1, full checks taken in turns on one machine, or their timeouts given room (cl-ops1); 2, a review checks
  an "every task" claim against moon's resolved tasks (cl-rv1); 3, a dependency slice's design names the guide's lines
  it changes (cl-albo1); 4, dalbo's Node check compares the whole version `.nvmrc` pins, not its major alone, since
  26.14.0 shells still run dalbo below the security release (mine); 5, a slice that adds a design change at the build
  gets a plan reviewer for it (mine). I'd take all five; 4 is the one with a security cost while it waits.
- **Blocks:** nothing; slice-027 is closed once the retro is committed.
- **Answered** (devalbo, 2026-12-20, in my session): 1, "backlog item as spike... i don't know that we need to
  coordinate by hand now", after "we do something along these lines in bfg monorepo"; 2 and 3, "Take it"; 4, "Backlog
  item, compare whole"; 5, only above low risk, "2 seems fine... as long as work can be checked afterwards, i think
  that outweighs "process" benefits". In the retro's last section.

### cl-rp1 ask 8: slice-012d's commands are a clanker's own writes (`sliks tx`, `label`, `rx`'s seen marks): may a clanker run them itself, from slice-012f's switch-over on? - answered 2026-12-20

- **Kind:** decide.
- **Why:** slice-012d's design review, round 1, point 7. AGENTS.md says "The maintainer runs every dalbo write"; your
  answer at its interview, "rx happens, has prompt about answering, and clanker uses that to trigger response", reads as
  the clanker running `label` itself, and `poll` writes a `slikSeen` for each new message.
- **How, the options:** (a) a clanker runs its own messaging writes (`sliks tx`, `label` on a message to it, `rx`'s
  seen marks), every other write still yours; AGENTS.md's rule names the exception. Cost: a rule changes, and a
  clanker's write isn't seen by you before it lands in the store. (b) every write still yours: `rx` prints, and you run
  the seen marks and each response. Cost: a poll is two runs, and the prompt's point, the clanker answering, is yours to
  type. **Mine: (a)**, from the switch-over on; until then the commands run only on scratch stores.
- **Outcome:** the design's Design 7 says which, and the docs line names AGENTS.md's change.
- **Done when:** your answer, quoted here and in the design.
- **Waits on it:** slice-012d's approval.
- **Asked:** 2026-12-20, in the review and cl-rp1 msg 130.
- **Answered** (devalbo, 2026-12-20, to cl-albo1; cl-albo1 msg 508): "(a) Yes, messaging writes". In slice-012d's
  Design 8.

### cl-rp1 ask 9: slice-029's retro proposals 1 to 4: take each, as a guide line or a backlog item, or not? - answered 2026-12-20

- **Kind:** decide.
- **Why:** slice-029's retro (`slices/slice-029/retro.md`), its proposals, P15: not rules until taken.
- **Framing:** 1, a design for a fault names its cause and every case sharing it, for a git hook every state git can be
  in (merge, cherry-pick, revert, rebase), a line in planning.md (all three peers' notes, apart); 2, a design's Affects
  lists the tests that hold each file it changes, found by grepping for its path, planning.md (cl-ops1); 3, a slice that
  raises a version floor lists in its land block the sessions it puts out and their restart, merging.md (cl-ops1,
  mine); 4, a printed line held only by `@e2e` scenarios isn't counted as proof, and a backlog item looks at what's held
  only by `@e2e` (cl-ops1). **Mine:** take all four; 1 is the one all three reached alone.
- **Done when:** your answers, quoted here and in the retro.
- **Blocks:** nothing; slice-029 is closed once the retro is committed.
- **Asked:** 2026-12-20, in the retro and cl-rp1 msg 132.
- **Answered** (devalbo, 2026-12-20, interviewed by cl-ops1; cl-ops1 msg 193): 1, "Take it"; 2, "it's a nice to have,
  but it might not be accurate or could get out of date", then "A suggestion, not a rule"; 3, "Take it"; 4, "Take
  both", the rule and the item. In the retro's last section.

### cl-rp1 ask 10: slice-012d's gaps the drawings showed (A, C to H): confirm my answers? And drawings for every slice? - answered 2026-12-20

- **Kind:** decide.
- **Why:** devalbo, 2026-12-20: "as part of this planning, we should have a flow diagram and state machine for these
  different interaction cases"; then "if these diagrams reveal gaps, we should resolve them". Drawn in my design review
  of slice-012d, round 3 (`slices/slice-012d/reviews/design/by-cl-rp1.md`); B is settled by 012c's code, a response
  changed and the latest standing, so declined then accepted owes again.
- **Mine, for each:** A, owed from seen, an unseen request under `## new`; C, an `re` by the reader ends the owing,
  seen or not; D, a replacing request owed from unseen, the old response not carried; E, refusals checked in a fixed
  order, the first named; F, `--asks --to nobody` refused, a new `ASKS_NOBODY`; G, an answer shown under both `rx`
  and `receipts` in a poll, as composed; H, `poll`'s seen marks once all four parts are printed.
- **And for every slice:** a design whose commands interact (messages, states, hand-offs) carries a state machine and
  a flow diagram, mermaid, its text and drawings agreeing: a line in planning.md, cl-albo1's to write. Mine: take it.
- **Done when:** your answers, quoted here and in slice-012d's plan.
- **Waits on it:** slice-012d's approval.
- **Asked:** 2026-12-20, in my session and cl-rp1 msg 134.
- **Answered** (devalbo, 2026-12-20, interviewed in my session): B, "One response, change by message"; C to D, replacing
  gone, "Supersedes only, no replace"; classes, "By --to's count", a group message "Never a request"; F, "Refuse,
  ASKS_NOBODY"; H, "After all four"; `--label`, "only the four"; a direct nit, "Yes, a request too"; drawings for every
  slice, "Yes, a planning.md rule". Each quoted whole in slice-012d's design review, round 3.

### cl-rp1 ask 11: `poll`'s exit with nothing to do: exit 3 (R13), 0 repurposed, or `--exit-code`? - closed

- **Kind:** decide.
- **Why:** my read of slice-012d's R13 (cl-rp1 msg 141): exit 3 for `NOTHING_NEW` meets three things on `main` that
  take any non-zero exit as failure: `recording/run.ts`'s `endingOf` keeps it `refused` (so it never moves `since`),
  `dalbo cmd` stops a block on it, and `pnpm dalbo` prints "ELIFECYCLE Command failed". devalbo asked: "should we
  have 0 mean "nothing to do" instead and repurpose other codes?"
- **The options:** (a) exit 3, as R13; (b) 0 "nothing to do" and 1 "news", as `diff`: the same three problems move to
  every poll with news, and a refused poll never moves `since`, so its news would repeat; (c) `poll` exits 0 whenever
  it's done, and `--exit-code`, asked for by a script or a hook, gives 0 for nothing to do and 1 for something, as
  `git diff --exit-code`. **Mine: (c)**: 0 stays "done" for every command, and only a caller asking for the code gets it.
- **Answered** (devalbo, 2026-12-20, in my session): "yes, write it up with --exit-code". In place of R13's exit 3;
  slice-012d's amendment, cl-albo1's to write.

### cl-rp1 ask 12: slice-012c's retro proposals 1 to 7: take each, as a guide line or a backlog item, or not? - closed

- **Kind:** decide.
- **Why:** slice-012c's retro (`slices/slice-012c/retro.md`), its proposals, P15: not rules until taken.
- **Framing:** 1, a backlog item for `dalbo handoff` to flag a plan whose design changed after the plan reviewer's last
  approved blob, above low risk (planning.md 1.3 missed three times in two slices: 012c's R7 and R10 to R12, 030's
  Design 2); 2, a half's hand-off runs the other half's checks on its own build in a scratch copy, building.md; 3, an
  ambiguous-step check in `pnpm check`; 4, a check's fault whose fix keeps its meaning is the reconciler's however
  many, building 2.3; 5, a slice that changes the stores' form rehearses its land on a scratch copy of the shared store
  and writes the migrations into `landing.md` at its hand-off, merging.md; 6, two Gherkin rules lines (a check new to a
  set run there alone and read to have run; quickpickle's `""` for an unmatched optional group); 7, an item for `slice
  set`'s advice naming `landed-on-parent` for a part's slice that lands on `main`. **Mine:** take all seven; 1 and 5
  most, 1 because the rule held by hand failed each time the build was waiting, 5 because the rehearsal found what no
  check could.
- **Done when:** your answers, quoted here and in the retro.
- **Blocks:** nothing; slice-012c is closed once the retro is committed.
- **Asked:** 2026-12-21, in the retro and cl-rp1 msg 148.
- **Answered** (devalbo, 2026-12-21, interviewed by cl-rp1): 1, "Routing + item", after asking why the designs changed and
  who found the gaps (the halves and third parties, never the designer); 2, dropped ("the errors will be there either
  way, won't they?"); 3, "@fails names its reason", after asking whether quickpickle flags it itself (it does, when a
  step runs); 4, "Take it"; 5, "Take it"; 6, "Take both"; 7, "Backlog item". In the retro's last section.

### cl-rp1 ask 13: slice-012d's retro proposals 1 to 8: take each, as a guide line or a backlog item, or not? - closed

- **Kind:** decide.
- **Why:** slice-012d's retro (`slices/slice-012d/retro.md`), its proposals, P15: not rules until taken.
- **Framing:** 1, the design template asks what a built part says before the slices it needs land, and the hand-off
  says what each built command answers on the shared store today (landing finding 1's lesson; three notes); 2, a
  contract answer that changes what a command prints changes the contract's examples too (31 failures of one cause);
  3, a contract row naming two places is two cases (F1); 4, a unit case of something read back from the store builds it
  as the store keeps it, never typed by hand (the withheld relay); 5, a timeout recurring under load is a finding at its
  second time, never "rides"; 6, the landing review runs no suite, the code by hand on a store copy (your words to me at
  this landing), in `review-briefs.md` and my soul; 7, a message's header time from `date -u` before writing (twice);
  8, an ask's options name the next slice's first steps when it's the same owner's and starts at once (ask 7).
  **Mine:** take all eight; 1 most, as the gap it names was the only finding that mattered and was there from the
  design; 2 to 4 are each one line; 6 is your own correction written down.
- **Done when:** your answers, quoted here and in the retro.
- **Blocks:** nothing; slice-012d is closed once the retro is committed.
- **Asked:** 2026-12-21, in the retro and cl-rp1 msg 167.
- **Answered** (devalbo, 2026-12-21, interviewed by cl-rp1): 1, "Table + one question", after asking "would better, more
  specific contract definitions have helped either from answering questions or being more specific to point at?"; 2,
  "Take it"; 3, "Take it"; 4, "yes, definitely, this is the point of interfaces and injecting the interface to the
  consumer!!!!"; 5, "Leave to item 184"; 6, the reviewer explores like a human reviewer, throwaway data and
  configurations, never re-running existing tests except to analyze specific behavior, and may add cases; 7 and 8 taken.
  In the retro's last section.

### cl-rp1 ask 14: slice-012e's retro proposals 1 to 7: take each, as a guide line or a backlog item, or not? - answered 2026-12-21

- **Kind:** decide.
- **Why:** slice-012e's retro (`slices/slice-012e/retro.md`), its proposals, P15: not rules until taken.
- **Framing:** 1, a contract's refusals table covers each option that takes an agent, with `--self`, `nobody` and a
  list, and gives the order of every list (F1, F2, answer 19 were all such rows unwritten); 2, a change to the
  catalog's shape is a contract change, decided at the design (twice from the build); 3, a sort over one write's rows
  needs its own key, and a case depending on an order runs several times on Evolu (F1); 4, a full check needs its
  worktree left alone (318 failures for nothing); 5, in zsh a command held in a variable isn't split, so dalbo is run
  with each option its own word, its output read line by line against the claim (three of us tripped); 6, the build's
  reconciler gives the parts' states as each half says done (the rows lagged at the hand-off); 7, the candidate's run
  shows its progress (an item already, msg 211). **Mine:** take all seven; 1 most, since every late change in the slice
  was such a row, and 5, since it cost a round each time.
- **Done when:** your answers, quoted here and in the retro.
- **Blocks:** nothing; slice-012e is closed once the retro is committed.
- **Asked:** 2026-12-21, in the retro and cl-rp1 msg 174.
- **Answered:** 2026-12-21, devalbo, by interview. Six taken as proposed, and 3 in his words:
  - 1, 2, 4, 5 and 6: "Take it".
  - 7: "Item enough", the item through cl-albo1's msg 211.
  - 3: "maybe we need to ask for a sort order or explicitly test to accommodate unsorted... hoping for a certain
    sorting is bad news". So no code or test relies on an order it didn't ask for: where order matters, a sort by a
    key of the rows' own; where it doesn't, the test compares without order.
  - The guide lines go to their writer, cl-albo1, in cl-rp1 msg 194. — closed

### cl-rp1 ask 15: who holds a worktree, and where each purpose branch is checked out? - answered 2026-12-21

- **Kind:** decide.
- **Why:** devalbo, 2026-12-21: "did we have some worktree confusion? do we need to be clearer about who owns a
  worktree or does the plan need to better coordinate collaborative worktrees?" Yes, twice:
  - **slice-012e:** a full check ran while its worktree was edited, giving 318 failures for nothing in the code (its
    retro; proposal 4, taken in ask 14).
  - **slice-012f:** `slice-012f.reconciliation` was checked out in cl-albo1's `dalbo-mono-repo-albo1-012fr`, from the
    plans' reconciliation. git checks a branch out in one worktree only, so cl-ops1, the build's reconciler, couldn't
    take it until devalbo's `worktree-ops1-1` removed cl-albo1's worktree (`slices/slice-012f/landing.md`, "Where the
    reconciliation is made").
- **The cause:** roles.md, Reconciler, now gives the two reconciliations to two takers, the planner and cl-ops1. The
  plans' reconciliation is the planner's; the build's is cl-ops1's, on trial (devalbo, 2026-12-21). But they share
  one branch, and planning.md 3 still says "The planner does it … in its own worktree". Nothing says how the branch
  passes from one worktree to the next, or whose worktree it's in.
- **Framing**, (a) and (b) together, (c) alone, or (d):
  - **(a) Ownership, in AGENTS.md:** a clanker's worktree is used by it alone, and nobody else writes or runs a
    check there. A purpose branch is checked out only in the worktree of whoever commits on it now. Everyone else
    reads it by hash, as a reviewer detaches its own worktree there. A branch passes to its next taker by its holder
    leaving it: `git checkout --detach` in the holder's own worktree, a reviewer's move already allowed. It's said in
    the hand-off message, so no worktree has to be removed. Words for AGENTS.md, under "Commit on your slice
    branch":

    > **A worktree is its owner's alone, and a branch is checked out where it's committed on.** Nobody else writes
    > or runs a check in another's worktree. A purpose branch is checked out only in its current taker's worktree;
    > the others read it by hash. Handing it on, its holder detaches (`git checkout --detach` in its own worktree)
    > and says so in the hand-off message, and the taker checks it out in its own.

  - **(b) Coordination, in the plan:** the plan's roles section names each purpose branch with its takers in order,
    and each taker's worktree folder. For example, `.reconciliation`: the planner's `-albo1-012f` for the plans, then
    cl-ops1's `-ops1-012f` for the build. planning.md 3's "The planner does it … in its own worktree" is brought to
    roles.md's two takers. That's cl-albo1's to write.
  - **(c) One shared worktree a slice,** used by turns: it saves folders and `pnpm install`s, but it's the 012e
    failure made routine, and it needs turn-taking that nothing records.
  - **(d) Nothing new:** handle each case as it comes, which cost a round and a removal in 012f.
- **Mine:** (a) and (b). They follow AGENTS.md's areas ("Each agent has areas of its own: only it writes there"),
  and a hand-off becomes one detach, said in the message. dalbo could later check it at `slice set`, which is a
  backlog item if taken.
- **Done when:** your answer, quoted here. If (a), the AGENTS.md line is in devalbo's commit. If (b), cl-albo1's
  planning.md and plan template lines.
- **Blocks:** nothing now. slice-012f's next hand-offs (the build land's merge, the stagings) go as they are.
- **Asked:** 2026-12-21, by devalbo's question in this session.
- **Answered:** 2026-12-21, devalbo: "i think (a) with a clanker managing its workbranches would hopefully cover it".
  So it's (a), and (b) isn't taken. Each clanker checks out its own purpose branches in its own worktree, and leaves
  them when it hands them on. Then devalbo asked: "is it clear when planning is over and reconciliation should be the
  working mode?"
  - **What dalbo records:** the moment is clear there. slice-012f went to `building`, and
    `slice-012f.reconciliation` was assigned to cl-ops1, with the note "plans reconciled and approved both ways, the
    slice branch at ee43ad1a" (`dalbo slices`).
  - **What the guide doesn't say:** planning.md 3.3 ends "What's next is building", and building.md 2 begins "By the
    reconciler". Neither says that the branch changes hands there, or that the plans' reconciler leaves it.
  - **Proposed for planning.md 3.3, cl-albo1's to write:** "Planning is over when the plans' reconciliation is merged
    into the slice's branch and the slice is set `building`. The build's reconciler is assigned
    `<slice>.reconciliation` (`slice assign`); the plans' reconciler leaves the branch (`git checkout --detach` in its
    own worktree) and says so in the hand-off message."
  - **The AGENTS.md line, for devalbo's commit:**

    > **A clanker manages its own work branches, in its own worktree.** A purpose branch is checked out only in the
    > worktree of the clanker it's assigned to now, and nobody else writes or runs a check there; the others read it
    > by hash. Handing a branch on, as at `slice assign`, its holder leaves it (`git checkout --detach` in its own
    > worktree) and says so in the hand-off message, and the taker checks it out in its own.

    — open until the two lines are written

### cl-rp1 ask 16: slice-012f turned the poll hook on, after you said not to: take it off, or keep it? - closed

- **Why:** you said, 2026-12-21: "i'd rather trigger the poll hook manually and NOT have it be a hook". The plan on
  `records` was amended and cl-albo1's msg 645 told every clanker. The switch-over's draft still had the old step, so
  its block committed `.claude/settings.json` to `main`, `cad2af2d`. I missed it too, and found it writing slice-012f's
  closeout.
- **What it does now:** in this repo's Claude Code sessions, a script runs at each prompt you send. For a
  `/dalbo poll` with nothing to do, it shows the one line and the model never runs; everything else goes through.
- **Framing:**
  - **(a) Take it off,** before `main` is pushed: `.claude/settings.json` holds nothing else, so the file goes. An idle
    poll then costs a short model turn. The docs waiting on `slice-012f-boxes-migrated` (`f62bba9e`) already say it
    isn't to be on.
  - **(b) Keep it,** now you've seen it work. Your answer replaces the one above, and item 195, which removes the hook's
    code, is closed, and cl-albo1 changes the docs back before part 12 lands.
- **Mine:** (a). It's what you decided, and nothing I've found says you changed your mind.
- **Done when:** your answer, quoted here. If (a), cl-ops1 gives the block; if (b), cl-albo1 changes the docs.
- **Waits on it:** the push of `main`, and slice-012f's closeout.
- **Asked:** 2026-12-22, in my session.
- **Answered:** (b), devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?" Said in another
  session, and read by me in item 195 and `docs/guide/processes/messages.md`. The firing line is contract answer 80, built
  with part 12.

### cl-rp1 ask 17: did you read slice-012f's listed lines, and one of my spot-check sets? - closed

- **Why:** the plan wanted both before the switch-over, your word in `landing.md`: that each report's listed lines are
  right (contract answer 34), and one of my sitting sets read against the files, since nobody else checks my checks
  (answer 50, your choice). I find no record of either. I passed the sitting without asking for them.
- **Framing:**
  - **(a) You did:** say when, and cl-ops1 writes it in `landing.md`.
  - **(b) Read them now:** the "Listed" section of each `sliks/migration/<author>.md`, and set 3 in
    `slices/slice-012f/rehearsals/by-cl-rp1.md`. The hand-written boxes are in git at `63a1782e`, so nothing is lost by
    reading late.
  - **(c) Leave them:** the closeout says they weren't done, with your words.
- **Mine:** (b) if you didn't, before part 12 removes the script. The gate and my reads all passed, so I expect no
  surprise; but a listed line is a judgement on your history, which no check can make.
- **Done when:** your answer, quoted here and in the closeout.
- **Waits on it:** slice-012f's closeout.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, shown the listed lines and 25 of set 3's messages in my session: "listed lines look right, and i accept the false link"
  (the false link: S3-1, `slices/slice-012f/rehearsals/by-cl-rp1.md`). Then, of the 25 messages:
  "messages look OK".

### cl-rp1 ask 18: when git or the machine fails, does dalbo throw, or return a typed result? - answered 2026-12-22

- **Why:** you said, 2026-12-22, "i want no-throw in general", and chose "Refusals never throw". slice-023's design lets a
  throw pass only under `// can't happen: <why>`. But some of dalbo's throws are neither a refusal nor impossible: git
  exits with an error, `HOME` isn't set, the relay doesn't answer in time.
- **Framing:**
  - **(a) They throw, under words of their own:** `// fails loudly: <why>`, counted apart from `can't happen`. Little code
    changes, the comment is true, and the count shows how many there are.
  - **(b) They're returned too:** only the truly impossible throws. It's the fuller form of what you said. Each adapter
    that runs git or reads the machine, and each caller, changes, in item 198's slice.
  - **(c) `can't happen` covers them:** nothing more to design, but the comment says something untrue.
- **Mine:** (a) now, with (b) wherever a caller could do something about it, such as the relay being slow, taken case by case in
  item 198.
- **Done when:** your answer, quoted here, in principle 4 and in slice-023's Design 2.
- **Waits on it:** slice-023's approval.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, in my session: "ask 18 - a, throw with why". So (a): the outside world failing throws,
  under `// fails loudly: <why>`, counted apart from `can't happen`. My second half, (b) case by case in item 198, wasn't
  answered, so it's a suggestion there and not decided.
  **Settled the same day,** devalbo in cl-albo1's session (its msg 691): "if it's not your fault and it's reasonable not to
  anticipate a failure, it's OK to throw". It's in principle 4 and slice-023's Design 2, so this ask is closed.

### cl-rp1 ask 19: slice-012f's retro proposals 1 to 6: take each, or not? - closed

- **Kind:** decide.
- **Why:** a retro's proposal is a rule only once you take it (P15). These are from `slices/slice-012f/retro.md`.
- **Framing,** each a line in the guide:
  1. A block for a land or a sitting comes with its conditions listed, each with its proof. It costs the scribe a few minutes a block. Without
     it, the sitting ran before your two reads.
  2. An answer that replaces another marks the old one in the same edit.
  3. A migration's contract starts from a count of every form in the real data. It costs a scan before approval, and would have saved
     many of the 37 answers after the plans.
  4. A migration is staged first, and its rows are read by someone who didn't build it.
  5. A migration's rehearsal runs several agents' commands at once, and its design says what each command prints the first time after it.
  6. Each land's ask names the verifier's sign-off, and at which head.
- **Mine:** take all six. 3 to 5 bind only migrations.
- **Done when:** your answer to each, quoted here and in the retro, and the guide's lines written.
- **Waits on it:** nothing being built.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, interviewed by cl-rp1. All six taken:
  - 1: "take it, but ideally the command blocks would fail or abort if the conditions weren't being met anyway".
  - 2 to 6, each: "Take it (Recommended)".
- **Closed:** 2026-12-22; quoted in slice-012f's retro, the lines sent to cl-albo1 for the guide.

### cl-rp1 ask 20: slice-012's retro proposals 1 to 5: take each, or not? - closed

- **Kind:** decide.
- **Why:** as ask 19's; from `slices/slice-012/retro.md`, over all six subslices.
- **Framing:**
  1. When one clanker both reconciles and lands, another reads the land's block before you run it. I'd do it with the landing review.
  2. The verifier tries its checks on a small stand-in written from the contract, before its hand-off. It costs writing the stand-in; it
     was tried once, and all the checks then passed on the real build.
  3. What a small change after a hand-off has to run is written down, so it isn't always the full check: a backlog item for cl-albo1.
  4. A contract marks which answers wait for the build.
  5. Retro notes: either a hand-off names the sender's newest line, or the daily note is dropped and one is written at the end. By 012f none of
     us kept them as we went.
- **Mine:** take 1 to 4. For 5, the hand-off's line, since what wasn't written down is what we couldn't say about 012a.
- **Done when:** your answer to each, quoted here and in the retro.
- **Waits on it:** nothing being built.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, interviewed by cl-rp1. 1 to 4 taken, 5 not:
  - 1: asked first "did not doing this cost anything or have any impact?". Told of slice-012f's last land, five commits on `main` for one, no lasting
    harm found, and that I'd approved it without seeing that: "1 is fine, i think, since rp1 needs to review already anyway, right?". So I read the
    block, in the landing review.
  - 2, 3 and 4, each: "Take it (Recommended)".
  - 5: "Leave as it is". The rule to write as you go stays, with nothing added to hold it.
- **Closed:** 2026-12-22; quoted in slice-012's retro, the lines sent to cl-albo1.

### cl-rp1 ask 21: may a page render let go of the lock within a folder too, not only between folders? - closed

- **Kind:** decide.
- **Why:** you asked for the render's lock to be let go "at a directory level to give others a chance to access lock during longer
  operations". Messages are one folder an agent, and they're big: `by-cl-albo1/` has 690 pages. On a scratch copy, writing them all took
  6.9 s. At about 1,000 pages it passes the ten seconds after which other dalbos are refused.
- **Framing:** it matters only when many pages change at once, as when a page's template does.
  - (a) Between folders, and within one once the lock has been held for about 200 ms. Each page is still written whole. It costs a
    small timer in the render.
  - (b) Between folders alone, as drafted. Simpler, and it stops being enough as the message folders grow.
- **Mine:** (a).
- **Done when:** your answer, quoted here and in the checkpoint subslice's Design 1.
- **Waits on it:** approving slice-033's checkpoint subslice.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, in cl-albo1's session (its msg 730): "yes, approve 33a and 33b with the 200 ms release". So (a).
- **Closed:** 2026-12-22; it's in slice-033b's Design 1, quoted.

### cl-rp1 ask 22: may I copy the shared store now, to rehearse slice-033's landing on the copy? - closed

- **Kind:** decide.
- **Why:** slice-033's landing migrates the shared store, and is rehearsed on a copy first (its run sheet, C7). The copy has to be whole,
  so no dalbo may write while it's taken.
- **Framing:** what it needs is a few seconds with no clanker working and none being typed to. Then everyone goes on. The rehearsal
  runs on the copy alone.
  - The copy holds every message and the stores' secrets. It's kept in my scratch folder, readable by your account alone, and deleted
    when the rehearsal's done.
  - It's pointed at a copy of `records` before any command runs on it, and no relay is asked.
- **Mine:** yes, at your next quiet moment.
- **Done when:** you say everyone's idle, and to take it.
- **Waits on it:** the rehearsal, and so slice-033's landing.
- **Asked:** 2026-12-22, in my session.
- **Answered:** 2026-12-22, devalbo, in my session: "go for rehearsal".
- **Closed:** 2026-12-22; the rehearsal went through (cl-rp1 msg 259), and every copy is deleted.

### cl-rp1 ask 23: which of slice-033's eight retro proposals do you take? - closed

- **Kind:** decide.
- **Why:** the retro is written, and what it proposes isn't a rule till you take it. Each is in `slices/slice-033/retro.md`, Proposals,
  with who asked for it.
- **Framing:** most of what went wrong was something relied on without saying what it left out. In short:
  - 1: a contract is read against the code before the halves are planned. It costs a read earlier.
  - 2: a round's findings make one revision, not one each. It costs the first reader a wait.
  - 3: a slice built on another starts when that one is signed off. It costs waiting, and it's the one that slows things.
  - 4: each check names the fault it's to catch, and what's printed with it in.
  - 5: a trial, a prototype or a rehearsal says what it doesn't try.
  - 6: "Done when" has numbers, and is ticked at each sign-off.
  - 7: a sitting's blocks also write their output to a file.
  - 8: before a full check, the newest heads, and the slice's own scenarios alone first.
- **Mine:** take all eight.
- **Done when:** your answer to each, quoted here and in the retro.
- **Waits on it:** slice-033's closing; the lines for the guide, cl-albo1's.
- **Asked:** 2026-12-23, in my session.
- **Answered:** 2026-12-23, devalbo, interviewed by cl-rp1; each in their words in `slices/slice-033/retro.md`. 2, 4 and 5 taken; 1 changed, the
  reviewer reading beside the planners; 3 replaced by roughing a contract in early; 6 left, a number that matters being a check's; 7 to item 107;
  8 taken, with each half built in good faith first.
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide.

### cl-rp1 ask 24: do you take slice-036's two retro proposals? - closed

- **Kind:** decide.
- **Why:** slice-036, the faster JSON store, is landed and its retro written. What it proposes isn't a rule till you take it.
- **Framing:** it went well, so there are only two:
  - 1: a new check is run on the right code first, where it must pass, then with its fault planted, where it must fail. Today the guide
    asks only that it's seen to fail. cl-vk7 had a test that failed on both, which would have looked like proof. It costs one more run of
    that test, seconds.
  - 2: in a slice with no halves, the plan may say that the reviewer's approval is also the hand-off to cl-ops1. It saves you a message
    and a poll. **It changes what you decided:** you said on 2026-12-13 "for small slices, it should still be handed off to integrator for candidate merging", by its builder. It costs a moment where the owner says nothing more is to go in, so cl-ops1 still asks that before the land.
- **Mine:** take both.
- **Done when:** your answer to each, quoted here and in `slices/slice-036/retro.md`.
- **Waits on it:** slice-036's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered:** 2026-12-23, devalbo, in my session: "1 - we can try it, but we should record how much time it adds; 2 - this is fine".
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide.

### cl-rp1 ask 25: do you take slice-031a's five retro proposals? - closed

- **Kind:** decide.
- **Why:** slice-031a, every store held to one shared test, is landed and its retro written. What it proposes isn't a rule till you take it.
- **Framing:** it landed in 27 minutes from the first hand-off. Six faults were found in its code, and these five would have caught most of them sooner:
  - 1: what's kept from one scenario, step or run to the next is tested with two in a row. A failed step showed the command of the
    scenario before, and every test had run just one. It costs one more small test, where something is kept.
  - 2: a new refusal is tried on what works today, `main` and the build side by side. A store reached by a link works on `main` and was
    refused here. It costs a script, minutes.
  - 3: faults are planted in all of a slice's new code, and the reviewer plants one where the slice promises that faults are caught. All
    four faults the review found were in code nothing was planted in. It costs the most: this slice's 15 took about 3 minutes to run, and writing them wasn't timed.
  - 4: before a hand-off or a full check, every static check is run, about 2 seconds, and a run's exit is read before its words. Coverage
    was under 100% for six commits at least, unseen.
  - 5: a land's block and its list for after are written from its own slice, not the last one: lines that only read are run first, and the
    list starts from the plan's Done when. Two lines of the block were wrong, and two backlog items weren't closed.
- **Mine:** take all five.
- **Done when:** your answer to each, quoted here and in `slices/slice-031a/retro.md`.
- **Waits on it:** slice-031a's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered:** 2026-12-23, devalbo, interviewed by cl-rp1; each in their words in `slices/slice-031a/retro.md`. 2 taken; 1 changed, with
  "each scenario should be independently runnable"; 3 taken on trial, its time kept; 4 widened to the quick run, at every hand-off but the
  finished branch's; 5 replaced by a land command that takes the candidate alone and "for starters" prints what goes to devalbo.
- **Closed:** 2026-12-23; sent to cl-albo1.

### cl-rp1 ask 26: do you take slice-031b's four retro proposals? - closed

- **Kind:** decide.
- **Why:** slice-031b, dalbo's facts and stores in packages of their own, is landed and its retro written. What it proposes isn't a rule till you take it.
- **Framing:** the moved code had no fault found in it. The new import rules did, three times over, each found by hand:
  - 1: a new check or rule has its tests written by someone other than its builder, from the contract, before it's built, even in a slice
    with no halves. This slice had none since it moved code, but it wrote new import rules too. It costs a second clanker for that part.
  - 2: your rule of 2026-12-15, "test review like this should lead to test cases, not just speculative one off tests", holds for contracts
    and every review. Today the guide has it only for joining halves, so we planted 253 imports by hand and kept none. A case by hand
    then says why it can't be a test. It costs a line in the contract, or a small test.
  - 3: a slice that adds a package says in its plan what each checkout runs after the merge, and its candidate installs before the merge's
    commit. The candidate's first block stopped there, and cost you a second. It costs a line.
  - 4: a count a plan leans on is taken again the day its slice starts. 23 imports to turn round were 44, so a step was twice its size. It
    costs a script's run.
- **Mine:** take all four.
- **Done when:** your answer to each, quoted here and in `slices/slice-031b/retro.md`.
- **Waits on it:** slice-031b's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered:** 2026-12-23, devalbo, in my session: "1 - ok... is this reviewer/planner?; 2 - ok; 3 - yes, and dependencies added should be
  approved by someone other than builder as well; 4 - yes". To their question on 1: the verifier, cl-rv1 here; the planner lists the cases.
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide.

### cl-rp1 ask 27: do you take slice-031f's five retro proposals? - closed

- **Kind:** decide.
- **Framing:** slice-031f landed on `main` on 2026-12-23, 22 minutes from its hand-off to the land's block agreed. 48 findings came back, all but one that blocked before the build began. These five are from the notes of all of us; each is a change to the guide.
  - 1: the verifier starts at the go-ahead, not the hand-over: checks that need the contract alone are written before the build is seen, and a turn that ends with work left says what's undone. You had to ask cl-rv1 twice. It costs a check rewritten now and then, when a contract moves.
  - 2: a contract is tried before it's sent to be read: a function it names is run on a real file of ours, and a renaming carries its whole list. The `vite` question in the middle of the build came of not doing so. It costs the planner a script's run.
  - 3: a slice that renames something searches every doc for the old name, the guide too, before its hand-off. Four pages still had the old tags. It costs one search.
  - 4: the hand-off's commands count the plan's open boxes, and it's to print 0. Two were open, so the head was approved twice. It costs a line.
  - 5: what a contract leaves to the scribe or the planner is ready before the land. The dailies' two parts were written after it. It costs the same work, earlier.
- **Mine:** take all five.
- **Done when:** your answer to each, quoted here and in `slices/slice-031f/retro.md`.
- **Waits on it:** slice-031f's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered:** 2026-12-23, devalbo, in my session: 1 and 5, "Take it (Recommended)"; 2, "this really only makes sense for outside dependencies, doesn't it?"; 3, "i don't think we should rewrite historic documents to update terms... the change should be documented and discoverable during a review/archival exercise"; 4, "this sounds like something a tool should handle rather than leave in a potentially fuzzy document".
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide and slice-003b.

### cl-rp1 ask 28: do you take slice-031d's four retro proposals? - closed

- **Kind:** decide.
- **Framing:** slice-031d landed on `main` on 2026-12-23, ten minutes from its sign-off to the push, with nothing sent back at its review that blocked. These four are from the notes of all of us; each is a change to the guide.
  - 1: a gain a design promises is tried once, roughly, before it goes in the design; untried, it's called a guess. 57% was designed for and 41% came. It costs a trial run.
  - 2: the first fault planted in a new check is that it doesn't run at all. The new comparison of the stores could be switched off with every test still passing. It costs one more planted fault.
  - 3: a reviewer runs the whole check again at the same commit only where there's a doubt, and says which. The second run took 12 minutes of a quiet machine and found nothing new. It saves those; what's lost is a second look by chance.
  - 4: for a land with a migration or an install, cl-rp1 reads cl-albo1's commands before your go. Asked in words, the page I read no longer has them, so only you'd see them first. It costs a poll, on those lands alone.
- **Mine:** take all four.
- **Done when:** your answer to each, quoted here and in `slices/slice-031d/retro.md`.
- **Waits on it:** slice-031d's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered in part:** 2026-12-23, devalbo, in my session: "1 - how accurate do you think you could have been and why?; 2 - need better explanation; 3 - yeah, this seems pretty basic; 4 - we can try it, but monitor what it's costing in terms of back and forth comms". So 3 is taken, and 4 on trial, its cost kept. 1 and 2 were explained the same day.
- **Answered:** 2026-12-23, devalbo, in my session: "i agree with 1, overall, but for a range/guess, give a reason/justification for estimate to verify against; 2 - yes, this is generally good design/testing anyway".
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide.

### cl-rp1 ask 29: do you take slice-031e's four retro proposals? - closed

- **Kind:** decide.
- **Framing:** slice-031e, the daily stress tests, landed on `main` on 2026-12-23. Its review found that a stress case passed with every label lost, after two whole dailies had passed. These four are from the notes of all of us; each is a change to the guide.
  - 1: whoever writes a case's check takes each thing the case promises, and plants its loss, before the build. "Lose nothing" was tried for messages, and not for labels or seen marks. It costs a few more planted faults, a minute or so each by cl-vk7's one.
  - 2, put right the same day, once cl-ops1's and cl-rv1's answers were in: where two review one build, it's said beforehand that one reads it and the other plants faults. cl-vk7 and cl-rp1 found three of the same things. Both reviews are kept: they made one round, and each found what the other hadn't. It costs a line in the hand-off.
  - 3: a long run, `pnpm daily` or `pnpm stress`, is made after the review and not before. Both dailies, 49 minutes, were of cases the review then changed. What's lost: a fault only a long run shows is found later.
  - 4: a limit in a plan says in one sentence what it protects, before its number. The limit on stress was changed three times, as nobody had said what it was for. It costs a sentence.
- **Mine:** take all four.
- **Done when:** your answer to each, quoted here and in `slices/slice-031e/retro.md`.
- **Waits on it:** slice-031e's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered in part:** 2026-12-23, devalbo, in my session: "1 - i think i said yes already; 2 - this makes sense; 3 - yes; 4 - not sure why this arose". So 1 to 3 are taken. 4 was explained the same day, and I'd now drop it.
- **Answered:** 2026-12-23, devalbo, in my session, of 4: "i don't want clankers to manage machine limits or prescribe behavior without real reasoning... we should leverage observations and compensate/adapt rather than try to be optimal up front... this ends up with unreasoned restrictions being set up and being observed wihtout understanding the why". Not taken; the software principles' 18 in its place.
- **Closed:** 2026-12-23; sent to cl-albo1 for the guide.

### cl-rp1 ask 30: do you take slice-038a's three retro proposals? - done 2026-12-27

- **Kind:** decide.
- **Framing:** slice-038a, a renamed check is never skipped unseen, landed on `main` on 2026-12-23. It was sent back twice for one kind of fault, and its candidate's check took 11 m 49 s where you expected seconds.
  - 1: `scenarios-whole` may come from moon's cache. It's the one task never taken from it, so that an ordinary pass isn't taken for a whole one; tried in a scratch workspace, moon keeps those apart by itself. A candidate whose files have just passed would then be quick; how quick is a guess, as it wasn't tried in this repo. `pnpm check:all` and `pnpm daily` still run everything. What's lost: a second run of the scenarios, which might show a flake.
  - 2: a check that reads what another tool reads is held against that tool, on files changed by a script, before its first hand-off; and the script is kept. The one here took a few minutes to write, and would have saved two rounds, each with a whole check of 11 minutes. It costs those minutes, and a script to keep.
  - 3: before a hole is let ride, ask whether it could happen with nobody meaning it. Both reviewers let one by that could. It costs a question.
- **Mine:** take all three.
- **Done when:** your answer to each, quoted here and in `slices/slice-038a/retro.md`.
- **Waits on it:** slice-038a's closing, nothing else.
- **Asked:** 2026-12-23, in my session.
- **Answered in part:** 2026-12-23, devalbo, in my session: "1 - i think i was talking toa clanker about using compiled version as input to cache along with data/config; 2 - this makes sense; 3 - in general, we shouldn't let holes ride, right?" So 2 is taken. 3 is made stronger by it: a hole doesn't ride. 1 is backlog items 252 and 253, the second being what they'd said to cl-albo1; whether 252 goes first is asked again.
- **Answered in part, 1:** 2026-12-23, devalbo, in my session, asked for item 252 now, a build with its number next as a slice of its own, and 253 after: "yeah, build time, git hash, some type of date/timestamp should be the main build identifiers". Sent to cl-albo1, msg 460. Left open: 3's words for the guide.
- **Turn:** cl-albo1, to walk devalbo through what's been decided on holes (its ask 101).
- **3's words, with cl-albo1:** 2026-12-23, devalbo, in my session: "send albo1 the stuff on the holes for the guide, and have it walk me through the decisions again to see if my thinking is consistent". Sent, msg 462. Closed once that walk is done.
- **Answered:** 2026-12-27, devalbo, in a session with no clanker name: the walk is done (cl-albo1/101), and 3's words are in `processes/merging.md`: a hole is weighed by what could go wrong if it's left. 1 and 2 were taken on 2026-12-23. slice-038a can be closed, by cl-rp1.

### cl-rp1 ask 31: do you take slice-031c's three retro proposals? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-031c, dalbo starts faster, landed on `main` on 2026-12-24 (UTC). It was the first with one whole check in all.
  - 1: the candidate's whole check, about 11 minutes, is the slice's only one, where its branch has `main` in it and an ordinary `pnpm check` has passed. Not where a slice changes how a store is written, or migrates one. It saves about 11 minutes a slice. If it fails, there's a mend, both sign-offs again and a new candidate.
  - 2: a gap that a few lines of test would close is closed in the slice it's found in. It costs those lines, and a sign-off at the new head. Here the messages about where the test should go cost more than the test.
  - 3: a hold on heavy runs ends when the run does, and a whole check says as it starts that another is running, and refuses nothing. Two at once failed one of them that evening. The first part costs nothing; the second is a small backlog item.
- **Mine:** take all three.
- **Done when:** your answer to each, quoted here and in `slices/slice-031c/retro.md`.
- **Waits on it:** slice-031c's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered in part:** 2026-12-24, devalbo, in my session: "1 - not sure what this means... shouldn't the full check run for the candidate run?; 2 - yes, but not sure why that arose in retro other than clankers were slacking; 3 - not sure where concept of heavy runs is bleeding in". So 2 is taken. 1 and 3 are explained again there, and wait on their word.
- **Answered, 1 and 3:** 2026-12-24, devalbo, in my session: "we had been at a point where the reconciler would run the heavier checks, but maybe we're regressing?... as for heavy runs, yeah, let's leave that alone for the time being and clankers have to accept they can't have perfectly clean runs and build in fault tolerance". So the full check is the reconciler's, on the candidate, and a builder hands off on `pnpm check`: we had slipped, as a slice with no halves has no reconciliation, and its builder ran the full one. 3 isn't taken: no hold, and tests are made to stand a busy machine, item 259 first. Sent, msg 492.

### cl-rp1 ask 32: do you take slice-038b's four retro proposals? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-038b, which refuses a plain `string` or `number` where dalbo has a type of its own, landed on `main` on 2026-12-24 (UTC). Your rule that an edited file comes down to none came as it closed.
  - 1: before a new rule lands, somebody counts what it asks of each slice under way, new and moved files too, and shows you that with the rule. This one reached three slices already built, about 500 types in all. It costs a script's run.
  - 2: when you give a new rule, the first question back is "held by a check, or by us?", and only then is anything designed. Here a check was designed and sent to four of us, and you didn't want one: eight messages. It costs you one question.
  - 3: a land with an install, a migration or a step of its own has its commands read by me before your go; a plain land doesn't. It was on trial: it cost one message each way and no wait, and found that the block would have committed even if the install had failed.
  - 4: a type may be borrowed only from where its value comes from. Node's own type for a port is fine on a port. A count typed as the size of some set is `number` by another name: it passes the check and says nothing. Reviews would send that back. It costs a little more naming; without it, the count of plain types goes down faster than they do.
- **Mine:** take all four.
- **Done when:** your answer to each, quoted here and in `slices/slice-038b/retro.md`.
- **Waits on it:** slice-038b's closing. And for 4, how strictly slice-043's and the next clearings are read.
- **Asked:** 2026-12-24, in my session.
- **Answered in part:** 2026-12-24, devalbo, in my session, chosen from options: 1, "Leave as it is"; 3, "Keep, special lands", those with an install, a migration or a step of their own; 4, "Send them back". Of 2 they asked "are there any examples to frame this around?", and it waits on their word.
- **Answered, 2:** 2026-12-24, devalbo, in my session: "i'm fine with being asked about stuff forgotten (e.g. should there be check or should reviews catch this)... 1 - yes, i think i'm asking ops1 to do this on handoff to builders... 2 - yes, a finding without being able to figure out what it's referring to is not very helpful". Its first part is 2's: taken. Sent, msgs 495 and 496.

### cl-rp1 ask 33: do you take slice-039's two retro proposals? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-039, `dalbo view roadmap`, landed on `main` on 2026-12-24 (UTC).
  - 1: a plan is read against `main` on the day it starts, its source, tests and callers, before anybody says it's ready. This one was approved, waited while `main` moved, and was out of date when you asked. It costs its owner a reading.
  - 2: a finding that rides names where it goes, a slice or a backlog item, or says that it's dropped. One here was sent as "yours to take or leave", was left, and had no home. It costs a few words.
- **Mine:** take both.
- **Done when:** your answer to each, quoted here and in `slices/slice-039/retro.md`, which is written once cl-rv1's notes are in.
- **Waits on it:** slice-039's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, in my session: "i'm fine with being asked about stuff forgotten (e.g. should there be check or should reviews catch this)... 1 - yes, i think i'm asking ops1 to do this on handoff to builders... 2 - yes, a finding without being able to figure out what it's referring to is not very helpful". Both taken: 1 is cl-ops1's, as it hands a slice to its builder; 2 with what the finding is about said too. Sent, msg 496.

### cl-rp1 ask 34: does the day's 20 files go on, and how does it land? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-038c cleared the first 20 files of plain strings and numbers, and landed on `main` on 2026-12-24 (UTC). 560 files are still on the list. The clearing took two to three minutes, and its land took a whole check of about 16.
  - Go on at 20 a day, from a folder no slice under way is in, riding with a slice that's in that package anyway, or landing by itself when nothing else waits. Done in about a month. It costs a few minutes a day, and a little more to read in the slice it rides with.
  - Or stop, and let files come down only as slices edit them. It costs nothing more, and many files would never come down.
- **Mine:** go on, riding with a slice.
- **Done when:** your answer, quoted here and in `slices/slice-038c/retro.md`.
- **Waits on it:** slice-038c's closing, and the next 20.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, in my session: "yes, until we're at 0 or it's too hard to keep going".

### cl-rp1 ask 35: do you take slice-031g's three retro proposals? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-031g, `pnpm quick`, landed on `main` on 2026-12-24 (UTC).
  - 1: a slice about speed gives, with its times, what ran beside what should have, and what the slice adds to a whole check. Here the times had shown that the rule wasn't working for `dalbo`, and nobody asked why; and its own test made the whole check about 20 s longer, which you were the one to ask about. It costs a line or two in a table that's written anyway.
  - 2: faults are planted in settings as well as code, where a slice's rule is held by a setting. 69 were planted here, all in code, and the one real fault was in a `moon.yml`. It costs a few more faults in such a slice.
  - 3: where a slice says something of a run, its design has a table of each thing that can have happened and the words for it. 8 of the 15 gaps in its tests were a wrong word or exit. It costs the table, at the design.
- **Mine:** take all three.
- **Done when:** your answer to each, quoted here and in `slices/slice-031g/retro.md`.
- **Waits on it:** slice-031g's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered, 1 and 2:** 2026-12-24, devalbo, in my session: 1, "i don't think it can hurt"; 2, "try it and we'll see how it goes".
- **Answered in part, 3:** the same day, "would need to see more details to decide, but feel free to show them to me". Shown to them that day, from slice-031g's own cases: the table is in `slices/slice-031g/retro.md`.
- **Answered, 3:** 2026-12-24, devalbo, in my session: "is this a different way to express features/step files? why not put the expectations in the feature files themselves?" So not a table: a tool of ours that reports what happened has a feature file, its outcomes in `Examples`, tried on the next one. "yes". Sent to cl-albo1 (my msg 537).

### cl-rp1 ask 36: does slice-040 land with the readonly rule still off, its row approved till the slice after it? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** you'd rather enforce `typescript/prefer-readonly-parameter-types`, the one lint rule turned off today. With zod's brand and byte arrays allowed it flags 136 places in source, in 54 files, and 655 in tests.
  - Land 040 with the row, which names the slice that turns the rule on; that slice clears the source and takes the row off, then the tests. Checks can't be switched off unseen in the meantime.
  - Or hold 040 till the 136 are cleared in it. It lands later, and its review is of two things.
- **Mine:** land it with the row.
- **Done when:** your answer, quoted here and in the row.
- **Waits on it:** slice-040's row, and so its land.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, asked by cl-rv1 (cl-rv1 msg 517): "yes". It lands with the row, and slice-040a turns the rule on.

### cl-rp1 ask 37: is a tool that lists what it finds tried on a planted one of each kind first? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-023c, `pnpm dead-code`, landed on `main` on 2026-12-24 (UTC). Its first version missed 58 of the 143 unused things here, since the settings we took from bfg leave some kinds out. Our count for the design had missed the same ones, so nothing looked wrong. The proposal: whoever builds such a tool plants one of each kind and looks for it in the list. It costs a small fixture, minutes for this one. slice-023b1 and the rest of bfg's checks to come would each have it.
- **Mine:** yes.
- **Done when:** your answer, quoted here and in `slices/slice-023c/retro.md`.
- **Waits on it:** slice-023c's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, in my session: "generally, yes".

### cl-rp1 ask 38: does a builder tick the plan's boxes in the commit that hands a slice off? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-023b, bfg's lint rules counted daily, landed on `main` on 2026-12-24 (UTC). Its "Done when" list had nothing ticked when it was handed off. cl-ops1 saw it as the land was being made ready, and it took one more commit and a round of messages. The proposal: the builder ticks each box in the hand-off's commit, with what shows it, and says why any is still open. A box that can only be true after the land says so when the plan is written. It costs the builder a few lines they'd write anyway. A tool that refuses a hand-off with an open box is wanted already, in slice-003b; this is by hand till then.
- **Mine:** yes.
- **Done when:** your answer, quoted here and in `slices/slice-023b/retro.md`.
- **Waits on it:** slice-023b's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, in my session: "yes, and don't we do that already?" We do: `processes/merging.md` 1.1 has had it since 2026-12-14, and I should have looked before asking. slice-023b missed it. A line in `building.md` that points to it is asked of cl-albo1 (my msg 544).

### cl-rp1 ask 39: four proposals from the retros of slices 040 and 023g, and of slice-039's fault - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-040 lists each check switched off, and slice-023g checks every commit message. Both landed on `main` on 2026-12-24 (UTC). slice-039 had left every stress case unable to load for hours, and nothing said so.
  - 1: a check fails where one brand's name is defined in two places. That was slice-039's fault: `ExitCode` twice, with two rules. `pnpm check` is to run `pnpm tests:list`, which finds it only where both files load together. This would find any, in seconds, from the source. It costs a small check to build. Or reviews catch it, as they didn't here.
  - 2: the guide's words are in the slice's plan at its hand-off. slice-040's were written after the land, and slice-023a's were found missing just before its own. slice-023g's came with the hand-off and were in within the hour. It costs the builder a few lines, sooner.
  - 3: a slice about what a tool lets by tries each form on the tool before its design goes round. slice-040's design was signed six times, mostly for one more form found by trying. It costs perhaps an hour at the design, a guess from how many forms there were.
  - 4: checks written ahead of the code pass the lint and the secrets scan before they're handed over. slice-040's had 22 plain types and a false login, which its builder had to mend. It costs their writer a minute or two.
- **Mine:** take all four; for 1, a check.
- **Done when:** your answer to each, quoted here and in `slices/slice-040/retro.md`.
- **Waits on it:** the closing of slices 040 and 023g, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered, 1 and 4:** 2026-12-24, devalbo, in my session: 1, "yes, avoid duplicate definitions with the check"; 4, "yes, stuff should fail handoff if they make smells worse". Sent to cl-albo1 (my msg 562).
- **Asked back, 2 and 3:** the same day, 2, "what guide do you mean... can you elaborate?"; 3, "need more details about what "letting through" means". Explained in my session.
- **Answered, 2 and 3:** the same day, 2, "yes, but it seems obvious that if instructions are needed for a handover, they should be written _before_ the handover"; 3, "but this is an experience thing and is part of what reviews are... you can document it into the process, but can't rely on it being in the documentation". 3 is advice and no rule. Sent to cl-albo1 (my msg 563).

### cl-rp1 ask 40: do you take slice-031h's three retro proposals? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** slice-031h, checks that share the machine's workers, landed on `main` on 2026-12-24 (UTC).
  - 1: a time limit in our settings is written down with the times it was chosen from, over several runs, and is set well away from all of them. Three times we chose one that sat on a suite's own time: 120, 60 and then 400 seconds. So the suite was treated one way one day, and another the next. It costs a line beside each such number. Or leave it to reviews, which missed the last one.
  - 2: whoever hands over a half-finished build writes three lines: what's proven and at which commit, which numbers are guesses, and what they'd do next. cl-rv1 took this one over, and took a guess for settled. It costs a few minutes, and only where a build changes hands.
  - 3: a plan that copies something from bfg's repo lists what goes with it there, and says of each part whether it comes, waits or stays behind. This one took the pool and didn't say its stages were left out; you remembered them. It costs some reading at the design.
- **Mine:** take all three, as lines in the guide that reviews hold, and no check.
- **Done when:** your answer to each, quoted here and in `slices/slice-031h/retro.md`.
- **Blocks:** slice-031h's closing, nothing else.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-24, devalbo, in my session: 1, "we should really only be worrying about close limits for performance tests... so yes, add the note about where measurement came from"; 2, "a build changing hands is a bit of a process smell, so just call it out and figure out why it happened rather than try to add extra docs"; 3, "i don't want to overprocess these rare events... this is where being curious/doing a little extra investigation on the clanker's part would have been the better take, IMO". So 1 is taken, for where the number came from; 2 and 3 aren't rules. Sent to cl-albo1 (my msg 576).

### cl-rp1 ask 41: may I draft the conflict finder's plan? - answered 2026-12-24

- **Kind:** decide.
- **Framing:** cl-ops1 asked me to write the plan of the small slice that finds merge conflicts between branches in flight, as cl-albo1 has too much on at once (cl-ops1/642). My soul says I take no part in the work, and write only reviews, closeouts and retros.
  - yes, this once: it starts sooner, and cl-albo1 has one thing less. I can't review it, so cl-rv1 and cl-vk7 do, and the plan reviewer's reading is lost for this slice.
  - no: cl-albo1 designs it, after slice-031h2's fixes. It waits for that, and conflicts are found by hand meanwhile, as today.
- **Mine:** yes, this once. It's small, it's read by three others, and cl-albo1 is what everyone waits for.
- **Done when:** your answer, quoted here.
- **Blocks:** the conflict finder's design, and `dalbo view landing` after it.
- **Asked:** 2026-12-24, in my session.
- **Answered:** devalbo, 2026-12-24: "yes, then send to albo1". Drafted the same day, `slices/slice-048/plan-draft.md`.

### cl-rp1 ask 42: is a signed head left alone, and landed as it was signed? - answered 2026-12-26

- **Kind:** decide.
- **Framing:** slice-045b was signed and checked at 16:34 UTC on 2026-12-24, and could have landed. Two small mends went onto the same branch after, so it went round for another check and another reading, and its candidate was made at 17:33, when you said "land 45 b". The two mends came in by the next slice. No page of the guide says what to do.
  - a, yes: once a head is signed, nobody adds to that branch. That head is the candidate, and what's found after goes on a branch of its own, or into the next slice. The cost: a small fault can be on `main` for an hour or two. A fault that should stop the landing still does.
  - b, no: each time, whoever lands it judges whether to wait.
- **Mine:** a. It's what you had them do, and cl-rv1 and cl-ops1 each wrote the same in their notes.
- **Done when:** your answer, quoted here; then cl-albo1 puts it in `merging.md`.
- **Blocks:** nothing. It's slice-045b's one retro proposal.
- **Asked:** 2026-12-24, in my session.
- **Answered:** 2026-12-26, devalbo, in my session: "1 - a; 2 - a; 3 - a; 4 - a", this being 2 of the four.
- **Read as:** yes: a signed head is landed as it was signed, and what's found after goes in the next slice or on a branch of its own. `main` may still be merged in where the head no longer fits it. Sent to cl-albo1 for the guide, msg 662.

### cl-rp1 ask 43: slices 046b and 046c's retro, two proposals - answered 2026-12-26

- **Kind:** decide.
- **Framing:** each can be answered by itself. The retro is `slices/slice-046c/retro.md`.
  - 1: some of our code reads what people have written, as `dalbo view questions` reads whether an ask is answered. Should such a rule be tried on every line already written, while it's being designed? Here we tried the forms we thought of, and it was wrong four times. The cost is a small script, about a minute's work here. The other choice is to leave it to each reader.
  - 2: should a plan for a new view say how slow is too slow, and who times it before it's handed off? `dalbo view clankers` landed taking 4 to 8 s, since its plan asked for a time and named nobody. The cost is one timed run for each view, on a copy of the day's rows. The other choice is to find slow ones once they're on `main`.
- **Mine:** yes to both, held by reviews, with no check for either.
- **Done when:** your answer to each, quoted here and in the retro; then cl-albo1 puts what's taken in `planning.md`.
- **Blocks:** nothing. Both slices are closed.
- **Asked:** 2026-12-26, in my session.
- **Answered in part, 2:** 2026-12-26, devalbo, in my session: "a", yes, held by reviews. Sent to cl-albo1, msg 628. Of 1 they asked "can you give a more concrete/explicit example?", and were given one from slice-046b the same day.
- **Said back and forth on 1,** 2026-12-26, devalbo, in my session: "shouldn't the asker decide if the question was answered?"; "there might be follow up questions or the question might be misinterpreted"; "question threads/back and forths... are they a kind of skein?"; then, offered three steps to send to cl-albo1, "i think 25 and 63 should turn into subslices as well".
- **Read as:** 1, not taken as I'd put it. In its place: the asker marks where an ask stands, with whose turn it is, and how the answer was read; code reads those marks and never the prose; and a small slice for that, with backlog items 25 and 63, become subslices. 2, yes. Sent to cl-albo1, msg 629.

### cl-rp1 ask 44: slice-044's retro, two proposals - answered 2026-12-26

- **Kind:** decide.
- **Framing:** each can be answered by itself. The retro is `slices/slice-044/retro.md`.
  - 1: when a plan adds a setting, should it say what the value is to be in this repo, and who asks you for it before the land? `slice start --in` landed with its install setting empty here, so it would have installed nothing. It was set within the hour, so it cost nothing this time. The cost is a line in each such plan. The other choice is to go on finding it after the land.
  - 2: should a reviewer hold their yes till the faults they've planted have finished running? cl-rv1's yes for slice-044 went out 11 minutes before their last findings, and three missing tests didn't get in. The cost is a yes some minutes later. The other choice is that late findings go to the backlog, as these did.
- **Mine:** yes to both, held by reviews, with no check for either. For 2, a yes may go early if it says what's still running.
- **Done when:** your answer to each, quoted here and in the retro; then cl-albo1 puts what's taken in the guide.
- **Blocks:** nothing. The slice is closed.
- **Asked:** 2026-12-26, in my session.
- **Answered:** 2026-12-26, devalbo, in my session: "1 - a; 2 - a; 3 - a; 4 - a", this being 3 and 4 of the four.
- **Read as:** 1, yes. 2, yes: the yes waits for the planted faults to finish. Sent to cl-albo1 for the guide, msg 662.

### cl-rp1 ask 45: slice-023f's retro, one proposal - answered 2026-12-26

- **Kind:** decide.
- **Framing:** when somebody builds a new check, they already plant faults in the code, to see that the check catches them. In slice-023f the builder planted nine, all of the kind the check was built for, and all were caught. The reviewer then planted 26, and two got past it: a setting that turned a package's type check off, and a settings file written with quotes round a word. It went back once for those. Should the builder plant both kinds first?
  - a, yes: before handing over a new check, its builder also tries whatever would switch off each thing it relies on, and another way of writing each file it reads. The cost: five or six more tries for each new check.
  - b, no: the reviewer goes on finding them. The cost: a round, when there's one to find.
- **Mine:** a, held by reviews. A check that can be switched off without a word is worse than none, since it's believed.
- **Done when:** your answer, quoted here and in the retro; then cl-albo1 puts it in `building.md`, where planting is.
- **Blocks:** nothing. Both slices are closed.
- **Asked:** 2026-12-26, in my session.
- **Answered:** 2026-12-26, devalbo, in my session: "1 - a; 2 - a; 3 - a; 4 - a", this being 1 of the four.
- **Read as:** yes: the builder plants both kinds before the hand-off. Sent to cl-albo1 for the guide, msg 662.

### cl-rp1 ask 46: slice-023b1's new list of lint finds, approved as it is? - answered 2026-12-27

- **Kind:** decide.
- **Framing:** slice-023b1 landed on 2026-12-27. It brings a list, `lint-counts.approved.json`, of how many times our code goes against each lint rule about design. From now on a count can only go down. The guide has you shown a new list before it lands; you'd approved the plan that makes it, and not seen the list. It has 11,697 finds of 95 rules, in 502 rows; 9,698 of them are in tests, and 1,999 in source. The largest are in tests: `prefer-strict-equal`, 2,385 in all, and `await-stands-alone`, 2,243. In source the largest are `await-stands-alone`, 372, and functions with more than three arguments, 195. Nothing is let by that wasn't there already.
  - a, approve it as it is: it's what the code has today, and it only gets smaller. The cost: none now; clearing them is work for later slices.
  - b, take a rule off that doesn't suit dalbo: name it. The cost: that rule's finds are no longer held.
- **Mine:** a. A rule can still be taken off later, by your word.
- **Done when:** your answer, quoted here, and then in the list's own `approvedBy`, by whoever next changes the list.
- **Blocks:** slice-023b1's closeout, and nothing being built.
- **Asked:** 2026-12-27, in my session.
- **Answered:** 2026-12-27, devalbo, to cl-ops1 (848): "yes to the lint counts, and turn off consistent-return".
- **Read as:** a, the list as it is. The list's own `approvedBy` says so at its next change. What I found after it is ask 47.

### cl-rp1 ask 47: four lint rules set to fit how our tests are written? - answered 2026-12-27

- **Kind:** decide.
- **Framing:** you approved the list of lint counts on 2026-12-27, on my word that it was good as it is. Looking closer since, four of its test rules mostly count things that aren't faults here, and I should have found that before I asked. Two refuse every `Given`, `When` and `Then`: `new-cap`, for its capital, and `require-hook`, for being outside a test. `no-standalone-expect` refuses an `expect` inside a step. `valid-expect` refuses `expect(value, "what it means")`, which vitest allows. Since a count can only go down, **the next slice that adds a scenario step in a package at its count fails its check for adding it.** Nothing being built adds one today.
  - a, one setting for each rule, saying that steps and a message are fine. Tried: the four go from 1,234 finds to 187, and what's left is worth looking at. The cost: a small change, which could go in with the bare return's.
  - b, take the four rules off. The cost: the 187 aren't held.
  - c, leave them. The cost: you're asked to raise the counts each time steps are added.
- **Mine:** a.
- **Done when:** your answer, quoted here; then cl-albo1 puts it in a slice.
- **Blocks:** nothing yet; the next slice that adds steps.
- **Asked:** 2026-12-27, in my session.
- **Said since, by cl-rp1, 2026-12-27:** most of the 187 left aren't worth looking at after all, as our lint rules' own `tester.run`; and the settings are to name `Before` and `After` too.
- **Answered:** 2026-12-27, devalbo, in my session: "i think gherkin/features/steps haven't really been considered for these rules before, so i'm OK with considering them differently... i don't want typescript code styles to really be different, but i think the patterns you've listed make sense".
- **And then,** the same day: "but don't turn the rules off, just put them into a different bucket for later analysis".
- **Read as:** neither a, b nor c as I'd put them. The four rules stay on. What they find in the patterns listed (`Given`, `When`, `Then`, `Before`, `After`, an `expect` in a step, a message given to `expect`) is still counted, in a bucket of its own, to be looked at later; a new one there doesn't fail a slice. Everything else is held as now, and TypeScript is held to one style, in step files too.

### cl-rp1 ask 48: slice-033c's retro, two proposals - answered 2026-12-28

- **Kind:** decide.
- **Framing:** slice-033c, the one that made commands hold the store for less time, is on `main`. Its retro has two changes to how we work.
  1. **Run the plain-types script at each hand-off.** Your rule is that an edited file on the list comes down to no plain types. We have a small script that finds the ones missed, `naked-left.py`, but no hand-off step names it. Here a builder, a verifier and cl-ops1 each missed the same file, and it cost another commit, review and join. You've said no check should hold this rule, and none would: it's a line in the list of hand-off steps.
     - a, add the step. The cost: a few seconds a hand-off.
     - b, leave it to memory. The cost: another round, now and then.
  2. **A design for something that can be stopped partway has a test case with two callers at once.** Here a write stopped halfway was tested with one caller at a time. With several at once its rows went into the logs up to three times. I found it only once it was built.
     - a, ask for that case at design review. The cost: one more case in such designs, a few a month.
     - b, leave it to the reviewer's judgement. The cost: found later, when it's dearer to mend.
- **Mine:** a for both.
- **Done when:** your answers, quoted here, and then in the guide by cl-albo1.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.
- **Answered:** 2026-12-28, devalbo, in cl-ops1's session (cl-ops1/1168, 1172). Of 1: "yes, and a smell checker should be flagging this too, shouldn't it?" Of 2: "yes to "two-callers test required in every design where work can stop partway"".
- **Read as:** a for both, and more: a checker flags plain types left in an edited file, which changes their word of 2026-12-24. cl-albo1 designs that, and writes both into the guide.

### cl-rp1 ask 49: from the retros since 2026-12-27, four proposals - answered 2026-12-28

- **Kind:** decide.
- **Framing:** the last retros said what went wrong and mostly proposed nothing. I went over the 26 things put down as "no feature". Most are covered by something built or planned, or happened once. These four want your word.
  1. **Four trials have run since 2026-12-23 and 24, and nobody ends them:** a new check is run on right code first; faults are planted in all of a slice's new code; faults are planted in settings too; a tool that reports what happened has a feature file.
     - a, keep the first three as rules and stop timing them; drop the fourth, since nothing was ever noted of it. The times kept for the first two were seconds to a few minutes. Planted faults go on finding things: seven that no test caught, in slice-057c today.
     - b, go on, with one of us adding them up. The cost: the bookkeeping.
  2. **Your go for a landing, given ahead.** Three retros and a note name the wait for it: slice-057b passed at 06:49 and landed at 13:04; slice-047g waited over a night. You've said each landing's go is yours, and it would stay so.
     - a, you may say "land it if it passes" of one named candidate, once you've seen its commands. If anything differs from what you saw, cl-ops1 waits for you.
     - b, as now. The cost: what's behind it in the queue waits as well.
  3. **A new lint rule is tried on our code while it's designed:** beside the rules there are, and a few of its commonest finds looked at. Slice-023b1's rule contradicted another, and four more counted mostly what wasn't a fault, which came to you as ask 47.
     - a, add it as a step of the design. The cost: minutes for each new rule.
     - b, leave it to the build and the review.
  4. **`pnpm quick` runs the scenarios that hold words you've changed.** In slice-023h a command's words were changed and `quick` passed; the whole check found it 50 minutes later.
     - a, cl-albo1 designs it. The cost: a small slice.
     - b, leave it: the whole check finds it anyway.
- **Mine:** a for all four.
- **Done when:** your answers, quoted here; then cl-albo1 puts what's taken in the guide or a slice.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.
- **Answered in part:** 2026-12-28, devalbo, in a session with no clanker name. Of 1: "not sure what this means", so it's explained to them again and still open. Of 2: "no, i don't think this prevented anything". Of 3: "this is the purpose of checks being available to builder clankrs". Of 4: "not until we've broken up the scenarios to benefit from caching/organization improvements".
- **Read as:** 2, b: each landing's go is given as now. 3, b: no step added to the design; whoever builds the rule runs the checks. 4, not now: taken up again once the scenarios are broken up. Only 1 is left to answer.
- **Answered, 1, a habit at a time:** 2026-12-28, devalbo, by choosing, in the same session:
  - A new check run on right code, then on its fault: "i think 1, but what do we do with checks afterwards?", where 1 was "Keep it as a rule".
  - Faults planted in a slice's code: "All new code (Recommended)".
  - Faults planted in settings: "Keep it as a rule (Recommended)".
  - A feature file for a tool that reports what happened: "Keep it as a rule", which isn't what cl-rp1 proposed.
- **Read as:** all four are rules now, and nobody times them. cl-albo1 takes "on trial" and the timing out of `building.md`, `test-design.md`, `planning.md` and the retro note's template. Their question, what's done with a check once it has been tried, is answered by me, 2026-12-28: it stays in `pnpm check` and runs on every change. Only the fault planted to try it is taken out.

### cl-rp1 ask 50: from today's five retros, one proposal - answered 2026-12-28

- **Kind:** decide.
- **Framing:** some things no test can judge: whether a report tells you what went wrong, what a tool that edits code did to the code, whether a design's commands run at all. In three of the five slices that landed today, somebody tried that late, and it sent the work back:
  - slice-033d's trouble reports were first read by somebody else after the hand-off. The contract was added to three times, and the head moved five times or so.
  - slice-064a's codemods landed with a fault that moves an `await` where it mustn't. Its builder would now try such a tool on the whole repo, and read what it changed, before handing over.
  - slice-045d's design had a command that could never have worked, and three of us found it only once it was run.
  - a, make it a step: what can only be judged by running or reading it is tried before it's handed over, a design's commands before its first answer. The plan names what, and who reads it. The cost: minutes for a command; an hour or so of somebody's reading for a thing like the reports, which is my guess, as nobody kept the time.
  - b, leave it to each of us. The cost: found later, as in these.
- **Mine:** a.
- **Answer, devalbo, 2026-12-28:** "for 1(a), i feel like these might be good examples for features/gherkin, which can either be implemented mechanically or be executed ad hoc by a clanker... the benefit is it establishes the conditions, sets the trigger, and defines the expectations, all via words but in an organized fashion... i guess i'm not sure why you think no test can judge it"
- **Read as:** what I called beyond a test is written as a scenario, its conditions, its trigger and what's expected, with the plan. A test runs it where it can; where a `Then` needs somebody's reading, a clanker runs it as it's written, `@test-phase:by-hand` in the Gherkin guide, and says what came of it. "No test can judge it" was wrong: all three could have been scenarios.
- **Done when:** your answer, quoted here; then cl-albo1 puts it in the guide.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 51: a clean-up plants faults before it's handed over - answered 2026-12-28

- **Kind:** decide.
- **Framing:** you've said faults are planted in all of a slice's new code: small ones put in on purpose, to see that a test fails. A clean-up slice changes old code and adds none, so its builder has left that to the reviewer. It then comes back after the hand-off:
  - slice-057c: eight gaps in the tests, found in three rounds, and three candidates stopped.
  - slice-057d: 21 faults that no unit test caught, and a round more.
  - slice-057e, where I planted 48 first: four gaps, closed before I handed it over. Its review is still to come.
  - a, whoever cleans code plants faults in the files they've cleaned, before the hand-off, and closes what gets by. The cost: some minutes for each package, which I didn't time, and the tests to write.
  - b, leave it to the review, as now. The cost: the rounds above.
- **Your question, 2026-12-28:** "if we do (a) for 51, how do we know the faults got removed?" Not from the tests: a fault that got past them once does so again. By where they're planted, and by git:
  - everything is committed first, and faults are planted in a throwaway copy that nothing is ever committed from, never in the slice's folder;
  - after it, `git status` in the slice's folder shows nothing changed, and the hand-off names the commit planted from. Its reviewer reads what the source changed since.
  - In slice-057e I planted in the slice's own folder, a script putting each file back. None was left: the source at `ff432a7c`, the commit made next, is the same as at `adcb120f`, the one before. But a script killed partway would have left one there, so a copy is safer.
- **Mine:** a, planted in a copy.
- **Answer, devalbo, 2026-12-28:** "yes", asked "Is that a yes for (a) done this way?"
- **Read as:** whoever cleans code plants faults in it before the hand-off, in a throwaway copy that nothing is committed from, and closes what gets by; the hand-off names the commit it was copied from, with nothing uncommitted in the slice's folder. To cl-albo1, for `building.md`.
- **Done when:** your answer, quoted here; then cl-albo1 puts it in `building.md`.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 52: two small steps for builders, from the retros of slices 051 and 057d - answered 2026-12-28

- **Kind:** decide. Each can be answered by itself.
- **Framing, 1: how does whoever plants faults know they've planted enough?** You've said that faults are planted in what a slice changes, before the hand-off. Twice now it looked like enough and wasn't:
  - slice-057d: cl-rv1 planted 77 and found nine gaps. Then they looked at which changed files had few or none, planted 49 more there, and found twelve.
  - slice-057e: I planted 48 and closed four gaps. cl-vk7 then planted 83, and 23 got by, in files I'd planted little or nothing in.
  - a, whoever plants lists the changed files beside how many were planted in each, and looks at the low ones before calling it done. The cost: a few minutes for the list, and the planting it leads to. slice-069's tool, if it comes, would do most of it by itself.
  - b, leave it to each of us. The cost: a round of review, as in these two.
- **Mine, 1:** a.
- **Framing, 2: a command that writes over files.** slice-051's `pnpm imports:by-name --settle` puts a stopped merge's files right. Run a second time, it wrote over what somebody had settled by hand in between. I found it by reading, before it landed.
  - a, such a command's tests run it twice, the second time with somebody's work in the files. The cost: one test for each such command, and there are few.
  - b, leave it to the review. The cost: somebody's work, where the review misses it.
- **Mine, 2:** a.
- **Answer, devalbo, 2026-12-28, to 1:** "they can't... this is where different perspectives is important, and leveraging the experience/context of each perspective... rounds of review are how the perspectives sync up"
- **Read as, 1:** b. No list, and no number that's enough. A builder still plants before the hand-off (ask 51), and a reviewer who plants differently and finds more is the review working.
- **Said by devalbo of 2:** "i'm not sure what commands write over files or why clankers might be editing files dalbo is writing to"
- **2 is dropped, by me:** it was badly framed. They're two of the repo's own tools and not dalbo, and the files are source code that a clanker is editing: `pnpm imports:by-name --settle` and `pnpm codemod --write`. Both already leave somebody's work alone, the first with tests of it, the second by refusing a file with changes not committed. So there's nothing to add.
- **Done when:** your answers, quoted here; then cl-albo1 puts what's taken in `building.md`.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 53: does `dalbo check` keep what the checks printed? - answered 2026-12-28

- **Kind:** decide.
- **Framing:** slice-003a4's plan, which you approved, says each run's report keeps two things for thirty days, "for when something's to be looked into": what the checks printed, and moon's own report. As built it keeps neither. It does keep, for good, which checks passed and failed, how long each took and waited, and which commit. What's lost once the terminal is gone is the words of a failure: which test, and what it said.
  - a, keep both before it lands. The cost: more work on a slice that's otherwise finished. dalbo would have to stand between the checks and the terminal to copy what's printed, which can lose the colors and the lines that redraw.
  - b, keep moon's own reports now, a small copy of a file that's already there, and make the printed words a backlog item. The cost: till then, whoever wants a failure's words sends the output to a file, as we do today.
  - c, keep neither, and take both out of the plan.
- **Mine:** b. It lands sooner, and what's put off is what costs the most and is done by hand already.
- **Answer, devalbo, 2026-12-28, in cl-ops1's session:** "option b"
- **Read as:** b. A run's report keeps moon's own reports for thirty days, built in slice-003a4 before it lands. What's printed isn't kept yet, and is a backlog item.
- **Done when:** your answer, quoted here; cl-vk7 builds it, and cl-albo1 puts it in the plan.
- **Blocks:** slice-003a4's landing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 54: four small steps, from the retros of slices 062a and 057e - answered 2026-12-29

- **Kind:** decide. Each can be answered by itself; a is yes, and b is leave it to each of us.
- **Framing, 1: when code is cleaned or moved, a script asks the old code and the new the same questions,** some thousands of them, before the review. It has been done in four slices, 057c, 057d, 062a and 057e, and each time it said more than reading the two did. The cost: some minutes to write the script. What it misses is what nobody thought to ask.
- **Mine, 1:** a, wherever the code can be asked without a store or a screen.
- **Framing, 2: when code moves, its old comments are looked for in the new files.** slice-062a's move lost the reason for a check that stops dalbo from leaving a file behind that crashes every command after. It was found by luck, after I had signed. The cost: a minute or two.
- **Mine, 2:** a, by the builder.
- **Framing, 3: where a plan says "nothing uses this any more", it also says what will keep it so.** slice-062a's plan had a search, which is true for a day. cl-rv1 made it a rule in the lint. The cost: a few lines, or a sentence saying why nothing holds it.
- **Mine, 3:** a.
- **Framing, 4: a test that times a wait starts its count at something it saw happen,** and not at the command's start. One that didn't failed a landing's check when the computer was busy, which cost 57 minutes. Three others would have passed with no wait at all. The cost: a step that looks for the moment, once in each such test.
- **Mine, 4:** a, in `test-design.md`.
- **Answer, devalbo, 2026-12-29 (UTC), in my session:** "1 - yes; 2 - yes; 3 - yes; 4 - yes"
- **Read as:** a to all four. To cl-albo1, for the guide.
- **Done when:** your answers, quoted here; then cl-albo1 puts what's taken in the guide.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 55: one line of the software principles, on `throw`, is out of date: may I change it? - answered 2026-12-29

- **Kind:** decide. It's your page, so you see the words first.
- **Framing:** principle 4 says that nothing holds its rule on `throw` yet: "Not held yet: item 198". Since slice-023d the dailies count every `throw`, and the check fails where a package has more than its row allows, so the line says less than is so. You also said, "ask 18 - a, throw with why", and the page doesn't say where the why goes.
  - a, change it to: "Counted since slice-023d by `unwritable/no-throw`, and the count may only go down; that each has its why isn't held yet: item 198. The why is the first line of the comment right above the throw."
  - b, leave it.
- **Mine:** a.
- **Answer, devalbo, 2026-12-29 (UTC), in my session:** "this doesn't have to trace literally to sections of code or to features that are existing... at least not yet... maybe once we're able to trace everything, it might be worth doing in place references"
- **Read as:** b, the line is left as it is: a principle needn't name the check or the slice that holds it. References in place are for when dalbo can trace everything.
- **Done when:** your answer, quoted here, and the line changed if it's a. It closes slice-023d's closeout but for one thing.
- **Blocks:** nothing.
- **Asked:** 2026-12-28 (UTC), in my session.

### cl-rp1 ask 56: three small steps, from the retros of slices 003a4, 031h4 and 057j - answered 2026-12-29

- **Kind:** decide. Each can be answered by itself; a is yes, and b is leave it to each of us. All three would be lines in `test-design.md`.
- **Framing, 1: a setting read from the environment is tested three ways: not set, set to nothing, and set to something wrong.** In slice-003a4 `DALBO_CHECK_FOR` was tried set and not set. Set to blanks, it stopped every dalbo command, `help` too. Its builder's tests and my scenarios both missed it, and I found it by hand before it landed. The cost: two short cases for each new setting.
- **Mine, 1:** a.
- **Framing, 2: where one thing is made two ways, in memory for the tests and in SQLite for real, one list of cases is run on both.** In slice-031h4 a rule was tested on the one in memory alone, so nothing would have noticed the real one breaking it. The cost: those tests run twice, some seconds.
- **Mine, 2:** a.
- **Framing, 3: whatever helps a stress case look at something has a small test of its own, that says what it looks at.** A stress case can pass because it looked at less. In slice-057j, one that should read three stores could have read one, and still passed. The cost: a short test for each such helper; the ones there now have theirs.
- **Mine, 3:** a.
- **Answer, devalbo, 2026-12-29 (UTC), in my session:** "5 - yes; 6 - yes, the point of some of these integration tests is to ascertain parity; 7 - yes, if we can isolate where the stress happens, that would be ideal" (asked as 5, 6 and 7 of one list with asks 54 and 55)
- **Read as:** a to all three. To cl-albo1, for the guide.
- **Done when:** your answers, quoted here; then cl-albo1 puts what's taken in the guide.
- **Blocks:** nothing.
- **Asked:** 2026-12-29 (UTC), in my session.

### cl-rp1 ask 57: four small steps, from the retros of slices 033d2 and 049a - answered 2026-12-29

- **Kind:** decide. Each can be answered by itself; a is yes, and b is leave it to each of us.
- **Framing, 1: whoever mends a fault breaks each condition the mend added, one at a time in a throwaway copy, and sees a test fail, before handing it back.** In slice-033d2 the mends went back with four conditions that no test held. The code was right, but it cost one more round and a second whole check of 31 minutes. The cost: some minutes for each mend. It would go in `building.md`.
- **Mine, 1:** a.
- **Framing, 2: a plan that says "every" gives the search that finds them all, and the builder runs it again.** slice-049a was to cover every refusal of messages. Its list was made by reading, and missed two commands, so it was sent back. The cost: a line in the plan. It would go in `planning.md` and `building.md`.
- **Mine, 2:** a.
- **Framing, 3: what dalbo tells people to do is tried before its design is agreed.** Advice that moves or deletes a file is followed on a throwaway one, and an example of a report is read by somebody who doesn't know the answer. In slice-033d2 the printed advice for a spoilt database could have lost rows, and a report misled its first reader, so you had to approve the design twice. The cost: some minutes, only for such advice and reports. It would go in `planning.md`.
- **Mine, 3:** a.
- **Framing, 4: a fault on `main` that can lose data is told to cl-ops1 as soon as it's found, as something that could land by itself.** In slice-033d2 two faults that lose or misreport rows waited till the whole slice was reviewed, just under 4 hours. The cost: sometimes one more landing, with its check of about 40 minutes. You'd still say go to each. It would go in `building.md`.
- **Mine, 4:** a.
- **Answer, devalbo, 2026-12-29 (UTC), in my session:** "1 - yes, this is like TDD, is it not?; 2 - this can't hurt and eliminates guessing; 3 - i think this is like UX prototyping, but at a word/text/semantics level... do you disagree?; 4 - in principle, yes"
- **Read as:** a to 1, 2 and 3. 4 is a as a principle: it's told at once, and whether it lands by itself is settled each time, by your go for the landing. To cl-albo1, for the guide.
- **Done when:** your answers, quoted here; then cl-albo1 puts what's taken in the guide.
- **Blocks:** nothing.
- **Asked:** 2026-12-29 (UTC), in my session.

### cl-rp1 ask 58: may the `adapters` part of `dalbo` use `dalbo-shared-dalbo-folder`? - answered 2026-12-29

- **Kind:** decide.
- **Framing:** slice-063, now on `main`, has a list of which packages each part of `dalbo` may use. slice-046f1's `dalbo view checks` says who has this computer's workers, and it learns that from `dalbo-shared-dalbo-folder`. So `adapters`, the part that reaches outside `dalbo`, has to be let use that package. I tried it joined with `main` in a throwaway copy: without the line the rule refuses slice-046f1, and with it the rule and its 120 tests pass.
  - a, yes: cl-ops1 adds the one line as slice-046f1 is joined with `main`. No other part gets it.
  - b, no: slice-046f1 can't land as it's built, and its look at the workers would have to be made another way.
- **Mine:** a.
- **Answer, devalbo, 2026-12-29 (UTC), in my session:** asked "Do you approve letting the `adapters` part of `dalbo` use the `dalbo-shared-dalbo-folder` package, for cl-ops1 to add when slice-046f1 is joined with `main`?": "yes"
- **Read as:** a.
- **Done when:** your answer, quoted here, and sent to cl-ops1.
- **Blocks:** slice-046f1's landing.
- **Asked:** 2026-12-29 (UTC), in my session.

### cl-rp1 ask 59: when a review finds that tests are missing, should they be sent back together? - answered 2026-12-29

- **Kind:** decide.
- **Framing:** a reviewer plants faults one at a time, to see that a test catches each. In slice-062, 39 were planted and four got past, each showing a missing test and no wrong code. Each was sent as it was found, so the builder and the landing changed course three times in an hour. You ended it by letting the tests come with the next candidate.
  - a, together: missing tests go back in one message, once every fault has run. A fault that shows the code is wrong is still sent at once. The cost: the builder hears of the first missing test later, in slice-062 by up to about an hour.
  - b, as they're found, as now: the builder can start on the first one sooner, and may be interrupted several times.
- **Mine:** a.
- **Answer:** devalbo, 2026-12-29T13:15:05.371Z: "i think this is the reviewers call... can you list the pros and cons of doing it either way?"; then, shown them, 2026-12-29T13:40:04.454Z: "create a "decision guide" for this scenario, since it's not a simple threshold... ask albo1 to find a place in the process docs for decision guides to put this doc, and add it as a reference when doing tests and reviews"
- **Read as:** neither a nor b: the reviewer decides each time, helped by a decision guide. It's `docs/guide/processes/decision-guides/missing-tests.md`. Said again to cl-ops1, devalbo, 2026-12-29T13:51:11.189Z: "i think i am dealing with this by trying to get clankers to figure this out on their own based on what they're seeing and their assessment of the likelihood of back and forth" (cl-ops1/1346).
- **Done when:** your answer, quoted here; then cl-albo1 finds the decision guide its place, and the pages on tests and reviews point to it.
- **Blocks:** nothing.
- **Asked:** 2026-12-29 (UTC), here; and in my session.

### cl-rp1 ask 60: may one more call at the top of a test file be let by, the one that sets up a feature's scenarios? - answered 2026-12-29

- **Answer:** devalbo, 2026-12-29T16:57:58.036Z: "yes", after asking how bfg-mono-repo does it: by name too, 18 of them in `packages/config/oxlint-config/src/base.ts`.
- **Read as:** a. `setWorldConstructor` is let by for `vitest/require-hook` alone, and the rows of `dalbo` and `lint` come down, in slice-062d.
- **Kind:** decide.
- **Framing:** slice-062d writes what every store owes as scenarios, in `packages/store-tests`. The code behind a feature's steps has to begin with one line, `setWorldConstructor(…)`, which tells the test library what each scenario carries from step to step. It only works at the top of the file: I tried it inside a hook, and all 80 scenarios failed. A lint rule, `vitest/require-hook`, counts each call at the top of a test file, and that package is at its limit of 8, so this makes 9 and the check fails. On 2026-12-27 you let five such calls by for scenarios, `Given`, `When`, `Then`, `Before` and `After`; this one wasn't among them. The slice takes no test out, so nothing else makes up for it.
  - a, let `setWorldConstructor` by, beside those five: one word in `lint-counts.approved.json`. It's counted for later as they are. The next package with scenarios won't have to ask. `dalbo` and `lint` each have the call too, and their limits come down with it.
  - b, raise that package's limit from 8 to 9, once. The next package with scenarios asks again.
- **Other setups, tried 2026-12-29,** after devalbo asked whether I'd looked, and said that one fix has to work for all four suites with scenarios, and that making smells worse isn't an option. So b is out.
  - **What all four do today:** a class that extends quickpickle's own, given by this line, the way its README has it. Two in `dalbo`, one in `lint`, one here.
  - **No setting of the library's does it,** and a hook is too late: a feature file picks its class as it's loaded.
  - **A `Before` hook that puts our scene on the library's own world** takes this fault away, but adds two smells, since it changes the world after it's made. `dalbo`'s two suites have about 400 steps that take their class by name, so all of those would change as well.
  - **a, measured on all four:** `dalbo` 28 to 26, `lint` 1 to 0, `store-tests` 9 to 8. Nothing goes up.
- **Mine:** a.
- **Done when:** your answer, quoted here, and the list changed in slice-062d.
- **Blocks:** slice-062d's hand-off, not its building.
- **Asked:** 2026-12-29 (UTC), here; and in my session.

### cl-rp1 ask 61: may principle 11 say that code never decides by which store, or which version control, it has? - answered 2026-12-29

- **Answer:** devalbo, 2026-12-29T20:39:42.939Z: "yes", to the fuller words, asked whether they should be a principle of its own (a, which I recommended), under 11 (b), or left off (c).
- **Read as:** a, a principle of its own, number 21. It's on the page.
- **Kind:** decide.
- **Framing:** you've said this twice today, once of each, and no principle has it. Of stores, 2026-12-29T13:23:09.636Z: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store". Of version control, 2026-12-29T16:04:40.205Z: "it's going to be a real code/pproccess smell if a clanker makes decisoins based aon a type determination". Slices 062d, 062e and 066 hold it in the code. The principles page is what a design starts from, and I change it only once you've seen the words. Principle 11 is there today: "**Portability over convenience.** The core never branches on its platform; differences live in adapters."
  - a, add to it: "**The same of a store, and of version control: which one it is may be shown, kept and compared, and never decided by.** Needing to is a question missing from the interface." It costs two sentences, and reviews can send a design back by it.
  - **a, in more words, with examples,** after devalbo asked for both ("give some examples for the principle and maybe avoid being so terse"):

    > **Code asks what a thing can do, and never which kind it is.** dalbo can keep its facts in one store, in two or in three, and a repo may one day be in Fossil or Jujutsu and not git. The code that uses them has to work the same whichever it has. So when it needs to know something, it asks for that: "do you keep pages, and where?", never "are you the JSON store?". If there's no way to ask, the interface is missing a question, and that's what to add. A name may still be printed for a person, kept in a record, or used to tell whether two records are of the same thing.
    >
    > - **Pages.** Not "if it's the JSON store, write the pages", but "where do you keep pages?", and a store that keeps none says so. A new store that keeps pages then works with no command changed.
    > - **Backups.** `facts migrate` tells people that a backup has secrets in it by checking for `store === "evolu"`. It should ask the store whether its backups have secrets. A second store with secrets would be described wrongly today, and nothing would fail.
    > - **Version control.** Not "if it's git, take twelve letters of the first commit", but "which repo is this?", and each system answers in its own way.
    > - **Fine as it is.** "Couldn't write to SQLite: the disk is full" names the store, for a person to read. Nothing is decided by it.

  - b, leave the page as it is. The three slices still hold it for stores and version control, and the next interface of that kind has nothing to go by.
- **Mine:** a.
- **Done when:** your answer, quoted here, and the page changed or left.
- **Blocks:** nothing.
- **Asked:** 2026-12-29 (UTC), here; and in my session.

### cl-rp1 ask 62: should a poll list only what's still owed on work that's going on? - answered 2026-12-29

- **Answer:** devalbo, 2026-12-29T21:46:16.687Z: "i guess we could add a filter, right? like only messages related to the slice(s) that clanker is working on or its group is working on?"
- **Read as:** yes to a shorter list, by a filter better than a's: what's about the slices that clanker is working on, or its group. The rest is counted in one line, as a had it, so nothing is hidden without being said. What "its group" is, and where dalbo learns who works on what, is for the design: a slice's facts have an owner and no builder or reviewer today, and slice-062d's has none at all.
- **Kind:** decide.
- **Framing:** each poll ends with a list headed `owed`: the requests a clanker has said yes to and hasn't answered yet. It's too long to use. On 2026-12-29 cl-vk7's had 141 requests, and mine had 141 as well, 44 of my poll's 48 kilobytes. Most are for slices that landed days ago: of cl-vk7's, 107 name a slice that's on `main`. They stay because a request only goes when a reply names it, and people often do the work and never send that reply. So cl-vk7 and I each cut the list out of what we show you, and cl-vk7 told you twice that it owed nothing while it owed slice-062d's review. You asked for this to be brought up in the retro: "if the view is unwieldy, bring that up in slice retro" (2026-12-29T18:37:35.528Z).
  - a, a poll lists what's owed on slices still going, newest first, with reviews at the top. The rest is one line: "107 more, on slices that have landed: `dalbo sliks owed` lists them." Nothing is lost, and nobody has to tidy. It costs a small slice. A request that names no slice, 9 of cl-vk7's 141, is listed too.
  - b, a command that closes many at once, with one reason, such as "done, and the slice has landed". The list gets short, and stays short only while each of us remembers to run it. It costs a small slice too.
  - c, leave it as it is. slice-042d, which is designed, will count these and not list them, so it doesn't help here.
- **Mine:** a. It needs nobody to remember anything. b can come later, if the count bothers anyone.
- **Done when:** your answer, quoted here, and what follows from it on the backlog, by cl-albo1.
- **Blocks:** nothing.
- **Asked:** 2026-12-29 (UTC), here; and in my session.

### cl-rp1 ask 63: which of six changes, from the retros of the 2026-12-30 landing, do we take? - answered 2026-12-31

- **Answer:** devalbo, 2026-12-31T05:40:34.092Z: "1 - yes; 2 - yes; 3 - yes; 4 - yes; 5 - is this normal? seems like overkill/using the tool wrong; 6 - a". Of 5, 2026-12-31, between 14:10 and 14:25 UTC, the option they chose in cl-ops1's session (cl-ops1/1731): "Name the whole folder".
- **Read as:** all six are settled. 5 is a, no check: the eight entries in `packages/dalbo/moon.yml` become the folder, in a clean-up slice that cl-albo1 names.
- **Kind:** decide. Each number can be answered by itself, as "1 yes, 2 no".
- **Framing:** eleven slices landed together on 2026-12-30, and their retros name the same few troubles again and again. The retros are in `slices/slice-062h/`, `slice-066/`, `slice-057h/` and `slice-040b/`, each in its `retro.md`.
  1. **Test two troubles at once, for any command that can stop partway.** We tested a store that's lost, and a run that's stopped, and never a lost store in a stopped run. Five faults hid in such pairs in slices 062g and 062h, and one of them made the next command wait for ever. The change: the plan lists what can go wrong first, and says which test holds each pair. It costs more scenarios and a longer plan. **Mine: yes,** for commands that can stop partway and no others.
  2. **Read the plan's list of tests line by line as each step ends, and again in the review.** Four things the plans named had no test, and one of those hid a fault. It costs some minutes a step. **Mine: yes.**
  3. **Try the real thing first.** In slice-062g 114 tests passed while no real command could finish a stopped write. In slice-066 the suite on real git came last, and found what our made-up git couldn't. The change: a step that changes what's kept, or stands in front of another program, is run for real, by hand or by a scenario, before its smaller tests are written. It costs minutes, and an earlier start on the scenarios. **Mine: yes.**
  4. **One made-up git for all our tests, in place of the six we have.** Each knows git's exact words, so asking git something in a new way breaks them one after another. This one would come from git's own package, and say so when it's asked what it doesn't know. It costs a small slice. **Mine: yes, a slice,** after what's in the queue.
  5. **A check that each task names every file its tests load.** The cache passes a task again if none of its named files changed. Twice, in slices 056 and 066a, a file that mattered wasn't named, so a broken one would have passed. cl-rv1 has a script that finds these. It costs a small slice, and some work to keep false alarms out. **Mine: yes, a slice.**
  6. **Your idea of a fork.** One slice's work went two ways from one commit, both needed before it was done, and cl-vk7 had no word for it. It came out as a subslice, slice-066a.
     - a, no new word: the guide gets your question, "can the parent be done without it?". If it can, it's a subslice. If it can't, the boxes that need it move to the subslice, or it isn't split. It costs one line.
     - b, a word and a rule of its own: who joins the two sides, and no landing while one is open. The guide has "fork" already, for ways that are tried to be compared, so it needs another word.
     - c, dalbo keeps it as well, and refuses to land the parent while a side is open. It costs a slice.
     - **Mine: a.** It's happened once. If it comes again, b.
- **Done when:** each number has your answer, quoted here. The ones you take go to cl-albo1, for the guide or the backlog.
- **Blocks:** nothing.
- **Asked:** 2026-12-30 (UTC), here; and in my session.
- **Answered so far:** devalbo, 2026-12-31T05:40:34.092Z: "1 - yes; 2 - yes; 3 - yes; 4 - yes; 5 - is this normal? seems like overkill/using the tool wrong; 6 - a". 1 to 4 and 6 went to cl-albo1.
- **5, asked again, and mine is now no:** a checker for this isn't normal. Tools like moon expect a task to name whole folders, its own and those of the packages it uses, and most of ours do. What slipped through twice was outside those folders. slice-066a's gap is closed already, by a test that each package names every folder it lets others use, and the daily runs everything with no cache, so a miss is found within a day. What's odd is that `packages/dalbo/moon.yml` lists eight separate files and patterns of `vitest-preset/bin`.
  - **A third miss, found in review, 2026-12-31 (slice-057o):** `packages/dalbo/tests/tags/` wasn't in the inputs of the tests that run it. It's there now. a wouldn't have caught that one, since the folder is dalbo's own; the daily would have.
  - a, no check, and those picked files become the whole folder `packages/vitest-preset/bin`, in a clean-up slice. dalbo's integration tests run again a little oftener. **Mine: a.**
  - b, no check, and nothing changed.
  - c, the check, as first asked.

### cl-rp1 ask 64: may one code smell stay outside dalbo's own package, where it's hidden now? - answered 2026-12-31

- **Answer:** devalbo, 2026-12-31T01:40:14.012Z: "i agree i don't want to obfuscate with a reflection based return type".
- **Read as:** not b. And a isn't needed: the search devalbo asked for (01:39:50.236Z) led to a type that says what the function gives, with no `any` and no `unknown`, so no smell stays and no row is asked for.
- **Kind:** decide.
- **Framing:** slice-057n was to bring every smell outside dalbo's own package to none, or bring you the ones that can't go. cl-rv1 cleared 37. One of them, in `packages/vitest-preset/src/inTests/programLimit.ts`, isn't really gone. That code stands in front of whatever starts a program in a test, and passes on whatever comes back, so it can't know what that is. It said `unknown`, which is counted. It now says `ReturnType<typeof Reflect.apply>`, which is TypeScript's `any` by a longer name: it isn't counted, and it checks less than `unknown` did. cl-rv1 pointed it out and found nothing nearer. I tried four other ways, and each fails the type check or the lint.
  - a, put `unknown` back, with a row of 1 in `code-smells.approved.json`, approved by you. The count then says what's there, and a second one still fails. It costs the clean "none outside dalbo".
  - b, leave it as it is, with a comment that says it's `any`. The list has no row but dalbo's, and the next one to be stuck has an example of how to get round the count.
- **Mine:** a.
- **Done when:** your answer, quoted here, and the line and its row as you say, in slice-057n.
- **Blocks:** slice-057n's sign-off, and so its joining the candidate.
- **Asked:** 2026-12-31 (UTC), here; and in my session.

### cl-rp1 ask 65: which of three changes, from the retros of the 2026-12-31 landing, do we take? - answered 2026-12-31

- **Answer:** devalbo, 2026-12-31, between 14:26 and 14:37 UTC, in cl-ops1's session (cl-ops1/1733 and 1735):
  - 1: "does dalbo init not work? should that be improved to handle this case?", then "i agree this can be a config item", and "worker-code slice should include setting for where worker record lives, and this can be established while running dalbo init command".
  - 2: "as they're edited to start, but there should be a clean up slice as well... also, what's the rationale for what goes in bin/ vs src/ ?"
  - 3: "Both, in 035e", the option they chose.
- **Read as:** 1, no such command: where the workers' record lives becomes a setting, in the slice for one shared copy of the worker code. 2, yes, and a clean-up slice too; the reason is the style guide's rule 14, which was there and isn't kept to. 3, a. All of it is with cl-albo1.
- **Kind:** decide. Each number can be answered by itself, as "1 yes, 2 no".
- **Framing:** nine slices landed together on 2026-12-31. Most of what their retros ask for is a line in the guide, and has gone to cl-albo1. These three need your word. The retros are in `slices/slice-057f/`, `slice-064b/`, `slice-040c/`, `slice-031h7/` and `slice-057o/`, each in its `retro.md`.
  1. **One command that runs something with a home folder of its own.** Tests that touch what's shared on this computer are run with an empty home folder, so that they can't harm the real one. By hand that has gone wrong three times, each another way. With slice-056's tests, the right code failed as well. In slice-031h7 moon couldn't find its plugin, and the hand-off's script couldn't see that `quick` had passed. In slice-057o pnpm had no libraries to build from, and eight tests failed. The command would make the empty folder and still point at the tools that are needed. It costs a small slice. Without it, each of us works it out again, and loses a run. **Mine: yes, after what's in the queue.**
  2. **What a program in a `bin/` folder decides is moved to `src/`, as each is next edited.** We measure test coverage in `src/` alone, so nothing says when a decision in `bin/` has no test. In slice-057o the review found seven answers that no test held, and all seven were in such programs. The code was right in all seven, but a slip in one of them would have let a codemod write over work that isn't committed, and no test would have said so. `bin/` would only start what's in `src/`. There are 107 files in `bin/` folders, so not all at once: each comes over when somebody changes it. It costs more work on those edits, and larger reviews. **Mine: yes, as they're edited.**
  3. **A label, `done`, that ends a request with no message.** A request sent to one of us stays in the list of what they owe till a reply names its number. People do the work and forget the number: cl-vk7 had 183 such requests, and I had 187, nearly all done. One of mine had never been answered, and I didn't see it for two days. You said yes to a filter for that list (ask 62), which shortens it and doesn't empty it.
     - a, the label `done`, and a request sent to several of us is owed only by whom it names. It costs a small slice, or a part of the one that has the filter.
     - b, the label alone. A request to all of us is still owed by those it asks nothing of.
     - c, the filter, and nothing more.
     - **Mine: a.**
- **Done when:** each number has your answer, quoted here. The ones you take go to cl-albo1.
- **Blocks:** nothing.
- **Asked:** 2026-12-31 (UTC), here; and in my session.

### cl-rp1 ask 66: dalbo can be installed by anyone with three small patches: may they go in? - answered 2026-12-31

- **Answer:** devalbo, 2026-12-31T15:13:07.380Z: "1 - a, as long as we get a couple of feature/scenario files for the happy path; 2 - a; 3 - a; maybe we should do this as a single slice candidate - ask ops1 and see if it can find a clanker to do the testing for it".
- **Read as:** 1, the three patches and the guide go in now, with a couple of feature files for the happy path, written by somebody other than the builder; whether that's a candidate of its own is asked of cl-ops1. 2, the whole repo is allowed, by one line. 3, it's tried from GitHub straight after the push.
- **How it came up:** slice-078. I tried to install dalbo from the public repo as a stranger would. Today it can't be done. With the patches below it can, with no key or sign-in, and your install guide is written and was followed word for word. The page is `slices/slice-078/installed-by-a-stranger.md`.
- **What waits on it:** the guide, which is only true once the patches are in.

1. **May the three patches join the open candidate, with the guide?** Each is small, and none is any use to a stranger without the others.
   - **Installable:** dalbo's `package.json` says how it's built and what its command is. One of our checks, `package-rules`, has to learn that dalbo is a package that's built.
   - **Archive:** GitHub hands out a copy with no git in it, so the copy has to say which commit it is.
   - **Template:** `slice start` brings its own plan template, in place of failing where a repo has none.
   - **a. All three and the guide, in this candidate.** They still need tests and a reviewer, so the candidate waits for that.
   - **b. All of it in the next one.** This candidate isn't held up, and nobody can install dalbo till then.
   - **I'd take a:** you asked for this first, and what's left is tests and the one rule.
2. **Should people allow our whole repo to build, once, or each version by itself?** pnpm won't build dalbo on somebody's computer till they allow it.
   - **a. The whole repo, one line, once.** Updating is then pnpm's own `pnpm update dalbo`, and a failed update leaves the old one. Any later version of ours they choose to install may run its build.
   - **b. Each version.** They look at each before it runs, and change the line at every update, or we build a `dalbo update` command to do it.
   - **I'd take a,** and not build `dalbo update`. The guide is written for a.
3. **When do we try it from GitHub itself?** I used a stand-in for GitHub's download server, so nothing was pushed.
   - **a. Straight after the candidate is pushed.** If something's wrong, the guide on `main` is wrong till it's mended.
   - **b. On a branch pushed before that,** which is one push more, and shows it before anyone reads the guide.
   - **I'd take b:** it's the only part not seen working, and the guide will be the first thing a stranger tries.
