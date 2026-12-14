# Where dalbo stands

For a repo that uses dalbo, or is thinking of taking something from it: what dalbo does today, what
can be taken now, and what's coming. Written first for bfg-mono-repo's clankers, to review for
what they'd want to bring in from the tooling (devalbo, 2026-12-12: "do we have a "current state of
things" doc we can share with bfg clankers to review if there's anything for them they might want to
integrate from a tooling perspective?"). Kept by the planner, current at each archive; the
[dailies](../dalbo/system-of-record/dailies/) say what changed day by day, and this page says
where things stand.

**As of 2026-12-12:** `main` at `879caa0`; slice-002's branch, `slice-002-slice-start`, at
`cb1ff51`, with slice-002a landed on it; `records` at `eb743c8`.

## What dalbo does today

**On `main`:** slices, kept as signed facts in two stores, SQLite and Evolu, written to both.

```text
dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] --author <agent>
dalbo slice assign <slice> <agent>                                 --author <agent>
dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] --author <agent>
dalbo slices [--state <state>] [--owner <agent>]
dalbo relay, dalbo help
```

Ids come from dalbo, never given (`slice-002`, its subslices `slice-002a`, `slice-002a1`). Six
states, fixed in the code: `planned`, `backlog`, `building`, `landed-on-parent`, `landed-on-main`,
`dropped`; every move between them held to one table, and the smelly ones made and warned about.

**On slice-002's branch, not yet on `main`** (slice-002a, landed on its parent 2026-12-12):

- **`slice start`:** a slice starts once, from a plan, written from the template or drafted by
  dalbo from a title; the start recorded, the plan written into the working copy, and the three git
  commands that make its branch printed for a person to run. `slices` then says, in plain words,
  when a started slice's branch isn't as it should be, and what to do.
- **The stores kept in parity:** a read reads both and every command refuses when they differ
  (`STORE_PARITY`), naming the gap; `facts copy` closes it. A fact's author is part of what's
  compared.
- **`DALBO_AUTHOR`,** set once a shell, in place of `--author` on every command.
- **Every command's contract a Gherkin feature,** run as integration tests (quickpickle 1.11.2),
  each case a scenario with its contract id, written to a [style guide](gherkin.md).

**Not installable yet.** dalbo runs from this repo (`pnpm dalbo`); a repo takes it in once it
installs from GitHub and `dalbo init` sets its stores up (backlog item 42). Until then, what another
repo can take is the way of working, below, and the patterns behind the code.

## What can be taken now

Each by hand, with no dalbo code needed; each links its one home.

| What                                  | What it gives                                                                                                                                        | Where                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **The message pattern, and inboxes**  | every message numbered and headed, an answer naming its request, long ones as files in the sender's box, an inbox each; "awaited" seen, not guessed  | [P32](practices.md), [messages](processes/messages.md)                                    |
| **The board**                         | what's in flight in one file: requests awaited, command blocks not yet run, each agent's head                                                        | [messages](processes/messages.md#the-board)                                               |
| **Marked command blocks**             | every block given to a person to run framed `dalbo: run <word-id>` … `dalbo: end <word-id>`, so its output is found and named                        | [P31](practices.md)                                                                       |
| **Processes apart from souls**        | how things are done written once, by kind of work; who does it only in the souls, so moving work changes a soul, not a process                       | [P38](practices.md), [processes](processes/README.md)                                     |
| **The scribe codes only to unblock**  | the one keeping work moving may fix what blocks it, and says it's a smell when it does more                                                          | [P37](practices.md)                                                                       |
| **Nits ride to the next touch**       | a non-blocking finding kept with what it's about, made when that's next changed, never its own round: the nitlist                                    | [P29](practices.md)                                                                       |
| **A parent reviewed whole**           | once a slice's subslices have landed, the slice reviewed again as one, for the seams                                                                 | [P36](practices.md)                                                                       |
| **Good Gherkin, to a style guide**    | eleven rules for features that read as contracts; refusals as outlines with an id column (quickpickle reads only an outline's first Examples table)  | [gherkin](gherkin.md), [P35](practices.md)                                                |
| **`/dalbo <command>`** in Claude Code | any dalbo command typed, built or not; one not built done by hand, as designed, and logged, so what's wanted most shows                              | `.claude/commands/dalbo.md` on `main`; [by-hand.md](../dalbo/system-of-record/by-hand.md) |
| **The two skills**                    | `dalbo-init`, bringing the way of working into a repo, and `dalbo-work`, every repo's rules for an agent day to day, each to its source              | `packages/dalbo/skills/` on `main`                                                        |
| **The guide's layers**                | a command catalog, its meaning, the shared definitions, the contracts, the code, the other requirements: a bug reported against the layer it's about | [the guide](README.md#how-dalbo-is-defined-the-layers)                                    |

Taken from bfg-mono-repo, and changed here: the [practices](practices.md) (each marked adopted,
designed or not adopted), the plan templates, the review verdicts (bfg's four), the dailies. What
dalbo-mono-repo changed in them, and why, is in each practice.

## What's coming, in order

From the [roadmap](../dalbo/system-of-record/roadmap.md); the store's states are the truth where
they differ.

1. **slice-003a, the format release:** every fact's schema; the workflow's states read from
   `dalbo/workflows.json`, a repo's own; **the JSON store**, files on a `records` branch with
   Markdown renderings, kept in parity; `dalbo check`, `runs`, `verdict`: the checks as one recorded
   verdict.
2. **slice-003b:** `handoff`, `handoffs`, `review`: a branch at a pinned head, and verdicts on it.
3. **slice-003c:** `dalbo candidate` build, show, list, retry, abandon, land: the merge built and
   checked in its own worktree, and the target fast-forwarded to it.
4. **slice-002b to 002e:** `decide` and decisions; `slice approve` and `slice pick-up` with the
   workflow's guards; `agent add`; the end-to-end tier. Then slice-002 lands on `main`.
5. **Not ordered yet:** `dalbo init` and installing from GitHub (item 42), `dalbo slik` for messages
   (item 25), `dalbo status` (item 22), `dalbo daily` (item 45), observations, a slice mapped to
   another tracker's issue (slice-007, a spike).

**For bfg's slice record** (slice-402, bfg's side in bfg-mono-repo's `docs/plans/slice-402/`): the
record formats it asked for are designed in slice-002's `formats.md` and ship with slice-003a.

## What we'd like back

What bfg would take, what it would want changed first, and what it has that dalbo should take:
answered to the planner through devalbo, as a message ([messages](processes/messages.md)).
