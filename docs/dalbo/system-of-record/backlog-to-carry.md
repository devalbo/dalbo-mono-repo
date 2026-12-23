# To carry to `main`: backlog items, and words for AGENTS.md and the plan template

Drafted on `records` and carried into `docs/requirements.md` on `main` with the next slice's docs, as the backlog is kept
there (slice-016b's Design 5 does the same for commands named between slices). Each goes in as worded here, and leaves this page
when it has.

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
104. **`dalbo slices` over its 1 s ceiling under load.** The 2026-12-15 daily's part 6 (cl-ops1 msg 97): 1.22 to 1.33 s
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

109. **The questions waiting on anyone, a person or a clanker: a view of each, framed, and of what waits on its answer.** devalbo, 2026-12-15: "i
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
137. **`RelaySlow.relay`, and `StoreUnreadable`'s fields, branded.** cl-vk7's nit 8 on slice-022a: A17's `RELAY_SLOW`
     carries its relay as a plain string, against AGENTS.md's "Every string is branded"; a sweep of it with
     `StoreUnreadable`'s fields. _Needs first:_ nothing; small, but a rule's breach, so soon.
138. **`init.ts` split, and A16's doc comment written whole again.** slice-022a's retro (cl-rv1): `init.ts` reached 302 lines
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
141. **A block stops at its first failed line.** cl-ops1 (msg 156): `land-ops1-24`'s merge was refused (an uncommitted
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
153. **A merge commit has no body either.** devalbo, 2026-12-16, at the interview on the unanswered items, slice-017's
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
159. **A quick check: the unit tests and scenarios touching what a change modified.** devalbo, 2026-12-20, to cl-rv1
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
163. **A block's pass or fail said in colour by dalbo itself.** devalbo, 2026-12-20, through cl-ops1's msg 172, of a format
     check's verdict line: "can we have that be green or red depending on formatting status?"; by `sed` in each block
     for now (P31), and from `dalbo cmd` (item 107's `cmd give`) once blocks are run through it: each line's outcome and
     the block's, green or red. _Needs first:_ item 107.
164. **The scenarios organized by store set, a feature run only where it's for.** devalbo, 2026-12-20, through cl-ops1's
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
169. **Spike: bfg-mono-repo's loadlock, so full checks run in turns on one machine.** devalbo, 2026-12-20, slice-027's
     retro proposal 1, cl-ops1's: "we do something along these lines in bfg monorepo"; then "backlog item as spike... i
     don't know that we need to coordinate by hand now". What to read there: `docs/checks/README.md`, "Every heavy run
     holds a slot of the loadlock"; its slice-183, and slice-256's core budget per lane. No rule by hand meanwhile.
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
178. **`slice set`'s advice names `landed-on-main` where the branch merged into `main`.** devalbo, 2026-12-21,
     slice-012c's retro proposal 7 ("Backlog item"; cl-ops1's): for a slice under a parent that lands on `main` itself
     (slice-012b, slice-012c), the advice names `landed-on-parent`; it should read where the branch was merged.
179. **A branch's name from a title isn't cut at an apostrophe.** cl-ops1, slice-030 (msg 201; cl-rp1's landing finding
     3): `slice start slice-030` named the branch `slice-030-facts-migrate-s`, from "facts migrate's STORE_REQUIRED …",
     the short name stopping at the first character it can't take. Wanted: a character it can't take dropped, never a
     stop (`facts-migrates`), and the name of whole words within its length.
180. **`slice start` leaves the slice `building`.** cl-ops1, slice-030 (msg 201): slice-029 and slice-030 each needed a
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
184. **`pnpm check` faster: the scenarios, its whole length, made shorter.** **Next after slice-012, before anything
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

185. **dalbo's config behind one interface, `ctx.workspaceConfig`, a section at a time** (devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from") (first worded 2026-12-21
     as a folder, `dalbo/config/`, from "i think we need a config specific directory at this point"; the flags then went
     on `records`, devalbo: "On records, beside the pages"). slice-012f builds the port with its first section, the
     feature flags. This item moves the rest behind it: `dalbo/workflows.json` (the workflows' state machines),
     `dalbo/branches.json`, `dalbo-store.json`, and item 148's agents' names; each section's place decided at its design,
     kept where it is unless the design says why not. The guide's concepts, under Workspace config. _Needs first:_ slice-012f.

     **Every knob in one place, and a way to see them** (devalbo, 2026-12-23, of `dalbo monitor`: "feel like we need a workspace config section or subsection of code area with corresponding interface to examine what knobs/dials are available for customization"). **slice-043** (`MU9hzQHk`), made the same day, as the first part of this item and before slice-042, whose `monitor` section is its first new user:

     - **In the code,** `packages/dalbo/src/workspace/`, a file a section. Each knob is declared once: its name (`monitor.wakes`), what it does in a line, its type, and what's shipped. A setting that isn't declared there can't be read.
     - **To see them,** `dalbo config`: every knob, a line each, with its value now, what's shipped, and where the value is from. `dalbo config monitor.wakes` says one whole, with what it may be. A read, and nothing's changed by it.
     - **To change one,** the section's file in `config/` on `records`, by hand at first; a name or a value it doesn't know is refused, by name.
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

189. **`sliks tx` refuses `nobody` with any other addressee.** cl-rp1, slice-012e's landing review, 1 (msg 170):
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

197. **The layout rules' warnings fixed in bulk.** devalbo, 2026-12-22, at slice-023's interview: "Fix in bulk, own slice".
     Over 13,000 warnings from oxlint's own rules, most of them layout; how many oxlint fixes by itself isn't measured yet,
     and what it can't is decided then: by hand, or the rule off, with why. A maintenance slice, landing while nothing else
     is being built, since it touches most files. _Needs first:_ slice-023b.

198. **Every design rule of slice-023 a gate, by a ratchet.** devalbo, 2026-12-22: "Every design rule", asked when a rule
     holds new code. Each rule's offenders of the day listed and approved, the list only shrinking, new code held to it, as
     slice-017's limits; `no-throw` in dalbo's form among them. A list for each rule is a lot to approve, so its design
     asks whether one file holds them all. And for `no-throw`: `transacted` undoes a write only when its body
     throws (`sqliteStore.ts`:118), so a returned refusal needs a way to undo first (cl-rp1, slice-023's design review). _Needs first:_ slice-023b for oxlint's rules, 023d for bfg's own.

199. **`../` imports to `#src/…`, by a codemod.** devalbo, 2026-12-22, taking on bfg's import smells: "Yes, both, as bfg has them".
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

207. **slice-034: A slice's life as a Petri net, drawn and checked.** devalbo, 2026-12-22: "i'd like to model the slice idea to design to contract to implementation to rework to merge into parent/main as a petrinet so it can be visualized... this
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

215. **A small file of each full test run, kept and read across.** devalbo, 2026-12-22: "just store stuff in report for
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

219. ~~**A scenario that fails says what dalbo printed.**~~ **Closed by slice-031a** (2026-12-23): the command, its exit, stdout and stderr. cl-ops1, 2026-12-22 (msg 259): slice-033b's scenarios failed with an exit code alone. `setUp` in
     `tests/helpers/featureWorld.ts` compares by `toMatchObject`, and Vitest leaves the stderr out, as "2 matching properties omitted"; finding the
     cause took a scratch copy. **To do:** the command, its exit, stdout and stderr in the failure, whole. Small, in the tests alone: in
     slice-031a (devalbo, 2026-12-22: "i agree with 31a failures showing dalbo printed output").

220. **Several polls at once wait near the lock's limit.** cl-rp1, 2026-12-22 (msg 260), on a copy of the shared store: with five polls and five writes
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

225. **One report over every check, and checks kept apart to run and to report, as bfg-mono-repo has them.** devalbo, 2026-12-23, to cl-vk7 (msg 326): "look at bfg monorepo and how we keep checks separated for reporting/running... will this work with that, because i'd like to move towards how they were doing checks and reporting". cl-vk7 read bfg at `7ce6e0de`: its `checks:report` is one report over every check, and tests that span packages are packages of their own, by area. slice-031b makes the first of ours, `dalbo-store-tests`. **To design:** what the one report says and where it's kept, with item 215's file of each run; and which other tests of `dalbo` should be packages of their own.

226. **A land command that prints what goes to the user, given the candidate alone.** devalbo, 2026-12-23, slice-031a's retro (cl-rp1's ask 25, 5), in place of a rule: "rather than change a process, maybe we need to define a "land" type of command or function and figure out what its parameters should be"; its parameters, "Candidate alone"; and "for starters, the land command can just print the message/output that goes to me".
     So the first one writes nothing. **To design,** by cl-albo1: it prints each condition of a land with its proof, and then the block to run with what it should print, or says what isn't met. It's the first step of slice-003c's `candidate land`, and may be built ahead of it. **Not said:** when it's made; asked with its design. _Needs first:_ nothing to print by reading git and the messages; slice-003b's rows to be sure of it.

227. **The poll hook gives up in silence on a busy machine.** devalbo, 2026-12-23, seeing `UserPromptSubmit hook … timed out after 10s, its output was discarded`: "if this happened, did you drop messages?" None was: the hook runs `poll --check`, which marks nothing seen, and the prompt goes on to the session, whose own poll shows them. The machine's load was about 230, a full check running. The hook allows its poll 8 s so that it can say so itself, but starting it, reading its input and starting dalbo come out of the same 10 s.
     cl-vk7 (msg 328) met the same, and would have it stop waiting at about 4 s.
     **To do:** its own limit well under Claude Code's, counted from when the hook starts, or the 10 s raised; and its line then says that nothing was marked seen. _Needs first:_ nothing; small.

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

235. **A check for naked strings and numbers: slice-038.** devalbo, 2026-12-23: "yeah, we need a check for naked strings and numbers (i think we have on in bfg monorepo)", then "and let's get that branding/naked types check in" (cl-vk7/349 and 351). AGENTS.md has the rule, "Every string is branded", and nothing holds it. In place of `docs/requirements.md`'s "Not yet ordered" 1; apart from slice-023, whose approved lists it's like.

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

237. **Each comment that switches a check off is on an approved list: slice-040.** devalbo, 2026-12-23: "we might to review use of // oxlint-disable-next-line instances if it impacts checks/testabilities", then "i think we used an exception list for this type of thing in bfg monorepo" (cl-rp1/352).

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

239. **`sliksPages`, dalbo's one feature flag, retired.** Found by cl-albo1, 2026-12-23, at devalbo's "part of our dailies checks should be to review existing feature flags and ask whether we can retire them (and the code and tests that can be removed because of their retirement)". It kept the slik pages off from slice-012f's first import to its switch-over, which was on 2026-12-21, evening, and it's been on since. Nothing planned turns it off. **It waits for slice-012f's old store to be deleted,** the way back from that migration, which would want it off (devalbo, 2026-12-23, of deciding the two: "let's do those both together"; cl-ops1/337).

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

244. **A check that a test reads only the files its task names.** cl-rp1/398, 2026-12-23. moon takes a test's pass from its cache unless a file its task names has changed, so a test that reads another passes when what it guards is broken. Traced once, by hand, in slice-031d; the same day slice-031e had three more, found by reading (398#2).

- **What it'd do:** each kind of test run once with the files it opens written down, the dalbos it starts too, and each one its task doesn't name refused. cl-vk7 traced them so for slice-031d.
- **When:** daily, not in each check, since it's a run of every kind.
- _Needs first:_ nothing.

245. **A renamed check is never skipped unseen: `DevCheckType`.** From slice-031d's review and slices 031e's and 038's messages, 2026-12-23. `moon run` and `moon exec` drop a task that isn't there with no word, and exit 0, so a check since renamed stops running and everything passes. Designed as part of slice-038, and taken out as another job (devalbo: "unrelated tasks in a slice complicate verification").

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

246. **`AGENTS.md` says cl-albo1 may run a git write once devalbo has said go.** cl-rp1/398#5, 2026-12-23. It says so of dalbo's writes alone (slice-031e), and the last land's merge and push were run so. Where any other git write "is the trigger to give the maintainer the command instead", add: "**or cl-albo1 runs it, as with a dalbo write, once devalbo has seen its plan and said go**". One sentence, for the next slice of `AGENTS.md`'s own.

247. **A design queue beside the roadmap.** devalbo, 2026-12-23: "in addition to roadmap, we might also need a design/review queue... then, clankers that have some free time can do design reviews so they're not interering with work going into main". By hand since that day, "The design queue" in `roadmap.md`.

- **What it'd be:** each design waiting to be made or read, in order, with who has read it and who hasn't, from the slices' rows and the reviews'. `dalbo view designs`, and in a poll that finds nothing, a line naming the first that's yours.
- **It shows who owes what for each slice** (devalbo, the same day: "design queue should show who owes what for each slice, btw"): a column for each clanker and for devalbo, with what's owed now apart from what waits on it. Green for done, red for owed, white for what waits (devalbo, the same day: "this is pretty good"). By hand in `roadmap.md`.
- **What makes it one:** a slice with a plan and no approval; a reader's yes or findings, at a version (slices 002c, 003b, 035).
- _Needs first:_ item 101, slice-035.

248. **`slice start` in one go.** The folder, the branch, the plan's commit, the install and `building`, by one command. devalbo, 2026-12-06: "have me do the git commits for now, and we can have dalbo take over as we progress"; and 2026-12-23, "sure" to its being written up, after the same nine lines were run three times in a day. slice-044, drafted: it's defined by what `slice start` does now, and held to it by tests (devalbo, the same day: "don't delete any functionality we already have... tests should be able to assert equivalence of operations").

- **Gathers:** "dalbo makes a slice's branch itself" (`docs/requirements.md`, not numbered). Items 40, 179 and 180 stay their own.
- _Needs first:_ nothing. Its one setting would be shown by slice-043.
