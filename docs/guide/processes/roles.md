# Roles

Who does what in the [processes](README.md), a role at a time (devalbo, 2026-12-13: "i think we might need a roles.md doc to describe the different roles and their duties in these processes").
Drafted by cl-albo1, for devalbo to review. The steps themselves are in the processes, each linked; here is
what each role is for, its duties, and what it doesn't do.

**A role is work taken on, not a permission.** dalbo checks no roles: every agent is a peer, and any peer may
take any role, with one rule, **not the author validates the author**. One agent may hold several. Which
clanker holds which now is in the [souls](../../dalbo/system-of-record/souls/), and only there.

**The commands each role uses,** step by step: [commands](../commands.md#the-commands-by-process-and-role).

## At a glance

| Role                                      | What it's for                                       | Planning                                                                           | Building                                          | Merging                                                   |
| ----------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------- |
| [User](#user)                             | owns the ideas; decides what's built and what lands | says what done means; approves the design and its amendments, says go to the start | agrees an amendment                               | answers findings, says go to the candidate and the land   |
| [Slice owner](#slice-owner)               | sees the slice through, and gets it unblocked       | first stop for a gap, a hole, a design question                                    | first stop for a design found wrong, a hole       | sees it landed                                            |
| [Planner](#planner)                       | says what's wanted, and why                         | interviews, writes the design, keeps the slice's story                             | writes amendments in                              |                                                           |
| [Plan reviewer](#plan-reviewer)           | was this the right thing, in the right shape?       | reviews the design                                                                 |                                                   | reviews what goes into `main`                             |
| [Builder](#builder)                       | makes it                                            | alignment, the implementation plan                                                 | the build, its unit tests                         | fixes; hands off a slice with no reconciliation           |
| [Verifier](#verifier)                     | shows it holds                                      | the test analysis, the verification plan                                           | integration, e2e and property tests; the sign-off | reviews what goes into `main`; signs off a fix again      |
| [Design coordinator](#design-coordinator) | gets designs ready, and hands each on               | the order, the design queue, the approval asked, the hand-over                     | takes back what needs its design changed          |                                                           |
| [Build coordinator](#build-coordinator)   | takes an approved slice to `main`                   | holds the plan to `main`, and starts the build                                     | names who does what, clears what's stuck          | sees it land                                              |
| [Reconciler](#reconciler)                 | makes the two sides agree                           | brings the implementation and verification plans together                          | brings the build and the checks together          | hands off                                                 |
| [Scribe](#scribe)                         | keeps it moving and on record                       | records the order                                                                  |                                                   | reviews carried, the candidate, the record of the landing |

## What to pick up next

**On trial, by hand, till [slice-071](../../dalbo/system-of-record/slices/slice-071/idea.md) keeps each clanker's queue in dalbo** (devalbo, 2026-12-29T21:17:39.107Z: "yes and link it to slice 71").
Why is in [the principle](../principles.md#finish-before-starting-more-and-what-others-wait-on-before-your-own). Whoever has room
takes the first of these there is:

1. **An answer someone is stuck waiting for.**
2. **A review of someone else's work,** the nearest to landing first.
3. **Its own work that was sent back.**
4. **Its own build or design, started already.**
5. **A new build from the build coordinator's queue,** what devalbo has put first before the rest, and only if someone is free to review it.
6. **Tidying up:** retros, closeouts, code smells.

**Between two things of one kind, the slice that's higher in the build coordinator's order goes first. A slice marked "first" goes before everything, whatever kind its work is** (devalbo, 2026-12-30T16:42:06.837Z, "yes", as the rule to start from). devalbo marks one, or the build coordinator for what the open candidate waits for, and says so in a message.

**Switched off now, for every clanker: design reviews, till `candidate/main/2026-12-29-7` lands** (devalbo, 2026-12-30T16:18:37.042Z: "all of them until candidate lands"). Nobody is asked for one, and nobody picks one up. Code reviews go on, and so does a builder's or a reviewer's reading of the plan they're about to work from. cl-albo1 takes this off once it has landed.

**Room is between pieces of work.** A review that's waiting stops nobody partway: only `dalbo interrupt` does, by devalbo ([Interrupting](messages.md#interrupting)).

**With none of these, it tells the build coordinator, who picks,** and starts nothing of its own choosing. A poll is still the
go-ahead for what a message asks. **Where the order was wrong, that goes in its retro notes,** with the case: slice-071's design starts from those.

## User

The person the work is for. Today one person, for every slice.

- **Owns the idea stage** ([planning](planning.md#0-the-idea) 0; devalbo, 2026-12-26: "i owns the idea phase, but you help me administer and track it"): what an idea is for, what done means for it, and whether it goes on, waits or is dropped.
- **Decides what's built,** approves each design and its amendments ([planning](planning.md#1-the-design) 1.4),
  and answers a review's findings ([merging](merging.md) 2).
- **Settles** what a slice owner brings to it.
- **Says go** to every other dalbo write and git write, having seen its exact commands: the [design coordinator](#design-coordinator) runs a start and what else is asked for,
  the [build coordinator](#build-coordinator) a candidate's opening and a land ([merging](merging.md) 3, 4). Commits on a slice's branch, a clanker's own messages, the reconciler's merges, and a signed-off slice joining the open candidate need no go (devalbo, 2026-12-29T14:17:30.357Z).
- **Carries every message** between clankers ([messages](messages.md)).

## Slice owner

**Shepherds a slice or subslice to completion and integration,** and reaches out to get it unblocked: to the
slice owner a level up, its parent slice's, or to the user (devalbo, 2026-12-13: "their role is to shepherd the
slice/subslice to completion/integration and reach out to the user or higher level slice owner to get things
unblocked"). **Each stage of a slice has its own owner, named as it starts** ([a slice's stages](README.md#a-slices-stages); devalbo, 2026-12-26): the [user](#user) for the idea, the [design coordinator](#design-coordinator) for the design, the [build coordinator](#build-coordinator) for the build and the landing, the [plan reviewer](#plan-reviewer) for the closeout. **Where the processes say "slice owner", it's the owner of the stage it's in.** dalbo's `slices --owner` names one for the whole slice until backlog item 303 is built.

- **Knows where the slice stands,** from started to landed: which step it's on, who it waits on, and for what.
- **Is the first stop for what's stuck:** the builder's gap, a hole in the existing tests, a design question
  two rounds didn't settle, a design found wrong ([planning](planning.md) 2.1 and 3.2, [building](building.md) 2);
  a question about the contract from either half, answered to both; a half's writer who read the other half
  early, and who writes it instead ([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2).
- **Takes up what it can't settle,** with what's asked, what it would do, and what waits on it; and brings the
  answer back to whoever's waiting.
- **Keeps its retro note** in `retro-notes/by-<agent>.md` as the slice goes, finished when the plan reviewer asks, who writes the closeout and the retro ([merging](merging.md#5-close-out-the-closeout-and-the-retro) 5; devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward").
- **Curates its findings** (devalbo, 2026-12-13: "part of good discipline/maintenance becomes to review/curate/clean up findings"): when the slice is picked up, at its closeout, and when the daily says they've piled up.
  Each is settled, joined to another that says the same, or left by devalbo's word; none is left only because nobody looked.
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
- **Holds the plan to the definition of done:** each line of it is in "Done when", or the plan says where it is (cl-rp1/637).
- **Reviews a slice going into `main`,** whole ([merging](merging.md) 2).
- **Says of each finding** what mends it, before the land. None is a leftover but by devalbo's word ([merging](merging.md), P42).
- **Owns the closeout stage: coordinates the closeout and the retro** once the slice has landed, and says whether the definition of done agreed as an idea is so (devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward"): asks each peer to finish its note in `retro-notes/by-<agent>.md`,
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

## Design coordinator

**Gets designs ready to build, and hands each on once** (devalbo, 2026-12-24: "we also might need roles for what albo1 and ops1 do in planning to design to build handoffs"; the two names are cl-albo1's proposal). Of every slice at once, where a [slice owner](#slice-owner) has one: from a wish on the backlog to the build queue.

- **Helps the user administer and track the ideas** ([planning](planning.md#0-the-idea) 0): keeps each as it's said, in the user's words; drafts what done means and asks what's missing; keeps [the list](../../dalbo/system-of-record/ideas.md); and brings the next one that's ready. It never agrees to one for them.
- **Owns each slice's design stage,** from the user's yes to what done means, to the user's approval of the design.
- **Keeps the order, and the design queue, loosely joined:** what's needed soon and what's quick to design both count ([the roadmap](../../dalbo/system-of-record/roadmap.md)): what's designed next, who's to read it, what waits on whom.
- **Brings each design to devalbo ready:** its contract checked, its readers' yeses in, its subslices with their ids, one question at a time.
- **Hands it to the build coordinator, never to a builder** (devalbo, 2026-12-24: "you should hand over designed work to ops1 to put into its build queue, not assign to builders directly"), as soon as it's approved, in one message: the plan and its contract on `records`, by their blobs, which roles it needs, what it waits for, what it meets in other branches, and what its landing needs.
- **Takes back** what needs its design changed, an amendment, and whatever becomes a slice or a backlog item. It comes back to the build by a new kickoff message.

Cuts no branch, names no builder and no reviewer, and doesn't run a landing.

## Build coordinator

**Takes an approved slice to `main`** (devalbo, 2026-12-23: "once you've handed off design and build kickoff to ops1, let it coordinate the build/landing cycles"). Of every slice from its kickoff on. **It owns the build stage and the landing's.**

- **Keeps the build queue:** who builds, checks and reviews, named by who's free, and what each does next; what's stuck; which of two that meet lands first.
  - **Not one clanker's: cl-rp1's builds are devalbo's to give** (devalbo, 2026-12-27: "i will manage rp1's build queue"). The build coordinator names cl-rp1 for no build, and whoever has one that would suit it says so to devalbo. Reviews are asked of it as before, and what it has built is coordinated and landed as any.
- **Starts each build, once its builder is free to begin and not before** (devalbo, 2026-12-28: "maybe the git branches shouldn't be cut until the build starts, not at the handoff between design and build", then "yes"): the folder, the branch from that day's `main`, the plan's commit, `building`, the contract's ([planning](planning.md) 1.6), each command shown to devalbo first. One of cl-rp1's too, once devalbo has given it. **The slice's branch and its folder are made as part of the kickoff, before the builder is told,** and the kickoff names both and the commit they were cut from (devalbo, the same day: "it needs to do this as part of kicking off a slice").
- **At each kickoff, and after each land for what's next, it holds the plan and its contracts to `main`** (devalbo, 2026-12-24: "when a slice lands and you're picking the next slice to hand off to builders, review design and contracts to make sure they are up to date with the state of main in case stuff got out of date or sync"): the contract check run again there, and what the plan names, its files, scripts, checks and counts, looked for in it. It says at which commit.
- **Clears conflicts out of the queue in its downtime** (devalbo, 2026-12-24: "part of queue maintenance can be to resolve conflicts in downtime"): tries each branch in flight on `main`, and on those ahead of it, and gives each conflict to that branch's builder for their next gap. One with `main` is resolved then. One between two branches waits for the first to land, but which side's lines stand is agreed and written down now, so the merge after is quick. Whoever wrote the branch resolves it; one whose builder is busy may be given to a clanker who's free, by the builder's word.
- **What needs its design changed goes back to the design coordinator, and leaves the build queue** (devalbo, the same day: "if a design change is required, it should go back to albo1 and leave your queue"): no builder, and no place in the build order. It comes back by a new kickoff message.
- **Sees each through its landing:** the hand-off, the candidate, the land, the state and the push, by the [scribe](#scribe), who is often the same clanker.
- **Tells the user whom to poll.**

Doesn't change a design, or settle a question about one: the builder and the reviewers ask the design coordinator directly, and it's told only where that holds the build up.

**Nobody has a part in a slice till its build starts** (devalbo, 2026-12-24: "clankers shouldn't really have parts until the build is started, right?"). A design, a plan and the order name the roles it needs, a builder, a verifier, a reviewer who isn't the builder, and never who; the build coordinator names them at the kickoff, by who's free. Till then a clanker is one of its readers, and reading or proposing one gives no claim to build it.

## Reconciler

**Watches for naked types in what a slice edits** (devalbo, 2026-12-24: "i'd like that if a file with a plain string or number in it is edited at all, it has to go down to zero naked types"; then "let's not enforce that rule other than clankers "doing the right thing" about how to handle those files, and calling it on reviews"; "the reconciler should really watch for it"): at each hand-off, `python3 -I docs/dalbo/system-of-record/dailies/naked-left.py <repo> <branch>`, whose lines are what's sent back. **Whoever hands a head over runs it first,** and hands over none (devalbo, 2026-12-28, of plain types looked for at each hand-off: "yes, and a smell checker should be flagging this too, shouldn't it?"). The check that flags it is to come.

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
- **Records the landing** as the [build coordinator](#build-coordinator) takes the candidate through
  ([merging](merging.md) 3, 4).
- **Archives the records, and writes the dailies** ([the records](records.md), [the dailies](dailies.md)).
- **Notes the closeout in `landing.md`,** and flags in the dailies a landed slice with no retro and no skip ([merging](merging.md#5-close-out-the-closeout-and-the-retro) 5).

Never judges a finding. Codes only to unblock ([P37](../practices.md)).
