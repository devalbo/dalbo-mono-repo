# Processes

How things are done, step by step, whoever does them (devalbo, 2026-12-12: "maybe we need a
"processes" section of docs or folder area, to describe the "how things are done" independent of
soul assignments"). A process says what's done, in what order, and by **which kind of work**: never
by a clanker's name. Who does that work now is in the [souls](../../dalbo/system-of-record/souls/),
and only there, so moving work from one clanker to another changes a soul, not a process.

dalbo checks no [roles](roles.md): every agent is a peer ([concepts: soul](../concepts.md#soul)). The roles
here are agreements, not permissions: any peer may do any of them, with the one relation
dalbo holds, **not the author validates the author**.

## Where a thing is written

Each answers one question, in one place ([P24](../practices.md), one rule, one home):

| Layer                                        | Answers                                                        | Names a clanker? |
| -------------------------------------------- | -------------------------------------------------------------- | ---------------- |
| [Principles](../principles.md)               | why the group works as it does                                 | no               |
| [Practices](../practices.md)                 | what was decided, quoted and dated                             | no               |
| **Processes**, here                          | the steps, by kind of work; each marked built or by hand       | never            |
| [Roles](roles.md)                            | what each role is for, and its duties across the processes     | never            |
| [Workflows](../concepts.md#workflow)         | the moves dalbo checks, `dalbo/workflows.json`                 | no               |
| [Souls](../../dalbo/system-of-record/souls/) | which kinds of work each clanker does now, and what it carries | yes, only there  |

A process links the practice behind each step rather than repeating its decision. Each step done by
hand names the command that will do it, so the command replaces exactly that step, and a process
shrinks as dalbo takes its steps over (devalbo, 2026-12-06: "i think the theme of dalbo is going to
be "migrating manual processes to automated/tool recorded"").

## The roles

User, slice owner, planner, plan reviewer, builder, verifier, design coordinator, build coordinator, reconciler, scribe: what each is for and its duties
are in [roles](roles.md), and only there. The processes' "kinds of work" are these.

## Where nobody's named

A step may name nobody, and says so, "(nobody named)", rather than being given a likely name (devalbo,
2026-12-13: "it's OK to name nobody in a process because it calls out a lack of knowledge"). It shows what
the group doesn't know yet. Whoever comes to the step asks the slice owner, who finds out, and the answer is written in.

## A slice's stages

A slice goes through five stages, or phases, and each page below has its own drawn (devalbo, 2026-12-24: "really need to think of these as state machines/workflow diagrams via mermaid"; "these should also be embedded in process docs"). **By hand:** dalbo's own states are still the six `slice set` moves, and `building` is said from the build's start on; these are backlog item 303's.

```mermaid
stateDiagram-v2
  direction LR
  [*] --> idea: said by anybody
  idea --> backlog: the user agrees what done means
  backlog --> design: design start
  design --> build: approved by the user, into the build queue, then build start
  build --> landing: signed off, landing start
  landing --> closeout: the user's go and it's on main, closeout start
  closeout --> [*]: closed
  design --> idea: what done means has to change
  build --> design: the design is wrong
  landing --> build: a conflict, or the candidate's check failed
  design --> backlog: put off
  build --> backlog: put off
```

Any stage before it's landed can also go to `dropped`. **The first asks one question, what's the definition of done?** (devalbo, 2026-12-26: "before design, we might need "idea phase", where we start to define when the slice is complete... answer the question "what's the definition of done?""). Each later stage answers to it: the design makes it the plan's "Done when", the build is signed against that, and the closeout goes back to the definition itself.

**Each stage has an owner of its own, named as it starts and never earlier** (devalbo, the same day: "maybe we need the concept of an owner for each phase of a slice"; "we shouldn't be assigning ANYTHING until design is complete"). The owner answers for that stage being finished, and needn't do its work. Who owned the ones before stays on record. **By hand:** dalbo keeps one owner a slice, and can't take one off (backlog items 303 and 314), so what it says of a slice not designed yet names nobody's work.

**Inside each stage but the idea, it goes the same way:**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> waiting: start
  waiting --> working: picked up
  working --> waiting_review: handed off
  waiting_review --> in_review: review picked up
  in_review --> working: sent back, with why
  in_review --> waiting_go: signed off by every reader
  waiting_go --> [*]: go
  waiting_go --> working: changes asked, or main moved under a landing
  working --> [*]: closeout alone, it has no review
  state "waiting to be picked up" as waiting
  state "being worked on" as working
  state "waiting for a reader" as waiting_review
  state "being read" as in_review
  state "waiting for the go" as waiting_go
```

**A start isn't a pick-up:** the start puts a slice in a stage, and somebody picks it up after. **Three of the five are waits,** each for somebody else, and that's whom to poll.

| Stage    | Where it's written                                          | Who owns it        | Who works on it                            | Who reads it                                     | Whose go                          |
| -------- | ----------------------------------------------------------- | ------------------ | ------------------------------------------ | ------------------------------------------------ | --------------------------------- |
| idea     | [planning](planning.md#0-the-idea) 0                        | the user           | the user, helped by the design coordinator | nobody else                                      | the user's                        |
| design   | [planning](planning.md) 1                                   | design coordinator | planner                                    | plan reviewer, and whoever builds or lands by it | the user's approval               |
| build    | [building](building.md), then [merging](merging.md) 1 and 2 | build coordinator  | builder, verifier                          | a reviewer who isn't the builder                 | signed off is enough              |
| landing  | [merging](merging.md) 3 and 4                               | build coordinator  | build coordinator                          | plan reviewer, where 4 says so                   | the user's, on the exact commands |
| closeout | [merging](merging.md) 5                                     | plan reviewer      | plan reviewer                              | nobody                                           | none                              |

**The build coordinator decides what lands, when, and what lands together** (devalbo, 2026-12-24, told by cl-ops1, 735: "i defer to you for landing decisions and combining landings/merges"). **It shows the user the exact commands, the push among them, and runs them on their go** (devalbo, 2026-12-26, asked whether ordinary slices could land without that: "no").

A slice in halves has its implementation and verification plans written as its build's first part ([planning](planning.md) 2 and 3).

## The processes

Begun 2026-12-12 with those the scribe runs; the rest move here as each is next touched (P29).

| Process                                      | What it covers                                                                                                                               | Stands                                                   |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [Getting started](getting-started.md)        | the tech side, before a first change: each library from its own docs and files for agents, the repo's technical rules                        | by hand                                                  |
| [Messages](messages.md)                      | a message sent, read, answered and awaited; the inbox; the board                                                                             | built: `sliks tx`, `poll` (slice-012); the board by hand |
| [Reviews](reviews.md)                        | a design, plan or change reviewed: the sniff test, alone, answered, the user's answer                                                        | by hand: `dalbo review` (slice-003b)                     |
| [Planning](planning.md)                      | a slice's plan: its design approved, then its implementation and verification plans written apart, made to agree and approved; then building | by hand: `slice start`, built, for the branches          |
| [Building](building.md)                      | the build and its checks made apart, brought together, signed off, merged into the slice's branch; then merging                              | by hand: `dalbo reconcile`, named                        |
| [Merging](merging.md)                        | a branch from hand-off to landed: review, the candidate, the landing                                                                         | by hand: slice-003                                       |
| [The records](records.md)                    | the records' checkpoints, and their archive onto `main`                                                                                      | by hand: `dalbo records archive`                         |
| [Decision guides](decision-guides/README.md) | choices no single threshold settles: who decides, and what to weigh                                                                          | read as each comes up                                    |
| [The dailies](dailies.md)                    | a day's changelog of `main`                                                                                                                  | by hand: `dalbo daily` (item 45)                         |

## Process smells

A process not being followed, as a pattern, is a [smell](../concepts.md#smell-and-its-types): what each is, who
notices it and what's done is there, in one place; each process's own step for it links there (as
[Messages](messages.md)' Receiving, step 5).

Still elsewhere, to move here when next changed (each on a slice branch, where it's on `main`):

- a slice's lifecycle, from the backlog to landed: [slice-lifecycle.md](../../dalbo/slice-lifecycle.md)
  on `main`;
- reviewing, the two briefs: [review-briefs.md](../../dalbo/review-briefs.md) on `main`;
- planning by interview and the plan's story: `AGENT_CONDUCT.md` §13 on `main`; the plan's parts
  and their order are in [Planning](planning.md) now;
- a command dalbo doesn't have, done by hand: `.claude/commands/dalbo.md` on `main`, and
  [by-hand.md](../../dalbo/system-of-record/by-hand.md);
- starting a session, and bringing a new clanker in: AGENTS.md's step 0 on `main`; not yet written
  for a new clanker (first done by hand for clanker-d-albo-ops1, 2026-12-12).
