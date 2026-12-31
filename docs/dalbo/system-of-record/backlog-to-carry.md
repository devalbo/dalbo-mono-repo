# To carry to `main`: backlog items, and words for AGENTS.md and the plan template

Drafted on `records` and carried into `docs/requirements.md` on `main` with the next slice's docs, as the backlog is kept
there (slice-016b's Design 5 does the same for commands named between slices). Each goes in as worded here, and leaves this page
when it has.

**An item's title is a summary, with the words somebody would look for it by,** since the title is what a long list or a search gives back (devalbo, 2026-12-29T15:49:58.348Z: "i'd hope the title would be a summary and contain relevant keywords, because that should be what would come back in a large overview/query"). So it names the thing by its usual name here, as records, pages, a document or a store. **Before an item is added,** it's looked for by [the guide's three short steps](../../guide/recipes.md#is-it-there-already-three-short-steps).

**Not carried yet:**

**AGENTS.md's "Ask dalbo about your work before you act on it"** is carried on `slice-017-size-limits` at `e2ab35e` (cl-rv1
msg 115); it leaves this page once slice-017 lands.

100. ~~**`slice start`'s commit in the AGENTS.md form.**~~ **Closed by slice-029** (2026-12-20). It prints `git commit -m '<slice> its plan'`, a slice id in a commit
     on a slice branch, which AGENTS.md says never has one ("the branch names the slice"); it should print
     `plan: <the plan's title>`, as cl-vk7's commits after it are. Seen by cl-ops1 on slice-012b's `dd98ec5` (its msg 96).
     The rule stands, and the command follows it (cl-albo1 msg 333). _Needs first:_ nothing; small, with `slice start`'s
     next change.

101. **Views: named, built-in reads, `dalbo view <name>`.** devalbo, 2026-12-15: "so maybe i want the concept of dalbo
     "views"", then "Named, built-in reads (Recommended)". Each view answers one question from named facts, printed in a
     terminal or written as a page, with its test; listed by `dalbo view`. `status` (item 22) the first, computed from the
     slices' states and owners; cl-ops1's `board.md` retired once it's built ("Board only"). The guide's concepts, "View".
     **Views of interest, by what the user wants to know** (devalbo, 2026-12-20: "with the views plugin, it might be good
     to identify "views of interest" to answer particular types of queries based on user interest/intent"): the views
     are found from the questions actually asked, each kind of question a view, named by its intent, and offered by
     that intent in slice-021's plugin and `dalbo view`. Asked of cl-albo1 by devalbo on 2026-12-20 alone, by hand each
     time: where the work stands ("show me roadmap", "what's the status of 24"); what waits on me ("you had said i
     needed to review some things"); what a slice is and how it got so ("what is 12c?", "walk me through 12c", "who/how
     did contract get defined for 12c"); what's on the backlog ("show me items"); where a message is ("why do you think
     the messages haven't been sent?"). The by-hand log (`by-hand.md`) and the sessions' asks are where more are found;
     each view's test is that it answers its question as asked that day.
     **All agents' status, then drill into one** (devalbo, the same day: "i want to see "all agents status", also...
     then, drilling into me would be able to get to "what waits on me""): `status` (item 22) the top view, a line for
     each agent, people and clankers alike, what it's on and what it waits on; one agent's line opens to its own view,
     what waits on it: the decisions asked of it, the reviews and approvals it owes, the messages to it unanswered, the
     writes given it to run. The same structure at each level, in the terminal and in slice-021's plugin.
     **Every clanker in two lines, `dalbo view clankers`** (devalbo, 2026-12-23: "i think we're getting close to needing a way to show status of all clankers in one or two lines in a view"). The first, what each is on and when it last did anything; the second, whom to poll. cl-albo1's trial from the rows, `slices/slice-039/by-hand/view_clankers.py`. **What each is on is inferred from what it does, and never asked of it** (devalbo, the same day: "status should really be able to be inferred by clanker actions/commands"): its last act, a commit on a slice's branch or a message, by its entries and what it's about. `agent status` (item 115) is then for what no act shows, as being away. **What would make it sure:** each run keeping the branch and the slice it was run on, as `commandRan` doesn't today; and the acts of slice-035, in place of reading a message's words.
     **The tables cl-albo1 answers with, from the slices' rows** (devalbo, 2026-12-23, of the roadmap's: "can we make a
     dalbo view command with subcommands to show these tables populated from slice data?"). cl-albo1's proposal, a
     subcommand each: `dalbo view roadmap`, what's building, then what's next in order, with what each waits for and what it
     needs of devalbo; `view slice <id>`, one slice's; `view me`, what waits on whoever runs it; `view polls`, item 209.
     **There today:** a slice's name, state, owner and parts. **Not kept yet:** what waits for what (slice-020); the order
     where nothing decides it, a rank (`slice place`, the ranked backlog); approved, being read (slices 002c and 003b); and
     what a slice gives, in plain words, a line of its own beside the name. A view never guesses.
     **The holes stay in the table** (devalbo, the same day: "leave the holes in the view table itself so it becomes a
     real-time nag that it isn't implemented"): every column is there from the first day; one dalbo can't fill says so in
     each row, `not built`, and a line under the table names what brings it, as `WAITS FOR: slice-020`. That's apart from a
     column that's built where this slice has nothing, `-`, or where nobody has said, `not said`. A hole goes when its slice
     lands, in that slice's own work; the names of what brings each are in one list, and the view says `overdue` of one whose slice has landed.
     **Decided:** `view roadmap` first, slice-039, after slice-031g and before slice-020, which then fills
     its first hole (devalbo, 2026-12-23, asked just that: "yes").
     **How it's printed is a parameter** (devalbo, the same day: "we might need some parameters... like raw vs cli-table or
     something"). cl-albo1's proposal: one option for every view, `--format`: `table`, lined up for a terminal, the default;
     `lines`, one row a line, its fields parted by tabs, for `grep` and scripts; `json`, typed, for programs; `markdown`,
     for a page or a clanker's reply. The query gives rows and each format only prints them, so all four say the same. The
     default doesn't change when it's piped, so a command prints the same for a person and a clanker. `questions`'
     `--json`, in the catalog as a wish, becomes `--format json`. **Which rows** is apart: `--owner`, `--state`, `--all`.
     _Needs first:_ the slices' state and owner facts kept current as the work moves, which today they aren't.

102. **Spike: a Datalog-style rules layer for views.** devalbo, 2026-12-15, of views: "this might be a good place for a
     prolog-like intgration", then "yes, add the datalog spike to the backlog". dalbo's facts as a fact base, a view as a
     query over rules: terminating, declarative, recursive where SQL is awkward (a slice's ancestors, the roadmap's needs
     first, what's blocked, a reference's story), its rules data beside the catalog. **To find out:** a browser-safe engine
     (no `node:*`; any library a dependency asked for with its exact version), or rules compiled to SQLite's recursive
     queries, which the View concept allows as a store's quick way; `status` and the needs-first chain written both ways,
     plain TypeScript and rules, compared for size and clarity; branded types at the edges, zod on the way in and out.
     **Decides:** whether views past `status` are built on it. The guide's concepts, "View". _Needs first:_ item 101's
     `status`, built plainly, as the thing to compare against.
103. **A tool for the daily's sessions part: what it found, without the reader loading it.** devalbo, 2026-12-15, of
     the daily's part 14: "you do it, but ideally a tool will prevent you from really having to load anything into your
     context... if a tool will be helpful anyway, let's get it added as a slice to improve the dailies process". By hand
     today (cl-ops1 msg 97): each session's clanker found by counting its `--self is` lines, `refresh-skein.py` run over
     each, each transcript searched by count for personal details, none read. The tool does all three and prints only
     rows: which sessions, whose, how many lines, what it withheld; never a transcript's text. From `refresh-skein.py`
     (cl-ops1's stopgap) and `extract-session.py` (cl-albo1's). Added as slice-018 (`L0SHlyzN`), the dailies' first tool, not designed yet.
     _Needs first:_ nothing.
104. **Closed by slices 070 and 070a, 2026-12-29:** the spike found why, and the first part of the fix is approved. **`dalbo slices` over its 1 s ceiling under load.** The 2026-12-15 daily's part 6 (cl-ops1 msg 97): 1.22 to 1.33 s
     at load 60, 0.50 s at load 20; each started slice costs a `git rev-list`, 16 of them now, and more with every start.
     For whoever next plans work on `slices`: one git call for all the branches, or the counts only when asked. _Needs
     first:_ nothing.
105. **Why a slice can't start: the slices it needs and its blockers, recorded and watched** (slice-020, `J1KCk2yK`, added
     2026-12-15). devalbo, 2026-12-15: "we
     should keep track of "why a slice can't start" and my theory is there's either a subslice or a "blocker", which is
     something to monitor or to be triggered - this should become a slice of its own, but whenever we start a slice or
     planning via interview, we should try to track it ASAP". A blocker is a fact of its own, to monitor (a condition looked
     at) or to be triggered (an event that clears it), each with how it's known cleared; `slice start` says what's still
     waiting; `status` and the roadmap read them. Beside item 36's slice links, which it joins. The guide's concepts, "Why
     a slice can't start". By hand meanwhile: the plan's "Waits on" and the roadmap's "Blockers now". _Needs first:_ item 36's
     links, or built with them.
106. **Many operations, one opening of the stores.** devalbo, 2026-12-15, after a block of 14 `slice set`s: "this is the type
     of thing where being able to handle multiple calls with single command invocation would be helpful", then "don't
     build now, but something to consider when performance comes up (put on backlog now)... once we have store open, we can
     do all the operations and save the time per command". Each dalbo command opens the stores, much of a
     `slice add`'s 0.45 s or so, how much not yet measured (`DALBO_TIMINGS=1` says); 14 commands paid it 14 times. Opened once, every operation of a block runs against them,
     its writes all or none, and the block's lines still kept each as its own `commandRan`. The forms to weigh: `slice set
     <slice>…` taking several, or `dalbo cmd`'s block (slice-013a) running dalbo's own lines in one process. Not now: when
     performance is next looked at, beside item 104 (`slices` over its ceiling). _Needs first:_ nothing.
107. **Blocks given through dalbo, in one form, and kept as given: the inverse of `commandRan`.** devalbo, 2026-12-15,
     through cl-ops1 msg 105: "one thing that's a little annoying is the different block formatting i get from each
     clanker... maybe we need some type of block command for y'all clankers to use for consistency... kind of the inverse
     of dalbo command tracking - what commands is dalbo giving user to run on its behalf". A clanker hands dalbo the lines,
     an id, whom they're for and `--because`; dalbo prints the block in AGENTS.md's form (the run and end markers, an
     absolute `cd` first, a line a command, no placeholder, `git --no-pager`, and a long line framed with its estimate and the time it took, P31's, devalbo through cl-ops1 msg 108), refusing a line as `cmd` would,
     `CMD_LINE_REFUSED`, when it's given rather than when it's run (cl-ops1's `git -C`, refused only at its run); and keeps
     what was given, so `usage` can say given and not run, given and run, or run and never given, matched to `cmd`'s run by
     its id. **`dalbo ask2run <agent> <id> -- <line>…`, its own command** (devalbo,
     2026-12-15, interviewed by cl-ops1, msgs 113 and 114: "not give, but it should be its own command"; then "let's do
     ask2run for now"). **A write,** as any: "a write, but any agent could run it, in theory... right now, devalbo is
     running it because human in the loop is the trust building model". **It names the agent it asks** (devalbo, through
     cl-ops1 msg 116: "ask2run should be explicit about which agent it's asking"), as `ask <agent>` does, never implied,
     `AGENT_REQUIRED` with none; so it keeps who asked (its author) and who was asked, and `usage` can say what was asked
     of whom and not yet run, or run by another. _Needs first:_ nothing; beside items 71 (`cmds`) and 106 (one opening of the
     stores). **What it's to be like, devalbo, 2026-12-23,** at slice-033's retro (7): "we might have slices around this... maybe the command input should be in a persisted form and its output as well and i'm given command to
     invoke... but it is nice to see output myself". So the block is kept as given, its output kept, one command runs it, and the output still shows as it runs.
108. **A VS Code plugin showing where the work stands, for any project dalbo is in, however it's set up.** devalbo, 2026-12-15,
     asked mid-poll of cl-rv1 (cl-rv1 msg 122): "once we have the views for "/dalbo status", i'm going to want a vs code
     plugin to show it in a main editor tab... make that an associated subslice"; then "12 might not be where the subslice
     should go", and of item 101, "you just created 101 and that might not have been the right place"; then, of it: "for vs code plugin idea, we should account for other type
     of project configurations (e.g. maybe different ID formats, workflow, etc)". So it reads what a project's dalbo says of
     itself, never what dalbo-mono-repo does: its ids as that project forms them (item 97's short and qualified ids, a
     project's own format), its workflows and states as its config names them (slice-003a2b's workflows), a folder with no
     repo (item 96) as well as a git repo, and several projects open at once (item 97). Its views are `status` and the named
     views (item 101), read through dalbo, each opened in a main editor tab, not a side panel, so the plugin holds no rules of its own. **A slice of its own** (devalbo, 2026-12-15, asked
     where it goes: "Its own slice"), after item 101's views, which it needs first: slice-021 (`l7eP2Rnz`, added 2026-12-15). _Needs first:_ `status` (item 22, its message part slice-012e's) and item 101.

109. **Closed by slice-046b, 2026-12-29:** `dalbo view questions`. **The questions waiting on anyone, a person or a clanker: a view of each, framed, and of what waits on its answer.** devalbo, 2026-12-15: "i
     think the user will need a view of a backlog of questions that clanker's need answers for (should provide good, full
     context about framing as well as an understanding of what's blocked until the question is answered or resolved)".
     `dalbo view questions [--for <agent>]`, a named view (item 101) over the open asks of kind decide (item 63), the runner's
     own by default, `--for` anyone's, `--all` everyone's. **A question can be given to another to answer** (devalbo,
     2026-12-15: "it could be questions that could be assigned to another clanker"): a person hands one to a clanker that
     can answer it (a design question to the planner, a contract question to the slice owner), or a clanker to the one
     it's rightly for (`ask give <ask> <agent>`, in the catalog under `ask`), and it moves with its framing, its asker and what waits on it, the handing kept; the answer still
     closes it for its asker. Each question shown whole, so it's answered from the view alone: what's asked; its framing (how it
     came up, the background, the options and what each costs, a recommendation and why); who asked, since when, and
     where it was asked (a message, a review, a turn); **what waits on it**, each slice, step or other ask blocked until
     it's answered, from item 105's blockers; and where the answer goes (a design, a backlog item, a `slice set`). The
     most blocking first, then the oldest. An answer closes the ask with the words given, quoted, and each blocker it held
     is freed or named as still waiting on something else. Today a clanker asks in its turn, and a question asked of one
     clanker is unseen by the rest, so devalbo sees no list of what's waiting on them. **By hand meanwhile** (devalbo, 2026-12-15:
     "yes, clankers can put their questions in that directory for me, one by one"): each question an ask of kind decide
     in its clanker's `backlogs/for-<agent>/from-<clanker>.md`, with the form's Framing, Blocks and Given to. _Needs first:_ items 63 (asks)
     and 101 (views); item 105 for what it blocks.
110. **Before a round is sent, a checklist of what to gather, and a tool that gathers it at once.** devalbo, 2026-12-15,
     taking slice-012b's retro proposal 5 (a reviewer reads the head again before a round), interviewed by cl-ops1 (msg
     113): "for 5, there might be a checklist of info to gather before sending a round, and there might need to be tooling
     to support getting those all at once as inputs to that message". And proposal 4, reframed (msg 114): "part of
     reviewing is making sure you're reviewing what's intended (stuff getting out of sync can be a real problem)... so it
     should be easy for a clanker to detect if it's review isn't going to be current or necessary". The checklist: the
     branch's head now against the head the round reads; the worktree at it; the slice's row; messages since the last
     round; the hand-off's check; and a finding in one of two parallel modules looked for in the other (cl-vk7's
     slice-017 retro note, through cl-ops1 msg 133). One command gathers them, and says when a review would be of a head that's moved or no
     longer needed. _Needs first:_ nothing; beside items 107 (`ask2run`) and 105 (blockers).
111. **A secret read from a file or stdin, never typed.** Slice-012b's retro, as cl-ops1 tempered proposals 1 and 2 and
     devalbo took them (cl-ops1 msg 115: "temper this all with your suggestion and best practices"): `--relay-file <path>`
     or `--relay-stdin`, as `docker login --password-stdin` does, so a relay address with a login in it never reaches a
     command's words, and so never its record. _Needs first:_ slice-012a.
112. **Each command's help, and the catalog, say which options take a secret and what the record keeps.** devalbo,
     2026-12-15, through cl-ops1 msg 115: "maybe command catalog should put this info as doc/help text for each command
     where there's a reasonable risk of a secret being used". Today `--relay` alone, on every command that opens Evolu.
     Each command's `--help` says it beside the option. _Needs first:_ slice-012a.
113. **A hand-off received, acknowledged, and what the reviews use gathered.** devalbo, 2026-12-15, through cl-ops1 msg
     115: "if there's a "receive handoff" type of acknowledgement, pre-loading that info for usage during review would be
     helpful as well". The one who takes a hand-off says so, and the acknowledgement gathers the head, the check's line,
     the plan, the riders (merging.md 2, "A review reads what's intended"). For slice-003b's `dalbo handoff`. **And a
     half handed off is a state of its own** (cl-vk7, msg 211, 2026-12-20, slice-012c: "dalbo has no state for a part
     handed off": `slices` showed `slice-012c.implementation` `building` after its hand-off, the message the only record
     until the reconciler's merge lands it). _Needs first:_ slice-003b; beside item 110.
114. **The people on a team, addressed and asked through devalbo, and tracked.** devalbo, 2026-12-15, through cl-ops1 msg
     117: "as far as agents, i also want to be able to be a proxy for other users on my team, so they can be
     addressed/requested and those can be tracked". A teammate is an agent, a person; a clanker addresses a message or an
     ask to them (`ask2run` among them); devalbo carries it and brings the answer back, signed as devalbo on the
     teammate's behalf (PROV's `prov:actedOnBehalfOf`, item 37). Each has a backlog (item 63). **Asked of devalbo**
     **Decided:** devalbo, 2026-12-16 (ask 9): a teammate added by devalbo alone ("You alone (Recommended)"); their answer theirs, devalbo its carrier ("Theirs, you the carrier (Recommended)"); writes run by devalbo alone for now ("Only you, for now (Recommended)").
     (cl-albo1's ask 9): who adds a teammate; whose words an answer is; whether a teammate may run a write. _Needs first:_
     item 63.
115. **Agents known and available: one validator for the project, and three refusals.** devalbo, 2026-12-15, through
     cl-ops1 msgs 118 to 123, after cl-ops1 found every name taken as written on a scratch store (`slice add --author
     no-such-agent-zz`): "commands will fail if there's an unrecognized agent, right?"; then "yes, AGENT_UNKNOWN, writes
     and reads both refuse; agents should be set up via init, but need commands to add/maintain them as well"; "there
     should be a common validator at project level for their existence/availability"; "retired agents aren't available or
     they haven't updated their status within a configurable amount of time; keep it at that for now"; "(configurable
     amount of time can help detect if agents are offline and maybe requests can be rerouted)"; and of three codes, "yes,
     those three work". So:
     - **One validator,** a port the core asks (so a browser's dalbo answers it too), over the agents' facts, the same
       words from every command: `AGENT_UNKNOWN` (check the spelling, or add the agent), `AGENT_RETIRED` (name another,
       or bring it back), `AGENT_OFFLINE` (wait, ask it to update its status, or reroute). `AGENT_REQUIRED` stays.
     - **Every agent a command names goes through it:** `--author`, `--owner`, `--asked-by`, `--self` resolved,
       `ask2run`'s and `ask`'s agent, a filter's.
     - **Agents set up by `init`,** a new store's; kept by `agent add` (slice-002d), `agent retire`, `agent status`, and
       `agents`, the list. Teammates by proxy (item 114) the same way.
     - **Available:** not retired, and its status said within the time allowed, set in the config with a default.
       **Decided:** devalbo, 2026-12-16 (ask 10): refused only by commands giving an agent work ("Those giving it work (Recommended)"); offline after 24 hours by default ("24 hours (Recommended)"); the names already in rows added by a block devalbo runs, once ("A block you run, once (Recommended)"); rerouting suggested, made by devalbo ("Suggested; you make it (Recommended)").

     **Asked of devalbo** (cl-albo1's ask 10): which commands refuse retired and offline agents; the time allowed's
     default; the names already in the shared store's rows, added once before the refusal goes live; and rerouting,
     suggested or made. _Needs first:_ slice-002d's `agentAdded` and `agent add`.

116. **Two smells about strings' sizes: a string with no most, and a most kept apart from its brand.** devalbo, 2026-12-15,
     to cl-rv1 (msgs 140 to 146), after slice-012a's long command was made a refusal: "let's not let in unbounded strings
     into our system in general"; then "let's say unbounded string sizes are a code smell and add it to the backlog";
     "a benefit of blobs and doc storage is _that's_ where unbounded stuff can be held"; "message limits should probably be
     declared as constants in brand definition code"; and "the brand and the size should be coupled", "not doing so is a
     design smell, IMO".
     - **A code smell, a string brand with no most:** about 48 `z.string()` schemas in `packages/*/src` have no `.max` or
       exact length (cl-rv1's grep, an estimate), some bounded by a regex or by the file they hold; `defaultBranded(…,
       z.string())` asks for none where `freeText` does. **Paid down** by giving each a most, or by moving what can be any
       length out of the fact into a document or blob the fact names by location and hash, as `commandRan`'s
       `outputLocation` and `outputBlob`, `catalogBlob` and a run's `stagesLocation` already are.
     - **A design smell, a size not coupled to its brand:** a limit written as a literal or a constant apart from the brand
       it bounds. A `freeText` brand carries its most (`noteFreeTextSchema.maxLength` is 4,000 at run time), so a
       refusal's words, a check and a test read it from the brand, never a number of their own.

     Smells, under item 62's types: watched by the dailies, counted down, nobody owing an answer; a check that refuses
     either is devalbo's later choice. slice-012a pays down its own (`commandLineSchema`, the long command's refusal read
     from `commandFreeTextSchema`). _Needs first:_ nothing.

117. **The critical path, computed: the steps left to the top of the order landing, and who holds the next.** devalbo,
     2026-12-15: "tracking critical path is a good idea at each step/phase... making notes of that as stuff launches
     would be good color to add to a handoff/phase launch". From the order, each slice's process steps, its blockers
     (item 105) and who holds each step: a view (item 101) that names the agent on the path, those waiting on it and those
     free to go on in parallel, `dalbo view critical-path` (devalbo: "can we make it a view as well down the road?"); **and in
     `status`** (devalbo: "adding critical path(s) to view for status would be good"): a path for each slice in the
     order, the first one's leading, so `status` says whom each is waiting on; and the line a hand-off (P14) and a phase's
     launch carry. By hand meanwhile, as the
     guide's concepts, "The critical path", says. _Needs first:_ items 101 and 105; workflows' steps (slice-003a2b).
     **What it should answer,** by devalbo's yes, 2026-12-24, through cl-ops1/652: "i think critical path needs to be worked out fresh... what are the interesting/useful dimensions for critical path queries?" So worked out afresh each time from the record, never kept as a list. **Its dimensions,** most useful first:
     - **target:** the top of the roadmap, one slice, a group, or nothing waiting on one person;
     - **who holds it:** a person, a clanker or a machine;
     - **the kind of wait:** building, review, check, approval, start or poll;
     - **what it frees:** what could move, were this step done;
     - **how long** it has sat there, and what's usual for its kind, as measured;
     - **slack:** how late it can be before the target is;
     - **certainty:** recorded, or read out of a message's words, and marked which.

     **Built round two of them,** what it frees and the kind of wait: the first gives the best next thing to do, the second what would mend it. **As commands:** `view critical-path [<slice>]`; `--for <agent>`, that one's steps, what frees the most first; `--what-if <step>`, the path were that done; `log critical-path`, what held up the slices that landed, by replaying the record, as `dailies/block-times.md` does by hand. **No finish is predicted** (devalbo, the same day, of the build queue: "don't plan... just record!!!"). _Needs:_ hand-offs and reviews as rows, slice-003b; till then starts, landings and polls alone are certain. slice-034's net asks the same of what's enabled.

118. **Every check run's times kept, per task and per test file, for what's grown and where.** devalbo, 2026-12-15: "are
     we keeping stats on all check run times for later analysis? i.e. this packages unit tests are taking longer or these
     integration tests are?"; then "i believe we were doing that in bfg monorepo". Today only candidates are kept, by hand,
     in `timings.md` (cl-ops1, since 2026-12-15), at a vitest run's grain; every other run, a builder's, a verifier's, a
     reviewer's, is lost when moon's `.moon/cache/runReport.json` is written over. **From bfg-mono-repo** (at `7ce6e0d`,
     its slice-313b): a history file a candidate try, `docs/history/candidates/<day>-<count>.<attempt>.json`, holding its
     verdict, its times whole and by stage, the cache's run, cached and saved, and what the change reached (each package,
     its band, the lowest band, how many depend on it); `pnpm candidate-history`'s page, the tries side by side by lowest
     band; `candidate-estimates.md`, each estimate with its reasoning beside the actual; the dailies' parts with their ms
     and load. **Finer than bfg's:** each moon task's own duration, status and `flaky`, from `runReport.json`'s `actions`,
     kept before it's written over; and each test file's time, from vitest's JSON reporter. Kept as facts (`measured`,
     or slice-003a's runs), with who ran it, at which commit, under what load; a view (item 101) of what's grown, by
     package, task and file. **And timings taken inside the tests** (devalbo, 2026-12-15: "it's good to get timing
     measurements as part of these tests, not for accuracy, but to help monitor trends and identify rough regions of
     time"): a test's own steps, a spawn, a store opened, a migration's moves, measured as it runs and kept beside its
     result (`measured`), never asserted on, so the trend and the rough regions show over runs, not one run's number. By hand meanwhile: each hand-off's `pnpm check --force` times, the whole and each vitest
     run's, a row in `timings.md` as well as in the message. _Needs first:_ slice-003a (`dalbo check`, a run recorded);
     beside slice-003c's estimate beside the actual. **By hand from 2026-12-22, every clanker's named check runs:** [check estimates](check-estimates/README.md) (devalbo: "i'd love to copy that pattern here"). dalbo then keeps the time and the load itself, and asks only for the guess and its reason.
119. **The blocks clankers give, by kind: one shared name each, and the dalbo command each becomes.** devalbo, 2026-12-15,
     through cl-ops1 msg 131: "it'd be good to develop a shorthand/naming scheme for these more common command sets and
     propose dalbo commands for them along with arguments so we can come to a shared definition/understanding"; then, of
     cl-ops1's proposal, "i'm not gonna think about names, but the concept is good overall". A block's id is
     `<kind>-<giver>-<count>`, from a fixed list of kinds, each with one meaning and one command (names placeholders):
     `branch`, `slice start`; `building`, `slice set --state`; `merge`, `main` or the parent into a slice's branch, clean
     only (`slice sync`, new); `review`, each reviewer's worktree at the pinned head and the ask recorded (`review ask`,
     under slice-003b's `review`); `checkpoint`, `records checkpoint`; `candidate`, `candidate build`; `land`,
     `candidate land` with `landed-on-main` set in one; `push`, none (devalbo's credentials; `cmd` refuses it); `daily`,
     item 45; `export`, `facts export`. Shared by all: `--author` on every write; a full hash wherever a head is pinned,
     refused short; one output, a `dalbo:` line a step, git quiet, the whole in a log whose path is said, a long step's
     estimate beside its time (P31), and a line per task, since devalbo "didn't like not seeing running the commands that
     got called by outer command". **Open for the design:** the merge's name; whether `review ask` moves worktrees itself
     (a git write) or prints the block; whether `candidate land` sets the state. And `node packages/dalbo/bin/dalbo.ts`
     in blocks rather than `pnpm dalbo`, which prints pnpm's install warnings first. _Needs first:_ item 107 (`ask2run`,
     which prints a block and gives its id); slice-003b and slice-003c for `review` and `candidate`.
120. ~~**The rebuild's integration test, split: its logic in memory, its power cuts on the real disk, measured first.**~~ **Closed by slice-022a** (2026-12-16; every stop in memory, the files run together).
     devalbo, 2026-12-15, of `storeRebuildHeld.test.ts` (96 s of the integration run's 260, 14 tests, about 7 s each):
     "can we make an in-memory store for that test with a virtual file system?"; then "can we do it right after 12a?". Its
     data is a small fixture in a temp folder, never the shared store, so the time is spawns, migrations and timed kills,
     an inference to measure first (`DALBO_TIMINGS=1` on one test; a RAM disk as `tmpdir` to see whether disk IO counts).
     Then, in layers: **in-process, in memory,** the rebuild's steps through the `Files` port's fake with a stop injected
     after each step, every stopping point, deterministic, liberal; **a few on the real binary and disk,** a stop mid-rename
     and mid-SQLite-write, each killed at an event the test reaches, never after a time (the style guide; item 88's flake
     source gone). What it proves stays the same: a stop leaves the old store or the new, never half. Its tests keep their own timings as they run, each step's, for the trend, never asserted on (item 118). And
     `fileParallelism: false` read for why it's there, so the integration files may run together. _Needs first:_
     slice-012a on `main`. A slice of its own, next after slice-012a (devalbo): slice-022 (`Beru0KT9`, added 2026-12-15). Built by cl-rv1, whose test it is, and reviewed by cl-vk7 (devalbo: "i'm fine with rv1/vk7 pairing"). Its second part is item 121, the secrets generated; its third, item 122, property tests a pattern for every package.
121. ~~**The secret tests generate the secret, not only its place.**~~ **Closed by slice-022c** (2026-12-16; secrets generated, a fresh seed in the dailies). devalbo, 2026-12-15, asked how comfortable the property
     tests for slice-012a are: cl-albo1's read, strong on where a secret sits (V2's 400 seeded placements a property,
     `scrubPlaces` over every command and option), weak on what one looks like: about 20 secrets hand-written in
     `tests/property/secrets.ts`, so a shape's boundary (a token's length, its characters, case, another key type, a
     URL-encoded password, a quote beside it) is found by a reviewer, as cl-rv1's short OpenAI key was, not by the test.
     So: secrets generated from each shape's own grammar, bodies at and around each threshold; near-misses generated for
     V4 (prose with `password` or `token:`, URLs with no login, `git@…:o/r`, an email address); lines holding two or three
     secrets at once and a secret against a quote (cl-rv1's nit 2); each test shown failing when its shape is weakened.
     Property-level, liberal, timings kept as items 118 and 120 ask; **run in the dailies too** (devalbo: "and these
     property tests can become part of the dailies"), part 5's fresh seed each day, a failing seed kept as a regression
     case. **Joined with item 120 in slice-022** (devalbo:
     "another post 12a, but right after slice... join it with the one we just created, maybe?"), its second part; cl-rv1
     builds, cl-vk7 reviews. _Needs first:_ slice-012a on `main`.
122. ~~**Property tests a folder pattern for every package, run in the dailies with a fresh seed.**~~ **Closed by slice-022c** (2026-12-16; `.moon/tasks/property.yml`, one seed from `DALBO_SEED`, a fresh one each daily). devalbo, 2026-12-15:
     "it'd be good to have a folder pattern for property tests and then we can be in the habit of running them as part of
     dailies for now (with fresh seeds every day, right?)". The folder is the preset's already (`tests/property/`,
     slice-014's `OWN_FOLDERS`); what isn't shared: the `property` task is in dalbo's `moon.yml`, not
     `.moon/tasks/checks.yml`; the seeded helper honouring `DALBO_SEED` is dalbo's `tests/helpers/seeded.ts`; and the
     dailies' part 5 runs `packages/dalbo` alone. So: the task shared, run in any package with `tests/property/`; the
     seeded helper in `dalbo-vitest-preset`, one seed for every package's property tests and a failure naming it alike;
     part 5 running `moon run :property` with the day's fresh seed (yes: a random one each daily, kept in `runs.json`).
     slice-022's third part, beside 120 and 121; cl-rv1 builds, cl-vk7 reviews. _Needs first:_ slice-012a on `main`.
123. ~~**Every kind of test runs its files together, as the machine allows.**~~ **Closed by slice-022a** (2026-12-16; every kind's files run together: 184 s, then 37). devalbo, 2026-12-15, through cl-ops1 msg 139,
     watching slice-012a's candidate: "integration tests still running, but machine load is low... we should maybe step it
     up". `ownRunFor` in `packages/vitest-preset/src/preset.ts` sets `fileParallelism: false` for integration, property and
     scenarios alike (from bfg's preset, `1279cab`); on a 14-core machine the load stayed near 9, and integration alone
     (4 min 26 s) was the whole check's length. So: each kind's files run together (`maxWorkers`), once what would stop
     them is read and mended: a fixed port (`judged.test.ts` serving on 51720 this run, to take port 0), anything shared
     under `tmpdir`, a test relying on another's order; a kind that can't yet is listed and approved, as the ratchets are.
     Timings before and after in `timings.md` and the dailies' part 15; item 88's two timing tests are expected to show
     more under load, a finding worth having. **Joined to slice-022** (its Design 2 had integration's alone), cl-rv1 builds.
124. ~~**Secret-shaped test values never written whole, and a scan before a push.**~~ **Closed by slice-022c and slice-024** (2026-12-20; values built from parts; the scan is in `pnpm check`). GitHub refused slice-012a's push to
     `main` (cl-ops1 msg 140): push protection took cl-rv1's made-up `xoxb-…` in `tests/property/secrets.ts` for a Slack
     token. The land was made locally at `fc30e9d` and stopped there. So: every secret-shaped value in a test built from
     parts as it runs (`"xox" + "b-" + …`), so the scrubber sees it whole and no scanner does, for the unit tests' and the
     property tests' alike (item 121's generated secrets are built so from the start: slice-022); and a scan before a
     push, of what's being pushed, by `bin/scrubCheck.ts --text` over the diff or the host's own rules run locally, so a
     land isn't refused after it's made. The scan's place (a `pre-push` hook, or the candidate's last step) is devalbo's,
     since a hook is a repo's config. _Needs first:_ nothing; the rewrite of the values joins slice-022's Design 3.
125. ~~**The JSON store's type named for what and where it keeps: `jsonl-fs`.**~~ **Closed by slice-022b** (2026-12-16; `jsonl-fs`, and `json` refused). devalbo, 2026-12-15, through cl-ops1 msgs 141
     and 142, adding the JSON store to the shared store: "we should probably narrow down json to something like "json-fs" as
     another small slice"; then "i'm not worried about backwards compatibility... changelog can help others keep up to date
     without having to burden our code". The type `json` becomes `jsonl-fs` in `dalbo-store.json`, `init --store`,
     `DALBO_STORE`'s values, the catalog, `stores.md`, the README and every test and scenario naming it, leaving room for
     JSON kept elsewhere. **An older config's `json` is refused,** naming the new word, never read as before; the change is
     said in the daily's changelog. The shared store's config, edited by devalbo, takes the new word with the release. A
     store's `id` is free (`storeIdSchema`), so its entry may be named `jsonl-fs` already. **The name: `jsonl-fs`** (devalbo, asked among `json-fs`, `jsonl-files`, `files`
     and `git-json`: "jsonl-fs?"), the type and the shared store's entry id: a line of JSON per fact, kept on a filesystem.
     **Joined to slice-022** as its own part, since it's code, not tests (devalbo: "can we add the json-fs … to this next
     slice?"). _Needs first:_ nothing.
126. **`PLAN_INVALID` says which line it read.** cl-rv1, 2026-12-16 (msg 166): slice-022a's start was refused "the line after
     its branch line doesn't begin "Affects:"", while the fault was the branch paragraph wrapping onto a second line, so the
     line dalbo read was the branch line's own end. The refusal names the line it read, and says when the branch line
     wraps. _Needs first:_ nothing; until item 40 lets `slice start` take the newer templates.
127. **A slice's title set after it's added.** cl-albo1, 2026-12-16: slice-022a's row still reads "tests made stronger: the
     rebuild test split and measured, secrets generated, property tests…", its title from `slice add` before devalbo split
     the secrets out to slice-022c; `slice set` takes `--state`, `--owner` and `--note`, no `--title`, so a row says what a
     slice no longer is. `slice set <slice> --title "<title>"`, a fact of its own, the title kept beside its plan's.
     _Needs first:_ nothing.
128. **`:memory:` SQLite where a unit test doesn't test its files.** devalbo, 2026-12-16: "could we use an in-memory
     sqlite for the sqlite tests?", then "it would also decrease writes to disk, less wear and tear on the drive".
     Measured by cl-rv1 in slice-022a (msgs 171, 172): an opening on `:memory:` is about 0.5 ms quicker than a temp file
     (0.07 against 0.58), so little time; and the unit run cleans its folders up, while the drive's writes are mostly the
     integration run's (about 82 MB a run, 88% stores), which needs real files. So a tidy, not a speed-up: a unit test
     that opens SQLite without testing its file takes `:memory:`, the plainer fixture. _Needs first:_ nothing; low.
129. **`STORE_MISSING` names the store that's lost.** cl-rp1's nit 2 on slice-022b's landing (msg 95), in cl-vk7's words
     (msg 153): "`STORE_MISSING` for the JSON store names its folder (`store isn't in <root>`), never the store, so nothing
     says which store is lost; name it, as `STORE_PARITY` names its gaps (found by slice-022b: two checks passed only on
     `dalbo-store.json` in the words)." _Needs first:_ nothing; small.
130. **`slices` advises the state a merge reached, by where it merged.** cl-ops1, landing slice-022b (msg 146): `slices`
     advised `landed-on-parent` for a subslice merged straight into `main` (`--onto main`); `landed-on-main` was right, as
     for slice-012a and 012b. `renderSlices.ts` picks the state by whether the slice has a parent, not by what it merged
     into: `landed-on-main` when its `onto` is `main`. _Needs first:_ nothing; small.
131. **Every one of bfg-mono-repo's code checks here, run with the dailies.** devalbo, 2026-12-16, asked whether all of
     bfg's checks were in ("some say no default parameters or no more than 3 arguments"; "there were some custom checks,
     if i recall"), told not: "ok, i would like them all in to run with the dailies". Read by cl-albo1 the same day: bfg's
     shared lint (`packages/config/oxlint-config/src/base.ts`) holds 45 rules dalbo's doesn't, from eleven plugins of its
     own, 1,602 lines in `tooling/scripts/src/lint/` (`parameters`, `flow`, `immutable`, `named-shapes`, `naming`,
     `comments`, `boundaries`, `processes`, `site-paths`, `unwritable`) and `closed-sets` in `packages/testing/game-testing`;
     oxlint's `style` and `perf` categories (where `max-params` and `func-style` are); `import`'s `no-cycle`,
     `max-dependencies`, `extensions`; `vitest`'s `max-expects`, `require-hook`; `complexity` by `oxlint-plugin-complexity`
     4.2.0. Two dependencies to ask for: `@oxlint/plugins` 1.96.0 (the plugins' API, as dalbo's `oxlint`) and
     `oxlint-plugin-complexity` 4.2.0. `flow` takes bfg's `brands`; `boundaries` reads bfg's package folders and entries,
     so it's fitted to dalbo's. Run with the dailies as warnings first, counted by rule and folder (part 8 beside the
     smells), so nothing in `pnpm check` fails; each rule a gate later by a ratchet, as slice-017's limits. Joins item 1's
     "linters that came over". _Needs first:_ devalbo's yes to the two dependencies.
132. ~~**A run with its own setup files keeps the temp folders' cleanup.**~~ **Closed by slice-031a** (2026-12-23): the preset adds the cleanup to whatever setup files a run gives. cl-vk7's nit 4 on slice-022a (msg 155), which
     cl-rv1 thinks the next to bite (msg 182): the preset's `settingsOf` spreads a run's own `setupFiles` over the
     preset's, so a run naming its own drops `TEMP_CLEANUP`, and its tests' temp folders are left again (A13's leak,
     back). The preset adds `TEMP_CLEANUP` to whatever setup files a run gives, held by a test with a run that names its
     own. _Needs first:_ slice-022a on `main`; small.
133. **The rebuild's stops halt, not fail one call.** cl-vk7's nit 1 on slice-022a (its closeout): `StoppingProvider`
     fails the N-th writing call alone, so a stop holds as a crash only while no counted call sits in a handler that
     writes; with A15 these are the only crash model left. A provider that fails every call after the stop; and
     `secondRun.test.ts`'s count pinned at 17, not `> 10` (nit 2), if slice-022c hasn't. _Needs first:_ nothing; small.
134. **The `mkdtemp` lint holds every way in.** cl-vk7's nit 4 on slice-022a: `oxlint.config.ts` refuses `mkdtemp` from
     `node:fs`, but `promises.mkdtemp` (and `fs/promises`' default) gets past it, so A13's one way can be gone round.
     With item 132. _Needs first:_ nothing; small.
135. **Timings files named by the test file's path.** cl-vk7's nit 5 on slice-022a: `keepTimings` names its file by the
     test file's base name, so two `timings.test.ts` in different folders write one file, the second over the first.
     _Needs first:_ nothing; small.
136. **`lockedRefusal`'s words for an `init` that only names.** cl-vk7's nit 7 on slice-022a: with A16, an `init` that
     finds the store set up and only names the repo can be refused `STORE_LOCKED` in words written for a set-up. Words
     for what it was doing. _Needs first:_ nothing; small.
137. **Closed by slices 062a and 062b, 2026-12-29:** both errors' fields are branded, in `packages/store-interface`. **`RelaySlow.relay`, and `StoreUnreadable`'s fields, branded.** cl-vk7's nit 8 on slice-022a: A17's `RELAY_SLOW`
     carries its relay as a plain string, against AGENTS.md's "Every string is branded"; a sweep of it with
     `StoreUnreadable`'s fields. _Needs first:_ nothing; small, but a rule's breach, so soon.
138. **Closed by the clean-ups since, 2026-12-29:** `init.ts` is 189 lines. **`init.ts` split, and A16's doc comment written whole again.** slice-022a's retro (cl-rv1): `init.ts` reached 302 lines
     with A16; its doc comment was shortened and a branch folded to land at 300, a squeeze devalbo has since ruled against ("Never squeezed
     to fit", the style guide beside the 300-line rule); it's still at 300 with the trimmed comment. The file split, the
     comment as it was. _Needs first:_ nothing; small, soon, as a rule's breach.
139. ~~**The secrets scan before a push takes its files itself.**~~ **Closed by slice-024** (2026-12-20): `scrubCheck
     --repo` asks git for its files (`git ls-files -z --cached --others --exclude-standard`), the scan a task of `pnpm
     check`, so the candidate's run is the push's scan, and a block names no files. cl-ops1 (msg 155), devalbo seeing slice-022c's candidate block:
     "what is going on with that script?": `scrubCheck` takes files only as `--text <file>`, and a plain block has no
     `$(…)`, so the candidate's line named all 69 changed files, about 3,700 characters. `scrubCheck --changed-since
     <ref>`: the files changed against the ref listed by `bin/scrubCheck.ts` itself (git in `bin/`, never in a test),
     deleted, empty and binary files left out (cl-rp1's design nit 1 on slice-022c), the records' archive and `archive/`
     too; the block one short line. Later, the scan a stage of `candidate build` (slice-003c). _Needs first:_ slice-022c on
     `main`; small, soon, since every candidate gives it.
140. ~~**The secrets scan before a push leaves plans' prose about secrets alone.**~~ **Closed by slice-024**
     (2026-12-20): the allow list, `secrets-scan-allowed.approved.json`, 46 rows; plans stay scanned. cl-ops1 (msg 156): slice-022c's land was stopped
     once, as designed, by six lines of its own plan, prose describing the shapes (`token:`, `password=`,
     `Bearer ${token}`, `user:password@host`), no secret; devalbo accepted them. Every plan that writes about secrets would
     stop its land so. Either `docs/dalbo/plans/` is left out of the scan, as the records' archive is, or a plan's examples
     are written so the scrubber doesn't take them (`tests/helpers/parts.ts`' way has no place in prose). With item 139.
     _Needs first:_ devalbo's choice of the two.
     **Decided, an allow list** (devalbo, 2026-12-16: "should we come up with an allow list?", then "Yes, that allow
     list"): `secrets-scan-allowed.approved.json` (named so 2026-12-20, devalbo: "there can be other types of scans"), a row for each match the scan may let through: the file, a hash of the exact
     text matched (never the text), why, and devalbo's approval; each key once and a row matching nothing refused, as
     the ratchets' lists; plans stay scanned. Both, 139 and 140, are slice-024 (`rp6rPpL6`), the secrets scan folded into
     `pnpm check`.
141. **Closed 2026-12-29, its need met another way:** `dalbo cmd` stops, and cl-ops1 runs the landings itself (ask 258). **A block stops at its first failed line.** cl-ops1 (msg 156): `land-ops1-24`'s merge was refused (an uncommitted
     AGENTS.md in the main checkout), and the block's `slice set` ran anyway, recording `landed-on-main` minutes early. A
     plain block run in devalbo's shell doesn't stop; `dalbo cmd` does. Until item 107's `ask2run` gives blocks a runner
     that stops, a block's write comes after what it depends on is pasted back (cl-ops1's own hold now). With item 107.
     _Needs first:_ item 107.
142. **The seeded helper's loop written once.** cl-vk7's nit 5 on slice-022c: `generated` and `generatedAsync` in
     `dalbo-vitest-preset` are one loop written twice, the seed, the cases and the failing seed named in each; one
     loop, the sync form over the async or both over a shared core, so a fix to one (as `firstSeed`'s `NaN`) can't miss
     the other. _Needs first:_ nothing; small.
143. **The dailies' part 17 reads moves from the store's facts, not two snapshots.** cl-ops1 (msg 158, finding 4): a slice
     started and landed between two dailies shows only as landed (slice-022a, 022b and 022c on 2026-12-16), since part 17
     compares the day's `slices` with the last. Each state change is a fact with its time, so the moves since the last
     daily are read from those: added, into underway, landed, dropped, each once. A read dalbo can give (`slices --since
     <time>`, or `dalbo daily`'s, item 45). _Needs first:_ nothing; small.
     Seen again 2026-12-17: slice-016a went `planned`, `building` and `landed-on-main` between two dailies (cl-ops1
     msg 164, finding 3).
144. **dalbo published as a versioned, canonical tool: every catalogued command known, the unbuilt ones refused.** devalbo,
     2026-12-16: "in theory, dalbo should be able to publish a versioned, "canonicalized" form of itself, where all known
     commands are part of the tool and instead of routing to an LLM/agent, unsupported commands throw exceptions saying
     they're in the catalog, but not in the runnable version". A release is a version of dalbo and the catalog it was built
     from, together. Every command the catalog names parses in it, its words and help from the catalog (slice-016a, 016b);
     one not built is refused, as an error of its own, naming the command, its status in the catalog (designed, named, by
     hand, archive) and the item or slice that brings it, and saying this version doesn't run it. **Two modes of one
     catalog:** the published tool refuses; a repo working on dalbo with clankers (this one) routes the same command to a
     clanker by hand, as `/dalbo` does now and the stubs would (`commands.md`, "To come: a stub for each";
     `slices/slice-003a2a/stubs-backlog-item.md`), whichever mode the install says. Joins the stubs item; with item 42's
     `dalbo init` and installing from GitHub (AGENTS.md, Skills). _Needs first:_ slice-016a and 016b (the catalog whole),
     and what a version is (`dalbo --version` names a release, not only a commit).
145. **A command's record keeps a home folder as `~`.** cl-albo1, 2026-12-16, checking the records before a checkpoint:
     the JSON store's day logs (`store/days/2026-12-15.log.jsonl`, `2026-12-16`) keep `commandTyped` with the machine's home
     folder whole (`--plan-from /Users/<user>/…`), the user's name in every such path, committed and pushed. The scrubber
     keeps paths (slice-012a: a path isn't a secret), so it's not a leak by its rules, but it's a personal detail the
     transcripts already replace (`extract-session.py`: the home folder as `~`). The record keeps a path under the home
     folder as `~/…`, as written to every store. _Needs first:_ nothing; small, soon, as it's committed each checkpoint.
     Seen again 2026-12-20: slice-024's `slice start`, given `--plan-from` as a full path by cl-albo1, kept it whole in
     `store/days/2026-12-20.log.jsonl`; a block gives a path relative to its `cd` until this is built.

146. **A repo's own proposed commands, where its config says.** devalbo, 2026-12-16, asked by cl-vk7 whether an
     external project can keep its own command backlog (it can't: `catalog/commands.json` ships in the package, built
     commands only, and the free-form side, slice-016a's R11, is this repo's guide page): "maybe where the proposed
     commands live is a workspace configuration field established at dalbo init". `dalbo init` writes the field, the
     place a repo keeps the commands it proposes, free-form as R11 has them; dalbo-mono-repo's own pointing at its
     guide's tree. **Close to `dalbo wish` (item 60):** "a wish is for a command dalbo should SUPPORT for the repo
     where it is residing" (devalbo, the same day, putting right cl-vk7's "a wish is for a command dalbo should have"), so
     a repo's wishes are its proposed commands, and the field may be where they're kept. Beside the `catalog` command named
     2026-12-16 in the guide's tree. Kept as JSON (slice-016a's R12, cl-vk7 ask 7), and held to a schema looser than the
     built commands', never none: "free form JSON should still conform to schema, so not _really_ free form" (devalbo,
     the same day). **To design:** whether the field names a file, a folder or the store, and whether wishes and proposed
     commands are one list; the looser schema, what it needs and what it leaves to grow. **How it's written and read**
     (devalbo, the same day: "ideally, clanker with dalbo will use wish/wishes to update the proposed commands in catalog
     for later implementation, but until then, it's structured enough for the LLM to parse/handle/execute"): `dalbo
     wish` (item 60) writes a proposed command into it, `dalbo wishes` reads them back, and a clanker given a command
     that's proposed and not built does it by hand from its entry (item 35), so the schema asks for enough to work from; how dalbo reads one (a command not built handled as its entry says, item 35).
     _Needs first:_ slice-016a landed; slice-016b, which makes the guide's built lines from the catalog; `dalbo init`
     (item 42) for the field.

147. **Known use cases as scenarios: `Given`s that drive there, the `When` tested.** devalbo, 2026-12-16, after slice-016a's
     closeout: "one of the benefits of all this deliberate command construction is that unit testing/design should be
     easier for new commands and integration tests should be stringing together commands (using gherkin) for "known use
     cases""; then "not necessarily 2nd kind of feature, but the part under test is the when, and givens can be used to
     drive towards the state being tested" (cl-vk7's ask 8; the Gherkin guide's rule 12). The use cases' pages
     (`docs/guide/use-cases/`) each get the scenarios that run them, and say built for those alone; the step set gains
     `Given`s that reach a use case's states through dalbo's own commands, carrying the ids dalbo gives (`slice-001`). The use cases found in what's been run and done by hand, and the first to write: [the analysis](analyses/2026-12-16-known-use-cases.md).

148. **Agents' canonical names in the workspace config.** devalbo, 2026-12-16, of cl-vk7's msg 166 (slice-012c's rows
     point across boxes, so each name must resolve to one agent): "this means we need canonical names for agents/clankers";
     then "these should be stored in repo/workspace config, ultimately". Each agent's canonical name, the short form it
     signs as (`cl-vk7`), with its full name (`clanker-d-albo-vk7`), in the config `dalbo init` writes, as item 146's
     proposed commands' place is; item 115's validator reads it; another repo's agent qualified (item 97). Until then,
     slice-012c's migration takes this repo's list as its input.
149. **Page templates configurable per project.** devalbo, 2026-12-16, of slice-012c's templates as data: "templates
     (long term) should be configurable per project/repo/workspace". dalbo ships its templates as data in the package, the
     defaults; a workspace's config (where item 148 puts agents' names) may name its own for a page, checked against the
     same placeholder types as dalbo's, so a template that asks for a field no row fills is refused at load, never at a
     render. Since dalbo runs in browsers, a project's templates come through the config, not read from disk at render.
     A template named by a reference, resolved by walking up (item 27), so a project's is found before dalbo's default
     (devalbo: "design 2 can even leverage the referencability string/URL-like thing").
     A workspace's own routes are written in TanStack Router's terms, its path syntax (`{$param}`) and params, since
     slice-012c's table runs on `@tanstack/router-core`; exposed, said in the guide where a workspace configures them
     (devalbo, 2026-12-16: "we might have to expose some tanstack concepts if client workspaces want template/route
     customizability, but that's OK").
     **And per agent** (devalbo, 2026-12-16: "oh, i like the idea of some customizability per clanker (different styles,
     maybe) to make it easy to identify the source of a message visually"): the walk-up gains an agent's context before
     the workspace's, so a clanker's messages and pages can carry a style of its own, a mark or a look, its source seen
     at a glance; kept with the agent in the workspace config (item 148).
     _Needs first:_ slice-012c (its templates and their typed placeholders), item 148 (the workspace config).
150. **A spike: the JSON store as content collections.** devalbo, 2026-12-16, walking through slice-012c: "i feel like for
     json files backing, we're literally doing content collections and should review those for best practices, good
     libraries to investigate (don't interrupt current design, but should become spike slice)"; and "is one of our goals
     for this to organize data better in json store for raw lookup/querying?". Typed collections of files with a schema
     each (Astro's content collections, Velite, Content Collections, Nuxt Content and the like), read for how they lay out
     files for lookup and query, validate them, render and invalidate, and which library dalbo's JSON store could take.
     Its outcome a recommendation, written. _Needs first:_ nothing; a spike, after slice-012c.
151. **The doc types dalbo's work generates, tracked, each a candidate for structure.** devalbo, 2026-12-16: "i feel like
     a lot of the content in this doc itself could be structured, so we should keep track of "doc types" we generate and
     if they could be candidates for more internally structured representation". A list of every kind of doc written
     (plan, design, review, closeout, retro, message, inbox, landing, daily, by-hand line, backlog item, ask), each with
     its template, its fixed parts, and how much of it could be data rendered to text, as the message boxes are
     becoming; beside `templates/README.md`. _Needs first:_ nothing.
152. **What was owed before the migration, worked out from the rows.** devalbo, 2026-12-16, of slice-012c's imported
     messages: "can we retroactively work out/record what was owed or would we need to do it as part of the migration?":
     later, from the rows, which say whom each message was to and what answered it; each owed one labelled `request`
     after the fact, with its because, so it shows on its agent's list. _Needs first:_ slice-012c (the rows), slice-012d
     (what's owed, as a view).
153. **Closed by slice-023g, 2026-12-29:** each commit on a branch is checked, merges among them. **A merge commit has no body either.** devalbo, 2026-12-16, at the interview on the unanswered items, slice-017's
     retro proposal 2: "Take it, in the hook": the `commit-msg` hook refuses a merge's body as it does any commit's, so
     git's default merge text never lands; until it's built, a merge is made with `-m` and read before it's handed off.
     _Needs first:_ nothing; small, soon.
154. **Investigate Backstage for viewing where the work stands on the web.** devalbo, 2026-12-17, through cl-ops1 (msg 168,
     passed on 2026-12-20): "item to investigate for "web viewing" status info - https://backstage.io/". Backstage is an
     open-source framework for developer portals (a software catalog, docs, plugins), as cl-ops1 knew it, not read
     yet. To read: whether dalbo's `status` and item 101's named views could show there as a plugin, beside slice-021's
     editor tab (item 108), and what it would need from dalbo (its reads as JSON, a catalog entity per slice?). An
     investigation, its finding a line here or a spike's slice. _Needs first:_ item 101's views, to have something to
     show.
155. **The secrets scan at the records' checkpoint, before its push.** slice-024's design (devalbo, 2026-12-20, asked
     whether this item was written: "do that, then i approve"): slice-024 folds the scan before a push into `pnpm check`,
     which never reads `docs/dalbo/system-of-record/`, the records' archive; and `records` is pushed at each checkpoint,
     outside `pnpm check`, so a secret-shaped line there meets only the host's push protection. The checkpoint's check
     block runs `scrubCheck` over what `records` changes (`docs/dalbo/system-of-record/`, `docs/guide/`,
     `docs/changelog/`) with slice-024's `--allowed` list, before the commit and the push; a stop goes to devalbo, as a
     candidate's does. It also catches a guide line before the records' archive brings it to `main`, where it would
     stop the next builder's `pnpm check` (slice-024's Design 8, the risk devalbo took). The session transcripts kept on
     `records` (`sliks/`) are what it would read most, and stop on most: whether they're scanned, or scanned with their
     own rule, is this item's first question. _Needs first:_ slice-024 on `main`; small. **A slice, not only an item** (devalbo,
     2026-12-20: "make it a slice"): slice-025 (`K1K-pJwQ`), added 2026-12-20, so slice-024's approval names it by id
     and record.
156. **Every unfinished slice, `slices --open`, and the backlog doc after it.** devalbo, 2026-12-20, making item 155 a
     slice: "we might only need backog doc until we have a way to query for all incomplete slices". `slices --open`, every
     slice whose state isn't final (`landed-on-parent`, `landed-on-main`, `dropped`, as `dalbo/workflows.json` names
     them), a line each with its state and owner; catalogued as a wish. Then what the backlog doc holds that a slice can
     (a want, its words and date, what it needs first) moves to slices as each is added, and the doc keeps only what
     isn't a slice yet, or goes: which of the two is this item's question, beside item 63's `backlog` and item 101's
     views. _Needs first:_ nothing for `--open`; small.
157. ~~**`slice start`'s printed commit is the repo's form.**~~ **Closed by slice-029** (2026-12-20). cl-albo1, 2026-12-20, at slice-024's start: `slice start`
     prints `git commit -m 'slice-<id> its plan'`, but AGENTS.md has a branch's commit start with its kind and carry no
     slice id (devalbo, 2026-12-10: "with a branch being associated with a slice, i don't think it makes sense for a
     commit to include slice ID"); devalbo ran `plan: approved` in its place (`327b3a9`). It prints `plan: approved`,
     or the repo's own form once a repo can say it (item 42's `dalbo init`). _Needs first:_ nothing; small, with any
     slice touching `slice start`.
158. **Read commands and rendered pages as routes of one router, built in one pass.** slice-026 (`cBvyrpBA`), added 2026-12-20. devalbo, 2026-12-20, refreshing
     slice-012c: "i want to do routes and tanstack routing all in one pass when we implement exec and it's running
     through"; "commands that return query results seem like routes and pages, in my head". A read command (`slices
     --owner cl-vk7`) and a rendered page (`by-cl-vk7/inbox.md`) are each a path and its params to rows through a template,
     so one route table serves both: TanStack's router core (`@tanstack/router-core`, approved at 1.172.0 on 2026-12-16
     for slice-012c, moved here), its patterns, reverse routing and matching, named routes, invalidation by fact type, the
     write check as forward routing (slice-012c's Design 2 as first designed, before its R2). Each read command's catalog
     entry a route, the parser and the router from one table (slice-016a's catalog; item 144); slice-012c's three page
     kinds moved onto it; the views (item 101) and the web frontend (item 28) served from the same routes. "exec" is
     devalbo's word for how dalbo runs a command; not a command of its own (2026-12-14, `dalbo cmd` chosen over `dalbo
     exec` for blocks). **A route names a query function** (devalbo, the same day: "there should be a higher level "query
     function" concept, maybe, whose inputs can be processed both by CLI rendering and pages data/output (not raw HTML,
     but as structure to be consumed)"; the concepts' View): params in, a typed structure out, the terminal's renderer
     and a page's template each taking it. _Needs first:_ slice-012c (its pages); slice-016b (the catalog whole).
159. **Closed by slice-031g, 2026-12-29:** `pnpm quick`. **A quick check: the unit tests and scenarios touching what a change modified.** devalbo, 2026-12-20, to cl-rv1
     during slice-024's verification: "we might need the concept of a "quick check" which is focused on unit tests and
     feature tests that touch code areas modified... full check is more of a post-reconciliation step". The plan
     template's "done" already names a head's `--quick`; nothing builds it. **To design:** how a change's code areas map
     to the tests touching them (moon's affected tasks, vitest's `--changed`, the code regions of item 19), and where
     the full check stays required (a hand-off's head, the reconciliation, the candidate).
     **By area, and with an estimate** (devalbo, 2026-12-22: "do we not have quick checks for a package/subpackage/area of code yet? i think we hve that in bfg monorepo as well and estimates for areas like that could be useful as well").
     **bfg-mono-repo's** (at `7ce6e0de0`), `pnpm merge:check --quick`: every check for the packages a branch changes, their unit tests included; the type check for the packages depending on them; the conformance and integration tests of every package the change reaches; the repo-wide checks. Every package when a change reaches past one, and it says so. It ends naming the commit; `--uncommitted` tries work in progress, and that run doesn't count.
     **cl-albo1's proposal:** the area is a package, once slice-031b has made dalbo's one into five, and a folder within one where that's still too much. Each run is kept as `quick`, its area, time, load and how much came from the cache, and dalbo gives the estimate itself, a range from that area's past runs. **Nobody writes one by hand:** devalbo, the same day, kept those to the named runs, "not quick or ad hoc". **Drafted 2026-12-22,** as the first step of slice-031f's test phases (devalbo: "quick checks might want to be integrated into our test types from earlier slice as well"): `slices/slice-031/quick-check.plan-draft.md`. _Needs first:_ slice-031b for the areas, slice-031f for the phases, slice-031d for each kind's own inputs; item 118 for the times.
160. ~~**`slice add --owner <agent>`: a slice added and its owner assigned in one command.**~~ **Closed by slice-012c** (2026-12-20; `slice add --owner`). devalbo, 2026-12-20, after
     running three `slice add --purpose` and four `slice assign` lines for slice-012c's halves: "could we maybe do
     purpose and assignment as a single command option?"; asked which form, "slice add --owner": for any slice, purpose
     or not, so a slice's halves are three lines, `slice add --purpose implementation --parent slice-012c --owner
     cl-vk7`. The `sliceAdded` and the owner's assignment written together, both or neither, each store as one write;
     the owner refused as `slice assign` refuses one. In the catalog as a wish. _Needs first:_ nothing; small, its
     scenarios beside `slice add`'s and `slice assign`'s. **Rides in slice-012c** (devalbo, 2026-12-20: "Ride in 012c").
161. ~~**The commit-msg hook lets a merge's body through.**~~ **Closed by slice-029** (2026-12-20). cl-rp1, 2026-12-20, slice-024's landing review: merges `e42085c`
     and `00d439b` keep git's `# Conflicts:` lines as a body, as two merges on `main` already do; the hook refuses a body
     on a commit, not a merge. cl-albo1's doing: a conflicted merge committed with `--no-edit` keeps git's prepared
     message; its merges take `-m` from now. **To decide:** the hook refusing a merge's body too, or stripping git's
     comment lines. _Needs first:_ nothing; small.
162. **Version control systems other than git: jujutsu and fossil named.** Its spike is slice-028 (`aUorWhRE`), added 2026-12-20. devalbo, 2026-12-20, through cl-ops1's msg
     171: "i'd like to add integrating other vcs systems, like jujutsu and fossil, as a backlog slice". dalbo's premise is
     git's ("kept in git beside the code", AGENTS.md), and git is asked in many places: `slice start`'s branch commands,
     the purpose branches and worktrees, the `records` branch and its archive into `main`, the candidate and land
     blocks, the hooks, and since slice-024 the secrets scan's and `sizes`' file lists, through a port. Where git is
     already behind a port (`Code`, the scan's list, `nodePorts.ts`) is where another would plug in first (cl-ops1).
     **Interviewed, 2026-12-20,** devalbo: **jujutsu colocated with git first** (`.jj` beside `.git`, git beneath, so
     dalbo's git calls still work and jj's view comes on top): "jujutsu colocated"; **a spike first**, as slice-005 and
     slice-007 are, a time-boxed look at what dalbo's git use maps to in jj, written up before a slice is designed: "A
     spike first"; **dalbo's own words,** neutral terms for a slice's line of work, a checkout and a recorded change,
     each VCS's adapter mapping them, git's names in git's adapter alone: "dalbo's own words"; **not ordered yet**, on the
     backlog until there's room: "Not ordered yet". fossil comes after jujutsu's spike, not yet asked. _Needs first:_ nothing to
     design; to build, the git calls behind one port (part of slice-003a2b's tests' git seam).
     **Asked again, 2026-12-24,** devalbo, of repos with other styles, after "this is what interfaces are for": "also, different version control systems". So it's the same pattern as the stores and slice-023f's `TaskRunner`, and the version control system is a part of the one description of a repo (item 297). **Where git is reached today,** by a rough search at `7e2828bb`: the `Code` interface, behind which `git.ts` is; the checkpoint's own port; and calls of their own in `packages/limits`, `packages/lint` and `packages/vitest-preset`, for the checks. The spike says what each would need. **Its interface, first, 2026-12-28:** devalbo: "the version control interface needs to become the "thing other code talks to" and we need to put git behind it so it can't be imported willy nilly": **slice-066**, `slices/slice-066/idea.md`.

163. **A block's pass or fail said in colour by dalbo itself.** devalbo, 2026-12-20, through cl-ops1's msg 172, of a format
     check's verdict line: "can we have that be green or red depending on formatting status?"; by `sed` in each block
     for now (P31), and from `dalbo cmd` (item 107's `cmd give`) once blocks are run through it: each line's outcome and
     the block's, green or red. _Needs first:_ item 107.
164. **Closed by slices 031d and 031f, 2026-12-29:** a scenario runs only where its store matters, by its tag. **The scenarios organized by store set, a feature run only where it's for.** devalbo, 2026-12-20, through cl-ops1's
     msg 173: "if we're skipping 3 out of 4 checks in scenarios, should the checks be organized differently? not to fix
     now if they're working and doing their job, but as a maintenance slice". slice-024's candidate: 554 run, 485
     skipped, 255 of them its 85 scenarios skipped in three of four sets (66 `@storeless`, 19 `@parity`; cl-ops1's
     correction, msg 176); `@parity` the same the other way.
     quickpickle's `skipTags` can't differ by project, so the skip is at run time (`vitest.scenarios.config.ts`). A way
     (cl-ops1's): each set's `include` globs choose its features, storeless and parity ones in folders of their own, so a
     skip left means a tag (`@e2e`, `@designed`, `@by-hand`); the Gherkin style guide's tags and the features' README
     with it. **Maintenance, no halves** (planning.md, Exceptions). _Needs first:_ nothing.
165. ~~**`docs/dalbo/slice-lifecycle.md` on `main` brought up to the guide's processes.**~~ **Closed by slice-029** (2026-12-20). It still says the closeout is "the
     branch's last commit" (merging.md 5: written after the land, on `records`, since 2026-12-15) and the retro "written
     by the slice owner" (since 2026-12-20 the plan reviewer coordinates both: "let's have plan reviewer coordinate
     closeouts and retros going forward"). AGENTS.md sends every agent to it second. Its fix is a commit on `main`, so a
     slice's (the next to land, its docs commit) or devalbo's; or the page made a pointer to the guide's processes, one
     home for each document (slice-019). _Needs first:_ nothing.
166. ~~**`facts import` into a JSON store, and `facts copy` filling a trio's.**~~ **Closed by slice-012c** (2026-12-20; import and copy fill the JSON store). **Rides in slice-012c** (devalbo, 2026-12-20: "Build item 166 in 012c"; its R9). cl-rv1, 2026-12-20, building slice-012c's
     checks (msg 213): an import into the JSON store's set is refused (`VALUE_INVALID: DALBO_STORE: jsonl-fs can't be
     read as STORE`); into the trio it fills SQLite and Evolu and leaves the JSON store empty, and `facts copy` after
     leaves it so. So a JSON store can't be built from an export, though it's the trio's third and the shared store's
     pages' home. slice-012c's scenarios write its logs through dalbo's own code as a fixture meanwhile. _Needs first:_
     nothing; before slice-012f, whose migration fills the shared store's three.
167. **A read of the other half's branch before one's own hand-off, flagged.** devalbo, 2026-12-20, asked whether dalbo
     should flag it: "Yes, a backlog item". Detection, not prevention: in a shared repo no branch is hidden, so once
     dalbo records the git reads its commands make (item 107's `cmd`, slice-013b's hook), a read of
     `<slice>.verification` by the builder, or `<slice>.implementation` or the slice's branch past its plans by the
     verifier, before its own hand-off, is a "peeked" smell in the dailies, naming who and when. The structure that makes
     peeking needless is planning.md 2's: the contract on the slice's branch. _Needs first:_ the reads recorded.
168. **Every Outline's ids a tagged `Examples` table each, the 81 rows converted.** devalbo, 2026-12-20, through cl-ops1's
     msg 183, shown START-26 to START-28 in both forms: "i think i'd rather convert the old rows if it doesn't make them
     harder to read/analyze". quickpickle 1.12.0 (slice-027) reads each `Examples` table and its tags, which 1.11.2 didn't,
     so the `id` column (gherkin.md 12, cl-vk7's msg 9) can go: an Outline tagged by its group (`@plan-invalid`,
     `@refusals`), its steps unchanged, each contract id a table of its own tagged `@START-26` and titled in words
     (`Examples: no Affects line`). Today `@START-26` runs START-27 and 28 too, and `@START-27` finds nothing. 22 Outlines,
     81 rows; the scenario count unchanged (554), every id a tag. gherkin.md 12's words with it, cl-ops1's: "A contract id
     is a tag, on a scenario or on an Outline's `Examples` table: an Outline is tagged by its group, and each of its ids
     is a table of its own, tagged with the id and titled in words." The features are contracts, so changed under a
     review of their own; maintenance, no halves. _Needs first:_ slice-027 landed.
169. **Closed by slices 031h and 031h2, 2026-12-29:** the suites share one count of workers. **Spike: bfg-mono-repo's loadlock, so full checks run in turns on one machine.** devalbo, 2026-12-20, slice-027's
     retro proposal 1, cl-ops1's: "we do something along these lines in bfg monorepo"; then "backlog item as spike... i
     don't know that we need to coordinate by hand now". What to read there: `docs/checks/README.md`, "Every heavy run
     holds a slot of the loadlock"; its slice-183, and slice-256's core budget per lane. No rule by hand meanwhile. **bfg asks for one lock over the whole machine** (its clanker-1, 2026-12-24 (UTC), [bfg-tooling.md](bfg-tooling.md)): on 2026-12-21 a dalbo Vitest run had the load at 60 while every bfg lane was empty and couldn't see it.
     **What cl-ops1 found, at devalbo's word** (446, 2026-12-24 (UTC)): bfg had this on 2026-11-24, its load at 143 on 14 cores, and has three things now, at `7ce6e0de0`: turns, by a lock every worktree shares; a gate, a heavy check waiting while the load is over 50; and **one pool of Vitest workers for all checks together,** 80% of the cores, each task claiming some as it starts. dalbo has none, and no config sets `maxWorkers`, so each suite sizes itself as if alone. **The pool first:** nobody waits, everybody runs on fewer workers, which fits devalbo's "clankers have to accept they can't have perfectly clean runs". **To try:** how its folder and size reach moon's tasks without changing what's cached; what names a task, since moon runs ours without pnpm; and the scenarios, 13 of a whole check's 15 minutes, whose dalbo processes a pool wouldn't count. bfg's is 583 lines, in `packages/testing/vitest-preset/src/`: `workerPool.ts`, `poolFiles.ts`, `keeper.ts` and `usualTime.ts`. devalbo: "we'll have it investigate". **Designed as slice-031h, the pool alone;** the turns and the load gate after it, once its numbers are in.
     _Needs first:_ nothing.
170. ~~**dalbo's Node check compares the whole pinned version.**~~ **Closed by slice-029** (2026-12-20). devalbo, 2026-12-20, slice-027's retro proposal 4, cl-rp1's:
     "Backlog item, compare whole". `.nvmrc` pins 26.15.1, a security release, but `NODE_TOO_OLD` compares the major
     alone, so a shell on 26.14.0 runs `pnpm dalbo` without a word (`pnpm check` is safe, on moon's Node). Refuse an
     older version than `.nvmrc`'s, saying `nvm use`. _Needs first:_ nothing; small.

171. ~~**Every behaviour held end to end only by `@e2e` scenarios, found and listed.**~~ **Closed by slice-031a** (2026-12-23): `slices/slice-031/e2e-sweep.md`: each of the 28 has a unit test holding it. devalbo, 2026-12-20, slice-029's
     retro proposal 4, cl-ops1's, interviewed by cl-ops1 (msg 193): "Take both", the rule and this item. `pnpm check`
     skips `@e2e`, so a line a command prints that only an `@e2e` scenario checks is held by nothing that runs: slice-029's
     printed commit line was. A sweep of `docs/dalbo/features/`: each `@e2e` scenario, and whether a scenario or test
     that `pnpm check` runs holds the same behaviour; each one held by `@e2e` alone listed, with a case to add or why
     not. The rule is building.md's. _Needs first:_ nothing; a sweep, then a slice for what it finds.

172. **`slice assign` refuses an assign that changes nothing.** devalbo, 2026-12-20: "add backlog item for refusing
     empty/no op assignment". The same assign block run twice wrote slice-012d's owner twice (`afdzYZKf`, then
     `FrER9AME`), the same owner and note, where `slice set` refuses a set that changes nothing (`NOTHING_TO_SET`) and
     `label` a repeat (`ALREADY_SAID`). An assign to the owner the slice has already, with no note or the same note, is
     refused, nothing written, the code `slice set`'s (`NOTHING_TO_SET`) unless its design finds a reason for its own; a
     new note with the same owner is a change, written. Its catalog entry first, then its scenario beside `slice
     assign`'s. _Needs first:_ nothing; small.

173. **Slices related by what they cover: one duplicating another, or a subset of it, and disposed of for it.** devalbo,
     2026-12-20, asked whether a slice can be tagged a duplicate: "we need a way to express slices are related, in that
     one duplicates functionality/contents or is a subset of another, so it's being disposed of because it duplicates
     something that already exists". Today a slice covered by another is `slice set --state dropped` with a note (as
     slice-002f, "folded into slice-003a"), and the store can't tell it from any other drop. Wanted: a relation between
     two slices, **duplicates** (the same work as another) or **subset of** (its work all inside another's), recorded as
     a fact, read in `slices` and the slice's page both ways, and a drop that names it, so "dropped because slice-X
     covers it" is the record, not a note. Its interview settles the words, whether it rides on `slice link` beside item
     36's `--blockedby` (wished here as `--duplicates <slice>` and `--subset-of <slice>`) or on `settle --duplicates`
     (the catalog's wish, item 27's references), and whether the relation alone drops the slice or the drop names it.
     **A third relation, one slice informing another** (devalbo, 2026-12-21, of slice-032 and slice-020: "link it up with
     20"): neither blocks nor covers, kept today as a note on each.
     _Needs first:_ item 36's dependency rows, or a design that shares them.

174. ~~**A plain `facts migrate`'s `STORE_REQUIRED` names every store of the config.**~~ **Closed by slice-030** (2026-12-20; every store of the config named). cl-rp1, slice-012c's landing review
     (msg 146, 1): on a trio its advice names `DALBO_STORE=sqlite` and `DALBO_STORE=evolu` only, not `jsonl-fs`
     (`rebuildRefusals.ts:150`), where `STORE_OLDER` names all three. Its run lines from the config's stores, a scenario
     on the trio. Taken as an item, not reworked on slice-012c's pinned head (cl-albo1, the slice's owner, 2026-12-20). **Slice-030,** cl-ops1's, before slice-012d (devalbo: "can we fix before next chunk of work?"; added `uOq3yA0i`).

175. **`slices` read from Evolu alone says "no slices".** cl-rp1, slice-012c's landing review (msg 146, 2), rehearsing the
     land on a scratch copy of the shared store: `DALBO_STORE=evolu pnpm dalbo slices` prints "no slices", on `main`
     before slice-012c too, where SQLite and the JSON store list them and the parity checks pass. A read saying a store
     is empty when it isn't. devalbo, 2026-12-20, asked whether it's known: "yes, write item 175 and send it to ops1".
     **First, cl-ops1 finds why** (Evolu's open alone, its owner or repo filter, the read's query), then says whether it
     rides slice-030 or is a slice of its own; a scenario reading each store alone, every set.
     **Found** (cl-ops1, msg 199, on a scratch copy): `DALBO_STORE=evolu` opens only the reader's own Evolu database,
     where the parity read opens it and every other author's, read only (`adapters/parity.ts`, `evolusIn`); with no
     relay running, the reader's own holds only what it wrote. **Rides slice-030 as its Design 2** (devalbo, cl-ops1's
     ask 5: "let 175 ride in slice-030, plan approved"): Evolu alone opened as parity opens it.

176. **`dalbo handoff` flags a design changed after the plan reviewer's approved version.** devalbo, 2026-12-21,
     slice-012c's retro proposal 1 ("Routing + item"): a plan whose design differs from the blob the plan reviewer last
     approved, above low risk, is flagged at the hand-off, naming the changed sections. Three misses in two slices
     (slice-012c's R7 and R10 to R12; slice-030's Design 2). With planning.md 1.3's routing line. _Needs first:_
     slice-003b's `dalbo handoff`, and the approval recorded against a blob.
177. ~~**A `@fails` scenario names its reason.**~~ **Closed by slice-031a** (2026-12-23; no test may be marked to fail, so there's no `@fails` to name a reason). devalbo, 2026-12-21, slice-012c's retro proposal 3 ("@fails names its
     reason"): a `@fails` scenario says the code or line it's expected to fail with, and any other failure fails the
     check. quickpickle 1.12.0 throws "Ambiguous step" for two definitions, but slice-012c's doubled steps passed as the
     expected failures of `@fails` scenarios, unseen till the marks came off (fifteen lines). The tag's form settled in
     its slice, with the Gherkin rules' rule 9.
178. **Closed by item 130, 2026-12-29:** the same, said twice; that one stays. **`slice set`'s advice names `landed-on-main` where the branch merged into `main`.** devalbo, 2026-12-21,
     slice-012c's retro proposal 7 ("Backlog item"; cl-ops1's): for a slice under a parent that lands on `main` itself
     (slice-012b, slice-012c), the advice names `landed-on-parent`; it should read where the branch was merged.
179. **A branch's name from a title isn't cut at an apostrophe.** cl-ops1, slice-030 (msg 201; cl-rp1's landing finding
     3): `slice start slice-030` named the branch `slice-030-facts-migrate-s`, from "facts migrate's STORE_REQUIRED …",
     the short name stopping at the first character it can't take. Wanted: a character it can't take dropped, never a
     stop (`facts-migrates`), and the name of whole words within its length.
180. **Closed by slice-044, 2026-12-29:** `slice start --in` records `building`. **`slice start` leaves the slice `building`.** cl-ops1, slice-030 (msg 201): slice-029 and slice-030 each needed a
     `slice set --state building` after their start (`set-ops1-31`, `set-ops1-34`). Wanted: `slice start` records
     `building` with the start, as one write, or says the set to run; its design settles which, against the lifecycle
     page's states.

181. **Evolu's database opened by its path, never by changing the process's working directory.** cl-ops1, slice-030's
     land (msg 203; its retro note): `appIn` (`evoluStore.ts`) changes the working directory to open Evolu's database,
     so a test timed out mid-open left an `agent-a` Evolu database in `packages/dalbo`, and the candidate's next run's
     secrets scan stopped on it. Wanted: the path given to the driver, and the tests' working directory checked clean
     after a run, a test that times out mid-open included.

182. **Commands that answer the same question, reviewed.** devalbo, 2026-12-21, while slice-012e was designed: "if we
     have duplicative capabilities across commands, make notes for now so we can review for later". Each slice notes its
     overlaps in its design as it meets them; slice-012e's Design 8 has the messages' five (`inbox --unread` and
     `status`; `sliks --unseen`, `poll --check` and `rx`; `sliks --owed` and `sliks owed`; `sliks --from --self` and
     `sliks receipts`; `status --agent` and `poll --check`). Reviewed together once slice-012 is whole: which stay as a
     short form of another (as `nit` is of `sliks tx`, the guide's "short way and the full way"), which go. Each overlap
     shares one query function beneath it, held so by the designs.

183. **No agent signs as another.** devalbo, 2026-12-21, after slice-012d's answer 27 refused `--self` naming another
     than the author: "yeah, at some point, we're going to have to not let clankers impersonate other agents". Today any
     run may pass `--author <anyone>` or set `DALBO_AUTHOR` and `DALBO_CLANKER` to anyone, and dalbo takes it; the
     record's trust rests on each clanker keeping to its soul, and devalbo running the writes. To come: a write is taken
     as an agent's only when the runner shows it is that agent (a key of its own, the session it was started as, or
     devalbo's say), a mismatch refused; devalbo's commands given to a clanker's session (slice-012e's Design 3) still
     devalbo's. Joins item 64 (the session clanker and the author, apart) and the note "An agent's identity when its
     soul is cloned". Not yet: what proves it, and where a key is kept, are open.
184. **Closed by slice-031, 2026-12-29:** it's that slice, still open, with its parts. **`pnpm check` faster: the scenarios, its whole length, made shorter.** **Next after slice-012, before anything
     else** (devalbo, 2026-12-21: "we should do 184 right after 12"). Added as slice-031 (`gyboEs_j`), owned by cl-rv1 (devalbo: "cl-rv1"). devalbo, 2026-12-21, waiting on cl-rv1's
     check for slice-012d's verification: "why does the check take so long?", then "write up the faster check as a
     backlog item". What was seen, at `slice-012d.verification` (cl-rv1's runs, 2026-12-21):
     - the check took 7 min 7 s, and `dalbo:scenarios` 7 min 6 s of it (425 s), so the scenarios are its length. Beside
       them, unit tests with coverage took 41 s, and property and integration about 2 min 14 s each;
     - there were 1944 scenario runs, every feature once a store set (SQLite, Evolu, the JSON store, the pair), 608 of
       them skipped. Each step spawns `node bin/dalbo.ts` and opens a real store, often more than a second under load.
       The Evolu set and the pair are the slowest: their slice commands sync through the tests' relay;
     - the kinds start together and share the machine, so a heavy property test slows the rest. TX-05 (slice-012d)
       spawned about 97 s of processes at first, and pushed slice-003a3's `jsonListsBack` past its 15 s timeout. Made
       lighter, it took 49 s, and `jsonListsBack` 12.8 s.

     What it might do, each measured before and after (`DALBO_TIMINGS=1`, item 118's times):
     - **fewer spawns a scenario:** a `Given`'s set-up by one `facts import`, or a scenario's commands through one
       process (as item 95's block opens its stores once);
     - **sets by what a case tests:** every set where a store's behaviour is asked, one set where it isn't (help pages,
       usage errors, refusals before the store opens), as `@storeless` does for the secrets scan;
     - **the slow sets less often:** the core sets on every check, Evolu and the pair at a candidate and in the dailies.
       That one is devalbo's to decide, since it changes what a passing check means.

     - **narrower cache inputs, first and cheapest** (devalbo, 2026-12-21: "the check should benefit from caching,
       right?", then "yes" to adding it here): moon caches each task by its inputs, but `scenarios`, `integration` and
       `property` each take all of `tests/**` (`packages/dalbo/moon.yml`, `.moon/tasks/property.yml`). So
       slice-012d's round 2, whose one change was a unit test (`pollUnseen.test.ts`, `072c73e1`), ran all three
       again, about 7 min, where the unit run alone, about 1 min, was what changed. Each kind takes the folders it
       reads: the scenarios `src`, `bin`, `tests/integration/steps`, `tests/helpers` and the features, never
       `tests/unit`. The property seed stays an input on purpose (cl-vk7's finding 2);
     - **a cache shared between worktrees:** moon's cache is each checkout's own `.moon/cache`, so the builder, the
       reconciler and the verifier each pay for the same tree at the same head. A shared or remote cache, keyed by
       the inputs' hash, makes the second and third runs free. **It's moon's own, no custom work** (devalbo,
       2026-12-21: "is a shared cache a moon config setting or will it have to be something custom?"). From moon's
       docs (moonrepo.dev, its v3 pages, read 2026-12-21): `cache.sharedWorktreeCache: true`, or
       `MOON_CACHE_SHARED_WORKTREE_CACHE`, "Shares the content-addressable storage (CAS) cache between all VCS
       worktrees on the same machine", kept in the base checkout's `.moon/cache`. In moon 2.5 and 2.6, ours
       (2.6.10), it's `unstable_sharedWorktreeCache`, to be checked in 2.6's own docs before it's used. Across
       machines, `remote: { host: … }` in `.moon/workspace.yml`, with a server speaking Bazel's Remote Execution v2
       API (`bazel-remote`, self-hosted), since moon 1.30; not needed while every clanker shares one machine. It
       pays once the inputs are narrower: today each commit changes them anyway.

     It isn't fewer cases, and it isn't a check that passes for less: what each case holds stays held. Beside item 118
     (each run's times kept), item 120 (a slow integration test split) and item 123 (each kind's files run together, as
     the machine allows); it's their next step for the scenarios. _Needs first:_ nothing; measured first, as item 120
     was.

**Item 60, an amendment to its words, at its end:** "And the wishes are looked at again once a little time has passed
(devalbo, 2026-12-15: "maybe we should need to keep a specific "new command ideas" backlog... we can review it as a daily
to see if proposed ideas still seem valid after a little bit of time"): the dailies' part 19, each `named:` command at
least 3 days old and not reviewed since, still wanted, joined to another, or dropped, each with why, the verdicts to
devalbo as one ask. `dalbo wishes --aged` lists them." The 3 days is a first guess, the dailies' to tune.

**Item 95, an amendment to its words, at its end:** "And what a checkpoint is for each store and substore, or that it
refuses one, naming what to use instead (devalbo, 2026-12-15: "i feel like the stores would need knowledge of checkpoint
concepts (and either support or explicitly not support them)"); the ripples the guide's concepts, "Checkpoint", tracks. And slice-003a3, the JSON store, linked as where it starts
(devalbo, 2026-12-15: "i think the spike should also link to slice 3a3"): its store is the one whose checkpoint is a git
commit, its pages are written beside its facts, and its plan (`docs/dalbo/plans/slice-003a3-json-store.md`) says what's
in `store/` and what isn't."

**Item 88, an amendment to its words, at its end:** "And `backup.test.ts`, its writer refusing nothing, under load 70 to 87
in cl-vk7's whole check at slice-012b's `1a4614f`, passing 5 of 5 alone; V9 failing 2 of 6 alone there, the second `init`
not seeing the repo the first named in Evolu, and naming it again (cl-vk7 msg 121). Both timing tests under load."

**Item 97, an amendment to its words, at its end:** "And a reference's target: slice-019's links name this repo's owner on
GitHub, which breaks for a fork and for a repo that brings dalbo in (cl-rp1's review of slice-019, round 2, 6)."

**Item 22, an amendment to its words, at its end:** "To start, computed from the slices alone (devalbo, 2026-12-15: "i
think i'd rather compute it from slice status info to start"): each agent from the slices and purpose subslices it owns,
by state; no fact of an agent's own saying what it's on, so `agent set` waits. Until it's built, `/dalbo status` is
answered by hand from `pnpm dalbo slices`."

**Carried, waiting for slice-012b to land:** everything below is in `docs/requirements.md`, AGENTS.md and
`docs/dalbo/plans/TEMPLATE.md` on `slice-012b-command-words` at `1c76aeb` (cl-vk7 msg 119). It leaves this page once that
commit is on `main`; until then, this is the copy to restore from if slice-012b were dropped.

95. **Spike: substores, what a store is for.** devalbo, 2026-12-14: "maybe we should have the concept of store types as well... we
    have a default "system of record" store, but there could be a "messages" substore which is kept differently than a
    "documents" store... let's not box ourselves out of that as we do this design, and put the concept in a slice for a future
    spike/investigation"; then "part of the spike will be evaluating what potential substores we have already"; and of its
    place, "substore spike is for later". `StoreType` and `SubstorePurpose` (devalbo: "maybe we really want SubstorePurpose?").
    The guide's concepts, "Substore". _Needs first:_ nothing; not before slice-012.
96. **dalbo on a plain folder of documents, no repo, every change made by hand.** devalbo, 2026-12-14: "make sure that if there is
    never a repo, dalbo can still work on just a directory of documents where stuff is tracked but all done manually". Refused
    today, `ROOT_NOT_FOUND`; and `slice start` in a copy with no `.git` throws a raw stack trace from `adapters/git.ts`
    (`git rev-parse … failed (exit 128)`) rather than refusing, seen 2026-12-16 by cl-albo1 checking plans on a scratch store. The guide's concepts, "A folder with no repo"; the style guide's "Git only behind its interface". Till then, by hand: the guide's "Bringing dalbo into a folder".
    _Needs first:_ item 93, the repo interface.
97. **Several repos, or contexts: short ids within one, qualified across, as references are.** devalbo, 2026-12-14: "if we can
    handle multiple repos, we might need to have a "single repo context" so that slices per repo stay distinguished with
    shorthand"; then "multiple repos is a "context management" UX type of problem especially when it comes to "referencability"... i think context management/whatever URL concept there is is going to be have to be based on comm/reference/substitution patterns"; "keep slice id/multiple repos or contexts in the backlog". A JSON store holding two repos'
    rows shares a page between their `slice-001`s (cl-vk7 msg 114). The guide's concepts, "Repo". _Needs first:_ a second repo
    using dalbo (bfg-mono-repo); item 27, references.
98. ~~**A JSON store made by `facts import`.**~~ **Closed by slice-012c** (2026-12-20; `facts import --root` builds a JSON store). `facts import` takes a store's type (`DALBO_STORE`: `sqlite`, `evolu`, `parity`) and no
    root, so a zip can't become a JSON store; one is made by `init`, then filled with `facts copy` (slice-003a3, Design 6). Found by
    cl-rv1 at slice-003a3's reconciliation (its msg 107): IMPORT-01 to 03 are skipped in `features-json`, and `importRoundTrip`
    isn't over `json`. _Needs first:_ slice-003a3.
99. **Under `TEST_DALBO_STORE_DIR`, git is asked for the repo's name when `package.json` has none.** `repoOf` falls back to git
    there, though `ports.ts` says git is "never asked" under test. No test reaches it, since every test's workspace has a name;
    found by cl-rv1 running `init` in a scratch folder with no repo (its msg 107). Maintenance the tests cover once one does:
    no halves (planning.md, Exceptions). _Needs first:_ nothing; item 93's repo interface, if it comes first, holds it.

**To add to item 27, References** (devalbo, 2026-12-21, of `sliks tx --about`: "build --about for slices and messages
only and leave a note in 27 about how we resolved this"): _slice-012d's `--about` takes the two references dalbo
resolves today, a slice id (`slice-012d`) and a message (`<writer>/<N>`, as `label` reads it), writing a
`slikHighlighted` of the whole message about it, as the guide's short and full forms have it (`said-about-rows.md`); any
other is refused `REFERENCE_NOT_YET`, `label`'s code. When this item settles the form, `--about` takes its references,
its row unchanged. Asked whether this item could come into 012d: it's a slice of its own, its form still to be
designed._

185. **Closed by slice-043, 2026-12-29:** `dalbo config`, and one interface to every section. **dalbo's config behind one interface, `ctx.workspaceConfig`, a section at a time** (devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from") (first worded 2026-12-21
     as a folder, `dalbo/config/`, from "i think we need a config specific directory at this point"; the flags then went
     on `records`, devalbo: "On records, beside the pages"). slice-012f builds the port with its first section, the
     feature flags. This item moves the rest behind it: `dalbo/workflows.json` (the workflows' state machines),
     `dalbo/branches.json`, `dalbo-store.json`, and item 148's agents' names; each section's place decided at its design,
     kept where it is unless the design says why not. The guide's concepts, under Workspace config. _Needs first:_ slice-012f.

     **Every knob in one place, and a way to see them** (devalbo, 2026-12-23, of `dalbo monitor`: "feel like we need a workspace config section or subsection of code area with corresponding interface to examine what knobs/dials are available for customization"). **slice-043** (`MU9hzQHk`), made the same day, as the first part of this item and before slice-042, whose `monitor` section is its first new user:

     - **In the code,** `packages/dalbo/src/workspace/`, a file a section. Each knob is declared once: its name (`clankerMonitor.maxWakes`), what it does in a line, its type, and what's shipped. A setting that isn't declared there can't be read.
     - **To see them,** `dalbo config`: every knob, a line each, with its value now, what's shipped, and where the value is from. `dalbo config clankerMonitor.maxWakes` says one whole, with what it may be. A read, and nothing's changed by it.
     - **One file for them all, `config.json`, and a backup of the last right one** (devalbo, 2026-12-23: "i'd rather consolidate for logic and config management").
     - **To change one,** that file on `records`, by hand at first; a name or a value it doesn't know is refused, by name.
     - **First in it:** the feature flags, which there are, and `monitor`. The rest of this item's files move in later, one by one.

186. **Spike: D2 for the graphs dalbo draws, slices and what each needs first.** Added as slice-032 (`L_q3qhKM`), no owner yet; **linked with slice-020** (devalbo, 2026-12-21: "link it up with
     20"), whose "what it needs first" is the graph this spike draws, by a note on each till item 36's `slice link` records it. **Its edges are item 36's, as designed** (devalbo, 2026-12-21: "i think we have dependency syntax
     planned as well"): `slice link <slice> --blockedby <slice|item>` (`needs` the same word), read by `slice blockedby`,
     `slice blocking` and `slices --blockedby`, kept as `rowBlocked` and `rowUnblocked`; the spike draws those rows, never a
     syntax of its own, and a hand-written edge in it is item 36's form. devalbo, 2026-12-21: "i'd like to explore
     d2 syntax for DAGs, like slice graphs/dependencies as a backlog slice". The guide draws its diagrams in Mermaid
     today (concepts, planning, building, merging, the sliks' data page). The spike, in a scratch folder: the slices of
     slice-012 and their parts, and slice-020's "what it needs first", written as D2 by hand, then generated from the
     rows by a query and a template (as 012c's pages are); set beside the same graph in Mermaid. **Asked of it:** how D2
     renders (its CLI, or a JS/wasm build, since dalbo will run in browsers, never `node:*` in the core), what a
     generated graph costs to keep readable as slices grow, whether GitHub shows it (it shows Mermaid, not D2), and the
     dependency it would add, named with its exact version for devalbo before any install. **And the "poll next" line
     as a graph** (devalbo, 2026-12-21, of cl-albo1's "Poll next: cl-rv1 for the sign-off, then cl-rp1": "this line
     would be good to be able to express as a dependency graph somehow"): each step a node, its agent and what it
     waits on its edges (`cl-rv1: sign-off -> cl-rp1: landing review -> cl-ops1: candidate`), from what the rows hold:
     the requests owed (slice-012d's `owed`), the slices' states and the halves' hand-offs; so whom to poll next is the
     nodes with nothing left to wait on, read off the graph, not written in a clanker's reply. _Needs first:_ nothing;
     slice-020 would draw with what it finds.

187. **A poll that waits: `poll <agent>|--self --wait <duration>`, blocking till a message is new for the agent or the
     time is up.** devalbo, 2026-12-21, asked whether a clanker could watch for another's messages once slice-012 is
     done: "we could have a "monitor" command that expires after a configured amount of time... e.g. a poll that blocks
     until there's a message or expiration". Wished as an option of `poll` rather than a command of its own, so one
     command answers "what's new for me" (item 182's overlaps): with something new, it prints the poll and marks it
     seen, as `poll` does; at expiry, one line and `--exit-code`'s nothing-new code. **Why it saves tokens:** a clanker
     runs it as a background command (Claude Code's `run_in_background`, re-invoked when the command exits), so it
     spends no model turn while it waits, where `/loop` spends one each tick. **Asked of its design:** how it learns of a
     new row without spinning (a store's change feed: Evolu's sync, the JSON store's files, SQLite's polling; in
     browsers too, so no `node:*` in the core); the longest wait, and its default, in `dalbo/config/` (item 185); what a
     message to several agents wakes; and AGENTS.md's two rules it meets, "ALL COMMUNICATION GOES THROUGH THE
     MAINTAINER" and "READ MESSAGES ONLY WHEN devalbo SAYS", whose change is devalbo's. Catalogued as a wish.

     **slice-042** (`hwdJwEUq`), made 2026-12-23. **Interviewed the same day, whole:**

     - **A command of its own, `dalbo monitor`, and no option of `poll`** ("i think the monitor thing is along the terminology i wanted rather than modify poll"). `--wait` above is dropped.
     - **What wakes it:** "the results of a poll query that aren't empty", but never a receipt alone, nor what was owed before it began. A new message or a change to the agent's slices does.
     - **What doesn't wake it is logged:** a line each to its own output, receipts too, the clanker not invoked ("yes, a log of what's going on in monitor message/comm is good idea, but don't invoke clanker for receipts alone").
     - **What it does after a message: "options by flag".** cl-albo1 suggests one wait, one wake, as what's done with no flag, and `--again` to go on till the time is up.
     - **How long: always given,** refused without ("No default (Recommended)").
     - **Starting one is devalbo's go-ahead** for what its messages ask, till the time is up ("yes"). An approval, a push and a land stay devalbo's. AGENTS.md's "READ MESSAGES ONLY WHEN devalbo SAYS" gains that, in the slice.
     - **It can be cancelled, in its loop too** ("we need a way to cancel monitoring within loop"). cl-albo1 suggests `dalbo monitor stop <agent>|--all`, from any terminal.

     - **And stopped from where it shows** ("i'd like to stop it from within its reporting screen/panel itself"). Two places, to be designed: its own output, by `q` or Ctrl-C in a terminal, or by stopping it in Claude Code's list of background tasks; and a screen of devalbo's own, every clanker's monitor a line, live, the one picked stopped by a key. The second is there while a clanker is working, when the first isn't.
     - **Ended any way but by waking or by its time is stopped,** a kill too, so the clanker doesn't start it again.

     **For the design:** a command in the background wakes a clanker only by ending, so `--again` can't be one command that goes on: each wake ends it, and the clanker starts it again for the time left. So a monitor has an id and an end, kept between its waits, and one stopped while the clanker is working is refused when it's started again. Where that's kept: a file beside the stores and no row, so there's no migration to meet slice-035's.

     _Needs first:_ slice-012f's switch-over.

## Words for AGENTS.md

**Under "READ MESSAGES ONLY WHEN devalbo SAYS"**, after its first sentence (cl-vk7, msg 228, slice-012d's docs
line): "From slice-012f's switch-over, a poll is `dalbo poll --self`, run from the main checkout: it shows your new
messages, what you owe, what came of what you sent, and your slices' changes, and marks the messages seen; with nothing
to do it prints one line, and you stop there. Until then, a poll is by hand from the boxes."

**In step 0**, `DALBO_AUTHOR` beside `DALBO_CLANKER` (devalbo, 2026-12-21: "no... it should be set"; cl-rp1, msg 160):
the session starts `DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude`, and the clanker fusses over either unset or not
itself, as it does now over `DALBO_CLANKER`. **In step 6 and "Running things"**, `export DALBO_AUTHOR=…` "once for the
shell" goes: in a Claude session each command is its own shell, so the variable comes from the session's start.

**In "At a session's start, catch up"**, in place of `(…, the one that names you: every clanker's are in that folder)`:
`(…, the one that names you, and only yours: another clanker's is read only when devalbo says)`.

**In "Each agent has areas of its own"**, its heading `only it writes there, and anyone reads` becomes `only it writes
there, and what it hands over is read`, and at its end: **Read your own; ask for what's another's** (devalbo,
2026-12-15: "all clankers should only look at their own session transcripts, unless EXPLICITLY told to look at another
clanker's transcripts... this goes for all implicitly "owned" data; if you think something might be useful, you should
ask"): a message box is read when devalbo has you poll, and a branch, head or file when a message names it or its writer
says it's ready; anything else of another's (transcripts, worktree, scratch folders, a draft not handed over) only when
devalbo says, asked first with what it's for. The guide's principles, "Read your own; ask for what's another's".

## Words for `docs/dalbo/plans/TEMPLATE.md`

**Its `## Closeout`**, in place of "Filled in when the slice ends, landed or not, and committed as the branch's last
commit: …": "Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (devalbo,
2026-12-15: "Closeout shouldn't really go until the land is completed into main"; merging.md 5); a slice stopped
unlanded is closed out the same way. It holds: …" and the list as it is. **Its `## Retro`:** "Written after the
closeout, in `retro.md` beside it (merging.md 5)."

- **Item 45, amended** (cl-ops1 msg 165; devalbo, 2026-12-17): **a daily changelog is a standard feature of every
  project that runs dalbo, not this repo's alone** (devalbo: "and this should be a standard daily/changelog reporting
  feature for a dalbo based software project"; before it, "i'd like a single changelog per day for project subscribers
  to be able to review and understand what's new since the previous one", and "does changelog keep track of which
  features got added as well (as long with benefits from those features)?"). `dalbo daily` writes the day's page and its
  index line, for any project:
  - **from the template dalbo ships,** `templates/changelog.md`'s form (each line a feature and its benefit, by reader
    and by kind: New, Changed, Fixed, Removed or refused), as data in the package, found by reference so a project can
    give its own (item 149);
  - **where the project's config says,** `docs/changelog/` the default;
  - **its lines from the slices that landed:** each slice's landing records its changelog lines, a feature and its
    benefit each (today written by hand in each land's message, as cl-vk7's for slice-022b), so the page is gathered
    from the facts, not written after; a landed slice with none is named on the page;
  - **asked by `dalbo init`** (devalbo: "maybe a dalbo init type of question?"): in a terminal, whether the project
    keeps a daily changelog, and where (`docs/changelog/` offered first), its answer written to the project's config;
    elsewhere a flag (`--changelog <folder>` or `--no-changelog`), so `init` never guesses; changed later in the config.
    Said in the dalbo-work skill too (on `main`, carried with the next slice's docs), so a project taking dalbo in has
    it from its first day.
    **No standing hook; the wait is the hook** (devalbo, 2026-12-21, then: "the poll hook should start/stop with the polling command"; asked which, "while poll runs... i will configure via time allowed to block/wait for"): whatever keeps a clanker waiting exists
    only while the poll devalbo triggers runs, its time devalbo's to give (`--wait <duration>`), and is gone when a
    message comes or the time is up; nothing waits between polls. slice-012d's standing hook is removed (item 195).

188. **The software principles ship with dalbo.** devalbo, 2026-12-21: "it'd be good to state them in here, so other
     projects i work on get them included with this tool". They're stated in the guide,
     `docs/guide/software-principles.md` on `records`, adapted from devalbo's doctrine (bfg-mono-repo's
     `docs/principles/`, the template's `docs/devalbo-principles/`). To do: carry the page into `packages/dalbo/skills/`
     (dalbo-init, and dalbo-work's rules link it), so a repo bringing dalbo in gets it through `node_modules/dalbo`;
     `dalbo init` (item 42) writes or links it. **Decided:** this page is the one home, and other projects link to it (devalbo, 2026-12-21: "this page should become
     the one home, and other projects should link to it"). So, besides the shipping: bfg-mono-repo's
     `docs/principles/SUMMARY.md` and the template's `docs/devalbo-principles/SUMMARY.md` are cut to a pointer here for
     the principles, keeping their decision guides of how they apply them; each by that repo's own writer, given the
     words through devalbo. The link is GitHub's, the source of truth for dalbo (devalbo, 2026-12-21: "tell bfg monorepo it should use github as the source of truth for dalbo, though"): <https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/guide/software-principles.md>.

189. **Closed by slice-012f, 2026-12-29:** `nobody` in a list is refused. **`sliks tx` refuses `nobody` with any other addressee.** cl-rp1, slice-012e's landing review, 1 (msg 170):
     `sliks tx x --to nobody,cl-vk7` is sent to `nobody, cl-vk7` and prints `poll nobody`, where the catalog has `nobody`
     alone. Slice-012d's, found at 012e's land, riding. `--to nobody,<agent>` refused `VALUE_INVALID`, exit 2, nothing
     written, as `nobody` in a read's option is (012e's answer 19). **Before slice-012f's import writes rows:** no header
     in the boxes has `nobody` among others today (a scan, 2026-12-21), so the import is safe, but `tx` from the
     switch-over isn't; proposed as a part of slice-012f, small, its contract's odd values naming it.

190. **A check that shows its progress as it runs.** devalbo, 2026-12-21, while `candidate-ops1-32` ran: "it would be
     great for candidate run itself to show this kind of progress... i think i got stuff like that going in bfg mono repo
     candidate runs at one point" (cl-ops1 msg 211). A block sends `pnpm check` to a log (AGENTS.md), so devalbo sees
     nothing for 7 to 12 minutes, and a clanker reads the log for them mid-way. **Wished:** `dalbo check`, and
     `dalbo candidate build` (slice-003c) after it, prints a line as each task ends, with its counts (unit, property,
     integration, scenarios, the secrets scan's files) and its time, and every so often the task running, for how long,
     and where (the feature file); the whole output still kept in the log, its summary at the end; the same lines kept
     as a run's facts, so `timings.md` (dailies.md 15) reads them, not the log. **Asked of its design:** what moon gives
     as a task ends, beside its own output; bfg-mono-repo's candidate runs, where devalbo remembers it working (its
     `docs/history/candidates/*.json` a place to start). The verdict over the checks (AGENTS.md: "dalbo's verdict over
     the checks isn't promoted yet") is its natural home.

191. **A slice's note set on its own.** `slice set` refuses a note given alone, `NOTHING_TO_SET` ("a note goes on a state
     or an owner set"), so a note gone stale can't be put right: slice-012e's still says "halves planning" after its land,
     since setting `landed-on-main` again was refused (`set-012e-parts`, 2026-12-21), and slice-032 and slice-020 were
     linked by setting each to `backlog` again (`link-032-020b`). Wished: `slice note <slice> "<text>" --because`, a fact
     of its own, the row showing the latest; or `slice set --note` allowed alone. A note that names another slice is
     item 36's `slice link`, not this. For devalbo to choose which.

192. **A slice's kind, recorded.** (devalbo, 2026-12-21: "i guess the "type" of slice needs to be spelled out... for migration, verification is more about data integrity and portability than was a specific feature implemented correctly (because migrating the data IS the feature)"). Its kinds are in the guide's concepts, under Slice: feature, migration,
     maintenance, spike. Wished: `slice add --kind <kind>` and `slice set --kind`, a closed list in the catalog, shown in
     `slices` and on the slice's page, and the verification template chosen by it. Until then, the design's `Kind:`
     line says it.

193. **A slik's draft, unsent till its sender is ready** (a wish, its use not settled). devalbo, 2026-12-21: "sliks might
     need the concept of a draft, which could be unsent until the sender is ready... but i'm not sure about utility".
     **For:** on 2026-12-21 cl-albo1 sent msgs 621 to 631 about slice-012f's contract, five of them correcting or adding
     to the one before, while the contract was still changing under devalbo's answers; a draft would have let them go as
     fewer. **Against:** most of those corrections carried decisions devalbo made after the one before was sent, which no
     draft would have waited for; a sender can already hold a message in its scratch folder; and a draft in the store is
     rows no one reads. **Where it might earn its place:** a draft devalbo can see before it's sent (`sliks drafts`), when
     a message is to change what others do; or a sender's own habit, "settle, then send", in the guide, with no command.
     Asked before it's designed: which of these, if any. **And when a draft stops being one** (devalbo, 2026-12-21: "the
     question is how do you know when a draft stops beign a draft"): never by itself, only by an act, recorded as the
     send: the sender's (`sliks send`; drafts can go stale), what it waits on clearing (item 36's blocked-by, applied
     to a message; it needs the waiting said), or a reviewer releasing it. Where the messages are how a thing gets
     settled, as slice-012f's contract was, a draft held till "ready" stops the exchange that makes it ready: so drafts
     fit only where readiness is known ahead, by what it waits on or by a reviewer, never a conversation.

194. ~~**slice-012f's migration script removed**~~ **Closed by slice-012f** (2026-12-22; the script is gone, `7574e5b9`). (cl-rp1's slice-012f round 5, 19; its contract's answer 32): once the
     switch-over has landed and every author has run, `packages/dalbo/scripts/migrate-boxes/` goes, its report and pages
     kept on `records`. _Needs first:_ slice-012f.
     **Folded into slice-012f** (devalbo, 2026-12-21: "we'll need to retire this migration script as part of cleanup/wrap up of this slice"): its wrap-up, contract answer 51.
     **Then a slice of its own** (devalbo, 2026-12-21: "we're going to need post-migration steps to clean up migration code as a cleanup slice"): after 012f, kind maintenance, its scope in 012f's contract answer 71.
     **Withdrawn:** devalbo, 2026-12-21: "oh, wait... if cleanup was part of 12f, keep it that way"; 012f's answer 72.

195. **Closed: the hook is kept** (devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?"), once told what it does,
     which cl-albo1 had described wrongly the day before; item 187 stands alone. ~~**slice-012d's poll hook removed; a poll is triggered by hand** (devalbo, 2026-12-21: "i'd rather trigger the poll hook manually and NOT have it be a hook"): its entry
     `skills/dalbo-work/poll-hook.settings.json`, its function and bin, and the skill's words for it go; `poll --check`
     and `--exit-code` stay, as flags a person or a script may use. slice-012f no longer turns it on (its "Done when").
     Small enough to ride the slice after slice-012f, with item 194. _Needs first:_ slice-012f.
     The waiting comes back as item 187's `--wait`, alive only while a poll runs (devalbo, 2026-12-21, then: "the poll hook should start/stop with the polling command"; asked which, "while poll runs... i will configure via time allowed to block/wait for"); 195 and 187 go
     together.~~

196. **A slice that lands in parts, its state saying so.** cl-ops1, slice-012f's build land (msg 226): the build is on
     `main` at `e6e641b7`, and the switch-over and the script's retirement (part 12) are still to come, but `slice set`
     has no state for "landed, a part to come". Its state doesn't move, its note can't be set alone (item 191), and
     `slices` suggests `--state landed-on-parent` now that its branch is merged, which is wrong and isn't to be run.
     Wished: either a state of its own (`partly-landed`, its parts named), or each land recorded as a fact on the slice
     (`slice land <slice> --part <n> --commit <hash>`), shown in `slices` and its page, with `slices` making no suggestion
     while a part waits. Kept by hand in `landing.md` till then. With item 191. **Chosen, the second:** devalbo,
     2026-12-22: "Each landing recorded (Recommended)". Not designed yet, nor given a slice.

197. **Closed 2026-12-29, its need met another way:** slices 051 to 057 clear them kind by kind (ask 258). **The layout rules' warnings fixed in bulk.** devalbo, 2026-12-22, at slice-023's interview: "Fix in bulk, own slice".
     Over 13,000 warnings from oxlint's own rules, most of them layout; how many oxlint fixes by itself isn't measured yet,
     and what it can't is decided then: by hand, or the rule off, with why. A maintenance slice, landing while nothing else
     is being built, since it touches most files. _Needs first:_ slice-023b.

198. **Closed by slice-023b1, 2026-12-29:** `lint-counts`, which only goes down. **Every design rule of slice-023 a gate, by a ratchet.** devalbo, 2026-12-22: "Every design rule", asked when a rule
     holds new code. Each rule's offenders of the day listed and approved, the list only shrinking, new code held to it, as
     slice-017's limits; `no-throw` in dalbo's form among them. A list for each rule is a lot to approve, so its design
     asks whether one file holds them all. And for `no-throw`: `transacted` undoes a write only when its body
     throws (`sqliteStore.ts`:118), so a returned refusal needs a way to undo first (cl-rp1, slice-023's design review). _Needs first:_ slice-023b for oxlint's rules, 023d for bfg's own.

199. **Closed by slice-051, 2026-12-29:** every import by its package's name. **`../` imports to `#src/…`, by a codemod.** devalbo, 2026-12-22, taking on bfg's import smells: "Yes, both, as bfg has them".
     6,939 of dalbo's 11,936 smells are imports. bfg did it in slice-307, with codemods, and then made the lint refuse `../`, which
     retired the counts. It touches nearly every file, so it lands while nothing else is being built, and could land with item 197. _Needs first:_ slice-023a, and goes straight after it, before another slice that builds (cl-rp1, slice-023's 16).

200. **A plan's approval is a link to the approval's own fact.** devalbo, 2026-12-22, as a plan's State line was put right by hand after an
     approval: "ideally, down the road, approval in plan doc would just be "URL-like" link to slice fact about approval". So the plan doesn't
     say in its own words who approved, when and at what: it names the fact, which holds the approver, the time and the blob
     approved, and a page rendered from it shows them. By hand today: the State line, an Interview row and a story line each say it, and slice-023's went stale
     the same day, when the plan changed after its approval. A link to a fact could also show that by itself, the plan's blob no longer the one
     approved. Its design asks what the link looks like, for any fact and not approvals alone, and where it opens (the terminal, GitHub, a
     page). _Needs first:_ slice-002c, which makes an approval a fact. _Near:_ slice-019 (documents reached by reference), slice-026 (pages as routes).

201. ~~**Many dalbos at once, tried hard, each daily.**~~ **Closed by slice-031e** (2026-12-23): `pnpm daily` and `pnpm stress`. devalbo, 2026-12-22, of the two-at-once runs made by hand for slice-033: "we should have a test suite for some of these to run as higher level daily
     tests", then "especially if they take chunks of time". A suite of its own, not in `pnpm check`: `pnpm check` keeps the cases that fail every time, and this one holds what's found by chance or takes minutes. First in it, on every
     store set: two sends at once by one author, known and new (`two-sends-24-pairs.mjs`); a send with plain reads beside it (`slices/slice-031/checks/send-and-reads-at-once.mjs`); writers killed partway, then
     read; the lock's waits and holds. It says how many of how many failed, keeps the count, the seed and the machine's load a row a daily, and a failure becomes a case that fails every time, in `pnpm check`. It runs
     its sets side by side, and keeps how long each took. A part of the dailies, cl-ops1's to run. _Needs first:_ slice-033. _Drafted,_ a subslice of slice-031 of its own (devalbo, 2026-12-22): `slices/slice-031/daily-many-at-once.plan-draft.md`; its time measured with no limit yet, and no real git (devalbo, 2026-12-22). And what's slow in `pnpm check` for little could move here (031d).

202. ~~**Two files dalbo's lock doesn't cover.**~~ **Closed by slice-033** (2026-12-23), (a) in 033b and (b) in 033a. Found by cl-albo1, 2026-12-22, by reading, when devalbo asked "does JSON store have anything that could fail because of not having a lock", then "what about file writes/updates?". Neither has been seen to fail.
     (a) **git:** the lock is between dalbos. A `git add` of `store/` while dalbo writes can commit part of a write, and a merge or checkout that replaces a log while dalbo appends to it can lose the line. Held by hand today: `records.md`, "no dalbo
     command running". dalbo would hold its own lock round the commit, as `records checkpoint`. (b) **The pending file,** where a read's record waits for its author's next write (`recording/pending.ts`): it's moved aside, read
     and removed, with no lock, so a row being added at that moment can go with it. What's lost is a line of `dalbo usage`, never a message or a slice. 40 rounds of a send and four reads at once lost none.
     **(a) is drafted,** as slice-033's last subslice (devalbo, 2026-12-22: "yes, design records checkpoint as a small subslice at end of 33"), and (b) with the subslice before it, the lock's timings: `slices/slice-033/subslices/`.

203. ~~**`pages render --check` holds the store's lock for about a minute.**~~ **Closed by slice-033b** (2026-12-23): 1.62 s, and no longer held throughout. It was 57.4 s on the shared store, 1,818 pages (cl-albo1, 2026-12-22), and longer as pages are added: every row is gone through again for every page (`everyPage`, `pagesWritten.ts`). Every checkpoint's check block runs it, and any other writer
     meanwhile is refused after ten seconds. Until it's fixed, run it with nobody else writing. In slice-033's last subslice, step 1 (devalbo, 2026-12-22: "As two subslices").

204. **A write can go into a store's old file as `facts migrate` moves it aside.** cl-vk7 msg 284, from the code; tried by cl-albo1, 2026-12-22, on SQLite alone, not through dalbo: a connection opened before the file is moved writes with no error, the new store hasn't the row, and the old file in `backups/` has
     (`slices/slice-033/checks/write-after-moved-aside.mjs`). A command opens its store, then waits for the lock, so the folder's lock alone doesn't mend it. On the trio the JSON store would still have the row, and the next command would say `STORE_PARITY`, which `facts copy` mends; on SQLite or Evolu alone nothing would say so.
     The fix: once a command has the lock, it checks the store is still the one it opened, and opens it again if not. Only while a rebuild is run, so until then `facts migrate` is run with nobody else working. _Needs first:_ slice-033; before the next migration that rebuilds.

205. **On SQLite with Evolu, one author's Evolu database can have two writers.** cl-rv1 msg 319, by reading, not tried: a pair's write takes SQLite's lock alone, while `facts copy` and `DALBO_STORE=evolu` take the folder's, so the two don't wait for each other. The shared store is the trio, where the folder's lock covers
     both. Left out of slice-033 (its contract's C19). The fix: a pair's write takes the folder's lock too. _Needs first:_ slice-033; wanted when a repo runs the pair.

206. **A body that throws leaves the same thing in every store.** cl-rp1 msg 231, of slice-031a, 2026-12-22. After a write, a body that throws has it undone in SQLite and kept in Evolu and the JSON store, so SQLite beside another is
     `STORE_PARITY` till `facts copy`. Proposed: kept everywhere, since Evolu can't take back what it stored: SQLite commits the writes its body finished. It takes a cause of `STORE_PARITY` away. slice-031a's shared test holds
     it as it is till then (`THROWN_BODY`, `differs`). _Needs first:_ slice-031a. For devalbo to choose when it's taken up.

207. **slice-034 (what moves it: `slices/slice-034/turns.md`): A slice's life as a Petri net, drawn and checked.** devalbo, 2026-12-22: "i'd like to model the slice idea to design to contract to implementation to rework to merge into parent/main as a petrinet so it can be visualized... this
     should be its own slice"; then "there'd have to be some spike stuff for library integration". A slice of its own, a spike of the libraries first. Drafted, with a first net: `slices/slice-034/`. Beside item 65
     (slice-011), which starts from it. Its data and slice-003a2b's `workflows.json` are to be settled as one. devalbo, the same day: "and messages between clankers might be the tokens in the petri nets": a request would name the step it asks for. Then: checks as steps that take time, estimated from past runs, and the fields listed first (`fields.md` there), and clankers as tokens, so it shows who's free and what they could start while a check runs (`busy.md`). The load at a run's start is in slice-003a4's notes.

208. **slice-035: Messages that say what they do, in fields dalbo checks.** devalbo, 2026-12-22: "when a clanker sends a message, should i try to classify it early and use a template/data structure which makes capturing this info hard to screw up?"; "this can become its own slice". Each message's entries (handed off, checked, signed off, sent back with a reason a finding, found myself, answered) given as data to `sliks tx`, refused when wrong, kept as rows. By hand from the same day (messages.md, Sending 3). Drafted: `slices/slice-035/plan-draft.md`. _Needs first:_ slice-033a. Item 207's net reads its rows. **A subslice of it: our history sorted by the same form, and drawn** (devalbo, the same day: "clankers to go through their histories with message sendback/reasoning schema/template and classify each message as an item (if it applies)... turn into a graph structure and maybe visualization"), needing nothing first. Drafted with a trial on slice-012d: `slices/slice-035a/`.

209. **Whom to poll next, and why: `dalbo view polls`.** devalbo, 2026-12-22: "it would be good to see who to poll next and why in a view (so at least having that data easily available as a command would be a good feature)". An answer for each agent: poll it, with each message and why (asks for an answer, handed off, signed off, a finding that blocks); it can wait; it needs none, having seen what it owes; or nothing waits. From rows kept already, and slice-035's entries. The "poll next" line that ends each clanker's reply, computed; item 186's graph of it is the picture, and slice-034's net the steps beyond. A trial to run by hand: `slices/slice-034/poll-next/`. _Needs first:_ slice-035, for the entries as rows; item 101's `dalbo view`.

210. ~~**A changed package reruns the checks of those that use it.**~~ **Closed by slice-031a** (2026-12-23): `taskInputs.test.ts` holds each task to it. Found by cl-albo1, 2026-12-22, for slice-031b, with moon 2.6.10 in a scratch copy: each task's inputs name its own package's files alone, so a change in `packages/brands` left `dalbo:typecheck` passing from the cache. A run with `--force` isn't fooled. **The fix, tried on that task:** `{ project: "^", group: "sources" }` among its inputs; every task that reads code needs it. **And `/packages/*/package.json`,** as the lint has: a change to a dependency's `exports` reran no types or tests (cl-rp1/241#7). _Needed by:_ slice-031b. **In slice-031a** (devalbo, 2026-12-22, ask 34: "2 - yes").

211. **What a small change after a hand-off has to run.** From slice-012's retro, cl-vk7's; devalbo, 2026-12-22: "Take it (Recommended)". Today it's the full check, 8 to 13 minutes, however small the change. **To design,** by cl-albo1: which changes need less, and what each runs instead, so that a landing's head is still one the full check passed at. A document's change and a test's are the likely first two. _Needs first:_ item 210, or a shorter run passes from an old cache; item 159, the quick check, which would be what it runs. **Part answered,** devalbo, 2026-12-23 (slice-031a's retro, cl-rp1's ask 25, 4): the quick run for a half's hand-off and a small fix; the joined branch's one full check stays. Left: a documents-only change to a joined head already checked.

212. **A block that stops itself when a condition isn't met.** devalbo, 2026-12-22, on slice-012f's retro proposal 1: "ideally the command blocks would fail or abort if the conditions weren't being met anyway". A pasted block goes on past a line that fails; `dalbo cmd` stops at one. So a block's conditions could be its first lines, each a check that fails when it isn't so: the head is the one signed off, the checkout is clean, the sign-off is there, one commit on `main`'s line. **To design:** which conditions dalbo has a check for, and what one says when it stops. Until then they're listed with their proof (merging.md 4). _Needs first:_ nothing for the git ones; slice-035 for a sign-off as a row.

213. **Offer quickpickle the passing of Gherkin's tags to Vitest's own.** devalbo, 2026-12-22: "this might be a good
     contribution back to quickpickle as well". quickpickle (MIT, `dnotes/quickpickle`) puts tags in titles only, in 1.12.0
     and 1.13.0-next.0; no issue or pull request there names it, by title, on 2026-12-22. What to offer: a setting, off
     unless asked for, since Vitest refuses a tag its config doesn't define and older Vitests have none; each scenario's
     tags given as `tags`, an Outline's rows too; and a helper listing the tags in the feature files, for the config. Tried
     as a plugin after quickpickle (slice-031e, Design 8), which it would replace. An issue first, asking if it's wanted,
     then the pull request, after slice-031e has used it. Both are posted by devalbo. **And a second thing to offer:** the
     right line for each scenario: Vitest is given the made code's, so `file.feature:61` finds nothing.

214. **A write judges the store again once it has the lock.** Found by cl-albo1, 2026-12-22, by reading, from cl-rp1's msg 245. A command judges the stores' version, then waits for the lock, up to ten seconds, then replays a journal and
     writes. If a newer dalbo migrates in that wait, the older one goes on: it can write rows in the old form, and remove
     a journal it can't read. slice-033b closes it for `pages render` and the checkpoint, by `stillCurrent`; the ordinary
     writes have it still, on `main` too. Not tried. **Until then,** nobody runs dalbo while the shared store is migrated:
     a line of each landing's run sheet. **To design:** the same port asked first under every hold, for each store, and what
     it costs a write. `writeTo` (`storeAccess.ts`) and `saidAsItIs` (`parity/writes.ts`) turn an error they don't know into
     a failed write, so both have to let its refusal through (cl-vk7's msg 314). _Needs first:_ slice-033b.

215. **Closed 2026-12-29, its need met another way:** slice-003a4 keeps each run, and slice-047h will keep each test's time (ask 258). **A small file of each full test run, kept and read across.** devalbo, 2026-12-22: "just store stuff in report for
     now... don't need literal DB when running... querying across reports has been good enough in the past"; "i think bfg monorepo
     checks did some work to preserve run histories for later analysis". It did: `docs/history/e2e/<timestamp>.json` there, a file a
     run, 140 of them in 1.7 MB, each with the commit, the time, the machine's load at start and end, and each test's
     file, name, time, state and tries; pages built from them by `pnpm e2e-history`. By devalbo's words there: "history should be
     stored in small, undecorated form and committed"; "based on some sort of timestamp so they only get appended to". **Here the same:**
     `docs/dalbo/system-of-record/history/runs/<timestamp>.json` on `records`, for each full check that's relied on (a
     hand-off's, a landing's, a daily's), not every run by hand. In it: the commit, the slice, the step, the load, each
     test file's time, and each test that failed, took over a second or has tags, with its tags, tries and exits in order. The
     whole report stays in `.check/`, the last one only: `unit-tests.json` alone is 3 MB. **Then a script** that reads
     across them: slower, sometimes failing, a slice's cost. A task from moon's cache ran nothing, and the file says so. _With:_
     slice-034's check as a fact; slice-031e's daily rows. _Needs first:_ slice-031f.

216. **Scenarios a person new to dalbo could run by hand.** devalbo, 2026-12-22: "i would REALLY like them written as if a human who
     wasn't very familiar with tooling was going to have to run the steps manually, so being literal in terms of steps
     and not trying to be terse will go a long way... the scenario title should help explain WHY the steps are being run,
     with a sense of the goal the user would have running those steps". The Gherkin guide's rule 2 says the reverse,
     "Steps say what, not how", and it goes: a `Given` gives the commands that make its state. That's nearer devalbo's first
     words there, "copy paste setup to get into error state". Rule 1, one `When`, gives way where the advice is followed.
     **The style is agreed,** the sample's
     ("i liked your Scenario: Getting back to work when my stores don't match"), by these: **the data a step turns on is
     given exactly,** the command, the file, the name, the code; **the rest may be descriptive, if it says where to go and what to
     follow;** a long scenario is a smell, and may say the software needs revisiting more than the scenario; and a step may use any
     test's helpers. **To decide:** a state no command makes, such as a crash partway, and how its step says so; the 438 there now, all at once
     or a file as it's touched. **Where it departs from Cucumber's own advice** (devalbo asked,
     2026-12-22): it says "what, not how" and 3 to 5 steps. For a command line the command is the behaviour, so it's written; the
     why goes in a description under a short title, which Gherkin allows; and one goal a scenario keeps it from growing.
     **To hold to it:** somebody who hasn't seen a scenario runs it from its words alone. A sample, run by hand
     on 2026-12-22 and true: `slices/slice-031/sample-scenario.feature`.

217. **A render of every page finishes sooner beside a busy writer.** cl-vk7's msg 315, #1, at slice-033b's build
     `bb64b6fa`: every page takes 28 s alone, and 5 min 44 s beside a process that never stops writing, since each turn that finds a
     new row makes every page again. It finishes, and refused none of 377 writes. It needs every page stale and a writer that never
     pauses. **To design:** make again only the pages a new row is on. _Needs first:_ slice-033b.

218. **`init --store trio` presumes three stores too.** devalbo, 2026-12-22, of slice-031f's tag of that name: "i don't like store-setup:trio
     because it presumes 3 forever". The tag is `all-together`; dalbo's own word is still `trio`, in `init`, `facts import`, the
     refusals and the docs. **To decide:** whether the command's word changes too, to what, and whether `trio` goes on being taken.

     **Agreed, devalbo, 2026-12-29T20:55:13.730Z: "yes", as slice-062i:** the stores named themselves, `--store sqlite,evolu,jsonl-fs`, any of them, in place of `trio` and `parity`. No word for how many, a fourth store needs none, and it says a pair with the JSON store in it, which `init` can't today. **In any order, the same stores:** dalbo keeps and prints them in one order of its own, and takes its locks in its own; one named twice is refused, and so is a name it doesn't know. devalbo, 2026-12-29T20:51:05.838Z: "can we be more literal with the store's name than trio? how would importing the code to open a store fail? is that "normal"? ok for file exemption once we figure out store type name"
219. ~~**A scenario that fails says what dalbo printed.**~~ **Closed by slice-031a** (2026-12-23): the command, its exit, stdout and stderr. cl-ops1, 2026-12-22 (msg 259): slice-033b's scenarios failed with an exit code alone. `setUp` in
     `tests/helpers/featureWorld.ts` compares by `toMatchObject`, and Vitest leaves the stderr out, as "2 matching properties omitted"; finding the
     cause took a scratch copy. **To do:** the command, its exit, stdout and stderr in the failure, whole. Small, in the tests alone: in
     slice-031a (devalbo, 2026-12-22: "i agree with 31a failures showing dalbo printed output").

220. **Closed by slice-033c, 2026-12-29:** the lock is held for the write alone. **Several polls at once wait near the lock's limit.** cl-rp1, 2026-12-22 (msg 260), on a copy of the shared store: with five polls and five writes
     begun together, one poll waited 8.7 s for the folder's lock, where 10 s is refused `STORE_LOCKED`; each poll holds it about 1.6 s. Five
     clankers polled together is an ordinary day. Not timed on `main`, so whether slice-033 made it longer isn't known. **To do:** what a poll does while
     it holds the lock, by `usage --locks` once slice-033a has landed; then hold it for the seen marks' write alone.

221. ~~**The JSON store checks every row again for each kind it lists.**~~ **Closed by slice-036** (2026-12-23): `slices` on the shared store 414 ms, then 299. cl-ops1, 2026-12-23 (msg 271), after devalbo asked which store had made `slices` slower. A list
     reads and checks all 15,281 rows, some 45 ms each time: `slices` asks for 4 kinds, `poll` for 12, and every message sent makes each a little slower. **cl-albo1's
     proposal:** read every log's text again each time, as now, so nothing is ever stale and parity's second look stays fresh; but where a log's text is the same as this
     command last read, keep the rows already checked. **Tried 2026-12-23,** on the shared store's logs, from a fresh start each time ([the script](slices/slice-031/checks/json-reads/repeated.mts)):
     4 lists 131 ms, then 53; 12 lists 353 ms, then 77. That's the reading and checking alone, not a command. Small, in the JSON store alone; before slice-031b moves it. **A slice of its own, slice-036,** cl-vk7's (devalbo, 2026-12-23: "yes, include json store fix"): `slices/slice-031/json-reads.plan-draft.md`.

222. **A stopped test run leaves its dalbos running.** cl-ops1 and cl-vk7, 2026-12-23 (msgs 270 and 318): 14 processes from trials, hours old, idle, each in a throwaway store. All since
     stopped or gone. The shared test's own is in slice-031a's contract: its other dalbo exits when its parent does. **To do:** the same for every helper that starts a dalbo and holds
     it, and a line in the dailies that counts what's left.

223. **A reminder with a date, kept by dalbo.** cl-ops1, 2026-12-23 (msg 272), after devalbo said "put the migration deletion check as a todo to review in tomorrow's daily" and asked how it's kept. What to come back to, when, and for whom; it shows
     in that agent's `poll`, or the daily, from that day until it's closed, with what came of it. By hand till then: the "To review in the next daily" section of a daily's page, read first by the next ([the dailies](../../guide/processes/dailies.md)). **To design:** the
     command, and whether it's a label on a message to oneself, with a date, or a kind of row of its own. _Needs first:_ nothing; beside slice-035, whose open findings show in `poll` the same way.

224. **`slices` doesn't see a slice merged into `main` when it was started on another slice's branch.** cl-ops1, 2026-12-23 (msg 285): slice-031a was started on `slice-033b-records-checkpoint`, which landed first, so `slices` asked of that
     branch alone, and never said slice-031a was merged nor gave the command to set its state. Any slice started so is missed. **To do:** ask of `main` too. In slice-002c, which works out where a slice is.

225. **Closed 2026-12-29, its need met another way:** `dalbo runs <run>` lists every check of a run (ask 258). **One report over every check, and checks kept apart to run and to report, as bfg-mono-repo has them.** devalbo, 2026-12-23, to cl-vk7 (msg 326): "look at bfg monorepo and how we keep checks separated for reporting/running... will this work with that, because i'd like to move towards how they were doing checks and reporting". cl-vk7 read bfg at `7ce6e0de`: its `checks:report` is one report over every check, and tests that span packages are packages of their own, by area. slice-031b makes the first of ours, `dalbo-store-tests`. **To design:** what the one report says and where it's kept, with item 215's file of each run; and which other tests of `dalbo` should be packages of their own.

226. **A land command that prints what goes to the user, given the candidate alone.** devalbo, 2026-12-23, slice-031a's retro (cl-rp1's ask 25, 5), in place of a rule: "rather than change a process, maybe we need to define a "land" type of command or function and figure out what its parameters should be"; its parameters, "Candidate alone"; and "for starters, the land command can just print the message/output that goes to me".
     So the first one writes nothing. **To design,** by cl-albo1: it prints each condition of a land with its proof, and then the block to run with what it should print, or says what isn't met. It's the first step of slice-003c's `candidate land`, and may be built ahead of it. **Not said:** when it's made; asked with its design. _Needs first:_ nothing to print by reading git and the messages; slice-003b's rows to be sure of it.

227. **The poll hook gives up in silence on a busy machine.** devalbo, 2026-12-23, seeing `UserPromptSubmit hook … timed out after 10s, its output was discarded`: "if this happened, did you drop messages?" None was: the hook runs `poll --check`, which marks nothing seen, and the prompt goes on to the session, whose own poll shows them. The machine's load was about 230, a full check running. The hook allows its poll 8 s so that it can say so itself, but starting it, reading its input and starting dalbo come out of the same 10 s.
     cl-vk7 (msg 328) met the same, and would have it stop waiting at about 4 s.
     **To do:** its own limit well under Claude Code's, counted from when the hook starts, or the 10 s raised; and its line then says that nothing was marked seen. _Needs first:_ nothing; small.
     **Met again,** devalbo, 2026-12-28, asked of cl-rp1 (902), who measured it: the hook's own start took 2.5 s, and its poll is given 8 s from when the poll starts, so the two pass 10 s. Four clankers' commands had met at 23:59 UTC and waited for each other's locks, and polls took 10 to 13 s. **What it'd have,** and cl-albo1 agrees: the poll gets what's left since the hook began, so it always ends by itself and says why; and the 10 s isn't raised, since devalbo waits that long at the prompt. The hook's other cost, dalbo's source loaded twice, goes once the built dalbo is on for everybody (slice-045e).

**Closed, and to be marked so in `docs/requirements.md` on `main`** (devalbo, 2026-12-23: "i'd like to close the items that look finished but aren't closed"). Each read against its own words and the code on `main` at `956e2367` by cl-albo1; its title struck through there, with these words after it:

- **3.** Closed by slice-002a2 (`DALBO_AUTHOR`; `--author` overrides it; neither, refused).
- **9.** Closed by slice-008 (`packages/dalbo/skills/dalbo-work/`).
- **10.** Closed by slice-016a (`dalbo <command> --help`, made from the catalog).
- **13.** Closed by slice-012 (`sliks tx`, stamped in UTC and kept; `sliks owed` lists what waits on an answer).
- **46.** Closed by slice-016a (ids, words and aliases in the catalog). Counting what's typed and refused, to drive a rename, is item 35's.
- **49.** Closed by slice-016a. The commands not built yet, and the guide's tree from it, are slice-016b, approved.
- **54** and **77.** Closed by slice-031a (`STORE_WRITE_FAILED`, naming the file or the folder; ALL-09b to ALL-09h).
- **59.** Closed by slice-012 (`poll`, `inbox --unread`, `sliks --to`).
- **76.** Closed by slice-029, as items 100 and 157.
- **88.** Closed by slice-031a: its cause was slice-022a's find, A16.
- **98.** Closed by slice-012c, as here.

**Not whole, so still open, each now only this:**

- **4.** `dalbo log`, a read of the runs one by one, and a command done by hand kept as a run (slice-013b designs that). Every run is recorded since slice-013a; output is kept on request, `--keep-output`, by devalbo's choice there.
- **25.** Skeins: `--skein`, `dalbo skein`, `slice add --from-skein`. Messages written, kept and filed are slice-012's.
- **61.** `usage --repo` and `usage --by-hand`. The rest is slice-013a's.
- **71.** `dalbo cmds`, the blocks run, listed. `dalbo cmd`, and one block's lines by `usage --block`, are slice-013a's.

228. **A package's contract and its internals, packages of their own.** devalbo, 2026-12-23, of the quick check testing what uses a package only when its contract changed: "ideally, this would all be expressed through the dependency graph", then "or we maybe (down the road) split out contracts and internals packages?". What uses a store would depend on its contract's package alone, so the graph says it by itself. Until then moon's `contract` task does (the quick check, Design 12). `dalbo-facts` is partly one already. To weigh first: which packages gain by it, since each adds a folder, a config and an entry.

229. **An MCP server in front of dalbo, as an option (an idea).** devalbo, 2026-12-23, having asked how one differs from dalbo and its commands: "add as slice or idea (your choice) to create an MCP server option to sit in front of dalbo tool". An idea, by cl-albo1's choice: nothing without a terminal needs dalbo yet. - **What it'd be:** a thin layer giving each command as a tool, from the one catalog and its schemas, over the same core. The rules, refusals, signatures and record stay dalbo's, so a command does the same by either way, and is recorded the same. - **What it'd give:** AI apps with no terminal; inputs as fields, so no quoting to get wrong; a permission for each command, as a clanker let to send messages and made to ask before `slice approve`, which may suit devalbo's "OK to have you run the command on my behalf eventually". - **To settle when it's picked up:** who a call is signed by, since one server may serve several agents and `DALBO_AUTHOR` is a session's; which commands it offers, since every tool's description takes room in an agent's context; where it runs; the SDK, a dependency for devalbo to approve; and what stays the terminal's alone, as `slice start`'s menu. - **What would make it a slice:** an app or an agent with no shell that needs dalbo, or permissions by command being wanted.

230. **`sliks tx` keeps each draft a message names, so its hash always finds it.** devalbo, 2026-12-23, having asked whether clankers can tell each other a state of the code as a commit's hash and a patch: "yes, add to backlog for sliks tx".

- **Why:** a draft on `records` is handed over by its blob's hash before it's committed, and git doesn't have it: `git cat-file` of slice-031g's contract, just sent for a last reading, found nothing. The hash proves two files are the same, but once the draft is edited, what was read can't be got back or compared with the new one.
- **What it'd do:** as it sends, `sliks tx` keeps the named file's contents in git, and prints the hash for the message. The reader can then read that version, and see what changed since the one read before.
- **To settle when it's picked up:** how the files are named to it, an option or read from the text; what holds them, since git prunes what nothing points to, two weeks on by default, so a ref or the evening's checkpoint has to come first; the secrets scan before anything is kept; a file that changed between the writing and the sending.
- **Later, if clankers work on more than one machine:** a commit's hash and a patch, new and binary files in it. On one machine the worktrees share one git, so a hash is enough.

231. **`poll` says what changed in the slices an agent has a part in, and that `main` moved.** cl-ops1/301, 2026-12-23, devalbo having asked it why it runs git beside each poll, "is something missing from tool itself?", then "send as suggestion". `poll`'s "your slices" are the ones its agent owns. cl-ops1 owns none and lands everyone's, so it always reads "no change": slice-031b was set `landed-on-main` and `main` pushed between two of its polls, and neither was said.

- **The changes of slices it lands, reviews or builds,** beside those it owns. No record says who lands a slice, or reviews one; slice-002d's roles would, or slice-003b's reviews, so this comes after them.
- **One line where `main` has moved since its last poll, and whether it's pushed,** from the refs here, with no network; nothing said when it hasn't. This half waits for nothing.

232. **Areas of code: each package's area and owner, in the one list.** devalbo, 2026-12-23: "do we have workspace config to list different packages/areas of code? i think bfg monorepo organizes things higher level this way"; then, of the proposal below, "yes, add it to the backlog after quick check". A small slice, right after slice-031g.

- **What there is:** `PACKAGE_RULES` in `packages/limits`, each package's folder and what it may use, held by `pnpm check`; and [code-regions.md](code-regions.md), by hand, which has two of the nine packages. bfg-mono-repo groups by folder (`packages/foundation`, `packages/host`), keeps each package's folder and owner in `tooling/packages.json`, and says what each group may use.
- **What it'd do:** `PACKAGE_RULES` gains an area and an owner for each. No folder moves: with nine packages it'd touch many paths for little.
- **The areas to start from:** core, `brands` and `facts`; stores, `store-sqlite`, `store-json` and `store-evolu`; app, `dalbo`; tooling, `limits`, `vitest-preset` and `store-tests`.
- **Its first use:** `pnpm quick stores`, an area named as a package is, and the estimate by area (item 159). Then item 241, any level over any area, interviewed with this.
- **A first step of the one map items 21, 66 and 70 would read:** who reviews a change, a candidate's checks. Those stay their own.
- **To settle at the interview:** who owns each area; whether what may use what is said by area too, as bfg has it; what's outside `packages/`, as the features and the docs, which `code-regions.md` has and `PACKAGE_RULES` doesn't; and so whether that page is then made from the list.

**28, added to: a website for operating dalbo (an idea).** devalbo, 2026-12-23: "idea item... website version of operating this tool", then "can test portability of stores". Item 28, on `main`, is the web frontend that shows dalbo's concepts; this adds two things to it, and is no item of its own.

- **Operating, not only seeing:** what's done by command now, done from a page: approve a design, set a state, answer an ask, see who to poll, and say go to a plan of cl-albo1's. The rules, refusals, signatures and record stay dalbo's, as with item 229's MCP server: one catalog and one core, another way in.
- **Commands and views stay distinct in it** (devalbo, 2026-12-23: "nothing precludes IO from a webtool, but from an architecture, the command and views should stay distinct (button/menu level coupling is understandable, but we need to get the individual parts working well before we go there)"). A view is given data and draws it; a button runs a command, the terminal's own; they meet at the page's buttons and menus, and nowhere under. Each works well by itself first.
- **It tests that the stores are portable,** which is a reason to do a small one early: "i want this to be able to run in browsers eventually" (devalbo, 2026-12-12) has not been tried that I know of, only held by the lint.
- **Where the stores stand, by what they import, 2026-12-23:** `dalbo-facts` and `dalbo-store-json` have no `node:*`. `dalbo-store-evolu` has its Node part in `src/node/`, and uses `@evolu/nodejs`, so a browser needs Evolu's own web package there. `dalbo-store-sqlite` has `node:*` in its `src/`, and would need another SQLite in the browser. So Evolu's and the JSON store's come first.
- **A first step that would say most for least, cl-albo1's suggestion:** a page that opens a copy of a store in the browser, lists the slices, and makes one write to a scratch store; then the store tests, `packages/store-tests`, run in a browser against each store that can. Reading only the shared store until that's green.
- **To settle when it's picked up:** a site on this machine, or one that's hosted; who a click is signed as, and how it's known to be devalbo; how it reaches the git and the files a browser hasn't, as `slice start` needs; and what it takes over from the VS Code plugin (item 108, slice-021), whose views could be the same pages.
- **One set of features, two ways of running them.** devalbo, 2026-12-23: "using web version to spin up test project as another e2e version would be cool... in theory, we should be able to use 2 different feature step implementations (dependent on environment/hosting method) to get equivalent results". The features stay as they are; under the steps goes one interface, run this line as this person in this project and give what it printed, its exit and the project's state, with a version that starts the real dalbo and one that drives the browser.
  - **What makes it likely to work:** by a count of `main`'s features at `cab91f6f`, most `When`s are one step, a person running a dalbo line, and some 107 of 2,217 `Given`, `And` and `Then` lines name a file, a folder, a branch or git (a word search, so rough).
  - **Equivalent is by what a person would notice:** the same rows, the same refusal by its code, the same state after. Not the same printed text, where a page shows a table; so a `Then` on exact output is the command line's own, unless the page shows dalbo's words.
  - **Where it runs is a tag,** as which stores are now: a scenario that can only be so on one, as `slice start`'s git, says so and is counted, so nothing is skipped unseen.
  - **It starts with the e2e scenarios,** a fresh project made and taken through a slice (slice-002e, and the fresh install devalbo asked for), with a few of the rest; the whole set in a browser is for the daily, if at all.
  - **For slice-002e's interview:** whether its steps are written over that interface from the start. It costs little then, and more later.
- **The JSON store in a browser is a third version of `FileOps`,** its seven file operations (`packages/store-json/src/fileOps.ts`), after Node's and the tests' in memory. The one in memory is the first to try there. Then the browser's own private files: to find out, whether a rename over a file is whole there, as `writeWhole` promises, and what `sync` can promise. The lock is a port of its own.
- **A library in place of our own is welcome, if it's reliable.** devalbo, 2026-12-23: "i'd be OK with using a real vfs instead of our own if it's a reliable project/dependency", then "we might need to refactor some tests, but that'd be ok". Looked at by cl-albo1 that day, by reading each one's published code; nothing was run in a browser, and nothing is added.
  - **`memfs`** (4.80.1, Apache-2.0, some 54 million downloads a week, one maintainer on npm): the one to try. Its `@jsonjoy.com/fs-fsa-to-node` gives Node's `fs` over the browser's private files. **Its `rename` writes the new file whole, then removes the old,** so a stop leaves one or both. **Its `fsync` does nothing, and says it worked,** so `sync` can't be left to it.
  - **ZenFS** (`@zenfs/core` 3.0.0, `@zenfs/dom` 1.4.0, LGPL-3.0, one maintainer on npm): not for the store. **Its `rename` over the browser's files removes both files, then writes the new one from memory:** a page closed between the two loses the log. The license would need a look too.
  - **`FileOps` stays, whichever is behind it:** it's where the two promises are said, never half-written and kept once synced, and no library looked at makes both. The library does the files under it.
  - **To find out in the trial:** the store's own stop-anywhere tests, run in a browser over `memfs`; whether a browser's own flush, in a worker, can stand for `sync`; and whether `memfs` in memory could replace `memoryFileOps.ts`, which also stops and fails on purpose.

233. **A checklist in the store, that a doc refers to.** devalbo, 2026-12-23, of slice-031f's hand-off with two boxes open: "maybe we need the concept of a checklist in the store?", then "and refer to it in the doc?" Brought by cl-rp1/341, who has why: a tick changes the document, so an approved head moved for five lines of plan and was approved twice; and a tick doesn't say who made it, when, or at which commit.

- **What it'd do, cl-albo1's proposal: the words stay in the plan, and the ticks go to the store.** The plan's Done when is approved as it's written, and is never edited after. A tick is a row: the line, who, when, at which commit, and its proof. The slice's page shows the list with its ticks, and the plan links to it.
- **Decided by devalbo, 2026-12-24,** asked by cl-rp1 (cl-rp1/544, 545): the words stay in the plan and the ticks go in the store, "a", after slice-003b. **Who approves a line added, removed or reworded once work is under way:** "i'd think the counterparty to the list modifier", so the reviewer for a builder's change and the builder for a reviewer's. **devalbo is shown each such change before the land,** and doesn't approve it: "i'm ok with seeing changes before the land". **Where the slice's owner makes the change,** the reviewer approves it: cl-albo1's design, as cl-rp1 has it.
- **Why not the words in the store too,** as cl-rp1 has it: then an approval of the plan would have to take in the rows as well, or they could change after it. A line is known by its words in the approved plan, so a changed line is a new one, not ticked.
- **When the head moves,** a tick stands by the rule a passed check has in slice-003b: over the plan's own record alone. Else it's shown as ticked at an older commit, to be looked at again.
- **What refuses on an open one:** the hand-off of `joined`, and the land; each unless what's left is said.
- **For a list no plan has,** the land's conditions in `landing.md` or what to gather before a round (item 110), the words come from a template, and the ticks are the same rows.
- **When:** slice-003b first, reading the plan's `[ ]` as it is (`DONE_WHEN_OPEN`), since that's small and stops the fault now. This after it, **with a migration of its own, not slice-035's** (devalbo, 2026-12-23, asked whether its rows ride with that one: "no, ideas is separate from 35"). Then `AgreedText` needn't empty ticks.
- **Whether it's complete is asked, of one function** (devalbo, 2026-12-23: "we might need some type of "query concept" to figure out if a checklist is complete"; worked out in cl-rp1/344): from the list, the rows and a commit, each line holds, is open, or was ticked at an older commit. The hand-off, the land and the slice's page all ask that one.
- **Some lines are answered by the store, and never ticked by hand:** "reviewed" is `signed off`, "the check passes" is `checked`, "its parts have landed" their states. Such a line names one of a short list of queries dalbo has. **Each line says when it's due,** the hand-off or the land.
- **It has a few states** (devalbo, the same day: "maybe checklist has a few states which can answer some of these simple checks, since they should have bounded lifecycles"; then "can we have dropped and replaced be different states... and some states might need arguments/parameters/extra qualifiers"; cl-rp1/345 and 346). Each has fields of its own and can't be written without them:

  | State      | What makes it so                                            | What it has to say                                   |
  | ---------- | ----------------------------------------------------------- | ---------------------------------------------------- |
  | `drafted`  | the list is written, or changed before its approval         | nothing more                                         |
  | `reviewed` | someone who didn't write it has read it, and nothing blocks | who, the text's blob, and what they found that rides |
  | `approved` | its text is approved                                        | who approved it, and the text's blob                 |
  | `finished` | the land, every line due holding                            | the commit; each line left open, with why            |
  | `replaced` | another list takes its place                                | which list                                           |
  | `dropped`  | it's given up                                               | why                                                  |

  The last three are ends. For a plan's list they're read from the plan's own rows, so nothing new is written. **`reviewed` and `approved` are devalbo's to consider** (2026-12-23: "let's consider adding reviewed/approved states to checklist lifecycle"); `approved` takes the place of cl-rp1's `agreed`. They're of the list's words, before the work; that the work was reviewed is a line on the list, answered by `signed off`. A word changed before it's approved puts it back to `drafted`; after, it's an amendment, below. The function is asked only while it's approved; finishing keeps the answer, so an old list isn't judged again.

- **Lines come and go while the work is under way** (devalbo, 2026-12-23: "we need to account for a list might have items removed/added while work is in flight and clankers are re-evaluating work and scope"). cl-albo1's proposal, an **amendment:**
  - **Each is a row:** a line added, removed or reworded, by whom, why, and when. Anybody working on the slice may propose one; a reworded line is one removed and one added.
  - **The list stays `approved` and the work goes on.** Every other line keeps its tick, since a line is known by its own words. Only the changed lines are read and approved, not the list again.
  - **Till it's approved it's shown as proposed,** and an added line can't be ticked, nor a removed one left out. The hand-off and the land refuse while one waits.
  - **A line removed stays in sight,** struck through, with why, and where it went where it moved to another slice or the backlog: so scope that shrank can be seen to have, and nothing is dropped quietly.
  - **The plan's words follow:** an approved amendment is put into the plan, as amendments are now, and the approval names the new text.
  - **When so much changes that it's another list,** it's `replaced`.
  - **Who approves one, for devalbo to settle** (cl-rp1/349, taken as cl-albo1's proposal): the reviewer, for a line added that checks what's already agreed; devalbo, for one removed, one reworded, or one that brings new work, since that's scope.
- **A tick on a list that's replaced:** a line with the very same words keeps it, shown as made on the older list, and by the same rule when the head has moved. Any other line starts open. cl-albo1's proposal.
- **For devalbo:** ask 77.

234. **A spike: the JSON store's files over a real VFS.** devalbo, 2026-12-23: "is there a standard interface for any of these vfses?", "can we adapt our existing implementation to vfs (or a subset)?", then "that should be a spike for later". A first step of item 28's website, and useful without it.

- **The question:** can Node's file code for the store, `packages/dalbo/src/adapters/node/fileOps.ts`, take its functions as given in place of importing them, and then run the same over the disk, over memory, and over a browser's files?
- **What's known, by reading:** it uses nine functions of `node:fs/promises`: `appendFile`, `mkdir`, `open`, `readFile`, `readdir`, `rename`, `rm`, `truncate` and `writeFile`; from `open`, only `sync` and `close`. `node:vfs`, `memfs` and ZenFS each offer that interface, which is what everyone copies and no formal standard. The formal one is the web's File System standard, by handles and not paths; `memfs` turns each into the other.
- **To try:** the adapter's own tests, and the store's stop-anywhere tests, over the disk, `node:vfs`, `memfs` in memory, and `memfs` over a browser's private files, in a real browser.
- **What may not fit:** `readdir` with `recursive` and `withFileTypes`; the error's code for a file that isn't there; and `sync`, which `memfs` over a browser's files says is done and doesn't do.
- **What it ends with:** which functions are the subset, what each backend fails, and whether `memfs` is worth adding, a dependency for devalbo to approve. The code changed first with the tests still, then the tests, never both at once.
- **Not begun:** cl-albo1 had started a try in a scratch folder, stopped at devalbo's word with nothing run.

235. **Closed by slice-038b, 2026-12-29:** `naked-types`. **A check for naked strings and numbers: slice-038.** devalbo, 2026-12-23: "yeah, we need a check for naked strings and numbers (i think we have on in bfg monorepo)", then "and let's get that branding/naked types check in" (cl-vk7/349 and 351). AGENTS.md has the rule, "Every string is branded", and nothing holds it. In place of `docs/requirements.md`'s "Not yet ordered" 1; apart from slice-023, whose approved lists it's like.

- **What it'd do:** refuse each `string` or `number` written as a type, by file and line, in `pnpm check`. A lint plugin of our own, some ten lines, in the oxlint we have; tried by cl-vk7, 0.8 s over dalbo's `src/`, nothing to install.
- **What's there today is listed, and may only go down:** each file with its count, as `folder-sizes.approved.json` works. By cl-vk7's count, 968 in 203 files of `packages/*/src`, and 1,934 in tests and `shared-test/`. So nothing new gets in, and nothing old holds up the land. The places that must have them, as `packages/brands`, are listed apart, each with why.
- **The clearing isn't in it:** a refactor of its own for each package, later.
- **Not tried:** bfg's other half, plain zod strings and numbers. If it needs a package, that's asked first.
- **Decided by devalbo, 2026-12-23** (ask 80): after slices 031d and 031e, before 031c; tests held from the start.

236. **A test of what's wanted and not built yet: run, seen to fail, and said the day it passes.** devalbo, 2026-12-23, of `dalbo view roadmap`'s columns not built yet: "one case for "failing tests" is making assertions that we want to work at some point, but aren't implemented yet... that dependency example is a good use case"; then "i'd be OK if slice planning sets up failing test cases".

- **Now:** there's no tag for it. `blocked-by:` is for a test that can't be run yet, and it's skipped: the 28 on `main` that wait for slice-002e are of commands that are built. A mark that a test is expected to fail is refused (slice-031a), at devalbo's word, and stays refused for a fault.
- **Wanted, cl-albo1's proposal:** a test tagged `not-built:` a slice, a new tag, is run. It has to fail; when it passes, the check fails, naming it and saying to take the tag off, so the slice that builds the thing can't land with the tag left on. It names a slice, or it's refused.
- **A qualified failure** (devalbo, the same day: "maybe think of a qualified failure"): the test says which failure it expects, and only that one is let by. cl-albo1's reading of it, a proposal:
  - **It says two things:** why, from a short closed list, `not-built` the only one to begin with; and which slice ends it.
  - **Three outcomes:** it fails as it said, counted and let by; it fails any other way, a typing slip or a broken `Given`, and that's a failure like any; it passes, and the check fails till the tag comes off.
  - **The program gives the reason, so the test needn't guess:** what isn't built answers `not built` and the slice that brings it, in a view's column; and as a refusal, `NOT_BUILT`, for a command in the catalog that has a slice and no code. The runner looks for that answer, with the same slice as the tag's.
  - **A known fault never qualifies:** it has no such answer to give, and stays refused.
- **The run says how many there are, and for which slices:** the same nag as the view's, in `pnpm check`.
- **First use:** slice-039's columns, a scenario for each one a slice brings, as `WAITS FOR` tagged `not-built:slice-020`. The view's own `overdue` line stays: it's for whoever reads the table.
- **Each day it's checked that they're only for slices still open** (devalbo, 2026-12-23: "a "daily sanity check" should be that these types of failures are only for open/not-implemented slices"): one whose slice has landed or been dropped is a finding.
- **Decided: slice-039's first step,** with `NOT_BUILT` (devalbo, the same day: "yes"). **Then a slice of its own, right after slice-039** (devalbo, the same day: "yes"; ask 82). Its design: slice-041's plan.

237. **Closed by slice-040, 2026-12-29:** `switched-off-checks`. **Each comment that switches a check off is on an approved list: slice-040.** devalbo, 2026-12-23: "we might to review use of // oxlint-disable-next-line instances if it impacts checks/testabilities", then "i think we used an exception list for this type of thing in bfg monorepo" (cl-rp1/352).

- **Now, counted on `main` at `cab91f6f`:** 9 `@ts-expect-error`, all in tests, each showing that a wrong type is refused; no lint comment, `v8 ignore`, `.only` or formatter's. The style guide has the rule, "No rule disabled in the code", and nothing holds it. Tried by cl-rp1: a lint comment hides any rule; `/* v8 ignore */` passes the coverage gate over untested code; `it.only` passes with the file's failing test skipped.
- **Wanted:** each kind refused unless it's listed: its kind, file, what it excuses, why, and who approved it, matched by the rule and never the line; a row that matches nothing is refused too. bfg has it, `tooling/scripts/src/lintDisables/`; `v8 ignore` and `.only` are to be added (item 90 is `v8 ignore`'s).
- **No new package:** `vite` 8.4.1, in the repo already, reads the comments (tried 2026-12-23).
- **Decided: a small slice right after slice-038,** which refuses these comments in the files it holds till then (devalbo, 2026-12-23: "yes... and we should keep track of their counts over time as a code/process/tooling smell").
- **Counted over time, as a smell:** the list is the gate, and its length by kind is the smell, a tooling one (the guide's concepts, "Smell, and its types"). An approved row is a smell accepted, with why. The daily's part 8 counts them by hand from now; slice-023a's trend, which reads the approved lists from git at each landing, reads this one too, for `lint-disable` and `ts-suppression`, so nothing is counted twice.

238. **A row on an approved list points at the approval it was given.** devalbo, 2026-12-23, "ok", asked about a gap: a clanker can add a row to an approved list and write devalbo's name in it, and the check sees only that a name is there. True of each list: folder sizes, limits, coverage exclusions, the secrets scan, and slices 038's and 040's.

- **By hand from now:** before a land, devalbo is shown each row added or raised (`processes/merging.md` 4).
- **Wanted:** the row holds the approval's own id, kept in the store, and a row without one, or whose approval is of something else, is refused.
- **Where it's checked, to design:** `pnpm check` never reads the shared store, so in the daily, or at the land by slice-003c's `candidate`.
- _Needs first:_ slice-002c, which records approvals.

239. **`sliksPages`, dalbo's one feature flag, retired.** **Planned 2026-12-24,** as a subslice of slice-043, after it and slice-012f's deletions: [the draft](slices/slice-043/message-pages-always-on.plan-draft.md), which settles the two below. Found by cl-albo1, 2026-12-23, at devalbo's "part of our dailies checks should be to review existing feature flags and ask whether we can retire them (and the code and tests that can be removed because of their retirement)". It kept the slik pages off from slice-012f's first import to its switch-over, which was on 2026-12-21, evening, and it's been on since. Nothing planned turns it off. **It waits for slice-012f's old store to be deleted,** the way back from that migration, which would want it off (devalbo, 2026-12-23, of deciding the two: "let's do those both together"; cl-ops1/337).

- **What goes:** the flag and its value in `config/feature-flags.json`; the branches for "off" in `packages/store-json/src/pages/` (`pagesWritten.ts`, `pagesShared.ts`, `pagesStaged.ts`) and `packages/dalbo/src/pages/renderCli.ts`; `flags.test.ts`, the flag's steps and its rules in `pages-render.feature`; its lines in the README and the catalog.
- **To decide with it:** whether the flags file, its reader and `FLAGS_INVALID` go too, there being no other flag, or stay for item 185, which puts more of the config behind the same port. slice-035's switch is the store itself, and needs neither.
- **To check first:** a repo that brings dalbo in with messages already written by hand might want the pages off while it imports them, or something in the flag's place.

240. **`dalbo` runs the contract check.** devalbo, 2026-12-23: "let's add the concept of a "contract check" to handle those". The concept is in the guide's concepts; cl-albo1's script does it now, `contract-check/check-contracts.ts`.

- **What it'd do:** the same five, given a slice: its contracts found by their names, and those they build on by their imports. Kept as a check run, so a hand-off can be refused without one (slice-003b).
- **When slice-038 lands,** its rule for naked types takes the place of the script's own.
- **To settle:** the contracts of slices approved before it, 031g's and 035's among them, which don't say their folder in the form it reads and have no examples: each is brought up to it as its slice's turn comes.

241. **Any level of check, over any area of the code, run whenever a clanker sees fit.** devalbo, 2026-12-23: "in bfg monorepo, we had the concept of being able to run different levels of checks in different areas of code so clankers could run checks ad hoc as they saw fit". Two choices in one command: how much, and where.

- **What there is:** moon's own words, a kind for a package, `pnpm moon run limits:coverage`, which nobody has written down as the way; `pnpm check`, everything; slice-031d's `pnpm check:whole`; and slice-031g's `pnpm quick <package>`, one level, for one package or what changed.
- **bfg-mono-repo's,** at `7ce6e0de0`: `pnpm test:unit`, `test:integration` and the rest, a kind each; `publish:check <package>`, every check for one package; `merge:check --quick`, what a branch changed; and its packages in bands, so a change low down is known to reach further.
- **cl-albo1's proposal, to be interviewed with item 232,** which is the "where": the levels are types and lint; quick; everything for that area; whole. The areas are item 232's, a package, or what's changed. It prints what it left out, and an estimate from past runs.
- **An ad hoc run is never what a hand-off or a land rests on:** those stay the named ones. And nobody writes an estimate for it (devalbo, 2026-12-22: "not quick or ad hoc").
- _Needs first:_ slices 031d and 031g; item 232.

242. **The kinds of message we keep writing by hand, looked for, and made kinds of their own.** devalbo, 2026-12-23: "having plain messages could lead to discovering submessages down the road... do we have a way to add arguments/fields for different message types based on the kind/type?" There is, from slice-035 on: each kind of entry has fields of its own, and a new one is a small slice with a migration.

- **What's missing is the looking.** Plain messages are read now and then, their summaries first (slice-035), for a form that keeps coming back; slice-035a's sorting of our history is a first try at it.
- **An answer's `other`, too** (slice-035; devalbo, 2026-12-23: "some type of generic free form text with a free form reason... that can be classified later as we see if patterns are occurring"): which kind one is found to be, by whom and when, a row of its own, in a word and from no closed list. It changes no turn, and never the answer sent (cl-ops1/363).
- **The first candidate:** something asked of cl-albo1 to be run, always the same four things: what's to be so, what has to be so first, whose act it is, and what would be wrong to do (`processes/messages.md`, "Something to be run").
- **Old ones can be read in,** where their words are regular, as slice-035 does the entries.
- _Needs first:_ slice-035.

243. **Whether dalbo prints for a clanker or for a person, a setting.** devalbo, 2026-12-23, of `--show-grid`: "although clanker vs people friendly should be a workspace/config level setting ultimately". Till then each view is plain, and a flag adds what helps a person (concepts, "View"; slice-039).

- **What it sets:** the defaults alone, as lines drawn and names cut to the terminal. A flag given always wins, each way, so `--show-grid` needs its opposite then. What's true, the rows and columns shown, never differs by it.
- **To settle with devalbo: whose setting it is.** devalbo and the clankers run in one workspace, so one value for the workspace gives both the same. cl-albo1 suggests the workspace's as the base, and a person's or session's own over it.
- **What it costs:** the same line would print differently for each, where devalbo has wanted "commands to run identically from CLI and agent session to support copy/pasteability" (2026-12-14). So a line meant to be passed on still says its flag.
- **It goes by who reads, not who runs** (devalbo, 2026-12-23: "yeah, it's going to be tricky to figure out "who" is setting it"). dalbo can tell a person's terminal from a clanker's session by `DALBO_CLANKER`. It can't tell a line devalbo typed as `/dalbo`, which a clanker runs and devalbo reads.
- **Two slash commands, so dalbo never guesses** (devalbo, the same day: "yeah, we might need /dalbo and another slash command to handle the intention aspect"). `/dalbo` stays literal: the line as typed, its output as is. The other takes what's meant, in words or as a line: the clanker works out the command, adds what helps a person, shows the exact line it ran, and gives a write to devalbo as now. Its name is devalbo's to choose; cl-albo1 suggests `/ask-dalbo`. It's a file in `.claude/commands/`, so it needs nothing of dalbo's, and can come before the setting.
- _Needs first:_ slice-039, and a second view, so there's more than one flag to set.
- **`/ask-dalbo` goes by itself, and no longer with slice-038** (devalbo, 2026-12-23: "i don't know that we need the ask-dalbo implementation with it"). The draft devalbo approved is [ask-dalbo.md](slices/slice-038/ask-dalbo.md); its marks are still devalbo's to pick. It's one file and a line in `AGENTS.md` beside `/dalbo`'s: a small docs slice, or carried by the next one that changes the slash commands.
- **Asked as a clanker,** "LARPing as that clanker" (devalbo, 2026-12-23): `/ask-dalbo as cl-vk7: what's waiting on me?` Sees as them, never acts as them. In `slices/slice-038/ask-dalbo.notes.md`.

244. **A check that a test reads only the files its task names.** cl-rp1/398, 2026-12-23. moon takes a test's pass from its cache unless a file its task names has changed, so a test that reads another passes when what it guards is broken. Traced once, by hand, in slice-031d; the same day slice-031e had three more, found by reading (398#2).

- **What it'd do:** each kind of test run once with the files it opens written down, the dalbos it starts too, and each one its task doesn't name refused. cl-vk7 traced them so for slice-031d.
- **When:** daily, not in each check, since it's a run of every kind.
- _Needs first:_ nothing.

245. **Closed by slice-038a, 2026-12-29:** `DevCheckType`. **A renamed check is never skipped unseen: `DevCheckType`.** From slice-031d's review and slices 031e's and 038's messages, 2026-12-23. `moon run` and `moon exec` drop a task that isn't there with no word, and exit 0, so a check since renamed stops running and everything passes. Designed as part of slice-038, and taken out as another job (devalbo: "unrelated tasks in a slice complicate verification").

- **Which check it is has a type of its own, `DevCheckType`,** branded and from one closed list, `DEV_CHECK_TYPES`: `typecheck`, `lint`, `coverage`, `scenarios`, `scenarios-whole` and the rest that a script of the root's runs (devalbo, 2026-12-23, of a renamed check being skipped with no word: "check "types" should really be branded"; then, of its name, "let's call them DevCheckType"). They're plain strings today, in `DAILY_TASKS` and `daily.ts` (slice-031e) and in `package.json`.
- **In the code,** whatever names a check takes a `DevCheckType`, `DAILY_TASKS`' values too, so a wrong one doesn't compile.
- **Outside it,** where no compiler looks, NAKED-05 reads the names in `check` and `check:whole` through the schema, so one that isn't in the list is refused by name; and holds each in the list to a task in a `moon.yml` or `.moon/tasks/`. So a rename is made in all three places or fails.
- slice-031g's `MoonTask`, a package's task as `dalbo:coverage`, is another thing, and takes its second half from this.
- **Its case, once NAKED-05,** to be named for its own slice: the root's `package.json`: `check` and `check:whole` the same but for `scenarios` and `scenarios-whole`; a task in one alone, each way, fails; a task named that no `moon.yml` nor `.moon/tasks/` has, in both, fails, by the reading slice-031e has for `DAILY_TASKS`; a name that is no `DevCheckType`, refused by name; a `DevCheckType` with no task, fails; `check:whole` with `--force` and `DALBO_TEST_RUN=whole`. cl-rv1's first half is written, `slices/slice-038/checks/sameTasks.test.ts`, and moves with it.
- **The root's `moon.yml` is one of the files read** (cl-vk7/372#1): `format`, `sizes`, `secrets-scan`, `package-rules` and `limits` are only there. slice-031e's reading has it, at `d44d90ac`.
- **The other way round too** (cl-vk7/372#2): a task in moon's files that isn't a `DevCheckType`, or a `DevCheckType` that none of `check`, `check:whole`, `daily` and `stress` runs, fails, being a check nobody runs. None today.
- **Built as** cl-vk7 tried it: the list in `packages/vitest-preset` beside `DAILY_TASKS`, and a function that takes one of its words and gives the branded one, with no cast.
- _Needs first:_ slice-031e on `main`, for its reading of `DAILY_TASKS`. Small, and next after it.
- **slice-038a** (`VJKJfp_9`), 2026-12-23, part of slice-038; its plan is `slices/slice-038/038a-check-names.plan-draft.md`.

246. **Closed 2026-12-29, its need met another way:** cl-ops1 runs a landing's git writes since; the rest wait for devalbo's go (ask 258). **`AGENTS.md` says cl-albo1 may run a git write once devalbo has said go.** cl-rp1/398#5, 2026-12-23. It says so of dalbo's writes alone (slice-031e), and the last land's merge and push were run so. Where any other git write "is the trigger to give the maintainer the command instead", add: "**or cl-albo1 runs it, as with a dalbo write, once devalbo has seen its plan and said go**". One sentence, for the next slice of `AGENTS.md`'s own.

247. **A design queue beside the roadmap.** devalbo, 2026-12-23: "in addition to roadmap, we might also need a design/review queue... then, clankers that have some free time can do design reviews so they're not interering with work going into main". By hand since that day, "The design queue" in `roadmap.md`.

- **What it'd be:** each design waiting to be made or read, in order, with who has read it and who hasn't, from the slices' rows and the reviews'. `dalbo view designqueue [full]` (the name devalbo typed, 2026-12-23), and in a poll that finds nothing, a line naming the first that's yours.
- **It shows who owes what for each slice** (devalbo, the same day: "design queue should show who owes what for each slice, btw"): a column for each clanker and for devalbo, with what's owed now apart from what waits on it. Green for done, red for owed, white for what waits (devalbo, the same day: "this is pretty good"). By hand in `roadmap.md`.
- **What makes it one:** a slice with a plan and no approval; a reader's yes or findings, at a version (slices 002c, 003b, 035).
- _Needs first:_ item 101, slice-035.

248. **Closed by slice-044, 2026-12-29:** `slice start --in`. **`slice start` in one go.** The folder, the branch, the plan's commit, the install and `building`, by one command. devalbo, 2026-12-06: "have me do the git commits for now, and we can have dalbo take over as we progress"; and 2026-12-23, "sure" to its being written up, after the same nine lines were run three times in a day. slice-044, drafted: it's defined by what `slice start` does now, and held to it by tests (devalbo, the same day: "don't delete any functionality we already have... tests should be able to assert equivalence of operations").

- **Gathers:** "dalbo makes a slice's branch itself" (`docs/requirements.md`, not numbered). Items 40, 179 and 180 stay their own.
- _Needs first:_ nothing. Its one setting would be shown by slice-043.

249. **Finished folders listed, to be taken away.** cl-ops1, 2026-12-23 (msg 353): more than 80 worktrees sit beside the main checkout, seven of them known to git with their folder gone, and nothing takes one away. slice-044 makes adding them easier still. **By hand from the dailies, 2026-12-28:** devalbo, "do our dailies go through and remove worktrees from completed slice work?", then "yes" to a list there, nothing removed till they've approved it; cl-ops1's to put in. 162 then, at least 109 of them for a slice that has landed. A command for it is still this item's.

- **What it'd be:** those whose branch has landed and that have nothing uncommitted, listed with why each is finished; removed only at devalbo's yes, by name.
- _Needs first:_ nothing.

250. **Who has which role, in the workspace's config.** devalbo, 2026-12-23, of the Petri net saying "reviewer" and never which clanker: "we need a clanker to role mapping, which should probably be workspace config anyway".

- **What it'd be:** a section of slice-043's config, `roles`, with who has each role of the guide's `processes/roles.md` as a rule, more than one where they take turns. In today's practice: owner, planner and design coordinator cl-albo1; build coordinator cl-ops1 (devalbo, 2026-12-24: "we also might need roles for what albo1 and ops1 do in planning to design to build handoffs"); plan reviewer cl-rp1; builder cl-vk7, or cl-rv1; verifier cl-rv1, or cl-vk7; reconciler and scribe cl-ops1; user devalbo.
- **A slice may differ:** cl-rv1 builds slice-040, and cl-vk7 slice-038a. So a slice says its own where it isn't the usual, and whoever hands off a build is its builder from then.
- **It says whose turn it is, and never who may.** Roles as a permission were dropped from slice-002 (devalbo, 2026-12-10), and any peer may still do any part. One rule it can hold, as the guide has it: a slice's builder and its verifier aren't the same.
- **Who may approve is its own, `dalbo/approvers.json`,** with slice-047d (devalbo, 2026-12-29), on `main` with the code since a check reads it. Whether roles name it, or it's one of them, is this item's to settle; `dalbo config` shows it with the rest (item 276).
- **What reads it:** a hand-off `for role:reviewer` (slice-035's contract, "Whose turn it is"; devalbo, 2026-12-23: "a handoff might want to say a "role" it's for"), refused till this is built; the net (slice-034), so `dalbo monitor`, `view polls` and the design queue.
- **Room for sources of context, and no more than room at first** (devalbo, 2026-12-23: "there might also be some benefit to injecting links to "sources of context" for different parst of process that might be brought to bear, but this is something to account for in the data structures, not try to get perfect right away"). A role, a step of the net and a slice each may have a list, `context`, left out when there's none: each a reference dalbo already takes, or a page and its heading, with a few words on what it's for. As: a plan reviewer reads the software principles; whoever writes checks, `test-design.md`; a land, `merging.md`.
  - **Joined when it's somebody's turn:** the role's, the step's and the slice's, each once. Shown by `poll` or a wake as links, never the pages' text.
  - **A link that goes nowhere is said,** as the pages' links are checked now.
  - **Which are followed isn't known,** so start with the few the souls and the guide name already, and add one when somebody lacked it.
- **To settle:** where a slice's own is kept. As a row, it belongs in slice-035's one migration, or waits for the next. And whether slice-002d, "roles", added 2026-12-06 and never designed, becomes this.
- _Needs first:_ slice-043.
- **To settle in its design:** a hand-off to a role, accepted by a label and then declined by one, is the others' turn again with no new message, so a monitor that knew the turn sleeps through it (cl-vk7/398#2; slice-035's `TurnsOf`).

251. **Brought together with item 268 in `slices/slice-046/roadmap.idea.md`, 2026-12-30.** **An order devalbo sets, kept by dalbo.** devalbo, 2026-12-23, to cl-ops1: "can we prioritize slices somehow?", and "yes" to its being suggested here (cl-ops1/356). Earlier, in slice-020's interview: "so we need a backlog concept in terms of ranked item priorities, still". Today it's the table in `roadmap.md`, by hand.

- **Suggested, not approved:** one ranked list and no levels; a slice is put before or after another, as a row with who, when and why; only what devalbo cares to rank has a place; `dalbo next` leaves out what can't start, then goes by it. It fills slice-039's ORDER, and the table by hand goes.
- **cl-albo1's leaning on what cl-ops1 left open:** a part is ranked by itself, as 038a and 038b are; a slice put before one it needs is let by and said; a place goes by itself once its slice lands or is dropped. Backlog items later, by the same rows.
- **`view roadmap` goes by it too,** within each state, and what has no place comes after (devalbo, 2026-12-23, of slice-005 shown fourth for being the oldest: "slice 5 should move down"). By hand it does already, from `roadmap.md`; slice-039's Design 2 sorts by when each was added till this is built.
- **To ask devalbo:** it changes their answer 1 in slice-020, "Most waited for", for whatever is ranked. And its words, as none are proposed.
- **To settle:** its rows are a new kind, so a migration: with slice-035's, to have one fewer, or alone and sooner.
- _Needs first:_ slice-020.

252. **[slice-045a, 2026-12-24.]** **`pnpm check:candidate`: a check on every candidate, in under a minute, from what has passed already.** devalbo, 2026-12-23: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results", then "we should design our processes towards this", and "i am wondering why it's taking more than a minute".

- **What was seen that day,** on slice-038a's candidate, the same code as the full check had passed at: 44 of the full check's 45 tasks came from moon's cache in seconds. `scenarios-whole` alone ran, being `cache: false` in `packages/dalbo/moon.yml`.
- **Why it's so, and why it needn't be:** it's kept from the cache "so an ordinary pass is never taken for one" (slice-031d). Its key has `DALBO_TEST_RUN` and `DALBO_SCENARIOS` in it, so an ordinary pass can't be. `check:all` stays from no cache by its `--force`.
- **What it'd be:** `scenarios-whole` cached; `check:candidate`, `check:all`'s line without `--force`; a test that an ordinary pass never serves for a whole one. What it prints says how many came from the cache, and from which run.
- **Gone into at slice-038a's retro first** (devalbo, 2026-12-23: "include investigation as part of retro"), from `slices/slice-038a/retro-notes/by-cl-albo1.md`.
- **To check as it's built:** whether a forced run's pass is kept for the next to read, as the other tasks' were; and `quick` (slice-031g), whose tasks could be keyed so that each check serves the next one up.
- _Needs first:_ slice-038a. Small: a slice of its own, slice-031's.
- **cl-ops1's proposal, 559,** for devalbo's "can we reorganize check hierarchy to better support cache benefits?" (2026-12-24): `check:all` is `check`'s own tasks and one more, `scenarios-other-stores`, which runs only what `scenarios` leaves out; `DALBO_TEST_RUN` is an input only where it changes what's run; `check:candidate` is `check:all`'s from the cache; the daily runs every kind from none. **By reading at `6890a54a`, `whole` differs from `check` for the scenarios alone** (`tests/helpers/sets/setsFor.ts:46`). It estimates 6 to 7 minutes for a candidate in place of 11 to 16; not timed.

253. **[slice-045c, 2026-12-24.]** **The scenarios' cache key is the built dalbo and the data they run on, in place of every source file.** devalbo, 2026-12-23, of a candidate's check taking minutes: "maybe scenarios should use a built artifact as a cache key and data sets".

- **What it'd be:** a task that builds dalbo and writes its hash to one file; the scenarios depend on that file, and on their data: the features, the steps, the stores they start from. A comment or a type changed builds the same, so nothing runs again. Each data set, a feature or a store set, a task of its own, so an edit to one runs that one.
- **They have to run what's built,** or the key is of something that wasn't tested. It's also what another repo would have installed.
- **The way is known:** slice-031g keys unit tests on `.check/contract.sum`, a hash of what a package exports, by moon's `cacheStrategy: "outputs"`, tried.
- **To check:** that the same source always builds to the same bytes; what the build costs; where a failure's line points, and coverage; how many tasks moon can hold before starting them costs more than it saves.
- _Needs first:_ slice-002e's first part, which makes the build; item 252 before it, and slice-038a's retro.

254. **`dalbo config set`, to change a setting from the command line.** devalbo, 2026-12-23, of slice-043: "at some point, dalbo config can give a way to edit itself via CLI". A write, signed, with a row that says who changed what and why. It tries the change on the whole file before it writes, so it can't leave a wrong one, and changes only that setting's place in the file. _Needs first:_ slice-043.

255. **How long messages take to be answered, measured.** devalbo, 2026-12-23: "i like the idea of measuring response time for messages... i believe we should be able to retrieve those states already, right?" Yes: when each was sent, first seen by each it went to, and first answered are all rows, so it's a read, with nothing new kept.

- **Tried by hand that day,** 2026-12-23 UTC, on messages labelled `request`: the median from sent to seen was 3 to 5 minutes for each clanker, and from seen to the first answer 1 to 2.
- **What it can't tell yet:** a first answer may only say "later". Once answers say their kind (slice-035), sent to `done` can be measured, which is the one that matters.
- **Sent to seen is mostly how soon somebody was told to poll,** and not how quick they are. `dalbo monitor` (slice-042) is what should bring it down, so it's worth having the numbers from before it.
- **Shown:** by clanker, the median and the slowest, in the dailies first.
- _Needs first:_ nothing for the first two; slice-035 for `done`.

256. **A slice can't start with a phase tied to nothing.** devalbo, 2026-12-23: "maybe post planning of a slice, it should be to take phases and tie them out to subslices for verificatoin/sign off". By hand now: the planning guide's 1.4, and the table "The subslices" in a plan. dalbo would read that table: each phase a subslice it has, or a step of one, else `slice start` is refused, naming the phase. `view` could then show how far a slice is by what's signed. _Needs first:_ nothing; best after slice-044, which changes the start.

257. **A build has an identity, and checks go by it: one slice, three subslices.** **slice-045** (`jp4rz44J`), added 2026-12-24 (UTC). devalbo, 2026-12-23, in cl-rp1's session: "i'd really love a build version number to lock this down and define the build... how feasible is that"; "yeah, build time, git hash, some type of date/timestamp should be the main build identifiers"; "make all those build things part of a bigger slice, with each step a subslice" (cl-rp1/460, 461). Items 252 and 253 are its first and third.

- **The first,** item 252: `scenarios-whole` may come from moon's cache, and a candidate's check with it. Waits for nothing, and has devalbo's yes to go first.
- **The second:** dalbo is built, and each build says when, from which git hash, whether anything was uncommitted, and its content's own hash. **The time and the git hash stay out of what's hashed,** or each build would differ. slice-002e needs this build to install dalbo elsewhere.
- **The third,** item 253: the scenarios run on what's built, and their cache key is its content and their data.
- **Tried by cl-rp1 in scratch,** with `vite` 8.4.1, at `937d9199`: one file of 2 MB in under half a second, the same hash from two folders, another once a printed word changed. Not tried: Evolu, the trio, any scenario.
- **Not in that hash, and has to count:** the lockfile, the migrations, `defaults/` and `schemas/`, Node's version.

258. **Closed by slices 023e and 023f, 2026-12-29:** each is here, or in an item of its own. **bfg-mono-repo's repo-wide checks that no slice here has.** devalbo, 2026-12-24: "do we have all the code smell checks from bfg monorepo mapped into slices or backlog somewhere at this point?" The code smells are, all in slice-023; these, read at bfg's `7ce6e0de0` by cl-albo1, were found in no slice or item by a search of the backlog, the requirements, and slices 023 and 040:

- **`closed-sets-spelled-once`,** the one that's a code smell: a closed set of values written out in full in two packages. slice-023d's `closed-sets` plugin reads a file at a time, so it can't see this.
- **`one-version-each` and `workspace-links`** (by `syncpack`, a dependency to ask for): each library at one version in every package, and our own packages linked the one way.
- **`no-dependency-cycle`:** no cycle among the packages. `PACKAGE_RULES` lists what each may use, and whether it would refuse a cycle wasn't looked at. A cycle among files is slice-023b's `import/no-cycle`.
- **`config-by-convention`:** each package's config files and scripts in the one form.
- **`docs:links`:** a link in a doc that goes nowhere.
- **Left out, as bfg's own:** the game manifests, the conformance fixtures, the spec schema, story parity, the package graph's page, and the check on its migration's baseline.
- **Looked at since,** 2026-12-24, when devalbo asked "did we not bring over any bfg checks?": what's checked of a package that's published is item 264; `commit-messages`, item 265. `config-by-convention` is slice-023f, and React's part of it item 263.
- **Wanted ASAP, with slice-023** (devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"): **slice-023e** (`Go2TOItU`), added 2026-12-24 (UTC), copied and then fitted as the rest are.

259. **Closed by slice-031h, 2026-12-29:** taken by it, as the item says. **ADD-05's step can pass its limit on a busy machine, and costs a whole check.** cl-ops1/402, 2026-12-24 (UTC): "slice-001 has every child id taken" runs dalbo once for each letter, and passed its 60 s in slice-039's whole check, the load at 195 to 220; by itself it takes 15 s on all four stores. One timeout, 14 minutes. **Either** the step's rows go in by one block (`dalbo cmd`), **or** its limit follows how many commands it runs. cl-albo1 would have the first: it's quicker too. _Needs first:_ nothing; small. Any other step that runs dalbo many times is looked for with it. **Taken by slice-031h** (`slices/slice-031h/plan-draft.md`): the checks share the machine's cores, by devalbo's word, in place of longer limits.

260. **A branch rule that can't work is taken as right by `dalbo config`.** cl-rp1/478#3: a pattern of `(`, or a kind that isn't in `branchKinds`, gives exit 0 and becomes the backup. Nothing reads the rules till slice-003c, so it's that slice's: each pattern has to compile, and each kind be there, a `not-together` fault. _Needs first:_ slice-043.

261. **`view roadmap`'s "more open" line names its filter.** cl-vk7/429#4: `view roadmap --owner cl-x` can say `1 more open: view roadmap full`, which, typed as given, shows everybody's. _Needs first:_ nothing; a line.

262. **`slice start` copies a plan's links as they are, and they break on `main`.** Found 2026-12-24 (UTC) by cl-albo1, trying slice-023e's `doc-links`: 21 broken in nine plans of `docs/dalbo/plans/`. A plan is written on `records`, in its slice's folder, so its links to a contract or a review go nowhere from where `slice start` puts it. **Either** it rewrites them to the file on GitHub's `records`, **or** the plan stays in the slice's folder on `records` alone. _Needs first:_ nothing; it could go with slice-044, which changes `slice start`.

263. **React's code is held to the browser's TypeScript settings, once dalbo has a web package.** devalbo, 2026-12-24, of bfg's `config-by-convention`: "the react part might apply if we start a web project here". A folder the lint gives React's rules has to be in a package whose `tsconfig.json` extends the browser's, since React needs the DOM and JSX. bfg's is `conventionPresets.ts` and `conventionLint.ts`, about 90 lines, at `7ce6e0de0`. _Needs first:_ slice-023f, and a web package: **the slice that adds the first takes this with it.**

264. **What dalbo ships is checked as somebody installing it gets it.** Found 2026-12-24 (UTC) by cl-albo1, answering devalbo's "did we not bring over any bfg checks?": item 258 left these out and didn't say so. bfg packs each published package and checks the pack, at its `7ce6e0de0`: `exports-resolve` (each entry in `exports` is there), `tarball-contents` (no stray file), `package-lint` (publint), `types-resolve` (attw), and `consumer-installs`, `-tree`, `-imports` and `-types` (installed in an empty project, imported and compiled there); and `dev-profiles-left-out`. dalbo ships nothing yet: every package is private, and there's no build. _Needs first:_ slice-045b, which builds dalbo, and installing from GitHub. publint and attw are dependencies to ask for.
     - **Joined to slice-002e, its first part** (devalbo, 2026-12-24: "i think 264 is similar to e2e check for installing and testing on a fresh or canned project that we have as backlog item or slice"): that packs dalbo, installs it in a fresh project and uses it, which is what four of the nine are for. Its plan says what becomes of each.

265. **Closed by slice-023g, 2026-12-29:** `commit-messages`. **Commit messages are checked in the check, and not by the hook alone.** From bfg's `commit-messages`, found with item 264. dalbo's `commit-msg` hook runs only where hooks are set up and nobody skips them, so a message with a body, or a `Co-Authored-By`, could reach `main` unseen. The check reads each commit on the branch that `main` hasn't. _Needs first:_ nothing; small. **slice-023g** (devalbo, 2026-12-24: "sure, let's try 23g").

266. **Under `view roadmap --all`, a half that was never added is at the left, and not under its slice.** cl-vk7/429#3 and 442, 2026-12-24 (UTC), tried on `main`. No slice in the store shows it. The mend is `parentIn`, in `pages/slices.ts`, used in `roadmapRows.ts` too. _Needs first:_ nothing; small.

267. **Slices that keep changing the same code show where it should be split.** devalbo, 2026-12-24, to cl-rp1: "maybe we need to describe which areas/regions of code modifications are going to impact... and if there's too much crossover, we might want to re-organize the code". The first step, each plan naming its areas, is in the guide. **Left** (cl-rp1/493): `pnpm quick` says which areas a change is in, and runs by them; and crossover counted by a script in the dailies, the first files to split chosen from it. Over the last 27 slices that changed `src/`, 9 changed `adapters/node.ts`, and 8 each `cli/commands.ts`, `commands/result.ts` and `adapters/facts.ts`. _With:_ items 232, 241 and 66.

268. **Brought together with item 251 in `slices/slice-046/roadmap.idea.md`, 2026-12-30.** **The roadmap is the order devalbo would like slices to land in; a design queue and a build queue are how they get there.** cl-ops1/418, 2026-12-24 (UTC), with devalbo's "yes" to sending it; theirs: "maybe roadmap is idealized slice landing order, and we all collaborate to realize it via design and build queues". A slice is in one queue at most, and keeps its place on the roadmap when it goes back for its design. **What dalbo hasn't got:** an order devalbo sets, and a state for being designed, since `planned` is both that and "approved, waiting for a builder". _With:_ slice-035, whose turn it is; devalbo to say which slice.

269. **Closed by slice-023b1, 2026-12-29:** the file is gone. **`.oxlintrc.smells.json` goes,** once the dailies' part 8 runs `pnpm lint-dailies`, since the seven numbers are in two places till then. The archive's lint reads it where it's there: looked at first. cl-rp1/507#3. _Needs first:_ slice-023b. **Taken by slice-023b1,** at the same word of devalbo's: a bfg check is worked through as it comes over, and not left here.

270. **Closed by slice-023b1, 2026-12-29:** the rule is on. **bfg lets no `switch` that lists every case have a `default` as well.** Its `typescript/switch-exhaustiveness-check` has `allowDefaultCaseForExhaustiveSwitch: false`; dalbo has the rule at oxlint's defaults. cl-rv1/490, 2026-12-24 (UTC). **Put right the same day:** this said dalbo lets a `default` hide a missing case; tried, it doesn't, that fails already. One `default` in `packages/` would go, in `src/recording/marks.ts`. **Taken by slice-023b1** (devalbo, 2026-12-24: "i remember adding it to bfg and i'd be good with it being kept/added here").

271. **dalbo runs bfg-mono-repo's process tooling, so bfg can drop its own.** devalbo, 2026-12-24 (UTC): "has dalbo taken over most of the maintenance and checks tooling that bfg monorepo uses?"; bfg's clanker-1 answered, in [bfg-tooling.md](bfg-tooling.md), with where dalbo stands beside it. **What hurts most to lose,** in its order: `candidate`, the load lock, `hand-off` and `review`, `e2e --expect`, and `merge:check --quick`. **Not covered by a slice or an item before this:** a repo's own check command and dailies parts given to dalbo; a candidate's second try that runs only what failed; an approval carried across a head whose code hasn't changed; `release`; and a run of both side by side. **For slice-003c's design:** the guarantees it lists under 5, 3, and the by-hand work under 4, trial merges first. **Not to copy:** its merge risk rating, which rates nearly everything high; its live status; and its check that a doc's copied lists agree.
     _Needs first:_ slices 045b, 002e, 003b and 003c.

272. **Closed 2026-12-29: they stay in** (ask 258). What runs before a hand-off is agreed slice by slice, item 396. **Property tests out of `pnpm check`, and kept in `pnpm check:all` and the daily.** cl-ops1/430, 2026-12-24 (UTC), sent with devalbo's "yes, send suggestion to albo1"; designed in the plan set aside as slice-038d (`slices/slice-038/038d-limits-and-levels.plan-draft.md`, Design 3 to 5, with cl-vk7/457's words for `pnpm quick`). It makes a builder's check shorter; a fault only they find is met at the candidate. _Needs first:_ slice-031h's numbers, then devalbo's word.

273. ~~**Each closed set is written once, and `closed-sets-spelled-once` goes in `pnpm check`.**~~ **Taken by slice-023e1** (`slices/slice-023e/023e1-sets-once.plan-draft.md`), at devalbo's word: "we should work through it while we're bring over the checks functionality".

274. **Closed by slices 031h and 031h2, 2026-12-29:** `~/.dalbo/machine/`. **What every project on a machine shares is in one folder, `~/.dalbo/machine/`.** devalbo, 2026-12-24: "across multiple projects, we might need a shared .dalbo folder for different projects/dalbo for some of these shared locks/resource counts". slice-031h makes it, for the workers' pool. **To go in it after:** the turns, one whole check at a time; the file that says a candidate's check is running, `check-estimates/candidate-running-by-cl-ops1.txt` now, by hand; and bfg-mono-repo's own lock, if it joins. **Not in it:** anything to be kept, since each project's store has that, in `~/.local/share/dalbo/<repo-id>/`. **To say, when it's asked:** whether the stores move under `~/.dalbo/` too, so dalbo has one place on a machine. _Needs first:_ slice-031h.

275. **The message scenarios' set-up is made once a run, and copied.** cl-rp1/521, 2026-12-24 (UTC), devalbo of our two hours of scenarios: "tests end and this is a good reason to investigate performance". "The store holds these messages" (`sliksSteps.ts:84`) starts dalbo three times for each scenario, before the scenario's own: `init`, an export, and an import with the messages in. The eight features on messages are 59% of the 7,792 s of scenarios in the last candidate's `pnpm check`. **The mend:** each set of messages made once a run for each store, and its folder copied for each scenario, with no scenario's words changed. **What it saves is a guess, a quarter to a third of the scenarios' time;** one feature tried by hand first would say. devalbo again, of slice-031h: "we can still review tests and check processes for ways to make them perform better"; the scenarios are 10 m 52 s of the 11 m 11 s of slice-023c's last whole check (cl-ops1/472). **Beside it:** item 252, and slice-045c, the scenarios on the built dalbo, which starts about a third sooner. _Needs first:_ nothing; best measured after slice-031h.

276. **`dalbo config` shows `check-workers.json` too.** From devalbo's word on slice-031h, 2026-12-24: "have a workspace config for worker count thresholds". The file is at the root, with the code, since tests read it with no dalbo and no `records` there; slice-043's `dalbo config` lists every setting of the workspace, so this file's two are shown there, with where they're from. _Needs first:_ slices 031h and 043.

277. **`config.json` made or written over by an interview in the terminal, offered by `dalbo init`.** devalbo, 2026-12-24: "a dalbo init flag or type of command should probably offer to create/overwrite config via CLI menu interview"; and of slice-043, 2026-12-23: "at some point, dalbo config can give a way to edit itself via CLI". **`init` asks already,** which store, where there's a terminal (`commands/store/init/asked.ts`); this is the rest of the settings. **Suggested by cl-albo1, for its design:**
     - **One interview, two ways in:** `dalbo config interview`, whenever it's wanted, for all or one section; and `dalbo init` offers it at its end, for a new repo.
     - **It asks from slice-043's own list of settings:** each one's two lines, what's shipped and what's there now, Enter keeping it. So a setting added later is asked about with nothing more to write.
     - **Nothing is written till the end:** the whole change is shown, then a yes. The file there is copied first, right or wrong, so an overwrite can be undone, and what's written is held to the same shapes, so the interview can't make a wrong file.
     - **A wrong file is where it helps most:** it starts from the settings that can be read, and asks for the rest.
     - **Only for a person, in a terminal.** Where there's none, it's refused and says to edit the file; a clanker gets no menu.
       _Asked at its design:_ which settings a new repo is asked at all, since most are right as shipped; and whether `check-workers.json` and `~/.dalbo/settings.json` are asked about there too. _Needs first:_ slice-043. Best beside slice-002e, whose install is where a new repo meets it.

278. **Each day's measurements have a shape that's checked, and are dalbo's own records.** From devalbo's questions, 2026-12-24: "where do these measurements get stored?" and "are the records structured?". **Today:** the dailies' `runs.json` is JSON, with the commit, the machine, its load, each command and what it measured, and `check-values.md` is made from every day's. **But no schema holds it:** `run-parts.py` writes it and `check-values.py` reads it, by names that must match by hand, and it's a file on `records` and not a fact in dalbo's store. slice-023b's change of command changed what part 8 measures, and the seven smells' numbers run on only because cl-ops1 kept them apart by hand. **Wanted, for item 45's design:** a zod shape for a measurement (what, how many, of which rule and folder, at which commit, by which version of the tool), read back through it, and kept as a fact, so `dalbo` can show a trend. **The shape, and reading it back, are slice-023h's** (`slices/slice-023h/`), for every checker; what's left here is keeping them as facts in dalbo's store. _With:_ item 45, `dalbo daily`.

279. **Closed by slice-047c, 2026-12-29:** each of its finds, or the slice it went to. **What the review of every checker found** (and item 288, a name defined twice, which goes in the same slice) (devalbo, 2026-12-24: "do a review of all checkers we have"), in `slices/slice-023h/checkers.md`. To be a slice right away and not left here, once devalbo says: a root `typecheck` and `lint` for `oxlint.config.ts`, `oxlint.dailies.config.ts` and `vitest.config.ts`, which no task compiles or lints; **`pnpm tests:list` in `pnpm check`,** since slice-039 brought a brand's name defined twice that kept every stress case from loading, and four landings passed with it (cl-ops1/489, cl-rv1/535); `check:times` and `check:exceptions` out, since they run the archive's dalbo; `stylelint`, its two configs and `postcss-html` out, with nothing for them to read. And bfg's `tests-kept`, `one-version-each` and `workspace-links`, to be placed.

280. **Run histories, in dalbo's commands and its store.** devalbo, 2026-12-24, as the checkers' typed results were designed: "we might need to add the concept of run histories to our commands/store". **Today:** `commandRan` keeps each `dalbo` command that's run, and nothing keeps a check's: moon has its last run alone, in its cache, and the dailies' are files. **Wanted, to be designed:** a run as a record: which check, at which commit, by whom, on which machine, begun and ended, its verdict, whether it was run or taken from a cache, and its typed result (slice-023h's `CheckResult`); and reads over them: the last runs of a check, what a count did over them, how long each took, which failed and then passed with nothing changed. **To settle:** every run or only named ones (`candidate`, `full-check`, `daily`, `stress`); how a run that has no dalbo in it, `pnpm check`, gets recorded; how long they're kept; and whether results go in the store: files in `historic/` for now, by slice-023h (devalbo, the same day: "all run/dailies data should be stored in a "historic" section of the proejct filesystem, with putting it in a store under consideration"). **The guide names it already:** the concept "check run", and `dalbo check`, `runs` and `outcome` in the catalog; **slice-003a4 has it designed** (`docs/guide/data/runs.md`): each check a stage of a run, with its time, whether it was cached, and how it ended. What's new is the typed result on each stage, and the reads across runs. So it's slice-003a4 brought up to date, and not a design afresh. _With:_ items 45 and 278, which it takes in; slice-003b, whose reviews name a run.

281. **Closed by slice-033c, 2026-12-29:** a poll reads before it takes the lock. **A poll can hold the store for half a minute on a busy machine.** Met 2026-12-24 at 06:05 UTC: cl-vk7's poll held it for 31,961 ms, by `dalbo usage --locks`, the longest of 998 since 2026-12-21, whose median is 2,627 ms; the load was 125, a candidate's check and another both starting. A `slice add` waited its 10 s and was refused. **Not known:** what in the poll took it, the seen marks written to three stores or the pages after. **Wanted:** a poll that reads and renders before it takes the lock, and holds it for its marks alone. slice-031h eases the load and doesn't change the hold. devalbo asked: "how long does ops1 need for what it was doing that the store is staying locked?"

282. **Whole folders a tool leaves out are on an approved list too.** From slice-040, Design 7, as it landed, 2026-12-24: `ignorePatterns` in `oxlint.config.ts` and `.oxfmtignore` each leave folders out, and `switched-off-checks` doesn't count them. **Ends its wait:** the next folder added to either, or the slice of item 279, whichever is first.

283. **Closed by slice-040b, 2026-12-30.** **A test that skips itself as it runs is on an approved list too.** **It's slice-040b now (2026-12-30), another way: its run fails unless it was to be left out, and there's no list.** From slice-040, Design 7, as it landed, 2026-12-24: `context.skip()`, as our store steps do, isn't seen by a check that reads the code before it runs. **Ends its wait:** the reports of a whole run saying which tests were skipped and why, in `pnpm check:all`.

284. **A subslice whose parent has landed starts on `main`.** **Now slice-059a's:** devalbo, 2026-12-29, prefers `main` merged in as the start's first action, which comes to the same (`slices/slice-059a/idea.md`, ask 265). Met 2026-12-24, starting slice-040a: `slice start` holds a subslice to its parent's recorded branch, though slice-040 was `landed-on-main`, and `--onto main` is refused, `ONTO_INVALID`. Worked round by starting on slice-040's branch and merging `main` in. **Wanted:** where the parent's state is `landed-on-main`, its subslice starts on `main`. _With:_ slice-044, `slice start` in one go. **Again on 2026-12-27,** the fourth, slice-023c1 (`asked-and-run.md`, 92), and devalbo: "should the command be changed based on slice type or something?"; "or does the command need to be aware of slice/subslice/parents?" It knows the parent and its branch, and not that the branch has landed. **The rule, for all of them:** no parent, one never started, or one whose branch is all on `main`: from `main`. One still being built: from its branch, with `main` merged in (item 321). It says which, and why. `--onto` is then only for a branch dalbo has no record of.

285. **`/dalbo` runs the built dalbo, once there is one.** devalbo, 2026-12-24: "i think i'd also like the clanker /dalbo command to leverage the built/under test version of dalbo when we get that packaged up/available". **Today:** `/dalbo` runs `pnpm dalbo`, `main`'s source, and slice-045b leaves that as it is (its Design 13). **Wanted, cl-albo1's proposal:** once slice-045b's build and slice-002e's install are in, `/dalbo` runs the build of `main`'s newest landing that passed its real-project tests, and says which: its commit. So clankers use every day what another repo would install, and a fault in the build is met here first. It started about a third sooner than the source when tried. **On the shared store, a landed build alone,** which `build.json` lets dalbo hold to; one from a branch, still under test, is for a throwaway store, and `/dalbo` would have to be told to use it. **To settle:** what makes the new build after each push; what `/dalbo` does where the build is missing or older than `main`, falling back to the source and saying so; and whether `pnpm dalbo` stays on the source. _Needs:_ slices 045b and 002e's first part. _With:_ `/ask-dalbo`; `.claude/commands/dalbo.md` and `AGENTS.md` change with it. **The skills walk through it too** (devalbo, the same day: "and the skill would have to walk through this process as well"): `/dalbo`'s, step by step, which build there is, what commit it's of, whether it passed, and what to do where it's missing, old or refused; and `dalbo-init`'s, for another repo: installing by git address, the line that lets that commit build itself, `init`, a first command, and how to update. Each is tried by following it as written, by somebody who didn't write it. In the same slices as what they describe: `dalbo-init`'s with slice-002e's first part, `/dalbo`'s with this item.

286. **`packages/vitest-preset`'s README says what a new config file needs in `knip.jsonc`.** From slice-023b's retro, cl-rv1's, by cl-rp1/555: a config given to a tool by its path looks unused to knip, and slice-023b found that out from the daily's list. A line there: name it under `ignoreIssues`, with why. **Ends its wait:** the next change to that README, or slice-023c1, which clears the list.

287. **Every check runs in any project that uses dalbo.** devalbo, 2026-12-24: "btw, is it clear that i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage?" **It wasn't:** the concepts say dalbo ships its checks and a repo turns them on, and no plan of slice-023's or slice-040's says it. **Tried the same day on a made-up project of one package:** six of seven checks took its folder and stopped at once: five for want of an approved list, which nothing but `code-smells` can make, and `package-rules` on our own packages' names, written in its code; the seventh, `commit-messages`, had no commit to read. And slice-045b's build has `packages/dalbo` alone, so none of them would be installed. **Wanted, a slice once slice-023h and slice-002e's first part are in,** cl-albo1's to draft:

- **A command for each,** `dalbo check <name>`, in what's installed; slice-023h's one list of checkers is the list.
- **dalbo has opinions, and a repo takes them or doesn't** (devalbo, 2026-12-24: "i'm ok with pushing our opinions onto other repos/projects, it's up to them to take them... but we can also try to accommodate multiple styles (e.g. different store options)"). As cl-albo1 reads it, for each check's design:
  - **One way is shipped,** and works with nothing set: moon, one shared TypeScript file, the rules as dalbo has them.
  - **A repo turns a check on or leaves it off,** and one that's off says so.
  - **Another style is let in where a real repo needs it,** as a setting or behind an interface, as the three stores are behind one; not guessed at beforehand.
- **slice-023f is the first built so from the start** (devalbo, 2026-12-24: "23f also needs to work for projects/non-dalbo repos, not just this one"): what's one repo's is in `config-conventions.json`, and it's tried on bfg's own files.
- **What's this repo's in its own settings,** not in a check's code: `package-rules`' table, the fences, which folders are read.
- **A first list made for a repo that has none,** `--today`, as `code-smells` does, so a project with thousands starts where it is and only goes down.
- **A repo turns on the ones it wants,** in its config; one that's off says so.
- **The tools they run,** `oxlint`, `knip`, `linkinator` and `oxc-parser`: whose version, the project's own or dalbo's, is to be settled, each a dependency for devalbo to approve.
- **Held by the install test after each push:** each check run in its made-up project, passing on clean code and failing on a planted fault.
  - **bfg-mono-repo is the first to use them, in place of its own** (devalbo, the same day: "e.g. i want bfg to be able to use the checks as defined in here to replace the checks implemented in its repo (though these are hugely based on those)"). **So it's done when bfg can take its own out:** each check here is run beside bfg's on the same commit of bfg's, and finds the same places; each difference is one we chose, written down with why, or is mended here. bfg's approved lists are read as they are, or carried over by a command, never by hand, with no count raised. **bfg changes from turbo to moon** (devalbo, the same day: "i'm ok with converting bfg to use moon instead of turbo"), by item 296, so the checks need start by moon alone. bfg's checks of its games stay bfg's. What bfg's own have that ours lack is found before the design, from [bfg-tooling.md](bfg-tooling.md): `tests-kept` is one (item 279).
    _With:_ item 271, bfg's takeover, and slice-003a4's `dalbo check`, which records a run of them.

288. **Closed by slice-047c, 2026-12-29:** `brand-names`. **A check fails where one brand's name is defined in two places.** devalbo, 2026-12-24, from slices 040 and 023g's retros: "yes, avoid duplicate definitions with the check" (cl-rp1/562). It's what slice-039's `ExitCode` did, and no stress case loaded for four landings. **It reads every `defaultBranded("<Name>", …)` in `packages/`,** source, tests and stress cases, and names both places. `pnpm tests:list` finds one only where both files load together. **There are three today,** of 220 names, by a rough search at `3912aa0c`: `DependencyRange` (`packages/limits` and a test of `dalbo`'s), `PackageFolder` (`packages/limits` and `packages/vitest-preset`) and `FileText` (`packages/facts` and `packages/vitest-preset`). None is known to load with its twin. **Built in item 279's slice,** with the three cleared in it.

289. **A view that stays in place and keeps itself up to date: `--watch`.** **Now slice-046,** with items 101, 109, 209 and 247 (devalbo, the same day: "make those views/dashbaords a slice with subslices"): [the outline](slices/slice-046/plan-draft.md). devalbo, 2026-12-24: "could we make a view stay in place and update itselves on a refresh (at least for some views) like a primitive dashboard?" **cl-albo1's proposal, to be settled in its design:**

- **`dalbo view roadmap --watch`,** the word the catalog has already for `runs` and `candidate show`. For a person, in a terminal: elsewhere it's refused, so no clanker is left waiting on one that never ends.
- **Drawn over itself,** in the terminal's own second screen, so what was there is back when it's stopped, by `q` or Ctrl-C. Terminal codes alone, no library. Cut to the window's height, saying how many rows more.
- **When it looks again:** every few seconds, a setting in `config.json` (slice-043). It says when it last looked, and marks what changed since. `view roadmap` takes about 1.3 s in all today, so one process stays open and doesn't start again each time.
- **It holds no lock while it waits,** and is kept as one run in `commandRan`, not one a look.
- **Which views first:** `roadmap`, then `clankers`, `designqueue` and `buildqueue` once dalbo has them, as those are read from files by hand today. **A dashboard is several of them on one screen,** after that.
  _With:_ slice-042c, `dalbo monitors`, one live screen stopped by a key: the two share the screen's code, whichever is first builds it. Item 101, the views.

290. **A slice's history, from idea to landing.**

devalbo, 2026-12-24: "a nice report to have would be to trace a slice's idea to plan to design to build to landing history".

- **What it'd show:** one slice, a line a step, in order: the idea and whose words it came from, its backlog item, the interview, the plan, each design and who agreed to it, devalbo's approval, the start, the build's commits, the reviews, the candidate, the land, the retro. Each with when, who, how long since the step before, and where to read it.
- **What dalbo's rows have today:** added, owner, started, each state and landed, with times and who. slice-031g's: added 13:14 UTC on 2026-12-23, started 22:38, landed 03:50 the next day. Its messages too, where each names its slice.
- **What only documents have:** the idea, the interview, the design's versions, the approval, the reviews. So the first half would be read from the slice's folder, or be a gap that's shown as one, never guessed. Approvals become rows with slice-002c, and hand-offs with slice-035.
- **What it's good for:** where a slice waited, and on whom, which a retro works out by hand now.
  _With:_ item 44, `slice show`, which is a slice as it stands; slice-046, whose views it'd be one of; item 101.

291. **A message about several slices: `--about` more than once.** cl-ops1, 2026-12-24 (cl-ops1/548): `--about` takes one, and a lander's messages are often about several, so those name none.

- **What it'd change:** `sliks tx --about` given again for each slice, and a highlight a slice. `view clankers` would show each.
  _With:_ slice-035, whose entries name what each is about: looked at again when that's picked up, as it may need no more than that.

292. **Closed by slice-047b, 2026-12-29:** stages. **A check in stages, as bfg's: what reads the source first, then the tests.** **Now slice-047,** with items 279, 288, 282, 232 and 241: [the outline](slices/slice-047/plan-draft.md). devalbo, 2026-12-24: "i believe we did have different phases in bfg monorepo". They're there, and slice-031h took bfg's pool without them; nothing here said so till now.

- **bfg's,** its slice-281, by reading at `7ce6e0de0` (`docs/plans/slice-281-282-how-a-run-runs.md`): 1, what reads the source alone (typecheck, lint, format, smells, lists), always run to the end, all reporting; 2, builds and the tests, only if 1 passed; 3, the browser tests, only if 2 did. `--quick` has two. A stage not run is said as skipped, with why, never as passed. Its reason: a `--quick` failed its lint, then ran eight minutes of suites on a head nobody could hand off.
- **Here:** `pnpm check` is one `moon run` of 17 kinds of task, with no order between them.
- **What it'd give:** a lint or a type that's wrong is known before the long suites take any workers, and they never do. Which of bfg's stages fit, and whether `pnpm quick`, `check:all` and `daily` have them, is for its design.
- **Workers between tasks are another thing, and bfg does the opposite of letting go:** its full check keeps up to 8 slots between its tasks for its own next ones (`keeper.ts`, its slice-325; the user, 2026-12-07: "Keep what it used, capped (Recommended)"). slice-031h left that out, since each suite here gives all of its back.
- **A suite growing as it runs was looked at there and rejected:** Vitest 5.0.5 takes `maxWorkers` once, as a run's files start. Splitting a heaviest suite in parts, each claiming afresh, would do it: looked at once slice-046f's log shows how often one starts small and stays small with workers free.
  _With:_ slice-031h1; items 279 and 288, on what `pnpm check` runs; slice-046f.

293. **One command that drives the whole daily,** item 45's `dalbo daily`, asked for again by devalbo, 2026-12-24, to cl-ops1: "yeah, we need a "dailies" top level script that drive everything, even if it needs to call out to clankers because tools can't do the step... but the process itself should be under version control". And: "we should be logging dailies results and outcomes, even if they don't go well"; "logging is key".

- **What it'd be,** from cl-ops1/552 and 554: the steps a list on `main`, each with its number, what it's for, who does it, and what it leaves behind; three kinds, a tool's, a clanker's and devalbo's; its state kept, so it can be broken off and gone on with; no step left out unsaid; a hand step's answer with a shape, checked; over one commit, in the dailies' own worktree; the last daily's to-dos first; each part logged as it begins and ends, whatever came of it.
- **A first slice, small:** the list, the kinds of step, the state, the log and `daily status`, calling the scripts there are. Then the scripts move to `main` a few at a time, with tests.
- **For its design:** whether a landing's steps are the same thing, a list of steps, some a tool's and some a person's. slice-034's net is the general one; this may be the plain list it starts from.
  _With:_ item 45; slices 023h, 034 and 046g.

294. **Closed by slice-051, 2026-12-29:** by `pnpm imports:by-name`. **The imports' smells cleared by a codemod, all at once.** cl-ops1/560, 2026-12-24, for devalbo's "we need a smells routine like we have for types to reduce their count each day".

- **Why:** of slice-023a's 10,163 smells, 5,936 are three kinds, of how a file is imported: `parent-import` 2,517, `deep-import` 1,791 and `folder-reach` 1,628. By 20 files a day that's months.
- **Counted, 2026-12-27:** a script can rewrite 2,191 of 2,338 (`slices/smells-to-zero/imports.idea.md`), and its files may keep their plain types (devalbo: "yes", ask 113).
- **Not tried, as first written:** how much of `parent-import` a script does with `#src/…` and `#tests/…`; what the other two need, which may be a change to what a folder shares and not to a line.
- **devalbo's word first:** it edits most files, 556 of them on the list of plain types, and an edited file comes down to none.
- **When:** with no other slice being built, or it conflicts with them all.
  _With:_ slice-023a; the codemods of bfg's.

295. **What a question holds up, in the store.** devalbo, 2026-12-24, shown slice-046b's list with each question's `Blocks` line in its own words: "the data in the blocks line should get into the store at some point, right?" Yes: item 63 makes each ask a row, and has nowhere for this.

- **Two things, kept apart,** since one line mixes them today: `cl-albo1/98` says "its start, after slices 043 and 035", which holds up slice-042a and waits for the other two.
  - **Holds up:** each a slice, a step of one, a backlog item or another ask, by its id; none is said so, and never left out.
  - **Waits for:** the same kinds, what has to come first before it's worth answering.
- **And the asker's own words** beside them, for what has no id.
- **What it gives:** the asks in order of how much each holds up; a slice says which question it waits on (slice-020's `why a slice can't start`); an ask whose slice has landed is shown as one to close; and the net has it as a token (slice-034).
- **Till then** slice-046b reads the files, in the asker's words, and the form has a line for each of the two, so the files can be carried into rows.
  _With:_ items 63 and 109; slices 020, 034 and 046b.

296. **A repo with turbo, or scripts alone, changes to moon with little work.** devalbo, 2026-12-24, of slice-023f working in repos that aren't dalbo's: "i'm ok with converting bfg to use moon instead of turbo"; "it just shouldn't be hard for it to do the conversion"; "assuming they already have tests/checks in place". bfg-mono-repo is the first: it has turbo, and its checks are scripts in each `package.json`.

- **Taken as given:** the repo has its tests and checks, and they pass. This changes what starts them, and not what they do.
- **Wanted: a command that writes moon's files from what's there,** `turbo.json`'s tasks, what each waits for, reads and writes, and the scripts. It says each thing it couldn't carry over, and changes nothing till told.
- **How it's known to be right:** both are run on the same commit, and each check runs in the same packages with the same command and the same result. turbo's files go only after that, in a commit of their own.
- **moon has a start on it,** by its docs, not tried: an extension, `migrate-turborepo`, that turns the root's `turbo.json` and each package's into moon's files, its tasks running the `package.json` scripts through pnpm.
- **To find out first:** what that leaves out, and what it does with one definition where bfg has a script in each package; a trial on a copy of bfg's tree, in a scratch folder.
- **What bfg has that needs a look:** scripts that differ by package, as those with `vite.config.ts` or Astro's files; how its stages are run, which slice-047 brings here; and its results shared between worktrees.
- **Where it goes:** a step of `dalbo init` (item 42) for a repo underway, before bfg's checks are replaced by dalbo's (item 287).
  _With:_ items 42, 271 and 287; slices 002e, 023f and 047.

297. **One plain description of a repo, that every check reads.** devalbo, 2026-12-24, of checks that work in repos of several styles, after "this is what interfaces are for": "so maybe we need some kind of cache concept to normalize stuff to". As cl-albo1 reads it, not settled with devalbo:

- **Each style is read once, by its own reader,** behind an interface, into one shape: the packages and their folders, what each depends on, its TypeScript settings, its tasks, its tests and its approved lists. moon's reader is the first for tasks, pnpm's for packages.
- **A check reads that shape alone,** so it never knows which style the repo has. Another style is another reader, and no check changes.
- **Kept on disk only as a cache:** by the hashes of the files it was read from, made again when one changes, and safe to delete. The repo's own files stay the record.
- **To find out first:** how long reading a repo takes, here and on a copy of bfg's. If it's quick, it's made afresh each run and nothing is kept.
- **It starts from slice-023f's:** `WorkspaceFolders` and `PackageTask` are two parts of that shape. They move to a package of their own when a second check needs them.
  _With:_ item 287, before its checks are fitted for other repos; slices 023f and 047a; item 296, whose conversion could read turbo's into the same shape.

298. **turbo and moon side by side in this repo, longer term.** devalbo, 2026-12-24, after items 296 and 297: "so, longer term, maybe we need to be able to get turbo and moon to co-exist in here". Not designed; cl-albo1's first thoughts:

- **What it gives:** slice-023f's `TaskRunner` has a second real runner, so it's known to fit more than moon; and item 296's conversion is tried here before it's tried on bfg's.
- **The tasks are written once.** Two hand-kept sets would drift apart. moon's files stay the ones written by hand, and turbo's are made from the one description (item 297), with a check that they're up to date.
- **moon stays what `pnpm check` runs.** turbo is run beside it now and then, as in the daily, and the two have to run the same checks in the same packages with the same results.
- **Each has its own cache,** so neither takes a pass from the other; and both have to keep to the shared workers (slice-031h2).
- **First, smaller:** a made-up repo with turbo among the tests, which needs nothing in this one.
- **turbo is a new dependency,** its version for devalbo to approve.
  _Needs first:_ slice-023f and item 297. _With:_ item 296.

299. ~~**`dalbo view conflicts`: branches tried on each other too.**~~ **Now slice-048a,** drafted: [its plan](slices/slice-048a/plan-draft.md) (devalbo, 2026-12-24: "the extra stuff can be a subslice if you can work out all the data needs and dependencies").

300. **The order to merge in, worked out.** devalbo, 2026-12-24: "if we're doing this right, the logic from the merge conflict detector can be used as is in a merge order figurer outer/optimizer in future slices". It takes `MergesTriedOf` from slice-048a as it is. **Not soon:** devalbo, later that day: "ops1 can resolve conflicts... we shouldn't overconcern about preventing conflicts, more about detecting them early so they can be resolved".

- **What order changes, and what it doesn't.** Which branches conflict is the same in any order. What changes is who mends each conflict, how much is mended twice, and who waits. So that's what it would weigh.
- **What it can weigh from the tries:** pairs that conflict, how many files, and which of them a command makes again (the approved lists).
- **What it needs besides:** which branch holds another and so lands after it, one question more of git; and each from its own slice: which are signed and checked (slice-003b); what depends on what, and the roadmap's order; what each would free (item 117).
- **What the pairs can't say:** how a third branch merges once two have. To try a whole order, each merge is made on the one before; `TriedMerges` would need that added, with nothing of what's there changed.
- **It suggests and lands nothing;** cl-ops1 decides. Orders are few enough to weigh every one up to about eight slices.
  _Needs first:_ slice-048a. _With:_ slices 003c and 046g; item 117.

301. **The readonly rule on code that walks a syntax tree.** cl-vk7/501 and cl-rp1/592, 2026-12-24. The rule finds 117 places in `packages/lint/src/plugins/`, each a node of oxlint's or oxc-parser's tree, or something that holds one: those libraries declare them writable. Letting their types by, by name, didn't clear it, since a union with one is still refused. **So the dailies can't clear `packages/lint/src`** (part 28), and leave it out till this is settled. **To try:** a readonly view of a node, made once, that the plugins take; or the rule off for that folder alone, with devalbo's word. _With:_ slices 023d and 040a.

302. **A slice's branch starts with its contract as approved.** `slice start` brings the plan; the contract is whatever `main` has from the last archive, or nothing. slice-044 began with its first version, and its builder saw (cl-vk7/503#2, 2026-12-24). **Till then** the start's block copies the contract's files from `records`, and they're in the plan's commit. **Wanted:** `slice start` does it, beside the plan. _With:_ slices 044 and 002c, whose parts are recorded at their blobs.

303. **A slice's starts: design, build and landing, a review of each, and the closeout.** devalbo, 2026-12-24: "we might need 2 concepts of start at this point... design start and build start"; "maybe landing start as well"; "can you think of other high level "start points""; "maybe design review and landing review?". Today `slice start` is the build's alone, and the others leave no row. **What makes one a start:** somebody new takes the slice on, there's a moment it begins, and it ends by handing on. **What each might be,** cl-albo1's go at it, not decided:

     | Start          | Begins when                          | Taken on by                           | Ends with                                           |
     | -------------- | ------------------------------------ | ------------------------------------- | --------------------------------------------------- |
     | design         | it's taken off the backlog           | the planner                           | a plan and contract, held still for its readers     |
     | design review  | the design is handed to its readers  | each reader, none of them its writer  | their yeses, then devalbo's approval                |
     | build          | the design is approved               | the builder, named by the coordinator | a head handed off, its checks passed                |
     | build review   | the build is handed off              | a reviewer who isn't the builder      | signed off for landing, or sent back                |
     | landing        | the build is signed off              | the build coordinator                 | a candidate made and checked, its commands written  |
     | landing review | the candidate and commands are ready | a reader who isn't who wrote them     | devalbo's go, then the land                         |
     | closeout       | it's on `main`                       | whoever writes the closeout           | the retro, the docs that were held, folders cleared |

     **The same in all:** each goes from `main` as it is that minute, and is a row, so both how long the work took and how long it waited for a reader can be read. **Sent back** is the earlier start again, with why, and is counted. **Not a slice's starts:** a daily and a release, which could take the same form later; the idea, which `slice add` marks; and a build's two halves and reconciling, which are parts of it.

     **Drawn as state machines,** devalbo's word the same day ("really need to think of these as state machines/workflow diagrams via mermaid"): [starts.md](slices/slice-034/starts.md), which goes further than this table: a start puts a slice in a stage, and a pick-up is another move.

     **An owner for each phase, and an idea phase before design** (devalbo, 2026-12-26: "maybe we need the concept of an owner for each phase of a slice"; then "before design, we might need "idea phase", where we start to define when the slice is complete... answer the question "what's the definition of done?""). **In the guide since 2026-12-26, by hand,** at devalbo's word ("and if we need to update process docs and diagrams, do it"): planning 0, the stages' drawing, and the roles. What dalbo would keep of it isn't designed:

     - **Five phases:** idea, design, build, landing, closeout. The idea's answers one question, what's the definition of done, in a few lines anybody can read: what somebody can do then that they can't now, how we'd see it, and what it isn't. It ends when devalbo agrees to that, and the slice then waits in the backlog, or its design starts.
     - **devalbo owns the idea phase, and cl-albo1 helps administer and track it** (devalbo, 2026-12-26: "and me, devalbo, i owns the idea phase, but you help me administer and track it"). So the definition is devalbo's: cl-albo1 drafts it from their words, asks what's missing, keeps the list of ideas with where each stands, and brings each one ready to be agreed to. It never agrees to one for them.
     - **The definition of done is kept as agreed, and each later phase answers to it:** the design turns it into the plan's "Done when", each box checkable; the build's reviewer signs against those; and the closeout goes back to the definition itself and says whether it's so. A change to it is devalbo's.
     - **An owner is named as its phase starts, and never earlier** (devalbo, the same day: "we shouldn't be assigning ANYTHING until design is complete"). They answer for that phase being finished, and needn't do its work. Those before stay on record, with when.
     - **Today's one owner a slice,** and the roles page's "Every slice and subslice has one", change with it. Item 314 is part of this, and slice-037's ideas are where an idea phase begins.

     **To settle:** the words typed; whether each is a state too, beside `building`, or its row is enough; whether a small slice may skip a landing review, devalbo's go being one already. slice-044 is the build's start as it is, and isn't held for this. _With:_ slices 044, 003b (the hand-off), 003c (the candidate), 046 (the queues' view), and the petri nets.

304. **`naked-types` doesn't see a plain string borrowed from a library's function,** as `Parameters<typeof basename>[0]` or `ReturnType<typeof join>`. cl-rp1/596, 2026-12-24, from cl-rv1's notes on slice-045b: they wrote both, and cl-ops1 found one by reading. `packages`' source has 39 lines with either form, most of them likely fine. **So it looks at the type itself, and not the words:** whether what's borrowed comes to a plain `string` or `number`. Till then a review looks for it. _With:_ slices 038b and 038d.

305. **Closed by slice-062, 2026-12-29:** a good store is never called broken because it was being written. **A good store read as malformed.** cl-rv1/624, 2026-12-24: `readMigrations` gave `database disk image is malformed` for a good store in "reads beside a process that writes, checkpoints, closes and opens without pause", `migrations.test.ts`, twice; then 0 of 12, on their branch and `main`, and three whole unit runs passed. SQLite's malformed (11) isn't in `MOMENTARY`, so it's believed at the first try. **A real command beside a busy store could so call a good store unreadable.** Not known: why SQLite says it. **Wanted:** first a trial that makes it happen on purpose, and says what it's a sign of; then what's done, which may be a second look at the same bytes before it's believed, and never a set number of tries that would hide a store that's really broken. _With:_ slice-033's reading, and slice-031h2, whose record is read beside its writers too. **Its cause is found, and made to happen (cl-ops1/1017, 2026-12-28):** `tryList` compares the files' stamps only where the read gave a list, so an error from a read whose file changed under it is believed at once. On `main` since 2026-12-22. It's slice-062, ahead of slice-061.

306. **`dalbo candidate build` makes the candidate from the head that was signed off,** and says so where the branch has moved past it. cl-rp1/602, 2026-12-24: slice-045b was signed at 16:34 UTC and went round again for two later commits, till devalbo said "land 45 b" at 17:33. slice-003b's hand-off already says where a branch has moved on; this is the other half. _With:_ slice-003c's first part.

307. **`pnpm quick` runs the tests a new command breaks.** cl-rp1/613, 2026-12-24: slice-048 lost two candidates, one to ROAD-06 in `view.feature` and one to `commandsRecorded.test.ts`, and `quick` has neither. ROAD-06 isn't tagged for it, and `quick` runs no integration tests. **Wanted:** ROAD-06 tagged `quick+`; and the second in `quick` too, where a command was added or changed. It's R1, which runs every command one by one: 37.1 s with a load of 68 (cl-rv1/635), so it's timed on a quiet computer first, and cut by command if it's long. Till then the plan names both, by hand. _With:_ slice-031h2, which has R1 tell of each command.

308. **Why a test is there, as a closed list beside its type and its phase.** devalbo, 2026-12-24: "hopefully we have an enum that covers all different test types to be able to define the universe of what "type" covers for different test reasons/cases/levels". **There today,** in `tags.contract.ts`: its type, or level, `testTypeSchema` (unit, property, seams, integration, e2e, stress), from its folder or a tag; and when it first runs, `testPhaseSchema`. **Not there:** the reason, as what a command promises, a fault that was found and mustn't come back, a thing misused (bfg's misbehavior tests, slice-250), a limit held. **To settle with devalbo first:** the words, a few; and what it's for, since a tag nobody asks anything of isn't kept right. _With:_ slice-047's `tests-kept`, which counts by type, and slice-047a.

309. **After a merge, run what it's likeliest to break, and make the approved lists again by a command.** cl-ops1/721, 2026-12-24, asked what conflicts had cost: the conflicts took minutes, and merges with nothing to show took the time. slice-031h into slice-023a raised 185 smells in 21 rows, a whole check of 12 minutes and devalbo's approval; slice-031g into slice-023c stopped knip; slice-048's candidate failed twice, on older tests that a new view breaks. **Wanted, two parts:** (1) once `main` is merged in, conflict or not, the lists' checks, the feature file of each command touched and the integration tests likeliest to fail, which `pnpm quick` may do much of already: cl-ops1 tried it on slice-044's merge, 2026-12-26: 8 m 11 s, most of it the slice's own new tests on every store, and it left out the integration suite and 556 scenarios, where both of slice-048's failures were. So cl-ops1 would try the unit tests, the static checks, the whole integration suite (173 s on 2026-12-24) and the features of each command touched, on one store: four to five minutes, an estimate. How a command touched is told from the files changed is what's to design (cl-ops1/730); (2) `code-smells.approved.json`, `naked-types.approved.json`, `dev-checks.json` and the lockfile made again by one command as part of a merge, and never by hand: they were in 17 of the 35 conflicts since 2026-12-20. **A row that rises is still devalbo's.** _With:_ item 307, slice-047d (the approved lists alike) and slice-048a.

310. **Three faults in `slice start --in` that no test holds, one refusal that says too little, and one plain number by another name.** cl-rv1/641 and 645, 2026-12-24, from faults planted in slice-044; the code is right in all. Not held as cl-rv1 read them: which commit a start gone on with is from (`foundBefore.ts`); a file git doesn't track in a folder half made, and git's status with its first space gone (both `startLooks.ts`). Two more have had tests since `5974836d` (cl-rv1/651). **And `Ms` in `src/adapters/timings.ts` is `number` by another name** (cl-rv1/651#1). **The refusal:** where the install changes a tracked file and then fails, dalbo says to run it again as typed, and that's refused `FOLDER_TAKEN`; it should name the changed file. _With:_ the next change to `slice start`.

311. **`view clankers`, and `status` with it, reads every message and every run there has ever been, from each store.** cl-rp1/621, 2026-12-25 (UTC): 7.9 s, then 3.9 s twice, on the real store, where `view roadmap` took 1.8 s, then 0.8 s; and it grows with every message. **By `DALBO_TIMINGS` it's mostly the files:** in one run of cl-albo1's, 6.8 s with a load of 55, each list of messages or runs took the JSON store 2 to 2.7 s and SQLite 0.1 s. **Wanted:** what it needs alone, seven days of runs and the messages not seen, asked of the store as that and not picked out after; and a number it's held to. **To settle first:** whether a view may read from one store, the others' agreement looked at some other way: that would help every read, `poll` among them. _With:_ slice-046a, whose `--watch` would run it every few seconds, so this comes before it; and item 281.

312. **[slice-050, 2026-12-27; its parts a, b and c are slices 050a, 050b and 050c.]** **Asks and skeins, one slice.** devalbo, 2026-12-26, through cl-rp1/629: "shouldn't the asker decide if the question was answered?"; "there might be follow up questions or the question might be misinterpreted"; "question threads/back and forths... are they a kind of skein?"; "i think 25 and 63 should turn into subslices as well". **An outline, not a design yet:**

     | Part | What it gives                                                                                                                                                                                                                                                                                         | Waits for                                                 |
     | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
     | a    | `dalbo view questions` reads each ask's mark, and never works out from the words whether it's answered. No mark is open, so a forgotten one shows a question too many and hides none. Those waiting for devalbo first, those waiting for a clanker apart, and what's closed lately with its `Read as` | nothing: each asker's old asks are all marked, 2026-12-26 |
     | b    | skeins, item 25: a reply's skein kept, `dalbo skein <skein>`, a slice added from one                                                                                                                                                                                                                  | slice-035, which gives messages their typed entries       |
     | c    | asks, item 63: each a row, with whose turn it is, what it holds up as rows (item 295), and the skein with all that was said                                                                                                                                                                           | b, designed with it as one                                |

     **An ask isn't a skein: it has one.** The skein keeps what was said, and the ask where it stands. **Settled by devalbo, 2026-12-26:** how far code may read a decision from prose, in the software principles, 20: only as far as it can be sure, saying so, while the information is moved to a firmer form. So an ask firms up by steps, the words, its asker's mark, then a row, each keeping the one before. An ask with no mark may be read from its words where the view says that it was. **To settle with devalbo:** whether what they say in a session is kept as a message, in their exact words, taken down by the clanker they said it to; when an asker waits for a yes to how it read an answer (cl-rp1: for approvals and what's hard to undo, nowhere else). _With:_ slices 035, 042 and 046b, and items 109 and 281.

313. **Settings of a person's own, over the repo's.** devalbo, 2026-12-26, through cl-rp1/636, of themes: "repo should have default theme, but we'll need to carve out ability for individual preferences to override". **cl-rp1's proposal, which cl-albo1 agrees with:** the nearest wins, an option typed, the person's, the repo's, then what's shipped, and `dalbo config` says `yours`; only a setting declared personal can be overridden, theme and layout at first, and never one that changes what dalbo does or records; the file is on the person's machine, outside the repo; a fault in it is said, and the repo's is used; and nothing a clanker reads depends on it. **Not needed for the first themes,** which declare their setting personal from the start. _With:_ slice-046's Design 14, slice-043.

314. **No owner before a design, and a way to take one off.** devalbo, 2026-12-26, of slice-046i, added with `--owner cl-albo1` and no design: "we haven't designed 46i yet, have we? we shouldn't be assigning ANYTHING until design is complete". cl-albo1 had added every slice that way, following the planning page as it was. **Wanted:** `slice assign` with none, since it needs an agent today and an owner can't be taken off; an owner refused, or said, on a slice whose design isn't complete, once dalbo knows that (slice-002c); and who is designing a slice shown by the design queue, and not by its owner. Till then slices are added with no owner. **Owned today with no design:** 046a, 046d to 046g, 046i, 047a, 047b, 047d, 047e and 031h3 among them. _With:_ slices 002c and 046i.

315. **`pnpm dead-code` says our own lint plugins are used by tests alone.** The daily of 2026-12-26, by cl-ops1 (740): 15 files in `packages/lint/src/plugins`. oxlint loads a plugin by its path, given as text, which knip doesn't follow; cl-albo1 read the settings and agrees, not tried. **Done when:** the plugins are `entry` in `knip.jsonc`'s `packages/lint`, and the 15 aren't in the day's list. A line in one file: it goes with slice-023c1, which clears what the list finds.

316. **`/seams/` read as `integration` in `typeByFolder` is taken out.** Left by slice-047g for branches begun before it, whose base still has `tests/seams/` (cl-rv1/683#1). **Done when:** no branch from before slice-047g's land is left, and the line is gone.

317. **A task's inputs held to the files its tool says it reads.** cl-rp1/646, 2026-12-26, from slice-047c's retro, cl-vk7's idea: the root's `typecheck` and `lint` passed from the cache when `packages/brands` had changed, and cl-rv1 found it by `tsc --listFiles` beside the inputs. `taskInputs.test.ts` holds a task to the packages it depends on, and the root is no package. **Done when:** a file a `typecheck` reads that's in no input of its task fails, by its name; and `lint` the same, if oxlint can say what it reads.

318. **A check waits while a candidate is being checked, and says so.** cl-rp1/646, 2026-12-26, from slice-047c's retro, cl-rv1's idea: they started checks beside a candidate, its marker listed by the same command. **Why it should wait:** a candidate that fails on a time limit costs a whole check, some 16 minutes, and the landing. **Done when:** `pnpm check` begun beside a candidate says it's waiting, and for what. **And after one has passed, too** (cl-rp1/694): cl-rv1 began a whole check a minute after slice-047a's candidate had passed, and `main` moved under it. So a check begun once a candidate has passed, and before it has landed, says that `main` is about to move. _With:_ slice-031h2, whose record says which command each suite is of, so no marker file may be needed.

319. **A test in `src/` is run by nothing, and nothing names it.** cl-rv1/656#5, 2026-12-26, of slice-023f's `config-by-convention`; cl-vk7 left it, since a repo that keeps its tests beside its code would be refused, and the settings can't say so. **Wanted, since a test nobody runs reads as one that passes:** `config-conventions.json` says where a repo keeps its tests, this one's being `tests/` alone. **Done when:** a `*.test.ts` planted in a package's `src/` here is named, and a repo whose settings say tests may be there isn't refused. _With:_ item 287.

320. **The lint's type rules go silent where a tsconfig names a type library that isn't there.** cl-vk7/529#1, 2026-12-26, found building slice-023f: nothing says so, and the rules that need types pass. **Done when:** a planted file that breaks one of them, linted with no types found, fails, saying that.

321. **`slice start` takes the slice's contract with its plan, so a start is one command.** devalbo, 2026-12-26, shown a start of two blocks: "don't we have a start slice command". Today the contract and its examples are copied in and committed by hand after it, and that's what went on to the local `main` when slice-031h1's start was refused. **Wanted:** the contract's files named beside the plan, or found in the slice's folder on `records`, and committed on the new branch by the start; and where the branch begins behind `main`, `main` merged in by the start too, before the install. _With:_ item 284, which three starts have now met (slices 040a, 031h2, 031h1). Small, the two as one subslice of slice-044.

322. **`pnpm daily` and `pnpm stress`, when stopped, stop what they started.** cl-vk7/586#1, 2026-12-26, found building slice-047a. The `moon` on the PATH is a small program that starts the real one: a stop sent to it ends it, and the real moon and its task run on with nobody there. slice-047a mends it for `check` and `check:all`, by starting moon as a group of its own and stopping the group. `stress` is started by `checkRun.ts` and `daily` by a `spawnSync`, and both still leave theirs running. **Wanted:** the same way for both, tried with a stop, a Ctrl-C and a closed terminal, nothing left after each. Small. _With:_ the next slice that touches either; not slice-047a, whose definition of done is agreed.

323. **A suite's usual time is kept in the same change as its end.** cl-rv1/708#1, 2026-12-27, building slice-031h1: of 17 whole runs in one check, 2 times weren't kept, the record being busy as they take it. It's as that slice's Design 6 has it, dropped and never waited for, and costs one more run before a heaviest suite is capped. **Wanted:** written with the suite's end, which is written anyway, so none is dropped. Small, in `packages/shared-dalbo-folder`. _With:_ the next slice that touches it.

324. **Every command that only reads takes `readOnly`.** devalbo, 2026-12-27, of slice-033c: "maybe we need a second type of method/call". A read lists each kind at a moment of its own, so `sliks`, `inbox`, `sliks owed`, `slices` and the views can show a message or a slice in part, where one is being written; what they show is right at the next look, and they mark nothing. slice-033c makes the call and moves the three reads it changes. **Wanted:** the rest moved, and `list` no longer given to a command. _After:_ slice-033c.

325. **Each suite's processor time, measured.** Put off by devalbo, 2026-12-27, of slice-031h1: "i'd rather start by estimating level of intensity than by trying to measure everything at once". It's what would hold an estimated level to what the suite really does. **Known, tried on this Mac:** `ps`, with `-S` too, doesn't count children that have ended, and Node has no call for them; a shell's `times`, round the suite's command, counts all it started. Kept beside the time and the workers, never as a share alone, since a crowded computer changes the share. **When:** once the levels have been used, and one is doubted. In slice-031h.

326. **A test's relay has its port to itself.** cl-ops1/803, 2026-12-27, from STRESS-05's one failure in that day's daily, 1 try of 1,470: `startRelay(…, 0)` listens on every address, and macOS gives it a port another program already holds on `127.0.0.1` alone, VS Code here. `localhost` may then lead to that program, and the sends reach nobody. dalbo isn't at fault, and nothing was lost. **Wanted, in the tests alone:** once a relay is started, its port is looked at on `127.0.0.1` and on `::1`, by listening there for a moment; where either is refused `EADDRINUSE`, that relay is stopped and another started. Tried by cl-albo1: both are free where nobody else is there, though the relay has the port, and the one that's held is refused. One helper, used by `realDalbo.ts`'s `relayForTests`, `evoluStore.test.ts` and STRESS-05's own. **Done when:** with another program holding the port on either address, the helper gives another port. **Left:** `dalbo relay --port`, a number a person chose. _With:_ slice-031i, which changes how the scenarios start things. Till then, "the relay kept no message" with both sends ended 0 is this.

327. **The packages' picture is made from the rule, and can't fall behind it.** devalbo, 2026-12-27: "do we have that mapped out/diagrammed somewhere?" `docs/guide/packages.md` is drawn by hand from `PACKAGE_RULES`. **Wanted:** its picture written by a command from that list and each `package.json`'s description, and a daily that says when the two differ, since the guide is on `records` and the rule on `main`. For any project's packages, not this one's alone. The `README.md` on `main` has a table that leaves out `vitest-preset`, `lint`, `limits` and `shared-dalbo-folder`, and says dalbo has "the slice commands so far": it's to point here, in the next slice that changes that page. _With:_ slice-046, the views, or item 287.

328. _(slice-049, added 2026-12-27)_ **A top level that only registers the commands and routes them; what they do is libraries under it.** devalbo, 2026-12-27, shown the packages' map: "we should have a top level whose job is to register commands with Optique and make the routing from intention/commands/parameters to the library/implemmentation possible". **Today, read at `8fdbdea6`:** `packages/dalbo/src/cli/commands.ts` does it for dalbo's commands, inside the one package that also holds what they do. A command is put in by hand in three places there: `COMMANDS`, `ROOT` and `BY_FIRST_WORD`. The folders lean both ways: `commands`, `sliks`, `pages`, `poll`, `recording`, `secrets`, `workspace` and `catalog` each import from `cli`. Optique's messages are imported by 26 files of `commands/`. The checks aren't in it at all: `check`, `quick`, `counts:keep` and the rest are programs of their own, most reading `process.argv` themselves. **Wanted:** the top level has the catalog, Optique, the routing, the record of each run, and printing; a library says which commands it has, takes parsed, branded values, and gives back whole data or a typed refusal, knowing nothing of Optique or the terminal; a command is registered once. The checks' commands are registered the same way, which slice-003a4 (`dalbo check`) needs. **To settle:** the packages' names and how many; whether `PACKAGE_RULES` and a lint fence hold it (it should); the order, a library at a time, no command's behaviour changed. **Definition of done, agreed by devalbo, 2026-12-27 ("yes"):** (1) the top level is its own package, and the only one that uses Optique; (2) each command is registered once; (3) libraries can't import the top level, and `pnpm check` enforces it; (4) every command behaves as it does today, its help and errors included; (5) the check commands are registered the same way. **Order:** after clean builds, test infrastructure and hygiene (devalbo, 2026-12-27; `slices/slice-049/idea.md`), messages first, a library at a time, each a subslice. _Near:_ 003a4, 046 (views get whole data), 287, 002e1.

329. **A slice for each kind of smell, and a subslice whenever a clanker has the time.** devalbo, 2026-12-27: "we should spin up slices for the different kinds of smells we're getting down to 0... when we have a chunk of time, a calnker should spin up a subslice to knock the count down a bit". **Today:** the dailies' parts 25, 28 and 29 ask for it each day, by folder, and it isn't being picked: each piece has needed a design, a contract and an approval of its own. **Counted on `main` at `8fdbdea6`:** plain strings and numbers 1,995 in 395 files (slice-038); code smells 9,140: imports 5,235 (`parent-import`, `deep-import`, `folder-reach`, `subfolder-import`), test layout 2,160 (`no-aaa`), loose types 1,300 (`unknown`, `as-const`, `loose-shape`, `hand-narrowing`, `untyped-argument`, `satisfies`, `ts-suppression`), what changes 388 (`let`, `mutable`), size and the rest 57. The readonly rule has 31 sections and 12 of collections left (slice-040a); oxlint's design rules 11,954 finds, not held yet (slice-023b1); unused code, slice-023c1; long tests, slice-023i. **Draft, for devalbo:** the kind's slice has the way of clearing it, approved once; a subslice takes one area of the code, needs no design or approval of its own, changes no behaviour, lowers its rows, is read by one who isn't its builder, and lands as any slice. It gives way to slices being built. **To settle:** the rule that an edited file comes down to no plain types makes an import's change much larger (asks 112 and 113); whether the dailies' three parts then only report. **Before slice-049** (devalbo, the same day: "and yes, these slices should be complete before we do the bigger breakdown"). **2026-12-27, devalbo:** "we need to turn item 329 into slices... i'd like to transfer 38d to one of them". Seven, slices 051 to 057, and slice-038d the first part of slice-052: [smells-to-zero](slices/smells-to-zero/idea.md). _Near:_ 48 (conflicts), as a clearing touches many files.
330. **A slice with the parents it's given, more than one or none.** devalbo, 2026-12-27: "also, i guess we should add another slice to be able to transfer slices/subslices to different parents". Then: "or maybe have multiple parents, actually...", "but be able to remove a parent as well". Its id stays. slice-038d under slice-052 is its first use. The idea, and a draft of what done means: [slice-058](slices/slice-058/idea.md).

331. **Evolu reads each row once, and not once from every author's database.** Found by cl-rv1 building slice-033c (cl-rv1/733), 2026-12-27: 29,631 rows of the five kinds a poll reads took 5.2 to 6.7 s with every database synced, and 1.1 to 1.5 s with each author's own rows alone. It's read with no lock, so it holds nobody up. **What would do it:** ask the other databases for their ids first, and then only for the rows not had already. Not in slice-033c's plan, so not built there.

332. **A file that an ignore file hides isn't linted, and nothing says so.** Found by cl-vk7 building slice-023b1 (cl-vk7/617), 2026-12-27, and asked for by cl-rp1 (710#2): given a folder, oxlint obeys a `.eslintignore`, and one planted hid 83 files. It was so before. `lint-counts` names each file, so it isn't fooled; each package's own lint and `pnpm lint-dailies` are given a folder. **What would do it:** they name each file too, or a check refuses an ignore file that isn't on a list.

333. **A style for the code behind scenarios, settled once.** devalbo, 2026-12-27, to cl-rp1 (723): "essentially, at some point, we should lock in for coding styles for scenario/gherkin focused code". `docs/guide/gherkin.md` says how a `.feature` is written, and nothing says how its steps, their worlds, and what a `Given`, `When` or `Then` may do are. A few patterns, not a second style: "i don't want typescript code styles to really be different". **What would do it:** go through what the lint's bucket holds for step code, and make each kind the style or a fault, so the bucket empties. At some point, so not now; after slices 031i and 031j, which change that code.

334. **Closed by item 383, 2026-12-29:** a landing stops comparing names. **`tests:kept` says a test is gone where only its heading changed.** cl-ops1's idea, asked for by cl-rp1 (726), 2026-12-27: slice-038d had seven gone and seven added, each the same test under another `describe`. Each clearing of smells to come will do it again, since three laid-out parts take a block past 50 lines and it's cut in two. **What would do it:** where the file and the test's own title are the same, it says "under another heading", and not gone. **Five retros have named it** (cl-ops1/1163, 2026-12-28), so it's to be a small slice under slice-047 next: roadmap D87. **Overtaken, 2026-12-29:** a landing stops comparing names, by devalbo (item 383).

335. **Unused code is kept at none.** cl-rp1's question (734#2), 2026-12-27: `pnpm dead-code` is a list for the dailies and stops nothing, so once slice-023c1 has it empty it can fill again. **What would do it:** a count in `pnpm check` that only goes down, as the smells have. **What to look at first:** how long knip takes, twice, and whether it can be cached. devalbo's to want.

336. **Closed by slice-059, 2026-12-29:** `facts/landing`. **Whether a slice has landed is worked out in one place, and every command asks it.** devalbo, 2026-12-27: "knowing if a slice has landed in general sounds like a potentially useful bit of functionality"; "so we should probably add that into our code somewhere, then commands can leverage it". **Today,** at `6e0ce49c`, each works it out for itself: `sliceView.ts` has a list of the ended states, `renderSlices.ts` and `sliceStartChecks.ts` each judge a merged branch, `roadmapHoles.ts` compares with `landed-on-main` alone, and `slice start` doesn't ask at all, which is item 284. **What would do it:** one function, from what's recorded and what git has, that says of a slice: not started, being built, landed on its parent, landed on `main`, or dropped; and where the two don't agree, that it's merged and not set, or set and not merged. Git is behind the port it's behind now, so its tests need none. **Who'd ask it first:** `slice start` (284); then `slices`, the roadmap's views, `view landings` and the queues. **Not to be mixed up with `Landed` in `ports.ts`,** which is whether the dalbo that's running has landed. **The function only answers; each command decides** (devalbo: "then have the command implementation make decisions or report errors based on what the result was"), by a `switch` with a case for each answer and no `default`, so a new answer has to be considered by each. For `slice start`, of the parent:

     | The parent                       | What `slice start` does                                             |
     | -------------------------------- | ------------------------------------------------------------------- |
     | none, or never started           | starts from `main`                                                  |
     | being built                      | starts from its branch, and merges `main` in                        |
     | landed on `main`                 | starts from `main`                                                  |
     | landed on its own parent         | asks the same of that one                                           |
     | dropped                          | refuses, and says to give the slice another parent                  |
     | merged and not set, or the other | refuses, says which of the two is wrong, and the command to mend it |

     **The table's last row isn't so any more:** the record and git differed for 3 of 73 started slices, none of them a fault, so nothing is refused for it (slice-059's plan). **It's slice-059 now,** with items 284 and 321 in slice-059a: `slices/slice-059/idea.md`.

337. **`dalbo view doneblock <slice>`: what has to be done before this can be.** devalbo, 2026-12-27, of slice-051: "can you show me the dependency diagram"; then, of a drawing with too much in it, "in terms of slices that have to be done before it can be done"; and "i like the name doneblock for this view (see www.doneblock.com)". **What it shows:** the slices that have to land first, and theirs, drawn with an arrow to what each holds up, and beside each where it is. Not who acts, nor what would be nice first: that's `critical-path` and the queues. **What it needs:** what waits on what, recorded (item 36), since today it's in plans' words alone; and where each has got to, which is slice-059's answer. The drawing is slice-059e's way of drawing. _With:_ slice-046, the views. **The site hasn't been read:** it shows a text reader only its name, so whether to take more than the name from it is devalbo's to say.

338. **A folder that's been cleaned stays clean.** cl-albo1, 2026-12-27, of cleaning by section: `code-smells` and `lint-counts` hold a count a package, so a smell can come back in a clean folder while another goes elsewhere in the package, and the check passes. `naked-types` can't do that, as its rows are files. **Wanted:** a folder said to be clean fails on its first one. Until then the reviewer looks. _With:_ slice-055.
339. **Four lint rules over the whole repo, by a script:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member`; 1,554 finds in the 109 files of slices 055c, 055d and 055e alone. **To be settled in its design:** `toStrictEqual` asks more than `toEqual`, so a test can fail that passed: each that does is read, never loosened. _With:_ slice-057, as a subslice.

340. **`no-aaa` holds that a test has one of its three parts named, not all three.** cl-vk7/659, 2026-12-27: with its `// Arrange`, its `// Act` or its `// Assert` alone taken out, a test passes. So its count at none doesn't say every test has its three parts. A part that isn't there is rightly not named, so the rule can't ask for all three. **To be settled:** whether a call outside any named part can be told, or a reviewer goes on looking. _With:_ slice-055.
341. **Observations shared by all, slice-006:** devalbo's words of 2026-12-27, what they've settled, and a first piece, in `slices/slice-006/idea.md` (cl-ops1/908 to 912). _With:_ item 33.

342. **Public reads: a command that only reads needs no name.** devalbo, 2026-12-27: "maybe we should support "public reads" as a dalbo feature", after a session with no clanker name was refused `AUTHOR_REQUIRED` by `slices`, and borrowing a name would have recorded the run as somebody else's. It changes the order of nothing queued. slice-060; designed, first version: `slices/slice-060/plan-draft.md` and its contract. After slice-033c. _With:_ item 64, whose reads' half it is.

343. **Reading the config doesn't make its backup copy.** devalbo, 2026-12-27: "reading the config shouldn't create a backup copy". `config` does today, and so may any command that reads a setting (slice-043). Made by a command that writes, in its place. _With:_ slice-060, which does it.

344. **A loop over cases inside one test, as a test a case.** devalbo, 2026-12-27, to cl-rp1: "if unit tests have same titles, should they be run as parameterized unit tests?"; "i think xunit calls them theories?". Vitest's is `it.each`: 437 tests here have one and 2,789 don't. **127 check in a loop inside the test,** 76 of them in `packages/dalbo`; in 57 the loop is the only check. It stops at its first failing case and mostly doesn't say which. **To be settled:** which of the 57 stay, as a property test or one that starts a program each time; and whether a rule counts them. It changes tests' names and number, so it's a clearing of its own, and not part of slices 055c to 055e (cl-rp1/746). _With:_ slice-057.
345. **Settled threads set aside when their slice lands.** devalbo, 2026-12-27, to cl-ops1: "we might be able to retire "settled threads" when slices land". Weighed in the message lookup's plan (slice-061): it saves a poll time only once a store can be asked for the rest alone, so it's looked at again when that slice and slice-033c have been timed. **To be settled:** what settled is (nothing owed, nothing unseen, the slice landed); a message about no slice; a late answer, which brings its thread back. Nothing is deleted.
346. **One-off oddities kept track of.** devalbo, 2026-12-27, to cl-vk7: "do we have a way to keep track of these potential issues/weird one-off observations?" There's half of one, `suspected-flakes.md`. Beside item 33, `dalbo observe`. **Wanted** (cl-vk7/675): whether each is open, explained or gone, with what settled it; a second sighting as a date on the same row; the dailies read the open ones, which cl-ops1 has offered (969); and a place for what's seen in use, and not only a test that fails. slice-033c's amendment, a report when dalbo's in trouble, is what such a row could point at.
347. **A test that runs out of time says how the computer was.** cl-rp1/760 and cl-ops1/993, 2026-12-27: two suites ran over as four programs wrote to the disk, and neither the load nor the shared record showed it. **Wanted:** beside a timed-out test, how long one small write took, the load, and who else was running, by the shared record. For the checks; slice-033d does it for dalbo's own commands. **To be settled:** whether a test's time limit can be met by the runner in time to measure.
348. **`dalbo:scenarios-whole` from the cache when it's allowed.** devalbo, 2026-12-27, to cl-ops1: "suites should use the cache by default, so i'm a little surprised there's one that doesn't". Its task says `cache: false`, so `check:all --cached` ran all its scenarios again on a commit where they'd passed, some 15 minutes. **The work** (cl-ops1/985): the line and its comment taken out, once a test shows that an ordinary pass is never taken for a whole one. **Stays:** `check:all` without `--cached` runs everything afresh, and `doc-links`, `commit-messages` and the stress cases are never cached.

349. **Closed by slices 062, 062a and 063, 2026-12-29:** SQLite is opened in its own package alone, and `part-rules` holds it. **Every read of a store's file goes through its own package, and none promises SQLite the file won't change.** devalbo, 2026-12-28, of slice-062's fault: "do we need to tweak the concept of how we lock or limit access behind the store access interface? would that help at all?" By reading `main` at `b8886592`: the stores' own reads and writes go through `store-sqlite`'s connection, where SQLite looks after a reader and a writer together. **Four places in `packages/dalbo` open the file themselves:** the look at its migrations (`facts/layout/migrations.ts`), its backup (`layout/backup.ts`), and two reads of an old store (`migrating/readOld.ts`). Only the first tells SQLite `immutable=1`. **It needs no lock of ours:** one there would have every command wait for every writer, which slice-033c took out. **Wanted:** the look asked of the store package, by an ordinary read-only connection, so its three ways of reading become one and slice-062's fault can't be made. What that costs: SQLite makes an empty `-wal` and a `-shm` beside the file, which every command that then opens the store makes anyway, and slice-060 already leaves out of what counts as a change. **To find out:** a folder that can't be written, and an older store that must be left as it is. _After:_ slices 062 and 060. **Wider, devalbo, the same day:** "should we add a store contracts package so that business logic can't touch the stores directly?" **The package is there, `dalbo-facts`:** what a store is, `packages/facts/src/stores/`. What's missing is anything that holds `packages/dalbo` to it: 51 files of its source import a store's own package, some for a type alone, commands and pages among them, and `dalbo-store-sqlite` exports `openedSqlite` to them all. **Proposed, as one slice:** what those files need and the contract hasn't is added to `dalbo-facts`, the version's look first; the four that open the file go into the stores' packages; and a lint fence lets only the place that puts the stores together import them, the rest listed and counted, going down only, as naked types do. slice-049 then finds its stores' package already cut. **What bfg does,** devalbo, the same day: "how does bfg monorepo enforce package separations? anything we can leverage?" Read at bfg's `7ce6e0de0`: (1) every package is in a layer by its folder, a table says which layers each may use and which never (`tooling/scripts/src/layers/layerTable.ts`), and `layer-rule` holds each package.json to it, whatever comes through another included; (2) no path out of a package (`boundaries/stay-in-package`); (3) `exports` is the only way in; (4) a page of the package graph, drawn from the package.jsons, that a check keeps current. **(2) and (3) are here already,** and `PACKAGE_RULES` is (1) a package at a time, which is enough for 11. **All of it holds between packages and none within one,** and bfg has 81: `dalbo` has every command and the stores' wiring in one, so it must list the three stores' packages, and nothing can refuse its commands. **So the end is a package of its own for putting the stores together:** `dalbo` then lists that and `dalbo-facts`, no store's, and `package-rules` refuses the rest with nothing new built. The lint fence and its list are the way there, and go once the list is empty. **For slice-049:** bfg's layer table, copied once there are enough packages to want layers, and its graph page. **And what a store says of itself,** devalbo, the same day: "i think we also might want to add a "store metadata with version info" method to the interface in case a caller needs version info". It's what the version's look becomes, so it's in the slice's first step. **Asked before a store is opened, and beside how it's opened,** not of one that's open: an older or unknown store is refused before that, and left as it is. It gives which store, whether it's there and can be read, and its version. **Today only SQLite's says its own,** by its list of migrations; Evolu's and the JSON store's is what `config.json` claims (`version.ts`, `judgeOne`). So for those two it says that it's a claim, unless the design finds each can keep its own. Seven places ask for the look today, `judged.ts`, `init`, `migrate` and `import` among them. Nothing more is in it till a caller needs it. **The order, devalbo, 2026-12-28:** "let's do the version check fix for the immediate issue, then the enforced package separation as another check to enforce... we can do it as things stand now, then update it as we split into smaller packages". So slice-062, then a slice for the check alone, over the code as it is: a table of what each part of `dalbo` may use, a part being a folder till it's a package, and what goes against it listed and counted, going down only. The rest of this item follows it: the store's metadata, the four that open the file moved, the list emptied, the stores put together in a package of their own. **No version method for now,** devalbo, 2026-12-28: "do we need the version method at all then?" No caller lacks it: the commands that ask already do by the one port, `ctx.facts.look`. What's left of it is a move: `readMigrations` goes into `dalbo-store-sqlite` as it is, when slice-063's list is emptied. A method on the interface waits for a caller that needs one. **Who could use one today,** devalbo, the same day: the callers of `look`, who'd gain nothing by it. **One wants less, not more:** `sliks/reads/boxes.ts` asks for the whole look and takes only its config, so SQLite's file is opened to be told where the JSON store is. Reading the config alone there is one read fewer, and one fewer that can meet slice-062's fault. The first to want a store's version in what it prints may be slice-033d's report of a trouble, which hasn't it now.

350. **[slice-031h7, 2026-12-30: the two mends that `main` still lacks. slice-031h1 is dropped, and its usual times with it.]** **What's left on slice-031h1's held branch,** at `a75ea355` (cl-albo1, 2026-12-28): three mends of slice-031h2, `isBusy` taking every kind of busy, a run's end reading its own rows alone, and the README's two `sqlite3` lines, which make an empty record where there's none unless they say `?mode=rw`; and each suite's usual time kept once for the computer, not by each worktree. Built and reviewed; to be a slice of its own, brought up to `main`.

351. **A stopped `init` finds its own new Evolu folder as version 1's.** cl-vk7/697#3, 2026-12-28, by reading: `init` stopped after it made Evolu's folder and before its config finds that folder again by `EVOLU_FOUND_AT`, as if a version 1 dalbo had made it. Nothing is lost, as nothing's in it but what `init` made. Small; for whoever next changes `init`.

352. **bfg's codemods brought here, eight of them, and two written.** devalbo, 2026-12-28: "i think we created custom codemods in bfg monorepo... review them"; "consider if there are any we should bring into this repo or need to implement for when bfg monorepo starts depending on dalbo". Which, why, and one tried here: `slices/slice-064/idea.md`. `packages/codemods`, with `ts-morph` 29.1.1, approved (ask 168). **It's slice-064**, 2026-12-28. It's what item 339's rules are cleared by, before cl-rp1's piece of slice-057, and what slice-049 moves files by. _With:_ item 2 of `docs/requirements.md`, whose it is; items 339 and 287.

353. **[slice-079, 2026-12-30.]** **A slice that has stalled shows it.** devalbo, 2026-12-28: "maybe dalbo needs to show a design-paused and building-paused state to show that progress got stalled". It came of slice-045d, which said `building` as slice-033d did, and had had no commit for two and a half hours; what it waited for was in cl-ops1's messages and its plan alone. cl-albo1 would have it, for devalbo to agree when it's designed: **a mark beside the state, and not a state more,** since a review or a landing stalls too. **Paused** is said by whoever pauses it, with what it waits for, and goes by itself once that has landed. **Quiet** is worked out: no commit, message or command about it for so long, by a setting (devalbo, before: "status should really be able to be inferred by clanker actions/commands"). Shown with the last step finished and when it last moved. **Quiet is never stored** (told to devalbo, who asked how it would be set): worked out as it's looked at, from the latest of a commit on its branch, a message `--about` it, a change of its state, a check run in its worktree (slice-003a4), and its files' times there. A limit for each stage, a setting; time counts only while some clanker was at work; one known to wait says what for, and isn't quiet. A design's plan is on `records`, not committed for days, so there it's messages and the file's time. _With:_ slice-046i, whose queue views show it first; slice-059, whose way of telling that a slice has landed clears a pause; slice-002c, whose stages it's a mark on.

354. **[slice-071a, 2026-12-30.]** **`view clankers` shows what each is working on, and what it expects to work on next.** devalbo, 2026-12-28: "dalbo view clankers command should show what clanker is working on and what it expects to be working on next". Today it has when each last polled, how many it hasn't read, when it last did something, and what it last wrote about, which is a guess at the first and says nothing of the second. **Now,** worked out: the slice it's building or reviewing, by who's named for it and its last commit, message or run. **Next,** worked out too where it can be: the first in the build queue that names it, or a design or a head handed to it that it hasn't answered; and where it's blocked, by what. **What a clanker says for itself wins over what's worked out,** and is said by what it does already, a hand-off's or a message's entry, and not by a status it has to keep (devalbo, before: "status should really be able to be inferred by clanker actions/commands"). **Wants first:** who builds and who reviews kept as rows, since today a slice has an owner at most, and often none (cl-rp1/788); and the build queue's order kept in dalbo (item 101). _With:_ slice-046c, whose view it is; slice-046i, whose queues say what's next; item 353, for one that's quiet. **Kept by the clanker, its shape left to its design; it has to fit the Petri net, and change by other clankers' requests:** devalbo, 2026-12-29T14:42:23.318Z; slice-071, `slices/slice-071/idea.md`, ask 263.
     **A queue of its own for each clanker,** devalbo, the same day: "(each clanker should have its own internal queue ... we'd need to figure out how it gets organized/modified/updated)". cl-albo1's proposal, for devalbo to decide when it's designed: **mostly worked out, and not kept a second time.** What's in it is what waits on that clanker by what's recorded: requests not answered, designs and heads handed to it, slices it's named for. **In what order:** what devalbo has put first; then what holds somebody else up; then its own builds, in the build queue's order; the oldest first among equals. **Who changes it:** devalbo moves anything; the coordinator, cl-ops1 today, puts builds in and orders them, but in cl-rp1's, which devalbo keeps; the clanker itself says only "I'm on this", "this is blocked, by that", or adds a piece of its own. **A row goes by itself** when it's answered, handed off or landed. So what's stored is three things only: a place moved by hand, a block with its why, and a piece added, each a signed row, so who changed the order can be seen. Then "now" is its top and "next" the one under it that isn't blocked.
355. **What needs a migration, grouped into one.** devalbo, 2026-12-28, to cl-ops1: "anything that requires migrations, i'd rather hold those off and group them up". The list, and the group proposed: [slice-067](slices/slice-067/idea.md), added the same day. slice-003a4 needs none now: it keeps a log, which slice-067 reads in. _Near:_ 353, 354, 330, 6, 33, 312.

356. **A workspace says its own roles, and which moves a slice may make from state to state.** devalbo, 2026-12-28, of slice-067's roles: "i'm wondering if it makes sense to make these transitions and roles configurable at the workspace level". Today the moves are a list in the code (`SLICE_MOVES`, `packages/facts/src/sliceSchema.ts`), though a row's state is any word and `sliceWorkflowSet` can say which workflow a slice follows; nothing writes that yet. **Roles:** slice-067's rows have a role as a word, so the list in config needs no migration. **Moves:** designed already, 2026-12-23, and not built: `slices/slice-002c/workflows.amendment.md`, its shape agreed by devalbo ("yes, right shape", ask 66) and written into the contract that slices 035, 002c and 003b share. dalbo ships a default, `dalbo init` copies it to `dalbo/workflows.json`, and that's the workspace's to change; a slice keeps the one it began with; where it is is worked out from what was handed off and signed. **Still open:** a condition of a workspace's own that a stage waits for; which role may do each step; and whether the list of roles goes in that file too, rather than in the config. _With:_ slice-002c, whose stages it is; item 250, which clanker has which role; slice-034, which draws it.

357. **A plain type by another name.** cl-rv1/883#2, reading slice-057b: a type taken off a method, as `ReturnType<ShownWords["trim"]>`, is `string`, and one taken off a schema's `parse`, as `Parameters<typeof schema.parse>[0]`, is `unknown`; `naked-types` sees neither, so a count goes down and nothing's better. The second is sent back wherever it's new. **A third,** cl-rp1/906: `ReturnType<typeof Boolean>` is `boolean`, 13 times on `main` (item 368). The first is in some 30 places in `packages/lint` on `main`, by cl-rv1's count, and five more in slice-057b. Another way there: `JsonName` in `packages/limits/src/ports.ts` is `z.input<z.ZodString>` (cl-rv1/888#6). **Two parts:** `naked-types` finds both, so no new one comes in; then those there are, each given a brand of its own. The check first, or a clean-up of plain types would go on making them. _With:_ slices 052 and 053, whose counts it would raise as it lands, once.

358. **A set of words named by a union of unions has no test that tells "none" from "no set".** cl-rv1/887#5, reading slice-057b, sent on by cl-rp1/811. `valuesOf`, in `packages/lint`, could give nothing in place of null for a `z.union` that names its list, and no test would fail. The case that tells them apart, tried both ways by cl-rv1: `z.union([z.literal("a"), z.literal("b"), z.union(SIDES)])`, passed over. _With:_ slice-047d, the next one built in `packages/lint`.

359. **STRESS-06 loads the computer beyond what its workers say.** cl-ops1/1137, 2026-12-28: with ten dalbos on a full store, the load was 170 to 290 on 14 cores, for a quarter of an hour, and any check beside it may fail for time alone. It has 6 of the 13 workers. What a stress case asks for is to be what it uses, or it runs by itself.

360. **Where the history of runs is kept is the workspace's to say, apart from its decisions.** devalbo, 2026-12-28, of slice-003a4's logs of checks: "yes, and this location might need to become part of the workspace config so it can be backed up "differently" than decision logs". The logs of decisions are small, and go in git with the records; a history of runs grows each day, and may want another repo, a disk, or a shorter life. **For its design:** one setting for where history goes, which the daily's `historic/` and slice-023h's counts could use too; and how each is backed up. **When:** a section that a dalbo doesn't know makes it refuse the whole `config.json`, so once everyone's on the one built dalbo (slice-045e), or with the group's migration. Till then the copies have a folder of their own, `historic/check-runs/`, so they can be moved or left out of a backup by themselves.

361. **Closed by slice-033d2, 2026-12-29:** what the reviews found is in. **What a trouble report says:** in a slice, and not here: `slices/slice-033d/what-its-reviews-found.md` (2026-12-28).

362. **Faults planted by a tool, and not only by hand: StrykerJS, for builders.** devalbo, 2026-12-28, having made planted faults a rule for all of a slice's new code (cl-rp1's ask 49, 1): "yeah, if we're doing mutation testing, is there a library or tool we could leverage to help?" By hand, a builder plants what they think of, and can miss what their tests missed. **What there is:** StrykerJS, Apache-2.0; a search found no other in wide use for TypeScript. By npm on 2026-12-28, 10.3.0, a day old, wants Node 22 or later, its Vitest runner any Vitest from 2, its type checker TypeScript under 7 or from 7.1; `main` has 5.1.2 and 7.1.2. **Not tried here.** **A first trial, by hand and in no check:** `packages/shared-dalbo-folder/src/decide/`, four files of plain decisions. **What it's to answer:** how long it takes; how many of the faults it leaves standing are true gaps, and how many change nothing; whether it works with our `packageConfig` and `#src` imports; and how it takes its workers, since it starts its own and may go round the computer's shared count. **Builders get it** (devalbo, the same day: "i'm ok with giving builders access to stryker, maybe as part of handoff"): one command over the files a slice changed, unit tests alone. Whether each hand-off has to have it is still to be said, and the trial is the slice's first step. **What it takes over:** the small faults in a piece of logic, planted by hand today. **What it doesn't:** faults where parts work together, as two commands at once or a write that stops partway; devalbo, the same day: "those seeem more like integration type tests anyway, since the environment or configuration is involved". The builder names those few and plants them, in settings too. Today's rule stands till the trial has shown it works. **Not proposed:** a score that must be reached, or the whole repo. **It's slice-069,** added 2026-12-28; its design is `slices/slice-069/plan-draft.md`.
363. **The shared worker record can be put right by a command.** devalbo, 2026-12-28: "do we need a way to "reset" the worker count in case bugs happen?"; "yes, write up the worker count reset for albo1". One row that can't be read stops every suite on this computer, and nothing mends it. Designed: `slices/slice-031h6/plan-draft.md`, with its contract. **It's slice-031h6,** added 2026-12-28, before slice-031h4.
364. **The simulator and a slice's workflow go by one description of its steps, through every phase.** devalbo, 2026-12-28: "ideally, we could unify simulator and transition interfaces across slice phases". Today a slice's moves are a list in the code (`SLICE_MOVES`), and slice-031h5's simulator has its own, written into its types of clanker: codes, hands off, is sent back or not, lands, fails or is stopped. Two that can come to differ. **Suggested, by cl-albo1:**
     - **One description,** `dalbo/workflows.json` (item 356): the stages, the act that takes a slice out of each, and where it goes.
     - **One function, with no store, clock or chance in it:** given the workflow, where a slice is and an act, where it is next, or why it can't. dalbo asks it as an act is recorded; the simulator asks it as it plays.
     - **What differs is behind an interface:** who says which act comes next, and when. For real slices it's what was recorded; in the simulator it's `Draws`, a function for each chance and each time, which slice-031h5 has.
     - **So every phase can be played,** idea, design, review, build and landing: where slices wait, and what another reviewer or a smaller slice would change. slice-034's net draws the same description.

     **To settle:** where the simulator gets how long each step takes, since hand-offs aren't rows till slice-003b; and that a workflow says what may happen, while how likely it is stays the simulator's input. **Its place:** after slice-002c's workflow file is built. slice-031h5 isn't held for it: its rests and chances are inputs already, and its own steps are swapped for these then. _With:_ slices 002c, 003b, 034 and 031h5; item 356.

365. **`--settle` says of a moved file whether the other side changed more than its imports.** slice-051's retro, cl-vk7 and cl-rp1, 2026-12-28. Where one side moved a file it says "a side has no such file", and the old one is safe to drop only if the other side changed its imports alone; cl-rp1 looked at five by a script of its own. Small. _With:_ slice-051; the next change to `imports:by-name`.

366. _(slice-062d, added 2026-12-28)_ **What every store owes, as one scenario outline over the interface.** devalbo, 2026-12-28: "once we have all the stores behind the single interface, we should be able to create a scenario outline that exercises all the stores to the same basic expectations which we require from our different command/storage/read requirements". The idea, and its draft: [every-store-owes](slices/slice-062/every-store-owes.idea.md). After slices 062b and 062c. _Near:_ 349, slice-049, slice-031d.

367. **A guarantee has a name, its words in full, and what it comes from, and not for stores alone.** devalbo, 2026-12-28: "i think the "promise" concept might go beyond stores... it's basically a guarantee of some type of behavior"; "ideally, that behavior would be kept/maintained from a principle or "expectations from tool"". slice-062d makes the form and the stores' list ([its idea](slices/slice-062/every-store-owes.idea.md)). **Left for here:** the lists of others, each when somebody works there (the workers' record, public reads, dalbo's install); its line in the guide's concepts; and an upgrade of a tool naming the guarantees that come from it. _Near:_ 366, slice-027.

368. **Six leftovers in the code of `main` with no slice.** cl-rp1/870, 2026-12-28, by devalbo's "yes, find leftovers", looked for at `98f885d4`. (1) `namesExported.ts` in `packages/lint`: two files that re-export each other, and the second's names are kept short; tried. (2) `sliks owed`: no unit test fails if `seenOf` is asked of anyone and not of the agent asked about; the code is right. (3) `withoutTests` drops any `exclude` that `knip.jsonc` has; it has none today. (4) `endedOf` in `packages/shared-dalbo-folder` reads every suite that ever ended as each run ends, 3,939 rows. (5) Two things no test holds: the compile cache left off in the poll hook and in the commit message's check; `brokenByHand` wanting a row at its second use. The sixth, `AnyTables`, is slice-062b's. **And one more,** cl-rp1/906, 2026-12-29, found by cl-rv1: `ReturnType<typeof Boolean>`, which is `boolean` by another name, 13 times in 9 files, all of slice-003a4's, in `packages/dalbo/src/commands/check/`, `packages/vitest-preset/src/runs/` and `packages/vitest-preset/bin/quick/`. _With:_ a small slice, cl-rp1's to build; not on the way to slice-049.

369. **What came of a scenario run by hand is recorded by dalbo.** devalbo, 2026-12-28, of trials: "these might be good examples for features/gherkin, which can either be implemented mechanically or be executed ad hoc by a clanker". The guide says how it's written and kept, in a file by hand. **Left for here:** which `@test-phase:by-hand` scenarios a slice owes, and which were run, by a command. _Near:_ slice-068, the hand-off's checklist.

370. **A command prints a page's own text.** devalbo, 2026-12-28: "would it make sense for literal page content to make it into the output of a dalbo command?"; then "yes" to its being added here. A page's markdown is made from facts alone, so a command can print it from any store. **First, `slice show`** (backlog item 44, designed and not built): what it prints is `slice.md`'s text, so the two can't differ. **Only where a command and a file show the same thing:** a view laid out for a screen isn't made a page. _After:_ slice-062c, which keeps what a page says apart from keeping it as a file. _Near:_ 44.

371. **Our tests still leave some temp folders behind.** Counted 2026-12-28: most of the 17,500 are of two days, 5,304 of the 24th and 7,265 of two hours on the 27th, so whatever made those has stopped. Since then about 1,900 in 31 hours, some in nearly every hour. **Two causes to look at:** a suite that's killed never gets to its `afterAll`; and `built.test.ts` makes one as it's loaded, at the file's top, and 80 of the 83 left are empty, so perhaps where its tests are listed or left out and its end never comes. Neither tried. `src/facts/layout/migrations.ts` leaves `dalbo-look-` the same way where a dalbo is killed. They did no harm that was seen: `fseventsd`'s runaway that day was its own, and went with a restart. Small.

372. **A most for one check, all its suites together,** beside slice-031h4's most for one suite. devalbo, 2026-12-28: "i guess i'm wondering if it makes sens to cap a check to a max number of workers". By the worker record, 2026-12-26 19:41 to 2026-12-28 20:49 UTC: for 7.05 hours one check held over 9 workers while another check waited. In 5.75 of them one suite alone had over 9, which slice-031h4 ends; in 1.29 it was several suites together, 53 minutes of it `pnpm check`. That second part may grow once 031h4 lands, as a check's other suites can take what its big one leaves. So it's measured again after 031h4's first three landings, and designed if it's still much. If it is, likely only while another check waits, so one that's alone loses nothing. **Another way to the same end,** devalbo, 2026-12-28: "we could also put delays in between suites for checks... not sure if that would help, but it would give other checks chances to progress". A fixed delay leaves workers idle when nobody else is waiting, and doesn't help a check that asks just after it's over. **Turns between checks** would do what it's for with no delay: as workers come free, the next suite is one of whichever waiting check has the fewest. To be compared with a most for a check, on the worker record. Not designed. **Measured again after slice-031h4's three landings,** 2026-12-29 (UTC): several suites of one check together held over 9 while another check waited for 0.64 hours of the 3.26 that somebody waited, in 4.2 hours; one suite alone, never. It's a fifth of the waiting, so it isn't worth going before slice-049. It's tried in slice-031h5's simulator first.

373. **A check gives a list of suites, and the runner works out their order from what each suite says of itself.** devalbo, 2026-12-28: "i think suite ordering should be able to be computed as well based on their metadata/organization info (e.g. unit tests for a code area before integration, other unit tests can run in parallel)... and a check should be able to give a list of suites and the "runner" order them apporpriately". **Today:** `pnpm check` has two stages, the static checks and then the tests (slice-047b); in the second every suite asks at once, and the worker queue takes them in turn. `CHECK_LIST` (slice-047a) says what each check is for and which commands run it, and nothing of what goes before what; the package graph is moon's. **What a suite would say:** its kind and its code area. **What's worked out:** an area's unit tests before its integration tests and scenarios; areas that don't use each other side by side. The order is a function of the list alone, so it can be tested with no suite run. **To settle in the design:** whether a failing unit suite stops what comes after it in its area, or only goes first; whether moon's own `deps` can carry the order, or it's kept in our runner (moon's docs first); how it goes with items 372 and slice-031h4; and what waiting costs, since a big suite that starts later may end later. Idea stage, devalbo's; not designed.

374. **Items 372 and 373 are tried in the simulator before either is designed.** devalbo, 2026-12-28: "this suite/check relationship would be useful via simulator first anyway, including delay/turn taking". Four ways over the same recorded checks: as it is, a most for a check, a delay between suites, and turns between checks; then the order worked out from kind and code area. What's compared: how long each check takes from asking to its end, and how long workers stand free while somebody waits. It's to confirm or refute a hunch, not to match the record. The simulator needs to know which suites are one check's.

375. **Words a workspace could choose come through a words loader, one function for each set.** devalbo, 2026-12-28: "so we need a "words loader" function... start with known/canned values now, but workspace config values can be added later without changing much or anything, even". The first is the steps of the checks program, in slice-047e (its amendment, 8). **The others, each when somebody works there, and none for its own sake:** a workspace's roles and a slice's moves, `SLICE_MOVES` in `packages/facts/src/sliceSchema.ts` (item 356, slice-067). **The same rule for each:** canned values first; given to what uses them; checked by one schema as they're loaded, since the compiler can't see a word that comes from a file; and a row written with a word that has since gone still reads. Reading them from the workspace's config is its own slice, once somebody wants a word of their own.

376. **A check's run keeps what was printed, too.** devalbo, 2026-12-28, by cl-rp1's ask 53: "option b": slice-003a4 keeps moon's own report for thirty days, and the printed words wait. What's lost meanwhile is the words of a failure once the terminal is gone: which test, and what it said. **The difficulty:** dalbo would stand between the checks and the terminal to copy what's printed, and colours and lines that redraw could be lost. **Look first at what's written already:** each suite's Vitest report has every failure's words, so keeping those may be enough, with nothing to stand between.

377. **Closed by slice-046f1, 2026-12-29:** `dalbo view checks`; the rest is slice-046f's. **What this computer's worker record says, asked by a dalbo command and never by SQL.** devalbo, 2026-12-28, of cl-albo1: "are you querying the sqlite DB directly to look stuff up rather than use dalbo commands?". It was, read-only, since no command reads that record. **What was asked of it,** so what the command has to answer: which suites are running now, how far each is, and with how many workers; how long each waited, and who had the workers then; how many runs of each command, by whom and on which branch; and how long one check held over a number of workers while another waited. The first is `dalbo view checks`, slice-046f. The history isn't in any slice: `dalbo runs` (slice-003a4) has each check's waiting, but only of runs that dalbo started. Till then SQL is a last resort (devalbo, 2026-12-28), and how often goes in its row of the guide's `recipes.md`. **Counted by cl-rp1 (889):** 104 commands with SQL in three days, 80 of them who has the workers now. The package's own README gives that query, so it was the way that's written down; and its interface has the read already, `runningChecks()`, which no command prints. Hence a first part of slice-046f, slice-046f1, ask 235: "yes, but don't prioritize it" (devalbo, 2026-12-28), so after what slice-049 waits for.

378. **A poll says how many answers are owed, and not each one.** devalbo, 2026-12-28, asked whether to add it: "yes". Today `dalbo poll` prints every message the runner hasn't answered, each time: about 1,600 tokens of cl-albo1's polls that day, and in one nearly two thirds of what was printed. **Instead:** a line, `you owe 14 answers: dalbo sliks owed --self`, and in full only what's owed to the messages it's showing. **To settle in the design:** whether an old one is ever listed by itself, so that none is forgotten; and why some are owed for days, as cl-vk7 has several of 2026-12-23. **cl-albo1's at 21:29 UTC that day were 21,** the oldest four days old: most are of slices that have landed since, and many ask something of another clanker and were sent to cl-albo1 too. So being sent a message isn't being asked, and what's owed should be only what's asked of the runner. **That part is slice-035c's already,** "whose turn it is": a hand-off says whom it's for, and `poll` and `owed` read it; approved 2026-12-23, to be read against `main` and approved again, and turned on by slice-035d's migration (devalbo remembered it: "i think we have a slice to deal with not having to answer every message"). So this item is the one line alone, and small. **Filtered, by devalbo, 2026-12-29T21:46:16.687Z** (cl-rp1's ask 62, its first): "i guess we could add a filter, right? like only messages related to the slice(s) that clanker is working on or its group is working on?" **cl-rp1's, for the design (987):** what's left out is counted in one line, with the command that lists it, since cl-vk7 told devalbo that nothing was owed when its own filter had hidden it; and a request that names no slice is still listed, 9 of 141 by cl-vk7's count. **What the design has to settle:** where dalbo learns who works on what, since a slice has an owner in the store, and no builder or reviewer, which are in `merge-plan.md` by hand; and what "its group" is, those on the same slice or in the same candidate, which is devalbo's to say.

379. **Four refusals of messages send whoever reads them to our own numbers.** cl-rp1/900, 2026-12-28, found as slice-049a copied each refusal as it is: "its messages are imported first (slice-012f)"; "other references wait on item 27"; "a label on any other row waits on item 27: label a message"; and "can't be read as AGENTS", which names the parser's word. A person in another repo can't look any of them up. **To do:** each says what can be done now, and nothing of what's to come; the catalog's own lines that name an item, as `label`'s, the same. **Two more, by a search of every package's code, 2026-12-29, not messages' and so not in slice-049's step:** `workspace/sections/branchNaming.ts` names slices 003a and 003c in what it says of who makes commits. **When:** as messages move out, in slice-049's second step, once its comparison with the old dalbo has passed, so the words are changed by themselves. _Needs first:_ slice-049a.

380. **A software principle names, where it's written, the code and the checks that hold it.** devalbo, 2026-12-29, of cl-rp1's ask 55: "this doesn't have to trace literally to sections of code or to features that are existing... at least not yet... maybe once we're able to trace everything, it might be worth doing in place references". **An idea, not to be designed yet:** the principles stay as they are till dalbo can trace a slice, its code and its checks. _Needs first:_ that tracing, which no slice has.

381. **Some of our tests take it that the computer has 13 cores or more.** cl-rp1/908, 2026-12-29: slice-046f1's scenarios say "lets 13 workers", which is the settings' limit, and one with fewer cores comes under it. Every check runs on one computer today, so nothing is wrong yet. **When a check is to run anywhere else,** as in slice-003d's clean room, each such number is made one any computer has, or is given to the test. Whoever takes it looks for the others first; only these are known.

382. **Done 2026-12-29: on `main` at `a3ebef87`.** **Words for `AGENTS.md` and `AGENT_CONDUCT.md`: what a slice runs before its hand-off.** By devalbo's word of 2026-12-29 (cl-ops1/1300), for the next candidate, by cl-ops1; the guide has it already, in `processes/merging.md` 1. They're in cl-albo1's message to cl-ops1 that answers 1300, old beside new. Done when they're on `main`.

383. **Each test is logged by the runner, and a landing compares how many there are.** devalbo, 2026-12-29: "for the test records, i feel like we could log it via the runner instead somehow", then "yes" to cl-ops1's four points (cl-ops1/1309). **slice-047h,** its done agreed (ask 247): `slices/slice-047h/idea.md`. Till it's built, cl-ops1 runs `pnpm tests:kept` in the background after the push, and looks no names up. Behind what slice-049 waits for.

384. **Done 2026-12-29: on `main` at `41ee85dc`.** **The old forms' reader of the approved lists is taken out, in the landing after slice-047d's.** slice-047d compares each list with `main`'s, and as it lands `main` has the old forms, so it needs a reader of those. Once it's on `main` and each branch has taken `main`, nothing reads them. Done when it's gone from the code. Let by devalbo, 2026-12-29: "2 - ok".

385. **What we take for so of each library is held by one set of tests for that library.** devalbo, 2026-12-29: "how could we have set things up so you wouldn't have done so much duplicative testing of a library that should provide capabilities/features about these things we hopefully don't have to make concerns of ours?"; the way is cl-rv1's (999, 1000), in the guide's test design now. Evolu first: which tests hold what it does and nothing of ours, gathered in `packages/store-evolu`, those said twice taken out, and each slice's "only tried" rows pointing there. Then SQLite, Vitest's reports and git. Done when a library's upgrade says which tests to look at, and no other package tests it.

386. **Item 78, `facts restore`: look at Evolu's own export again as it's designed.** cl-rv1's trial (`slices/slice-062b/trial-by-cl-rv1/exported.ts.txt`): the export was whole in 6 of 6 taken beside a writer, 15 ms at the most, but it isn't encrypted, so put back as the store's file it isn't opened. A command could build the encrypted file from it, table by table, about ten lines. It would take the place of slice-062b's copying, its waits and its journals. **To settle first:** exporting opens the database, and opening makes the tables this dalbo has, so it wouldn't be the store as it was before a migrate.

387. **A line of a log whose id isn't the one its fields make is told, and not taken.** A fact's id is made of its content, but nothing checks that as a log is read: two lines with one id and different fields are both given, and nothing is said (cl-vk7/854, found in slice-062c). So a line changed by hand, or by a merge, in the JSON store would be read as it was changed, while SQLite and Evolu have it as it was. The comparing of stores wouldn't say so: it goes by id and author alone (`packages/dalbo/src/facts/parity/gaps.ts`), where devalbo said, "let's compare for now, but be aware that verification with ID would be nice to have". **To settle:** whether each read checks it, which costs a hash a row over about 100,000, or only `facts copy`, a checkpoint and the daily; and what the other two stores do with a row changed in place. **A slice of its own, after slices 062b and 062c land, which land without it:** let be by devalbo, 2026-12-29T04:45:37.537Z: "ye" (ask 253). What done means is agreed with them before it's designed.

388. **Done 2026-12-29: on `main` at `a3ebef87`.** **Words for `AGENTS.md` and `.claude/commands/dalbo.md`, at the next landing: an approval has its time.** devalbo, 2026-12-29T04:37:44.916Z: "yes, and anywhere else approvals might be required". In both, `--because "devalbo: <their words>"` becomes `--because "devalbo, <when, to the time>: <their words>"`. In `AGENTS.md`, under the rules that catch agents out: "**An approval of devalbo's is written with its time, never the day alone** (devalbo, 2026-12-29): in an approved list, an ask, a plan, `--because`, a landing's go. `said-at.ts` prints what they said and when; the guide's `processes/messages.md`, An approval has its time." By cl-ops1. Done when both say so on `main`.

389. **What slices 046f1, 062b and 062c left that nothing uses: 21 names.** cl-ops1/1339, 2026-12-29, from the daily. slice-062d takes them out, but what its scenarios use (its fourth draft, step 6). From now on a hand-off runs `pnpm dead-code` and says what's new. Done when it names none of them.

390. **No code but the stores' knows which store it has.** devalbo, 2026-12-29T13:23:09.636Z, to cl-ops1: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store, so they should be using the "store interface" and if we're not doing that somewhere, that needs to be cleaned up before 49 can happen" (cl-ops1/1343). **slice-062e and slice-062f,** both before any more of slice-049 (devalbo, 2026-12-29T13:35:10.052Z: "i approve to the split, but both should be completed before we get back to 49 work"): `slices/slice-062/no-store-known.idea.md`.

391. **Closed by slice-070, 2026-12-29:** the spike is done; its fix is slice-070a now, and a slice after slice-049. **`dalbo slices` is slow: a spike.** devalbo, 2026-12-29T13:23:09.636Z, to cl-ops1: "can we create a spike to investigate the dalbo slices performance issue - that should be addressed immediately?" **slice-070,** `lLNsgfgK`, looked into by cl-vk7 at once. **Its page is written:** `slices/slice-070/spike.md`, `slices` from 1.05 s to 0.44. The fix is `slices/slice-070/fix.idea.md`, right after slice-049's breaking apart (devalbo, 2026-12-29T13:43:07.097Z), but for its first part, slice-070a, now. It ends in a page: where the time goes, measured; what would fix each part; what each would cost. No code of it lands.

392. **The stores together finish by themselves a write that was killed between two of them.** devalbo, 2026-12-29, of slice-062d's `kept-whole`, which they can't keep: "for 62d, we might have to accept that and maybe compensate somewhere else instead?" So slice-062d accepts it, by `together-or-told`, and this is the making up for it. **Today:** the next command to read those facts is refused, `STORE_PARITY`, and so is every other, till somebody runs `facts copy`. **Suggested by cl-albo1:** the combined store does what `facts copy` would, under the same lock, before the next write, and says so in a line; so no command knows of it, as item 390 asks. It's safe to finish and not to undo: a fact is never changed, and its id is its content's. **To settle:** a read, which writes nothing, either is refused as now or finishes it too; an author's own Evolu database is written by them alone, so a gap there waits for their next write; and how large a gap is a killed write and not a store that's lost, which stays a person's to look at. In slice-062f, whose done is agreed (devalbo, 2026-12-29T13:49:31.450Z): another author's gap in Evolu stops nobody else, and a line says so.

393. **Each kind of the daily's tests is a run of its own, asked for by name and kept.** devalbo, 2026-12-29, to cl-ops1, after 13:51 UTC: "maybe the dailies should run individual levels of checks bit by bit rather than try to do it all as a single command". `--before next-day` runs them all; slice-047e's checks by name can't be given with a step, so it doesn't bring this. What done would mean is in [daily-by-kind](slices/slice-047/daily-by-kind.idea.md), ask 259. Till then `run-parts.py` has moon do it.

394. **A relay's value typed after a joined dash is kept, in two commands.** cl-ops1/1349, 2026-12-29, by a new seed of the daily's: `view checks x —relay <value>`. **Why, found by cl-albo1:** Optique takes `—relay` for one more plain word wherever a command takes any number of them, so the line is read; and `byPlace` (`packages/dalbo/src/recording/scrub.ts`) then looks up `—relay`, where the list has `--relay` alone. `records checkpoint` does the same, tried; `view conflicts`, `cmd` and `slices` don't. An address that begins `ws://` is withheld by its shape. **None was ever kept:** the records' logs have the word in three messages, and in no command. **A colon as well** (`—relay:x`, and `-- --relay:x` with no joined dash; cl-vk7/873). **Mended by cl-vk7, in a commit of its own on slice-070a's branch, for the next candidate** (devalbo, 2026-12-29T14:05:47.376Z, to cl-ops1), with each way tested by name for each of the two commands.

395. **Where documents live when the store isn't files in git.** devalbo, 2026-12-29T14:17:30.357Z, reviewing item 15: "i think we will need to think through non-git stores in terms of how to record document type data... is this accounted for in workspace config already somehow?" **It isn't, by reading `main` at `a3ebef87`:** the config's four settings say nothing of documents. The one place that's named is the JSON store's root, in `dalbo-store.json`, which is this computer's and not the config's; plans, reviews and the guide are plain files beside it, by habit, and no fact names them. `docs/dalbo/system-of-record/` is written out in the code of the secrets scan. So a workspace on SQLite or Evolu alone has nowhere for a document. **To think through:** whether a document's text is in the store, or a file the store names with its hash; what a store that syncs does with a long text two people changed; and what a page is when nothing keeps pages. _With:_ items 15, 67 (the record's home), 68 (plans as facts), 151 (the kinds of document), 360 (where histories go), 96 (no repo at all); slice-062e, which asks "where is this workspace's records folder, or has it none?"; item 401, a records interface, which would be its answer.

396. **The checks a hand-off needs are agreed in the design, by name, and kept with what was run.** devalbo, 2026-12-29T14:17:30.357Z (`merging.md` 1 has the words). By hand from now, in each plan's Validation. **Wanted of dalbo:** the agreed names read from the plan, or a row of the slice's; `dalbo check` running just those and keeping it as one run, `--before hand-off`; and the two side by side, what was agreed and hasn't run being what's missing. **Today a run is kept only when `dalbo check` started it:** `pnpm quick`, `pnpm dead-code` and tests run directly leave none. _With:_ slice-068, whose checklist this is a part of; slice-047e, checks by name and steps as rows.

397. **Done 2026-12-29: on `main` at `41ee85dc`,** and no config of ours has `passWithNoTests` now. **A run of tests that finds no test fails.** cl-vk7, by cl-rp1/937, 2026-12-29: tests run without their config said "no test files found", and ended 0, so nothing had been tried and it read as a pass. **Where to look first:** which of our configs has `passWithNoTests`, and why it was wanted. Small. _With:_ item 319, a test that nothing runs.

398. **Done 2026-12-29:** it builds the class, and runs the rules `lint-counts` holds too, since the one about an error's name is one of those and the plain lint never had it. Tried on slice-066's second contract, whose two names it refuses. It found one in slice-003e's contract too. **`contract-check` builds a class from each error's interface, under the repo's lint.** cl-albo1's idea, asked for by slice-062b's retro (cl-rp1/937): devalbo was asked twice more for names the lint refuses (asks 249 and 251). It's a script on `records`, cl-albo1's to change, before slice-062e's contract is shown to anybody.

399. **`dalbo view conflicts` tries each branch against the open candidate as well as `main`.** cl-ops1/1360, 2026-12-29, after devalbo's word on the open candidate (2026-12-29T14:26:23.029Z): slice-047d fitted `main` and clashed with slice-023l, which was in the candidate. The candidate is found by its branch's name, by the rules `dalbo config` has already, so it waits for no row. Small. _With:_ slice-048a, the branches ahead of each; slices 046h and 046i (`slices/slice-046/queues.md`, its end).

400. **Which repo it is, is one answer wherever it's asked.** cl-vk7/886 and cl-rv1/1028, 2026-12-29, each tried: in the `records` worktree, whose branch has a beginning of its own, dalbo takes it for another repo, so it would look for a store in another folder; and a clone cut short, as a CI makes, is another repo each time. Nothing has gone wrong by it that we know of. **Suggested by cl-albo1:** it's asked of `main` and not of what's checked out, and a clone cut short is refused, saying how to have the rest. It must give today's letters in each repo that has a store, or its stores are lost: this one, and `9b73c90f1043` on this computer. **How a repo's ID is come by is git's package's alone,** once slice-066 is there (devalbo, 2026-12-29T15:57:47.502Z: "each repo type should be able to come up with its own unique identifier and identify itself"), and IDs may be redefined where the design is better for it (16:00:16.321Z). **To settle, from cl-vk7/889 and cl-ops1/1381:** what's asked where there's no `main`, or it has another name; an older history merged into `main`, which asking `main` doesn't mend; `main` has two first commits already, and dalbo takes the last that git lists, by git's order and no rule of ours; and a line in a committed file, with today's letters first, as another way, which would hold in a clone cut short and on `records`. _With:_ the slice after slice-049's breaking apart, where it comes to be asked once a command (devalbo, 2026-12-29).

401. **A records interface: what keeps the system of record is asked in dalbo's words, and where it's kept is behind it.** devalbo, 2026-12-29T15:41:24.687Z: "maybe we need a "records interface" as well (post 49)". A maybe, and nothing is designed; what done means is devalbo's to agree first. **What there is today, by a search of `main` at `a3ebef87`:** the records' folder is the JSON store's `root`, read in some ten files; `records checkpoint` commits it, by git; and the documents beside the store, plans, asks and reviews, are files that dalbo mostly doesn't know of. **Three slices come near it, and none is it:** slice-062e has one question for where the records are, `recordsFolderOf`; slice-066 puts the checkpoint's git behind version control's interface; and slice-049 makes "records and commits" a part of its own, which is where this would start. **Pages are part of the question:** devalbo, 2026-12-29T15:41:53.186Z: "this records interface might be related to the "pages" concept, also". A page is made by dalbo from the facts, and is kept today only by the JSON store, beside its logs (`KeepsPages`); so a workspace on SQLite or Evolu alone has none. **One way it could go, cl-albo1's:** the records interface keeps documents, those people and clankers write and the pages dalbo makes, and a store keeps facts alone. Then no store is asked whether it keeps pages, which is the one feature a command may still ask of a store (slice-062e), and a page can be had whatever the store. **To settle:** how a page stays in step with a write, which the JSON store's own lock does today; and what a checkpoint commits as one. _With:_ item 395, where documents live when the store isn't files in git, which is the same question from the other side; item 370, a command prints a page's own text; slice-019, one home for each document, reached from anywhere by reference, designed 2026-12-15 and never started; and, of `docs/requirements.md`, items 67, the record's home, a branch, a companion repo or a submodule, 68, plans authored as facts, and 151, the kinds of document. After slice-049.

402. **Slices and backlog items searched by title, each one found linked to its documents.** devalbo, 2026-12-29T16:02:30.562Z: "a seearch/slice should be able to link to its documents, so an interesting/useful title can be researched more thoroughly"; and before it, "maybe we need a fuzzier way to search for slice info as well, maybe more of a semantic type search rather than literal string matching". Today `dalbo slices` gives a name, and the plan's path for one that's started; a slice's idea, contract, drafts and reviews are in its folder on `records`, which nothing it prints says; and an item isn't in dalbo at all. **Wanted:** one short list of what matches, slices and items together, and with each, where its documents are and what it's linked to. So the next step is to open one, and not to search again. **It needs every title where a command can read it** (devalbo, 2026-12-29, about 16:04 UTC: "yes, a dalbo command to search for slices needs a way to get access to their titles"). A slice's is there: its name is a fact in the store, and `dalbo slices` prints it. An item's isn't, being bold words in one of two markdown pages; nor is a document's own, the first line of its file. **To settle:** items made facts first (item 63), or their titles read from the pages till then. **Later, if titles don't do:** matching by meaning; till then a clanker reads the short list for that. _With:_ item 63, `dalbo backlog`; item 173, slices related by what they cover; slice-019, a document reached by reference; item 401.

403. **A check's result takes a commit's hash of 40 letters alone, where dalbo's facts take 40 or 64.** cl-ops1, 2026-12-29, in slice-066's research: git with SHA-256 has 64. `packages/brands/src/checks/checkResult.contract.ts` has the 40, and `packages/facts/src/kinds/brands.ts` both. Small: the one regex, and its examples. _With:_ slice-066's second part, which changes what gives it the commit.

404. **Jujutsu behind the version control interface.** A package that answers slice-066's questions for a Jujutsu repo, held to the 34 scenarios of its suite, whose rows for it are there from the start, tagged `not-built:item-404` (devalbo, 2026-12-29T16:54:47.858Z: "we should add their rows now since we're establishing baseline expectations that will need to be met via implementation... we're also expecting failure because those implementations haven't been done yet"). slice-028, its trial, comes first. Not support for it now (devalbo, 2026-12-29T15:52:05.114Z: "no, don't add support"). What it can't answer as git does is in `slices/slice-066/research/version-control-survey.md`.

405. **Fossil behind the version control interface.** As item 404, tagged `not-built:item-405`. No trial of it is planned.

406. **One way to end a process, which logs who ended what, and why.** devalbo, 2026-12-29T17:10:12.644Z: "'killing a command' sounds like a good thing to route through a common interface"; before it, 2026-12-29T17:09:48.164Z: "if we kill a slice add or sliks tx or anything like that, log it for later analysis". **slice-072** (`9gNEfQko`), an idea, `slices/slice-072/idea.md`. slice-062f's second part logs a killed command as it's found afterwards, whoever killed it; this one logs it as it's done. Looked for first: `dalbo slices` by kill, stop, end, process and signal, and the backlog by the same: items 222 and 322, of test runs left going, are near it, and neither is it.

407. **A spike: is there a Fossil-centred way to do dalbo's stores, version control and records?** devalbo, 2026-12-29T17:14:32.874Z: "another slice should be if there's a "fossil-centric" way to impleemnt dalbo's stores/VCS/records"; then "this is a spike"; and 2026-12-29T17:15:19.363Z: "part of this might be formalizing the different parts of dalbo's storage/record keeping and what the expectations of each are", of use to items 395 and 401 whatever is found of Fossil; and 2026-12-29T17:15:55.858Z: "yes, learning fossil is the first part of that spike". **slice-073** (`dMQkSYPz`), `slices/slice-073/idea.md`. Looked for first: `dalbo slices` by fossil, jujutsu, spike, records interface, version control and sync, and the backlog and the guide by fossil. Near it, and none of them it: slice-028, Jujutsu's spike; item 405, Fossil behind the version control interface alone; item 395, where documents live when the store isn't files in git; item 401, a records interface.

408. **A spike: how another repo would use dalbo, by command, by MCP, or as a library.** devalbo, 2026-12-29T17:20:49.203Z: "i'm wondering if code repos might like to consume dalbo via command (maybe as MCP) or as library/source code with library access to raw functions... this might be another spike". Its idea is `slices/ideas/ways-to-use-dalbo.idea.md`, till it has a number. Looked for first: `dalbo slices` by mcp, library, install, package, public and api, and the backlog and guide by the same. **Item 229, an MCP server in front of dalbo, is part of it now;** item 328, slice-049, makes the libraries it would give; slice-002e1 is installing in another repo; item 264, what's shipped checked as somebody installing it gets it.

409. **The tokens as text: where each one is, and whose turn it is, to check the monitor by.** devalbo, 2026-12-29T17:21:46.293Z: "as we implement the monitor, showing the raw tokens in a "text petrinet" view might be helpful to confirm/refute expected behaviors"; 2026-12-29T17:22:18.368Z: "this might be another "peer feature" slice that can help validate monitor implementaiton". 2026-12-29T17:28:09.365Z: "ideally, we could replay the token view as well, from a point in time and for a number of steps or wall time". **slice-042d** (`CgGcmrJJ`), `slices/slice-042d/idea.md`. Looked for first: `dalbo slices` and the backlog by petri, token, monitor and workflow. Near it, and none of them it: slice-034, the net drawn and checked, and its trial on real messages, `poll-next/`; slice-042c, the screen of monitors; item 209, `dalbo view polls`, whom to poll and why, which would read the same tokens.

410. **A command that lists what's there twice: slices added alike, and messages sent alike.** devalbo, 2026-12-29T17:40:31.718Z: "i'm fine, as long as we can retroactively identify duplicate slice add and sliks tx". By hand till then, `slices/slice-062f/second/trial/duplicates.py`, in under a second over 6,967 of them. Alike is the same author and every row the same but for the time, the number and each id made from those, at two times. Of use after a kill, and wherever a block may have been run twice. Not asked for by itself yet, and it holds nothing up.

411. **A spike: one tool, for any repo, that checks documents and the diagrams in them.** devalbo, 2026-12-29T17:52:28.245Z: "i think the concept of a document/embedded diagram reviewer/validator would be a useful generic tool"; and 17:52:36.769Z: "make a spike for this". **slice-074** (`uJGLCcmH`), its idea `slices/slice-074/idea.md`; what done means agreed, devalbo, 2026-12-29T18:23:17.026Z: "yes". Looked for first: `dalbo slices` by diagram, mermaid, document, render, link and figure, and the items' titles by the same. Near it, and not it: slice-032, slice-059e, items 327, 39 and 395, and `doc-links` of slice-023e.

412. **dalbo has a version number, or a build identifier that it says itself.** devalbo, 2026-12-29T18:26:38.386Z: "everyone should also have an expectation for how to identify the new build and confirm that themselves"; 18:26:56.948Z: "ideally, a version number". Before it, 2026-12-23: "i'd really love a build version number to lock this down and define the build", of which slice-045b built the time and the commit, and no number. **It's item 73's first half** (`docs/requirements.md`), which wasn't wanted yet on 2026-12-13 ("there's no rush to tag"); its tags and `CHANGELOG.md` stay there. **Today:** `pnpm dalbo --version` gives a time and 40 letters of a commit, and `packages/dalbo/package.json` has no version. slice-002e1's plan has it as `0.0.0`. **devalbo, 2026-12-29T18:27:32.278Z: "or some type of build identifier".** A build has one: its name, `6aed73c1394a-20261229T160934660Z`, which `dalbo:use` says and `--version` doesn't. **Decided, devalbo, 2026-12-29T18:33:11.124Z: "for now, at least":** the name is the identifier, and `--version` says it first, in slice-045e. **What's left here, if the name turns out not to be enough,** is a number as well: the day and which landing of the day, `2026.12.29-5`, as its candidate is named, written by the candidate's last commit. `--version`, `dalbo:use` and a build's folder say it first, with the commit after.

413. **A clanker is reminded, every so often, to write down its retro notes.** devalbo, 2026-12-29T18:41:43.556Z: "and maybe a clanker or timer tells clankers every so often to jot down notes as they've been having them". Looked for first: `dalbo slices` by remind, retro, nudge, timer and note, and the backlog, the roadmap and the list of ideas by the first four: slice-002g is the retro as a command, and item 223 a reminder with a date; neither does this. **Still an idea, and not to be designed yet** (devalbo, 2026-12-29T18:42:53.823Z: "don't design it in now; it's still an idea"). **By habit since then,** in `building.md` 1 (devalbo, 2026-12-29T18:43:07.800Z: "you can add rule to guide now, but i don't want it to be mechanical yet"). **One way, for when it's taken up:** `poll` says it, in a line at its end, to a clanker with a slice under way whose `retro-notes/by-<agent>.md` isn't there, or has had nothing new for a time that's set in the workspace: `your notes on slice-041: nothing since 14:20. Anything not as you expected or hoped?`. A monitor's wake is a poll too, so it says it there. **Why not a timer, or a clanker:** each wakes one that's in the middle of something, or has nothing to do, and spends tokens on it. **What it leaves out:** a long build with no poll in it, which `building.md` has to hold.

414. **The simulator: several repos at once, busy by different amounts, as the user's attention moves.** An idea, not designed. devalbo, 2026-12-29T19:50:27.406Z: "simulator feature/idea: add concept of multiple repos with varied activity levels (assume user focus is primarily on one, but can shift occasionally, and go touch in a different once occasionally as well); also, give each "active clanker" its own worker (active defined as used a worker within a prior tunable/configurable period)". An input: most of the user's attention is on one repo, it shifts to another now and then, and it goes to a third for a moment and comes back. The repo it's on is busy, and the others are quiet, but for what was already running there. **A case to play,** devalbo, 2026-12-29T19:51:55.352Z: "case in point, bfg monorepo has been quiet for quite a while, but could become busy tomorrow and my focus goes there, so clankers here become less active". So a shift can last days, as well as a moment; a repo that's been quiet can become the busy one overnight; and the one that's left goes quiet as its clankers finish what they had, which by item 415 gives their workers back. **What slice-031h5 has of it:** a suite says its repo (`workspace`) and that repo's most; its crew is of one repo, and nothing says where the user is. **To ask, when it's taken up:** how often it shifts and for how long, from the shared record or made up. Looked for first: `dalbo slices` by simulat and worker, and the backlog, the roadmap and the list of ideas by simulat; none has it. _With:_ item 415, slice-031h5.

415. **Each active clanker has a worker of its own, tried in the simulator first.** An idea, not designed. The same words: "give each "active clanker" its own worker (active defined as used a worker within a prior tunable/configurable period)". A rule to play against today's, beside the four of item 374: while a clanker has used a worker within a set time, one is kept for it, so its small checks begin at once however much a big suite has. **What the simulator would show:** how much sooner short runs begin, and how much longer the big ones take. **What bears on it:** the shared record says who started each run, but slice-031h5's file leaves people out, so a suite would have to say which clanker by a number. And to settle: with 13 workers and several repos (item 414), what's done once the active clankers are nearly as many as the workers; and whether a kept worker nobody's using is lent. _With:_ items 372 to 374 and 414, slice-031h5.

416. **An approved list that lets something by says who approved it.** cl-vk7/928, 2026-12-29: with slice-066's new list, `starts-git.approved.json`, its `approvedBy` emptied passes every check. `lists-held` compares each list with `main`'s, and asks nothing of one that `main` hasn't got (`heldTo.ts:43`, as slice-047d planned it). **By cl-albo1:** `lists-held` asks it of every list, new or not: where it has rows, either the list has an approval, or each row its own. All of today's pass that: four have the list's, `switched-off-checks` has each row's, and the others have no rows. The refusal is one there is, `no-approval`. **Where:** in slice-066 before it lands, since it brings the first new list, and what's found in a slice is mended in it. **Approved** (devalbo, to cl-albo1, 2026-12-29T20:24:32.585Z: "yes", ask 289); its contract is `slices/slice-066/listsHeld.contract.ts`.

417. **`dalbo cmd` runs the rest of a landing's lines too: installs, checks, builds and pushes.** An idea, not designed. devalbo, 2026-12-29T20:31:32.133Z: "why shouldn't dalbo cmd run those pushes, installs, etc... ?". **What's there:** a push is refused by devalbo's own words of 2026-12-13, "ok to running git lines in block, except for pushes" (slice-013a, Design 6). The rest were never asked about: Design 12 lists dalbo's commands and nine of git's, so that no line goes through a shell, and gives no reason against `pnpm install`, `pnpm check` or `pnpm dalbo:build`. **What's changed since:** cl-ops1 runs the landings, each after devalbo has seen its lines and said go. `dalbo cmd` has been run by nobody, by `dalbo usage`, 2026-12-29: a landing's blocks are mostly lines it refuses. **One way, for when it's taken up:** the programs a block may run are named in the workspace's config, still with no shell; what a line prints is kept in a file, its last lines shown; and a push is let by where the block has devalbo's go for it. Looked for first: the backlog by "dalbo cmd". _With:_ items 107 and 212, a block with its conditions; slice-003c, which lands by a command.
418. **A clanker takes what it has to do one thing at a time, and the exit code says whether it's for it to act on.** An idea, not designed. devalbo, 2026-12-29T20:46:35.949Z: "should "dalbo poll" command have an option to pop off items one by one, where the exit/response code tell it if the clanker should be involved in processing it? or maybe a new command family?" Kept with slice-071, whose queue it reads: `slices/slice-071/idea.md`, One at a time. `poll --exit-code` is there already, and answers for the whole poll.

419. **The clankers at work, watched as a game: a map of places, each clanker moving between them, live and replayed.** An idea, not designed. devalbo, 2026-12-29T20:57:19.246Z: "i had an idea for a visualization of clankers clanking and slices being advanced, from ideas to landing... something like a Sims type of game where there are "places to work" (like slices, groups of worker threads, maybe something else) and clankers animatedly working with some type of thought bubble and action to denote what they're handling when they're handling it... it should happen in real time, but also be "replayable"".

     **slice-075, a spike, after slice-042d:** devalbo, 2026-12-29T21:03:47.478Z: "add as spike"; 2026-12-29T21:03:54.888Z: "depends on 42d". It draws over that slice's steps, so it doesn't start till that's on `main`.

     **Near it:** slice-042d, the tokens as text, replayed from a time, whose steps it could draw; slice-034, a slice's life as a petri net, whose states are the places a slice goes through; slice-046, the views, and `--watch` (item 289); slice-031h5, the simulator, whose made-up days it could play as it does real ones; slice-042c, the monitors on one screen. None of them draws clankers in places. Searched for: animated, visual, replay, live, simulator, dashboard, browser, in the slices, the backlog and the ideas.

     **cl-albo1's notes, for when it's taken up:**
     - **One list of events, and live is a replay that has caught up.** So the two can't show different things.
     - **What's kept already:** each command run, by whom and when; each message, and when it was seen and answered; each slice's state, and when it moved; each run of checks.
     - **What isn't:** what a clanker does between commands, reading, thinking or writing code. The bubble says what's known, its last command or the message it has in hand, and since when; it never makes one up. Who had which workers is known as it happens, and whether that's kept for a replay is to be looked at.
     - **It only reads.**
     - **Places, to begin with:** the ideas, the design desk, each slice being built, the review desk, the workers, the candidate, `main`; and devalbo's desk, where what waits for them piles up.

420. **One planter of faults that every clanker uses.** cl-rp1/982, 2026-12-29, from two retros of that day, by cl-rv1: each of us writes our own script. It takes its faults as a file, prints its own totals, and stops where the run with no fault in it fails. _With:_ item 362, StrykerJS, which makes up its own faults; this one plants those somebody chose. **StrykerJS can't do that,** by its docs and code: it has 16 kinds of its own, and no plugin adds one (cl-vk7/992, 2026-12-30). So this stays, whatever its trial says.
421. **One script that runs a package's tests,** so that nobody types the line with `PATH` in it. cl-rp1/982, 2026-12-29: cl-rv1 has slipped on it three times.

422. **`dalbo interrupt`: a clanker partway through its work is turned to something else, and goes back.** devalbo, 2026-12-29T21:23:44.595Z: "one thing i'm leery of doing is interrupting a clanker while it's coding because there's a review waiting for it"; 21:25:25.660Z: "would it be better to put it into the poll prompt, which is usually what i interrupt with"; 21:26:31.603Z: "i feel like maybe we need a "dalbo interrupt" command for this to go into, tailored for interrupting clankers to handle not-necessarily-related messages". Looked for first, "interrupt" in the guide, the backlog, the ideas and slices 042 and 071: nothing.

     **By hand since then:** the guide's `processes/messages.md`, Interrupting: the place saved, the messages done, and back. **`poll` keeps its words,** and one forced on a clanker partway through its work is a smell, which it names, and turns into an interrupt (devalbo, 2026-12-29T21:28:23.350Z: "although maybe one can morph into the other if i can figure out it ended up being forced into"; devalbo, 2026-12-29T21:27:56.494Z: "no, it becomes a smell if i use poll instead of interrupt when i force it").

     **To be built:** the command, a read as `poll` is, whose words tell the clanker the four steps. **Whether `poll` can tell by itself that it was forced:** dalbo sees changes not committed in the folder it's run from, but polls are run from the main checkout, and only the session knows its turn was cut short. So it's the clanker who tells, till something better is found. _With:_ slice-071, whose queue would keep the place; slice-042b, what a clanker is told as it wakes; the trial order in `processes/roles.md`.

423. **A spike: what dalbo decides by and what it only reasons over, told apart, and whether each wants a store of its own.** devalbo, 2026-12-29T21:39:26.533Z: "i think maybe a theme that's emerging is that "critical data/metadata" goes into one form of store and supplemental or "data to reason over" goes into more of a records store or more of a "for purpose" store?" **slice-076** (`wbOSDO3c`), `slices/slice-076/idea.md`, linked to the Fossil spike, slice-073 (item 407), by devalbo, 2026-12-29T21:40:46.354Z: "yes, and link it to the fossil spike". Not begun till devalbo says.

424. **The plan check looks up each run that a plan names.** cl-rp1/986, 2026-12-29, the retro of slices 062d and 041: both plans named `integration` in `vitest-preset`, which has none, and no reader saw it. **What would do it:** the plan check holds each package and kind of test in Validation to `dev-checks.json`, which says where each check runs. By-hand script today, `plan-check/`; dalbo's own when plans are.

425. **One list of what the guide's pages say that's true only once a slice lands,** for the landing to act on. cl-rp1/986, the same retro; cl-albo1's own note: seven places said "in use when it lands" after it had. **What would do it:** each is written with its slice in one form of words, so that a search at the landing finds them all, and the landing page lists them. **By hand from slice-066 on:** "(slice-NNN, from its landing)". _Near it:_ slice-074, which checks a document against what it says of the code.

426. **Naming conventions kept track of, and freeform text that settles, by use, into forms a program can read.** devalbo, 2026-12-29T22:33:11.915Z: "if we are using naming conventions (ala git branch names, maybe?) this would be an interesting thing to keep track of - there might be some relationship between branded types/string formats and tools that let you use "freeform text" - we might be able to "evolve" through use our way into canonical representations in a 1-dimensional string format". An idea, and nothing is designed. **What there is of it already, cl-albo1's reading:** forms that began as a habit and are read by a program now, a branch's name (the config's `branchNaming`, which says a branch's kind from its name) and an approval, `devalbo, <time>: "<words>"` (`lists-held`); some that are still a habit, held by nobody, as `cl-rv1/1070#2` for a finding, `(slice-NNN, from its landing)` in the guide (item 425), and a message's entries, `handed off: <slice> at <hash>`; and the brands, each of which is a form with its check. **So there may be a path:** written freely; seen to repeat; given a name and a pattern; read, and refused when it's wrong. _Near it:_ slices 003c, 035 and 074, and item 425.

427. **A fork: one slice's work that goes two ways, and has to come back together before it's done.** devalbo, 2026-12-29T22:28:30.088Z, to cl-vk7: "can the parent slice be considered done without step 5? if not, no... that is more a fork"; then 22:28:58.981Z: "but maybe the concept of a fork would be helpful for you to handle these divergences?" An idea, by cl-vk7/951, and nothing is designed. **How it differs from a subslice:** a subslice can be done by itself, and a fork can't. **cl-vk7 would keep of one:** the commit it left from, what each side is for and waits for, who joins them, and that the slice isn't done while one is open; and few of them, and short, since each is a merge owed. **To settle:** whether it's a word in the guide or something dalbo keeps; whether going on by a guess while a question is out is one; and its name, as the guide's `concepts.md` has "fork" already for a clanker trying things out apart. _Near it:_ `.implementation` and `.verification`, which are planned so from the start.

428. **The approved lists are joined by a program when two branches meet.** From devalbo's question, 2026-12-29: "are there areas that might be modified that could be separated to reduce merge conflicts?" Of 482 merges since 2026-12-20, 109 clashed: 69 with an approved list among what clashed, and 33 in nothing else. Mostly two branches lowered the same count, so a list for each package wouldn't mend it (`slices/slice-049/parts/proposal.md`). By hand today: `main`'s taken, then `pnpm lists:today`. **What would do it, to be settled in its design:** a `--settle` for `lists:today`, as `imports:by-name` has, run in a merge that's stopped; or a merge driver of git's, which needs a setting in each clone. **It has to keep:** that a row nobody approved is never let in by a join, and that each number is counted again after it. _With:_ slice-003c, whose notes have the driver already. **No slice of its own, 2026-12-29:** devalbo asked, 2026-12-29T22:56:03.786Z, "didn't i suggest something a little while back and we decided it probably wans't worth it?" Near enough: of git-assembler and git-machete, that evening, the conflicts were found to cost minutes and never to be what took the time (item 309); and 2026-12-24T21:40Z, "ops1 can resolve conflicts... we shouldn't overconcern about preventing conflicts, more about detecting them early". So it's kept for slice-003c.

429. **The middle of dalbo as wasm: a spike.** devalbo, 2026-12-30T04:35:07.803Z: "yes... for all these splits, we need to be able to support a "Node dalbo" vs a "browser dalbo"... and ideally allow as much of the non-Node and non-browser specific dalbo parts to compile down to wasm at some point". Looked for first: item 74 and its slice-003a2 have browsers, and nothing has wasm. **What it would find out:** which ways there are from TypeScript to wasm, by their own docs, since most either carry a JavaScript engine along or take a language that only looks like TypeScript; whether zod runs there; and one small part tried whole, messages the likeliest. **What it's for: a "build that runs everywhere"** (devalbo, 2026-12-30T04:40:26.999Z), and not speed or a sandbox. So the first way to try is the one that carries an engine along, since nothing is written again; what it finds out is the size, how it starts, and which places can run it that can't run the JavaScript as it is. After messages is a package. An idea, not designed.

430. **What's cleared from the shared record of workers, and when.** cl-ops1/1546, the daily of 2026-12-30. Looked for first: slice-031h2's plan guessed under 1 MB a day, and said "Nothing clears it yet: the dailies say its size"; item 363 and slice-031h6 are for one that's broken. **Measured, 2026-12-30:** `shared.sqlite` is 7.5 MB after four days, so 2 MB a day, or some 700 MB in a year; its `-wal`, 4 MB, is about where SQLite starts it over, so that part isn't expected to go on growing. On 2026-12-29 it was 1,957 runs, 2,948 suites and 11,194 changes. Nearly half is `changes`, of which dalbo reads the last alone. **What it costs today:** little. Two reads go over all the old runs or suites, `everRunIn` and `endedOf`, so they slow as it grows. **What would do it, cl-albo1's proposal:** rows older than some days go to a file of their own for the month, and aren't lost, since the simulator's ideas (372, 373) are tried on what really ran. **To mind:** a worktree's older dalbo writes the same file; and it's done with nothing running, or a few rows at a time. **When:** after slice-049, or sooner where the daily has it over 50 MB, about three weeks from now; that number is a guess. Not designed.

431. **The libraries brought up to date, once slice-049 is in.** devalbo, 2026-12-30T13:15:45.125Z, to cl-ops1: "agreed about library upgrade slice after 49". The list, with what each gives and could break, is `dailies/2026-12-30.md`, "The libraries": pnpm, which has the security fixes; oxlint and its plugins; oxfmt, in a commit of its own; oxc-parser, not while slice-057i runs the codemods; knip; vite. Each version is looked up again, and asked of devalbo by its exact number, when the plan is written. **Item 440, a least age for packages, is asked first, with that plan.** It's slice-077, `lbIkPoO3`, with no owner. **It's part of a theme, quality of life improvements, second on the roadmap, with a tooling spike beside it:** devalbo, 2026-12-30T13:59:31.955Z: "let's think of maintenance as "quality of life improvements", since we should maybe try to do a tooling spike while we're upgrading our dependencies". What the spike is to find out is agreed (ask 317): `themes/quality-of-life/tooling-spike.idea.md`.

432. **A spike: dalbo run in a web server, and what it says read on a web page.** An idea, not designed. devalbo, 2026-12-30T14:05:23.504Z: "next tooling spike... maybe running dalbo in a webserver with content available via webpage". The next in quality of life improvements, after slice-078. **Looked for first:** slice-026 has read commands and pages as routes of one router, for the terminal and files; item 74, dalbo itself running in a browser. **It's neither, and less than the second:** dalbo stays on Node, as it is, and the browser only shows what it says. **cl-albo1's proposal of what it would find out:** whether the reads there are, as `slices`, `view questions`, `view clankers` and the pages, can be asked for by address and shown with little code of their own; whether a page can keep itself up to date; and what slice-026's routes would have to be for one table to serve both. Reads alone, on this computer alone, in a throwaway clone. **Near it:** slices 046a and 046d, views that stay on the screen and dashboards of them, which a page might do for less; so it's worth having before those are designed.

433. **`dalbo runs` says "failed" of a run that somebody stopped.** cl-ops1/1557, 2026-12-30: two of cl-rp1's whole checks had ended "failed" with nothing named, and cl-rp1 had stopped both by hand (1035). So the next reader looks for a fault there isn't. **What would do it:** a run that's stopped says so, and what it had done; `runEnded` has `stopped` already, for one that never ended. **Near it:** slice-067's rows for a run, whose `checkRunEnded` has a null exit where a signal ended it.

434. **Only dalbo's adapters and its programs may import from `adapters/node/`.** cl-rv1/1136, 2026-12-30, asked whether a check should fail on it. Yes: dalbo is to run on more than Node, so what's Node's is handed in. **Counted at `ee3c64f4`:** of dalbo's `src/`, one file outside `adapters/` does, `commands/signed/faultsFound.ts:5`, slice-062g's, which is being mended (cl-rp1/1035). So a fence starts at none. **What would do it:** a row in `oxlint.config.ts`, beside the stores'. It goes with slice-049's sixth step, each part's own ports; till then reviews catch it.

435. **An idea, not designed: how a tool that's being made in a repo that has dalbo should start.** devalbo, 2026-12-30T14:40:36.536Z: "something to consider... if i install dalbo into another repo where i'm developing another tool, should that tool start as a dalbo subcommand that uses the name of my tool?" **cl-albo1's advice, not yet answered:** no, where the tool is for its own users: it has its own name and program from the first day, or they'd need dalbo to run it, and moving it out would change every command they know. dalbo itself began inside devalbo's repo, as `slik`, and is still being brought out. Yes, perhaps, where it's a helper for working in that repo: then `dalbo <name>` is a fair home, and dalbo would need a way to be given a command by the repo it's in, which it hasn't. **What a new tool could have of dalbo either way:** how a command is made, its catalog entry, then its parser, then its scenarios, as packages to build on, once slice-049 has made parts of them. **The case devalbo has in mind,** the same day: "the bfg command in bfg monorepo is the first thing that comes to mind", then "also bfgc". By bfg's own docs, read at `7ce6e0de0`: `bfg` is for whoever plays, hosts or watches a game, so it's its own; `bfgc` turns a game into what the host runs, for games outside that repo too, and is to be published "as part of the `bfg` command" (bfg's roadmap), so it's `bfg`'s and not dalbo's; and bfg's process scripts, as its candidate, its landing and its hand-off, are what dalbo takes over (item 271). _Near:_ slice-002e1, installing; slice-078.

436. **[slice-040c, 2026-12-30.]** **The 28 scenarios of `slice start` and `slices` that wait for git are run.** cl-ops1/1575, 2026-12-30, by devalbo's rule of that day that a reader can confirm a skip makes sense. They were tagged `blocked-by:slice-002e` before there was a git that a scenario could ask, and have never been run in a check: unit tests hold them, and one run by hand on real git, in 2026-12-11's validation, all but SLICES-14. **What would do it:** the stand-in for git that slice-044 made for `slice start`'s scenarios, with the few steps the 28 name, as "slice-001's branch has been made with its plan committed". None of dalbo's own tests runs real git, so these wouldn't. **First, each is read beside START-39 to START-44:** one that says the same as a later one goes, and not twice. **Done when:** none is skipped, and each either passes or is gone, with why.

437. **[slice-062j, 2026-12-30, on the backlog.]** **Two dalbos making one Evolu store at once: one was refused, once.** cl-rp1/1052. Deferred by devalbo, 2026-12-30T15:12:56.939Z: "the evolu store can be deferred as a backlog slice... document it and let's move on". What was seen, what isn't known, and what to do on meeting it again: [making-at-once.idea.md](slices/slice-062j/making-at-once.idea.md).

438. **[slice-079, 2026-12-30; quality of life.]** **How far a slice in build has got: tests and scenarios passing, failing and skipped, and coverage.** devalbo, 2026-12-30T15:38:32.015Z, and 2026-12-30T15:40:21.368Z, "yes", to putting it here. Each run writes the numbers already, and no command reads them. What there is, what it might be and what's to settle: [build-progress.idea.md](themes/quality-of-life/build-progress.idea.md). After the open landing.

439. **A way on for a row that's too big for Evolu.** cl-vk7/1014, 2026-12-30, reviewing slice-062h. Such a row, in the other stores and not in Evolu, has every command that reads its kind refused, `STORE_PARITY`, and `facts copy` can't help: it isn't told the row is too big, so it stops at it each time. **Read in the code, and tried by nobody; none is known to exist,** since a write that's too big is refused before any store takes it. slice-062h says so to whoever meets one. **What it might be:** a row said once to be left out of that store for good, which every command then lets by; or `facts copy` told as `facts migrate` is. Looked for first: nothing in the backlog has it. After slice-049; an idea, not designed.

440. **No package less than a week old is installed, held by pnpm.** cl-ops1/1603, 2026-12-30, from cl-rp1/1058: slice-069a's lock file gained 155 packages, six of them 1 to 6 days old, and no check would have said so; cl-vk7 has put each a release back. **What would hold it:** `minimumReleaseAge: 10080` in `pnpm-workspace.yaml`, minutes, with `minimumReleaseAgeExclude` for those let by; cl-rp1 used just that for one install, and needed four names we have already, `ts-morph`, `@ts-morph/common`, `minimatch` and `@isaacs/nonrecursive-glob-match`. **What there is today:** a day, 1440, which is pnpm's own default (its docs, `minimumReleaseAge`), and is what the last install here is recorded as having. **It changes every install in the repo, so it's asked of devalbo,** with slice-077's plan (item 431), before that slice brings in many new versions at once. **To settle there:** a security fix, which can't wait a week, and what says when a name comes off the list. Till then by hand: [getting started](../../guide/processes/getting-started.md), section 2.

441. **The pages' lock is held for too long: message pages are made from every row in the store.** cl-ops1/1637, 2026-12-30, for devalbo: "tell albo1 about lock warnings so it can investigate". Over 2 s in 174 of some 3,370 holds since 2026-12-28T16:04Z, where the usual is 0.65 to 0.86 s; nothing failed. **Where the time goes,** by cl-albo1, reading the shared store at a load of 30, medians of nine: the logs read again 111 ms, their rows copied 31 ms, the messages looked up 240 ms, three pages' text 122 ms. Writing the pages wasn't timed. **What isn't known:** why some take 2 to 8 s, since 172 of the 174 reports have no steps for this lock. **What would help, in order:**
     1. **The report has steps for the pages' lock:** read, looked up, made, written.
     2. **The messages looked up from their five kinds alone,** and not from commands run and their measures, 69,920 of 127,650 rows: 127 ms for 240, the three pages the same, tried nine times.
     3. **Commands run and their measures in logs of their own,** so that slice-070a's reading by folder leaves them out. Today they're in the day logs with the messages, 125,518 rows of the 127,650, so it leaves out next to nothing. It changes how the store's files are laid out. First said in slice-070's spike and `fix.idea.md`.
     4. **The messages asked of SQLite, with an index there.** devalbo, 2026-12-30: "can't the index be stored in sqlite/store?" It can. Its tables hold the same messages, and have no index but each row's id. All 55,611 rows of messages were read from it in 390 ms the first time and about 50 ms after (cl-albo1, 2026-12-30); with indexes on a message's id and on who it's to, a page would need only its own. **To be settled:** the pages are the JSON store's, which may not ask another store, so the combined store would hand it the rows; and a workspace with no SQLite goes on as now. It may do instead of 3. After slice-049, with slice-070's other three parts.

     **What was running when the long ones began,** cl-albo1, by the rows of 3,372 holds: over 2 s in 4.3% with no check and no other dalbo command, 7.9% with a check that dalbo kept, 8.3% with another dalbo command and no check. So a busy computer about doubles it, but 102 or so of the 182 had neither. Tests run without `dalbo check` aren't in the rows, so those weren't seen. No clanker stands out (4 to 6% each).

     **The computer was overloaded at nearly every long one,** found by cl-albo1 at 19:30Z, 2026-12-30: of 179, 178 were at a load over 14, its number of cores, by the load each report keeps. The hold is no longer at a load of 200 than at 50, a median of 2.7 to 2.9 s, and the disk was quick. The load at the ordinary holds isn't kept, so how much more likely it makes one can't be said. **The longest yet, cl-albo1's poll at 19:28Z: 75.6 s,** 74 of them in no step, at a load of 54, with 18.9 GB swapped out a minute after, and as much once the load had gone, so that says nothing by itself. macOS adds swap as it needs it: its total is no limit. Short of memory is a guess, not tried: the report doesn't keep it, and could.

     **Any test suite running is what goes with it, and stress no more than the rest,** cl-albo1, devalbo having asked "could poll timeout be related to stress tests being run?" By the shared worker record, over the same 3,372 holds: none running, over 2 s in 0.4% of 691; suites but no stress, 6.7% of 2,601; a stress suite, 5.0% of 80. **So the count above, "neither" at 4.3%, was wrong in what it seemed to say:** it knew only of checks that dalbo kept, and most suites are run without. cl-rp1's stress run was going at the 75.6 s one (19:25 to 19:40Z), the only one of its size, so whether stress makes the rare very long ones can't be said from it. A throwaway store has its own lock, so it's the computer that's shared, and not the lock.

     **One more, cl-rv1's (1156):** its poll at 19:58Z, 2026-12-30, took 128 s, and waited 0 to 1 ms for locks, at a load of 53: `trouble/2026-12-30T20-00-15.555Z-4825.json`.

     **By store,** cl-albo1, 2026-12-30Tdevalbo having said "there are 3 different potential store culprits": in the 205 reports kept, the longest step or hold was the JSON store's in 136, its reads 72 and the pages' lock 64; Evolu's in 67; git's in 1; SQLite's in 1. The slowest of each were 119 s, 126 s and 32 s. These are slow commands alone, and the stores are read at the same time, so one kept waiting can look slow.

     **No slice for it now:** devalbo, 2026-12-30T18:54:03.340Z, "no", asked for one of 1 and 2.

     _With:_ item 345, settled threads set aside; slice-070's other three parts, after slice-049.

442. **Weeklies: a look back once a week, at what has improved and whether the roadmap is right, beside the dailies.** devalbo, 2026-12-30T18:58:48.301Z: "yeah, maybe we need weeklies". A maybe, but for its first part: 2026-12-30T19:17:03.725Z, "managing/updating the roadmap should be a weekly". What else might be in one, and which of the daily's parts might move to it: `themes/weeklies.idea.md`. _With:_ the theme process efficiency improvements.

443. **A recipe can become a command: named, and defined from the commands there are, with no code of its own.** devalbo, 2026-12-30T19:03:14.863Z: "with the way commands are evolving via "discovery", i feel like we're backing our way into how the language forth works"; and of filing this, 19:04:27.419Z: "yes". An idea, not designed. Looked for first, by "recipe", "alias", "macro", "compose", "query" and "as data" in the names of slices and the titles of items: nothing.
     - **What's like Forth already:** the catalog is its dictionary, a command in it from when it's first named; one that isn't built is tried by hand, by `/dalbo`; and wishes, the recipes page and `by-hand.md` show what's done again and again.
     - **What isn't:** a new word there is a line of the words there are. Here each new command is a slice with code, where some recipes are only a command and a filter over what it prints.
     - **Wanted:** a recipe given a name works at once, by its definition; it's made code only if it's used enough to be worth it, which `dalbo usage` would say.
     - **What it needs first:** commands that hand each other data, and not printed text. The views may be the first worth putting together: devalbo, of slice-049's areas: "view might be the foundation of query".
     - **What to keep that Forth doesn't give:** one catalog that everybody shares, so nobody has a language of their own; a description for each; and what goes in and comes out typed, so that two that don't fit are refused before anything runs.
     - **To settle first, by devalbo, as what the product is to do:** 2026-12-30T19:05:55.250Z, "the stuff that's "still to settle" is all about governance, change management, and adoption... essentially, product level concerns".
       - **Governance:** who may add one, and who says yes; whether it may write, or only read (reads alone to begin with, by cl-albo1's suggestion).
       - **Change:** what happens to those made of a command when it changes or goes; whether one has versions; who is told.
       - **Adoption:** how somebody finds one; when it's used enough to be made code; when one that nobody uses goes; whether another repo gets ours, or makes its own.
     - **Then, in the design:** where a definition is kept, and how it's tested.

     - **The case against, and where it was left:** not now, by cl-albo1. Little shows yet that anybody needs it; finding a command is the harder trouble; commands that hand each other data would cost most of it, and would let a clanker put them together in TypeScript; and a name can hide that a command is missing. **What would change that:** the same few recipes used again and again by several, or devalbo wanting to make commands without waiting for a slice.
     - **The conversation, word for word:** `ideas/item-443-recipes-as-commands.md`.

     _With:_ slice-016, the catalog as data; slice-041a, what's planned and not built; item 402, a search by title; item 408's spike, dalbo as a library; the guide's `recipes.md`.

444. **[slice-033d3, 2026-12-30: 1 to 3; slice-033d4: 4, and the swapping in 2.]** **A trouble report keeps enough to say why: waiting, memory, and what else was running.** devalbo, 2026-12-30T19:32:11.346Z: "when we report/record the errors, maybe we should consider including extra metrics?" An idea, not designed. It keeps today the times of the locks and of the steps, the load, the cores and one disk write. **What item 441's 75.6 s hold couldn't be told from:**
     1. **Time at work beside time waiting:** the processor time the command had, by `process.cpuUsage()`, beside the clock. Most of the clock and little processor is a command kept waiting; the two alike is dalbo's own code being slow. It would settle the most, and costs next to nothing.
     2. **Memory:** the most the command used, and how often it had to wait for memory to be read back from disk, `maxRSS` and `majorPageFault` of `process.resourceUsage()`; and whether the computer was swapping just then, by how much went in and out, and not how much is swapped: macOS has no fixed limit to be near. Node 26.15.1 gives the first two on this computer, tried; the swapping needs another way.
     3. **Steps in the pages' lock,** item 441's first.
     4. **What else was running,** by name, from the shared worker record.
     5. **The same few numbers for ordinary commands,** or there's nothing to compare with: that's why nobody can say how much more likely a load makes a long hold. **Kept on this computer alone, and not as rows:** 53,443 of the store's 127,650 rows are measures already, and reading them is part of what's slow.

     **To settle:** how many ordinary ones, all or one in so many; how long they're kept. A failure should have them too, and not slowness alone: to be looked at. _With:_ item 441; item 347, the same for a test that runs out of time, best by one piece of code; slice-033d, the reports.

445. **A type's import on a line of its own, all through the code, by a codemod.** devalbo, 2026-12-30T22:33:29.146Z, of bfg's style rule 35: "agree". `import { type X } from "./x.ts"` still loads `x.ts` when it runs, tried with Node's own type stripping, and at least 33 imports do that for nothing. **After slice-049 has moved the files,** since it reaches most of them. bfg's lint rule for it, `import/consistent-type-specifier-style`, is in ours already as layout, which nothing holds; it's made an error with the codemod. _With:_ slice-064's codemods; slice-049's sixth step, for browsers.

446. **[slice-023m, 2026-12-30.]** **The lint rule `comments/nullable-said-in-docblock` is taken out,** with its three rows. devalbo, 2026-12-30T22:33:29.146Z, "3 - ok", and 19:15:08.010Z, to cl-rv1: "that shouldn't trip a smell check" (asks 333 and 338). It counts the comment, and not the type that made the comment needed. A small slice, as slice-023l was for another rule.

447. **Each codemod is held, in its own tests, to the count of the lint's rule it serves.** From the retro of slices 056, 057g and 057h, by cl-rp1 (1090), 2026-12-30: `await-alone` took 121 places that the lint lets by. **Words for `packages/codemods/README.md`,** for the next slice that changes that package: "A codemod that serves a lint rule changes only what the rule finds, and its tests hold its count to the rule's."

448. **A store gives back what it couldn't do, and doesn't throw it.** From slice-057p's plan, by cl-albo1, 2026-12-31: ten throws in `store-sqlite` and `store-evolu`, and five in `store-json`, are errors the store interface promises, told apart by their classes in `store-combined` and dalbo. **What a design has to settle first:** a write is undone today because something was thrown, by SQLite's transaction and by the combined store, so a failure given back must undo as surely, and nobody may be able to forget to look. **Tried first by slice-057p's builder** (devalbo, 2026-12-31T03:42:44.136Z: "yes, except for why not give builder chance to clean up the throws on their own?"); what's left after that is this item's, with `store-json`'s five.

449. **Stress as a tag on a test, and not a type of test with a suite of its own: to be looked into.** devalbo, 2026-12-31T14:43:00.750Z: "also, i feel that when it comes to tests, we should investigate using stress as a tag rather than a whole test suite type". An idea, not designed. **There today,** on `main` at `d7c4090eb`: `stress` is one of the types in `tags.contract.ts`, beside unit, property and integration. It has a folder of features, a Vitest config, steps and a runner (`packages/dalbo/tests/stress/`), for 8 scenarios, all of them dalbo's commands run many times or at once. **Why it may be right:** the other types say what a test is run on, and stress says how hard it's pressed, so a test could be both; and a scenario or a property test there already could be pressed with no second one written. **What a tag alone doesn't give, and the look has to answer:** the many tries, counted; how many dalbos at once, and the gate that holds them to it; a run by itself, last, since other tests slow its tries past their bounds; and that a tagged test is left out of `pnpm check` for certain, where today its folder does that. **First to try,** by whoever looks: one stress scenario moved among the ordinary ones with a tag, and one ordinary scenario tagged to be pressed; then what's left of the runner. _With:_ item 308, the types and what each covers; item 359, STRESS-06's load; slice-031h5, the simulator; the guide's `test-design.md`, Which kind of test.

450. **`pnpm lists:today` names the file and line of each count that rose.** cl-rv1's wish, from slice-057o's retro (cl-rp1/1105), 2026-12-31. It names the package and the rule alone, and finding each place took a second run. _With:_ slice-047d, which made the command.

451. **The contract check counts the smells and the lint of the copy it has patched.** cl-rv1's wish, from the same retro. slice-057o's approved contract raised two counts, and its check hadn't said so. _With:_ `contract-check/`, by hand till slice-044b.

452. **A test run that's ended for making no progress prints what had failed already.** From slice-057f's retro (cl-rp1/1106), 2026-12-31: the reasons for what had failed before it stopped are lost. _With:_ slice-031h2, which ends such a run.

453. **Nine pieces of work on the roadmap page with no slice of their own.** devalbo, 2026-12-31, between 14:10 and 14:25 (UTC), cl-ops1's ask 32: "Eight to the backlog", and the ninth dropped if slice-057's parts have done it. Each is an idea till it's taken up:
     1. **The hook, and work spent and measured, for any agent:** rows 24 and 25, "slice-013b", designed and never added.
     2. **Every check runs in any project that uses dalbo:** row 18 and D23, item 287; after slice-002e1.
     3. **dalbo for the whole computer,** a project's own where it has one: D66; after slice-002e1.
     4. **One command that drives the whole daily:** D16, item 293.
     5. **The switch `messagePages`, once `sliksPages`, taken out:** D9, item 239, drafted; waits for ask 108.
     6. **A check that flags plain types left in an edited file:** D86; under slice-038.
     7. **`dalbo log`,** what happened, newest first: D25; under slice-046.
     8. **One table for every view,** with themes to swap: D33; under slice-046.
     9. **What's left of the lint's rules with 10 finds or fewer:** D4. **Not dropped, as it isn't done.** slice-057's parts were cut by package, and cleared every package they've had. On `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8` 42 such rules are left, 151 finds, and 146 of those are in `packages/dalbo`, where slices 057k, 057l and 057m have only some of its folders. It goes with slice-049's parts.

     The rows themselves come off `roadmap.md` at the first weekly, 2027-01-04.

454. **Five things a stranger meets with dalbo, that stop nobody who follows the install guide.** Found by cl-rp1 in slice-078 (1108), 2026-12-31, and in none of its patches: `init`'s own advice, followed, is refused twice, `STORE_REQUIRED` and then `ROOT_REQUIRED`; in a repo with no commit, `init` ends in a stack trace; on a second computer `slices` says to make a branch that's on `origin`; an older Node isn't refused outside this repo; and some of what's printed is about us, as "For the maintainer, git (from Code's by-hand implementer)". Each is a small patch, made when it's asked for. _With:_ slice-002e1; `slices/slice-078/installed-by-a-stranger.md`.

455. **Whoever installs dalbo may have an older Node than ours.** devalbo, 2026-12-31T19:26:58.365Z: "no, in a future slice, we should relax the restriction to node version"; asked whether for people who install dalbo, for our own work here, or both, 2026-12-31T19:50:00.992Z: "install" (cl-vk7/1072, 1073). So `engines.node` in `packages/dalbo/package.json`, `INSTALLING.md` and the `dalbo-init` skill loosen, `neededNode.test.ts` stops holding them to our `.nvmrc`, and that stays as it is. **Which version is to be found when it's built:** `@evolu/common` asks for 24.20.0 or later, and the build runs on the stranger's computer too, so both dalbo and its build have to run on it. A test then runs on the oldest one we name, or nothing holds it. _With:_ slice-078, item 454.
