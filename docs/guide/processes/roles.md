# Roles

Who does what in the [processes](README.md), a role at a time (devalbo, 2026-12-13: "i think we might need a roles.md doc to describe the different roles and their duties in these processes").
Drafted by cl-albo1, for devalbo to review. The steps themselves are in the processes, each linked; here is
what each role is for, its duties, and what it doesn't do.

**A role is work taken on, not a permission.** dalbo checks no roles: every agent is a peer, and any peer may
take any role, with one rule, **not the author validates the author**. One agent may hold several. Which
clanker holds which now is in the [souls](../../dalbo/system-of-record/souls/), and only there.

**The commands each role uses,** step by step: [commands](../commands.md#the-commands-by-process-and-role).

## At a glance

| Role                            | What it's for                                 | Planning                                                  | Building                                          | Merging                                                   |
| ------------------------------- | --------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| [User](#user)                   | decides what's built and what lands           | starts the slice, approves the design and its amendments  | agrees an amendment                               | answers findings, runs the candidate and the landing      |
| [Slice owner](#slice-owner)     | sees the slice through, and gets it unblocked | first stop for a gap, a hole, a design question           | first stop for a design found wrong, a hole       | sees it landed                                            |
| [Planner](#planner)             | says what's wanted, and why                   | interviews, writes the design, keeps the slice's story    | writes amendments in                              |                                                           |
| [Plan reviewer](#plan-reviewer) | was this the right thing, in the right shape? | reviews the design                                        |                                                   | reviews what goes into `main`                             |
| [Builder](#builder)             | makes it                                      | alignment, the implementation plan                        | the build, its unit tests                         | fixes; hands off a slice with no reconciliation           |
| [Verifier](#verifier)           | shows it holds                                | the test analysis, the verification plan                  | integration, e2e and property tests; the sign-off | reviews what goes into `main`; signs off a fix again      |
| [Reconciler](#reconciler)       | makes the two sides agree                     | brings the implementation and verification plans together | brings the build and the checks together          | hands off                                                 |
| [Scribe](#scribe)               | keeps it moving and on record                 | records the order                                         |                                                   | reviews carried, the candidate, the record of the landing |

## User

The person the work is for. Today one person, for every slice.

- **Decides what's built,** approves each design and its amendments ([planning](planning.md#1-the-design) 1.1, 1.4),
  and answers a review's findings ([merging](merging.md) 2).
- **Settles** what a slice owner brings to it.
- **Runs** every dalbo write, and every git write but commits on a slice's branch and the reconciler's merges:
  the candidate and the landing among them ([merging](merging.md) 3, 4).
- **Carries every message** between clankers ([messages](messages.md)).

## Slice owner

**Shepherds a slice or subslice to completion and integration,** and reaches out to get it unblocked: to the
slice owner a level up, its parent slice's, or to the user (devalbo, 2026-12-13: "their role is to shepherd the
slice/subslice to completion/integration and reach out to the user or higher level slice owner to get things
unblocked"). Every slice and subslice has one: who dalbo's `slices --owner` names.

- **Knows where the slice stands,** from started to landed: which step it's on, who it waits on, and for what.
- **Is the first stop for what's stuck:** the builder's gap, a hole in the existing tests, a design question
  two rounds didn't settle, a design found wrong ([planning](planning.md) 2.1 and 3.2, [building](building.md) 2);
  a question about the contract from either half, answered to both; a half's writer who read the other half
  early, and who writes it instead ([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).
- **Takes up what it can't settle,** with what's asked, what it would do, and what waits on it; and brings the
  answer back to whoever's waiting.
- **Keeps its retro note** in `retro-notes/by-<agent>.md` as the slice goes, finished when the plan reviewer asks, who writes the closeout and the retro ([merging](merging.md#5-close-out-the-closeout-and-the-retro) 5; devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward").
- **Curates its findings** (devalbo, 2026-12-13: "part of good discipline/maintenance becomes to review/curate/clean up findings"): when the slice is picked up, at its closeout, and when the daily says they've piled up.
  Each is settled, joined to another that says the same, or left to ride on purpose; none is left only because nobody looked.
- **Sweeps the docs** before the plans are written: every note about the slice since its design was approved, taken in or left with why ([planning](planning.md) 2).
- **Sees it integrated:** the hand-off made, the candidate through, the slice landed, or stopped and said so.

Doesn't approve the design, or take over the planner's, builder's or verifier's work.

**Who takes it:** often the planner, who knows what the slice is for, and often the reconciler too (devalbo, 2026-12-13: "reconciler
and slice owner should often be the same party"; "slice owner owns open slices and they are often involved with
planning"). Not a rule: any peer may. The owner dalbo records today is usually the builder, until each open
slice is assigned to its slice owner.

**What it may settle by itself is learned, not set** (devalbo, 2026-12-13: "i'm fine fielding those and we'll figure out what i'm OK
with delegating"): each question goes up to the user. An answer that delegates a kind of question is written
here, quoted, and from then on the slice owner settles that kind itself.

| Delegated to the slice owner | By, when |
| ---------------------------- | -------- |
| nothing yet                  |          |

## Planner

- **Starts from [test design](../test-design.md)** (devalbo, 2026-12-22): its design says what could go wrong, and what kind of test catches it.
- **Interviews** the user, and writes the design, every deciding answer quoted and dated
  ([planning](planning.md#1-the-design) 1.2).
- **Keeps the slice's plan:** its story, its State line, its amendments, its closeout.
- **Says what the design meant** when it's read two ways, as a dated clarification ([planning](planning.md) 3.2).
- **Keeps** the docs, the backlog and the roadmap; answers questions about scope.

Doesn't write the implementation or the verification plan, and tells neither half's writer anything of the
other's before both are handed off; answers questions about the design's contracts from either, to both
([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).

## Plan reviewer

- **Starts from [test design](../test-design.md)** (devalbo, 2026-12-22): for each promise, the test that fails if it's broken.
- **Reviews the design** before it's approved ([planning](planning.md#1-the-design) 1.3, [reviews](reviews.md)).
- **Reviews a slice going into `main`,** whole ([merging](merging.md) 2).
- **Says of each finding** whether it holds the landing, and why, or rides ([P42](../practices.md)).
- **Coordinates the closeout and the retro** once the slice has landed (devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward"): asks each peer to finish its note in `retro-notes/by-<agent>.md`,
  writes `closeout.md` and `retro.md` in the slice's folder on `records`, or asks the user's permission to skip the
  retro and says so ([merging](merging.md#5-close-out-the-closeout-and-the-retro) 5).

Writes nothing but its reviews, the closeout and the retro, and never reviews what it wrote.

## Builder

- **Starts from [test design](../test-design.md)** (devalbo, 2026-12-22): what's hard to test is first a question about the code.
- **Says how it stands to the code at hand** first: soul, capability, understanding ([planning](planning.md) 2.1).
- **Writes the implementation plan,** and approves the verifier's ([planning](planning.md) 2.1, 3.3).
- **Builds it,** with its unit tests, on `<slice>.implementation`, the contract merged in from the slice's branch, its docs changed with each step
  ([building](building.md) 1).
- **Frees the branch, and says it's done,** unasked ([building](building.md) 1).
- **Fixes** what comes back, from the reconciler, the sign-off, a review or a failed candidate.
- **Hands off** a slice with no reconciliation ([merging](merging.md) 1).

Doesn't write the verification plan, or the integration, e2e and property tests, of a slice it builds. Reads neither
the verification plan nor a message carrying it before its own hand-off commit, and tells the verifier nothing of its
plan before then; asks about the contract at any time ([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).

## Verifier

- **Starts from [test design](../test-design.md)** (devalbo, 2026-12-22): what's tested, where and when, and scenarios a person new to dalbo could run.
- **Analyses the tests there are** first: what they cover, what's new and where to test it, and any hole
  ([planning](planning.md) 2.1).
- **Writes the verification plan** from the design and the code as it is, and approves the builder's
  ([planning](planning.md) 2.1, 3.3).
- **Builds the integration, e2e and property tests,** takes their marks off once the code is there, and says
  it's done, unasked ([building](building.md) 1).
- **Signs off,** and again when a fix changes what the slice or subslice does ([building](building.md) 3).
- **Reviews a slice going into `main`** ([merging](merging.md) 2).

Reads neither the implementation plan nor a message carrying it before its own hand-off commit, and tells the
builder nothing of its plan before then; asks about the contract at any time
([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).

## Reconciler

**Two reconciliations, two takers, on trial** (devalbo, 2026-12-21: "yes, let's try cl-ops1 running reconciliation for now", after "i don't need you tied up"): the plans' (planning 3) is the planner's, design work; the
build's (building 2 to 4), the scribe's, who takes it on through the candidate and the land, so one run is both the
reconciliation's last and the candidate's, and the planner is free for the next design. Before, often the [slice
owner](#slice-owner), and the planner as well. A planner isn't impartial here, having written the
design; what holds it is that both sides must
say settled ([planning](planning.md) 3.2).

- **Brings the implementation and verification plans together:** merges them, makes every row agree, then
  merges them into the slice's branch ([planning](planning.md#3-brought-together) 3). Checks neither was read by
  the other's writer before its hand-off, and says so where one was.
- **Sends each half's detail to the slice owner alone** until both are handed off: what it learns of one half
  never reaches the other's writer ([messages](messages.md), Sending 4).
- **Brings the build and the checks together:** merges them, reviews, runs everything, and sends what's wrong
  back to whose it is ([building](building.md#2-brought-together) 2).
- **Merges into the slice's branch** once it's signed off ([building](building.md) 4).

**In a migration slice** ([concepts](../concepts.md#slice), its kind), the roles split this way (devalbo, 2026-12-21, of the split between cl-albo1 and cl-ops1 for slice-012f: "yes, but this arrangement of roles is somewhat unique to this (and other migration) scenario"); other kinds
keep the trial above:

- **The planner and slice owner** (cl-albo1): the design and contract; the start; the plans' reconciliation; every
  contract question and change through the build; the slice's record and story; the retro.
- **The reconciler** (cl-ops1): the build's reconciliation, the candidate and the land, and **the migration itself,
  orchestrated:** the copies made safe, the rehearsals asked for and read, the lessons gathered, the sitting's blocks
  written in order, the gate run, `landing.md` filled. Each data owner (each clanker, its own box) rehearses, runs and
  checks its own.
- **The state:** the reconciler signs the `slice set` for its own acts (signed off, candidate passed, landed), as its
  act; the slice owner's story says each.
- **The spot checks:** the plan reviewer's (cl-rp1), every box at every rehearsal and at the sitting, one reader who
  wrote neither the script nor any run (devalbo, 2026-12-21, of slice-012f: "maybe rp1 should be running the spot
  checks"; "cl-rp1 does them all").
- **Staged first, and read:** the migration's rows are made apart from the shared store and read by someone who didn't
  build it, before any store is written (devalbo, 2026-12-22, slice-012f's retro proposal 4: "Take it (Recommended)").
- **A rehearsal's lesson:** a bug goes to the builder; one that's a design fault (the contract can't hold what the data
  is) goes to the slice owner, who changes the contract and sends it to both halves.
- **The docs:** the builder's, with the code; checked at the plans' merge by the slice owner and at the build's by the
  reconciler.
- **Decides it's done enough to land, and hands off** to the scribe ([merging](merging.md) 1).

Doesn't sign off, and doesn't decide what neither side will settle: that goes to the slice owner.

## Scribe

Also called the integrator, for the candidate's merging.

- **Keeps the record:** the board, each slice's `landing.md`, the reviews filed ([messages](messages.md#the-board)).
- **Carries the reviews,** and reads them against the hand-off ([merging](merging.md) 2).
- **Takes the candidate through:** writes its commands, runs its checks, records the landing
  ([merging](merging.md) 3, 4).
- **Archives the records, and writes the dailies** ([the records](records.md), [the dailies](dailies.md)).
- **Notes the closeout in `landing.md`,** and flags in the dailies a landed slice with no retro and no skip ([merging](merging.md#5-close-out-the-closeout-and-the-retro) 5).

Never judges a finding. Codes only to unblock ([P37](../practices.md)).
