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
     absolute `cd` first, a line a command, no placeholder, `git --no-pager`), refusing a line as `cmd` would,
     `CMD_LINE_REFUSED`, when it's given rather than when it's run (cl-ops1's `git -C`, refused only at its run); and keeps
     what was given, so `usage` can say given and not run, given and run, or run and never given, matched to `cmd`'s run by
     its id. In the catalog as `cmd give <id> -- <line>…`, under `cmd`. **Asked of devalbo:** its name (`block` is taken,
     `rowBlocked`; `give`, or `cmd give`); and whether giving is a write, or, like `commandRan`, dalbo's own record of a
     command, which a clanker runs itself. _Needs first:_ nothing; beside items 71 (`cmds`) and 106 (one opening of the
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
