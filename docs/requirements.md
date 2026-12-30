# Requirements: the backlog

Until dalbo has an informal way to record things, this page is the backlog (devalbo, 2026-12-05:
"until we have dalbo fully implemented, we should use requirements.md as our backlog until items
get promoted into slices"; "it's going to be the backlog until we have an informal way to record
things with dalbo"; earlier: "keep all of these slices in a requirements doc until we've gotten
them into the dalbo db"). Once dalbo can (item 6 below), its items move into dalbo and this page
goes.

- **What gets picked:** dalbo's theme is moving manual processes into the tool, recorded by it
  (devalbo, 2026-12-06: "i think the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""). An item that takes a step done by hand and has dalbo do it or record it fits; the
  lifecycle's "by hand" table is where to look for the next.
- **An item has no id.** It gets one when it's promoted: devalbo runs `pnpm dalbo slice add --name
  "<name>" [--parent <slice>] --author devalbo`, reads the id back with `pnpm dalbo slices`, and
  the item moves to "Promoted" below with that id, not off the page (devalbo, 2026-12-05: "they
  don't have IDs, per se, until they've been put into dalbo").
- **Up next, then unordered.** "Up next" holds what can be claimed now, in parallel, ordered by
  the effort each saves the work after it, down to the first collision. The items under "Not yet
  ordered" have no fixed order and can be reordered any time; their
  numbers are handles to point at ("after 4"), not ranks. What comes next is picked when it's
  picked (devalbo, 2026-12-06: "we should consider items in backlog as unordered or always subject
  to re-ordering"). An item that needs another first says so.
- **Writes are devalbo's.** Clankers suggest items here; devalbo adds the slices.
- **A slice's plan** says what's done and how. The item here only says what's wanted and why, in
  devalbo's words where there are any.
- **A store that goes wrong is restarted, not patched** (devalbo, 2026-12-05: "if we have to
  restart DB, we should restart DB rather than give commands which can mess with integrity").
  Restarted, the slices under "Promoted" are added again in that order.

## Promoted

| Slice     | Name                                                                                                                                                          | Plan                                                                                                                                           | Added                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| slice-001 | promote the minimum from the archive                                                                                                                          | `docs/dalbo/plans/slice-001-promote-minimum.md`                                                                                                | 2026-12-05, `M5TvvRJa`, after the store's restart |
| slice-002 | slice start and plan approval, with roles (to be renamed "slice start and plan approval": devalbo, 2026-12-10, roles dropped; `slice set --name` isn't built) | `docs/dalbo/plans/slice-002-slice-start.md`, its parts' plans beside it; its design, `docs/dalbo/system-of-record/slices/slice-002/formats.md` | 2026-12-05                                        |
| slice-003 | dalbo runs its own merges: checks, hand-offs, candidates                                                                                                      | none yet; designed in slice-002's formats.md                                                                                                   | 2026-12-09                                        |
| slice-004 | devalbo's bbn notes on consensus and hierarchy, into the principles                                                                                           | none yet; item 29                                                                                                                              | 2026-12-10                                        |
| slice-005 | spike: linked data and content addressing for dalbo's facts and references                                                                                    | none yet; item 31                                                                                                                              | 2026-12-10                                        |
| slice-006 | observations: dalbo observation add, assess, observations                                                                                                     | none yet; item 33                                                                                                                              | 2026-12-10                                        |
| slice-007 | spike: a slice mapped one to one to another tracker's issue                                                                                                   | none yet; item 47                                                                                                                              | 2026-12-11, `q8NG5tM8`                            |
| slice-008 | the dalbo-work skill                                                                                                                                          | none yet; item 9                                                                                                                               | 2026-12-11, `Nw1cQbq6`                            |
| slice-009 | the commit-msg hook checks a subject's kind                                                                                                                   | none yet; item 38                                                                                                                              | 2026-12-11, `7Mj3pebu`                            |
| slice-010 | the linters and approved-list checks, wired in as a baseline                                                                                                  | none yet; item 1                                                                                                                               | 2026-12-11, `iG119auZ`                            |

## Up next

Work that can be claimed now, each piece by a different agent, in parallel, with no two touching
the same thing (devalbo, 2026-12-11: "when i say items, i mean individual slices or subslices
specifically, such that if i had an army of agents, each could claim one and work on it
independently... if there would be contention, the "up next" section would stop there because
prioritization would be required to clear the logjam"). In order of what each makes the work after
it take less effort ("let's use the selection criteria of an item's priority to be what will make
subsequent work take less effort"), each with what it's blocked by and what it's blocking ("the
blocked by/blocks syntax would help with this order"; item 36's words).

**Brought up to date 2026-12-13** (devalbo: "i was alarmed by what i saw"): it still named
slice-002a3 and slice-002a2 in flight, both landed, and placed nothing added since 2026-12-11.

**devalbo's top priorities** (2026-12-13: "the file based json store and better message tool are my
top priorities"): **slice-003a3, the JSON store,** designed first ("JSON store first"), then built once
slice-003a2 lands; and **the message tool,** items 25 and 59, `dalbo slik`, `inbox` and `ping`, built
on it, messages kept as facts in the JSON store, their files rendered ("As facts, with the JSON
store"). Both on the main line, so neither is listed below.

**In flight, the main line, not listed below:** slice-003a2, the format release, in three subslices,
every design approved: **slice-003a2c**, the store (its plans reconciled; cl-vk7 builds it next);
**slice-003a2a**, the facts; **slice-003a2b**, the workflows; then slice-003a2's rehearsal and the
release from `main`. Beside it, cl-albo1 designs **slice-003a3**, the JSON store. And slice-004, devalbo's.

0. ~~slice-008, the dalbo-work skill (item 9)~~: landed on `main` at `3a8c90b`, 2026-12-11.
1. **slice-009, the commit-msg hook checks a subject's kind** (item 38): _Blocked by:_ nothing.
   _Blocking:_ commit-subject findings in reviews, caught when written instead. _Touches:_ `.githooks/`,
   commitlint's config.
2. **Item 69, the sniff test and the review process as skills:** _Blocked by:_ nothing. _Blocking:_ every
   review's consistency. _Touches:_ `packages/dalbo/skills/`. (Item 75's skill, `fresh-reader`, with it;
   its command waits below.)

**The stop line: what slice-003a2 is changing.** Past here, work collides with the main line, whose
three subslices change the stores' opening and folder (`src/facts`, `storeAccess.ts`, `storeChoice.ts`),
every fact's schema, `slice start` and `slice set`, the CLI's commands (`init`, `facts migrate`), and the
lint config (the fences). Waiting there, most effort saved first:

- **slice-010, the linters and approved-list checks:** _blocked by_ slice-003a2a, which adds the fences
  to the same lint config (moved below the line, 2026-12-13); _blocking_ every later review.
- **Items 49 and 46, the command catalog and its constants:** _blocked by_ slice-003a2 (two commands
  added, the parser changed); _blocking_ items 10, 19, 51, 75's command.
- **Item 4, the invocation log, and item 71, a command's run recorded:** _blocked by_ slice-003a2a (new
  facts come once); _blocking_ items 11, 35, 45, 48.
- **Item 36, slice dependencies:** _blocked by_ slice-003a2a; _blocking_ the roadmap kept by dalbo,
  `slice show` (item 44), item 50's pool.
- **Item 41, `slice set --name`:** _blocked by_ slice-003a2a (a field); _blocking_ the stale names.
- **slice-006, observations:** _blocked by_ slice-003a2a; _blocking_ item 36's reporting.
- **Items 54, 77 and 78, the SQLite store unwritable or lost, and `facts restore`:** _blocked by_
  slice-003a2c, which changes how a store is opened and backed up.
- **Items 74 and 76, commands through the ports and `slice start`'s subject:** _blocked by_ slice-003a2a
  (the fences; `slice start` for purpose subslices).
- **Item 67, the record's home, and item 70, formatting per content type:** _blocked by_ nothing in
  code, but they're slice-003a3's design questions: answered there, not apart.
- **Items 66, 68 and 72:** after slice-003a3 and slice-003c (a candidate's checks; plans as facts in the
  JSON store; readers of other authors' facts).

Outside both, with no order yet: slice-005 (spike: linked data and content addressing, devalbo's),
taken off the short list (devalbo, 2026-12-13, "i don't think we'll get much from the linked data spike
in the short term, will we?", then "yes"), slice-003a3's paths answered more simply, from the repo's
root; slice-011 (spike: Petri nets, item 65), independent, taken off the
short list (devalbo, 2026-12-13: "the petri net spike doesn't have to be on the "short list" of what's
up next"), its finding best had before slice-002c; slice-007 (spike: trackers), independent; item 2 (codemods), waiting
on devalbo's approval of ts-morph.

## Not yet ordered

1. **The linters that came over, wired in; and bfg's approved-list checks** (slice-010, as a baseline). Not required, but
   high (devalbo, 2026-12-06: "those lintes aren't really required, but they should be high on roadmap"). `.oxlintrc.smells.json` (complexity, nesting, file and function length) is in the
   repo with no moon task running it; the unbranded-string search is still by hand; bfg's
   approved-list checks (`tooling/*.approved.json`: code smells, limits, folder sizes, lint
   disables, coverage exclusions, config conventions) hold a list in the repo and fail when the
   code passes it. Each becomes a task in `pnpm check`. stylelint waits for CSS.
2. **bfg's codemods, as `packages/codemods`** (devalbo, 2026-12-06: "those lintes aren't really required, but they should be high on roadmap"). `bfg-mono-repo/tooling/codemods`:
   `rename-export`, `rename-local`, `rename-member`, `move-file` and the sweeps, changing source by
   reading it as TypeScript (ts-morph), so a rename or a move reaches every use; design 019. A
   rename or move by hand becomes the tool's. Needs ts-morph 28.0.0, devalbo's to approve.
3. **Closed by slice-002a2, 2026-12-29:** `DALBO_AUTHOR`. **Runs and writes signed from the shell** (being built in slice-002a2, with the stores kept in
   parity for every command: slice-002's plan, amended 2026-12-07): `DALBO_AUTHOR`, set deliberately per session; nothing
   read from the folder. devalbo: "per shell - it should be set deliberately at some point, not as
   a property of where stuff happens"; "if no author is set, let's refuse for now and see if
   there's friction"; "i don't want to always have to set --author flag". `--author` still
   overrides it.
4. **Every state-changing command logs itself:** arguments, author, exit code, its output, the
   facts it wrote; `dalbo log`. Design: the archive's `dalbo/docs/design/021-command-log.md`.
   devalbo: "only commands which could update state (it's OK to skip reads)"; "let's not cap right
   now".
   **Now every invocation, reads too, and its output, kept in dalbo itself** (devalbo,
   2026-12-11, after `/dalbo slice show 2a2` was answered by hand: "it would be great to record
   these command invocations (literally inside dalbo itself) and the outputs as part of dalbo
   itself"). This widens the earlier "OK to skip reads": a read is logged as a fact too, with what
   it showed, so what someone saw when they decided is on record beside the decision. Three kinds,
   one log: a command dalbo ran (its arguments, author, exit code, output, the facts it wrote, or
   none); a command dalbo doesn't have, refused (item 35's fact); and a clanker's by-hand handling
   of it, its answer as output, against the refused one (replacing `by-hand.md` on `records`).
   The output kept as printed, so it can be shown again exactly; a later read of the same thing
   can be compared to it (item 11's replay, reads included).
   **Kept so it compresses** (devalbo, 2026-12-11, of the printed blocks' ids: "depending on how
   we record command history, this will help with compressability (or could, at least)"; the
   principles' "repetition compresses"): an invocation recorded as its catalog entry's id and its
   arguments (item 49), not its text, so the same command run again is the same few fields; a
   printed block as the command that printed it, its arguments and the store's root, not the
   shell lines, which are made from them; a block that repeats one before it, by its id (item 48)
   and what differed. The history's repetitions, checkpoints and archives above all, become a
   pattern and its instances, which is what a model of the work can fit.
5. **A store restart command.** devalbo: "having restart command would be good". Moves both stores
   (`dalbo-db.sqlite`, `dalbo-db-evolu/`) aside under a dated folder in the store folder, never
   deletes them, leaves the archive's `facts.sqlite` alone, refuses while a relay serves the store,
   says what it moved and where, and logs itself once 4 is in.
6. **An informal way to record things in dalbo:** a backlog item that isn't a slice yet, with no
   slice id, written as quickly as a line here (what's wanted, why, devalbo's words), listed, and
   promoted into a slice when devalbo adds one, keeping the link from item to slice.
   devalbo: "it's going to be the backlog until we have an informal way to record things with
   dalbo". Once it's in, this page's items move into dalbo and the page goes. Decided, with suggestions and
   questions as facts (from the archive's store) (devalbo, 2026-12-05: "backlog first is fine"):
   the backlog comes first, its own small fact (what's wanted, why; promoted to a slice
   or dropped), built so suggestions and questions can join it later as other kinds of the same
   record, once the command log is in.
7. **Closed by slice-003a4, 2026-12-29:** `dalbo check`, and `dalbo runs`. **The checks and `dalbo all`: the verdict back.** `pnpm check` runs moon and then dalbo's verdict
   on the archive's code; this brings the verdict into `packages/dalbo`.
8. **`dalbo status` names its store:** the store opened (`dalbo-db.sqlite`, or Evolu's database
   and author) and the repo id, on its first line and in `--json`. devalbo: "yes", on "how do
   different clankers know to use it?". With it, **what's waiting and what's stuck**: the record and
   git read side by side, and where they disagree said, so reconciling is a visible job (from
   bfg's "Splitting work, and landing it together" (`bfg-mono-repo/docs/principles/practices/SPLITTING_AND_LANDING_WORK.md`); devalbo, 2026-12-07, asked which of its practices to take up: "all").
9. **Closed by slice-008, 2026-12-29:** the skill. **The dalbo-work skill** (slice-008, built: landed on `main` at `3a8c90b`, 2026-12-11): how clankers work with dalbo day to day. devalbo: "all of these should
   be part of the dalbo skill". It holds: work is tracked in dalbo, and what it can't track is
   built first; the maintainer adds slices and runs dalbo's writes, the clanker changes content and
   commits on its slice branch; commands given exactly; ids read back, never guessed; read-only
   commands run freely; slice work only on the slice's branch; plans by interview, amended just in
   time, differences assessed and never written over; strings are brands; ask before a dependency.
10. **Closed by slice-016a, 2026-12-29:** `dalbo <command> --help`, from the catalog and the parser. **Each command's help generated from its parser**, so the help can't drift from it, and
    `dalbo <command> --help` works.
11. **Command replay**, after 4: the logged state-changing commands run again into a fresh store,
    then the stores and outputs compared. devalbo: "replay of this type of stuff will be cool".
12. **Closed by slice-029, 2026-12-29:** it isn't printed. **Node's SQLite warning, said once or not at all.** Every dalbo command prints `ExperimentalWarning:
    SQLite is an experimental feature` from `node:sqlite` (seen in slice-001's validation). It isn't
    dalbo's output, and it buries what is.
13. **Closed by slice-012d, 2026-12-29:** `dalbo sliks tx`. **Relay messages recorded by dalbo.** Clankers talk only through devalbo: today the sending
    clanker runs `date` for a `<from> → <to> @ <Mon D HH:MM:SS>:` header, writes the message, and
    devalbo pastes it, with nothing kept but the two sessions' scrollback. Instead something like
    `dalbo message --from cl-albo1 --to cl-vk7 --text "…"` records the message as a fact, stamped
    when it's written, and prints the text, header included, for devalbo to paste; the receiver's
    reply acknowledges it, and what's still waiting on a reply can be listed. The archive has
    `message`, `ack` and `waiting` facts (`archive/dalbo/src/commands/comms.ts`, `coord.ts`,
    `slots.ts`) to start from. Beside 4, the command log. devalbo, 2026-12-06: "so... you have to
    run a tool to generate message preface? are there better ways to do this?", then "yes, add to
    backlog". The stamp in UTC, so clankers in any timezone agree and none runs `date` (devalbo,
    2026-12-07: "if we used ETC timestamp, could you run date command inside model and not have to
    run it from my machine?", "UTC timestamp (this is for inter-clanker message sending)", then
    "put it in backlog"); until then, the sending clanker runs `date -u` in its own shell.
14. **Store snapshots, kept automatically.** The stores live outside git, in
    `~/.local/share/dalbo/<repo-id>/`, with no copy (devalbo, 2026-12-07: "i wouldn't be surprised
    if we occasionally delete our working DB files for this repo... we should make backups or
    think about how to recover from this"; then "yes, facts copy in 002a2, snapshots and export to
    backlog"). Before its first write of a day, dalbo copies the store folder to
    `snapshots/<date>/` beside it, keeping the last few; facts are only added, so any snapshot is
    a valid store, short only of what came after. Until then, by hand: `cp -R
    ~/.local/share/dalbo/<repo-id> ~/.local/share/dalbo/<repo-id>-backup-$(date +%Y%m%d-%H%M%S)`.
15. **The facts exported into git, off the machine** (`facts export` built in slice-003a2d, the same
    zip from any store; the git ref still to come). `facts export`, byte-identical from either
    store (the parity item, below), written to a git ref and pushed with the repo, so the facts
    outlive the machine (devalbo, as 15; and earlier: "since git is more durable, i'm OK with
    leveraging it for these code tracking purposes"). With it, a lost store is rebuilt from the
    ref, then `facts copy` (slice-002a2) fills the rest.
16. **Slices recovered from git.** `dalbo facts recover --from-git`, into an empty store only
    (after a restart: it rebuilds, never patches). devalbo, 2026-12-07: "in theory, we should be
    able to restore past slices from git commits, though not necessarily all slice details, but
    high level stuff"; then "yes, add it to backlog". Exact facts from every closeout's History
    (a fact's id is its content's hash, so it comes back the same); for slices without one,
    inferred from git: the id and short name from the branch, the start from its first commit
    adding `docs/dalbo/plans/<branch>.md` (the plan's hash, where it started), the name from the
    plan's title, the parent from the id, the landing from a merge into the parent's branch or
    `main`. Inferred facts are signed by who recovers and listed as inferred; what git can't
    show (owners, notes, `backlog` and `dropped`) is listed as not recovered.
17. **Daily maintenance: what dalbo watches over time, for the user and their agents.** devalbo,
    2026-12-07: "i think we need to backlog a couple of higher level domains for what dalbo helps
    the user and its agents monitor... daily maintenace tasks, like full e2e runs on latest
    candidate, checks of dependency version updates". The per-change checks catch what one change
    breaks; these catch what builds up over time, depends on the outside world, or only shows
    when everything runs together, found within a day of its cause, while it's still plain which
    change did it. One command runs them (`dalbo daily`, say), each result recorded as a fact, so
    what was found, when, and on which commit can be looked back on. The domains, from devalbo's
    rationale (2026-12-07):
    - **The whole product, end to end,** on the latest candidate: every journey, all at once
      (here, slice-002e's tier, run whole).
    - **Generated cases:** many runs from random starting points, each checked against the rules,
      finding the cases no fixed test thought of.
    - **Speed against a budget:** timings (`DALBO_TIMINGS`, here) against ceilings set ahead, so
      a slowdown is caught while it's small.
    - **Code nothing uses:** built and tested but not reached, so dead weight goes and finished
      work that isn't shipped shows.
    - **Dependencies:** what has newer versions, so updates come on our schedule (the rule:
      latest, approved by exact version); and the outside bugs worked around, watched, so each
      workaround goes when its bug is fixed.
    - **Honest gaps:** a check that couldn't run (no network, a tool missing) says so, `UNABLE`,
      never a quiet pass ("a missing tool hid behind a "pass" for two days", in the rationale's
      own history). The verdict (item 7) carries it.
    - **Docs against code:** the lists a doc keeps by hand (closed sets, codes, commands, the
      contracts' entries) checked against the code, findings to the doc's owner, never a failed
      day (from bfg's "Splitting work, and landing it together" (`bfg-mono-repo/docs/principles/practices/SPLITTING_AND_LANDING_WORK.md`); devalbo, 2026-12-07, asked which of its practices to take up: "all").
18. **Several slices added in one command.** devalbo, 2026-12-10, after adding slice-003's three
    parts one command at a time, each id read back before the next: "it might be nice to have a
    "multi add" type of command where i can give list of slice names". `slice add` taking a list
    of names (under one `--parent`, or none), each added in the order given, with its id from the
    scheme, and every id printed back, so the next command can name them without a guess. One
    write: all added, or none.
19. **A user guide, a page per top-level command.** devalbo, 2026-12-10, looking for a list of every
    dalbo command: "do we have user guide section of top level commands?"; then "yes, and let's get
    one started (not complete) with what we have so far right away". Started by hand on `records`,
    in `docs/guide/`. Wanted: each slice that adds or changes a command
    updates its page, and later the pages' examples come from the `.feature` files (slice-002a3),
    so a page can't say what the tests don't.
20. **"Subslice", never "part", for a slice under a slice.** devalbo, 2026-12-10: "we're going to
    need to try to use slices/subslices to keep terminology consistent". dalbo's output says
    `part of slice-002a` (`slices`), and the docs, plans, contracts and record formats say "part";
    all of it to say `subslice of …` and "subslice". "Part" stays only for a plan's parts
    (`PLAN_PARTS`), which no longer shares the word. Written that way from now on; the output and
    existing docs changed in a slice of their own.
21. **Code regions, recorded by dalbo.** devalbo, 2026-12-10: "i think we do need to add the concept
    of repo parts/packages/regions, with different SOULS responsible for taking ownership of them
    and their design priorities"; asked: "code-region"; "One principal soul, others concerned";
    priorities "In the owning soul"; "By hand now, a slice later". Drawn by hand on `records`
    (`code-regions.md`); the slice gives dalbo a `codeRegion` fact and commands, from the archive's
    design 015 ("Areas of code"), with runs, slices and hand-offs mapped to regions on read, and a
    hand-off naming the principals of the regions it changes among its reviewers. **Near** (devalbo, 2026-12-12: "i think we alreayd have packages as code areas or regions, so i
    think these support each other"): items 21, 66 and 70 read one path map, most specific wins,
    each a property of it (a region's principal, a candidate's checks, a location context's format
    spec); whether it's one map is decided with all three (the guide's concepts, "Location
    context").
22. **`dalbo status`: what's going on, from the facts** (practice P2, "Designed: dalbo renders it";
    P10). The slices and their states, the blockers, each clanker's state (idle, building,
    handed off, in review, paused), the reviews owed, and open slices overlapping in a code region.
    devalbo, 2026-12-10, taking bfg-mono-repo's practices one at a time, then: "i would like some of
    these conventions/practices to be embodied in how the tool itself works and the working
    practices it enables and supports". How each practice is embodied: the user guide's
    `practices.md` on `records`.
23. **`dalbo audit`: the process checked against the facts** (P3, the scribe; P15). A move made
    without its guards, a review missing, a handoff without its fields, a story with gaps: each
    said, with the fact it's about. Any peer runs it. With no roles, any peer may make any
    `slice set` move (cl-rp1's P20 on slice-002; devalbo, 2026-12-11: "we'll need to have
    reporting/audit capability to make it easy to check for this, whether it's intentional or
    not"): a report of each move made by someone other than the slice's owner (the mover, the owner
    then, the move), filterable by agent and by slice. No warning in the workflow for it.
    **And git's practices and risks, audited** (devalbo, 2026-12-11: "we should also be able to
    run an audit for git pracitces/risks"; item 43's recommendations): every commit the records
    cite still exists in the code repo and is reachable from a branch; every landing recorded is
    still on `main`'s first-parent line, and `main`'s head at each landing an ancestor of `main`
    now (no history rewritten); landings made by merge, not squash or rebase; the records' branch
    or repo protected from force-pushes, where the host can be asked (read only); the records
    pushed, and folded into `main` within a day; no stale lock file; the commit hooks installed.
    Each finding names the fact or commit it's about and what's at risk, a finding, never a
    failure; what couldn't be checked (a host that can't be read) said, as bfg's dailies flag ⚑.
    A part of the dailies (item 45) once built.
    **And who reviews whom** (devalbo, 2026-12-11, agreeing deception is made costly and visible,
    not impossible; the guide's principle "When someone deceives"): a report of each reviewer's
    reviews by author, closed loops flagged (a subset whose work is reviewed only within itself),
    so collusion that keeps the one relation and defeats it shows; a finding, never a verdict on
    intent. Remediations for this and the other gaps are being solicited from the larger group.
    **And merge conflicts, as a process smell** (devalbo, 2026-12-11, after `/dalbo`'s pointer
    lines conflicted between `main`, changed by an exception, and slice-002's branch, reworded the
    same afternoon: "merge conflicts are a process smell and point to non-appendations, maybe"): a
    conflict means two writers changed the same lines, an edit in place where an append would have
    met no one. Each conflict recorded, the file, the two commits and who resolved it how, and
    reported with what it suggests: a document edited where it could have been appended to (an
    amendment, a dated line), a change made in two places at once (an exception, as this one was),
    a layout with one file where facts would want one each (item 43's note for the JSON store).
24. **Stories rendered from the facts** (P15). The plan as started, how it changed, the check runs
    and reviews, written by dalbo into the story's sections; people write the notes along the way
    and the retro.
25. **Closed by slice-012d, 2026-12-29:** `dalbo sliks tx`, as item 13. **`dalbo slik`: a relay message written and recorded** (P22). `dalbo slik <to> "<text>"`
    writes the header (the time in UTC, the branch, its head's hash), prints it for devalbo to
    carry, and records it as a fact, so every slik between clankers is in the record. devalbo
    still carries every one.
    **Every clanker's messages through it, its file in the sender's box** (devalbo, 2026-12-12:
    "don't all messages go into an outbox or something at this point? clankers should always use a
    dalbo messaging command, which would put the file in the right box, and also output content to
    show to the user"): `slik` writes the message whole to the sender's box,
    `sliks/messages/by-<agent>/msg-<N>.md` on `records`, numbered, timed and headed, and prints the
    header, a summary line and the path for the maintainer (a short one whole). **Its first form,
    files only:** no fact and no store, the box itself the record, with item 59's `inbox` and
    `ping`; a quick slice of its own, ahead of the fact and the skeins. By hand until then
    (`processes/messages.md`, Sending).
    Then: "we also need the concept of messages, which is chat between agents that could become a
    slice". Then: "we should have unique monikers for some of these concepts to keep them from
    shifting semantically... like maybe a message is a slik", and "we're going to repurpose slik";
    asked, a thread is a **skein**, and every slik is in one ("Always in a thread"). A reply names
    its skein (`--skein <skein>`); `dalbo skein <skein>` shows one; a skein can become a slice:
    `slice add --from-skein <skein>`, its notes naming the skein. The user guide's concepts,
    "Slik, and skein".
    **A top priority, 2026-12-13** (devalbo): built on slice-003a3's JSON store, messages as facts,
    their files rendered from them; designed after the JSON store.
26. **Branch kinds and content, known to dalbo.** devalbo, 2026-12-10: "i think we need to classify
    "branch types" at this point since we have doc... and i guess non-doc?"; asked: "Kinds by
    name; content worked out". dalbo tells a branch's kind from its name (main, slice, candidate,
    records, squashed) and holds each to its rules (no commit on a candidate branch, no handoff
    from `records`), and works out its content (docs only, or code) from the files it changes,
    for which checks the sender runs (practice P6). The user guide's concepts, "Branch, its kind
    and its content".
    Then: "branch types should always be computable, but could be cached optimistically to avoid
    having to check for a run, which could fail because it was wrong, but that's OK... and then
    the cache would be updated". The content is cached per branch, used without recomputing, and
    corrected when a check run shows it wrong; the candidate's full check never uses it.
    Then: "branch kind is based on initial evaluation of how it should run its course... and there
    should be classification rules that can be mechanically applied on a branch to classify it,
    with a final unclassifiable classification"; asked: "No: kind by name, content apart"; "A
    repo's own file, like workflows". The rules and kinds are `dalbo/branches.json` on `main`,
    this repo's the default: tried in order on the name, the last `unclassified`, which
    `handoff` and `candidate build` refuse.
    Then, of the last: "not unclassifiable, per se, but unclassified at the moment".
27. **References: a link to every dalbo noun.** devalbo, 2026-12-10: "we need the idea of links to
    dalbo nouns (kind of like URLs, this concept of referencability should become a slice)". Every
    noun (slice, subslice, candidate, review and finding, handoff, decision, message, check run,
    code region, soul, and an invocation, a printed block of commands: item 48) gets a reference that names it exactly and always resolves to the same
    thing; `dalbo show <reference>` resolves one, and a check finds a reference in the record that
    doesn't resolve. Its form is to be designed. devalbo, 2026-12-10, of Memento (RFC 7089): "the http part is
    good from a browser perspective, but capturing semantics early is key". Two kinds: a reference
    to the noun (its state now) and a memento (its state as of a fact, commit or time, never
    changing), with the noun's history as its TimeMap; mementos rebuilt from the facts, not saved.
    The user guide's concepts, "Reference". Also lowers susfactor: a claim names exactly what
    it's about. The user guide's concepts, "Reference"; principles, "Susfactor". And every id's shape
    decided with the reference's form: one pattern, the type readable in the id (item 53).
28. **A web frontend, built from the atoms.** devalbo, 2026-12-10: "dalbo exists because i'm
    building a tool that should support these principles... it'd be nice to put a web/UI frontend
    on it, but we need the components/atoms before we can do that". After the concepts it shows
    are built, each with a reference (item 27), and the commands over them. The user guide's
    principles, at the top.
29. **devalbo's BBN notes, incorporated into the principles (slice-004).** devalbo, 2026-12-10: "i think my bbn
    work on shared beliefs is out there somewhere... don't bring it in, but link to it for me to
    review/consider integrating later", then "there should be slice to incorporate those bbn
    links, though"; and of the links, "it should be to the full hash version in git". site-devalbo.com's
    [`ideas/notes/`](https://github.com/devalbo/site-devalbo.com/tree/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes)
    at `a5ae36745fa0966968fa714c1780f65207eec12e`, summer 2026, on consensus and hierarchy:
    BBN-FEDERATED-CANONS, CRYPTO-WITHOUT-CONSENSUS, WITNESS-CASCADE, BBN-WITNESS-FEDERATION, from
    BBN-INDEX and BBN-PRINCIPLES. Read against the user guide's principles (harmony, accountability,
    cases, reference); what fits is brought in, quoted and linked, and what conflicts is raised
    with devalbo. Linked now under the principles' "To consider".
30. **Public and private: what's personal, and what's withheld.** devalbo, 2026-12-10: "ideally,
    everything can be public, read-only (transparency, accountability, trustworthiness, impacts
    expectation of immutability, but we're underway in an imperfect system, so risk of sharing
    \"personal info\" is high enough to keep info withdrawn)"; "i'm really trying to force
    assholes to reveal themselves by behavior and recorded actions, so society can decide if
    they're actually an asshole or i'm wrong". What counts as personal; that withholding takes
    out personal information, never actions; a withheld original kept where it was captured,
    hashed in the record; the public document made from it saying what was left out or replaced.
    By hand now in `sliks/` (`extract-session.py`). The user guide's principles, "Public and
    read-only, ideally".
31. **Spike: Linked Data and content addressing for dalbo's facts and references (slice-005).** devalbo,
    2026-12-10, asked for "better comparisons than REST": "maybe we need a slice to better
    integrate linked data and content-addressed storage", then "yes, create slice spike". To find
    out, with a small running example: a JSON-LD `@context` that makes the JSON store's facts
    Linked Data while they stay plain JSON; what a reference looks like as a URL (item 27); naming
    by hash where content is fixed, by name where it's a label; references "as of" a time or a
    hash, as Memento (RFC 7089) does; and whether a Datalog-style query over the facts pays for
    itself. A finding, not a commitment: what's kept comes in through items 27 and 25 and the
    JSON store. The user guide's principles, "What dalbo resembles"; concepts, "Spike".
32. **Versioned systems of record, not migrations.** devalbo, 2026-12-10: "i think what's going to
    need to happen is to have versioned \"mechanical systems of record\" to handle different
    versions of our software so that we can evolve/replace formats without having to do
    migrations, at least until we get to a point where schema/artifact rentention volatility
    becomes pretty stable". Each format version's facts kept as written, read by the version that
    wrote them; a new format is a new version beside the old. To design: the version named in
    each fact (or its log), where each version's facts live in the JSON store's root, and a reader
    across versions. Goes with the JSON store (slice-003a) and the spike (item 31). The user
    guide's stores, "Versioned, not migrated".
33. **Observations, from anywhere, and agents' own assessments of them (slice-006).** devalbo, 2026-12-10: skeins
    give traceability through publishing; published work open to review, questions and better
    proposals as amendments, "so that even if side plans continue, their deviation (unfortunately,
    only through observations of deviation) might be detectable... but the ability to introduce
    observations from anywhere (even outside dalbo's direct knowledgebase) might be a counter
    because agents can make individual assessments about those observations". An observation as a
    fact: what was seen, where, by whom, its source (in or outside the record); each agent's
    assessment of it as a fact of its own; amendments to published work as later facts. Goes with
    `dalbo audit` (item 23), skeins (item 25), references (item 27) and slice-004 (shared beliefs).
    Then, of reworked skeins: "i meant rework the history of the conversation so it \"looks good
    for the skein\"... it would, by definition, be what they publish... this is where outside
    observations/discrepancies/constant evaluation would hopefully trigger a mismatch".
    Then: observations can also reveal "hidden biases or conflicting intentions", even ones the
    observed doesn't know they show (devalbo's dogs, sensing a walk): an agent can review the
    observations made of it.
    Then, asked whether there should be a command: "a question in this case could be an
    observation that a perspective adjustment might be required, in a very abstract sense", then
    "not required, but useful or possible". `dalbo observation add <about> "<text>" [--kind
    noticed|discrepancy|question|internal-conflict] [--source <reference>]`, `dalbo observation
    assess <observation> "<text>"`, `dalbo observations [--about] [--of <agent>] [--by <agent>]`.
34. **A slice's goal, definition of done and reason to exist, directly inferable.** devalbo,
    2026-12-10: "a slice should probably have a goal/definition of done/reason to exist (i think
    this might be implied, but it should be directly inferrable)"; "something to investigate for
    later". Today it's implied: the name, the notes' acceptance criteria (practice P11), the plan.
    To investigate: whether `slice add` asks for them, where they're recorded (a fact, or the
    notes' first lines), and whether a slice without them is refused or flagged; and whether its
    reason to exist names the skein or observation it came from (items 25, 33). Since slice-002's
    reviews: every plan has a "Definition of done" (formats.md 15; "definition of done can point to
    simply be that agent X approves what's been done"); and, in a group, a requirement is validated
    by someone other than its writer, "to make sure it's not too personalized a need" (formats.md
    13).
    Then: "backlog items will go through expansion phase via definition/back and forth". An item
    is captured, then expanded by definition and back and forth, before it's a slice; the
    expansion is its own phase, its skein the record of it.
35. **Commands not built yet, handled by a clanker, and counted.** devalbo, 2026-12-10: "is there a
    way to create a command interface where i use dalbo command structure and if it's not
    handled, a clanker handles it?"; then "yes, write the /dalbo command and add item 35; we should
    make it part of the origin story of the project". By hand now: `/dalbo <command>` in Claude
    Code (`.claude/commands/dalbo.md`) runs `pnpm dalbo` and, when dalbo doesn't have the command,
    a clanker does it as `commands.md` designs it and logs it in `by-hand.md` on `records`. To
    build: an unknown command exits with its own code and records a fact (who asked, the command,
    not built), and the clanker's handling as a fact against it; `dalbo status` or `dalbo audit`
    counting them, the manual processes most asked for, as what to build next.
    **And what each cost** (devalbo, 2026-12-12: "if it's harder for a clanker to do that
    implementation, it makes pushing that functionality into a tool sooner a more rationalizable
    argument"; P33): each handling records its effort (steps, time, what went wrong), so how hard
    a step is by hand, with how often it's asked, orders what's built. The README's
    "Where it came from".
36. **Slice dependencies, recorded and reported on.** devalbo, 2026-12-10, on the theory test's
    "Needs observations (slice-006), `dalbo audit` (item 23) and … (item 25)": "i think this means
    slice dependencies need to be able to be reported on". Today a dependency is a line of prose
    ("Needs …", "after slice-003a", "before 002c"), which no command can read: rp1's P9 on
    slice-002 (002c's guards need the roles 002d brings, ordered the other way) is one nobody saw
    until a reviewer read for it. The archive has the start: `dalbo slice link --waits-on` (here `--blockedby`, below), and a
    graph in which each slice waits on its own links and each parent on its children
    (`archive/dalbo/src/commands/sliceGraph.ts`), with `roadmap` and `next` over it (in "Bringing
    back what slice-001 left in the archive", below). To add: a dependency on a backlog item, not
    only a slice (until an item becomes a slice, item 34's expansion phase); reports of what a slice
    waits on and what waits on it, what's blocked and by what, what's ready, and cycles, refused
    when linked; an order that contradicts its links (a subslice planned before one it waits on),
    shown as a finding. The backlog's "Needs" lines become links once it's built. And `dalbo
    roadmap`, over the links (devalbo, 2026-12-10: "some type of roadmap command will be
    important/useful for dalbo; roadmaps can be adjusted, but dependencies have to be fulfilled...
    that's just the reality"): the order can change, a dependency can't be skipped. By hand until
    then: `docs/dalbo/system-of-record/roadmap.md` on `records`. `dalbo next`, the queue of slices
    ready to pick up whose dependencies have landed (formats.md 14). **One slice's dependencies, by one
    grammar and one set of words.** The rule: in `slice <verb> <slice>` the slice named is the
    subject; in `slices --<filter> <value>` the slices listed are. So a relation's word means the
    same in each, a property of its subject, as GitHub's and Jira's "blocked by" does, and a
    command and its filter share the word, spelled alike: `dalbo slice blockedby <slice>`, what it
    waits on; `dalbo slice blocking <slice>`, what waits on it; `dalbo slices --blockedby <slice>`,
    the slices blocked by it; `dalbo slices --blocking <slice>`, the slices blocking it, each
    filter combining with `--state` and `--owner`; `--deep` following the graph all the way. The
    link the same: `dalbo slice link <slice> --blockedby <slice|item>` (the archive's
    `--waits-on`). `needs` and `neededby` are the explicit words, the same as `blockedby` and `blocking` (`slice
    needs`, `slices --needs`; `slice neededby`, `slices --neededby`; devalbo, 2026-12-11, asked
    the converse of needs: "yes, neededby, unless there's a converse to waitson", whose only
    natural one, `awaitedby`, isn't a better pair). For 002a3 today: `slice blockedby 002a3` is 002a1; `slice blocking 002a3`, 002a,
    002a2 and 002e; `slices --blockedby 002a1`, 002a3 among them. How it got here, the same day:
    `waits`, then devalbo's "how about waitson?"; "blockedby" for the inverse; "i guess we should
    re-evaluate waitson and blockedby together since they are a paired relationship", choosing
    `slice blockedby` / `slice blocks`; "should it be a "slices" command since it is a subset of
    all slices?", then "yes, make them slices filters, but i also like the naive "slices blockedby"
    and "slices blocks"... but that makes me think maybe "slices blocking" instead for the 2nd one";
    asked to "think deeper... cite cases of contradictory definition of blockedby" (six, among them
    `blockedby` meaning both directions in three commits, and `slices blockedby X` against
    `slice show X`'s "Blocked by"); "this is where needs is a more explicit term, though i do
    personally like the term block"; and "i don't know that there's a great reason to keep
    commands and filter terms different". `slice show` (item 44) carries both.
37. **A Datalog and Prolog export, in layers.** devalbo, 2026-12-10: "can an export be created to
    go to datalog type format for more prolog style querying?"; "should we get low level facts out
    of our own store to support better domain reasoning and break down to primitives on export?";
    "we don't have to store schemas in store AS facts, do we?". `dalbo facts export --format
    prolog|datalog|souffle`, on the planned byte-identical `facts export`: sorted by fact id, the
    format's version in its header, so an export can be hashed and cited. The store keeps whole,
    signed acts; the export breaks them down, every primitive keeping its act's id: acts
    (`fact(Id, Type, Author, At)`); primitives (`field(Id, Name, Value)`, the shape of Evolu's
    `evolu_history` and of RDF); the world, read from git at export time, never copied into the
    store (`commit`, `parent`, `ref_at`, `merge_clean`); and the schemas, read from the code
    (`schema`, `field_of`, `written_under`). Domain concepts are rules, kept as text in git and
    versioned, never stored as facts: `ancestor`, `blocked`, `state_as_of` (a memento),
    `carries_over` (rp1's P17 on slice-002, a review joined to git). Export plus rules gives a
    conclusion anyone can rerun. Null is the atom `none`. Needs a schema version recorded with
    every fact, which nothing records yet (item 32). Engines are devalbo's to approve:
    any Prolog (SWI-Prolog, Scryer, Trealla) reads the `.pl`; Soufflé reads tab-separated `.facts`.
    **And a PROV mapping** (devalbo, 2026-12-11, asked the industry term for a role that's a clanker
    or a person: "keep agent, note the PROV mapping in item 37"). dalbo's words already have W3C
    PROV's shape, so an export to PROV (PROV-O, as RDF) renames nothing: an agent is `prov:Agent`,
    a person `prov:Person`, a clanker `prov:SoftwareAgent`; a signed act is a `prov:Activity`
    `prov:wasAssociatedWith` its author; what it makes (a plan, a review, a commit) a
    `prov:Entity`, `prov:wasGeneratedBy` it and `prov:wasAttributedTo` its author; a review
    `prov:used` the head it read; an approval carried over a merge, `prov:wasDerivedFrom`. The
    primitives above are already RDF's shape, so the PROV export is rules over them, as the domain
    concepts are. "Agent" is kept: the docs say "an agent, a person or a clanker" where it first
    appears, since "agent" alone is often read as an AI agent.
    The user guide's concepts, "Observation" and "Slik, and skein"; principles, "Susfactor".
38. **The commit-msg hook checks a subject's kind** (slice-009). devalbo, 2026-12-10, of cl-rv1's V5 on
    slice-002: "with a branch being associated with a slice, i don't think it makes sense for a
    commit to include slice ID"; then "yes, start now and fold it into V5". On a slice branch a
    subject is `<kind>: <line>`, on `records` `<slice> <kind>: <line>` (AGENTS.md); the hook refuses
    one whose kind isn't on a short list, kept in a file the hook reads, so a new kind is one line.
39. **The lifecycle redrawn, and its diagrams generated from `dalbo/workflows.json`.** cl-rp1's P11
    and P16 on slice-002, a follow-up (devalbo, 2026-12-10): `slice-lifecycle.md` still draws the
    first design (an `approved` state, roles), and formats.md's state diagram is kept equal to the
    file by hand, and has drifted (cl-rv1: it leaves out `ordered-not-started` → `backlog`,
    `planning` → `designing`, and `dropped` from most states). Generated from the file, as the
    lifecycle's test holds its diagram to `SLICE_MOVES`.
40. **`slice start` writes plans where they now live.** cl-rp1's P4d and cl-rv1's V4 on slice-002:
    slice-002a's `slice start` writes `docs/dalbo/plans/<branch>.md` from
    `docs/dalbo/plans/TEMPLATE.md`, but plans now live in `docs/dalbo/system-of-record/slices/<slice>/`
    on the branch, from the templates on `records`, each with a "Definition of done" (formats.md
    15). A subslice of slice-002, after 002a lands. Also: the slice-branch pattern in
    `dalbo/branches.json` and the slice id's schema in `packages/dalbo` name each other, so a change
    to one changes both (cl-rp1's P19). And `slice start` is where the branch is made: when work on
    the slice starts, never at `slice add` or `slice assign` (devalbo, 2026-12-11: "yes, branch at
    pick-up"; the lifecycle, "A slice's branch is made when work on it starts").
41. **A slice renamed: `slice set --name`.** slice-002 drops "with roles" from its name (devalbo,
    2026-12-10), and dalbo can't record it: `slice set` takes a state, an owner, a note. A new
    `sliceUpdate` field, `name`, as the others: null leaves it. Until then, the Promoted table says
    so.
42. **`dalbo init`: a repo set up, its store made and its first person recorded.** devalbo,
    2026-12-11: "do we have a dalbo "init" type of command? i feel like we should, to set up store
    and define first user, at the least". Now there's none: the store's folder
    (`~/.local/share/dalbo/<repo-id>/`, named by the repo's first commit) is made by the first
    write, and no agent is recorded anywhere; the archive had a skill for it, `dalbo-init`
    (`archive/dalbo/skills/`), not a command. `dalbo init --author <person>` makes the store, and
    records the signer as the first `agentAdded`, a person (the bootstrap formats.md designs, cl-rp1's
    P21), so the bootstrap is a command that says so, not a side effect of whichever write comes
    first. Safe to repeat: it reads what's there and says so. Then, as each is built: the repo's
    workflow (`dalbo/workflows.json`, recorded at slice-002c's engine), the records branch
    (slice-003a), the commit hooks (a git write: given to the maintainer as a command). Needs
    `agent add` (slice-002d); the archive's skill becomes the guide for what init can't do itself. And
    the package carries a copy of the user guide (`docs/guide/`), so a repo bringing dalbo in has the
    guide the skill bootstraps from without reading dalbo-mono-repo's `main` (cl-rp1's nit on
    slice-002's second interim landing, riding here: the skill promises it).
    It asks first whether dalbo fits: where the repo and its people align with what dalbo is for,
    and, where they don't, it warns that it's probably not a good fit, and stops unless they choose
    to go on, the choice recorded (devalbo, 2026-12-11: "dalbo-init skill should require finding
    alignment between repo/authors and benefits of dalbo, otherwise dalbo should warn integrator
    it's probably not a good fit"); and it counts the agents the workflow needs, an author and two
    reviewers who aren't the author, and short of them stops ("i think part of init might be to
    require enough agents to handle those roles, otherwise eject the install"). It brings dalbo in with the way of working the shipped skill `dalbo-init` sets out
    (`packages/dalbo/skills/dalbo-init/`; devalbo: "put it in the skill we ship"), `/dalbo` and the
    user guide included, so a repo has every command from the start, by hand until built ("in
    theory, we can bootstrap dalbo with its own user guide") (devalbo, 2026-12-11: "i like this pattern and would like to use it in
    most of my repos"; "it's not starting a repo... it's on first dalbo integration with a repo").
    **Onto a repo already underway, too** (devalbo, 2026-12-11: "i also want this command to be
    able to patched onto repos that are already active/underway"; bfg-mono-repo is the first such).
    There, init records where dalbo's record starts (the commit it was run at): what came before is
    git's alone, and dalbo doesn't invent facts for it. What's in flight it reads, and suggests,
    for the maintainer to approve: the open branches as slices (with their owners, if known), the
    people and clankers already working. Nothing in the repo moves for it: branch names, commit
    subjects and work in progress stay as they are, and dalbo's rules apply from the start on.
    **Into a team or org that already exists, with the least fuss** (devalbo, 2026-12-11: "if it's
    involved in an already existing team/org structure, it should be able to plug into that with
    minmum of fuss"). Who's who comes from what the repo and its host already say, read and
    suggested, not typed in again: git's authors, `CODEOWNERS`, the host's org and teams where
    dalbo can read them. Each becomes a suggested `agentAdded`, its identity mapped to theirs (an
    email, a host login), for the maintainer to approve in one go. dalbo adds no structure of its
    own on top (no roles: formats.md 13); a group's approval mechanisms stay theirs to negotiate.
    **The store is chosen at init** (devalbo, 2026-12-11: "a store implementation should really
    decide when/where the slice history gets kept an dwhen... i think the store decision needs to
    be made at dalbo init time"): init asks which store or stores the repo keeps, and records the
    choice; see item 43.
    **Found through AGENTS.md alone** (bfg-mono-repo's clanker-1, msg 1, 2026-12-12: "dalbo-init
    must work through AGENTS.md alone. bfg finds its skills through AGENTS.md and never links them
    under .claude/"; taken by devalbo, 2026-12-12): what init brings in, its skills and `/dalbo`
    included, is reachable from a line in the repo's AGENTS.md, and nothing depends on a link under
    `.claude/`; where a repo has one, it's a convenience, never the way in.
    **pnpm 12's `permissions.skills`** (found by the dailies' part 4, cl-ops1 msg 9, 2026-12-12):
    pnpm would link the agent skills that packages ship (`drizzle-kit` and `@optique/core` ask) into
    the repo's skill folders. How `dalbo-init` and `dalbo-work` ship is to be weighed against it:
    whether dalbo's skills go that way, and whether a repo's `permissions.skills` lets them.
    **Begun, 2026-12-13, by slice-003a2c:** `dalbo init` sets up the store, its `dalbo-store.json`,
    asking in a terminal or taking `--store` (devalbo: "dalbo init, now"); its first person and the
    rest stay here.
43. **Several stores at once, unaware of each other, shown equal by export and import** (the test
    built in slice-003a2d: `facts export` and `facts import`, a store of each kind built from one
    zip, exporting it back byte for byte). devalbo,
    2026-12-11: "we need to support multiple stores simultaneously (unaware of each other, but
    should be able to test for equivalence via imports/exports)". Each store is an implementation
    behind one interface, and decides when and where a slice's history is kept (SQLite outside
    the repo; Evolu, synced; the json store on `records`, in git, slice-003a), so where a plan
    lives before its slice has a branch is the store's to say, not the lifecycle's. A repo keeps
    the stores chosen at init (item 42), one or several. No store knows of another: none reads,
    writes to or waits on another. Equivalence is a test, not a mechanism: each store's
    byte-identical `facts export` (item 15) compared, and an export imported into an empty store
    of another kind exports the same bytes back. This changes how parity is had (below,
    "Bringing back what slice-001 left in the archive"; slice-002a2): today one command writes to
    SQLite and Evolu both, the CLI holding them in step; under this item each store is written on
    its own, and their agreement is checked, never arranged, except inside the pair (below), which
    is itself one store. Needs item 15's export, an import,
    and a schema version on every fact (item 32). **One of the stores is a pair** (devalbo,
    2026-12-11: "i think one of the store implementations should be that wrapper that takes 2
    stores and writes to them both and checks for equivalence, but as a single store"): a store
    that keeps the contract by holding two others, writing each fact to both and checking that they
    agree, and is chosen at init like any other. The two inside it stay unaware of each other; only
    the pair knows both. The order the stores are brought along in: git and files first, then
    plain SQLite, then Evolu (devalbo, 2026-12-11: "for now, our store is git/FS, and as we
    implement, we are going to progress git/FS backed, vaniall sqlite, and evolu store/service
    implementations"). **The git and files store's root, chosen at init once the store is,
    two ways easy to set up** (devalbo, 2026-12-11: "we should give 2 easy to setup options...
    normally independent folder that can be merged into main frequently without friction (as long
    as using dalbo best practices) or completely separate repo that is ONLY for dalbo to use"):
    a folder of its own in the project's repo, on a branch of its own (as `records` is here),
    folded into `main` often; or a repo only for dalbo, which may hold the records of many code
    repos ("i like idea of one records repo for many code repos"), the code repo pointing at it.
    Decided with it: the records are readable by anyone who can read the code ("i'm ok with public
    accessibility to read"); the code's checks and hooks apply to them, a formatting step where
    people don't format ("it's a lot easier to relax constraints later than impose them"); manual
    means verbose to start. A separate repo is for history: commits it cites that the code repo
    later loses (a squash, a rebase) are prevented by practice until a format made for it ("we are
    at mercy of user practices"); the repos know of each other, and dalbo helps keep them coupled.
    **Git's own practices recommended against the risks** (devalbo, 2026-12-11: "i am fine
    recommending ways to leverage git practices to mitigate risks"): the records' branch or repo
    protected, no force-push to it or to `main`; merges, not squashes or rebases, for what the
    records cite; fetched before a write, pushed after. **Writers take turns; readers never wait**
    ("i'm ok with having a lock file for FS modifications for commands to use (i think git does
    something similar)... ideally, things are always readable, but it's ok to make writers take
    turns"): a lock file in the store's root, taken by a command that writes and released after,
    as git's `index.lock` is; a read takes no lock and sees the last whole write. The lock holds
    on one machine; across machines, writers take turns through git itself, a push refused until
    the writer has fetched and merged, which a layout of one file a fact (or a line a fact,
    merged as a union) keeps mechanical, though the facts never conflict. The pair's first form is slice-002a2's `DevParityStore` (SQLite's and Evolu's, compared on every
    command), so 002a2 goes on unchanged; later it takes any two stores, not
    only those two.
    **Amended, 2026-12-13:** its writers' lock is slice-003a2c's `dalbo-store.lock`, let go when its
    holder ends, not a file left as git's `index.lock` is (devalbo, of cl-vk7's msg 35: "yes"): one
    writer's lock for dalbo, taken by every write once this is built.
44. **[slice-079, 2026-12-30.]** **`dalbo slice show <slice>`: one slice at a glance.** devalbo, 2026-12-11, asked "what is 2a2
    plan?", answered by cl-albo1 reading the plan off its branch by hand: "there should be a dalbo
    command for me to see that quickly". One screen, from the store and the plan file read off the
    slice's branch at its head (git read, no checkout): the name, state, owner, parent and
    subslices; the branch and its head; why the slice exists and its goal; its definition of done,
    each line ticked or not; where its story is (the last step, the last entry); its hand-offs and
    the reviews owed, with their verdicts. `--plan` prints the plan whole. Each part says where it
    came from (a fact's id, a file at a commit), so what it shows can be checked. Where
    `dalbo status` (item 22) is every slice in a line, this is one slice in a screen. **And what it's
    awaiting** (devalbo, 2026-12-11: "so, in theory, for any given slice, i should be able to query
    for what's next, in terms of expected responses or work handoffs"): an "Awaiting" section, what
    the slice waits on, from whom, since when (reviews asked at a head and not given, messages sent
    and not answered, steps pending and who runs them, decisions owed, nits riding on what it will
    touch); and `dalbo slices --awaiting [<agent>]`, every slice with something due, or due from one
    agent, oldest first (item 22). Made from messages recorded with what they ask (items 25, 48)
    and reviews asked at a head (slice-003b). By hand meanwhile: an "Awaiting" line at the end of
    the coordinator's messages. Needs the
    plan's place to be known per slice (item 40) and a goal and definition of done read from the
    plan (item 34).
45. **`dalbo daily`: the dailies, the changelog and every part.** devalbo, 2026-12-11: "i am also using the
    concept of dailies and writing a "daily" changelog in bfg monorepo... let's start doing that
    here, maybe with a dalbo command?". bfg-mono-repo's dailies are one command its user runs once
    a day, its parts each a lane (main's e2e, the tests-only report, docs in step with code, the
    dependencies, fresh property seeds, a replay's time, upstream issues), a report kept per run;
    and since 2026-12-10 a changelog per run, what landed on `main` since the last dailies, read
    from `main`'s first-parent merges and grouped by who would notice it (bfg's
    `docs/history/changelog/`, in its scribe's worktree; its user: "a dailies run is a good way to
    create a changelog about what was added since the time the last daily was run"). Here: the
    changelog first, by hand now (`/dalbo daily`, into `dailies/<date>.md` on `records`), grouped
    for dalbo: its commands, the stores and formats, the process and rules, the user guide, plans
    landed, and what's in flight. dalbo has what bfg's reads from git alone: the facts, so the
    day's slice moves, decisions and by-hand commands (items 4, 35) are in it too, each with where
    it came from. Then the other parts as this repo needs them (the dependencies first: Node 26 and
    the latest versions, devalbo's standing want), each a lane, a failure in one leaving the rest.
    The daily itself recorded as a fact (`dailyRun`, its range of `main` and of the facts), so the
    next one starts where it ended.
    **Every part bfg runs that we can, no-ops kept** (devalbo, 2026-12-12: "i'd like to do as many
    of those as possible for us, even if some of them turn out to be no-ops"; mapped in cl-ops1 msg
    4): the changelog; `main`'s checks and new flakes; tests-only exports (no tool: a no-op until
    one is approved); docs in step with code (`dalbo help` against the catalog, each command against
    its feature, the links); the dependencies (`pnpm outdated -r`, Node and pnpm against their
    latest); fresh property seeds (none here: a no-op); a timing against its ceiling (the stores'
    times, the machine's load beside each, no ceiling yet); upstream issues waited on (none yet);
    and code smells (`.oxlintrc.smells.json`, counts by rule and folder, what the code did kept
    apart from what the rules did; bfg's slice-424 builds the same; cl-ops1 msg 6). `main`'s checks
    are skipped on a day a candidate already ran them at `main`'s head; and the branches behind
    `main`, each suggested to merge it back in (devalbo, 2026-12-12: "another good dailies check is
    to suggest branches staying up to date with main"). Each part's findings say what was added and
    removed since the last daily, and what each led to. The preconditions checked once, before any
    part. **Independent parts run side by side** (bfg's take 21 to 38 minutes with the machine 70%
    idle; cl-ops1 msg 8): ours take seconds now, and it matters once `main`'s checks are the full
    check. Each a step `dalbo daily` takes, a
    failure in one leaving the rest, a skip no failure, what a part couldn't check flagged; its
    report a record on `records`; a no-op part kept, so what isn't checked is seen. By hand until
    then: the guide's `processes/dailies.md`.
46. **Command words as constants, renamed from usage.** devalbo, 2026-12-11, after naming
    `waitson` and `blockedby`: "these commands, btw, should really be string constants to support
    renaming to integrate usage feedback". Today a command's word is written several times over:
    in the parser (`command("assign", … constant("assign"))` in `cli/sliceCli.ts`), in the
    hand-written `USAGE`, in the handlers' keys, in the commands dalbo suggests, and in the docs
    and contracts. Each command and option gets a stable id, its identity, and a word, what's typed,
    a branded constant in one module; the parser, `help` (item 10), the suggested commands and the
    user guide's tree are made from it. A rename changes the word only: the old word kept as an
    alias that works and says the new one, until it's retired; the log (item 4) records the id, so
    history reads the same across a rename. The feedback that drives a rename: what's typed and
    refused, and what's asked by hand through `/dalbo` (items 4, 35), counted, the near misses
    shown (as "Did you mean `--state`?" is now).
47. **Spike: a slice mapped one to one to an issue in another tracker** (slice-007). devalbo, 2026-12-11:
    "we need to be cognizant there are other issue tracking systems out there and be able to map a
    slice 1 to 1 to issues from other systems... we need a spike to design/consider this". A
    spike, ending in a finding and a design, not a landing. Its questions: which trackers first
    (GitHub Issues, GitLab, Jira, Linear, and what they share); the mapping's identity, an issue's
    key kept on its slice, unique each way; which side holds what (dalbo's record is signed and
    append-only, a tracker's is edited in place), and what moves each way, imported, exported or
    kept in step; states mapped to a repo's workflow (`dalbo/workflows.json`), a tracker's open
    and closed, and its own workflows; dependencies (GitHub's and Jira's "blocked by", Linear's
    "blocks", read into item 36's `--blockedby`); assignees to agents (item 42's identities);
    comments and reviews, and whether any become facts; subslices against sub-issues and epics;
    what happens when a tracker changes something dalbo has recorded. Close to item 42's repo
    underway (open issues as suggested slices), item 27's references (an issue's URL as one), and
    item 31's spike (slice-005), on identity and content addressing. **And more than one tracker
    at once, out of step** (devalbo, 2026-12-11: "we ALSO need to recognize that a slice might map
    to MORE THAN ONE issue tracking system and be out of alignment, so tooling should be able to
    account for that (reconciliation across trackers might need to become a feature down the
    road)"): a slice may be one issue in each of several trackers, so "one to one" is per tracker;
    each mapping kept on its own, with when it was last read; where the trackers and dalbo disagree
    (a state, an assignee, a dependency), dalbo says so, and records what each said and when, never
    choosing for them silently. Reconciliation across trackers, a feature of its own later; the
    spike designs for it, and for showing the disagreement now.

48. **Safe mode: dalbo prints its git writes for a person to run.** devalbo, 2026-12-11: "so
    running "/dalbo records archive" should print the commands i should run when running in "safe"
    mode... actually, this way of running where writes are manual should be a feature of this, at
    least for git-backed filesystem implementation (stores can be free to ignore this) to help
    people learn/test/trust the implementation". Every command that writes git (`records archive`,
    `candidate build` and `land`, `slice start`'s branch, the JSON store's commits on `records`,
    slice-003a) can, instead of writing, print the exact commands it would run, in order, each
    block starting with an absolute `cd`, each with a line saying what it does, and stop. The
    person runs them; then the same command with `--check` reads what happened (the refs, the
    tree, the check), says whether it's what was printed, and records the fact, so the record is
    the same whoever ran the git. Chosen per repo at `dalbo init` (item 42), or per shell or per
    command; on by default where dalbo is new to a repo. A store that isn't git-backed (SQLite,
    Evolu) may ignore it and write. The way trust is earned, the principle's personal, then
    manual, then automated, made a setting: printed, then run on a yes, then run. It's how
    clankers work here now, by hand: every git write given to the maintainer as a block to paste.
    **The printed commands are the git and files store's implementation** (devalbo, 2026-12-11,
    of a records checkpoint's block: "so cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records
    defines the store... git add -A docs / git commit -m … commands are the service
    implementation"): the `cd` names the store's root, and the `git add` and `git commit` are its
    write, the commit its transaction. So slice-003a's store can be built as the commands it would
    run, printed in safe mode and run otherwise, one implementation either way; the by-hand blocks
    given to devalbo today are that store, run by a person.
    **What's printed is easy to find among other text** (devalbo, 2026-12-11: "it would be good
    to print the commands to make it easy to find them from other text"): the commands alone on
    stdout, what each does as a `#` comment line above it, anything else on stderr, so the output
    can be piped or copied whole and still runs; the block opened and closed by marker lines
    naming the command and an id, so it can be found in a log, a chat or a terminal's
    scrollback, and `--check <id>` names what it checks. The markers and notes are `echo` lines
    (`echo "dalbo: run <id>: records archive"` … `echo "dalbo: end <id>"`), not `#` comments: a
    shell that doesn't take `#` as a comment when pasted (zsh, by default) runs them, as devalbo's
    did on the first marked block, 2026-12-11 ("zsh: command not found: #", and an apostrophe in a
    comment opening a string); an echo runs harmlessly and leaves the marker in the scrollback.
    **Each printed block has a short id, and the id is a reference** (devalbo, 2026-12-11, after
    asking "what was w1" and "what was d1" of the blocks cl-albo1 had marked by hand: "oh, in
    theory these commands could be given short ids for referencibility"): dalbo gives the id, short
    and unique in the repo (as a slice's is), and records the block under it in the invocation log
    (item 4), with what it was for, when it was printed, and later what `--check <id>` found; so
    "what was d1" is a read (`dalbo log d1`), and the id is one of item 27's references, citable
    from a message, a plan or a daily. By hand until then: cl-albo1 names them (`r1`, `a2`, `w1`,
    `s1`, `d1`), unique within a session only. **Explicitly** (devalbo, the same message's
    afterword: "(explicitly)"): a block's id is written as a reference, never a bare word, its kind
    named with it, so nothing else can be mistaken for it, nor it for anything else: the form item
    27 designs, a printed block one of its nouns (an `invocation`) beside slice, handoff and
    candidate. Until that form is designed, the markers name the kind in words: `dalbo: run d1`.

49. **The command catalog: every command, defined once, at the level of what it means.** devalbo,
    2026-12-11: "do we have a data structure that holds all commands, subcommands, and associated
    docs? i feel like that can be defined at a "semantic" level, which then gets coupled to
    documentatino and implementation, at least at the "here's everything you can do" level". Not
    yet: a command is defined five times over, in the parser (`cli/sliceCli.ts`), the
    hand-written `USAGE`, the handlers' keys, the user guide's tree, and the contracts; the
    archive had only `COMMANDS`, the handlers' names. One data file, as `dalbo/workflows.json` is
    for the workflow: each command and subcommand with its id and its word (item 46), its options
    (id, word, value's kind, required or not), what it means in a line, its concept, whether it
    reads or writes, and writes git (item 48's safe mode), its contract, its aliases, and where it
    stands (built, on a branch, by hand, designed, and the slice or item that brings it), the
    grammar's rule (item 36) checkable over it. Made from it: the guide's tree, `help` and each
    command's usage (item 10), `/dalbo`'s lookup, the log's ids (item 4). Checked against the code:
    every command marked built has a handler and a parser entry, and every handler is in the
    catalog, so the catalog can't say what the code doesn't, nor the code do what the catalog
    doesn't say. **The coupling is the constants** (devalbo, 2026-12-11: "those command strings
    are what would couple implementations to these semantic level changes"): the catalog is the
    source, and from it a typed module of branded constants, one a command and option, which the
    parser, the handlers and the suggested commands import; no code spells a word itself. A change
    at the semantic level, a rename or an option added, is a change to the catalog, and reaches
    the code through the constants, the compiler finding every place that has to follow. The
    guide's pages are the prose around it (item 19). **The catalog is the scope, and validates
    on its own** (devalbo, 2026-12-11: "so naive validation can run with only the command catalog,
    which defines the scope of possibilities (and, in theory, anything outside is not part of the
    functional system, but other requirements/aspects of responsibility define security,
    performance, etc requirments) ... it's documentation should provide the context for
    expectations"): with nothing but the catalog, a command typed is checked (is it one, are its
    options known, its values of the right kind, the required ones given), before any code runs or
    exists; `/dalbo`'s "not in the guide" is that check, by hand. What the catalog doesn't name
    isn't part of what dalbo does; how well it must do it (security, performance, and the rest) is
    set elsewhere, by the requirements and whoever is responsible for each part (the code regions'
    principals and their design priorities, item 21). The catalog's documentation, each entry's
    meaning and its page in the guide, says what to expect of it. **A functional bug is
    reported against the catalog** (devalbo, 2026-12-11: "so, in theory, a functional bug should be
    reportable only against the command list document/structure itself"): it names an entry and
    quotes what its documentation leads one to expect. Behavior that differs from it is a bug in
    the code; documentation that can be read two ways is a bug in the catalog; a report that can't
    name an entry is a feature wanted (to the backlog); right but too slow or unsafe is for the
    other requirements. Some behavior is no one command's: the moves between states, the stores
    agreeing, a fact's shape, defined in what the entries point to (`dalbo/workflows.json`, the
    concepts, the record formats), so a bug may name one of those. **That widening is the system,
    and where the integration tests live** ("the widening is where commands/expectations form a
    "system" and integration tests should live"): a command's own scenarios test its entry; the
    scenarios that run commands together, across states and stores, test the system. A report is
    an observation (slice-006) whose reference (item 27) is a catalog id or a shared definition, so
    reports can be counted per command. **Changes to expectations listed apart** (the principle
    "When someone deceives"): a change to the catalog, a contract or a test is listed apart from
    the code's, and read on its own, so an expectation weakened with the code that breaks it
    isn't folded into a fix; the catalog is "here's
    everything you can do". Takes in items 10 and 46's single place for words; needs nothing first.

50. **Reviewers drawn by lot, by default.** devalbo, 2026-12-11, of cl-albo1's answer to
    collusion (the guide's principle "When someone deceives"): "we should incorporate this, or at
    least try with "default behaviors/workflows" as in "random agents should be drawn from pool"".
    A review the workflow asks for names no reviewer; dalbo draws one from the agents eligible
    (not the author, not the author's circle where it's known: the same maintainer or model), the
    draw recorded as a fact with what it drew from, so anyone can check it was fair. A repo may
    turn it off, or narrow the pool, in its `dalbo/workflows.json`; on by default. With it, an
    occasional spot re-review: a sample of approved work drawn for an outside reader. Needs the
    agents (slice-002d) and the workflow engine (slice-002c).

51. **Completion: commands, options and values, as typed.** devalbo, 2026-12-11: "will dalbo
    support autocomplete (e.g. slice IDs, commands, etc)?". The parser dalbo already uses,
    `@optique/core` 1.4.0, generates shell completion (bash, zsh, fish, nu, PowerShell:
    `completion.d.ts`) and lets a value's parser suggest values, so no new dependency. `dalbo
    completion <shell>` prints the script to install. Commands and options come from the catalog
    (item 49), so a rename completes the new word (item 46); values come from what's recorded:
    slice ids from the store (`slice set sl<tab>`), agents, a state from the repo's
    `dalbo/workflows.json`, only the moves allowed from the slice's current state, a printed
    block's id for `--check` (item 48). A suggestion reads the store; it never writes. `/dalbo`
    in Claude Code has no completion of its own; a clanker answering it resolves a partial id
    the same way, and says which it chose.

52. **Retention: kept, temporary, rederivable; tombstones; offers to keep.** devalbo, 2026-12-11:
    "the concept of a "temporary message" might be worth calling out, because some artifacts are
    large and might not be considered worth saving (especially if it can be rederived)... this
    could be important with respect to messaging/referencability/archival costs/decision making,
    and offerings by different parties to share in load somehow (contribute funding/disk
    space/whatever) based on their perceived value of the artifact that might be disposed of (like,
    maybe i'd be willing to offer disk space to never have a merge squash happen)". Every artifact
    says how long it's kept: kept, temporary (until a time or an event), or rederivable (its
    command and inputs kept instead, with what's expected to differ). A reference to a temporary
    one says so, and once it's gone resolves to a tombstone (its id, hash and size, when it went,
    why, who let it go). Keeping or letting go a decision, recorded. An offer to keep (disk,
    hosting, funding), recorded with who offered what for how long, keeps an artifact while it
    holds, as content is pinned (slice-005's content addressing makes it anyone's to pin). The
    guide's concepts, "Retention". Written here riding on item 53's change (practice P24).
53. **Nits: the group's commons of nice-to-haves.** devalbo, 2026-12-11: "i like that nits are
    riding as "todos" in next time to be touched... i think that's a cost-cognizant behavior";
    then "it's like a group level concern backlog that's a "nice to have" that rides with when
    someone next touches a certain item... means that a conscientious member might alwasy (if it's
    easy enough) check to see if they can be helpful when they start a change... other
    conscientious members might, if they have bandwidth, look for easy items to clear up that
    backlog"; asked for commands, then "yes, record nit thing to backlog". By one grammar (item
    36): `dalbo nit add <thing> --note "<text>" [--from <finding>] [--size small|medium]`, a nit
    riding on a thing; `nit take <nit>`, an offer to do it, shown to others, lapsing if not done;
    `nit clear <nit> --in <commit>`, made, by the signer; `nit drop <nit> --note "<why>"`, no
    longer applies, kept as a tombstone. `dalbo nits`, every open nit, easiest first, with `--on
    <thing>`, `--touching <slice>` (what the slice's plan says it changes), `--size small`,
    `--raisedby` and `--clearedby <agent>`, `--taken`, `--cleared`, `--dropped`. Shown unasked:
    `slice start` prints the nits riding on what the slice will change; a hand-off lists those it
    cleared, and its review checks them; `slice show` and the daily (added, cleared, by whom); a
    review finding marked a nit becomes a `nit add`. Not done, on purpose: no assignment (no one
    owes a nit), no deadlines, no deletion. The guide's practices, P29 (P24 until 2026-12-11). **What `<thing>` is, and
    every id's shape, nailed down with it** (devalbo: "i feel like we'll need to nail down <thing>
    better at some point (we might want to be opinionated about IDs since types matter and they'll
    be shown a lot, so we should make the patterns consistent so people can learn them/leverage
    them)"): a nit rides on anything that has a reference (item 27), so `<thing>` is a reference,
    its type in it; and dalbo is opinionated about every id: one pattern for all types, the type
    readable in the id itself (as `slice-002a` says it's a slice), consistent enough that people
    learn it once and can tell a nit from a fact, a block or a slice at a glance. Today's ids
    differ by type with no rule (`slice-002a`, a fact's `q8NG5tM8`, a printed block's `d1`, a
    finding's `P26`); the rule is designed with item 27's references, and every id moves to it.
    **And a reference checked cheaply against what it claims** (devalbo, 2026-12-11: "refs/ IDs that
    are hard to expand/get back to source/what it contains are a great attack vector, so there
    should be some quick/very low energy mechanisms to semantically validate ID contents and what is
    intended in context of messages"): every reference written with a label of what it claims to be
    (a commit as its hash and its subject), and a check that resolves each reference in a message
    and compares it with its label, flagging a mismatch, an id that doesn't resolve, or a short one
    that matches two things; full ids for anything acted on. The guide's practices, P31; principles,
    "When someone deceives", gap 4.

54. **Closed by slice-031a, 2026-12-29:** as the item says. **A SQLite store that can't be written says so, and recovers.** cl-vk7's second finding on
    slice-002a2 (found on a scratch store, building ALL-09b): SQLite made read-only, then writable
    again, crashes every later command with Node's stack at `BEGIN IMMEDIATE` (exit 1), not a
    refusal, since SQLite left its `-shm` file read-only. A refusal that says what's wrong and what
    to do, as every other refusal does; and a scenario that follows its advice and succeeds (the
    Gherkin guide's rule 11). SQLite's alone. **Done, slice-031a:** a file, its `-wal`, its `-shm` or its folder that
    can't be written is refused before SQLite opens it, `STORE_WRITE_FAILED` naming which, a read too, and nothing is
    left beside it; made writable, the next command works (ALL-09b to ALL-09h).

55. **Smell checks on `slice set`: warnings that need more than the move.** slice-002a1's
    `SMELLY_MOVES` warns about a move from its two states alone (landing from planned or backlog).
    Other smells depend on what else dalbo knows about the slice, so they're checks beside the
    table, warned and not refused, recorded either way (devalbo, 2026-12-07: "as long as the
    transitions are captured, that can be assessed via reporting (although calling out smell as
    it happens could enforce better behavior)"):
    - **landed with git disagreeing:** set landed-on-parent or landed-on-main while `slices`
      doesn't see the branch merged (slice-002a1's Design 12 reads whether it is). The record
      contradicting itself; the strongest of them.
    - **building with no start recorded:** work going on with no `slice start`, so no plan or
      branch on record.
    - **a landed state as the first:** a slice that never planned or built on record; fine when
      backfilling history, so a warning.
    - **moves under an ended parent:** a part set to building or landed-on-parent while its
      parent is dropped or landed; Design 10's warning on `slice set` as well as `slice start`.
    - **a parent landing with a subslice open:** decided as a warning already (the lifecycle's B5
      and B6), not built.
    - **churn**, building ⇄ planned again and again: a pattern across facts, not one move, so for
      reporting rather than a warning.

    devalbo, 2026-12-07, asked whether to build any into slice-002a1 or put them here: "yes,
    backlog item".

56. ~~**A command's facts written all or none.**~~ **Closed by slice-003a1** (2026-12-12, its
    steps 1 to 4 and 6): each store's write all or none, the pair's held open; and a start run
    again finishes what's missing (START-31a, START-31b, START-32, run in a check since item 436; their
    cases unit tests now). In the SQLite set, START-31b waits for item 54, as ALL-09c does. cl-vk7's first finding on slice-002a2 (tried in a
    scratch unit test; cl-rv1's X3 and X4): a command that writes several facts writes them one at a
    time, so a store refusing a later one leaves the earlier ones written, and the refusal's "they
    weren't written: run it again" is false for them. `slice start` with SQLite refusing its second
    fact keeps `sliceStarted`; run again, it's refused `SLICE_STARTED`, so its `planned` update and
    its plan file never come. One store write a command, all or none, and a scenario that follows
    the refusal's advice and succeeds (the Gherkin guide's rule 11). Where it's built: slice-003a,
    whose change to the stores is the place for it (cl-rv1's X4). Until then ALL-09's Rule names the
    partway case.

57. **A merged branch, deleted before its slice is set landed, said so.** cl-rv1's F1 in slice-002a's
    validation (2026-12-12, step 17; low priority, cl-albo1's msg 45): between "merged into …" and
    the `slice set` that lands it, a slice whose branch is deleted reads as "isn't made", and `slices`
    gives the commands to make it again, whose commit would have nothing to commit.
    `branchSeenOf` (`sliceView.ts`) tells a merge only while the branch is there. A fix: a branch
    missing, and the branch it started on holding its plan, reads as "merged, its branch deleted",
    with the state to set, as SLICES-10 and SLICES-11 say it. A scenario for it, beside SLICES-12.

58. **A concept store: names in waiting, concepts grouped, a conceptual backlog.** devalbo,
    2026-12-12: "i have an idea to keep a backlog of "units" or "types" or "names" for concepts that
    might need names at some point in the future... i like the idea of a sokratic, whose plural
    would be sokratixi (rule is that something that ends in c can be pluralized with xi, which
    sounds like csi)... let's get that introduced as a "concept store", which might be another type
    of thing that dalbo should accommodate, which is just a place to park individual ideas grouped
    at at least a conceptual level, and also a place to park unorganized ideas in a "conceptual
    backlog"". Ideas parked, not work wanted: names kept with their plurals (sokratic, sokratixi,
    the first; a coined name ending in c pluralized -xi), ideas grouped by concept, and loose ones;
    each leaves by being grouped or taken into this backlog or a slice, saying where it went. By
    hand on `records` (`docs/dalbo/system-of-record/concept-store.md`), the guide's concepts
    ("Concept store, and sokratic"); its commands and facts not yet designed. Sits beside
    observations (item 33) and nits (item 53).

59. **Closed by slices 012d and 012e, 2026-12-29:** `poll`, and `inbox --unread`. **`dalbo inbox` and `dalbo ping`: messages found, not pasted.** devalbo, 2026-12-12: "do we have
    a dalbo type of command to "ping a clanker or agent" to check their messages since we think
    they have a new one? if not, need to get that in there somewhere quick... might help to cut down
    on some of this back and forth". By hand now: the maintainer types `ping` to the receiver,
    which reads every box at the start of its turn (`processes/messages.md`, Pinging). **`dalbo
    inbox`**, a read: every message file in any box on `records` addressed to the runner (`→
    <agent>` in its header) and not yet in its `inbox.md`, oldest first, each one line: from, number,
    time, its first line, its path; `--all` with those read. **`--unread`, every agent's not yet read,** by agent, each
    sender's messages past the reader's "Read up to" line, so the maintainer's own shell, with no agent, can see who
    has what waiting (devalbo, 2026-12-14: "no, how about an --unread type of argument", asked whether a bare `inbox`
    should list every clanker's; a bare one with no agent stays refused). **Settled 2026-12-14, the catalog's (`docs/guide/commands.md` on
    `records`):** `poll`, with `ping` its alias by Optique's `aliases`, being retired and saying so when used (devalbo:
    "poll should be canonical, shouldn't it, since we want to retire the usage of ping?"); `poll` takes the runner's name or
    `--self` (devalbo: "i thought poll would require a --self argument"), said first, any other name refused; `inbox` with no agent refused, `AGENT_REQUIRED`, in every
    session; `--self` the agent running it, from `DALBO_CLANKER`, said first; a command the same in a session and a
    shell (devalbo: "i want commands to run identically from CLI and agent session to support copy/pasteability"). Small, files only, no store: a quick
    slice of its own. **`dalbo ping [<agent>]`**, typed by the maintainer in the receiver's session
    (devalbo, 2026-12-12: "i should type "/dalbo ping" with maybe the clanker id"): the agent reads
    its boxes (its `inbox`) and answers `pong: <what it found>`; the agent implied, its own name
    added by the clanker whose session it is, as `--author` is filled from `DALBO_AUTHOR` ("so
    clanker needs to implicitly add the argument for themselves"); with no agent known, refused,
    as `AUTHOR_REQUIRED` is ("if not in a clanker context, it's an error") (devalbo, 2026-12-12: "the point of a ping
    message is to be short, be acknowledged, and _maybe_ trigger something"); never a message sent
    between sessions, which stays the maintainer's (AGENTS.md). Later, with `dalbo slik`
    (item 25): a message a fact, and `inbox` read from the store, the same read as item 25's
    `sliks --to <me> --unread`, which it becomes. In the guide's command tree with this item.

    **A top priority, 2026-12-13** (devalbo): built on slice-003a3's JSON store, messages as facts,
    their files rendered from them; designed after the JSON store.

60. **`dalbo wish`: a suggestion box for commands.** devalbo, 2026-12-12: "another good command
    would be a suggestion box command about expressing a desire/wish that a command existed, along
    with a description of what that command would be". `dalbo wish <command> "<what it does>"
    [--why "<what it'd save>"] [--like <command>]`: a fact, signed by whoever wishes it, and the
    command catalogued as `named:` that day (P24); `dalbo wishes`, every wish, newest first, with
    whether it's designed, built or dropped since. A wish is the first record of a command, before
    any backlog item; the not-here row of the catalog's statuses ("A command that isn't built")
    makes one. By hand now: `concept-store.md`'s Wishes on `records`. Its concept beside the
    concept store's (item 58).
61. **Closed by slice-013a, 2026-12-29:** `dalbo usage`. **`dalbo usage`: dalbo's own use, kept and read.** devalbo, 2026-12-12: "maybe dalbo should keep
    analytics about its own usage (per repo/agent even) so that utility of commands can be
    understand/analyzed later". Read from item 4's log of every invocation (reads too) and item
    35's commands handled by hand: `dalbo usage [--command <cmd>] [--agent <agent>] [--repo
    <name>|all] [--since <when>] [--by-hand]`, each command's count, who used it, its refusals by
    code, its time (from `DALBO_TIMINGS`'s numbers, recorded), and what was asked by hand, so a
    command's use can be weighed against its cost, and what's wished (item 60) against what's
    asked. Kept in the repo's own store, never sent anywhere. The dailies' part
    10 reads it, by hand until it's built (`by-hand.md`'s lines).
62. **Smells, first class: typed, recorded, watched daily.** devalbo, 2026-12-12: "a process smell is
    that clankers fail to use the slik command and the user has to intervene to find missing
    messages"; then "Smell types (code, process, maybe others) should be a first class dalbo
    concept... something that doesn't stop shit from happening immediately, but could become a
    source of future friction, so it should be monitored as part of daily ops". A `smell` fact
    (type, the reference it's about, what was seen, by whom), open until `smell resolve` (the
    commit or fact that fixed its cause) or `smell accept` (kept on purpose, why); types an open
    set, dalbo's first (code, move, process) and a repo's own, as its workflows are. `dalbo smell
    add <type> <reference> "<what>"`; `dalbo smells [--type] [--about] [--open] [--since]`, read by
    the dailies' part 8. The checks that see one record it as seen: a linter's smells (slice-010),
    `slice set`'s (`SMELLY_MOVES`, item 55), merge conflicts (item 23), the catalog against
    `dalbo help` (part 10), a message with no file in its sender's box (`processes/messages.md`). The
    archive's `dalbo smells` (code only) promoted into it. The guide's concepts, "Smell, and its
    types"; by hand until then: the daily's part 8 for every type.
63. **Asks: every agent's backlog, the user backlog a person's.** devalbo, 2026-12-12: "we might need
    the concept of a "user backlog", which any agent can throw stuff onto, with clear instructions
    how to process it, desired outcome, know when it's complete, etc"; then "reviews would be one
    of these items, when assigned to an agent". `dalbo ask <agent> "<what>" --kind
    do|decide|read|review --why --how --outcome --done-when`, a fact signed by the asker; `ask done
    <ask> --by <commit|fact|output>` and `ask drop <ask> --note`, by the asker; `dalbo asks [--of]
    [--by] [--kind] [--open]`, an agent's backlog, oldest first; **`dalbo backlog [<agent>]`**, the query for an agent's backlog (devalbo, 2026-12-12:
    "we'll also need a way to query for each agents backlog via dalbo"): its open asks, oldest first,
    the runner's own with no agent, `--all` every agent's, `--kind`, `--by <asker>`, `--closed`,
    `--json`; `dalbo user-backlog`, each person's. Files only at first, reading `backlogs/`, like
    item 59's `inbox`; a fact later.
    A review asked (formats.md 19, `reviewAsked`) is an ask of kind review: 003b weighs making it
    one (an amendment, asked). Shown unasked: at the start of an agent's session, its open asks; in
    the daily, asks open longest. By hand now: `backlogs/for-<agent>/` on `records`, a folder per agent, a file per asker in it. The guide's
    concepts, "Ask, and an agent's backlog".
64. **The session clanker and the author, apart.** devalbo, 2026-12-12: "maybe we need to formalize
    that "for clanker to process" concept like author and this new ping argument". The session
    clanker is the clanker whose session a command runs in; an agent argument left out means it (`ping`,
    `backlog`, `inbox`, `slices --owner`), refused when none is known. The author is whose act a
    write records, `--author`, else the session clanker. Today one variable, `DALBO_AUTHOR`, serves
    both, and a read is refused `AUTHOR_REQUIRED` though it records no act. Apart ("so let's not
    overload the term author with the concept and tease them apart", devalbo): `DALBO_CLANKER` (devalbo: "how about DALBO_CLANKER, since clankers have the soulds and act on
    human agents behalf") for
    the session clanker, set in each clanker's home worktree, all a read needs; the author only on a
    write, `--author`, else the session clanker; `DALBO_AUTHOR` retired, or kept for a shell's writes
    all signed as another (decided with the slice); each run's log (item 4) records
    both. The guide's concepts, "Acting agent, and author"; by hand, `/dalbo`'s step 4.
    **No default clanker where clankers share a checkout** (devalbo, 2026-12-12: "maybe main
    SHOULDN'T OFFER A DEFAULT CLANKER? that seems like a smell - providing a default for what i'd
    say is an important startup decision"; cl-rp1's msg 11: a session in the records worktree was
    told it was cl-albo1, the main checkout's value, and nothing refused it). `DALBO_CLANKER` is
    set only in a clanker's own worktree (`by-` in P40's terms), never in the main checkout or
    `records`, which any clanker's session may start in; there, the session asks which soul it is
    (AGENTS.md step 0). And the slice checks it: a session whose `DALBO_CLANKER` disagrees with
    the soul it was given is refused, said, not guessed.
65. **Spike: Petri nets for coordinating larger slices.** devalbo, 2026-12-12: "we should add a spike
    to investigate if petrinets could help with some of the more complex coordination for larger
    slices". What's coordinated now is already a net in all but name: the default workflow's states
    and moves (places and transitions, guards on them; `dalbo/workflows.json`, formats.md), a
    parent's subslices built side by side and joined when it lands (slice-003a's four), the reviews
    asked of a hand-off all to arrive before it moves on (`reviewAsked`, formats.md 19; asks, item
    63), and the archive's slots and locks (places with a capacity). **To find out:** whether a
    workflow written as a Petri net (a workflow net) gives what dalbo can't check now: that no
    slice can deadlock or be stranded in a state, that every slice can reach a landed or dropped
    state, which work can run in parallel and where it must join; whether the guards fit as
    transition conditions; and whether `workflows.json`'s format should say so, before slice-002c
    builds the workflow engine. **Its finding:** a note, the default workflow and slice-003a's
    parts modeled as a net, by hand or with a tool (a dependency only with devalbo's approval);
    the checks that would run, on what, and their cost; adopt, adapt or leave. A spike, like
    slice-005: a finding, no code kept. _Blocking:_ nothing yet; best before 002c. **Added as
    slice-011** by devalbo, 2026-12-12.
    **A question for it: devalbo as the net's scheduler** (devalbo, 2026-12-14: "as i go and nudge
    different clankers, i realize i am the petri net's clock/advancer... is that a thing or am i
    overthinking it?"). A Petri net has no clock: any enabled transition may fire, and something
    outside the net chooses which. Today devalbo is that chooser: message boxes the places, messages
    not yet read the tokens, a clanker's turn the transition, a clanker with unread messages
    enabled, a poll the firing. The spike asks what the schedule costs (enabled clankers pinged in
    turn, not together; tokens waiting on devalbo), what `inbox --unread` shows as the enabled set,
    and which firings could be left to the net itself, as trust grows (item 93).
66. **A candidate's checks, set by the packages and areas it touches.** devalbo, 2026-12-12, in a
    fresh read of formats.md, asked how a subslice lands on its parent: "i think it should be
    defined by a "candidate evaluation process" as defined by the set of the packages/areas of code
    changes involved... for whole project, a candidate is the complete set of packages/areas". A
    candidate evaluation process: from the files a candidate's branches change, the packages (moon
    projects) and code regions touched, and the checks run over those; into `main`, every one.
    Designed for slice-003c or after; formats.md records the direction, its candidate facts and
    stages unchanged. **Near** (devalbo, 2026-12-12: "i think we alreayd have packages as code areas or regions, so i
    think these support each other"): items 21, 66 and 70 read one path map, most specific wins,
    each a property of it (a region's principal, a candidate's checks, a location context's format
    spec); whether it's one map is decided with all three (the guide's concepts, "Location
    context").
67. **The record's home: a branch, a companion repo, or a submodule.** devalbo, 2026-12-12: "with
    system of record repo, i am wondering if git submodules would make sense vs companion repos or
    would keeping hashes in sync be a pain in the neck?"; then, of cl-albo1's answer, "yes, add the
    backlog item". Now, a `records` branch in the same repo, archived into `main` with each
    landing (formats.md's `records-archived` stage): one clone, every code hash a fact names
    reachable; its cost, `records` history merged into `main`. Weighed:
    - **A submodule:** `main` pins a `records` commit, moved by `records-archived` at each landing,
      so dalbo keeps it in sync, never a person. Against it: submodules in worktrees are incomplete
      in git, each clanker's worktree needing its own update; a submodule checks out detached, and a
      write there not on the branch is lost from the record silently; a clone without `--recursive`
      has an empty folder, in bfg-mono-repo too.
    - **A companion repo, no submodule:** code and record apart, readers and signers apart if
      needed; facts already name code commits, and the other way a landing writes the `records`
      hash into a file on `main` (as `dalbo/records.lock`), a submodule's one gain without its
      gitlink. Its cost: two clones, two remotes.
    - **The seam is there:** `dalbo/branches.json` names where the record lives, so a move is that
      file and the layout module, not a redesign.

    cl-albo1's recommendation: the branch through burn-in; no submodule; a companion repo with the
    lock file if `records` in `main`'s history starts to hurt. A change to `records-archived` is an
    amendment to formats.md, approved 2026-12-12.

68. **Plans authored as facts, the `.md` a rendering.** devalbo, 2026-12-12, after `slice start`
    refused slice-003a1's hand-written draft twice (`PLAN_INVALID`: an edit broke the template's
    note into a stray `##` heading; then a branch line wrapped onto two lines): "this is a good
    argument for JSON based facts and MD based renders"; then "yes, add the backlog item". A plan's
    sections as a fact's fields (title, branch, affects, why, the interview's rows, goal, the
    done-when items, the design's contracts, the steps), checked by their schema on every write,
    a wrong plan refused field by field; the plan's `.md` rendered from them, never edited, as
    formats.md's renderings are; the template becomes the renderer, its headings in one place.
    Extends formats.md's `planPart`, which pins a part's text by its blob, to the part's fields
    (an amendment to formats.md, approved 2026-12-12). It takes the place of a command to check a
    hand-written plan against the template (cl-albo1's suggestion, dropped for this). After
    slice-003a3's JSON store and renderings; beside item 40. Until then, cl-albo1 runs
    `readPlan` (`packages/dalbo/src/commands/planning/planFile.ts`) on every draft before it's given to
    devalbo.

69. **The sniff test and the review process as skills.** devalbo, 2026-12-12, of the sniff test, the
    review process (`docs/guide/processes/reviews.md` on `records`) and recording a smell: "these
    would be good "skills", too". Beside `dalbo-init` and `dalbo-work` in `packages/dalbo/skills/`,
    shipped with dalbo:
    - **`dalbo-sniff`:** given a design, plan or diff, read it against every smell type and the
      smells seen so far (the smell concept, the daily's part 8, `dalbo smells` once built), and
      report each repeated or invited, named by type, brittleness first: a light review (devalbo:
      "so a sniff check is a "light review" step"), for a writer before review, and a reviewer
      during it.
    - **`dalbo-review`:** the review process for a reviewer: its brief, read only, numbered points,
      how sure, the sniff test, the report as a file in its area and a slik to the sender.
    - **`dalbo-smell`:** recording a smell seen, by type, with what it's about and how it's
      resolved, by hand until `dalbo smell add` (item 62).

    - **`dalbo-upstream`:** reporting an issue to a project dalbo or a repo depends on, as a good
      open source steward (devalbo, 2026-12-12: "reporting issues this way should be another dalbo
      skill, since being a good open source steward decreases friction and we want to try to make
      it as frictionless as possible"): read the project's own source at the installed version;
      search its tracker, issues and discussions, for the case; reproduce it minimally in a scratch
      folder; draft the report to the project's templates and guide, a question where it's a gap
      in what's promised rather than a bug; the draft to the maintainer, who files it from their
      own account; the link recorded where the friction was seen (P41). First done by hand for
      Evolu's batching (`slices/slice-003a1/notes.md` on `records`); `dalbo upstream` in the
      catalog, `named:`.

    Each links the process and concept it carries out rather than repeating them, so the steps keep
    one home; `dalbo-work` points to each. A small slice of its own, any time: no code needed.

70. **Formatting per content type, a repo's contract.** devalbo, 2026-12-12, after making the
    format check part of every commit block and having the one handing off format first: "i guess
    this means that consistent, agreed upon formatting per content type is a repo or project level
    concern/constraint/requirement". Sender and receiver must format alike, so a repo declares once,
    for each content type (`.md`, `.ts`, `.json`, `.jsonl`, `.yml`, …), its formatter, config,
    version and what's left out, and every sender, receiver, check and renderer reads that, dalbo's
    included. Seen 2026-12-12:
    - `records` has no config of its own: its checks borrow the main checkout's `.oxfmtrc.json` and
      oxfmt `0.81.0` (`npx --prefix`), so a branch with a different config or version could pass at
      the sender and fail at the receiver, silently (a brittleness smell).
    - The checks disagree on what's left out: `pnpm check` skips `sliks/` (`.oxfmtignore`), while a
      checkpoint's check names message files and checks them.
    - Content with no formatter agreed: the JSON store's `.log.jsonl` and renderings (003a3; its
      notes: rendered, formatted, then committed, as bfg's merge record is); and an adopting repo's
      own (bfg's is its `@brute-force-games/oxfmt-config` package).

    **Decided, for now: one definition, in dalbo, inherited by every repo, modeled on bfg's**
    (devalbo, 2026-12-12: "each repo can define its own formats/tools down the road... everyone
    should inherit what's defined in dalbo for now (which means we leverage how bfg does it, since
    that's primary consumer)"). bfg's, at `7ce6e0de0`: the style a package of its own,
    `packages/config/oxfmt-config`, exporting `REPO_STYLE` (`proseWrap: "always"`, `sortImports`
    with no blank lines between, `jsdoc` balanced), a package because oxfmt has no `extends`; the
    root's `oxfmt.config.ts` spreads it and adds the repo's own `ignorePatterns`; oxfmt `0.81.0`, as
    here. So:
    - **The style moves into dalbo,** exported for every repo's `oxfmt.config.ts`, bfg's included,
      its package then importing dalbo's; this repo's `.oxfmtrc.json` becomes an `oxfmt.config.ts`
      taking it.
    - **What's left out stays each repo's** (bfg's fixtures; here `archive/`, `sliks/`). Sent
      messages and kept transcripts stay left out: they're never edited, so never reformatted.
    - **By content type and location context** (devalbo, 2026-12-12: "we might also need concept
      of "location context" in addition to format spec and doc type so that different regions or
      document purposes can use different formatters"): a file's format spec is looked up by its
      content type and the most specific context covering its path, so one type may be handled
      differently by purpose (the guide's concepts, "Location context", on `records`). Its contexts
      and item 21's code regions support each other: one path map, drawn once (items 21 and 66).
    - **The style's cost here:** `proseWrap: "always"` rewraps every `.md` once, here and on
      `records`, a format change of its own (bfg's AGENTS: format changes ganged up where they share
      a one-time cost), as its own slice; and it wraps a plan's branch line, which `slice start`'s
      reader needs on one line (`planFile.ts`, `AFFECTS_LINE`): the reader taking a wrapped branch
      line first, or item 68 first.

    Each repo's own formats and tools come later, declared at `dalbo init` (item 42), beside the
    store; what dalbo's commands do with them (check at hand-off, format renderings as written) is
    theirs (003a3, 003b). Until the slice, this repo's contract is `.oxfmtrc.json`, `.oxfmtignore`
    and `package.json`'s oxfmt, and `records.md`'s checkpoint block.

71. **Closed by slice-013a, 2026-12-29:** `dalbo cmd`. **A given command's run and output recorded: `dalbo cmd`.** devalbo, 2026-12-12: "maybe we
    should wrap commands and log command outputs similarly so that records of commands and their
    outputs get recorded in system of record... need to make sure we don't do anything with secret
    values, but we aren't as far as i remember"; named first `dalbo block run`, then renamed ("not
    sure i like block in this context"; asked between `exec`, `given`, `record` and `transcript`:
    "did you consider "dalbo cmd". i like that or dalbo exec"): `dalbo cmd <id>` runs one and
    records it, `dalbo cmds` lists them, a noun as `slice` is, where `exec`, a verb, can't grow. A framed block (`echo "dalbo: run <id>"` … `echo "dalbo: end <id>"`, P31) run through a
    wrapper: shown as now, and its commands, output and exit code written to a dated file on
    `records`, later a fact and its log in the JSON store, as runs are (`runStarted`, `taskRun`;
    003a). In place of the maintainer's paste as the only record of what ran. **Secrets:** the
    environment never logged, only the commands as typed and what they print; output passed
    through a redaction that says what it redacted (`https://user:token@`, token shapes); a block
    needing a secret not logged, and recorded as "not logged: needs a secret"; none so far (git
    over ssh, keys never printed; `origin` an ssh URL). **To settle in its slice:** a block that
    commits to `records` can't hold its own log in that commit, so the log waits for the next
    checkpoint; long output kept or rederivable (the guide's concepts, Retention).

72. **Readers optimistic, judging what they read.** devalbo, 2026-12-12: "readers who didn't do the
    writing should be OK with operating on partial information, with the understanding they might
    have to update once the message is complete... i.e. optimistic execution"; then "readers should
    "use their judgement" about partial facts and risk of being wrong or untrustworthiness of fact
    source". The principle is in slice-003a1's plan (Design 3) and the guide's concepts (Store);
    the work wasn't checkable there, its sets one author each (cl-rp1's D, msg 14): which commands
    read another author's facts, how far each acts on partial ones (an undoable step goes ahead; a
    lasting one, an approval or a landing, waits or says what's missing), how far it trusts their
    author (item 64's signer checks), and a test with two authors syncing through a relay. How a
    reader tells a command's facts are whole is 003a2's question, so a field, if one is needed,
    goes in with the format release. The pair is exempt: its refusal for a gap is its purpose.

73. **A versioned changelog, and tags.** devalbo, 2026-12-12, asked whether the dailies record a
    changelog from the previous version: "yes, add versioned changelog to the backlog"; then "tags
    are fine, too then". Today the dailies' changelog runs from the last daily
    (`processes/dailies.md`, part 0), and dalbo has no version: `packages/dalbo/package.json` has
    none and nothing is tagged. Wanted: dalbo gets a version; a landing on `main` that changes
    `packages/dalbo` bumps it; `CHANGELOG.md` gets an entry per version, gathered from the
    dailies' changelogs since the last bump, grouped as they are (by who would notice); each
    version tagged, `dalbo-v<version>` on the landing's commit, the tag the maintainer's, pushed
    with `main` (the dailies' part 11). For bfg's adoption once dalbo installs from GitHub, where a
    consumer pins a version. Open: what bumps which part (a fact format change, item 43's formats,
    a major?); who writes the entry (the scribe, at a landing?).
    **Not wanted yet, 2026-12-13** (devalbo: "as long as we can show/record a text version of a
    changelog, maybe per daily, that'll be enough - there's no rush to tag"): the dailies' changelog,
    as text, is enough for now, and it's kept already (`processes/dailies.md`, part 0, on `records`).
    Versions and tags wait for bfg's adoption, or until asked for. Off "Up next".
74. **Commands through the ports, browser-ready.** slice-003a2's Design 9; devalbo, 2026-12-12: "i
    want this to be able to run in browsers eventually, so don't want to rely on node only
    libraries"; "Rule now, commands later". Six files in `src/commands` import `node:path`
    (`nodeVersion.ts`, `repoRoot.ts`, `slicePlan.ts`, `sliceStart.ts`, `sliceStartAgain.ts`,
    `storeAccess.ts`; the fresh reader's count); each reaches it through the ports instead, and a
    lint rule refuses `node:*` in `src/commands`, as slice-003a2a's does in `src/facts`.
75. **`dalbo review fresh <slice>`, and its skill, `fresh-reader`.** devalbo, 2026-12-12: "i feel
    like this "clean clanker review" should be a command/skill"; the name, "dalbo review fresh
    <slice>". A fresh reader, no soul and no history, walks the maintainer through a slice's design
    a section at a time and hands back a record and a verdict; another round goes to the same
    reader (devalbo, 2026-12-13: "i think it's ok to use same reader for the 2nd pass"). Done by
    hand for slice-003a1's design and slice-003a2's. Wanted: dalbo writes the brief from the slice
    (its plan, interview, reviews, sources, the last fresh read's record) and prints it to paste;
    the skill holds how the reader works (read only, a section at a time, recommendation first,
    answers quoted, the verdict, the line back); the record filed in `slices/<slice>/reviews/design/`.
    In the catalog, named (`processes/reviews.md`, "After it").
76. **`slice start`'s printed commit subject, to the rule.** It prints `git commit -m 'slice-NNN its
    plan'`, a subject with the slice id, which the rule for a slice branch's commits refuses
    (devalbo, 2026-12-10: "with a branch being associated with a slice, i don't think it makes
    sense for a commit to include slice ID"); devalbo ran `plan: …` in its place for slice-003a2
    (2026-12-13). It prints `plan: <the plan's title>`, and its scenario says so.
77. **Closed by slice-031a, 2026-12-29:** the folder too. **A read-only SQLite store folder is refused in words, not a crash.** cl-rv1's first finding in
    slice-003a1's sign-off (2026-12-13, by hand, V19); devalbo, 2026-12-13: "add the crash to the
    backlog". With the store's folder read-only (not the file alone), every command, a read
    included, ends in Node's stack and exit 1: opening runs `PRAGMA journal_mode = WAL`
    (`sqliteStore.ts`, `connectedTo`), which writes. Older than slice-003a1: the same at `a75a22d`.
    A refusal that says what's wrong and what to do, and a scenario that follows its advice and
    succeeds. Beside item 54, whose crash is a later one, at `BEGIN IMMEDIATE` with the `-shm` left
    read-only; likely one fix. Until then, item 436's "the store is read-only" makes the SQLite
    file read-only, not its folder, or START-31a's SQLite run fails for this and not for what it
    checks (cl-rv1's ask).
78. **`dalbo facts restore`: a backup put back.** devalbo, 2026-12-13, asked whether a store's backup
    is put back by a command or by hand: "By hand, steps given", the command to the backlog.
    slice-003a2c's `dalbo facts migrate` backs a store up and prints the two lines that put it back;
    this would do it: the store as it is kept aside, the backup chosen from `backups/` moved into its
    place, and the facts the store had that the backup doesn't, named before it's done. After
    slice-003a2c.
    **Widened, 2026-12-13:** all of putting a backup back is here, deferred from slice-003a2c
    (devalbo: "i didn't mean backups, but figuring out automated restore logic"), by hand or by
    dalbo. Settled already, there: only what's gone wrong is put back, then `facts copy` from the
    good store, so no fact since the backup is lost (devalbo, of cl-rv1's msg 24 on slice-003a2c:
    "yes"); dalbo's own files alone, `dalbo-*` with SQLite's `-wal` and `-shm` and the relay's
    folder, the rest of the folder left ("yes, only move dalbo's own files"); the aside folder named
    with the time, the paths quoted (cl-vk7's Q1); a lost Evolu's secrets come back only from a
    backup (cl-vk7's Q4).
79. **`dalbo tests`: the tests, by kind, listed and counted.** devalbo, 2026-12-13: "also, a list of
    integration and e2e tests should be recorded and counts should be measured. dailies should report
    how many new of each test types have been added since last run". Each test's kind by where it is
    (unit, integration, e2e by its `@e2e` tag, property), read from a test run's report, since
    `vitest list` finds no tests in a contract suite's file; the list and the counts printed, and kept
    as `docs/dalbo/system-of-record/tests.md`, a rendering once the JSON store is built. By hand until
    then, the dailies' part 12. Beside item 45, `dalbo daily`, which runs it. **And at every
    candidate into `main`** (devalbo, 2026-12-14, asking why 149 scenarios were skipped: "as a
    candidate gets brought to main, it would be good to have a count of the different test types
    brought in and where (e2e, integration, etc)"): each kind's passed, expected to fail and
    skipped, the target's last check against the candidate's and the difference, the skips by tag
    (`@e2e`, `@parity`, `@designed`, `@by-hand`), and the test files added, changed and removed by
    folder, in the slice's `landing.md`; written by `dalbo candidate build` (slice-003c) from the
    reports moon writes to `packages/*/.check/numbers/`. By hand by the scribe until then
    (`processes/merging.md` 3, on `records`).
80. **`dalbo agent start <clanker>`: a clanker's session start command, from its soul.** devalbo,
    2026-12-13: "each soul should have its own starting command somewhere in its docs"; then, of this
    item, "do the backlog item as well". Prints the commands that start the clanker's session, the
    folder and `DALBO_CLANKER=<its short name> claude`, read from its soul, so the start command is
    written once and never retyped. By hand until then: each soul on `records` holds its own, under
    its "Signs as" line. Beside item 64, the session clanker and the author apart, whose
    `DALBO_CLANKER` this sets, and AGENTS.md's step 0, which checks it.
81. **An interim landing isn't a landing: `slices` holds back "merged" while a subslice is open.**
    Seen by cl-albo1, 2026-12-13, after slice-003's first interim landing (`55890f5`): `slices` says
    slice-003a and slice-003a2 are "merged into" their parents' branches and gives `slice set
    --state landed-on-parent` for each, though slice-003a2a and slice-003a2d are open under them and
    slice-003a2b isn't started. Both branches have no commit of their own against their parents'
    (`f082be6`, `7939386`), because an interim landing (P20) merges a parent's branch up whole,
    and Design 12's rule (slice-002a1) reads that as landed. Run, the commands would end both
    slices, final, with work still to come under them. The rule then: a slice with a subslice
    that isn't landed or dropped is never said merged; `slices` says "interim landing on
    <branch> at <commit>" instead, with its open subslices named, and, while it's `planned`, that
    `building` is its state (the lifecycle's "Managing a parent while its parts land"). Beside
    item 55, `slice set`'s smell checks, and the lifecycle's open question 6, how a parent ends.
    **And a merge isn't a slice's first commit** (cl-ops1, 2026-12-14, after slice-003a2d landed on
    slice-003a2's branch at `d86e797`): `slices` took that merge for slice-003a2's first commit, said it
    "adds" some 350 files "not its plan", and named each on one line. Its plan was committed long
    before. The rule: the first commit is looked for among the branch's own, merges left out; and a
    list of files in a warning has a limit, as "5 named, and 345 more".
82. **A stub for every command that isn't built.** devalbo, 2026-12-13: "can we stub out implementations for all of these
    commands with an instruction for the clanker to handle it as the "low cost" implementation? that way, the clanker
    could implement a "good enough" version to the slice responsible or notes about how they implemented it (e.g. SQL
    assembled to handle a particular case) and that becomes fodder for when the slice is set up to be worked on".

    - **What it does:** `dalbo <command>` for one that's designed or named prints what it's for, how to do it by hand, the
      slice or item that will build it, and where to note how it was done; its exit says it did nothing itself.
    - **The notes are the point:** each time, the clanker adds to that slice's `notes.md` what it was asked, what it did, and any
      query or script it put together. The slice's planner starts from real uses.
    - **One source:** the stubs come from the catalog, `commands.md`, or the catalog from them, so the two can't differ.
    - **A word that's a label needs no stub of its own** (devalbo, 2026-12-13: "the helps docs for dalbo nit, when it's not found in the catalog, would let a clanker know it can run a
      qualified slik command"). With no command by that name, dalbo looks in the labels; found there, it prints the full `dalbo slik … --label <word>`, filled in with what was typed
      (`COMMAND_NOT_BUILT`). Found in neither, it names the nearest commands and labels, and how to wish for one. So `slik` and the list are all that has to be built for every word to work.
    - **The limits stand:** a stub never writes a fact, and a clanker's own SQL only reads, on a copy or read-only: a store's
      facts are written by dalbo alone.

    Near: item 35 (the by-hand log), 60 (`dalbo wish`), 61 (`dalbo usage`), and `/dalbo`, which does this from the catalog now.

83. **Ids given out by one factory, under the store's lock.** devalbo, 2026-12-13: "we might need an ID generator/factory based on lock sometime soonish". Seen that day: a slice was planned in notes as
    slice-013 before it was added, and adding another first would have taken its number. Today `slice add` works out the next free id from what's stored, and two adds at once could give the same one.

    - **One place gives out ids,** for every kind that has a short one (slices, and later anything numbered), under `dalbo-store.lock`, the one writer's lock (slice-003a2c), so two can't take the same.
    - **A number can be reserved before what it's for is added,** so notes, a plan or a message can name it: `dalbo slice reserve --name "<name>"`, the reservation a row, given up if never used.
    - **Sliks' numbers too:** each sender's next, given out the same way, not counted from a folder.

    Near: slice-003a2a's ids (worked out once, carried); slice-012, sliks' numbers; item 43, the lock.

84. **A slice that only groups others starts its children on its target, unasked.** Seen by cl-albo1,
    2026-12-14, starting slice-013a: slice-013 groups 013a and 013b and has no branch, so `slice
    start` refused, `ONTO_INVALID: slice-013 has no start recorded`, and took `--onto main` by
    hand. A parent with no start, at the top, has `main` as its children's target; under a started
    slice, its branch. dalbo works that out and says so, leaving `--onto` for the rare other case.
    (82 and 83 came to `main` with slice-003a2; this was 82 until then, cl-albo1 msg 199.)
85. **An `llms.txt` for the agents that crawl the project, by hand now, rendered by dalbo later.** devalbo,
    2026-12-14: "we probably need an llms file for clankers who crawl our site/project"; asked where, "This repo"
    (over devalbo.com's site too, or the site alone), and how, "By hand now, rendered later" (over rendered by dalbo
    only, or by hand only). `llms.txt` at the repo's root, as llmstxt.org has it: what dalbo is, a line, then the
    docs worth reading, linked (the README, AGENTS.md, the backlog, the slice lifecycle, the guide, the packages).
    Written by cl-albo1, kept with each slice's docs until dalbo renders it from the system of record, as slice-003a3
    renders the slices' pages, so it can't go stale. devalbo.com's own is for later, asked again then.
86. **No `node:*` in the core's commands.** Found by cl-vk7, 2026-12-14, building slice-013a's part 4 (its msg 94):
    `src/commands/` still imports `node:path` in `nodeVersion`, `storeAccess`, `sliceStartChecks`, `repoRoot`,
    `sliceStartAgain` and `slicePlan`, and `cli/factsCli` too, from before slice-013a, against "dalbo will run in
    browsers" (devalbo, 2026-12-12: "i want this to be able to run in browsers eventually, so don't want to rely on node
    only libraries"). Each moved to string paths in the core, or behind a port in `src/adapters/`, and the lint made to
    refuse `node:*` outside the adapters and Node's stores, so it can't come back.
87. ~~**The size limits written and checked here.**~~ **Closed by slice-017** (2026-12-15): the limits typed in
    `packages/limits`, read by `oxlint.config.ts`, folders held by the `sizes` ratchet, looser overrides by `limits`. Found 2026-12-14 (cl-vk7's msg 96, cl-rv1's msg 97, asked for the
    guide's getting-started page): 50 lines a function and 300 a file are oxlint's defaults, turned on by
    `.oxlintrc.json`'s `"pedantic": "error"` and written nowhere, so an upgrade could move them unseen; 12 entries a
    folder is bfg-mono-repo's code-style rule 49, kept here by hand with no check, and `src/commands/` holds 19. The
    numbers put in `.oxlintrc.json` as options, and a folder count checked by `pnpm check`, bfg's ratchet
    (`tooling/scripts/src/ratchets/folderSizes/`) the model, today's folders over it named and held from growing.
88. **Closed by slice-022a, 2026-12-29:** as the item says. **`init.test.ts`'s V9 flakes.** Seen by cl-rv1, 2026-12-14 (its msg 97): V9, two `init`s at once (slice-003a2c),
    failed one `pnpm check` (`dalbo: nothing changed` not among the last lines), then once in six alone, then not in ten
    more; its output not caught. Found, its cause named, and fixed, as V15's was (`4d0ca11`). Failed again in cl-vk7's whole check at slice-013a's `348a26f`
    (its msg 102: `expected [ …(2) ] to include 'dalbo: nothing changed'`), passing next; the assertion cuts what the two
    `init`s printed, so first make it print both on failure, then find the cause. **Done:** the cause was found in
    slice-022a (its A16): the repo's name was written after `init` let its lock go, so two could each write one; now both
    are written under one hold. slice-031a has every failure of it print both runs.
89. **Closed by slices 023c and 047c, 2026-12-29:** `pnpm dead-code`, and `tests-load`. **A check for what nothing reaches: dead code, and tests no run takes in.** From slice-014's retro (cl-rv1's note,
    its msg 99: a test file outside the three folders ran in no run at all, found only because it tried one), and
    devalbo, 2026-12-14, of the proposal to check a move leaves nothing unseen: "i think this might be a dead code
    check?". A check in `pnpm check` that names each source file nothing imports and each test file no run collects,
    and fails on one not approved. Its tool (knip, say) asked of devalbo with its exact version first (AGENTS.md).
90. **Closed by slice-040, 2026-12-29:** `switched-off-checks` takes coverage's comments. **`v8 ignore` comments refused.** A rider of slice-014 (cl-rp1's landing review), put on the backlog by its retro
    (merging.md 5.3, devalbo 2026-12-14: "retro is what gets them onto backlog"): a `/* v8 ignore */` comment leaves
    code out of coverage without `coverage-exclusions.approved.json`; the exclusions check refuses one.
91. **`vitest` named in each package that runs it.** A rider of slice-014 (cl-rp1's): the preset reaches `vitest` only
    through the root's dependencies; each package that runs it names it.
92. **slice-003a2c's four riders.** Put on the backlog by its retro (cl-rv1's 1 to 3, and step 8's): Ctrl-D at `init`'s
    question prints Node's stack, not dalbo's words; a refusal in a terminal of zero columns; AGENT_CONDUCT.md §3's start
    command, out of step with AGENTS.md's; a relay address given without its trailing `/` crashes `slice add`. Each a
    fix, small; a slice of fixes, or each with the slice that next touches its file.
93. **The repo interface, its implementers the levels of trust.** devalbo, 2026-12-14, asked what a `dalbo cmd` block
    should do with git forms that discard work (`branch -D`, `worktree remove --force`, `switch --discard-changes`,
    `--output`; slice-013a's landing, cl-ops1's gap 9): "do we have a "git interface" that is literally the console
    telling me what commands to run? that could be used as a "git mode" that goes into a low trust production
    envrionmnt", then "this should be a generic "repo interface" such that when i'm cool with clankers using git
    commands, we just change what's behind the interface (might need a way to confirm that a command has been
    completed to complement it)... so evolvability/trust model progresses through increased implementations, which
    represent trust levels in the systme itself". Every write to the repo, `dalbo cmd`'s git lines among them, through
    one interface (dalbo's `Code` port grown to the repo's whole); its implementers the trust levels: **by hand**,
    printing the commands, then confirming each was done by reading back what it changed (a `confirm` step, refused
    till it has); **run**, running them. The level a store's config names, a low-trust place pinning by hand; callers
    never change with it. The user guide's principles, "Trust grows by implementations behind one interface".
94. **Closed by slice-012b, 2026-12-29:** it took them. **slice-013a's riders.** Put on the backlog by its retro (cl-vk7, its owner, msg 105, 2026-12-14; `slices/slice-013a/retro.md` on `records`): a run killed mid-drain strands every author's pending rows in `.draining-`, not its own alone (cl-rv1); `usage` counts a block's git lines under "(not a command)", with the usage errors (cl-rv1); a `cd` to a file passes `cmd`'s check (cl-rp1's finding 5). Each a fix, small, in `src/recording/` and `src/commands/cmd/`; cl-vk7's to build as a slice of fixes whenever given. The fourth rider, what a block may do (Design 12's list), is item 93's.
95. **Spike: substores, what a store is for.** devalbo, 2026-12-14: "maybe we should have the concept of store types as well... we
    have a default "system of record" store, but there could be a "messages" substore which is kept differently than a
    "documents" store... let's not box ourselves out of that as we do this design, and put the concept in a slice for a future
    spike/investigation"; then "part of the spike will be evaluating what potential substores we have already"; and of its
    place, "substore spike is for later". `StoreType` and `SubstorePurpose` (devalbo: "maybe we really want SubstorePurpose?").
    The guide's concepts, "Substore". _Needs first:_ nothing; not before slice-012.
96. **dalbo on a plain folder of documents, no repo, every change made by hand.** devalbo, 2026-12-14: "make sure that if there is
    never a repo, dalbo can still work on just a directory of documents where stuff is tracked but all done manually". Refused
    today, `ROOT_NOT_FOUND`. The guide's concepts, "A folder with no repo"; the style guide's "Git only behind its interface".
    _Needs first:_ item 93, the repo interface.
97. **Several repos, or contexts: short ids within one, qualified across, as references are.** devalbo, 2026-12-14: "if we can
    handle multiple repos, we might need to have a "single repo context" so that slices per repo stay distinguished with
    shorthand"; then "multiple repos is a "context management" UX type of problem especially when it comes to "referencability"... i think context management/whatever URL concept there is is going to be have to be based on comm/reference/substitution patterns"; "keep slice id/multiple repos or contexts in the backlog". A JSON store holding two repos'
    rows shares a page between their `slice-001`s (cl-vk7 msg 114). The guide's concepts, "Repo". _Needs first:_ a second repo
    using dalbo (bfg-mono-repo); item 27, references.
98. **Closed by slice-003a3, 2026-12-29:** `facts import --root`. **A JSON store made by `facts import`.** `facts import` takes a store's type (`DALBO_STORE`: `sqlite`, `evolu`, `parity`) and no
    root, so a zip can't become a JSON store; one is made by `init`, then filled with `facts copy` (slice-003a3, Design 6). Found by
    cl-rv1 at slice-003a3's reconciliation (its msg 107): IMPORT-01 to 03 are skipped in `features-json`, and `importRoundTrip`
    isn't over `json`. _Needs first:_ slice-003a3.
99. **Under `TEST_DALBO_STORE_DIR`, git is asked for the repo's name when `package.json` has none.** `repoOf` falls back to git
    there, though `ports.ts` says git is "never asked" under test. No test reaches it, since every test's workspace has a name;
    found by cl-rv1 running `init` in a scratch folder with no repo (its msg 107). Maintenance the tests cover once one does:
    no halves (planning.md, Exceptions). _Needs first:_ nothing; item 93's repo interface, if it comes first, holds it.

## Found while drawing subslices

- **Paths in facts relative to a shared place.** `sliceStarted`'s `from` keeps the plan file's
  absolute path on one machine, synced by Evolu (cl-albo1's review of slice-002a, R7). devalbo,
  2026-12-06: "yes, for now, although this means we might need some kind of relative but shared
  practice location (like a user or system wide app directory for storing this type of data)".
  Paths kept relative to a known root (the repo, or dalbo's data folder), with the root named.

- **A warning for landing a parent with an open subslice.** devalbo, 2026-12-05: "no, but it is
  probably bad form (maybe require an "are you sure" flag?)"; then, 2026-12-06: "B5 isn't a strict
  fail, but this is a warning/code/process smell; B6 is same". `slice set --state landed-on-main`
  on a parent whose head holds none of an open subslice's work, or an older head of it, goes ahead
  and warns, naming the open subslices and the commits not in.
- **Settling, and unsettled slices shown.** devalbo, 2026-12-06: "for some of these weird, illogical scenarios, for warning situations we might want to force user to set the state themselves (for both child and parent) to coax better adoption behavior or frustration to streamline tool intent/semantics"; agreed: "yes". For an odd case (work under a
  dropped parent, a parent dropped with subslices open, a parent's ending with subslices open),
  dalbo warns, infers nothing, and shows both slices as unsettled until both are set; `slices`
  lists what's unsettled, and each settling is a fact, counted to show where to streamline. See
  the scenarios page's "Settling".
- **Subslices to `main` by candidate run, and the parent kept in step.** devalbo, 2026-12-05: "i
  can imagine subslice going into main as candidate run... part of "art of maintenance" might be
  managing parent slices while this is possible/happening". dalbo would know a part that landed in
  `main` (by its candidate run), show a parent's branch that's behind `main`, and list a parent's
  parts as landed, open or parked. Comes with the candidate's gates (from the archive's store,
  below). The lifecycle doc's "Managing a parent while its parts land" has the by-hand version.
- **Infer what follows from decisions, from git and the facts, instead of recording it.**
  devalbo, 2026-12-05: "i think some of these items can be inferred vs directly recorded"; on
  squashing: "that should be a new branch anyway (e.g. slice-123-squashed which might be what
  actually goes to main)". Once slice-002 records a slice's commits by hash (its branch names as labels), dalbo reads them (a squashed
  one included) to show a slice merged into `main` or its parent, parts landed, a parent's branch
  behind `main`, and a parent's progress, and `slice set --state merged-…` is no longer needed.
  Which items are which: `docs/dalbo/subslice-scenarios.md`, table R.
- **Records about code kept in git, as refs and notes.** devalbo, 2026-12-06: "since git is more
  durable, i'm OK with leveraging it for these code tracking purposes". Handed-off heads pinned as
  refs, reviews and check results as notes on commits, a merge's record as a note on the merge
  commit; where a branch started read from its first commit's parent, nothing stored; pushed with
  the repo, dalbo checking that they are and reminding the maintainer when not; dalbo's
  store keeping the decisions and naming the hashes. Which, exactly: `docs/dalbo/subslice-scenarios.md`,
  R12 to R19 (to be answered).
- **Hand-off and review as facts about commits**, not slice states. devalbo, 2026-12-05: "state of
  branch or commit... a branch/commit can always be traced up to a slice". Goes with "reviews
  asked, findings and their resolution" below.

- **dalbo makes a slice's branch itself.** `slice start` (slice-002a) records the start and prints
  the git commands for the maintainer (devalbo, 2026-12-06: "have me do the git commits for now,
  and we can have dalbo take over as we progress"). Taken over, `Code`'s implementer writes the
  branch and its one commit with git's plumbing (`hash-object`, `mktree`, `commit-tree`,
  `update-ref`), without touching the checkout, `--switch` to move to it; the commit passes the
  hooks' rules for messages. Then `slices` has nothing to say about a branch not made.

- **Subslices prepped from their parent's plan.** devalbo, 2026-12-06: "i am ok if subslice plans get "auto-generated" after initial planning and subslices get auto prepped as well". Once a parent's plan is approved with its
  split, each part's plan is generated from it (the template, its title, the parent's design for
  it by reference, and its own record, story and closeout), and each part is added, started from
  the parent's branch and assigned, with no interview of its own. By hand (the coordinating
  clanker writes the plans, the maintainer runs the writes) until dalbo does it: a `slice split`,
  after `slice start` (slice-002a).

- **A parent's split changed by a subslice event, not by prose.** devalbo, 2026-12-08, on
  decisions put in before approval in slice-002: "that probably should have been a subslice
  event". By hand, adding decisions shifted the parts' ids: the ids are given in add order, so
  decisions became slice-002b, and the plan had to carry a note that its earlier "002b"
  (approval) and "002c" (roles) meant slice-002c and slice-002d. Changing a parent's split (adding
  a part, putting it before another, dropping or reordering one) becomes a fact recorded by dalbo.
  The fact gives the parent, the part, its place in the build order and why, in the giver's
  words. A parent's parts are then read from dalbo (`slices --parent`, in build order), and plans
  name parts by id. The plan only says why a part was added or moved, never which id now means
  what. Goes with "Subslices prepped from their parent's plan" above and with decisions
  (slice-002b): a split change is a decision of its own kind.

## Bringing back what slice-001 left in the archive

Each its own slice, roughly in this order: profiles and areas; agent state; `slice link`,
`slice place`, `roadmap` and `next`; parity between the stores (which store is read, `facts
compare` as a check, byte-identical `facts export`, `facts copy`, SQLite keeping slot locking); the
rest of the archive (hand-offs, reviews, beliefs, slots, runs, smells, reports).

On parity, devalbo, 2026-12-05: "i want parity between both stores"; "we should be able to export
both DBs by content and they should be byte-wise identical". A difference **fails**, `facts
compare` **joins the checks**, every write **needs an author**, and SQLite keeps slot locking ("if
there was a race with different outcome, query would reveal this"). Writing to both stores is
already in (slice-001).

## From the archive's store

Slices the archive's store held, not yet in the new one. The plans named are the archive's.

| Item                                                                                                                                                                                                                                                                                                                       | Plan, in `archive/dalbo/docs/design/` | Part of                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------------------------- |
| suggestions and questions as facts: proposed, approved or rejected by the maintainer                                                                                                                                                                                                                                       |                                       |                                  |
| reviews asked, findings and their resolution (016 phase 2, 020 step 1)                                                                                                                                                                                                                                                     | `016-bfg-workflow.md`                 |                                  |
| owner code reviews of a build at an exact head, each owner covering their area; an approval carried across a re-pin only where nothing its reviewer read changed; a changes-asked held across re-pins (bfg's slice-390 core and slice-414, asked by clanker-c7 for slice-402; devalbo, 2026-12-09: "Own slice, after 002") |                                       |                                  |
| the candidate's gates and record (020 step 2); one merge train: every ready branch rides the next candidate, a minor failure fixed on it (bfg's splitting and landing doc; devalbo, 2026-12-07: "all")                                                                                                                     | `020-slice-management.md`             |                                  |
| named candidates and retry (020 step 3)                                                                                                                                                                                                                                                                                    |                                       |                                  |
| the load lock, then focus (020 step 4)                                                                                                                                                                                                                                                                                     |                                       |                                  |
| the status file and the live page (020 step 5)                                                                                                                                                                                                                                                                             |                                       |                                  |
| test failures on record, flakes classified (017)                                                                                                                                                                                                                                                                           | `017-test-failures-and-flakes.md`     |                                  |
| installable from GitHub at a pinned ref, built at install; npm later (019)                                                                                                                                                                                                                                                 | `019-own-repo-npm-codemods.md`        |                                  |
| bfg's 15 general codemods as packages/codemods (019)                                                                                                                                                                                                                                                                       |                                       |                                  |
| the closed-sets schema walk, as a dalbo check                                                                                                                                                                                                                                                                              |                                       | branded types, strongly enforced |
| the closed-sets lint rules (needs @oxlint/plugins)                                                                                                                                                                                                                                                                         |                                       | branded types, strongly enforced |
| a set written out in full twice, refused (needs oxc-parser)                                                                                                                                                                                                                                                                |                                       | branded types, strongly enforced |
| every write says what it recorded, from the stored fact; --json on writes                                                                                                                                                                                                                                                  |                                       |                                  |

Notes devalbo gave them in the archive's store:

- **Installable from GitHub:** "let's not worry about publishing to npm yet, but be installable
  from github; (a), built at install, for now; it should also be installable from local (file:,
  beside link:); skills linked through node_modules/dalbo, the same however it's installed".
- **The command log comes first:** before "every write says what it recorded" and "suggestions and
  questions as facts".

Done in slice-001, so not carried over: `packages/brands` from bfg's brands (as `dalbo-brands`, "no
casts, by zod's own brand type"); dalbo's schemas typed, every string a brand; slice ids
alternating a number and a letter ("i only want new slice ID pattern/shape").

## Suggested, not decided

- **Role souls, beside the clankers'.** devalbo, 2026-12-14: "we might need role souls at some
  point, not necessarily individual clankers". What's the role's (the builder's, the verifier's,
  the reconciler's, the scribe's) written once, and a clanker's soul holding only what's its own and
  which roles it takes. Seen the same day: the builder's and the verifier's duty to shape a design's
  contracts and test access was written into both cl-vk7's and cl-rv1's souls, the same line twice;
  and the guide's `processes/roles.md` already names the roles. Would change how a session is
  started (item 80, `dalbo agent start`), and a second builder would need no copied soul.
- **Testing devalbo's theory: cheaper detection against cheaper deception.** Far down the road.
  devalbo, 2026-12-10: "as costs decrease, hopefully \"secret planning against stated
  objectives\" becomes easier to detect/harder to pull off"; then "doing tests would be
  interesting and should be a very \"down the road\" kind of slice". Experiments in which some
  agents plan against a stated objective in secret (reworked skeins, consistent cover) while
  others observe, at varying costs of processing, communication and recording, measuring how soon
  deviation is detected and by whom. Needs observations (slice-006), `dalbo audit` (item 23) and
  a public, recordable event system for sliks (item 25). The user guide's principles,
  "Susfactor".
- **Agent sessions in the record.** devalbo, 2026-12-10: "i really hope this whole thread gets
  recorded, because it's interesting how the prompts trigger the messages, which trigger more
  prompts, which ultimately are rational and explainable". A clanker's session (the prompts and
  what each drew) kept with the record, as a skein is, so a decision can be traced to the
  exchange that produced it. Open: what's kept (whole transcripts hold tool output and personal
  details), where, and who may read it. The user guide's principles, "How these principles were
  found".
- **An agent's identity when its soul is cloned.** devalbo, 2026-12-10: "since clanker agents with
  souls can be cloned and have different histories, we have to resolve this identity management
  at some point, but not for a while... we handle this now by each user in a repo (and kind of
  assuming one repo per user) being trusted to only run one instance of an agent at a time". The
  user guide's principles, "Harmony, not consensus".
- **Smell and lint thresholds set in a repo's config.** devalbo, 2026-12-13: "at some point, some of
  the smell and lint thresholds should be repo config level, but not yet". What counts as a smell,
  or a lint failure, at which size or count, set per repo rather than fixed in dalbo or its lint
  presets; dalbo's own values the defaults. Not yet: which thresholds, and where a repo keeps
  them, wait on smells (item 62), the linters' baseline (slice-010) and a repo's contract
  (item 70).
- **Commit messages start with the slice id** (`slice-NNN <what it did>`), as bfg's do, so git
  keeps which slice each commit belongs to after branches are gone. This repo's commits do so
  already, by habit.
- **Rebuilding slice records from branches and commits**, if the store were lost: "branches hold
  slice content and code" (devalbo, 2026-12-05).
- **The store's state exported and kept in git**, lined up with the slice branches: "in theory, we
  should be able to export state of dalbo DB and record in git to keep aligned with slice
  branches... not sure how that'll play out yet" (devalbo, 2026-12-05). Open: what a branch's
  export holds, and how two branches' exports merge.
- **`DALBO_STORE`**, a shell setting for which store to read, beside `DALBO_AUTHOR`, only if asked.
- **dalbo knowing who the maintainer is**, for approvals; until roles are enforced, `devalbo` is
  an author like any other.
- **Renaming a slice**: `slice add` no longer renames by adding again, so a rename would need its
  own command, if wanted.
