# dalbo's concepts, in full

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code. Git records what
changed; dalbo records why, by what process, and who decided.

**devalbo's words** for what was decided on 2026-12-09 and 2026-12-10 are in
[the session's transcript](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/transcript.md),
not repeated here; earlier decisions keep their quotes.

Why dalbo keeps the record the way it does (history never edited, mistakes forgiven, trust, two-way
doors, susfactor, each agent's identity kept) is in [the principles](principles.md): how the group
works, not what dalbo keeps.

Every concept dalbo has or is to have, written as completely as is known, before the code holds it. Each says what it is,
how it relates to the others, and where it stands: **built** (in dalbo now), **by hand** (done by
people and clankers, the way dalbo is to do it), or **designed** (written down, waiting for its
slice). When a slice builds one, it changes its entry here in the same commit.

**Every command's noun is a concept here, by the same name**: `slice`, `candidate`,
`handoff`, `review`, `runs` (a check run, made by `check`), `facts`. A slice that adds a command adds its concept
first.

**A word that would drift gets a coined name**: where the plain word
already means something else in git or chat, the concept gets a word of its own, easy to say and
unlike any other here: [slik and skein](#slik-and-skein), and in the principles,
[susfactor](principles.md#susfactor).

Kept by cl-albo1, the user guide's documenter; reviewed by devalbo.

How they fit together:

```mermaid
flowchart TD
  agent -->|owns, writes| slice
  slice -->|has subslices| slice
  workflow -->|its states and moves| slice
  slice -->|plan parts, approved| plan
  slice -->|answers| decision
  slice -->|branch at a head| handoff["handoff"]
  checkrun["check run"] -->|the check at the head| handoff
  handoff -->|verdicts| review
  handoff -->|approved, carried in| candidate["merge candidate"]
  checkrun -->|its full check| candidate
  candidate -->|fast-forwarded to| landing["landing on main<br/>or the parent"]
  landing -->|moves to landed| slice
```

Every one of them is written to [the stores](stores.md); [the commands](commands.md) read and write them.

## The major concepts

A few major things a repo has that dalbo tracks and updates.

### Slice

A piece of work: an id dalbo gives (`slice-002`), a name, an owner and a state. A branch,
`slice-NNN-<name>`, is started when the slice is initiated. A slice, or a subslice, lands on
`main` or its parent's branch through merge candidates. Its documents (notes, plans, story) are in
`slices/<slice>/` on its branch; what's recorded about it from outside is on `records`.
**Built:** `slice add`, `assign`, `set`, `slices`. **Designed:** `slice start`, which records its
workflow and plan and makes its branch (slice-002a).

**A slice's kind** says what its verification is about, so it's said in its design, first (devalbo, 2026-12-21: "i guess the "type" of slice needs to be spelled out... for migration, verification is more about data integrity and portability than was a specific feature implemented correctly (because migrating the data IS the feature)"):

- **feature:** a behaviour that wasn't there; verified by whether it does what the design says, case by case.
- **migration:** data moved from one form to another, the move being the feature; verified by the data's integrity
  (every item accounted for, from the old form to the new and back, the counts agreeing, nothing written twice) and its
  portability (the new form readable by what reads it, on every store).
- **maintenance:** the code or its tools kept up (versions, Node, a split file; slice-029, 030); verified by nothing
  changing that shouldn't: the checks as before, and what moved still found.
- **spike:** finding something out (below); its result a finding, not a verification.

A kind not here is named when a slice first needs it, and added here. dalbo doesn't record it yet (item 192).

A **spike** is a slice whose aim is to find something out, for a question that can't be settled
on paper. Its result is a finding, written in its notes and, where it helps, code that runs to
show it; what's worth keeping comes in later through slices of its own. A spike may land only its
documents, or nothing but its finding on `records`. **Its code is held to practicality, not purity** (devalbo,
2026-12-14: "spikes are for the practicality over purity thing"): since it never lands as it is, the style guide's rules
needn't hold in it, **and its branch needn't pass `pnpm check`; anything folded into `main` does** (devalbo, 2026-12-14: "spikes don't have to pass checks, but anything folded into main will"): the slices that bring its finding in hold every rule ([style guide](style-guide.md#why-the-principles-behind-the-rules)).
**Basic discoveries are made in forks** (devalbo, 2026-12-14: "forks are where the "basic discoveries" should happen, but multiple forks need a clean/shared starting point to be able to support least effort convergence"). A **fork** is a branch made to try one way, quick and unpolished, by one clanker or several at once, **off whatever it's to be compared against:** `main`, a spike's branch, a slice's, wherever (devalbo: "forks are branches off of main, spike, wherever"). **Forks that are to be compared start from one clean, shared point:** one commit, holding the question, what's to be measured and how, and nothing else, made before the first fork. So each fork's diff from it is that way alone, the forks are compared side by side against the same base, and bringing them together, or keeping one, costs least. A fork made from another fork, or from a dirty tree, can't be compared that way. The same rule as the reconciliation's branch, made where planning was done ([planning](processes/planning.md#3-brought-together) 3). A fork is held to the checks of whatever it's folded into: none, kept only as a finding; all of them, folded into `main`. **By hand:** named `spike: <question>`;
**designed:** a workflow of its own in `workflows.json`, ending in a finding rather than a landing.

A slice can be **blocked by** another, or by a backlog item: it **needs** that one landed first.
The other way, it's **blocking** them, **needed by** them. Each word is a property of the slice it's
said of, as on GitHub and Jira: 002a3 is blocked by 002a1; 002a1 is blocking 002a3. An order can
change, but a dependency can't be skipped (devalbo, 2026-12-10: "roadmaps can be adjusted, but
dependencies have to be fulfilled... that's just the reality"). **By hand:** written in plans and
in [the roadmap](../dalbo/system-of-record/roadmap.md)'s "Needs first", and answered through `/dalbo slice blockedby`;
**designed:** `slice link --blockedby`, `slice blockedby`, `blocking`, `needs`, `neededby`, and the
same words as `slices` filters (backlog item 36).

**Why a slice can't start: a slice it needs, or a blocker** (devalbo, 2026-12-15: "we should keep track of "why a slice
can't start" and my theory is there's either a subslice or a "blocker", which is something to monitor or to be triggered").

- **A slice:** one it needs landed first, a subslice or another, as above.
- **A blocker:** anything else it waits on, of two kinds:
  - **to be triggered,** ended by something from outside the clanker: an upstream issue fixed (`upstream.md`), a
    dependency's release, a slice landing, a message, devalbo's answer, a date (devalbo, 2026-12-23, of an outside bug
    getting fixed: "i'd call that a trigger becaues it comes from some "external to the clanker" action");
  - **to monitor,** a condition with no event to say it holds, so a clanker looks till it does: the machine quiet, a count
    gone down.
  - **Monitoring is the clanker's act, and a trigger is what it may be waiting for.** Where nothing tells dalbo of a
    trigger, somebody still has to look, and it's a trigger all the same.
- **Each says how it's known cleared,** so whoever looks can tell, and a trigger can one day clear it by itself.
- **Recorded as soon as it's known** ("whenever we start a slice or planning via interview, we should try to track it
  ASAP"): asked in the interview and at `slice start`, written in the plan's "Waits on", and the roadmap's "Needs first" with
  it. By hand until the slice that builds it (backlog item 105, beside item 36's links).

**The critical path: the steps left to the top of the order landing, and who holds the next** (devalbo, 2026-12-15, after
cl-albo1 named who needed a nudge: "tracking critical path is a good idea at each step/phase... making notes of that as
stuff launches would be good color to add to a handoff/phase launch"). Worked out from what's recorded, in four:

1. **The target:** the first slice in the roadmap's order.
2. **Its steps left,** in its process's order: for a landing, [merging](processes/merging.md)'s hand-off, reviews,
   checkpoint, candidate and land; earlier, planning's.
3. **Who holds each,** from the latest messages, the slice's row and its `landing.md`.
4. **Each agent sorted:** **on the path,** holding the next step; **waiting on it,** its next step after one on the path;
   **in parallel,** work of its own that the path doesn't wait on.

Said at each hand-off and each phase's launch (practice P14), and in the roadmap's "Blockers now", so whoever reads it
knows whom the work is waiting on, and who can go on. By hand until the slice that builds item 105's blockers can compute
it, which item 117 asks.

### Where work stands, and the backlog

Three questions about any piece of work, each answered apart (devalbo, 2026-12-15, asked "are backlog and unplanned
synonymous?", then of these: "i like your definition of backlog - let's can that somewhere"):

| Question                  | Answers                              | Kept in                                |
| ------------------------- | ------------------------------------ | -------------------------------------- |
| Is it wanted?             | yes; or dropped, with why            | the backlog, or the slice's state      |
| How far is its design?    | none, drafted, approved              | its plan's State line                  |
| Is it ordered, or moving? | unordered, ordered, underway, landed | the roadmap's order; the slice's state |

**The backlog is what's wanted and not yet underway, whatever its design.** So "unplanned" isn't its other name: a slice
with an approved plan and no work begun (slice-016a, 2026-12-15) is in the backlog, and a dropped idea is unplanned and not.
**Underway** is `building`, or a state past a workflow's start once slice-003a2b's states are in; `planned` is ordered,
not begun (the dailies' part 17).

- **Picked up from the backlog with a plan already written, the plan is refreshed first** (devalbo: "if it's planned but
  in backlog, the first thing to do is refresh the plan to make sure it's up to date since it was written"): every note,
  decision and landing since it was approved swept, what's changed under it said, and taken in or left with why, before its
  implementation and verification are written ([planning](processes/planning.md) 2; the slice owner's sweep, [roles](processes/roles.md#slice-owner)).
- **The slice state `backlog` mixes two of the questions:** it says parked, a state of the work, where what's meant is
  wanted and not moving. Kept as it is until slice-003a2b's workflows file is next changed.
- **Its shape to come, not decided:** an item might be a label, `backlog`, put where it came up (a finding, a retro's
  proposal, a message), the list a [view](#view) of everything labelled so, and an item's state following from its facts:
  open, its slice's, or settled with why. It waits on messages as facts (slice-012c to 012e); slice-019 moves the backlog
  to `records` as a file meanwhile.

### Subslice

A slice under a slice: `slice-002a` under `slice-002`, `slice-002a3` under `slice-002a` (letters
under numbers, numbers under letters). It's built on a branch made from its parent's and lands on
its parent's branch through a candidate; its parent lands on `main`. Its id comes from its parent's
next child. **Built** (as `--parent`; dalbo's output still says `part of`, backlog item 20). When subslices
run in parallel, what they share is committed on the parent first ([P13](practices.md)).

**A purpose subslice** is a subslice made for one kind of work on its parent: its implementation,
or its verification ([planning](processes/planning.md), step 2), one plan part's file each. Its id
is its parent's, a dot, and the purpose: `slice-003a1.implementation`, `slice-003a1.verification`; and, from 2026-12-13, `<slice>.reconciliation`, the planner's, where the two are
brought together and which alone is merged into the slice;
the purposes a closed set, named as the plan parts and their files are (devalbo, 2026-12-12, of
`steps`: "too similar to step files from gherkin for my comfort", and of formats.md's `-plan`
suffix, redundant inside `plans/`; "implementation / verification"). The dot kept (devalbo: "i
think we need . since these IDs might be in URLs someday": a `+` reads as a space in a URL's
query). **Bounded by its purpose, not its depth** (devalbo, 2026-12-12: "for the subslices, these
are "for purpose", so in theory, should be the terminal leaves in the slice tree... how about a
modified id format"; then "also, if the work got split up, it's at least bounded by the purpose of
the "for purpose" slice"): it may be split, its children inheriting its purpose, ids continuing
below it, letter and number alternating (`slice-003a1.verification.a`,
`slice-003a1.verification.a1`), and nothing under it of another kind; a split can divide the work,
never change the parent's approved design, and is proposed by its owner and approved by the
maintainer. Its branch is its id, a dot being legal in a git branch name, with no short name: the
purpose is the name. **Designed** for 003a2's format release, since the id is in every fact's
schema (`slices/slice-003a/notes.md`); **by hand** until then, the branches made by the maintainer
with no slice facts, each logged in [by-hand.md](../dalbo/system-of-record/by-hand.md) with its id,
parent, branch, base commit and owner, and **recorded by the maintainer at 003a2's release** from
that line (devalbo: "At the release"); first for slice-003a1.

### Branch, its kind and its content

What a branch is for is its **kind**: the evaluation, made when the branch is first seen, of what
course it should run. What it changes is its
**content**, docs only or code, worked out from its files, apart from its kind (devalbo, asked:
"No: kind by name, content apart").

**Classified by rules,** a repo's own, in `dalbo/branches.json` on `main` ("A repo's own file,
like workflows"): tried in order on the branch's name, the first that matches giving its kind; the
last matches anything, **unclassified**. Applying them is mechanical, so a kind is always
computable, and cached once worked out. This repo's rules, the default:

| Kind         | Its rule (on the name)                      | Who commits                   | How it reaches its target                             | Reviewed     |
| ------------ | ------------------------------------------- | ----------------------------- | ----------------------------------------------------- | ------------ |
| main         | `main`                                      | no one directly               | the target of landings                                | —            |
| records      | `records`                                   | devalbo                       | archived into `main`, a plain merge                   | no           |
| candidate    | `candidate/<target>/<date>-<n>-attempt-<k>` | dalbo, once; no commits after | fast-forwarded to by `candidate land`                 | by its check |
| squashed     | `slice-NNN…-<name>-squashed`                | devalbo                       | as its slice                                          | as its slice |
| slice        | `slice-NNN…-<name>`                         | its owner                     | handoff, candidate, landing                           | yes          |
| unclassified | anything else                               | anyone, in their own worktree | none: dalbo won't hand it off or land it, and says so | no           |

The last kind is **unclassified**, a state, not a verdict (devalbo: "not unclassifiable, per se,
but unclassified at the moment"): a new rule, or a rename, classifies it, and its kind is worked
out again. An unclassified branch isn't an error: it's work dalbo can't place yet (a scratch branch, a name
mistyped), refused by `handoff` and `candidate build`, and named by the dailies and `dalbo audit`
until it's renamed or deleted.

A branch's **content** is **docs only** when every file it changes, against its target, is
Markdown that feeds no test; anything else is **code** (`docs/dalbo/slice-lifecycle.md` and
`docs/dalbo/features/` feed tests, so they count as code). A slice can start as docs and become
code. Its content is **always computable** from the files, and **cached optimistically**: what
was last worked out for the branch is used without working it out again, so the sender doesn't
wait on it. If the cache was wrong (a docs-only check run on a branch that now has code), the
check run may fail, and that's accepted; the content is worked out again and the cache updated.
The candidate's full check never uses the cache. It decides
which checks the sender runs ([P6](practices.md)).
**By hand;** **designed:** dalbo telling the kind from the name (refusing a commit on a candidate
branch, a handoff from `records`) and the content from the files (backlog item 26).

### (Merge) candidate

A target branch's proposed next commit: the approved branches merged together on a branch of its
own, `candidate/<target>/<date>-<n>-attempt-<k>`, checked as a whole in stages
(`merge-built`, `dependencies-installed`, `full-check-run`, `records-archived`). It ends ready to
land, failed at a stage, or abandoned; a retry is a new attempt. The candidate branch takes no
commits and isn't sure to be kept: its recorded hash is the truth. **By hand** (`merging.md`);
**designed:** `dalbo candidate build`, `show`, `list`, `retry`, `abandon` (slice-003c).

**A candidate run is estimated before it starts,** and its estimate kept beside the time it took, to be evaluated later; how it's worked out is the builder's (devalbo, 2026-12-13: "no requirement on how you come up with it, only that you give one and know that it'll be evaluated/reviewed"). **Designed:** slice-003c (its notes). **By hand:** every clanker, for the named check runs alone, in its own file of [check estimates](../dalbo/system-of-record/check-estimates/README.md) (devalbo, 2026-12-22).

### Landing

Fast-forwarding the target (`main`, or a parent's branch) to a candidate that passed, or refusing,
changing nothing: if the candidate didn't pass, or the target moved since it was built. The
target only ever moves to a commit checked as a whole. **By hand;** **designed:**
`dalbo candidate land`, `candidateLanded` (slice-003c).

### Plan, and its parts

A slice's written intent, in parts by its workflow. A **three-part** slice has a **design
contract** (what it decides, approved first, by any peer but its author), then an **implementation
plan** and a **verification plan**, written by different hands, each approving the other's. A
**small** slice has one **small-slice plan**, approved by a peer who didn't write it. Every plan
has a **definition of done**, one line at least, agreed by the user before the design starts ([planning](processes/planning.md#0-the-idea) 0); approval
is refused while it's empty. Each part is a file on the slice's branch, approved at its blob (the
exact version read); a change after approval asks for it again. Every part approved, the slice is
**ready**, in a queue: any peer **picks it up** and builds it, the approver included. A slice's **notes** state its **acceptance criteria**, numbered, and its
verification plan (or small-slice plan) maps each to the scenario or check that holds it
([P11](practices.md)); a plan shows every new command's full usage before building
([P12](practices.md)). **By hand** (templates on `records`); **designed:** `planPart`,
`planApproved` (slice-002, the record formats).

### Handoff

A slice's branch offered for review at a pinned commit (its head), with its risk, the check run
that checked it, and what to expect when it's run: in words with its rationale to start, later as
scenarios to run ([principles](principles.md#diffuse-whats-found-by-running-it-not-by-describing-it)). A new head is a new handoff.
Handoffs are what let a slice's branch join a merge candidate and be merged into `main`, or a
parent slice's branch. **By hand** (`landing.md` on `records`); **designed:**
`dalbo handoff`, `handoffs` (slice-003b).

### View

What a command shows, worked out from the facts: every slice as it stands now, what waits on whom, a finding's whole story
(devalbo, 2026-12-13: "we might want views of these at some point, especially for more specialized commands"). A view
holds nothing of its own, so it can be changed, dropped or made again at any time, with no migration and no fact touched.

- **Counts are views,** never fields: a count kept beside what it counts can disagree with it (devalbo, 2026-12-13: "i think having a
  count is a smell... counts should be inferrable generally").
- **Said once, for every store.** A view is a question over facts, with one answer whichever store is asked. A store may
  answer it its own quick way, SQLite with a view of its own, as long as the answer is the same.
- **Where they come from:** a question asked by hand more than once. The notes a command's stub asks for, the query among
  them, are the first draft of its view.

- **The roadmap is the first one built** (slice-039). A view that isn't built, or a column nothing fills yet, says so and names the slice or item that
  brings it; it's never left blank.

- **Named, built-in reads** (devalbo, 2026-12-15, "so maybe i want the concept of dalbo "views"", then "Named, built-in
  reads (Recommended)"): a view is one dalbo ships, `dalbo view <name>`, each answering one question from named facts, and
  the same view printed in a terminal or written as a page where a store renders pages (slice-003a3's `slice.md` and
  `slices.md` are views written so). Not a repo's or a person's own queries, yet.
- **Plain by default, for a clanker; what helps a person is a flag** (devalbo, 2026-12-23: "we should probably make command/views clanker friendly by default (assuming they don't care about formatting/info density like people)... so i'd be OK with --show-grid being required since I anticipate clankers giving me command lines anyway"): nothing drawn, nothing cut. A clanker giving devalbo a view's command line puts the flag in, as `dalbo view roadmap plan --show-grid`. Ultimately a setting, by workspace or config (devalbo, the same day; backlog item 243).
- **A view is a query function, and what shows it a renderer** (devalbo, 2026-12-20: "there should be a higher level
  "query function" concept, maybe, whose inputs can be processed both by CLI rendering and pages data/output (not raw
  HTML, but as structure to be consumed)"): its params in (a slice, an agent, a time), a structure out, typed, never
  text; the terminal's renderer, a page's template, and later the web frontend (item 28) each take the same structure.
  So a read command and a rendered page are one query function shown two ways, and a path names it as a route does
  (item 158: read commands and pages as routes of one router). The structure is what's tested; a renderer is tested
  against the structure, never the facts. **Built first for the pages** (slice-012c's branch, Design 2: each page kind a
  query function and its template); for read commands and as routes, with item 158.
- **Views of interest: a view for each kind of question asked** (devalbo, 2026-12-20: "with the views plugin, it might
  be good to identify "views of interest" to answer particular types of queries based on user interest/intent"): which
  views to build is found from the questions people actually ask, grouped by what they want to know (where the work
  stands, what waits on me, how a decision came about), each offered by that intent (item 101; slice-021).
- **`status` is the first view made on purpose,** computed from the slices alone to start (devalbo, 2026-12-15: "i think i'd
  rather compute it from slice status info to start"): each agent from the slices and purpose subslices it owns, by state. So the slices' state and owner facts have to be kept as the work moves, or the view says what was, not what is.
  **Built first for its messages** (slice-012e; devalbo, 2026-12-21: "can we build stub for non message parts of
  status?"), and since slice-046c the same as **`dalbo view clankers`:** whom to poll, each clanker's last poll, its messages
  unread, its last command and the slice it last wrote about. What's owed is `dalbo sliks owed`'s. `inbox --unread` and
  `sliks` give the messages by agent and by message.
- **What's rendered by hand until then:** cl-ops1's `board.md` becomes the status view and is retired once it's built
  (devalbo: "Board only"); the roadmap's order stays hand-kept, a judgment, not facts.

**Built,** without the name: `dalbo slices`, the latest of each slice's facts; the JSON store's pages;
`inbox --unread` and `sliks` (slice-012e). **By name,** `dalbo view <name>`: `roadmap` (slice-039), `conflicts` (slice-048),
`questions` (slice-046b) and `clankers` (slice-046c). **Designed:** item 101,
views named and listed, each with its test, `status` first. **To find out:** item 102, a spike on views as Datalog-style rules over the
facts (devalbo, 2026-12-15: "this might be a good place for a prolog-like intgration").

### Doc, and blob store

**A doc** is a text dalbo's facts are about: a plan, a workflows file, a review (devalbo, 2026-12-13: "we might want the
concepts of "docs" or "blob stores" for things like PlanPath"). It has two things, and neither says it's a file:

- **a location,** where a person or dalbo finds it now, which can change. It's a URI: on its own, as
  `docs/dalbo/plans/x.md`, it's relative to the repo; in full, as `s3://bucket/plans/x.md` or `https://…`, it's
  anywhere (devalbo, 2026-12-13: "you're assuming file system all the time instead of considering maybe a service like S3 could be an option"). Never one with a credential in it, as a signed link has.
- **a blob,** the hash of its exact text, which can't change. It's git's way of hashing a text, which anything can work out
  from the text alone, with no git there.

A fact that judges a doc names its blob, so whatever the location gives can be checked against what was judged.

**A blob store** is wherever a blob's text can be had again by its hash: git today, as a doc committed once can be read back
for good; a bucket or a service as well as a folder, as long as it's asked by hash and what it gives is checked. dalbo's
facts never hold the text. **Designed:** the location and the blob in the facts. **An idea, with no slice:** a blob store
other than git, named in the store's config beside the stores, and reached through a port of its own, never the file
system's.

### Repo

The git repo a fact is about. Every fact that isn't about another fact names one, so one store can hold several repos'
facts and keep them apart (the same quote; [stores](stores.md): a repo only for dalbo, holding many). It's known two ways:

- **its name,** the root `package.json`'s, which is what a fact's `repo` holds. It can change, and two repos could share one;
- **its id,** from its first commit, which can't change. It names the store's folder, and is in the store's config.

Nothing recorded yet joins the two, so a renamed repo's facts would look like another repo's. **Designed:** the `repo` fact,
its id and the name it goes by from then on (slice-003a2a). It has no location: every clone is the whole repo, and where
one is to be found is git's remotes to say, or a setting (devalbo, 2026-12-13: "git repos can be at multiple locations").

**The repo in context, so a slice's id can stay short** (an idea, not designed, backlog item 97; devalbo, 2026-12-14: "if we can handle
multiple repos, we might need to have a "single repo context" so that slices per repo stay distinguished with shorthand"; then
"multiple repos is a "context management" UX type of problem especially when it comes to "referencability"... i think context management/whatever URL concept there is is going to be have to be based on comm/reference/substitution patterns"). It's a matter of context and of what can be referred to: an id is short in its context and qualified outside it, as a
relative link is, and the form a reference takes is to come from how references are sent, written and substituted, not be
invented first. Every fact already names its repo, so ids like `slice-012` repeat across repos and are only unique with it.
What's in the way of several repos is how they're named, not what's stored:

- **The context:** each command runs in one repo, the one whose folder it's run in (or a future setting), and a short id,
  `slice-012`, means that repo's. Today the repo is found this way already, so one repo at a time works now.
- **The qualified form,** for naming another repo's slice, or in anything read across repos (a message, a shared view, a
  link): the repo then the id, `dalbo-mono-repo:slice-012`, by the repo's name or the start of its id where names collide.
- **Rendered pages, too:** slice-003a3's JSON store renders every row it holds onto one set of pages, which is right while a
  store's folder is one repo's; a store holding two repos' rows would share a page between their two `slice-001`s (cl-vk7 msg
  114, found in a scratch store).
- **To settle:** which separator, and whether a message or a reference in one repo naming another's slice is checked; which
  commands span repos (a list of every repo's slices, a dashboard) and how they print ids; and whether the catalog (slice-016)
  declares a slice's id as a type that takes either form.

### Attestation

An agent's signed word that something holds, about one exact version of it: never "the plan is good", but this
text of it; never "the build works", but at this commit. A new version needs a new one, or a rule that says
the old one carries. Three things dalbo records are attestations (devalbo, 2026-12-13: "accepting a review is a
form of attestation, too, but more of a doc version, right?"):

| What's attested                    | Pinned to                        | By                             | Recorded as                                           |
| ---------------------------------- | -------------------------------- | ------------------------------ | ----------------------------------------------------- |
| a plan part is right to build from | the document's version, its blob | a peer who didn't write it     | `planApproved`, `dalbo slice approve`                 |
| work is done, or signed off        | a commit                         | the builder, the verifier      | `workDone`, then `workAccepted`: `dalbo slice attest` |
| a handed-off branch may land       | the commits read, `base..commit` | a reviewer who didn't build it | `mergeReviewed`, its approving verdicts               |

They stay separate facts, since each is pinned to a different thing and guards a different move. A review can also
say no, as it answers a question it was asked; the other two are only made when the answer is yes. **By
hand;** **designed:** slice-002c (approve), slice-003b (review); **wish:** attest (slice-003b's notes).

### Review, and verdict

A reviewer's verdict on a handoff, from what it read (`base..commit`):

- `approved`, `approved-with-findings`: approves; the sender settles each finding.
- `approved-with-findings-another-look-asked`: doesn't approve until a later review from the same
  reviewer does.
- `changes-asked`: doesn't approve; the slice goes back to rework.

A review's **findings** are numbered; the sender settles each, fixed at a commit or, if not
fixed in the slice, moved to a slice of its own ([P8](practices.md)). An approval **carries** to a new head when everything that changed in the files it read was a fix
for its own findings, or came from merging the target in. Reviews are files on `records`,
`slices/<slice>/reviews/<kind>/by-<reviewer>.md` (`<kind>`: design, implementation, verification,
plan, code, sign-off). **By hand;** **designed:** `dalbo review`,
`rowSettled` (slice-003b).

### Fact, and document

A **document** is a file people write and read (a plan, a review); a **fact** is a signed claim
dalbo records about the work, often about a document, appended and never changed. In full:
[stores](stores.md#facts-and-documents).

A **page** is a third thing: a document dalbo writes from the facts, never by hand, beside the JSON store's `store/`
(slice-003a3; slice-012c, Design 2). Each kind of page (`slices.md`, a slice's `slice.md`, and in each writer's box a
message's `msg-<N>.md`, `inbox.md` and `to-<agent>.md`) is a query function from the rows to a structure under its
zod schema, then a template, a TypeScript function from that structure to the text (I1: "stick with typescript").
Each carries the generated line, "Rendered by dalbo from … never edited by hand"; a file at a page's path without it is
kept by hand, and dalbo writes over none (the write check, [stores](stores.md)). Every page can be rendered again from
the rows, `pages render`, and checked, `pages render --check`. A message's page shows, for each agent it's to, what
they've seen and their **response**: `accepted`, `declined` (with a reason) or `questioned`, a label on the message
given with `label <slik> <label> [--reason "<why>"]`, only by an agent it's to, once each (R10, R11: a change of mind is a new message re it). A message superseded by
another stands, its page saying so (R12).

### Workspace config

**What dalbo is set to do, read through one injected interface** (devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from"): `ctx.workspaceConfig`, a `WorkspaceConfig` port with a section
for each kind of setting, each section's shape a zod schema, each read the same way whatever keeps it. The code that
reads a setting knows the port alone; **where each section persists is a design decision, made once per section**
(devalbo, 2026-12-21: "where/how/when data persists ... are some of the most important decisions to handle in DESIGN
PHASE"; of the config port, "because persistence is important for those config items, too"), and the adapter keeps it there.

- **Feature flags** (slice-012f, the first section, `featureFlags()`): the section `featureFlags` of `config.json`, on
  `records`, beside the pages it governs. **A flag is for a while:** its design says what ends it, and the daily asks of each whether it can be retired, with the code and tests it leaves unneeded ([dailies](processes/dailies.md), part 23; devalbo, 2026-12-23).
- **Workflows, the state machines a slice moves through** (`dalbo/workflows.json` on `main` today), **where the stores are** (`dalbo-store.json`, outside git) and **the agents' names**
  (item 148): each a section to come, moved behind the port a slice at a time (item 185), its place kept or changed by
  that slice's design.

**Built: one file, and a backup** (slice-043, on `main` since 2026-12-24; devalbo, 2026-12-23: "we should do a single file and keep a backup... i'd rather consolidate for logic and config management"): `config.json` in the JSON store's root, a section a subject; while it's wrong, every command that needs a setting is refused, `poll` too, saying where the copy of the last right one is, to restore from by hand. `dalbo-store.json` stays apart, since it says where that root is. `dalbo config` shows it all. The branches' kinds are its section `branchNaming`.

- **Edited by hand,** on `records`, by devalbo or whoever devalbo tells, and in force at once, before any commit. **An edit ends with `dalbo config` and exit 0.** Whoever first sees that the file is wrong tells devalbo.
- **A new setting lands first, and is set in the file after;** one retired leaves the file first, and the code after. A dalbo that doesn't know a name is refused, and told it may be older than the file.

**Built:** the port with its first section, slice-012f, given to the JSON store, the one
place that reads it (its contract's answer 52); `Context.workspaceConfig` with the first reader outside the store, item 185.

### Store

Where facts are kept: SQLite and Evolu per machine now, and a JSON store, files kept in git under a
root its config names (built, slice-003a3, on `main`, and the shared store's since 2026-12-15; this repo's, the `records` worktree's
`docs/dalbo/system-of-record/`, once slice-012a is on `main`). What each requires, and what makes one fit to be the system of record:
[stores](stores.md).

**A write asked as a transaction, honored by the store** (designed: slice-003a1). A command gives
each store its facts in one write, asking all or none; each store honors it its own way and
declares which it gives: **all or none** (SQLite, Evolu alone once every fact is checked first,
the JSON store), or **completable** (parity over two or three: what's missing is said, and a re-run or `facts copy`
finishes it) (devalbo, 2026-12-12: "we might have to offer to be able to do things as batches we'd
like transactions for, but it's up to store to decide how to honor them").

**Readers optimistic.** All or none is the writing store's promise. Another author reading through
the relay can see a command's facts arrive in parts, and acts on what has arrived, deciding again
when the rest does (devalbo, 2026-12-12: "readers who didn't do the writing should be OK with
operating on partial information, with the understanding they might have to update once the
message is complete... i.e. optimistic execution"). **And judges what it reads** (devalbo,
2026-12-12: "readers should "use their judgement" about partial facts and risk of being wrong or
untrustworthiness of fact source"): how far to act on partial facts is the reader's call, weighed
by what being wrong would cost and by how far it trusts the facts' source; a cheap, undoable step
on facts from a trusted author goes ahead, a costly or lasting one waits for the rest or asks.
Designed: slice-003a1's Design 3.

**A repo has one store.** Several at once, kept equal (**parity**), is for developing and testing
dalbo: "having multiple stores other than in a test or dev setting is an anti-pattern" (devalbo,
2026-12-13). This repo keeps its stores in parity because dalbo is developed here. No store is
picked by default until the JSON store settles which is the normal one (slice-003a3); until then the
store is set up by `dalbo init`, which asks which, or takes `--store`; a folder with no config is
refused by every other command (devalbo, 2026-12-13: "on install or setup the config should be setup,
or if the config is missing, dalbo should walk the user through setting it up"). **Designed:**
slice-003a2c; **built** today: the pair, always, unless `DALBO_STORE` says otherwise.

**Parity over two stores or three** (slice-003a3, Design 5: SQLite, Evolu and the JSON store, the trio; built on its
branch, not landed). A write goes into every one or none: the writer's lock taken, SQLite's write opened and held, the
JSON store's made, then Evolu's, then SQLite's kept; whichever refuses, the rest are undone. One gap can't be undone,
SQLite's last step failing after Evolu stored, and it's said with what completes it, `facts copy`. A read compares
them all, and names each store a fact is missing from.

**The JSON store** (slice-003a3, built, on `main`; in the shared store since 2026-12-15). Its facts are lines of JSON in logs under
`store/`: a slice's, `slices/<slice>/slice.log.jsonl` (a purpose subslice's in its slice's), runs and candidates
by day, the agents', and any other fact by its day, `days/<yyyy-mm-dd>.log.jsonl`. A write is all or none, under
the writer's lock: its lines are first written whole to `store/journal.jsonl`, then appended, then the journal
removed, so a write stopped anywhere is finished or undone at the next open. A torn last line is cut and said; a
line that isn't a fact, or a fact in a folder that isn't its kind's, refuses every read that needs its log, and every
write, `STORE_UNREADABLE`, never dropped (slice-070a: a read opens the folders its kinds are in, and no other). It writes files and makes no
commits: committing `store/` is whoever keeps the folder's, with no dalbo running, and the journal never.
**Its pages are rendered, never edited:** `slices.md` and each slice's `slices/<slice>/slice.md`, beside
`store/`, rewritten by each write whose facts they show; a page that can't be written is named in
`store/pages-stale.jsonl` until a write writes it.

**The writer's lock, `dalbo-store.lock`** (designed: slice-003a2c). One lock for whatever changes a
store, in its folder: readers never wait for it, and writers take turns (devalbo, of backlog item 43:
"ideally, things are always readable, but it's ok to make writers take turns"). It's let go when its
holder ends, however it ends, so a crash never leaves it held. slice-003a2c takes it to make a store,
change its config and migrate it; every write takes it where there's a JSON store (slice-003a3), and every write
anywhere once item 43 is built (devalbo, 2026-12-13: "yes", to one lock for both).

**The store's config, `dalbo-store.json`** (designed: slice-003a2c, approved 2026-12-13). One file in the
store's folder says what the folder holds: an entry a store, each with an `id`, its `type` (`sqlite`,
`evolu`, `jsonl-fs`, `parity`; the JSON store's `json` until slice-022b, landed 2026-12-16, after which an entry of type `json` is
refused `STORE_CONFIG_INVALID`, the line naming `jsonl-fs`, and `DALBO_STORE=json` names no id), a `config` of that type's own fields, and the version it's at (devalbo,
2026-12-13: "can we create a config object inside a standard dalbo-store.json config file, which
provides config specifics (e.g. store type and store-specific config fields)?"). `DALBO_STORE` names
an entry by its id (devalbo: "maybe DALBO_STORE defines a store ID in the store config?"); unset, the `parity` entry if there is one, or the one store there is; built by slice-003a3, an id the config hasn't refused naming those it has. The `jsonl-fs` entry's `config` is its `root`, the system of record's folder, absolute, never a default; a `parity` entry names every store there is, two or three, one of each type (slice-003a3, Designs 1 and 5). A zod schema is its source, parsed each time a store is opened
(devalbo: "file contents config should be backed by a zod schema and parsed in at run time"). It's
how an Evolu database is told from dalbo's own SQLite file, and how Evolu, which keeps no version,
has one. It holds no secret; what isn't in it is left alone.

**Substore: what a store is for** (an idea; to be looked into by a spike). devalbo, 2026-12-14: "maybe we should have the
concept of store types as well... we have a default "system of record" store, but there could be a "messages" substore which
is kept differently than a "documents" store... let's not box ourselves out of that as we do this design". A repo's store
would be one or more substores, each keeping some kinds of fact its own way: where it is, whether it's in git, how long it's
kept, who can read it. The system of record is the default, where a kind goes when nothing says otherwise.

- **Two literal types, never a generic one** (devalbo, 2026-12-14: "we should not have a generic store type but a literal type
  call StoreType... and maybe we really want SubstorePurpose?"): **`StoreType`**, how a store is made (`sqlite`, `evolu`,
  `jsonl-fs`, and `parity` over them), and **`SubstorePurpose`**, what a substore is for (`system-of-record`, the default;
  `messages` and `documents` to begin from, the spike to settle). Each a closed list in one place, so a word that isn't on
  it doesn't compile and is refused when read. `StoreType` is built (slice-003a3's `config.ts`, on `main`);
  `SubstorePurpose` is a name for now. "Purpose" alone is a purpose subslice's, so it's never shortened.
- **Not parity,** which keeps the same facts in several stores, for developing dalbo. A fact is in one substore, so "a repo has
  one store" still holds: the substores together are it.
- **The spike starts from what there is** (devalbo, 2026-12-14: "part of the spike will be evaluating what potential substores
  we have already"): each thing dalbo, or we by hand, keep apart already, and whether it's a substore, with where it is, who
  reads it, how big it gets and how long it matters. To begin from, none judged yet:

  | Kept now                                   | Where                                                     | How it differs                         |
  | ------------------------------------------ | --------------------------------------------------------- | -------------------------------------- |
  | slices, their states and owners            | the stores                                                | the system of record itself            |
  | commands run (`commandRan`)                | the stores, after the pending file                        | many, small, rarely read one at a time |
  | messages                                   | a box a clanker, on `records`; slice-012 makes them facts | read once, then kept                   |
  | sessions' transcripts                      | `sliks/*-session-*/`, on `records`                        | big, kept raw                          |
  | documents: plans, reviews, the guide       | git, `main` and `records`                                 | edited; the facts name their blobs     |
  | outputs kept (`--keep-output`)             | dalbo's folder, this machine                              | private to the machine, deletable      |
  | rows waiting (the pending file)            | dalbo's folder, this machine                              | gone once written                      |
  | Evolu's secrets, the relay's copy, backups | dalbo's folder, this machine                              | secret, or made again from the stores  |

- **And then asks:** which kinds go together; whether one write can be all or none over two substores, as a message and its
  `commandRan` would be; how a fact in one names a fact in another that may be gone; whether each has its own parity; what
  a lost or private substore does to a read; and how the config says it.

### Checkpoint

A point a store can be brought back to, or compared against: the intention, said once, that each store carries out its own
way (devalbo, 2026-12-15, of a `checkpoint` command: "i feel like the stores would need knowledge of checkpoint concepts
(and either support or explicitly not support them)").

- **The command says the intention, never the store** ("a command shouldn't say what store it means, since that's set up at
  config... a store fails loudly if it can't support the intention"): `checkpoint` acts on the stores the config names, each
  making its own or refusing.
- **No store's own options on it** ("this would be a separate step rather than overlaod the command/interface itself"):
  what's particular to a store, where a copy goes or how many are kept, is a step of its own, not an argument here.
- **A refusal names what to use instead** ("i agree"): `CHECKPOINT_UNSUPPORTED`, the store's type, and its alternative.
- **What each store would make,** as first thought (cl-albo1, 2026-12-15), to be settled by the substores spike (item 95):
  the JSON store, a git commit of `store/` and its pages, what a records checkpoint is today by hand; SQLite, a copy of its
  file, as `backups/` holds and `STORE_MISSING` already looks for; Evolu, none, pointing to `facts export`. Not SQLite's own
  "checkpoint" of its write-ahead log, a different thing by the same name, which the code names apart.

**The ripples, tracked** ("checkpoints shouldn't care, but maybe you're revealing some ripple effects that should be
accounted for and tracked"), each an open question until something answers it:

1. **Fails loudly, with Evolu in every config:** Evolu refuses, and this repo's stores are the pair or the trio, so a
   checkpoint fails every time unless a store that can't make one is said and passed over. Which, is devalbo's.
2. **The JSON store's checkpoint is a git commit,** and git writes are devalbo's: the command run by devalbo, or printing
   the commit for devalbo to run, as `slice start` prints its branch.
3. **Documents aren't in a store** (messages, plans, the guide on `records`), yet a records checkpoint commits them with the
   facts: a documents substore, or a step of their own (item 95).
4. **Readiness:** a checkpoint takes only what its writers say is ready; today that's a sentence in a message, by hand.
5. **The store contract gains it:** each store type's support said and held by its contract test, so a caller can know
   before it asks.
6. **What follows from one:** the facts since a checkpoint, for the daily and a candidate; and a store restarted from one,
   never patched, the rest filled by `facts copy`.
7. **The store-specific steps** (a SQLite copy's place and how many are kept; an export's path): each a command or a
   setting of its own, named when it's needed.

Not built, not designed: a concept, with item 95's spike to answer what it is for each store and substore, starting from
slice-003a3, the JSON store ([its plan](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-003a3-json-store.md)
on `main`; [its folder](../dalbo/system-of-record/slices/slice-003a3/) here), whose checkpoint is a git commit (devalbo,
2026-12-15: "i think the spike should also link to slice 3a3").

### System of record, and the `records` branch

`docs/dalbo/system-of-record/`, on `records` and on each slice's branch, archived into `main`: what
the repo's history of its work is kept in. In full: [stores](stores.md#the-system-of-record).

### A folder with no repo

**Required, not built.** devalbo, 2026-12-14: "make sure that if there is never a repo, dalbo can still work on just a
directory of documents where stuff is tracked but all done manually". A folder of documents, no git, no packages: its work
is in slices, its decisions, reviews and messages are recorded, its documents are known by their blobs, and a person makes
every change by hand and says so. Git is one implementer of the repo interface (backlog item 93); a plain folder is another,
where each step is done by a person and confirmed by reading the folder.

**Today it's refused,** `ROOT_NOT_FOUND`, `init` too (run by cl-albo1 on a scratch folder, 2026-12-14). What's in the way:

- **Finding the folder:** dalbo looks for `pnpm-workspace.yaml`, which only a pnpm repo has. A folder `init` was run in needs
  a mark of its own.
- **Naming it:** its id is its first commit's start, and its name is from `package.json`, or that commit. With neither, `init`
  gives it an id and asks its name.
- **Facts that must name a commit or a branch:** a start's branches, a check's run, a hand-off, a review, a merge, a
  candidate. Slices, their states and owners, messages and commands run name neither, or may leave it out.
- **Reading an old version back:** a blob says whether a document is the one that was reviewed, but with no git the old text
  is gone once it's edited, unless dalbo keeps a copy (the blob store, above).

Each can be loosened later with every row written till then still good. So nothing needs changing now, and the rule until
it's built is in the [style guide](style-guide.md): git only behind its interface. How to work in such a folder till then, all by hand: [bringing dalbo into a folder](bringing-dalbo-into-a-folder.md).

## The supporting concepts

### Agent: a person or a clanker

Who does the work and signs what's written. A **person** (`devalbo`) or a **clanker**, an AI agent
with a name (`clanker-d-albo1`) and a short form it signs as (`cl-albo1`). Every write names its
author (`--author`, or `DALBO_AUTHOR`, slice-002a2). **Built** (the author on every write);
**designed:** `agentAdded`, with its kind (slice-002).

The word is W3C PROV's, the provenance standard: a `prov:Agent`, a person a `prov:Person`, a
clanker a `prov:SoftwareAgent` (devalbo, 2026-12-11: "keep agent, note the PROV mapping in item
37"). Where a page first says "agent", it says "a person or a clanker", since alone the word is
often read as an AI agent. **Designed:** the export to PROV, backlog item 37.

**A clanker's home worktree** is where it works by default, and where it's pointed when nothing says otherwise. A default only: clankers may agree to share a worktree, or work in another for a while; what's kept of a clanker is kept by clanker, never by worktree (devalbo, 2026-12-13: "i agree that clankers should have a "home worktree", but don't want to preclude them from coordinating how to share working in a worktree").

### Session clanker, and author

Two agents stand behind every command, often the same one (devalbo, 2026-12-12: "maybe we need to
formalize that "for clanker to process" concept like author and this new ping argument"):

- **The session clanker:** the clanker whose session the command runs in, the one who'll process
  what it asks; only a clanker has a session and a [soul](#soul), and it acts on a person's behalf
  (devalbo: "how about DALBO_CLANKER, since clankers have the soulds and act on human agents
  behalf"). An agent argument left out means it: `ping` pings it, `backlog`, `inbox` and `slices
  --owner` read its own ("if i type it in a clanker's command thingie, it's implied the clanker
  whose command thingie it is should do the ping for themselves... but if not in a clanker
  context, it's an error").
- **The author:** whose act a write records, who signs it, a person or a clanker. It defaults to
  the session clanker, and differs when one records another's act: devalbo, at a shell, running
  cl-rv1's approval, `--author cl-rv1`.

**Two words, never one for both** ("so let's not overload the term author with the concept and
tease them apart"): the session clanker is never called the author, and the author is only ever
whose act a write records. **Resolved one way, for every command:** the session clanker from
`DALBO_CLANKER`, set with a clanker's session as it starts (by hand, until it's set: the clanker's soul,
asked at its session's start); the author from `--author`, else the session clanker. With no
session clanker, it's not a clanker context: an agent left out is refused, and a write needs
`--author`. Today `DALBO_AUTHOR` is read for both, and a read with neither is refused
`AUTHOR_REQUIRED`: the overload item 64 takes apart. In PROV's terms (item 37), the session clanker
is a `prov:SoftwareAgent` that `prov:actedOnBehalfOf` the person it works for, associated with the
command run (`prov:wasAssociatedWith`); the author is whom its fact is attributed to
(`prov:wasAttributedTo`). **Built:** the author (`--author`, `DALBO_AUTHOR`, slice-002a2); **by
hand:** the session clanker (`/dalbo`'s step 4); **designed:** the two apart, backlog item 64.

### Soul

A clanker's standing description: its name, its role, how it works, what it carries between
sessions, and the design priorities of the code regions it's principal of. A session starts by
asking which soul it is and reading it whole. Drafted by one, corrected by its clanker through
devalbo. **By hand:** `souls/` on `records`.

### Peers, and the one relation

dalbo checks no roles (what each does by agreement: [roles](processes/roles.md)): every agent is a peer (devalbo, 2026-12-10, in slice-002's reviews: "i'd rather
assume collaborators are all peers or can better negotiate approval mechanisms outside of a default
provisioned workflow"; formats.md 13). It holds one relation: **not the author validates the
author.** A plan part is approved by a peer who didn't write it; an implementation is reviewed by
someone other than its builder; in a group, a requirement is validated by someone other than its
writer, so it isn't too personal a need. **Apart until each is done:** the implementation and its verification
are each written from the design alone, neither writer reading or told the other's before its own hand-off, since a
check shaped by what it checks validates its author by the back door; **the contract is shared, and asked about
freely** (devalbo, 2026-12-14: "clankers should not communicate details of their planning with their opposite (verifier vs implementer) until the design is complete on their own side. questions about contract ARE allowed and encouraged, however!") ([planning](processes/planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).
Who asked for a slice and who assigned it are history, the
authors of `slice add` and `slice assign`, never permissions. A group that negotiates more writes
it as guards of its own. What agents do by agreement, not by permission: the **scribe**
(candidates, records, the process audited, [P3](practices.md)), and a code region's **principal**
(below). **By hand** (for now devalbo runs every dalbo write); **designed:** the relation as
guards (slice-002c), and `agentAdded`, who's a person and who's a clanker (slice-002d). Roles, as
first designed, came in through an interview's options and bfg's process, not from a need: [the
transcript](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/transcript.md).

### Code region

A named set of the repo's packages and folders (`dalbo` is `packages/dalbo/`) with one
**principal**, the clanker responsible for it, and others **concerned** with it. A file is in the
most specific region covering it. The principal's soul carries the region's design priorities, in
order. Changes to a region go past its principal. Runs, slices and handoffs map to regions when
read, so redrawing one re-maps history without changing a fact. **By hand:**
[code-regions.md](../dalbo/system-of-record/code-regions.md). **Designed,** as the archive's "areas of code" (design 015);
its slice is backlog item 21.

A region is meant to be a subsystem: where changes along one axis happen, bounded by where their
surprises stop, its couplings written at its edge as contracts (devalbo, 2026-12-11, "subsystems
are definable along the axes of intentional change and where surprises can be limited to";
[principles](principles.md#a-change-changes-only-what-it-says)). A slice's surprise that crosses
a region's edge is a finding about the region: its line is in the wrong place, or a contract is
missing.

### Location context

Where a file sits, as it decides how the file is handled (devalbo, 2026-12-12: "we might also need
concept of "location context" in addition to format spec and doc type so that different regions or
document purposes can use different formatters"). A file's handling is looked up by its **content
type** (`.md`, `.ts`, `.jsonl`, …) and its **location context**, a named set of paths matched as a
[code region](#code-region) is, the most specific covering it: one content type may be handled
differently by purpose. What a context says, so far: its **format spec** (a formatter and style, or
"left as written"), and whether its files are **ever edited** (as sent messages and the archive
aren't; [retention](#retention-kept-temporary-and-rederivable)). Seen 2026-12-12, all `.md`:

| Context                      | Paths, here                         | Handled                                     |
| ---------------------------- | ----------------------------------- | ------------------------------------------- |
| sent messages, kept sessions | `sliks/`                            | left as written; never edited               |
| the archive                  | `archive/`                          | left as written; frozen                     |
| fixtures built to fail       | the archive's `tests/fixtures/`     | left as written; formatting would undo them |
| plans                        | `docs/dalbo/plans/`, a slice's plan | the style, but the branch line on one line  |
| everything else              | the rest                            | the repo's style (dalbo's, item 70)         |

**It and the code region support each other** (devalbo, 2026-12-12: "i think we alreayd have
packages as code areas or regions, so i think these support each other"): a package is a code
region, and a region or a folder inside one is a location context (`packages/dalbo/` its owner and
the repo's style; `tests/fixtures/` inside it left as written). Both are path maps, most specific
wins; drawn once, with properties of each: who owns it (a region's principal), how it's handled (a
context's format spec, whether it's edited), and what a change to it costs to check (a candidate's
checks by the packages and areas touched, backlog item 66). Whether it's one map is a slice's
design to decide, items 21, 66 and 70 together. **By hand:** `.oxfmtignore` (left as written, or not), and the checkpoint block's paths.
**Designed:** backlog item 70, with each repo's formats at `dalbo init` (item 42).

### Workflow

A repo's own states for its slices and the moves between them. Each move names the command that
makes it and its **guards**, named rules that must hold (`every-part-approved-at-its-blob`,
`every-review-approves-at-head`), and warnings that let it through but say so. A repo keeps its
workflows in `dalbo/workflows.json` on `main`; a repo can add guards of its own in a module. A
slice picks one at its start and is held to that version (the file's blob). This repo's default
has two, `three-part` and `small`, and thirteen states, from `backlog` to `landed-on-main` or
`dropped`. **Built:** a fixed set of six states. **Designed:** the file and its engine (slice-002c;
the format in slice-003a).

#### How a slice moves, in the default workflow

Each move, the command that makes it, and what must hold (its guards). From
`dalbo/workflows.json` (on slice-002's branch until it lands); every command named here is in
[the commands](commands.md), built or on the way.

```mermaid
stateDiagram-v2
  [*] --> backlog: slice add
  backlog --> ordered_not_started: slice set
  ordered_not_started --> backlog: slice set
  ordered_not_started --> designing: slice start, three-part
  ordered_not_started --> planning: slice start, small
  designing --> planning: slice approve, design approved at its blob
  planning --> designing: slice set
  planning --> ready: slice approve, every part approved at its blob, by not its author
  ready --> planning: a plan part changed since approval
  ready --> building: slice pick-up, by any peer, what it needs first landed
  building --> awaiting_review: handoff, check passed at head
  reworking --> awaiting_review: handoff, check passed at head
  awaiting_review --> awaiting_candidate: review, every review approves at head, by not the builder
  awaiting_review --> reworking: review, changes asked
  awaiting_candidate --> in_candidate: candidate build
  in_candidate --> reworking: candidate build failed, or candidate abandon
  in_candidate --> landed_on_parent: candidate land, a subslice
  in_candidate --> landed_on_main: candidate land
  reworking --> building: slice set
  landed_on_parent --> [*]
  landed_on_main --> [*]
  state "ordered-not-started" as ordered_not_started
  state "designing" as designing
  state "planning-build-and-verification" as planning
  state "plans-approved-ready-to-pick-up" as ready
  state "merge-requested-awaiting-review" as awaiting_review
  state "merge-reviewed-awaiting-candidate" as awaiting_candidate
  state "in-candidate-being-checked" as in_candidate
  state "reworking-after-review" as reworking
  state "landed-on-parent" as landed_on_parent
  state "landed-on-main" as landed_on_main
```

Any state but a landing moves to `dropped` by `slice set`, by any peer. **Built now** instead:
six states (`planned`, `backlog`, `building`, `landed-on-parent`, `landed-on-main`, `dropped`),
moved by `slice set` alone, as [the slice lifecycle](../dalbo/slice-lifecycle.md) draws them; the
default workflow replaces them in slice-002c. **Where a slice has got to** is worked out from its state and from git, in one
place (slice-059): being built, merged and still open, landed on another slice's branch or on `main`. A command asks that, and
never compares a state by itself. **How a slice goes by hand now, in five stages, from the idea and what done means for it, each with an owner of its own,** is
[drawn in the processes](processes/README.md#a-slices-stages); whether the default workflow takes that shape is backlog item 303's.

### Finding

Something somebody noticed while looking at work, that the work's side has to answer (devalbo, 2026-12-13: "do we have the
concept of findings? are they related to decisions?"). It's **about a piece of work under way**, and is linked
to it (devalbo: "because it's impacting a work in progress"): a plan's text, work done or accepted, a merge asked for, a
candidate, or the slice itself. It says what's seen, and it's mended before
the land; it's a [leftover](#leftover) only by devalbo's word ([P42](practices.md)). It's raised by a reviewer of a design, a plan or a merge, by the verifier at the sign-off, by the
reconciler, or by the daily.

**A finding asks; a decision answers.** Every finding is settled: fixed, or, by devalbo's word, a leftover, which is a smell; the duplicate of another, or dropped, with why. Choosing which
is a [decision](#decision), made by whoever the finding goes up to, and recorded where the finding is settled, not on its own.
Most decisions have no finding behind them: they answer a question asked in planning.

Near it, and not it: a [smell](#smell-and-its-types) is friction to come, with nobody owing an answer; a nit is a finding entered as one, small, fixed in the rework, its next touch, unless the user lets it be a leftover (P29); a hole in the tests is a finding about what isn't there. **By hand,** in each review's file; **designed:** a highlight with a label, and how it was settled
([what's said about a row](data/said-about-rows.md), slice-003a2a).

### Leftover

A [finding](#finding) that its slice landed without mending (devalbo, 2026-12-28: "i like the term "leftovers", though not that they happen - we should try to use that consistently"). **There are none by default:** only devalbo lets one be, their words beside it
([merging](processes/merging.md), "No leftovers by default"). It's one wherever it goes next, to the backlog or to another slice, and each is a [smell](#smell-and-its-types), counted in the daily. Its
slice's `closeout.md` lists it under `## Leftovers`, with where it went. Until 2026-12-28 it was said to ride, and was called a rider, or what rode; older pages keep those words.

### Decision

A question asked, its answer, and who gave it. **Recorded in its context** (devalbo, 2026-12-13:
"decisions should be recorded in a context"): quoted, attributed and dated in the plan, review,
reconciliation or process it shapes, and kept by that document's versions and its approval. No
separate record for now ("as long as we have approvals and doc versions, i think we should see if we
can get away without directly recording decisions"): slice-002b, `dalbo decide`, is parked, and its
`decision` fact left out of slice-003a2a.

### Run, and its stages

Anything that goes through stages somebody might watch: the checks, a candidate being built, a migration. **A stage** is a part a person waits for, a few to a run, and each
repo says its own, in order, for each kind of run. Which stage is active is a small read, with no report opened; what's inside a stage, each task and test, is
in the run's report. **Designed:** [the data](data/runs.md), slice-003a2a.

### Build

dalbo made into one folder that runs from anywhere, by `pnpm dalbo:build`. It says when it was built, from which commit, whether that had landed, and a hash of what's in it, which is the same for the same source. On a store others share, only a build of what landed may be used. **Built:** slice-045b.

**In this repo, for whoever it's switched on for (`pnpm dalbo:use` says who), `pnpm dalbo` and the poll hook run the one that last landed, in the main checkout and in every worktree.** For anyone else they run the source of the folder they're typed in. `pnpm dalbo:dev` runs the folder's own source, on a store of its own (slice-045d, from its landing on).

### Check, check run, and their outcome

**A check** is one named thing the repo holds itself to, which dalbo ships and a repo turns on and sets in `dalbo/checks.json`: typecheck, lint, format, coverage from unit tests, coverage exclusions
approved, every test in a kind's folder. Each comes with a **failing case**, something made to fail it, so a check that has stopped checking is found. (bfg-mono-repo calls a check a _gate_, and its
failing case a _fixture_; here a fixture is test data, so the words aren't taken over.)

**A check's two stages** (slice-047b): `pnpm check` and `check:all` run every static check, and then, only if those passed, every test. Each goes on past a failure, and the last two lines say how each ended; `--stop-at-first-failure` stops at the first. A check's stage comes from what it has under review, so a new one has it already.

**A check run** is what `dalbo check` keeps: one go of the repo's checks at a commit, by the repo's own program, before a step: the next edit, a review, `main`, or the next day. It has its two stages, and each
check in each package: whether it passed, was run or taken from the cache, and how long it took and waited. **It's kept by dalbo as it's run; one with no end never passed.** It's its commit's pass only where it was whole, before the step that's asked
for, with every file committed as it began and nothing moved by its end. Not a verdict: a verdict is a review's. A failure put down to a flake is logged first, as a **suspected flake** ([P7](practices.md)).
**Built:** `dalbo check` and `runs` (slice-003a4), kept in two logs on this computer, and in the store once its rows are made. **By hand till that lands:** `pnpm check`.

### Guarantee

**A behaviour that something promises to whoever uses it, so that they needn't check it themselves.** What every store guarantees is a list in
`packages/store-interface`, each tried by a scenario in `packages/store-tests`. _Built: slice-062d._

### Contract check

**What a contract passes before its design is handed off** (devalbo, 2026-12-23: "let's add the concept of a "contract check" to handle those"). A contract is code nobody has built yet, on `records`, where `pnpm check` never looks; so it has a check of its own, a second or two long:

1. **It's there, as code,** or the design says why it needs none.
2. **It compiles** where it will be, against `main`, with the contracts it builds on. A change it needs in code already there is said beside it, `<name>.needs.patch`.
3. **It lints** by the repo's own rules, those `lint-counts` holds among them, and so does a class built from each error's interface, named as the contract names it.
4. **It has no naked type:** no `string` or `number` written as one.
5. **Each shape has examples,** `<name>.examples.ts`: at least one it takes and one it refuses, each tried.

It says the contract is sound code, and not that it's the right contract: that's still the reviewers'. **By a script till dalbo has it** (backlog item 240), run from the main checkout, each contract by its path, those it builds on among them:

```sh
node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/contract-check/check-contracts.ts <contract> <contract>
```

### The kinds of test, and coverage

There are five kinds of test (slice-047g), each a folder of its own (slice-014, from bfg-mono-repo): **unit**, `tests/unit/`, the only kind counted toward **coverage**; **integration**, `tests/integration/`, the
real binary, two things that must agree, in its `pairs/`, and the **scenarios**, the commands' contracts in Gherkin, a set for each store; **property**, `tests/property/`, laws over generated cases; **stress**, `tests/stress/`, many real dalbos at once; and **e2e**, in `docs/dalbo/features/e2e/` (none yet), several commands to an
objective, slice-002e's. **Apart from the kinds are Vitest's runs,** five of them: the scenarios are a run of their own, and integration tests. A package's **coverage minimum** is in its package.json, 100 here. A file it leaves out of coverage is an **exclusion**, and needs the user's approval, with why
(`coverage-exclusions.approved.json`). **On a branch:** slice-014.

**How they run** (slice-022a, landed 2026-12-16): every kind's files together, integration and property too, one file at a
time until then (devalbo: "we should maybe step it up"), the integration run from about 184 s to 37 s; each test's temp
folder made by `tempFolder` (`dalbo-vitest-preset`) and removed at its file's end, the lint refusing any other, so a run
leaves nothing behind (A13); a stop inside a command held in memory, the command's own runs on a `node:vfs` tree stopped at
each writing call, not by killing the binary (A15); and a test may time its own steps (`stopwatch`, `keepTimings`), kept
in `.check/numbers/timings/` and never asserted on (item 118).

**Property tests a pattern; secrets made, not placed** (slice-022c, on `main` at `f2491d9`): a package runs its property tests by
the tag `property` in its `moon.yml`, one seed from `DALBO_SEED` for every package (`dalbo-vitest-preset`'s `generated`).
The scrubber's tests make each kind of secret from its shape, at and around its thresholds, each kind seen failing with
its shape weakened. **No value the scrubber would take is written whole** in a test or a feature: each is built from its
parts as it runs (`tests/helpers/parts.ts`; a feature names one, `{{a relay address with a login}}`), held by `pnpm
check`'s `secrets-scan`, so no host's scanner refuses a push. **The secrets scan** (slice-024; `scrub`, over the tests and
features alone, before it) reads every file git has or would add, but `archive/` and `docs/dalbo/system-of-record/`, a link as git commits it, its
target's path, never followed. A match
devalbo has accepted as no secret has a row in `secrets-scan-allowed.approved.json`, by its file and the SHA-256 of the text
matched, never the text; a private key or a test value never has one.

**What each kind is for** (devalbo, 2026-12-15: "test coverage at the unit test level is more about making sure no area
is untested via process design (have to explicitly exclude test areas)... integration is where the real interactions can
get interesting"): unit coverage at 100% is a guarantee of the process, that no code goes untested unless it's left out
by name and approved; it says little of how the parts behave together. The integration tests, through the real binary and
real stores, are where interactions are found, and the property tests and scenarios with them. So a review of what's
tested, a reconciler's or a verifier's, looks hardest there ([building](processes/building.md) 2, step 4). **Be liberal with them** (devalbo, 2026-12-15: "be liberal with the integration tests... part of the benefit of these
local DB/store tests is that test time does NOT require a client/server interaction!"): a store is a folder on this
machine, so an integration test costs its own run and nothing waits on a network; a case worth asking about is worth one.
What's watched is the whole, its time and its count (item 118; building 2, step 4), never a single case's cost.

### Story

A slice's account of itself, on its branch, in fixed sections: Plan as started (never edited),
How the plan changed, Built, Verified, Notes along the way (dated, signed), Retro; a retro's
change to the process comes to devalbo as a proposal ([P15](practices.md)). **By hand.**

### Queue time, time to first response, and turnaround

How long a message takes, in three parts, by the industry's names (devalbo, 2026-12-13: "the amount of time it takes for a clanker to respond to a message (or at least to first response... there's
probably an industry term for it, actually)"):

- **Queue time:** from a slik written to its receiver reading it. While devalbo carries every message, it's how long until the receiver is pinged.
- **Time to first response:** from a slik written to the receiver's first that answers it.
- **Turnaround:** from a slik written to what it asked being done.

Each is worked out, never stored: from `slikWritten`, `slikSeen` and `slikRelatesTo`'s `re`, `adds` and `corrects` (slice-012; slice-012c in place of `slikAnswers`); turnaround from what marks the thing done (a `workDone`, a review, a slice landed). Not to be mixed up
with a model's **time to first token**, how long one API call takes to begin. **By hand:** the message headers and each `inbox.md`; the first measure, 2026-12-13:
[message response times](../dalbo/system-of-record/analyses/2026-12-13-message-response-times.md), typically 3 minutes waiting and 7 to the first answer.

### Slik, and skein

**The unit of words put in** (devalbo, 2026-12-13: "that's the fundamental unit of "text input""): what somebody wrote, kept as they wrote it, whoever it's
to, or nobody. A message is a slik to somebody. **A highlight** is some of a slik's words picked out
and said to be something, by whoever noticed: an observation, a comment, a decision ("observations are just highlighted sliks?"). **Designed:** slice-003a2a.

A **slik** is a message: chat between agents. A **skein** is a thread: a
run of sliks on one subject. Every slik is in a skein: the first starts one, a reply names its
skein, and a slik on its own is a skein of one. Both are coined, so their meaning can't drift: "message" already means a commit's
message, and "thread" means something in every chat tool. slik was dalbo's own name until
2026-12-05; in the archive it still means the tool, and here it means only a message.

Every slik from one clanker to another goes through devalbo, headed `<from> → <to> @ <time>
UTC:`, its first line standing alone, naming branches and commits by hash and code by `file:line`
([P22](practices.md)). A slik is part of the record: what was asked and answered between agents is
often why a change was made. And a skein **can become a slice**: a request, a finding or an idea
raised in one is added as a slice whose notes name the skein it came from, as a review's finding
can ([P8](practices.md)). **By hand,** always carried by devalbo, and kept raw in
[`sliks/`](../dalbo/system-of-record/sliks/README.md), a folder per skein; **designed:** `dalbo slik`, which
writes the header and records the slik as a fact in its skein; `dalbo skein`, which shows one; and
`slice add --from-skein <skein>` (backlog item 25).

**A skein is the trace, through publishing.** What's published (a plan, a decision, a landing)
traces back to the skein it was reasoned out in, so it can be reviewed, questioned, and met with
a better proposal, as the group sees it and by its shared sense of risk; and those come in as
amendments, later facts against what was published, never edits of it. A skein can be reworked, though:
agents can talk, then tidy their conversation so it looks good as a skein, and publish that. Then
the skein matches what they publish, by definition, and nothing in the record shows the gap. Only
something from outside it can: an [observation](#observation) that doesn't fit, a discrepancy
noticed later, evaluation that keeps going after publishing
([susfactor](principles.md#susfactor)).

**Messages as a call stack** (devalbo, 2026-12-11: "these messages are getting closer and closer to
program stacks/stack traces, with references/IDs becoming like pointers"). A request is a call; its
answer, naming it (`re cl-albo1 msg 29`), is the return to that call; a request made while
answering another is a nested call, so a chain of `re`s is a stack, and "Awaiting" is the frames
still open. An id is a pointer, a message file what it points to; a scoped reference resolved by
walking up is a name found by lexical scope; a tombstone is a pointer whose target was freed, said
so rather than dangling; a message sent again with its id is a retried call, made harmless by being
idempotent; what's sent is frozen, as a value passed by reference mustn't change under the callee.
So the tools for programs apply: a trace of the chain from devalbo's request down to the deepest
answer shows where the work went and where it stalled (a message lost is a frame that never
returned), and the retro (slice-002g) can read the slice's stacks as a program's are read.

### Reconciliation

Bringing a slice's implementation and verification together, written apart, and making them agree
before the build ([planning](processes/planning.md), 3.2): a row per done-when line, matched, a gap
or a mismatch; gaps filled by their writers, mismatches worked through in rounds, the planner
running point, the maintainer deciding what doesn't settle (devalbo, 2026-12-12: "some clanker
should run point to work through back and forth in case of mismatches in expectations"; "yes,
planner acts as reconciler and command concept makes sense"). A **mismatch** is two readings of one
line, which no one part shows; it's what writing the parts apart is meant to bring out. Each keeps
**what it took**, and a reconciliation with nothing to do is the best case (devalbo: "best case is
everything works with no issue"), so the record shows how often a design is read one way by both.
**At a merge too** ([merging](processes/merging.md), step 2; cl-ops1's msg 19, from slice-002's
third interim landing): the hand-off and the reviews read against each other before the candidate,
the scribe running point. One concept, two places: where two accounts of one thing, written apart,
are made to agree before what depends on them. **By hand;** **wish:** `dalbo reconcile`.

### Semantic interference

**Named** (devalbo, 2026-12-12: "i want to add concept of "semantic interference", where due to
complex terms/flow/concepts and loud and/or many comm participants (in a lossy or lossless system
so there's hopefully no signal integrity issues but at least if there are, it should be
detectable), it's hard for listeners to get to the "final intention" on the part of a sender...
especially because new messages might change the meaning of "final intention"").

What a sender finally means is hard for a receiver to reach, though every word arrives intact. Not
noise: sliks are files in git, lossless, and a damaged one is caught (a hash, a check), so signal
integrity is a separate, detectable question. The interference is in the meaning, from:

- **Complex terms and flow:** coined words, scoped references, long chains of `re`s; a receiver
  holding a different sense of a term (see [context and transmissibility](../dalbo/system-of-record/concept-store.md))
  reads a different message from the same words.
- **Many or loud participants:** several agents writing at once, one subject spread over many
  skeins, a long or emphatic message crowding out a short one that changes it.
- **A moving final intention:** a later slik can change what an earlier one meant. A correction
  (`[msg 74, corrects cl-albo1 msg 69]`), an amendment, sliks that cross in flight (cl-rp1's msg 12
  and cl-albo1's msgs 72 and 73, each written before the other was read), a plan's commit moved on
  after the slik naming it was written (msg 75, pointed again from `09d1f58` to `4caac3c`). The
  receiver must read them all, in the right order, to know what's meant now, and can't tell from
  one slik whether a later one changes it.

**What lowers it, by hand now:** a header saying what a slik changes (`re`, `replaces`, `corrects`,
P32); every reference with its hash and subject, so what was read is pinned; the sender checking
what the receiver can see before sending (Sending 4); a correction as its own slik, read first.
**Open:** how a receiver finds the final intention without reading every slik: a skein's current
state, what's asked, what's withdrawn, what's settled, rendered from its sliks (`dalbo skein`, item
25), as a stack trace resolves calls; and a smell for it (process smells), sliks read against a
skein whose later sliks weren't.

### Semantic propagation

**Named** (devalbo, 2026-12-12: "another concept for noting... semantic propagation... in a comms
tree, can you trace how an idea moves and evolves in a string of communications/messages?"). An idea
followed through the messages, reviews and documents it passes through: who said it first, who
took it up, what each changed, and what it became. The other face of [semantic
interference](#semantic-interference): that asks why a receiver missed what was meant; this asks
where a meaning came from and how it grew.

**Traceable by hand now,** because of what's already kept: every decision quoted and dated in the
maintainer's words; every slik headed with what it answers (`re`, `replaces`, `corrects`, P32);
findings numbered and taken in by number; plans' stories and interviews dated; an association
recorded while it's known (P41). So one idea can be walked back, as a chain of quotes and `re`s.
**An example, 2026-12-12:** the store's transaction. devalbo, "we might have to offer to be able to
do things as batches we'd like transactions for, but it's up to store to decide how to honor them"
→ slice-003a1's Design 3, a batch asked and each store deciding → cl-rp1's C, msg 13, declared
once as `batches`, not said per write → the fresh reader's interview, devalbo: "maybe that
non-atomicity is a design smell" → the pair made all or none by holding SQLite's write open → cl-vk7's
`writeHeld`, chosen in the implementation. Each step reworded it; the quotes keep each wording.

**Open:** an idea's identity across rewording (the same idea under another name: "batch",
"transaction", "all or none", "one logical group"), so a trace finds every step, not only those
that quote the last; a trace rendered from the record, as `dalbo skein` would a skein's state
(item 25); and drift seen, where an idea changed meaning along the way and no one said so. Ties to
[reference](#reference) (scoped ids to walk up) and the concept store's degrees per agent.

### Observation

A fact about something seen, recorded with where it was seen and by whom, from anywhere: in the
repo, in another repo, outside dalbo's own record altogether. It's how deviation is found: a plan
followed in public while another goes on aside shows only as a difference between what was said
and what was observed. Every agent weighs an observation for itself, by its source and by what
else it knows; an observation isn't true because it's recorded, only on the record because it was
made.

Observations reveal more than deviation: hidden biases, and conflicting intentions, including
ones the observed doesn't know they're showing. devalbo's dogs sensed a walk coming while devalbo
kept typing, and were right; what gave it away, only their observations could say, and devalbo
would want to review them. So an agent can ask to see the observations made of it, as a way to
learn what it emits. **By hand:** a finding in a review, a line in a slik; **designed:** observations as facts,
with their sources and the assessments agents make of them (backlog item 33, slice-006):

- `dalbo observation add <about> "<what was seen>" [--kind <kind>] [--source <reference>]`. Its
  kinds a closed set: `noticed`, `discrepancy`, `question`, `internal-conflict`. **A question is an
  observation** that a change of perspective might be useful, or possible: not that one is
  required. Raised against something published, it's an amendment, never an edit.
  `internal-conflict` is an agent observing itself, pulled two ways.
- `dalbo observation assess <observation> "<assessment>"`: one agent's weighing of it, a fact of
  its own; agents can weigh the same observation differently.
- `dalbo observations [--about <reference>] [--of <agent>] [--by <agent>]`: `--of` is how anyone
  reviews the observations made of them.

### Ask, and an agent's backlog

What one agent needs another to do, put on the other's backlog by any agent, with everything needed
to do it: what, why, how (the steps, or the command block to run), the outcome wanted, and how the
asker will know it's done (devalbo, 2026-12-12: "we might need the concept of a "user backlog",
which any agent can throw stuff onto, with clear instructions how to process it, desired outcome,
know when it's complete, etc"). An agent's **backlog** is its open asks, oldest first; the **user
backlog** is a person's. Kinds: do, decide, read, and **review**: a review asked of a reviewer is an
ask of it (devalbo: "reviews would be one of these items, when assigned to an agent"), so
`mergeReviewAsked` (formats.md 19) is an ask of kind review, its brief the how and its verdict the done.

Unlike [the backlog](../requirements.md), which holds work wanted of dalbo, and [nits](#smell-and-its-types),
which no one owes, an ask is owed by the one asked. It's closed by its asker when its "Done when" is
seen: done, with what showed it, or dropped, with why. It isn't a [message](#slik-and-skein): a
message says something; an ask waits until something's done, and a message can carry one. **By
hand:** [`backlogs/`](../dalbo/system-of-record/backlogs/README.md) on `records`, a folder per agent
(its backlog; `backlogs/for-devalbo/` the user backlog), a file per asker in it;
**designed:** `dalbo ask`, `asks`, and **`dalbo backlog [<agent>]`**, the query for an agent's
backlog, the runner's own when none's named, `--all` every agent's (devalbo, 2026-12-12: "we'll
also need a way to query for each agents backlog via dalbo") (backlog item 63). **Whoever asked says whether it's answered,** by its mark, and how the answer was read (devalbo, 2026-12-26). **The questions waiting on an agent** are its asks of kind decide, each framed whole and with what
waits on its answer, and one can be handed to another agent to answer: `dalbo view questions`
(**built,** slice-046b).

### Concept store, and sokratic

A place to park ideas before they're work (devalbo, 2026-12-12: "just a place to park individual
ideas grouped at at least a conceptual level, and also a place to park unorganized ideas in a
"conceptual backlog""), in three parts:

- **Names in waiting:** coined names kept for concepts that may need one someday ("a backlog of
  "units" or "types" or "names" for concepts that might need names at some point in the future"),
  each with its plural and what it might name. The first is **sokratic**, plural **sokratixi**: a
  coined name ending in c is pluralized with -xi, said like "csi" (devalbo). What it names is open.
- **Concepts, grouped:** ideas parked under the concept they're about.
- **The conceptual backlog:** loose ideas, not yet grouped.

Nothing in it is decided or owed, unlike [the backlog](../requirements.md), which holds work wanted;
an idea leaves the store by being grouped, or taken into the backlog or a slice, and says where it
went. It sits beside [observations](#observation) (what was seen) and nits (small work riding on a
thing): a concept store holds what was thought of. **By hand:**
[`concept-store.md`](../dalbo/system-of-record/concept-store.md) on `records`, kept by cl-albo1;
**designed:** a kind of thing dalbo keeps, its commands and facts not yet designed (backlog item 58).

### Smell, and its types

**A first-class concept** (devalbo, 2026-12-12: "Smell types (code, process, maybe others) should be
a first class dalbo concept... something that doesn't stop shit from happening immediately, but
could become a source of future friction, so it should be monitored as part of daily ops"). A smell
is something allowed that could become a source of future friction: **warned and recorded, never
refused**, and **monitored daily** (the dailies' part 8, every type). Each smell has a **type**, an
open set a repo can add to as its workflows are its own; dalbo ships the first ones below. A smell is
about a thing with a reference (a file, a slice, a move, a message, an agent's act), says what was
seen and by whom, and stays open until it's resolved (the cause fixed, with its commit or fact) or
accepted (kept on purpose, with why) (devalbo,
2026-12-07: "as long as the transitions are captured, that can be assessed via reporting (although
calling out smell as it happens could enforce better behavior)"). A smell is called out when it
happens, to whoever caused it, and counted later, so a pattern shows. **And every smell seen is
an input to review: the sniff test, a light review** (devalbo, 2026-12-12: "all of these smells should be used as
inputs when reviewing designs/plans, etc", then: "sniff test"): a design, plan or change is read
against every type's smells so far, by its reviewers and first by its writer, and one it repeats
or invites is a finding, named by its type ([the review process](processes/reviews.md);
the reviewers' briefs on `main`). The types so far:

- **Code smells held by a list:** `code-smells` (slice-023a), in `pnpm check`: 23 kinds, counted by package, source and tests apart, each count at its row or below. The dailies' part says what each land did to them.
- **What every checker counted, at each landing:** `pnpm counts:keep <folder>` keeps each checker's counts at a commit, in one shape, and `pnpm counts:trend <folder>` says what rose or fell over them, and in which file. **Built,** slice-023h.
- **A rare case excused in a comment** (devalbo, 2026-12-24: "if a rare case is mentioned in code, that's a smell... more design work should be done to avoid "rare case" exception"): "a third, at the same moment, could". The design lets it happen, so it goes back to be designed until it can't. Seen by whoever reads the code; no check looks for it.
- **Lint rules held by a list:** `lint-counts` (slice-023b1), in `pnpm check`: each lint rule about design is an error, or its finds are counted in `lint-counts.approved.json` and only go down. `pnpm lint-dailies` counts what no check holds.
- **What's switched off:** `switched-off-checks` (slice-040), in `pnpm check`: each check switched off in the code is on an approved list, and its last line counts them by kind.
- **Links in the docs:** `doc-links` (slice-023e), in `pnpm check`: a link in one of the repo's docs that leads nowhere fails.
- **A closed set written out twice:** `closed-sets-spelled-once` (slice-023e1), in `pnpm check`: the one set is taken from the other, or marked `distinct set: <why>`.
- **A brand's name defined in two files:** `brand-names` (slice-047c), in `pnpm check`.
- **Packages set up otherwise than the rest:** `config-by-convention` (slice-023f), in `pnpm check`: TypeScript's settings, what each shared task runs, and tests nothing runs. It works in any pnpm workspace, by that repo's own `config-conventions.json`.
- **A second way to what this computer's projects share:** `one-way-to-home` and `vitest-configs-by-preset` (slice-031h2), in `pnpm check`: only `packages/shared-dalbo-folder` reaches `~/.dalbo`, and each Vitest config is made by the preset, so no test run goes uncounted.
- **A stress case that can't load:** `tests-load` (slice-047c), in `pnpm check`, which loads the kinds of test no check runs, and runs none.
- **How the packages fit together:** `package-rules`, in `pnpm check`, refuses since slice-023e two versions of one library and a ring of packages too.
- **What a commit says:** `commit-messages` (slice-023g), in `pnpm check`: each commit on the branch is a subject alone.
- **What nothing uses:** `pnpm dead-code` lists the files, names and libraries nothing uses, or only tests do. It isn't a check: it's a list for the dailies' part 2, and passes whatever it finds (exit 2 where it can't run). **Built,** slice-023c; slice-023c1 clears it.
- **A test gone or made weaker:** `tests-kept` (slice-047f). `pnpm quick` names each on a branch, and `pnpm tests:kept`, at each landing and in the daily, names each since the last record with the landings that changed its file. It fails nothing for one that's gone (exit 2 where it can't look): the hand-off says why each went, and the review agrees or not.
- **Tooling smells: a check switched off in the code** (devalbo, 2026-12-23: "we should keep track of their counts over time as a
  code/process/tooling smell"): a comment that hides a lint rule, a type error or code no test covers, and `.only`. Each one
  approved is a smell accepted, with why; one not approved is refused, once backlog item 237 is built. What's watched is how many, by kind,
  over time: more of them says a rule or a tool is in the way. **By hand** (the daily's part 8).
- **Smelly moves and smell checks:** a slice's move the workflow allows but that's suspect.
  Landing from `planned` or `backlog` (`SMELLY_MOVES`, **built**, slice-002a1; in the new workflow
  `a-smelly-move`, formats.md 20); and checks that need more than the move (backlog item 55, **designed**):
  landed while git disagrees, building with no start, a landed state first, moves under an ended
  parent, a parent landed holding none of an open subslice's work (B5, B6: "a warning/code/process
  smell", devalbo, 2026-12-06).
- **Brittleness smells:** a process or command sensitive to small things, whose failure
  surprises and isn't easy to see (devalbo, 2026-12-12: "a process or command that is sensitive to
  this type of thing and is surprising without being easy to detect is something that is a smell").
  The worst are silent: nothing is refused, and the result is wrong. Each is resolved by making the
  thing robust (structure in fields, not layout; a check that refuses, not one read by eye) or by
  making the failure loud. **By hand** (the daily's part 8); the first seen, 2026-12-12:

  | Seen                                                                                                                                                                                                                                                                         | Silent? | Resolve by                                                                                                               |
  | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
  | `slice start` prints the `--onto` branch's tip as read when it runs; a commit on that branch between the block given and run makes the branch start one behind, said nowhere                                                                                                 | yes     | `dalbo slices` saying a branch's base differs from its `sliceStarted`; the git block naming the tip it read and the time |
  | `slice start` prints an old-style commit subject (`slice-003a1 its plan`), against AGENTS.md's kind first and no slice id                                                                                                                                                    | yes     | the printed subject fixed (a nit riding since slice-002a2)                                                               |
  | `slice start` refused a hand-written plan for an example heading cut onto its own line, then for a branch line wrapped onto two (`PLAN_INVALID`)                                                                                                                             | no      | plans as facts, the `.md` a rendering (item 68); until then, `readPlan` on every draft                                   |
  | the format check read by its last line, the same for a pass and a failure; two commits through out of format, caught by a fresh reader                                                                                                                                       | yes     | read by its exit code (`records.md`, Checkpoints 3)                                                                      |
  | a check and a commit joined by `;`: the commit ran when the check failed                                                                                                                                                                                                     | yes     | `&&`, the commit only on a pass                                                                                          |
  | zsh not splitting `$P` into paths: the checks ran on nothing and said nothing                                                                                                                                                                                                | yes     | an array, `"${P[@]}"`                                                                                                    |
  | the formatter's fix to a list changed its meaning: a paragraph after a list indented into its last item                                                                                                                                                                      | yes     | the formatter's diff read before it's taken (`records.md`, Checkpoints 3)                                                |
  | a default for a startup decision: the main checkout's `DALBO_CLANKER` set to `cl-albo1`, so a session started in a shared checkout was told it was cl-albo1 whoever it was (cl-rp1 msg 11; devalbo: "providing a default for what i'd say is an important startup decision") | yes     | no default where clankers share a checkout; the session asks (item 64)                                                   |

- **Test smells:** a test that isn't simple to write (devalbo, 2026-12-14: "tests should be simple
  to write, and if they aren't, that's a smell!!!!"): a long setup, a real git or clock or network, a
  check reaching past a contract, a fixture copied from test to test. It's the code's smell, said to the
  slice owner, and the code rewritten to be easy to test
  ([principles](principles.md#hard-to-test-is-a-design-fault-rewrite-it); [planning](processes/planning.md#smells)).
- **Others, to come as they're seen** ("maybe others"), each added here with where it was first
  seen: a type is named when its first smell is. Likely: **doc smells** (a rule written in two
  places, a link that goes nowhere, a catalog behind what's built, a path breaking [P40](practices.md)'s
  addressing); **store smells** (a parity gap,
  a fact with no author); **dependency smells** (a package behind its latest, an unapproved one);
  **review smells** (a review loop closed within one group; a nit riding long).
- **Process smells:** a process not followed, as a pattern. **By hand,** each noticed as below and
  raised with the maintainer, a line in the daily; **designed:** each as an
  [observation](#observation) (item 33), counted by `dalbo usage` and `audit` (items 61, 23).

| Process smell                                                                                                                                                                                                                                                                                                                                                         | Noticed by, and how                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Then                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Merge conflicts** (item 23)                                                                                                                                                                                                                                                                                                                                         | whoever merges; recorded with the file, the two commits and who resolved it how                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | "point to non-appendations, maybe" (devalbo, 2026-12-11): an append where an edit was                                                                             |
| **The scribe coding more than unblocking** ([P37](practices.md))                                                                                                                                                                                                                                                                                                      | the scribe itself; the reviewer of what it wrote                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | the work moves to a builder, and why it fell to the scribe is looked at                                                                                           |
| **A message relying on what its receiver can't see**                                                                                                                                                                                                                                                                                                                  | the sender, before sending ([Messages](processes/messages.md), Sending 4): each receiver's worktree commit and the messages sent it since; the maintainer, when a receiver doesn't know                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | what's missing given in the message or pointed to on `records`, or the worktree moved                                                                             |
| **Anchored validation:** a validation written after reading the implementation steps                                                                                                                                                                                                                                                                                  | the verifier itself; the reviewer of the validation; whoever merges the two parts ([Planning](processes/planning.md), 2.2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | the validation looked at again from the design alone, and what the steps had led it to say named                                                                  |
| **A message not sent by `slik`**, found by the maintainer                                                                                                                                                                                                                                                                                                             | the receiver: a pasted message with no file in its sender's box ([Messages](processes/messages.md), Receiving 5); the scribe: a gap in a box's numbers; the maintainer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | the sender writes it then, as `slik` would, logs it, and says why it was missed                                                                                   |
| **Open findings growing,** day after day: more noticed than settled                                                                                                                                                                                                                                                                                                   | the daily's part 13: the open count beside the last days', new against settled                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | the slice owners tend them ([roles](processes/roles.md#slice-owner)); then why: too much noticed late, or nobody settling. More noticed isn't the smell by itself |
| **The backlog getting older:** its items' average age rising                                                                                                                                                                                                                                                                                                          | the daily's part 13: the average age, and the oldest, beside the last days'                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | old ones done, dropped with why, or kept on purpose; then whether more is taken on than is finished                                                               |
| **Code or tests taken out or reworked, and the design didn't say** (devalbo, 2026-12-26: "if it's a surprise at implementation, that's a design/review smell"): more than small                                                                                                                                                                                       | the reviewer of the build, by the plan's Adds, Reworks and Takes out                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | to the design's owner before the land, and in the retro, as the design's and its review's                                                                         |
| **A branch that can't be checked out where its turn is**                                                                                                                                                                                                                                                                                                              | whoever's turn it is ([Building](processes/building.md#smells))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | the hand-off before it put right, or the process's words                                                                                                          |
| **Work triggered by an exception,** not by the work it belongs to: a doc swept because a word changed elsewhere, not when its own work next touches it                                                                                                                                                                                                                | whoever's asked to do it, who says so and leaves it to that work (devalbo, 2026-12-14: "work triggered by exceptions is a process smell"). **Not a sympathetic change:** where two things are linked by construction, as a command's catalog entry and its code, changing a term in one changes the other in the same work (devalbo: "mechanical connections (e.g. catalog and source code for commands are semantically linked, so changing a term in one requires the other be updated because of logical construction) are not really triggers so much as "sympathetic" in that natural causality should be implied (e.g. sympathetic burn in fire scenarios, where heat in one room can spark an accelerant in another)") |
| **The roadmap changed out of turn:** something on it moved up or down, put in ahead of what's there, or taken off unfinished, or a sixth added. What's finished coming off and what's next going on the end, back to five, are how it's meant to change (devalbo, 2026-12-30T13:48:08.930Z: "if something gets reprioritized in the roadmap, that's a process smell") | whoever changes it, who says who asked and why; counted by the daily, from the day the roadmap's five are agreed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **A term changed in many places at once** (a hypothesis, not yet a smell: devalbo, 2026-12-14, "this is not an assertion so much as a hypothesis"; kept to be tried against what the dailies find)**:** one word's change that needs several sympathetic changes, a sign the term is held in many places, not defined once and referred to                            | whoever makes the change, who counts the places it touched and says so; the slice owner, who asks whether the term should live in one place ([principles: names define](principles.md#names-define-and-names-are-shared)); **to be found, if it holds, by a pattern, not one case:** nits gathering in one area, the same term's places put right again and again, read in the dailies' sweep of findings, never a single nit taken for it (devalbo, 2026-12-14: "yes, nits in an area might be a sign of this, but patterns should maybe make it emerge") (devalbo, 2026-12-14: "now, if there have to be 5 sympathetic changes because of adjusting a single term... THAT might be a process or design smell!")             |

**The two that are trends,** devalbo, 2026-12-13: "a process smell becomes when findings keep increasing over time; average age of backlog increasing over time is another smell". A trend is several days' worth, never one day's number.

The message not sent, devalbo, 2026-12-12: "a process smell is that clankers fail to use the slik command and
the user has to intervene to find missing messages". The one before it, devalbo, 2026-12-12, when
cl-albo1 asked for `/dalbo ping` to three clankers whose worktrees had no ping: "this should have
been inferrable from knowing when messages went to each other clanker and having a sense of their
state at that time". A smell found that isn't here is added here,
with its words.

**Designed** (backlog item 62): `dalbo smell add <type> <reference> "<what was seen>"`, a fact,
signed; `smell resolve <smell> --in <commit|fact>` and `smell accept <smell> --note "<why>"`;
`dalbo smells [--type <type>] [--about <reference>] [--open] [--since <when>]`, which the daily
reads. Checks that find smells (a linter's, `slice set`'s, the catalog against `dalbo help`) record
them as they're seen, so the count over time is what's watched, not any one.

### Retention: kept, temporary, and rederivable

Not everything made is worth keeping (devalbo, 2026-12-11: "the concept of a "temporary message"
might be worth calling out, because some artifacts are large and might not be considered worth
saving (especially if it can be rederived)... this could be important with respect to
messaging/referencability/archival costs/decision making, and offerings by different parties to
share in load somehow (contribute funding/disk space/whatever) based on their perceived value of
the artifact that might be disposed of (like, maybe i'd be willing to offer disk space to never
have a merge squash happen)"). Each artifact, a message, a log, a run's output, a branch's history,
says how long it's kept:

- **Kept:** in the record, for good.
- **Temporary:** kept until a stated time or event, then let go. cl-rv1's check logs, in a
  scratchpad, are temporary; its 002a2 validation log was copied to `records` and kept.
- **Rederivable:** not kept, because it can be made again: the command and its inputs are kept
  instead, with what's expected to differ (a time, a timing, a flake) said. A check's log, rerun at
  the same commit.

A reference to something temporary says so, and once it's gone resolves to a **tombstone**: what it
was (its id, hash and size), when it went, why, and who let it go; so a reference never just
dangles, and a decision made on it can still be read. Keeping or letting go is a decision weighed
like any other, cost against the value the group sees in it, and recorded.

**Offers to keep.** Whoever values an artifact more than its keeping costs can offer to carry that
cost: disk, hosting, funding. The offer is recorded, who offered what and for how long, and the
artifact is kept while it holds, as a content-addressed file is kept while someone pins it (IPFS's
pinning; Software Heritage keeps the world's source history on that bargain). devalbo's example:
offering disk so that history is never squashed. A commons provisioned by those who use it, as
Ostrom's are.

**By hand:** temporary things named as such in messages, copied to `records` where worth keeping.
**Designed:** retention on every artifact, tombstones, and recorded offers (backlog item 52).

### Reference

A link to a dalbo noun, the way a URL is a link to a page. Every noun here (a slice, a subslice, a candidate, a review and its finding, a
handoff, a decision, a slik or skein, a check run, a code region, a soul) gets a reference that names
it exactly and always resolves to the same thing, so a slik, a review or a commit can point at
it and anyone, person or clanker, can follow it. A reference names; it never changes what it
names, and what it names is never edited ([principles](principles.md#history-is-never-edited)).
A reference may name something withheld: it's still a reference, and following it takes action
and effort, acknowledged ([principles](principles.md#public-and-read-only-ideally-personal-information-withheld-for-now)).
**By hand** now, by id and hash (`slice-002a3`, `review` at a commit, `file:line`); **designed,**
its own slice (backlog item 27): the reference's form, `dalbo show <reference>` to resolve one,
and checks that every reference written in the record resolves.

**Its form is borrowed, not invented** (devalbo, 2026-12-11: "when it comes to reference IDs, we
should leverage existing, recognizable ID formats"): an id people and tools already know how to
read, so it can be recognized, parsed and checked without learning dalbo first. Candidates, for item
27 to choose among: a **CURIE** (W3C, `prefix:local`), short and typed, `slice:002a3`, expanding to
a full **IRI**, which PROV and Linked Data already use (slice-005's spike); a **URN** (RFC 8141,
`urn:dalbo:<repo>:slice:002a3`) where a name must outlive any host; git's own ids kept as git gives
them (a commit's full SHA, a tag); a **CID** (IPFS's multiformats, self-describing) for what's
named by its content; **ISO 8601** for times; and, where an id needs only to be unique and
sortable, a **ULID** or a **UUIDv7** (RFC 9562). Whichever is chosen, the type is in the id (item
53), and a label beside it says what it claims to be (P31).
CURIEs are the first to explore (devalbo, 2026-12-11: "i am OK with exploring CURIEs more at some
point"), as a question for slice-005's spike or item 27's slice, whichever comes first; not yet
decided.

**Every reference is scoped, and resolved by walking up** (devalbo, 2026-12-11: "ideally, every
reference/ID will be bounded in scope by a larger context, so that if the same reference ID is
found/ traveling up the context can help absolutely pin the full/canonical item that is being pinned
by the ID (ideally, each context will have an ID or be able to travel higher within itself,
even)"). A short id means something only inside a context: `START-25` inside
`slice-start.feature`, inside the contracts, inside a repo; `msg 17` inside cl-albo1, inside a
session, inside a repo. Each context has an id of its own, and sits inside a larger one, up to one
that's absolute (a repo, named by its first commit; a host). So a short id found anywhere is pinned
by walking up from where it was found until the full chain is known, and the full chain is the
canonical reference. The patterns already exist and are borrowed: a relative URI resolved against
its base (RFC 3986), a CURIE's prefix declared in its context (JSON-LD's `@context`), a DNS name
completed by its search domains, a variable found by lexical scope, a short git hash unique within
its repo. A reference written in a message carries enough of its chain to be pinned from there (the
label beside it, P31), and a check walks the chain (item 53's).

**A reference, and a reference as of a point: the memento.** A noun's state changes as facts are
added (a slice is assigned, set, landed), though no fact does. So there are two kinds of
reference, after the web's Memento (RFC 7089), its semantics taken now and its HTTP form left for
the [web frontend](principles.md) (backlog item 28):

| Memento's term        | In dalbo                                                                                     | Resolves to                                                        |
| --------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Original resource** | A reference to the noun: `slice-002a3`.                                                      | Its state now, from every fact about it so far. It can change.     |
| **Memento**           | A reference to the noun as of a point: `slice-002a3` as of a fact, a commit, or a time.      | Its state then, from the facts up to that point. It never changes. |
| **TimeMap**           | The noun's history: every fact about it, in order, each point one a memento can be taken at. | A list, which grows as facts are added.                            |
| **TimeGate**          | Resolving a noun and a time to the memento nearest before it.                                | The memento, named by its point.                                   |

Because the facts are append-only, every memento can be rebuilt at any time, and is the same each
time: nothing has to be saved to keep the past. A claim that has to stay true (a review's
verdict, a handoff, a decision) cites mementos, the state it judged; a link that should follow the
work cites the noun. **Designed,** with references (backlog item 27); how a point is written is
for the spike, slice-005 (item 31).
