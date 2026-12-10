# dAlbo's user guide

Started 2026-12-10, not complete (devalbo, 2026-12-10: "let's get one started (not complete) with
what we have so far right away"). A page per top-level command: what it's for, how to run it, an
example. What a command promises case by case is its contract, in
[docs/dalbo/features/](../../features/README.md); this guide is how to use it.

## What dalbo tracks

A few major things a repo has that dalbo tracks and updates. The major concepts:

- **Slice:** a piece of work, with an id dalbo gives (`slice-002`), a name, an owner and a state.
  A slice can have its own **subslices** (`slice-002a`), and subslice subslices (`slice-002a3`). A slice/subslice lands on `main` or its
  parent's branch via merge candidates. A branch is started when a slice is initiated, `slice-NNN-<name>`.

- **(Merge) Candidate:** a target branch's proposed next commit: the approved branches merged together on
  a branch of its own, checked as a whole. **Landing** fast-forwards the target to a candidate that
  passed. (slice-003c)

- **Store:** a detail, pertinent during dev from a documentation history perspective and in figuring out how to track artifacts/documents vs facts/assertions about those artifacts and documents ; where the facts are kept: two per machine now, SQLite and Evolu, written together;
  later a JSON store on the `records` branch, the system of record, so the history is in git.

- **Plan:** a slice's written intent, in parts: a three-part slice's design contract,
  implementation plan and verification plan, a small slice's one plan. Each is approved by someone
  other than its author before building starts. (slice-002)

- **Hand-off:** a slice's branch offered for review at a pinned commit. **Review:** a reviewer's
  verdict on a hand-off: approved, approved with findings, another look asked, or changes asked.
  (slice-003b) Handoffs enable a slice's code/branch to join a merge candidate and be merged into `main`, or a parent slice's branch.

Some supporting concepts:
- **Agent:** who does the work and signs what's written: a **person** (`devalbo`) or a
  **clanker**, an AI agent with a name and a short form it signs as (`cl-albo1`).
- **Role:** what an agent may do, granted and revoked, across the whole repo or in one slice: an
  `assigner` approves a design, a `go-ahead` lets building start, a reviewer reviews. A repo's
  roles are the ones its workflow's rules name. (slice-002)
- **Workflow:** the states a slice goes through and the moves between them, each move guarded by
  rules (who may make it, what must be approved first). A repo defines its own in
  `dalbo/workflows.json`; a slice picks one when it starts, `three-part` or `small` by default.
  (slice-002c; until then the states are fixed)
- **Decision:** a question asked during a slice and its answer, with who gave it. (slice-002)
- **Run:** one go of the repo's checks at a commit, with its tasks and one verdict. (slice-003a)
- **Relay:** the server Evolu stores sync through.

How they fit together:

```mermaid
flowchart TD
  agent["agent<br/>(person or clanker)"] -->|holds| role
  agent -->|owns, writes| slice
  slice -->|has subslices| slice
  workflow -->|its states and moves| slice
  slice -->|plan parts, approved| plan
  slice -->|answers| decision
  slice -->|branch at a head| handoff["hand-off"]
  run -->|the check at the head| handoff
  handoff -->|verdicts| review
  handoff -->|approved, carried in| candidate
  run -->|its full check| candidate
  candidate -->|fast-forwarded to| landing["landing on main<br/>or the parent"]
  landing -->|moves to landed| slice
```

Every one of them is written to the stores; the commands below read and write them.

## Every command, as a tree

Each command, its subcommands, and down the chain to the options each takes. Unmarked is in dalbo
now; `(slice-NNN)` is on the way, in the slice that brings it.

```text
dalbo
├── slice                           a piece of work: slice.md
│   ├── add                         a new slice; dalbo gives the id
│   │   ├── --name "<name>"           required
│   │   ├── --parent <slice>          a subslice, under its parent
│   │   ├── --plan <path>             its plan, until a start records one
│   │   └── <writes>
│   ├── assign <slice> <agent>      an owner
│   │   ├── --note "<text>"
│   │   └── <writes>
│   ├── set <slice>                 a state, an owner or a note
│   │   ├── --state <state>
│   │   ├── --owner <agent>
│   │   ├── --note "<text>"
│   │   └── <writes>
│   └── start <slice>               its branch and plan, by its workflow (slice-002a)
├── slices                          list the slices: slices.md
│   ├── --state <state>
│   ├── --owner <agent>
│   └── <reads>
├── facts                           (slice-002a2)
│   └── copy                        a lost or short store refilled from the other
├── check                           the checks, one verdict, recorded as a run (slice-003a)
├── handoff                         a branch at a pinned head, for review (slice-003b)
├── handoffs                        list the hand-offs (slice-003b)
├── review                          a verdict on a hand-off (slice-003b)
├── candidate                       the target's proposed next commit (slice-003c)
│   ├── build <branch>...           build the merge, run its stages
│   ├── show [<candidate>]          one, in full
│   ├── list                        every one, newest first
│   ├── retry <candidate>           a new attempt from the stage that failed
│   ├── abandon <candidate>         give one up; its slices back to rework
│   └── land <candidate>            fast-forward the target to it
├── relay                           the Evolu relay: relay.md
│   └── --port <port>                 4398 unless given
└── help                            every command's usage: help.md

<writes>  --author <agent>  [--relay <ws url>]                       to sqlite and evolu both
<reads>   [--store sqlite|evolu]  [--author <agent>]  [--relay <ws url>]   from one; sqlite by default
<state>   planned | backlog | building | landed-on-parent | landed-on-main | dropped
```

The options of the commands on the way are their slices' to design; they're added here as each is
built.

From the repo's root, every command is `pnpm dalbo <command>`. `pnpm dalbo help` prints them all.

## The commands dalbo has now

| Command                            | What it's for                                         | Page                   |
| ---------------------------------- | ----------------------------------------------------- | ---------------------- |
| `dalbo slice add`, `assign`, `set` | add a slice, give it an owner, move it through states | [slice.md](slice.md)   |
| `dalbo slices`                     | list the slices, by state or owner                    | [slices.md](slices.md) |
| `dalbo relay`                      | run the relay the Evolu stores sync through           | [relay.md](relay.md)   |
| `dalbo help`                       | print every command's usage                           | [help.md](help.md)     |

## On the way, by the slice that brings it

| Command                                                             | Slice       |
| ------------------------------------------------------------------- | ----------- |
| `dalbo slice start`: a slice's branch and plan, by its workflow     | slice-002a  |
| `dalbo facts copy`: a lost or short store refilled; `DALBO_AUTHOR`  | slice-002a2 |
| `dalbo check` and its runs                                          | slice-003a  |
| `dalbo handoff`, `handoffs`, `review`                               | slice-003b  |
| `dalbo candidate build`, `show`, `list`, `retry`, `abandon`, `land` | slice-003c  |

A slice that adds or changes a command adds or changes its page here, with its contract.

## What every command shares

- **Writes are signed.** A write needs `--author <agent>`: a person's name (`devalbo`), or a
  clanker's short form (`cl-albo1`). It goes to both stores, SQLite and Evolu, and prints a line a
  fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`.
- **Reads come from one store,** SQLite unless `--store evolu` (which reads as an `--author`).
- **The stores are per machine,** outside the repo, shared by every worktree:
  `~/.local/share/dalbo/<repo-id>/`. `DALBO_STORE_DIR` puts them elsewhere.
- **Exit codes:** 0 done, 2 unable. A refusal is `dalbo: <CODE>: <what's wrong>`, then what to do
  on the next line.
- **Color** only on a terminal, none with `NO_COLOR`. `DALBO_TIMINGS=1` adds timings on stderr.

Every case: [common.md](../../features/common.md).
