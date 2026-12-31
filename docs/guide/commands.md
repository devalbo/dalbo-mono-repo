# dalbo's commands

Every command, its subcommands and their options, then each command in turn. Every command's noun
is a [concept](concepts.md), by the same name. What a command promises, case by case, is its
contract, in [docs/dalbo/features/](../dalbo/features/README.md); where it writes is
[the stores](stores.md). Which step of a process each takes, and in whose role, is
[below](#the-commands-by-process-and-role).

**Written as dalbo is to be, marked as it is** (devalbo, 2026-12-11: "we should write the usage
guide/reference as if this is fully implemented, but annotate which features are/aren't
implemented, or deviate from final behavior... note that even the usage guide will change, but
internally it should be self consistent at a point in time"). Each command and option is described
as it's designed to work, then marked: **built** (on `main`), **built, differs** (on `main`, but not
yet as described; how it differs is said), **on a branch** (built, not landed), **by hand** (a
clanker does it through `/dalbo`, as described here), or **designed** (the slice or backlog item
that brings it). **The tree as of 2026-12-24:** `main` at `38bcd916`, each status held to `dalbo help` and to its slice's state; the contracts are `.feature` files, on `main` and every branch (cl-ops1's daily, 2026-12-13, part 10).

From the repo's root, every command is `pnpm dalbo <command>`; `pnpm dalbo help` prints the ones
built.

## Every command, as a tree

```text
dalbo
├── init                            a repo set up: its store, then its first person          built, the store alone: slice-003a2c; the rest: item 42
│   └── --store sqlite|evolu|parity   asks nothing; else it asks, in a terminal
├── agent add <agent>               a person or a clanker, with its kind                    designed: slice-002d
├── agent status <agent> "<what>"   what it's on now, and that it's there: when it was last said    wish: item 115; reviewed 2026-12-20
├── agents                          every agent: its kind, retired or not, its status's age  wish: item 115; reviewed 2026-12-20
├── clanker                         commands for clankers, not yet said what (devalbo, 2026-12-16: "i might want clanker commands, and don't want to start or retire them via CLI")   wish: 2026-12-16; reviewed 2026-12-20
├── slice                           a piece of work
│   ├── add                         a new slice; dalbo gives the id                         built
│   │   ├── --name "<name>"           required, but with --purpose
│   │   ├── --parent <slice>          a subslice, under its parent
│   │   ├── --purpose <purpose>       its parent's implementation, verification or reconciliation   built
│   │   ├── --plan <path>             taken out: refused, a slice's plan recorded by its start      built
│   │   ├── --owner <agent>           its owner, assigned in the same write, both or neither; left out until its design is complete (devalbo, 2026-12-26)   built: slice-012c (item 160)
│   │   └── <writes>
│   ├── assign <slice> <agent>      an owner                                                built; one changing nothing refused, designed: item 172
│   │   ├── --note "<text>"
│   │   └── <writes>
│   ├── set <slice>                 a state, an owner, a name or a note                     built, differs
│   │   ├── --state <state>           a move the repo's workflow allows
│   │   ├── --owner <agent>
│   │   ├── --name "<name>"           designed: item 41
│   │   ├── --workflow <name>         for a slice started before the workflows                designed: slice-002c, slice-003a2b being dropped
│   │   ├── --note "<text>"          with --state or --owner; alone, refused NOTHING_TO_SET   built
│   │   └── <writes>
│   ├── start <slice>               its workflow, branch and plan                           built
│   │   ├── --plan-from <file> | --title "<title>", [--short <name>], [--onto <branch>]: its plan, one or the other; its branch's name; where a slice with no started parent begins   built
│   │   ├── --in <folder>             the whole start in one go: the folder, its branch, the plan's commit and the install; stopped partway, the same line again goes on from there; installs only what the workspace's `sliceStart.install` says   built
│   │   ├── <slice>.<purpose>         a purpose subslice: no plan, its branch its id, from its parent's; a branch there already switched to   built
│   │   └── ends with a reminder: the notes since the design's approval, to sweep          designed: planning 2
│   │   └── --workflow <name>         required; which workflow it follows                     designed: slice-002c, slice-003a2b being dropped
│   ├── plan <slice> <part> <file>  a plan part recorded at its blob, by its author         designed: slice-002c
│   ├── refresh <slice>             a plan written a while ago swept against all since, the changes said   by hand (planning.md, "refreshed first"); wish: 2026-12-15
│   ├── approve <slice> <part>      a plan part approved at its blob, by a peer             designed: slice-002c
│   ├── attest <slice>              work said good at a commit, its message with it         by hand (building 1, 3); wish: slice-003b; reviewed 2026-12-16
│   │   └── --of build|checks|reconciled  [--message "<text>"]
│   ├── pick-up <slice>             a ready slice taken up: to building                     designed: slice-002c
│   ├── land <slice>                a landing on main recorded, one a part                  wish: item 196 (devalbo, 2026-12-22: "Each landing recorded (Recommended)"); by hand: landing.md
│   │   └── --part <n>  --commit <hash>
│   ├── link, unlink <slice>        a dependency recorded, or taken back                    designed: item 36; its rows, slice-003a2a
│   │   ├── --blockedby <slice>  [--because "<text>"]  [--from <reference>]
│   │   └── --duplicates <slice> | --subset-of <slice>  [--because "<text>"]: covered by another, and dropped for it   wish: item 173 (devalbo, 2026-12-20)
│   ├── blockedby <slice>           what it waits on                                        by hand; designed: item 36; to be `view doneblock`, 2026-12-27
│   ├── blocking <slice>            what waits on it                                        by hand; designed: item 36
│   ├── needs <slice>               the same as blockedby                                   by hand; designed: item 36
│   ├── neededby <slice>            the same as blocking                                    by hand; designed: item 36
│   └── show <slice>                one slice at a glance                                   by hand; designed: item 44
│       └── --plan                    its plan, whole
├── slices                          every slice, a line each                                built, differs
│   ├── --state <state>
│   ├── --owner <agent>
│   ├── --open                      every slice not landed or dropped                       wish: item 156, 2026-12-20
│   ├── --changed <agent>|--self    the agent's slices (its own, its purpose parts), each fact of them since its last look, a line each: state set, owner set, a note, started, any other by its kind's name   built: slice-012d
│   ├── --blockedby <slice>         the slices blocked by it                                by hand; designed: item 36
│   ├── --blocking <slice>          the slices blocking it                                  by hand; designed: item 36
│   ├── --needs <slice>             the same as --blockedby                                 by hand; designed: item 36
│   ├── --neededby <slice>          the same as --blocking                                  by hand; designed: item 36
│   ├── --deep                      down the graph, all the way                             designed: item 36
│   └── <reads>
├── decide, decisions               parked (slice-002b); a decision is a highlight labelled one   wish: slice-003a2a's notes; reviewed 2026-12-20
├── facts                           the facts themselves
│   ├── copy                        a gap between stores closed                             built
│   ├── migrate                     every store brought to this dalbo, in one run            built; slice-062h
│   │   └── --reviewed <hash>         gone at slice-062h's landing: a store from before 2026-12-14   built
│   ├── restore                     a backup put back, the store kept aside                 wish: item 78; reviewed 2026-12-20
│   ├── export <zip>                every fact, a CSV a kind, and a manifest, in one zip      built; item 15
│   │   └── --format prolog|datalog|souffle|prov                                            designed: item 37
│   ├── import <zip>                a new store built from an export, checked                built; item 43
│   └── recover --from-git          slices rebuilt from git                                 designed: item 16
├── daily                           the day's changelog, then its other parts               by hand (dailies/); designed: item 45
├── finding "<what was noticed>"    parked, from anywhere, in a line                        by hand (a review's file, a message); wish: slice-003b; reviewed 2026-12-20
│   ├── [--about <reference>]  [--blocks]  [--new-slice]   each worked out when left out
│   └── settle: as `settle <reference>`, below
├── hole "<what no test holds>"    a finding entered as a hole in the tests                 by hand (planning 2.1); wish: slice-003b; reviewed 2026-12-20
├── findings                        what's been noticed and not settled                     wish: slice-003b; reviewed 2026-12-20
│   └── [--slice <slice>]  [--about <reference>]  [--blocks]  [--settled]
├── nit                             one nit: the label, with its bookkeeping done             designed: item 53
│   ├── "<what was noticed>"  [--about <reference>]  [--blocks]: a slik, its highlight, labelled nit at entry
│   ├── clear <nit>  --in <commit>: settled, fixed
│   └── drop <nit>  --because "<why>": settled, dropped
├── nits                            the open nits, easiest first                            by hand; designed: item 53
│   └── --on <thing>  --touching <slice>  --size small  --raisedby / --clearedby <agent>
├── log [<name>] [--since <when>]   what happened, newest first, the last day where nothing is said; `view` is now and what's next, by the same names; alone, all of it in one timeline   named: 2026-12-24, by devalbo; slice-046
│   ├── roadmap, landings, clankers, polls   slices added, started and moved; what landed, when, at which commit; what each did; who was polled, and how long messages had waited   named: 2026-12-24; its first part
│   ├── candidates, checks, buildqueue, questions, designqueue, critical-path   each once something keeps its rows   named: 2026-12-24
│   └── commands                    every invocation and its output                         designed: item 4
├── config [<section> | <section>.<setting>]   every setting: its value now, what's shipped, and where it's from   built: slice-043
│   └── interview [<section>]   asks a person for each setting, one at a time, then shows the whole change and writes it on a yes; `init` offers it   wish: 2026-12-24, item 277
├── status [--agent <agent>]       the same as `view clankers`; `--agent <agent>`, that one's line, a person's too   built: slice-046c, in place of slice-012e's; the paths, item 117
├── view [<name>]                  a named view, one question answered from the facts; alone, the views there are and what each answers. Opens no store alone, and needs no author   built: slice-039
│   ├── <name> --watch              for a person: the view stays in place and is drawn again every few seconds, what changed marked; stopped by `q`   named: 2026-12-24, by devalbo ("like a primitive dashboard"); wish: item 289
│   ├── buildqueue                  the slices approved and being built, in the order to land: where each is, who's working on it now and on what, who's next, what it waits for   named: 2026-12-24, by devalbo ("it would be good know who is working on what"); the twin of designqueue, cl-ops1 msg 418; by hand from cl-ops1's board; to be `queue build`
│   ├── candidates                  the open candidate and how far it is, and the slices lining up for the next; those before it, `log candidates`   by hand from git; designed: slice-046h
│   ├── candidate current           the open candidate: what's in it, and what's still to come, each with its next step   named: 2026-12-30, by devalbo; by hand; beside `candidates`, slice-046h
│   ├── candidate next              the candidate after the open one: what's expected in it, and what each waits for; the open one is called `current`   named: 2026-12-30, by devalbo (2026-12-30T18:58:15.570Z: "it should show candidate after this one (which i'll refer to as "current")"); by hand from `merge-plan.md`, the roadmap and the plans; beside `candidates`, slice-046h
│   ├── checks [--exit-code] [<slice or folder>...]   who has this computer's workers now, and who's waiting, a line a check; `--exit-code` for a script: 0 none there, 1 one running or waiting, 2 unable; opens no store   built: slice-046f1; how far each is, and the load, slice-046f
│   ├── landings                    what `main` waits for, a row a candidate in order: its state, what it waits for and whose move that is; what has landed, `log landings`   named: 2026-12-24, by devalbo; slice-046g
│   ├── conflicts [<slice>…]        each slice's branch tried on `main` as it is now, and the files that conflict; none named: every one building, the first started first; exits 0 either way. Not tried, and says so: a branch that isn't here, a slice with no start. `SLICE_NOT_FOUND`. On each other: slice-048a, designed   built: slice-048
│   ├── critical-path [<slice>] [--for <agent>] [--what-if <step>]   the steps left to the top of the order landing, or to one slice: who holds the next, the kind of wait, how long, and what each would free; for one agent, what frees the most first; or the path were a step done   by hand (concepts, "The critical path"); wish: item 117
│   ├── doneblock <slice>           the slices that have to be done before this one can be, and those before them, drawn, each with where it is; nothing else: who acts next is `critical-path`   named: 2026-12-27, by devalbo; by hand till item 36 records what waits on what; takes the place of `blockedby`
│   ├── clankers                    every clanker, and whom to poll: when each was last polled, how many messages it hasn't read, when it last ran a command, and the slice its last message was about; those with a message unread first, the longest since a poll before the rest. `BOX_NOT_IMPORTED`   built: slice-046c
│   ├── designqueue [full]          the designs to be made or read ahead of their turn, each with its place in the roadmap, and who owes what for each; full says what   by hand (slices/slice-039/by-hand/view_designqueue.py); wish: item 247; to be `queue design`
│   ├── queue [<type>] [--for <agent>]   what waits for somebody's next act: alone, each queue there is, how many wait and who has the next; a type, that one's rows in order: design, review, build, candidates, landing, closeout, questions, messages, commands, cleanup, workers; `candidates` is every slice being built, how far along each is and the likely order to land, `landing` the candidates being checked or expected to land and what landed recently, and a candidate running that may land is in both   named: 2026-12-26, by devalbo; `candidates`, and what `landing` is, 2026-12-27; slice-046i
│   ├── polls                       each agent: poll it now, and why; it can wait; it needs none        by hand (slices/slice-034/poll-next/poll_next.py); wish: item 209, 2026-12-22
│   ├── roadmap [short|full] [--owner <agent>] [--state <state>] [--all] [--show-grid] [--format table|markdown]   the slices open now, short where it's left out; --all adds those that have ended, with full alone; what nothing fills yet named   built: slice-039
│   ├── roadmap plan [--show-grid]          the order meant, and what each slice gives   by hand (slices/slice-039/by-hand/view_roadmap.py plan); refused `NOT_BUILT` by dalbo, naming it; wish: item 101, 2026-12-23
│   ├── slice <slice>               one slice's, as `slice show`; whether it's to be another name for it isn't said yet   named: 2026-12-31, by devalbo; by hand; slice-079, item 44
│   └── questions [<ask>] [--for <agent>]   what's asked of a person or a clanker and not answered yet, the oldest first, from `backlogs/for-<agent>/from-<asker>.md`; one with no `Kind`, `Asked` or `Blocks` is listed after, with what it lacks; those to be asked later named last; an ask named is printed whole, open or closed. `ASK_NOT_FOUND`, `JSON_STORE_REQUIRED`. **From slice-050a** (on a branch): what holds up work first, whole, then the rest; an ask stands where its heading's mark says and nowhere else, one with no mark shown and said to have none; those whose turn is their asker's named last too; and an ask named that isn't closed ends with the `sliks tx` that answers it   built: slice-046b
├── audit                           the process and git's practices, checked                designed: item 23
├── roadmap, next                   slices in order; what's next                            by hand (roadmap.md); designed: item 36
├── check [--before <step>] [--reviewing <what>] [--stop-at-first-failure] [--cached]   the repo's own checks, as thorough as the step before you asks, the next edit where it's left out; the run is kept; `<check>…`: slice-047e, designed   built: slice-003a4 (was all)
├── runs [<run>] [--commit <hash>] [--agent <agent>]   the runs of checks this computer has kept, the newest twenty; one, with its stages and each check; `--watch`: slice-046a, designed   built: slice-003a4
├── slice handoff                   work in git handed off at an exact head, or taken back  by hand (merging.md); designed: slice-003b
├── finding, findings               something noticed; every finding still open             by hand (messages.md, entries); designed: slice-003b
├── slice review                    what came of reading what was handed off                by hand (merging.md); designed: slice-003b
│   └── fresh <slice>               a fresh reader's walk-through of a design               by hand (reviews.md); wish: backlog; reviewed 2026-12-16
├── retro <slice>                   the closeout's retro: each peer's note asked, then written or skipped with the user's permission   by hand (merging.md 5); wish: 2026-12-14; reviewed 2026-12-20
├── candidate                       the target's proposed next commit                       by hand (merging.md); designed: slice-003c
│   ├── build <branch>...           build the merge, run its stages
│   ├── show [<candidate>]          one, in full; --watch, its stages as they're reached
│   ├── list                        every one, newest first
│   ├── retry <candidate>           a new attempt from the stage that failed
│   ├── abandon <candidate>         give one up; its slices back to rework
│   └── land <candidate>            fast-forward the target to it
├── pages render                    every page rendered again from the rows, through the write check; JSON_STORE_REQUIRED for a store with none; the slik pages walked past while `featureFlags.messagePages` is off, said in a line (slice-012f)   built: slice-012c (wish: devalbo, 2026-12-16)
│   └── --check                     nothing written: each page missing or stale named, by path; exit 1 for any   built: slice-012c
├── records                         the records branch
│   ├── checkpoint --subject <line> [<path>...]   the logs, the pages and by-hand.md committed on `records`, and each document named   built: slice-033b
│   ├── archive                     records into main                                       by hand (records.md)
│   └── migrate                     what's kept by hand moved into the JSON store           designed with slice-003a3, which landed without it; no slice has it now
├── store restart                   a wrong store moved aside, a fresh one begun            designed: item 5
├── slik, skein                     sessions kept; slice add --from-skein                   by hand (sliks/); designed: item 25
│   ├── sliks tx (<text>|--file <path>) --to <agent>[,<agent>]|nobody  [--re <slik>]…  [--supersedes <slik>]  [--about <slice>|<writer>/<N>]  [--label nit|smell|wish|finding]  [--for-the-record|--asks]: a message sent: numbered, its rows all or none, its page; to one agent direct, a request unless it answers one; to several a group, never a request; the full form of nit, smell, wish and finding   built: slice-012d
│   ├── slik show <id>              one whole, what it answers                              designed: item 25
│   ├── slik read <id>              marked read: the inbox line                             by hand (inbox.md); designed: item 25
│   └── sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]   every message, oldest first, who's seen it and what came of it; --unseen and --owed need --to   built: slice-012e
├── inbox --unread                  every agent with a message unseen: its count and its oldest, by agent; no agent, so the user's own shell can run it; a bare inbox is a usage error   built: slice-012e
├── poll <agent>|--self  [--exit-code]  [--check]   the runner's new messages, what it owes, what came of what it sent, its slices changed; nothing to do, one line   built: slice-012d
├── interrupt <agent>|--self       a clanker partway through its work saves its place, does what its messages ask, related or not, and goes back   by hand (processes/messages.md, Interrupting); wish: item 422
├── monitor <agent>|--self --for <duration> [--wakes N]   waits till there's a new message for it or a change to its slices, then prints its poll; a line when the time is up; receipts only logged   designed: slice-042a
│   ├── resume <id>              goes on after a wake, with the time and wakes it has left   wish: slice-042
│   └── stop <agent>|--all       ends its monitor, and its going on after a message   wish: slice-042
├── sliks rx <agent>|--self           new messages whole, oldest first, then the ones printed marked seen, by id; a respond: line under each request owed   built: slice-012d
├── sliks owed <agent>|--self         the direct requests it has seen and not answered, declined or superseded   built: slice-012d
├── sliks receipts <agent>|--self     what's happened to its messages since its last look: seen, responses, answers, superseded   built: slice-012d
├── highlight <slik>                words of a slik picked out, as what they are             by hand (observations/); wish: slice-003a2a's notes; reviewed 2026-12-20
│   ├── --as observation|comment|decision  [--words "<exactly>"]  [--about <reference>]
│   └── dispose <highlight> <disposition>  [--because "<text>"]
├── observe "<words>"               a slik and its highlight in one; comment <reference> "<words>" the same      wish: slice-003a2a's notes; item 33; reviewed 2026-12-20
├── observations                    the slik highlights that are observations               by hand (observations/); designed: item 33
├── attach <reference> <location>   something to look at, for any row                       wish: slice-003a2a's notes; reviewed 2026-12-20
├── label <reference> <label>  [--reason "<why>"]  one more thing it is, from the repo's list; --because the run's, as every command's   built: slice-012c, for a message; wish for other references, item 27; reviewed 2026-12-20
├── block, unblock <reference>      [--by <reference>]  [--because "<text>"]                 wish: slice-003a2a's notes; reviewed 2026-12-20
├── settle <reference>              --fixed-in <commit> | --moved-to <slice> | --duplicates <reference> | --drop | --accept   wish: slice-003a2a's notes; reviewed 2026-12-16
├── ask <agent> "<what>"            something asked of an agent, a person or a clanker      by hand (backlogs/); wish: item 63; reviewed 2026-12-20
│   ├── --kind do|decide|read|review  --why "<text>"  --how "<steps>"  --outcome "<text>"  --done-when "<text>"
│   ├── give <ask> <agent>                                                               by hand (backlogs/, Given to); wish: item 109
│   ├── done <ask>  --by <commit|fact|output>
│   └── drop <ask>  --note "<why>"
├── asks                            an agent's backlog: its open asks, oldest first         by hand (backlogs/); wish: item 63; reviewed 2026-12-20
│   └── [--of <agent>]  [--by <agent>]  [--kind <kind>]  [--open]
├── backlog                         the team's shared backlog: its items, oldest first; never one agent's     by hand (docs/requirements.md, backlog-to-carry.md); wish: item 63; reviewed 2026-12-20 (devalbo: "backlog should be team/shared concerns")
├── tasks <agent>                   an agent's own work, its queue (devalbo, 2026-12-16: "i don't want to have agent specific backlog... maybe tasks")   wish: 2026-12-16; slice-071, its idea: slices/slice-071/idea.md
│   └── [--all]  [--kind <kind>]  [--by <asker>]  [--closed]  [--json]
├── smell                           a smell recorded: friction to come, never refused       wish: item 62; reviewed 2026-12-16
│   ├── "<what was seen>"  [--about <reference>]  [--type process|code|brittleness]: labelled smell at entry, its type a second label
│   ├── resolve <smell>  --in <commit>: settled, fixed
│   └── accept <smell>  --because "<why>": settled, accepted
├── smells                          every smell, by type; the daily reads it                by hand (daily part 8); wish: item 62; archive: code only; reviewed 2026-12-16
│   └── [--type <type>]  [--about <reference>]  [--open]  [--since <when>]
├── concept store                   names in waiting, concepts, the conceptual backlog      by hand (concept-store.md); wish: item 58; reviewed 2026-12-20
├── wish <command> "<what it does>"  a command wished for, and what it would be           wish: item 60; reviewed 2026-12-16
│   └── [--why "<what it'd save>"]  [--like <command>]
├── wishes                          every wish, newest first, catalogued or not             wish: item 60; reviewed 2026-12-16
├── usage                           how dalbo is used: each command, by repo and agent      built
│   ├── [--command <cmd>]  [--agent <agent>]  [--since <when>]                         built
│   ├── [--block <id>]                                                                   built
│   └── [--repo <name>|all]  [--by-hand]                                                 wish: item 61
├── cmd <id> -- <line>…             commands given to the maintainer, run and recorded      built
│   ├── a file of lines                                                                  wish: item 71; reviewed 2026-12-20
│   └── [--not-logged "<why>"]                                                           wish: item 71
├── ask2run <agent> <id> -- <line>…   a block asked of an agent to run, in one form, and kept   wish: item 107
├── cmds                            every cmd run, newest first, with its exit              wish: item 71; reviewed 2026-12-20
│   └── [--by <agent>]  [--since <when>]  [--failed]
├── reconcile <slice>                a slice's implementation and verification made to agree   by hand (planning 3.2, building 2); wish; reviewed 2026-12-16
│   └── [--row <done-when line>]  [--settled]  [--to-maintainer]
├── upstream                        an issue reported to a project depended on               by hand (slice-003a1's notes); wish: item 69; reviewed 2026-12-16
│   └── <project> "<what was seen>"  [--draft]
├── catalog                         the command catalog managed: what it does not yet asked   wish: 2026-12-16 (devalbo: "maybe we'll want a catalog command to help manage a catalog... potential future work"); reviewed 2026-12-20
├── completion <shell>              the shell's completion script                           designed: item 51
├── message                         a relay message recorded: became slik (item 25)         met by `sliks tx` (slice-012d); reviewed 2026-12-20
├── step start, step end            a piece of work's intent recorded, then its end         dropped: devalbo, 2026-12-31, cl-ops1's ask 30, "No new commands now"
├── relay                           the Evolu relay: stores.md                              built
│   └── --port <port>                 4398 unless given
└── help                            every command's usage                                   built

<agent>   named in full, or --self: the agent running it, from DALBO_CLANKER, said back first ("--self is cl-albo1, from DALBO_CLANKER"); unset or empty, refused CLANKER_REQUIRED (slice-012d)      wish: item 64; by hand: /dalbo step 4
          left out, refused in every session, nothing implied: "dalbo: <command> needs an agent: name one, or --self", AGENT_REQUIRED, then "did you mean: dalbo <command> --self"
          for a command acting for one agent (poll, sliks rx, backlog); poll's must be the runner; one that only filters (usage --agent) left out means every agent
          known and available, by one validator for the project: AGENT_UNKNOWN (not an agent here: reads and writes refuse), AGENT_RETIRED, AGENT_OFFLINE (its status older than the time allowed)      wish: item 115
<writes>  [--author <agent>]  [--relay <ws url>]      to the repo's stores; the author, whose act it records
<reads>   [--author <agent>]  [--relay <ws url>]      from the repo's stores, checked equal where a pair
<why>     [--because "<why>"] [--prompted-by <slik>] [--asked-by <agent>] [--keep-output]
          on every command, kept on its commandRan, what it prints unchanged     built
--version alone, with no command: which dalbo this is: a build's time, commit, whether that had landed, and its content's hash; or that it's run from its source; on any Node, no author, no store; kept as a run    built: slice-045b
--help    on every command and group: its page, Optique's, from the catalog; no author, no store; kept as a run of help     built: slice-016a
<state>   the repo's workflow's states (dalbo/workflows.json): backlog, ordered-not-started,
          designing, planning-build-and-verification, plans-approved-ready-to-pick-up,
          building, merge-requested-awaiting-review, merge-reviewed-awaiting-candidate,
          in-candidate-being-checked, reworking-after-review, landed-on-parent, landed-on-main, dropped
```

**The message commands run on the shared store since slice-012f's switch-over** (2026-12-22): `poll`, `sliks tx`, `rx`,
`owed`, `receipts`, `inbox --unread`, `sliks` and `status`. Each is refused `BOX_NOT_IMPORTED`, exit 2, while any box holds
a message with no row, so a file is never put in a box by hand ([messages](processes/messages.md)).

In the archive, built there and not promoted yet (`archive/dalbo`, its `dalbo help`), each kept
here until it's promoted, replaced or dropped:

```text
run <check>, record, facts write, facts list         the checks' pieces, the raw facts            archive
smells, times, exceptions                            code smells, task times, exceptions          archive
hooks install, skills install                        git's hooks, the agent skills linked         archive; skills: item 42
report status|runs|tasks|smells|agents|beliefs|trace, report schema   reports and their contracts  archive
slice link, slice place                              dependencies, the roadmap's order            archive; slice link: item 36
area set, areas                                      code regions                                 archive; by hand (code-regions.md)
agent set, agents, role grant|revoke                 what agents are doing; roles (gone, 13)      archive; agents: slice-002d
slots, slots categories, claim, release, renew       slots and locks on this machine              archive
comms send, inbox, ack, wait, sent, thread           messages as facts                            archive; slik (item 25), inbox (item 59)
profile set, profiles                                each clanker's purpose and areas             archive; people only
belief set, refresh, drop; beliefs                   each clanker's beliefs                       archive; to come back (AGENTS.md)
```

**A command that isn't built, by its status here** (devalbo, 2026-12-12: "this way, every
clanker with a copy of the catalog should be able to stay on the same consistent with how they
handle an unimplemented command"; `/dalbo`, `.claude/commands/dalbo.md`, step 3), so every agent
answers it the same way:

| Status              | What an agent does when it's asked for                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| built               | runs it: a read itself, a write given to the maintainer                                                                       |
| on a branch         | says so, and which branch; by hand from its design, unless the maintainer runs it from there                                  |
| by hand (`<where>`) | does it as `<where>` says, and logs it in `by-hand.md`                                                                        |
| designed: `<item>`  | does it by hand as the item or design says, documents only, and logs it                                                       |
| wish: `<where>`     | says it's named, not designed; does the nearest by hand if what it does is plain, else asks; what's answered goes to its item |
| archive             | says it isn't promoted; reads the archive's code for what it did, does that by hand, never runs the archive against a store   |
| not here            | says it doesn't exist; adds it as `wish:` in the same change, with where it was asked; asks what it should do                 |

**Where `by hand` names a script, run that, and give what it prints as it is** (devalbo, 2026-12-22, of `view polls`: "this is where the unimplemented/clanker level solution to a dalbo command would come in useful"): the
same answer from every clanker, for a few tokens, and a first draft of the command with real output to judge it by. A line of your own goes after, said to be yours. Such a script only reads, and lives in the folder of the slice or
item that would build the command, which retires it. A status with a `by hand` and a `wish:` is done by hand as the first says.

**To come: a stub for each** (devalbo, 2026-12-13: "can we stub out implementations for all of these commands with an
instruction for the clanker to handle it as the "low cost" implementation? that way, the clanker could implement a
"good enough" version to the slice responsible or notes about how they implemented it (e.g. SQL assembled to handle
a particular case) and that becomes fodder for when the slice is set up to be worked on"). dalbo itself would know
every command here: one not built prints how to do it by hand, and which slice's notes to write down how it was
done. Today `/dalbo` does this from the table above. **Named:** a backlog item, with how it'd work, in
`slices/slice-003a2a/stubs-backlog-item.md`.
**And a published dalbo refuses them** (devalbo, 2026-12-16: "instead of routing to an LLM/agent, unsupported commands
throw exceptions saying they're in the catalog, but not in the runnable version"; item 144): a released version knows
every command of the catalog it was built from, and one it doesn't run is refused, naming its status and what brings
it. The table above is for a repo working on dalbo with clankers; a published install refuses instead.

**A nit, smell, wish or finding** ([the labels](data/said-about-rows.md#the-labels)) is said with the full command: `dalbo sliks tx "<words>" --to nobody --about <reference> --label <word>`, `--label`
taking those four alone (devalbo, 2026-12-20, slice-012d: "only the four... if there's something missing, this turns into a wish/feature request"); another is refused, `LABEL_NOT_AT_ENTRY`. A
clanker runs that one without asking, once `sliks tx` is built: writing down a nit commits nobody to anything.

**A command not built has help enough to be done by hand** (devalbo, 2026-12-13: "unimplemented commands should have help text in the catalog that a clanker can figure out what should happen and be
able to come up with their own way to make it happen... this is an implicit constraint that i'd expect design/implementations to be able to start and improve from, even without direct effort on the
user's part"). Its entry says, at least:

- **what it's for,** and when somebody would run it;
- **what it takes,** its arguments and what's worked out when one's left out;
- **what comes of it:** what it shows, and the rows it writes ([what each command writes](#what-each-command-writes));
- **where it's said more,** the concept, the slice or the item.

From that, a clanker finds its own way to do it, does it, and notes how in the slice's notes. That's the first version of the command: what the slice designs and builds starts from those notes,
and gets better each time it's done, with nobody having to ask. **An entry a clanker can't work from is a finding about the catalog,** raised by the clanker that met it.

**Every command goes in here when it's first named** (devalbo, 2026-12-12: "commands should go
into catalog at inception... trickling them down might take work, etc, but don't want to lose the
record of them"): in chat, a message, a design or the backlog, with where it was named, `wish:`
until it's designed; dropped ones stay, marked so.

**Where `main` differs today:**

- **States:** `main`'s are six, fixed in the code: `planned`, `backlog`, `building`,
  `landed-on-parent`, `landed-on-main`, `dropped`. The workflow's states, read from
  `dalbo/workflows.json`, come with slice-003a (the file is there, read by nothing yet).
- **The author:** `--author` is required on `main`. `DALBO_AUTHOR`, set once a shell, with
  `--author` over it, is on `main`.
- **The stores:** on `main`, a write goes to SQLite and Evolu both, and a read comes from one,
  `--store sqlite|evolu`, SQLite unless said. Designed: the repo's stores chosen at `init`, one of
  them maybe a pair that writes two and checks them equal (items 42, 43); slice-002a2's
  `DevParityStore`, the pair's first form, and `DALBO_STORE` in place of `--store`, are on its
  branch.

## The commands, by process and role

dalbo's commands are steps of the [processes](processes/README.md), each done in a [role](processes/roles.md) (devalbo, 2026-12-13: "if we need to link this doc with command docs because roles/process are inherently part of this tool, let's do that - we can update as necessary").
A command is written as the step it takes over, so the two are read together: the process says when and
why, this page how. What's built is in the tree above, not here; until a step's command is, the step is by
hand as its process says. **"None, by choice"** is a step devalbo decided
needs no command of its own (2026-12-13); a plain "none" would be one nobody has decided.

| Step                                  | What's done                               | Role                                                                                                                                         | Commands                                                  |
| ------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [planning 1.1](processes/planning.md) | taken up                                  | [design coordinator](processes/roles.md#design-coordinator), [user](processes/roles.md#user), who says go                                    | `slice add`, `slice assign`                               |
| [planning 1.2](processes/planning.md) | designed                                  | [planner](processes/roles.md#planner)                                                                                                        | none, by choice: answers are kept in the plan             |
| [planning 1.3](processes/planning.md) | the design reviewed                       | [plan reviewer](processes/roles.md#plan-reviewer)                                                                                            | `review`, `review fresh`                                  |
| [planning 1.4](processes/planning.md) | the design approved                       | [user](processes/roles.md#user)                                                                                                              | `slice approve`                                           |
| [planning 1.6](processes/planning.md) | the build's start                         | [build coordinator](processes/roles.md#build-coordinator), [user](processes/roles.md#user), who says go                                      | `slice start`, `slice set --state building`               |
| [planning 2.1](processes/planning.md) | aligned with the code at hand             | [builder](processes/roles.md#builder)                                                                                                        | none, by choice: `slice approve` checks it's there        |
| [planning 2.1](processes/planning.md) | the existing tests analysed               | [verifier](processes/roles.md#verifier)                                                                                                      | none, by choice: `slice approve` checks it's there        |
| [planning 2.1](processes/planning.md) | each plan on its own branch               | [builder](processes/roles.md#builder), [verifier](processes/roles.md#verifier)                                                               | `slice add --purpose` (slice-003a2), `slice start`        |
| [planning 3.2](processes/planning.md) | the plans made to agree                   | [reconciler](processes/roles.md#reconciler)                                                                                                  | `reconcile`                                               |
| [planning 3.3](processes/planning.md) | each approves the other's plan            | [builder](processes/roles.md#builder), [verifier](processes/roles.md#verifier)                                                               | `slice approve`, then `slice pick-up`                     |
| [building 1](processes/building.md)   | built and checked; done said              | [builder](processes/roles.md#builder), [verifier](processes/roles.md#verifier)                                                               | `check`; `slice attest`                                   |
| [building 2](processes/building.md)   | the build and the checks brought together | [reconciler](processes/roles.md#reconciler)                                                                                                  | `reconcile`, `check`                                      |
| [building 3](processes/building.md)   | signed off                                | [verifier](processes/roles.md#verifier)                                                                                                      | `slice attest`                                            |
| [building 4](processes/building.md)   | merged into the slice's branch            | [reconciler](processes/roles.md#reconciler)                                                                                                  | none, by choice: git; `handoff` checks it                 |
| [merging 1](processes/merging.md)     | handed off                                | [reconciler](processes/roles.md#reconciler), [builder](processes/roles.md#builder)                                                           | `handoff`                                                 |
| [merging 2](processes/merging.md)     | reviewed, and the findings answered       | [plan reviewer](processes/roles.md#plan-reviewer), [verifier](processes/roles.md#verifier), [user](processes/roles.md#user)                  | `review`                                                  |
| [merging 3](processes/merging.md)     | the candidate                             | [build coordinator](processes/roles.md#build-coordinator), [user](processes/roles.md#user), who says go; [scribe](processes/roles.md#scribe) | `candidate build`, `candidate retry`, `candidate abandon` |
| [merging 4](processes/merging.md)     | landed                                    | [build coordinator](processes/roles.md#build-coordinator), [user](processes/roles.md#user), who says go; [scribe](processes/roles.md#scribe) | `candidate land`, `slice set --state`                     |

**Across every step:** the [slice owner](processes/roles.md#slice-owner) sees where its slices stand with `slices --owner`,
`slice show` and `status`, and takes up what's stuck with `ask`. The [scribe](processes/roles.md#scribe) keeps the record with
`records checkpoint`, `records archive` and `daily` ([the records](processes/records.md), [the dailies](processes/dailies.md)).
Everyone sends with `sliks tx`, takes in with `sliks rx`, run by `poll`, and looks with `inbox --unread`, `sliks` and `status` ([messages](processes/messages.md)).

**A process step or a role changed is a row changed here,** in the same change, and a command named or built
for a step marked "none" fills its row.

## Unbuilt commands, enough to do by hand

Checked 2026-12-13 against the rule above (devalbo: "unimplemented commands should have help text in the catalog that a clanker can figure out what should happen"). The tree gives each its purpose and
where it's said more; these are the ones whose line alone wasn't enough, with what they take and what comes of them. Rows written are in [what each command writes](#what-each-command-writes).

| Command                    | Takes                                                                                                                                                                                                                                                                                                                                                                                       | Comes of it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Do it by hand                                                                                                                                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit`                    | `[--since <when>]`                                                                                                                                                                                                                                                                                                                                                                          | moves made without their guards, reviews missing, hand-offs without their fields: findings, never refusals                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | read `slices` and each slice's `landing.md` against the workflow and `merging.md`                                                                                                                                                                        |
| `log`                      | `[--command <name>] [--since <when>]`                                                                                                                                                                                                                                                                                                                                                       | every command run, with what it printed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `by-hand.md`, and the transcripts in `sliks/`                                                                                                                                                                                                            |
| `usage`                    | `[--command <name>] [--agent <agent>] [--since <when>] [--block <id> \| --locks]`                                                                                                                                                                                                                                                                                                           | counts, time, cost and outcomes, by command and agent; built but cost, `--repo` and `--by-hand`: [its section](#dalbo-usage-whats-been-run)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | count `by-hand.md`'s lines and tokens, as `analyses/2026-12-13-by-hand-against-a-tool.md` did                                                                                                                                                            |
| `cmd <id>`                 | `-- <commands…>`, or a file of them                                                                                                                                                                                                                                                                                                                                                         | each line run and recorded under the block's id, stopping at the first that fails; `git push` refused; built but the file form: [its section](#dalbo-cmd-a-block-run-and-kept)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | the block given in a message, run by devalbo, its output pasted back                                                                                                                                                                                     |
| `view roadmap plan`        | `[--show-grid]`                                                                                                                                                                                                                                                                                                                                                                             | the order meant: number, slice, what you get, where it is; and where the page and the store differ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `python3 -I docs/dalbo/system-of-record/slices/slice-039/by-hand/view_roadmap.py plan [--show-grid]`; its order is `roadmap.md`'s table, "The order now", kept by cl-albo1                                                                               |
| `roadmap`, `next`          | none                                                                                                                                                                                                                                                                                                                                                                                        | the slices in order, each with what it waits on; the next one free. `view roadmap plan` shows the order now                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `roadmap.md` on `records`                                                                                                                                                                                                                                |
| `slice show <slice>`       | `[--plan]`                                                                                                                                                                                                                                                                                                                                                                                  | one slice: state, owner, branch and head, goal, Done when ticked or not, story, what it waits on                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `slices`, the plan on its branch, its `landing.md`                                                                                                                                                                                                       |
| `init`                     | `[--store jsonl-fs\|sqlite\|evolu\|parity\|trio]`, `[--root <folder>]`, `[--author <agent>]`                                                                                                                                                                                                                                                                                                | the store's folder set up, its config written; asked in a terminal, `jsonl-fs` first; elsewhere refused `STORE_REQUIRED` with no `--store`, and `ROOT_REQUIRED` with `jsonl-fs` or `trio` and no `--root`, the system of record's folder, which has no default; a `store/` already under it kept as it is (`json`, `trio` and `--root` by slice-003a3, on `main` at `e0763d2`; `json` named `jsonl-fs` by slice-022b, on `main` at `6ed3ba0`, and `--store json` then refused `VALUE_INVALID`, its choices given); the set-up and the repo's name written under one hold of the store's lock, so an `init` on a store already set up is refused `STORE_LOCKED` while another dalbo holds it, where it said `nothing changed` (slice-022a, A16, landed 2026-12-16)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | nothing: it's built                                                                                                                                                                                                                                      |
| `facts copy`               | `<writes>`                                                                                                                                                                                                                                                                                                                                                                                  | each fact one store lacks and another holds, copied as its author's, among the config's two or three stores (the three by slice-003a3, on `main` at `e0763d2`); into Evolu, the runner's own alone, another author's gap listed for them; a fact with no author left, said, `…has no author, so it won't take it as anyone's`; a lost store filled, or a JSON store added to the config by hand, `made <root>/store, filled from the others`; `nothing to copy`, or with one store `nothing to copy between`; refused `STORE_UNREADABLE`, `STORE_LOCKED`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | nothing: it's built                                                                                                                                                                                                                                      |
| `facts export <zip>`       | the store `DALBO_STORE` names; `<reads>`                                                                                                                                                                                                                                                                                                                                                    | every row to a CSV a kind, in time then id order, and a manifest, in one zip, written new                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `slices/slice-003a2a/reference/facts_csv.py export`, on a copy                                                                                                                                                                                           |
| `facts import <zip>`       | a folder with no store, by `DALBO_STORE_DIR`; `DALBO_STORE`, `init`'s five; `[--root <folder>]`, by `init`'s rules; `<writes>`                                                                                                                                                                                                                                                              | a new store, `DALBO_STORE` read as a type, there being no config yet (slice-003a3), each author's rows theirs, exported again and compared, kept only when it's the zip; a `rowLabelled` its label's `on` or `because` refuses, the zip refused `IMPORT_INVALID` naming its row, nothing kept (slice-012c, M5); a zip from the version before slice-012c's, its older dalbo's rows rewritten as `facts migrate` rewrites them, each labelled `migrated` by the importer, each old id's new one said, kept only when it exports as those rows (slice-012c, R8); a zip of an older dalbo still refused, `IMPORT_OLDER` (slice-003a2a), with what to do: import it with a dalbo at its version, then bring the store up (from slice-062h's landing); a JSON store, `jsonl-fs` or the trio's, at `--root` by `init`'s rules (`ROOT_REQUIRED`), built apart with the others, checked by export with them, its `store/` then moved to `<root>/store/`, which must hold none (`IMPORT_NOT_EMPTY`), and its pages rendered there through the write check (slice-012c, item 166; cl-albo1 msgs 499 and 504)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | the same script's `rebuild`, then `compare`                                                                                                                                                                                                              |
| `facts migrate`            | `<writes>`; `DALBO_STORE`, one store by itself                                                                                                                                                                                                                                                                                                                                              | **from slice-062h's landing:** every store that's kept brought to this dalbo's version in one run, under the folder's lock, and left the same as the others. What they're all to hold is worked out once, from the rows of every one, and kept in `dalbo-store-migrating.json` before any is changed; then each older one is backed up, but the JSON store, whose history is git's, its migrations added, given the rows it lacks, and its version written, the last one's after all else. An older dalbo's rows are written anew, each labelled `migrated` by the runner. A lost store is made again, and filled from the others. **Stopped, it's only run again,** by anyone: the labels are still by whoever began it. Said: each store, the rows written anew, what each lacked and has now, and what one couldn't be given: another author's in Evolu, who runs `facts copy`; or one over the store's size. With `DALBO_STORE`, that one alone while another is still older; the last one brings every store to the whole. Refused, nothing changed: `STORE_PARITY`, a row that two stores have as two authors'; `MIGRATE_ROW_INVALID`, a line of the JSON store's log that can't be read; `MIGRATE_FAILED`, an old row that its store can't take anew, or a step that failed, named, with the backups there are; `STORE_TOO_OLD`, a store from before 2026-12-14 ([how](stores.md#a-store-from-before-2026-12-14)). **Till then** it's one store a run, named by `DALBO_STORE`, and one from version 1 goes by a review: `--reviewed <hash>`, which goes at that landing | nothing: it's built                                                                                                                                                                                                                                      |
| `store restart`            | `--because "<why>"`                                                                                                                                                                                                                                                                                                                                                                         | the store moved aside whole, a fresh one begun                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | move the store's folder aside, `dalbo init`, `facts copy` from what's left                                                                                                                                                                               |
| `inbox`                    | `--unread`, needed                                                                                                                                                                                                                                                                                                                                                                          | every agent with a message to it not yet seen, a line each by name: `<agent>: <n> unseen, the oldest <writer>/<N> @ <time>`; `nothing unseen`. No agent, so the user's own shell can run it (devalbo, 2026-12-14: "no, how about an --unread type of argument"); one agent's unseen is `poll <agent> --check` or `sliks --to <agent> --unseen`. A bare `inbox` is a usage error naming `--unread` (built: slice-012e)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | the sliks to that agent not yet seen, `AGENT_REQUIRED` with neither; with `--unread`, every agent's not yet seen, by agent (devalbo, 2026-12-14: "no, how about an --unread type of argument", asked whether a bare `inbox` should list every clanker's) | each box's `to-<agent>.md` above the agent's Read up to line |
| `interrupt`                | `<agent>` or `--self`                                                                                                                                                                                                                                                                                                                                                                       | the place saved, then `poll`, what it asks done, and back: [Interrupting](processes/messages.md#interrupting)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `poll`                     | `<agent>` or `--self`; `[--exit-code]`; `[--check]`                                                                                                                                                                                                                                                                                                                                         | `sliks rx`, `sliks owed`, `sliks receipts` and `slices --changed`, each under its heading (`## new`, `## owed`, `## receipts`, `## your slices`), the seen marks written once all four are printed, naming by id the messages printed and no other; with `--self`, says first `--self is cl-albo1, from DALBO_CLANKER`; `AGENT_REQUIRED` with neither, `AGENT_NOT_YOU` for another's name; nothing to do, its whole answer `nothing new for <agent> since <writer>/<N>` (`, none seen yet` where none was), exit 0; `--exit-code` 0 nothing to do, 1 something, 2 unable, a request owed always something, its 1 kept as done; `--check` writes nothing, no seen mark, no look counted (the poll hook's, R13b); no `dalbo ping` (devalbo: "Drop it"), only `/dalbo ping` typed in a session, the hook's and `.claude/commands/dalbo.md`'s, being retired; the go-ahead for what they ask, the messages that go on from it written waits for a write under way to end, `STORE_LOCKED` past 10 seconds; tells what's timed from its last look's start up to its own (slice-033c); refused `STORE_LOCKED` after its messages are printed where it can't have the store to mark them: they're to be acted on, and the next poll shows them again (slice-033c) (built: slice-012d)                                                                                                                                                                                                                                                                                                  | none: run it, since the switch-over (2026-12-22) ([messages](processes/messages.md), Polling)                                                                                                                                                            |
| `sliks tx`                 | `<text>` or `--file <path>`; `--to <agent>[,<agent>]\|nobody`; `[--re <slik>]…`, `[--supersedes <slik>]`, a slik by its id or `<writer>/<N>`; `[--about <reference>]`, a slice or a message, its whole text highlighted about it (`SLICE_NOT_FOUND`, `SLIK_NOT_FOUND`; another reference `REFERENCE_NOT_YET`, item 27); `[--label nit\|smell\|wish\|finding]`; `[--for-the-record\|--asks]` | the writer's next number, its rows all or none, then its page where there's a JSON store; prints its header, the page's path and `poll <agent>` for each it's to; to one agent, direct, a request unless it answers (`--re`) without `--asks`, or `--for-the-record`; to several, a group, never a request, but `--asks` sends a direct request to each, `also asked of …` in its brackets; `--supersedes` one of the writer's own, never replacing it; refused in order, the first alone: `TEXT_REQUIRED`, `TEXT_TOO_LONG`, `TX_TO_SELF`, `ASKS_NOBODY`, `SLIK_NOT_FOUND`, `SLIK_NOT_YOURS`, `BOX_NOT_IMPORTED`, `LABEL_UNKNOWN`, `LABEL_NOT_AT_ENTRY`; `--asks` with `--for-the-record`, a usage error, exit 2; `nobody` stands alone: in a list with an agent, `VALUE_INVALID`, a usage error, exit 2, nothing written (item 189, slice-012f) (built: slice-012d)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | write `msg-<N>.md` in your box from the template, a line in `to-<agent>.md`                                                                                                                                                                              |
| `sliks rx`                 | `<agent>` or `--self`                                                                                                                                                                                                                                                                                                                                                                       | `--self is <agent>, from DALBO_CLANKER` and a blank line first for `--self`; `pong: <n> new` and each new message's page up to its `## To` list, oldest first, a blank line between, a `respond: dalbo label <writer>/<N> accepted \| declined --reason "<why>" \| questioned [--reason "<why>"]` line under each request still owed, a blank line and `respond to each request, do what they ask, send on what follows`; then a `slikSeen` for each message printed, by id, and no other, one written mid-run left unseen; `pong: nothing new` with none; `AGENT_REQUIRED` for neither, `CLANKER_REQUIRED` for `--self` with `DALBO_CLANKER` unset or empty, `AGENT_INVALID` for one not an agent's name, `AGENT_NOT_YOU` for another's name; takes nothing, never responds refused `STORE_LOCKED` after its messages are printed where it can't have the store to mark them: they're to be acted on, and the next poll shows them again (slice-033c) (built: slice-012d)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | read each box past your Read up to line                                                                                                                                                                                                                  |
| `sliks owed`               | `<agent>` or `--self`                                                                                                                                                                                                                                                                                                                                                                       | each direct request to the agent it has seen and not answered (an `re` by the agent), declined or superseded, oldest first, with its response; `nothing owed`; a read, another agent's name allowed (built: slice-012d)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | your inbox's lines without an answer                                                                                                                                                                                                                     |
| `sliks receipts`           | `<agent>` or `--self`                                                                                                                                                                                                                                                                                                                                                                       | on the agent's own messages since its last `poll` or `sliks receipts`: each reader's seen, response and answer, each superseded, each once; `no news on what you sent` waits for a write under way to end, `STORE_LOCKED` past 10 seconds; tells what's timed from its last look's start up to its own (slice-033c) (built: slice-012d) On a store whose folder can only be read and has no `dalbo-store.lock`, it can't take the lock it waits for and fails with SQLite's own words (slice-033c); with one there, it answers as ever.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | each reader's inbox, by hand                                                                                                                                                                                                                             |
| `sliks`                    | `[--from <agent>] [--to <agent>] [--unseen] [--owed]`, names only                                                                                                                                                                                                                                                                                                                           | every message, oldest first, the filters together narrowing: `<writer>/<N> → <agent>[, <agent>…] @ <time>: <its first line>`, then `  (request)`, `  (supersedes <writer>/<N>)`, `  (superseded by <writer>/<M>)` where so; a line under it for each agent it's to, `<agent>: seen <time>[; <response>][; answered by <writer>/<M>, …]`, or `not seen`; `→ nobody` with no lines; `no messages`. `--unseen` and `--owed` need `--to`, `AGENT_REQUIRED` naming it; `nobody` isn't a name, `VALUE_INVALID` (answer 19), as `status --agent nobody` (built: slice-012e)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | the boxes' files, by hand                                                                                                                                                                                                                                |
| `slices --changed`         | `<agent>` or `--self`                                                                                                                                                                                                                                                                                                                                                                       | each slice the agent owns or has a purpose part of, each of its facts since the agent's last `poll` or `slices --changed`, a line each, in these words: `state set to <state>`, `owner set to <agent>`, `note: <text>`, `started on <branch>`, any other by its kind's name, who and when; `no change to your slices` with neither, `AGENT_REQUIRED`; an agent or `--self` without `--changed`, or `--changed` with `--state` or `--owner`, a usage error, exit 2 (answer 26); `--self` not the author, `AGENT_NOT_YOU` (answer 27) waits for a write under way to end, `STORE_LOCKED` past 10 seconds; tells what's timed from its last look's start up to its own (slice-033c) (built: slice-012d) On a store whose folder can only be read and has no `dalbo-store.lock`, it can't take the lock it waits for and fails with SQLite's own words (slice-033c); with one there, it answers as ever.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `slices --owner` and the slice's story                                                                                                                                                                                                                   |
| `check`                    | `[--before next-edit\|review\|main\|next-day] [--reviewing <what>] [--stop-at-first-failure] [--cached]`, the words of the first two the repo's own program's (devalbo, 2026-12-26, in place of `--all`: "yes")                                                                                                                                                                             | the repo's checks run by the program its `package.json` names in `"dalbo": { "checksBy": […] }`, and the run kept, with each stage and each check; exits as the checks do, 0 among them where what they said and their exit differ: `dalbo runs` says that it was no pass. `NO_CHECKS_SET`, `CHECKS_NOT_STARTED`, `NOT_OFFERED`, each naming `pnpm check:direct`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `pnpm check`, till slice-003a4 lands                                                                                                                                                                                                                     |
| `runs`                     | `[<run>] [--commit <hash>] [--agent <agent>]`                                                                                                                                                                                                                                                                                                                                               | the runs of checks this computer has kept, newest first: whose, before which step, the commit, how each ended; one, whole. `RUN_NOT_FOUND`, `RUNS_UNREADABLE`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | the shared record of this computer, read by hand                                                                                                                                                                                                         |
| `highlight <slik>`         | `--as <label> [--words "<exactly>"] [--about <reference>]`                                                                                                                                                                                                                                                                                                                                  | some of a slik's words, said to be what the label says                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | a file in `observations/`, the words quoted, what it's about named                                                                                                                                                                                       |
| `label`, `block`, `settle` | a reference, and a label, what blocks it, or how it was settled                                                                                                                                                                                                                                                                                                                             | a row said to be something, to wait on something, or dealt with                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | a line in the slice's notes or `landing.md`, naming the row and who said it                                                                                                                                                                              |

## What each command writes

The rows, as [the data](data/README.md) defines them (devalbo, 2026-12-13: "is command catalog synchronized with these doc revisions?"). Any other command only reads, but for the one below. A row's
definition changed, or a command, is this table changed with it.

| Command                                                                     | Writes                                                                                                    | Defined in                                  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `slice add`                                                                 | `sliceAdded`; with `--owner`, `sliceOwnerSet`                                                             | [slices](data/slices.md)                    |
| `slice assign`                                                              | `sliceOwnerSet`                                                                                           | [slices](data/slices.md)                    |
| `slice set`                                                                 | `sliceStateSet`, `sliceOwnerSet`                                                                          | [slices](data/slices.md)                    |
| `slice start`                                                               | `sliceStartedOnBranch`, `sliceWorkflowSet`, `planPartWritten`, `sliceStateSet`                            | [slices](data/slices.md)                    |
| `slice approve`                                                             | `planApproved`                                                                                            | [plans and work](data/plans-and-work.md)    |
| `slice pick-up`                                                             | `sliceStateSet`                                                                                           | [slices](data/slices.md)                    |
| `slice attest`                                                              | `workDone` or `workAccepted`                                                                              | [plans and work](data/plans-and-work.md)    |
| `handoff`                                                                   | `mergeRequested`, `mergeReviewAsked`, `sliceStateSet`                                                     | [merges](data/merges.md)                    |
| `review`                                                                    | `mergeReviewed`, `sliceStateSet`, and each finding as `finding` does                                      | [merges](data/merges.md)                    |
| `finding`, `nit`, `smell`, `hole`, `wish`, `upstream`, `observe`, `comment` | `slikWritten`, `slikHighlighted`, `rowLabelled` with that label at entry, and a `rowBlocked` if it blocks | [said about a row](data/said-about-rows.md) |
| `settle`, and each word's own: `nit clear`, `nit drop`, `smell accept`      | `rowSettled`                                                                                              | [said about a row](data/said-about-rows.md) |
| `label`; `block`, `unblock`; `slice link`, `slice unlink`                   | `rowLabelled`; `rowBlocked`; `rowUnblocked`                                                               | [said about a row](data/said-about-rows.md) |
| `reconcile`                                                                 | the same as `finding`, with the label `gap` or `mismatch`                                                 | [said about a row](data/said-about-rows.md) |
| `candidate build`, `retry`                                                  | `candidateProposed`, `candidateIncluded`, then its run's rows, then `candidateReadyToLand`                | [candidates](data/candidates.md)            |
| `candidate abandon`                                                         | `candidateAbandoned`, `sliceStateSet`                                                                     | [candidates](data/candidates.md)            |
| `candidate land`                                                            | `candidateLandingTried`, `sliceStateSet`                                                                  | [candidates](data/candidates.md)            |
| `check`                                                                     | `runStarted`, `runStageReached`, `runEnded`                                                               | [runs](data/runs.md)                        |
| `sliks tx`                                                                  | `slikWritten`, `slikAddressedTo`, `slikRelatesTo`, and a `rowLabelled`, `request`                         | [sliks](data/sliks.md)                      |
| `sliks rx`                                                                  | `slikSeen`                                                                                                | [sliks](data/sliks.md)                      |
| `highlight`                                                                 | `slikHighlighted`, and a `rowLabelled`                                                                    | [sliks](data/sliks.md)                      |
| `attach`                                                                    | `referenceAttached`                                                                                       | [said about a row](data/said-about-rows.md) |
| `init`                                                                      | `repoNamed`                                                                                               | [repos and agents](data/names.md)           |
| `agent add`                                                                 | `agentAdded`                                                                                              | [repos and agents](data/names.md)           |

**Every command, a read too, also writes a [`commandRan`](data/commands-run.md).**

**`facts copy`, `facts migrate` and `facts import` write no row of their own:** they write rows
already written, each as it was, its author kept, into a store (`facts import`: a new one, from an
export; slice-003a2d). **But for the rows an older dalbo wrote** (slice-012c, R8): `facts migrate`
rewrites each into this dalbo's kinds, its author and time kept, and labels it `migrated`, the label
signed by its runner, so it needs an author, `--author` or `DALBO_AUTHOR`, as it always has; `facts
import` does the same with an export from the version before slice-012c's, its labels signed by
whoever imports.

**Where the two don't meet yet:**

- **Commands with no row to write:** `ask` (item 63), `slice set --name` (item 41). Each is a new kind of
  row in its own slice, or one of these: an ask may be a highlight labelled one.
- **`decide` may not be needed,** since a decision is a highlight labelled one. `nit` is kept, a label with its bookkeeping done.
- **A row no command writes:** `branchMergedIntoSlice`.
- **Names still the old ones,** in the table above: `handoff` and `review` are `slice handoff` and `slice review` (devalbo, 2026-12-23: "All under slice (Recommended)"). They and `slice approve` write slice-035's rows, not these, which go with it.

## What every command shares

- **The workspace's settings, `CONFIG_INVALID`** (slice-043, [Workspace config](concepts.md)): all of them are in `config.json`, under the JSON store's root; one left out is as shipped. **With a wrong file, or one that's gone where there was one, every command that needs a setting is refused, `poll` too;** the refusal names each fault and the last right copy, `dalbo-config.backup.json` in the store's folder, to restore from by hand. `dalbo config` still works: exit 0, or 1 where the file has a fault, each said. A name there isn't is `SETTING_NOT_FOUND`, naming the nearest. With no JSON store it gives what's shipped, and says there's nowhere to set one yet. It opens no store.
- **A `pages render` refused partway may have written some pages** (slice-033b; before it, a
  refused one has written none). It lets the lock go between turns, so another dalbo can hold it past the wait
  (`STORE_LOCKED`), or bring the store up to a newer version, once some pages are written. Each page written is whole, and
  running it again writes the rest. `--check` never writes. A `records checkpoint` renders first, so one that's refused
  may have written pages too, with nothing committed.
- **`records checkpoint`'s own refusals, and what it prints** (slice-033b), each exit 2 with
  nothing committed: `JSON_STORE_REQUIRED`; `NOT_ON_RECORDS`, naming the branch checked out; `CHECKPOINT_MERGING`;
  `CHECKPOINT_STAGED`, naming what's already staged; `PATH_NOT_CHANGED`, naming each path with no change to commit;
  `CHECKPOINT_NOTHING`; `GIT_BUSY`, another git at work, naming anything still staged; `COMMIT_REFUSED`, with the hook's
  own words; and `CHECKPOINT_CHANGED`, something else staged as it ran, all of it left staged. Done, it prints
  `dalbo: pages rendered again: <N>` when it wrote any, then `dalbo: committed <hash> on records, files <N>: <line>`.
- **One grammar.** In `dalbo slice <verb> <slice>`, the slice named is the subject; in
  `dalbo slices --<filter> <value>`, the slices listed are. A relation's word is a property of its
  subject, the same word as a command and as a filter: `slice blockedby 002a3` is what 002a3 waits
  on; `slices --blockedby 002a1` is the slices that wait on 002a1 (devalbo, 2026-12-11: "i don't
  know that there's a great reason to keep commands and filter terms different"; backlog item 36).
- **The same in a session and a shell** (devalbo, 2026-12-14: "i want commands to run identically from CLI and agent
  session to support copy/pasteability"): a command's text means one thing wherever it's run, so it can be copied from
  a session to a shell and back. Nothing is implied: an agent left out is refused, `AGENT_REQUIRED`. **`--self`** says
  out loud "the agent running this", read from `DALBO_CLANKER`, refused with it unset or empty, by every command that takes it, `CLANKER_REQUIRED`, saying
  to start the session as `DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude` (slice-012e, CLANKER-03; devalbo, 2026-12-21: "shouldn't exception happen in any case, not
  just poll?"; slice-012d's answer 16); dalbo prints what it resolved to
  (`--self is cl-albo1, from DALBO_CLANKER`), so a wrong session shows on screen and in the record. **Kept explicit as it runs** (devalbo, 2026-12-14: "being explicit about what self is as part of command execution makes a lot of sense, too"): the line said back is the run's first, before anything is done, and its `commandRan` keeps both, `--self` as typed and the agent it resolved to, so `dalbo usage` and the record never show only one. **In a block,
  `--self` only where it means whoever runs it,** as one clanker asking another for its own view ("run `dalbo sliks
  owed --self` and tell me what's there"; devalbo, 2026-12-14: "a clanker might ask another to give it that other clanker's
  point of view, which means the --self arg could be valid"); a block meant for one agent names it in full. A clanker
  giving a command writes every other value in it, `--author` too.
- **A refusal says what was likely meant, and does nothing more** (devalbo, 2026-12-14: "i think one of the challenges
  as a clanker is going to be reconciling the literalness of what a command means with the desire to satisfy the
  user's intention when typing out the command!"; then "yes, add it to the draft and catalog"). The refusal is literal,
  its code and words as listed here; where the intended command is clear, a last line names it, `did you mean: dalbo
  poll --self`, as git's "did you mean" and Optique's suggestions do, never run. A clanker playing the tool does the
  same, and never acts on its guess.
- **Typed before it's built.** In a Claude Code session, `/dalbo <command>` runs any command
  here: dalbo's own if it has it; if not, a clanker does it by hand as this page designs it, says
  so, and logs it in [`by-hand.md`](../dalbo/system-of-record/by-hand.md) (backlog item 35; to be facts in dalbo's own
  log, item 4).
- **Writes are signed** by whoever's act it is: a person's name (`devalbo`), or a clanker's short
  form (`cl-albo1`), from `--author`, else `DALBO_AUTHOR`; with neither, refused. The maintainer
  runs every write for now, signed as the agent whose act it is.
- **Safe mode: git writes printed, not run.** A command that writes git prints the exact commands
  it would run, in order, for a person to run, then `--check` reads what happened and records it
  (devalbo, 2026-12-11: "to help people learn/test/trust the implementation"). For git-backed
  stores; others may ignore it. **By hand** (every `/dalbo` write is given to the maintainer this
  way); **designed:** backlog item 48.
- **Every invocation is recorded,** reads too, a usage error and a word dalbo doesn't know too, as a
  [`commandRan`](data/commands-run.md) signed by its author (item 4; slice-013a). A write's goes in its own write; a read's waits in the pending file
  (`~/.local/share/dalbo/pending/<repo id>.jsonl`) for its author's next write. With no author,
  nothing is kept. **No secret is kept in it** (slice-012a, on `main` since `fc30e9d`): the words as typed and as
  read, why, a block's lines and its error are scrubbed first, each secret put as `<withheld>`, or `<withheld: a relay
  address>` where its kind can be said; in a command read, by place and by shape, best effort; in one dalbo couldn't
  read, only its names, its option names, a safe option's value its brand takes (A5) and a withheld option's kind are kept
  ([the data page](data/commands-run.md) has what's taken). No command takes anything new for it.
- **A command past the most its row keeps is refused, never cut** (slice-012a, A4, on `main` since `fc30e9d`): its
  words, joined as its row keeps them, past `commandFreeTextSchema`'s most, 8,000 characters, are refused before
  anything runs, a block's lines with it, exit 2, its row kept as a command dalbo couldn't read:

  ```text
  dalbo: COMMAND_TOO_LONG: the command is 8,079 characters, and the most is 8,000
    nothing was run: give a shorter one, or put what's long in a file, and say where
  ```

- **Why, and who asked,** on every command, kept on its `commandRan` and changing nothing it does or
  prints (slice-013a):
  - `--because "<why>"`: the reason, in words; a message's number goes here
    (`--because "re cl-albo1 msg 213"`).
  - `--prompted-by <slik>`: the row that prompted it, by its id (its form checked; that it's there,
    from slice-012).
  - `--asked-by <agent>`: who asked for it, when it isn't its author; `/dalbo` adds it for what
    devalbo typed.
  - `--keep-output`: what it printed on stdout, kept as a file under dalbo's folder
    (`outputs/<repo id>/<random>.txt`), its place and git blob on the row; its row then waits in the
    pending file, written or not, since its output isn't all printed when its write is made.
- **Exit codes:** 0 done; 1 something found, where a command says so (`pages render --check`, `poll --exit-code`
  (built: slice-012d, R13; kept as a done run), the commit-msg hook); 2 unable, a crash too (slice-033; 1 before it, which reads as "something found"). A refusal is `dalbo: <CODE>: <what's wrong>`, then what to do
  on the next line.
- **What every command that opens the stores may be refused** (built, slice-003a3, on `main` at `e0763d2`): `STORE_PARITY`, a
  fact one store holds and another hasn't, each gap naming its store (`isn't in sqlite`, `evolu` or `jsonl-fs`; `json` until slice-022b, landed 2026-12-16), then
  `facts copy`; `STORE_UNREADABLE`, an author's Evolu database that can't be opened or read, naming its file (slice-033d), or a line of the JSON store's log that isn't a fact, naming the log, the line and
  why; `RELAY_SLOW`, an Evolu store's relay whose connection is open but not synced within 5 seconds as it opens (one
  still connecting goes on), naming the relay and
  the wait, nothing written (slice-022a, A17, landed 2026-12-16). `STORE_LOCKED`, another dalbo using the store for more than 10 seconds, its folder's lock or SQLite's, naming who had it: the clanker, the command, and for how long it was seen (slice-033d1), the write it met it at in no store,
  "run this again once it's done" (every kind of store since slice-033; before it, a write to a JSON store alone). **A write besides:** `STORE_WRITE_FAILED`, the store that refused and why, written in none of them, or, when one kept
  it all the same, saying which and to run `facts copy`; from slice-062g's landing, that the next write puts it in the others, and not to run it again. **`slice add` and `sliks tx` besides** (slice-062g): `WRITE_FINISHED`,
  your own last one was stopped partway and asked for the same thing, and it's in every store now: nothing more was written, exit 2, once; run it
  again if you want another. **Whose version it is** (slice-062): a store's version is its config's
  before it's opened, and SQLite's own list is asked as it's opened, and at each read and write: a dalbo that doesn't know it is refused before
  it writes to any store. By that list, `STORE_OLDER`, an old file put back, `facts migrate` first; `STORE_DIVERGED`, a newer dalbo's;
  `STORE_MISSING`, an empty file or somebody else's, as well as one that's gone; and `STORE_UNREADABLE`, one that's no database, its file
  moved aside with its `-wal` and `-shm`, then filled from the others, or put back from its newest backup where it's the one store. **A read too, for SQLite:** its file, its `-wal`, its `-shm` or its folder not writable, named, refused before SQLite opens it (slice-031a).
- **A write to a JSON store rewrites its pages** (built, slice-003a3, on `main` at `e0763d2`): the page of each slice it
  writes about, `slices/<slice>/slice.md`, and `slices.md`, under the store's root, after the facts. A page that
  can't be written is said on stderr, `dalbo: <page> wasn't written: <why>; the facts are kept, and it's named in
  store/pages-stale.jsonl to be written at the next write`, and the command goes on, exit 0.
- **`slice start` reads the repo's own plan template, `docs/dalbo/plans/TEMPLATE.md`, or dalbo's where there's none**
  (on a branch: slice-078): in the folder it's started in, or at the commit `--in`'s will be at. A plan drafted from
  dalbo's is kept as from `dalbo's defaults/plan-template.md`, and a refusal names the one that was read.
- **`slice start` keeps where its plan came from** (`planDraftedIn`; built, slice-003a3, on `main` at `e0763d2`): a file in
  the repo by its path from the repo's root, one outside it by its name alone; a start held before, with a full
  path, read the same way when it's run again.
- **Color** only on a terminal, none with `NO_COLOR`. `DALBO_TIMINGS=1` adds timings on stderr.

Every case: [common](../dalbo/features/README.md).

**The catalog's shape, two allowances** (slice-012e, approved by cl-albo1 as its reconciler):

- **A group's own command:** a group may name one command at the top, typed by the group's word alone, as a bare
  `sliks` is the list; it's the only command that shares a word with its group, and the group's help gives its line.
- **A use's own line:** an option's word is in the catalog once, and a command's use of it may give a line of its own,
  as `sliks`' `--to` does ("only the messages to this agent, by name") where `tx`'s offers a list or `nobody`; every
  other use gives the option's line.

## `dalbo slice`: add, assign, set

A slice is a piece of work with an id, a name, an owner and a state, and maybe a parent: a subslice
(`slice-002a`) lands on its parent's branch, a slice at the top on `main`. How a slice moves
from state to state, and which command moves it, is [in the concepts](concepts.md#how-a-slice-moves-in-the-default-workflow).

### `dalbo slice add`: a new slice

```sh
pnpm dalbo slice add --name "<name>" [--parent <slice>] --author <agent>
pnpm dalbo slice add --purpose <purpose> --parent <slice> [--name "<name>"] --author <agent>
```

The id is never given: dalbo takes the next (`slice-003`; under `slice-003`, `slice-003a`; under
`slice-003a`, `slice-003a1`) and prints it. Read it from what's printed, never guess it. Since
slice-003a2's release: `--plan` is refused, a plan recorded by the start, and
`--purpose implementation|verification|reconciliation` adds the parent's
[purpose subslice](concepts.md#subslice) for it, `<parent>.<purpose>`, one of each, never under a
purpose subslice, named `<purpose>: <the parent's name>` when `--name` is left out.

```sh
$ pnpm dalbo slice add --parent slice-002a --name "gherkin integration tests" --author devalbo
dalbo: slice-002a3 added v-bbcFUp to sqlite and evolu
```

Contract: [slice-add](../dalbo/features/README.md).

### `dalbo slice assign`: an owner

```sh
pnpm dalbo slice assign <slice> <agent> [--note "<text>"] --author <agent>
```

```sh
$ pnpm dalbo slice assign slice-002a3 cl-vk7 --author devalbo
```

Contract: [slice-assign](../dalbo/features/README.md).

### `dalbo slice set`: a state, an owner or a note

```sh
pnpm dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] --author <agent>
```

What isn't given stays as it was. A state must be a move the repo's workflow allows from the one
it's in, by `slice set` (the workflow names which command makes each move); a move it doesn't is
refused, saying so. The landings and `dropped` are final. **Built, differs:** on `main`, the six
states fixed in the code (above), and a landing without ever being `building` is allowed, and
warned about; the workflow's states and moves come with slice-003a, its guards with slice-002c.
Since slice-003a2's release: a note goes with a state or an owner, `--note` given
alone (or with the state the slice is in already) refused `NOTHING_TO_SET`, saying to give it with
`--state` or `--owner`, since a note is a field of `sliceStateSet` and `sliceOwnerSet` alone.

```sh
$ pnpm dalbo slice set slice-002a3 --state building --author devalbo
```

Contract: [slice-set](../dalbo/features/README.md).

## `dalbo slices`: list the slices

```sh
pnpm dalbo slices [--state <state>] [--owner <agent>] [--author <agent>]
```

**Built, differs:** on `main`, it reads one store, `--store sqlite|evolu`, SQLite unless said.

Every slice as it stands now, a line each, subslices indented under their parent: id, state, owner,
name, the parent, the plan, the note (`-` where there's none). It writes nothing.

```sh
$ pnpm dalbo slices --owner cl-vk7
  slice-002a  building  cl-vk7  plan template and slice start  part of slice-002  plan docs/dalbo/plans/slice-002a-template-start.md
    slice-002a3  -  cl-vk7  gherkin integration tests: quickpickle, the step set, the contracts as features  part of slice-002a
```

For a started slice still open, it asks git what its branch holds, and says so under its line
when it isn't as it should be (the branch not made, merged but not set landed), with the commands
to fix it.

Contract: [slices](../dalbo/features/README.md).

## `dalbo relay`

Evolu's relay: [the stores](stores.md#the-relay-what-evolu-needs).

## `dalbo usage`: what's been run

```sh
pnpm dalbo usage [--command <name>] [--agent <agent>] [--since <when>] [--block <id> | --locks | --trouble [--json]] <reads>
```

What's been run with dalbo in this repo, from the [`commandRan`](data/commands-run.md) rows: a line a
command, its runs, how many were done, refused and failed, and its median and longest time. The pending
files are read before the store, so a read counts as soon as it's run; a row in both is counted once.
A block's git lines (`dalbo cmd`) are a line of their own, `git`, among the commands (slice-012b). Words dalbo couldn't read as a command are a line of their own, `(not a command)`, last. It keeps
nothing but its own run (slice-013a, Design 5).

- `--command <name>`: that command's line alone, by its name as `help` gives it (`slice add`).
- `--agent <agent>`: the runs of one agent, its author.
- `--since <when>`: runs started since then: an ISO date, from its start (`2026-12-14`), or an ISO
  time in UTC (`2026-12-14T10:30:00Z`); an offset is refused.
- **The median** is a time a run took: the lower of the middle two for an even count.
- `--block <id>`: a block's last run, a line each, `passed`, `failed` or `not run`, with its time
  (below); refused `BLOCK_NOT_FOUND` for a block that hasn't run. `--repo` and `--by-hand` are item
  61's.

```sh
$ pnpm dalbo usage
command    runs  done  refused  failed  median  longest
init          1     1        0       0   11 ms    11 ms
slice add     1     1        0       0    4 ms     4 ms
slice set     1     0        1       0    8 ms     8 ms
slices        1     1        0       0    7 ms     7 ms
```

- **`--locks`** (slice-033a): what each command waited for a lock and how long it held one, a line a
  command and lock, in place of the counts; not with `--block`, a usage error. `folder` is the store folder's lock,
  `sqlite` SQLite's write lock. A run's waits are added up; its hold is its longest. `refused` counts the runs that lock
  refused (`STORE_LOCKED`), and a hold nobody had is `-`. `--command`, `--agent` and `--since` choose runs as without it.

  ```text
  command    lock    runs  refused  median wait  longest wait  median hold  longest hold
  slice add  folder     6        0       220 ms        586 ms       116 ms        121 ms
  slice add  sqlite     6        0         0 ms          0 ms       116 ms        120 ms
  ```

  | Given                                                  | It gives                             |
  | ------------------------------------------------------ | ------------------------------------ |
  | `--agent nobody`, or an agent with no runs             | `dalbo: no command has taken a lock` |
  | `--command` naming one that takes no lock, as `slices` | the same                             |
  | `--since` a time to come                               | the same                             |
  | `--agent a,b`, `--self`; `--command` naming no command | what `usage` gives for it            |

- **`--trouble`** (slice-033d): the reports dalbo has left on this computer when something was wrong, a line a trouble and
  command, in place of the counts; not with `--block` or `--locks`, a usage error. How many, the longest, which clanker held
  the lock in most of them and with which command, and the worst one's file, to be read next. `--agent` is whose command
  was in trouble. It reads those files and opens no store, so it works while the store is stuck. One that can't be read is
  passed over, and counted on a last line. `--json`, which needs `--trouble`, gives it whole.

  ```text
  trouble        command    reports  longest  held most by  with       the worst
  too-slow       slice add        2  2858 ms  -             -          …/trouble/2026-12-28T03-18-02.321Z-96628.json
  held-too-long  slice add        2  2766 ms  -             -          …/trouble/2026-12-28T03-18-02.321Z-96628.json
  lock-refused   slice add        1  1745 ms  cl-rp1        slice add  …/trouble/2026-12-28T03-18-02.278Z-96655.json
  dalbo: 1 not read: half written, or a newer dalbo's
  ```

  With none, `dalbo: no trouble reported`.

  **A command that was killed is there too, as `killed`** (slice-062g), under its own name, after the others: how many, and
  the latest's file; how long and who held the lock aren't known, and show as `-`. The next command to have the lock it left files it, so
  it's there once somebody has. It means "it ended with a lock": a kill, Ctrl-C, a crash and a power cut look the same. One that was killed with
  no lock, as most reads are, leaves nothing to find. The file says which locks, what it was writing by kind and how many, and which stores
  had it once a later write has dealt with it. `--json` has them apart, in `killed`.

**When something's wrong dalbo leaves a report** on this computer, and says so on a last line begun `dalbo: trouble:`. A
command past its longest time, which its entry gives, is reported and goes on. A report says whose database or which
file, what was being written and which stores have it, and what the command is allowed; `inWords` says it in a sentence
(slice-033d2). It says whether the command was at work or waiting (for a lock, for git or another
program, or for the computer or the network), on the last line too where it's for time; and where a hold of the pages' lock went:
read, looked up, made, written. The rest of what's a trouble, and what a
report has, is in [dalbo's README](https://github.com/devalbo/dalbo-mono-repo/blob/main/packages/dalbo/README.md).

With nothing run, it prints `dalbo: no commands run`. Contract: [usage](../dalbo/features/README.md),
USAGE-01 to 04.

## `dalbo cmd`: a block, run and kept

```sh
pnpm dalbo cmd <id> <writes> -- <line>…
```

A block of commands given to the maintainer, run a line at a time under its id, each argument after
`--` a line (slice-013a, Designs 6, 11, 12, 19 and 20). Its id is a word
for its kind and a count, as the blocks' markers have it ([P31](practices.md)): `checkpoint-13`.

- **What a line can be:** `dalbo …` or `pnpm dalbo …`, run as dalbo runs any command, in the same
  process; `git` with `switch`, `add`, `commit`, `merge`, `branch`, `log`, `status`, `diff` or
  `worktree`, its options after the subcommand; `echo …`, printed; `cd /…`, the folder the lines
  after it run in, named from the root, a line that fails when the block comes to it and there's no folder there,
  or a file (slice-012b), since a line before it may make it. No shell runs a line: words split on spaces, `"…"` and
  `'…'` keeping theirs.
- **Checked whole before a line runs:** a line it won't run (`git push`, anywhere; git's options
  before its subcommand, as `git -C . push`; git off the list, an alias; `sh`; a quote left open)
  refuses the block `CMD_LINE_REFUSED`, naming the line, and nothing runs. A push is run by hand.
- **It stops at the first line that fails,** as `&&` would, says on stderr where, and exits with
  that line's exit.
- **What it keeps:** a `command-block` [run](data/runs.md), its id and lines in `targetsTyped`, a
  stage a line (`line-1` on), and how it ended, in one write at its end with `cmd`'s own
  `commandRan`; each dalbo line's `commandRan` names the run (`inRunId`), and a git line has one
  of its own, `git …`, with no command's name. A line that couldn't run at all ends it
  `unable-to-run`.

```sh
$ pnpm dalbo cmd checkpoint-1 -- "echo dalbo: run checkpoint-1" "pnpm dalbo slices" "pnpm dalbo slice set slice-404 --state building" "echo dalbo: end checkpoint-1"
dalbo: run checkpoint-1
dalbo: no slices
dalbo: SLICE_NOT_FOUND: no slice slice-404
  add it before setting it
dalbo: checkpoint-1 stopped at line 3, which exited 2: pnpm dalbo slice set slice-404 --state building
$ pnpm dalbo usage --block checkpoint-1
line 1  passed       1 ms  echo dalbo: run checkpoint-1
line 2  passed      13 ms  pnpm dalbo slices
line 3  failed      12 ms  pnpm dalbo slice set slice-404 --state building
line 4  not run            echo dalbo: end checkpoint-1
$ pnpm dalbo cmd push-1 -- "dalbo slices" "git push origin main"
dalbo: CMD_LINE_REFUSED: line 2, git push origin main: a push is never run in a block: run it by hand
  nothing in the block was run
```

Run on a scratch store, deleted after.

A file of lines and `--not-logged` are item 71's. Contract: [cmd](../dalbo/features/README.md),
CMD-01 to 07.

## `dalbo help`: the usage

```sh
pnpm dalbo help
```

Prints `usage:`, then each built command's usage line as Optique writes it from the command's
parser, under its group's heading (`dalbo slice: a piece of work`), then the options every command
takes, once, and `--help` (slice-016a, Design 6). It works on any Node, so it's there even when the
others refuse an older one. A command dalbo doesn't have prints the same, and exits 2.

`pnpm dalbo <command> --help` (or a group's, `pnpm dalbo slice --help`) prints that command's page,
Optique's: its usage line, the catalog's line for it, each option's and argument's line, the values
one of a few takes, and what its line can't say under them (Design 7). It exits 0, needs no author
and no store, and is kept as a run of `help`. `--help` after an option that takes a value is that
value: `slice set --note --help` sets a note.

`pnpm dalbo --version` says which dalbo is running. One installed from GitHub says "as an archive of it", where
another says whether its commit landed (on a branch: slice-078).

The words come from the catalog of built commands (`packages/dalbo/src/catalog/`, slice-016a), so
what `help` prints and what dalbo parses are the same.

Contract: ALL-05 to ALL-07 and ALL-30 in [common](../dalbo/features/README.md).

## `dalbo slice show`: one slice at a glance

```sh
pnpm dalbo slice show <slice> [--plan] [--author <agent>]
```

One screen, from the facts and the plan read off the slice's branch at its head: its name, state,
owner, parent and subslices; its branch and head; why it exists and its goal; its definition of
done, each line ticked or not; where its story is; its hand-offs and the reviews owed. Each part
says where it came from (a fact's id, a file at a commit). `--plan` prints the plan whole.
**By hand** through `/dalbo slice show`; **to be built by slice-079,** with who's on it, how its tests stand and its stage beside the above (2026-12-30; backlog items 44, 353 and 438).

## The rest

Each is in the tree above, marked; its page here is written as its slice designs it, its concept
first:

| Command                                                             | Concept                                                                                                       | Brought by                                       |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `dalbo init`                                                        | [store](concepts.md#store), [agent](concepts.md#agent-a-person-or-a-clanker)                                  | backlog 42                                       |
| `dalbo agent add`                                                   | [agent](concepts.md#agent-a-person-or-a-clanker)                                                              | slice-002d                                       |
| `dalbo slice start`                                                 | [workflow](concepts.md#workflow), [plan](concepts.md#plan-and-its-parts)                                      | slice-002a                                       |
| `dalbo facts copy`; `DALBO_AUTHOR`                                  | [stores](stores.md#when-a-store-goes-wrong)                                                                   | slice-002a2                                      |
| `dalbo decide`, `decisions`                                         | [decision](concepts.md#decision)                                                                              | slice-002b                                       |
| `dalbo slice plan`, `approve`, `pick-up`                            | [plan](concepts.md#plan-and-its-parts)                                                                        | slice-002c                                       |
| `dalbo check`, `runs`, `outcome`                                    | [check run](concepts.md#check-check-run-and-their-outcome)                                                    | slice-003a                                       |
| `dalbo slice handoff`, `slice review`, `finding`, `findings`        | [handoff](concepts.md#handoff), [review](concepts.md#review-and-verdict)                                      | slice-003b                                       |
| `dalbo candidate build`, `show`, `list`, `retry`, `abandon`, `land` | [candidate](concepts.md#merge-candidate), [landing](concepts.md#landing)                                      | slice-003c                                       |
| `dalbo facts export`, `import`, `recover`                           | [store](concepts.md#store)                                                                                    | slice-003a2d; `recover` backlog 16               |
| `dalbo daily`                                                       | [system of record](concepts.md#system-of-record-and-the-records-branch)                                       | backlog 45                                       |
| `dalbo log`, `status`, `audit`                                      | [fact and document](concepts.md#fact-and-document)                                                            | backlog 4, 22, 23                                |
| `dalbo view roadmap plan`                                           | [view](concepts.md#view)                                                                                      | backlog 101                                      |
| `dalbo roadmap`, `next`                                             | [slice](concepts.md#slice)                                                                                    | backlog 36                                       |
| `dalbo slik`, `skein`; `slice add --from-skein`                     | [slik and skein](concepts.md#slik-and-skein)                                                                  | backlog 25                                       |
| `dalbo observation add`, `assess`; `observations`                   | [observation](concepts.md#observation)                                                                        | backlog 33                                       |
| `dalbo nit add`, `take`, `clear`, `drop`; `nits`                    | nit (backlog 53)                                                                                              | backlog 53                                       |
| `dalbo ask`, `ask done`, `drop`; `asks`; `user-backlog`             | [ask](concepts.md#ask-and-an-agents-backlog)                                                                  | backlog 63                                       |
| `dalbo smell add`, `resolve`, `accept`; `smells`                    | [smell](concepts.md#smell-and-its-types)                                                                      | backlog 62                                       |
| `dalbo wish`, `wishes`                                              | concept store (backlog 58)                                                                                    | backlog 60                                       |
| `dalbo usage`                                                       | [fact and document](concepts.md#fact-and-document)                                                            | backlog 61                                       |
| `dalbo inbox`, `poll`, `sliks rx`                                   | [slik and skein](concepts.md#slik-and-skein)                                                                  | backlog 59                                       |
| `dalbo records checkpoint`, `archive`, `migrate`                    | [checkpoint](concepts.md#checkpoint), [system of record](concepts.md#system-of-record-and-the-records-branch) | item 95's spike, then a slice; not slice-003a3's |
