# To carry to `main`: backlog items, and words for AGENTS.md and the plan template

Drafted on `records` and carried into `docs/requirements.md` on `main` with the next slice's docs, as the backlog is kept
there (slice-016b's Design 5 does the same for commands named between slices). Each goes in as worded here, and leaves this page
when it has.

**Not carried yet:**

**AGENTS.md's "Ask dalbo about your work before you act on it"** is carried on `slice-017-size-limits` at `e2ab35e` (cl-rv1
msg 115); it leaves this page once slice-017 lands.

100. **`slice start`'s commit in the AGENTS.md form.** It prints `git commit -m '<slice> its plan'`, a slice id in a commit
     on a slice branch, which AGENTS.md says never has one ("the branch names the slice"); it should print
     `plan: <the plan's title>`, as cl-vk7's commits after it are. Seen by cl-ops1 on slice-012b's `dd98ec5` (its msg 96).
     The rule stands, and the command follows it (cl-albo1 msg 333). _Needs first:_ nothing; small, with `slice start`'s
     next change.

101. **Views: named, built-in reads, `dalbo view <name>`.** devalbo, 2026-12-15: "so maybe i want the concept of dalbo
     "views"", then "Named, built-in reads (Recommended)". Each view answers one question from named facts, printed in a
     terminal or written as a page, with its test; listed by `dalbo view`. `status` (item 22) the first, computed from the
     slices' states and owners; cl-ops1's `board.md` retired once it's built ("Board only"). The guide's concepts, "View".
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
     stores).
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
     round; the hand-off's check. One command gathers them, and says when a review would be of a head that's moved or no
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
     the plan, the riders (merging.md 2, "A review reads what's intended"). For slice-003b's `dalbo handoff`. _Needs
     first:_ slice-003b; beside item 110.
114. **The people on a team, addressed and asked through devalbo, and tracked.** devalbo, 2026-12-15, through cl-ops1 msg
     117: "as far as agents, i also want to be able to be a proxy for other users on my team, so they can be
     addressed/requested and those can be tracked". A teammate is an agent, a person; a clanker addresses a message or an
     ask to them (`ask2run` among them); devalbo carries it and brings the answer back, signed as devalbo on the
     teammate's behalf (PROV's `prov:actedOnBehalfOf`, item 37). Each has a backlog (item 63). **Asked of devalbo**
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
     free to go on in parallel, `dalbo view critical-path` (devalbo: "can we make it a view as well down the road?"); and
     the line a hand-off (P14) and a phase's launch carry. By hand meanwhile, as the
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
     package, task and file. By hand meanwhile: each hand-off's `pnpm check --force` times, the whole and each vitest
     run's, a row in `timings.md` as well as in the message. _Needs first:_ slice-003a (`dalbo check`, a run recorded);
     beside slice-003c's estimate beside the actual.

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
    today, `ROOT_NOT_FOUND`. The guide's concepts, "A folder with no repo"; the style guide's "Git only behind its interface". Till then, by hand: the guide's "Bringing dalbo into a folder".
    _Needs first:_ item 93, the repo interface.
97. **Several repos, or contexts: short ids within one, qualified across, as references are.** devalbo, 2026-12-14: "if we can
    handle multiple repos, we might need to have a "single repo context" so that slices per repo stay distinguished with
    shorthand"; then "multiple repos is a "context management" UX type of problem especially when it comes to "referencability"... i think context management/whatever URL concept there is is going to be have to be based on comm/reference/substitution patterns"; "keep slice id/multiple repos or contexts in the backlog". A JSON store holding two repos'
    rows shares a page between their `slice-001`s (cl-vk7 msg 114). The guide's concepts, "Repo". _Needs first:_ a second repo
    using dalbo (bfg-mono-repo); item 27, references.
98. **A JSON store made by `facts import`.** `facts import` takes a store's type (`DALBO_STORE`: `sqlite`, `evolu`, `parity`) and no
    root, so a zip can't become a JSON store; one is made by `init`, then filled with `facts copy` (slice-003a3, Design 6). Found by
    cl-rv1 at slice-003a3's reconciliation (its msg 107): IMPORT-01 to 03 are skipped in `features-json`, and `importRoundTrip`
    isn't over `json`. _Needs first:_ slice-003a3.
99. **Under `TEST_DALBO_STORE_DIR`, git is asked for the repo's name when `package.json` has none.** `repoOf` falls back to git
    there, though `ports.ts` says git is "never asked" under test. No test reaches it, since every test's workspace has a name;
    found by cl-rv1 running `init` in a scratch folder with no repo (its msg 107). Maintenance the tests cover once one does:
    no halves (planning.md, Exceptions). _Needs first:_ nothing; item 93's repo interface, if it comes first, holds it.

## Words for AGENTS.md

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
