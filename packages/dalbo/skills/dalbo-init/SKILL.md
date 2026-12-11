---
name: dalbo-init
description:
  Bring dalbo into a repo, new or already underway, with the way of working it was made for: the
  user guide written first and typed through /dalbo, by hand until dalbo does it; one maintainer
  carrying every message; souls; slices; peers reviewing; a records branch; dailies. Use when dalbo
  is first brought into a repo, when asked to initialize, onboard or set up dalbo, or to refresh
  how work goes in a repo that uses it.
---

# Bringing dalbo into a repo

dalbo keeps the system of record for how a repo's code changes: what starts the work, the workflow
each change follows, and every decision, review and check, signed and kept beside the code. It came
with a way of working, and is brought in with it (devalbo, 2026-12-11: "i like this pattern and
would like to use it in most of my repos"; "it's not starting a repo... it's on first dalbo
integration with a repo"; "put it in the skill we ship").

`dalbo init` (designed: dalbo-mono-repo's backlog item 42) is to do this. Until then, a clanker does
it by hand, from this skill, and the maintainer runs every git and dalbo write. A repo already
underway keeps its branches, commit subjects and work in progress: dalbo's record starts where it's
brought in, and what came before stays git's alone.

**dalbo can be bootstrapped from its own user guide** (devalbo, 2026-12-11: "in theory, we can
bootstrap dalbo with its own user guide"). The guide says what every command does, built or not;
with `/dalbo` and a clanker, a repo has every command from the day dalbo comes in, done by hand
where the code isn't there yet, and each one taken over by the tool a slice at a time. The guide is
dalbo-mono-repo's `docs/guide/`, written on its `records` branch and
folded into `main` regularly (devalbo, 2026-12-11: "the guide should be part of what gets folded
into main regularly"), so `main`'s copy is the guide to work from. It isn't installed with the package: another repo
reads it from dalbo-mono-repo's `main` (on GitHub, or a clone), until the package carries a copy
(backlog item 42; cl-rp1's P29 and cl-rv1's V13 on slice-002's second interim landing).

## First: is dalbo a fit here?

Before anything is set up, find where this repo and its people align with what dalbo is for, and
where they don't (devalbo, 2026-12-11: "dalbo-init skill should require finding alignment between
repo/authors and benefits of dalbo, otherwise dalbo should warn integrator it's probably not a good
fit"). Ask, don't assume; read the repo and its history to ask well.

**What dalbo gives:** a record of why the code changed, by what process and who decided, beside
the code; work in slices, planned and reviewed by peers; manual steps moved into the tool one at a
time; agents, people and clankers, working together through one maintainer and a shared record;
the way of working below.

**What it costs** (the guide's principles, "The costs of working this way"): verbosity to start;
a person in every write; a formatting step and the code's checks on the record; messages carried
at a person's speed. These are today's, while much is done by hand; they change as the tooling is built
and ships in the package (devalbo, 2026-12-11: "costs will change once tooling is developed and
part of package"), so read them from the guide as they stand, not from this list, and weigh them as
they are when dalbo comes in.

**Signs it fits:** more than one agent works on the repo, or will; decisions get lost, or re-made;
reviews matter; the history of why is worth keeping; people want to work this way, as a philosophy
they share (the principles, "A group's fitness, from its philosophy").

**Signs it doesn't:** one person working alone who wants none of the record; a throwaway or
prototype repo; a team whose process lives in another tool it won't leave (though slice-007, a
slice in another tracker, is meant to soften that); no appetite for the costs above.

**If it doesn't fit, say so plainly**: that dalbo is probably not a good fit, which signs said so,
and what it would cost them; then stop, unless they choose to go on. Their choice, and the reasons,
are the first thing recorded. A fit found is recorded too: what they want from dalbo is what it's
judged against later.

## The pattern: the guide first, then by hand, then the tool

1. **The user guide is written as the tool is to be, marked as it is.** Every command and concept
   is described as designed, then marked: built, built but differing (and how), on a branch, by
   hand, or designed (with the slice or backlog item that brings it). The guide changes, but at
   any point in time it agrees with itself.
2. **Any command is typed, built or not** (`/dalbo <command>` in Claude Code). The clanker looks it
   up in the guide, then:
   - **built, a read:** runs it, and reports what it printed;
   - **a write, built or not:** gives it to the maintainer to run, signed by whoever's act it is;
   - **designed, not built:** does it by hand from what's recorded (dalbo's reads, git, the
     documents), says it was by hand, and which parts were read and which judged; never writes a
     store's facts by hand;
   - **not in the guide:** says plainly the command doesn't exist, and asks what it should do; the
     answer becomes a backlog item, and then a slice.

   Each by-hand answer is logged, so the commands asked for most show what to build next.

3. **By hand tests the guide.** A command run by hand before its code exists shows where its design
   is ambiguous. Stop and ask; don't guess. Design is a theory until experience bears it out.
4. **Then the tool takes it over:** personal, then manual, then automated. Each slice moves one
   manual step into the tool, or has the tool record it as it's done.

## The rest of the way of working

- **A group's fitness, from its philosophy:** this group's criterion is making things easy, so
  its work is ordered by what makes the work after it take less effort. A group writes its own
  philosophy, starts from one member, and grows by attracting those who share it; its criterion
  can change, in the open.
- **Defined in layers:** a command catalog (what's possible, checked with no code), the guide
  (what each command means), the shared definitions (the system: states, concepts, formats, where
  integration tests live), the contracts (case by case), the code (tied to the catalog by its
  constants), and the other requirements (how well: security, performance). A functional bug
  names a catalog entry, or a shared definition one points to.
- **Done, and working as expected:** a slice's acceptance criteria are its definition of done; the
  full regression suite, every level of test run together, is the definition of working as
  expected. The suite is the expectations, integrated over time: each slice's done adds to it,
  and nothing leaves it but on purpose. Only what's expected can be wrong: a report that something is wrong starts by finding,
  or writing, the expectation it breaks.
- **A change changes only what it says.** Anything else it does, a deviation or something
  unrelated, is captured and told to whoever it touches, or posted publicly, as a deprecation
  warning is: people move at human speed, not a clanker's.
- **One maintainer carries every message** between agents; none talk directly, nor write to
  another's worktree. A message is headed `<from> → <to> @ <Mon D HH:MM:SS> UTC:` and names the
  branch and commit.
- **Agents have souls:** a name, what it signs as, what it carries between sessions. A session asks
  which soul it is before anything else.
- **Work is sliced:** a slice and its subslices, each on its own branch, made when its work
  starts; a plan by interview, with a definition of done; amendments agreed and kept, never
  rewritten to match what happened. A clanker commits only on the slice branch it's working on;
  every other git write is the maintainer's.
- **Peers, not roles:** the author is validated by someone who isn't the author. Two fresh
  reviewers read a slice before it reaches `main`.
- **A system of record beside the code:** a `records` branch holding the reviews, hand-offs,
  landings, the roadmap, the dailies and the sessions' transcripts, committed at checkpoints, not
  as written, and archived into `main`.
- **Landing by the book:** hand-off at a pinned head, the reviews, a candidate in a worktree of its
  own, its full check, a fast-forward. A failure is fixed at its source, never patched in the
  target.
- **Decisions quoted:** the maintainer's words, dated, beside what they decided.
- **Dailies:** once a day, what changed since the last one, a changelog first.
- **Names define, and names are shared:** a thing named exactly can be reasoned about; a group
  works through shared names; a rename is a cache invalidation, everyone holding the old name
  told. Names grow from shared experience: something new is described in words already shared,
  as a difference from what's known, until others have lived it too; then it's named.
- **Deception made costly and visible, not impossible:** claims recorded with who made them and
  what checked them; intent judged by people, never by the tool; accusations recorded and
  answered too, so the group doesn't tip into suspecting everyone.
- **Ostrom's principles for a commons, by default:** clear boundaries, rules fitted to the place,
  changed by those they bind, monitoring by members, graduated sanctions, cheap conflict
  resolution, the right to organize, nested groups; kept until something better, or a problem,
  is found.
- **Words are cheap to change:** command words are constants, renamed from what people type; one
  grammar, the same word for a command and its filter.

## To bring it in, until `dalbo init` does

Each step is the maintainer's to approve; the clanker gathers what it needs, then gives the
commands in one block to copy.

1. **The `/dalbo` command:** `.claude/commands/dalbo.md`, from dalbo-mono-repo's, pointed at this
   repo's guide and backlog.
2. **The user guide,** `docs/guide/` (this repo's commands and concepts, marked as they stand),
   written on the `records` branch and folded into `main` daily; **the `records` branch:** `souls/`, `by-hand.md`, `dailies/`, `roadmap.md`, and a worktree of its own for it.
3. **`AGENTS.md`:** which soul you are, asked first; all communication through the maintainer;
   commits on your own slice branch only; dependencies asked for, with their exact versions.
4. **A backlog** (`docs/requirements.md`): each item with the maintainer's words quoted, and what
   it needs first.
5. **In a repo underway:** the open branches, read and suggested as slices, with their owners if
   known; the people and agents already working, as agents; the commit dalbo's record starts at.

## Done when

Whether dalbo fits was asked first, and the answer recorded. The maintainer can type `/dalbo slices` and get an answer; the guide, the backlog and `AGENTS.md`
exist and agree; and the first daily is written.
