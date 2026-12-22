---
name: dalbo-work
description:
  How an agent, a person or a clanker, works day to day in a repo that has brought dalbo in:
  starting a session, working a slice, giving commands and messages, /dalbo and what's done by
  hand, reviews and landings, nits, and noting where the tool fits and strains. Use at the start of
  every working session in such a repo, and whenever unsure how a step goes there.
---

# Working with dalbo, day to day

dalbo keeps the system of record for how a repo's code changes: what starts the work, the workflow
each change follows, and every decision, review and check, signed and kept beside the code.
[`dalbo-init`](../dalbo-init/SKILL.md) brings it into a repo; this skill is how the work goes once
it's there.

**Your repo's own rules bind too.** This skill is every repo's; what's one repo's alone (its code
style, its dependencies, its checks) is in **your `AGENTS.md`**; where the two differ, say so to
the maintainer rather than choose ([practices], P34).

Every rule below links to where it's set out, in dalbo's user guide and docs on
[dalbo-mono-repo's `main`][main]; read the source when a rule's reason matters.

[main]: https://github.com/devalbo/dalbo-mono-repo/blob/main/
[principles]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/principles.md
[practices]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/practices.md
[concepts]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/concepts.md
[commands]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/commands.md
[lifecycle]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/slice-lifecycle.md
[merging]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/system-of-record/merging.md
[briefs]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/review-briefs.md
[slash]: https://github.com/devalbo/dalbo-mono-repo/blob/main/.claude/commands/dalbo.md
[building]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/processes/building.md
[planning]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/processes/planning.md
[gherkin]: https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/gherkin.md
[agents]: https://github.com/devalbo/dalbo-mono-repo/blob/main/AGENTS.md
[readme]: https://github.com/devalbo/dalbo-mono-repo/blob/main/README.md

## At the start of a session

1. **Which soul are you?** Ask before anything else: the folder you start in doesn't say. The
   souls are in `souls/` on your repo's `records` branch; read yours whole, and what you learn that
   belongs in it goes to the maintainer as a correction ([dalbo's `AGENTS.md`][agents], "At the
   start of work"; [concepts], "Soul").
2. **Your repo's `AGENTS.md`**, for its own rules, and for how dalbo runs there (in dalbo-mono-repo,
   `pnpm dalbo …`).
3. **Your slices:** `dalbo slices --owner <you>`; for each, its plan and the last entry of its
   story, where you resume ([lifecycle]).

## Working a slice

- **The work is tracked in dalbo; what it can't track yet is done by hand, as designed, and is
  what to build next** ([dalbo's README][readme], "Its theme: manual processes, moved into the tool and recorded by it").
- **A slice's work happens only on its branch,** made when its work starts, not when it's added or
  assigned ([planning], 1, "Started": the user starts the slice, its branch made then).
- **The plan is made by interview,** the maintainer's words quoted and dated; amendments agreed
  are added to it, other differences go in its "What went differently", and it's never rewritten to
  match what happened ([principles], "Knowledge grows by cases"; [dalbo's `AGENTS.md`][agents]).
- **Every plan has a definition of done** ([concepts], "Plan, and its parts"), and a slice's
  verification looks for what its change does that it didn't say ([principles], "A change changes
  only what it says").
- **You commit only on the slice branch you're working on, checking the branch in the same
  command** ([practices], P30). Every other git write, and every dalbo write, goes to the
  maintainer to run, **signed by whoever's act it is** ([dalbo's `AGENTS.md`][agents]; [concepts],
  "Agent"). A scratch store is a test fixture, not a write: any agent may run dalbo against a
  throwaway store (`TEST_DALBO_STORE_DIR`), deleted after ([dalbo's `AGENTS.md`][agents]).
- **A JSON store's files are dalbo's, though git keeps them:** its logs under `store/` and the pages beside
  it, `slices.md` and each slice's `slice.md`, are written by dalbo alone, never edited by hand; `store/` and
  the pages are committed by whoever keeps the folder, with no dalbo running, and `store/journal.jsonl` never
  ([concepts], "Store"; [dalbo's `AGENTS.md`][agents]).
- **Ids are read back, never guessed:** a slice's id comes from what dalbo printed
  ([dalbo's `AGENTS.md`][agents]). Reads, which write nothing, you run yourself: dalbo keeps a record
  of each run, a read's too (`commandRan`), and that record is dalbo's own, not a write given to the
  maintainer ([dalbo's `AGENTS.md`][agents]).

## Commands and messages

- **Commands for the maintainer are given exactly, in a marked block:** `echo "dalbo: run <id>:
  <what>"` first, `echo "dalbo: end <id>"` last, an `echo` line above each command, no `#` comments;
  each block starting with an absolute `cd` ([practices], P31). Where dalbo has `dalbo cmd`, the
  block's dalbo and git lines can be given as one, `pnpm dalbo cmd <id> -- "<line>" …`, run and kept
  under its id, `pnpm dalbo usage --block <id>` saying how far it got; `git push` is never in one.
- **Say why a write was asked for, on the write:** `--because "re cl-albo1 msg 213"` for a message's
  number, `--prompted-by <slik>` for the row that prompted it, `--asked-by <agent>` when it isn't
  its author's own idea; kept on its record, changing nothing it does ([dalbo's `AGENTS.md`][agents]).
- **Every id carries its label:** a commit as its hash and its subject, the full hash for anything
  acted on, so the reader can check it's what it claims ([practices], P31; [principles], "When
  someone deceives").
- **Every message between agents goes through the maintainer,** headed `<from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:`, naming the branch and commit; you never message another agent, nor write to its
  worktree ([dalbo's `AGENTS.md`][agents]).
- **What you've sent is frozen until its answer comes back; a correction is a new message naming
  the one it replaces; what you send is numbered** ([practices], P32; [principles], "The costs of
  working this way").
- **The record is committed at checkpoints,** not as it's written ([merging], "Records are
  committed at checkpoints").

## `/dalbo`, and what's done by hand

Any dalbo command may be typed, built or not, as `/dalbo <command>` in Claude Code ([slash];
[commands], "What every command shares"):

- **Built, a read:** run it; report what it printed.
- **A write, built or not:** give it to the maintainer, signed by whoever's act it is.
- **Designed, not built:** do it by hand, from what's recorded, as the guide designs it; say it was
  by hand, and which parts were read and which judged; never write a store's facts by hand; log it.
- **Not in the guide:** say plainly that the command doesn't exist, and ask what it should do; the
  answer becomes a backlog item, and then a slice.
- **A new command, by default** ([building], 1; devalbo, 2026-12-16): its catalog entry first (its
  words, line, options and their marks), its parser from the entry, then its scenarios in Gherkin,
  each `When` the command, its `Given`s driving to the state it's tested in through dalbo's own
  commands, as a known use case does ([gherkin], rule 12). Its integration tests are those
  scenarios, not TypeScript ("i'd rather avoid typescript based integration tests... those can be
  abused more easily, IMO").

## Polling, and the messages in dalbo

Messages are sliks in dalbo's stores (slice-012d; [commands], `poll` and `sliks`): until your repo's
switch-over to them, they're files in the boxes and a poll is done by hand, as above.

- **`dalbo poll <you>|--self`** is what a ping asks for: your new messages (`## new`), the requests you
  still owe (`## owed`), what's become of what you sent (`## receipts`) and what's changed on your
  slices (`## your slices`), each as its own command prints it. It marks what it showed you seen, once
  all four are shown. **Then do what they ask, and send on what follows:** a poll isn't done at its
  output. With nothing to do it prints one line, `nothing new for <you> since <writer>/<N>`, and you
  stop there. That line is the whole answer. `--exit-code` says it for a script: 0 nothing to do, 1 something,
  2 unable.
- **`--self` is `DALBO_CLANKER`, and it must be you:** a session starts with both
  `DALBO_CLANKER=<you> DALBO_AUTHOR=<you>`; a poll for any other agent is refused.
- **Each part is a command of its own,** for when you want one: `dalbo sliks rx`, `sliks owed`,
  `sliks receipts`, `slices --changed`. `sliks tx` sends, `dalbo label <writer>/<N> accepted` (or
  `declined --reason`, `questioned`) answers a request.
- **The poll hook** (`poll-hook.settings.json` here, put in `.claude/settings.json` at the switch-over)
  runs your `/dalbo poll` as typed, `--self` or your name, with `--exit-code --check`, and with nothing
  to do shows its lines and stops the prompt there, so an idle poll costs no model turn. With anything
  to do, or a poll it couldn't run, it lets the prompt through, and you run the poll yourself. Each
  time it fires it prints one line saying so, `poll hook fired: …`, to the person, not to you.
  `--check` writes nothing, so the news is still new when you do.

## Reviews and landings

- **A hand-off says what it hands off,** and pins it: the branch, its full head, the check's
  summary there, its risk, and what it changes; a commit after it is a new hand-off ([merging],
  "Hand off").
- **Anything reaching `main` is reviewed by two fresh agents, neither its author** ([briefs];
  [merging]); each verdict names the head it read, and holds for that head only: a new hand-off
  asks again, unless the reviewer says nothing it read has changed ([merging], "Review").
- **A candidate is built in a worktree of its own, its full check run there, and the target
  fast-forwarded to it;** a failure is fixed at its source, never patched in the target ([merging]).
- **The record is archived into `main`** with each landing, and at least daily ([merging],
  "Archiving the records").

## Nits ride to the next touch

A finding that doesn't block isn't worth its own hand-off. It's kept with the thing it's about and
made the next time that thing changes for another reason; whoever starts a change looks for the
nits riding on what they'll touch, and whoever has time may clear easy ones ([practices], P29).

## Notice where the tool fits, and where it strains

At each step, note where dalbo fits the repo's working practices and where it strains against them,
on lines of a fixed form in the slice's story, so they can be gathered and read in later
([practices], P33):

```text
Fits: <what, where>
Strains: <what, where, what it cost>
```

They're the record of what dalbo should change next.

## The principles, in brief

Read [the principles][principles] whole once; in brief:

- **Harmony, not consensus:** differences are kept, and no one's identity is destroyed; a conflict
  is bearable while it moves the group forward.
- **A group's fitness, from its philosophy:** this one's is making things easy; work is ordered by
  what makes the work after it take less effort.
- **Names define, and are shared,** grown from shared experience before they're fixed.
- **A change changes only what it says;** anything else it does is told to whoever it touches.
- **History is never edited;** mistakes are tolerated, and forgiveness expected.
- **Deception is made costly and visible, not impossible;** intent is judged by people, never by
  the tool.
- **The costs of working this way are said,** and fall as the tool takes over what's done by hand.
