# dalbo's commands

Every command, its subcommands and their options, then each command in turn. Every command's noun
is a [concept](concepts.md), by the same name. What a command promises, case by case, is its
contract, in [docs/dalbo/features/](../../features/README.md); where it writes is
[the stores](stores.md).

From the repo's root, every command is `pnpm dalbo <command>`; `pnpm dalbo help` prints them all.

## Every command, as a tree

Each command, its subcommands, and down the chain to the options each takes. Unmarked is in dalbo
now; `(slice-NNN)` is on the way, in the slice that brings it; its options are added as it's built.

```text
dalbo
├── slice                           a piece of work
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
│   ├── start <slice>               its branch and plan, by its workflow (slice-002a)
│   └── approve <slice> <part>      a plan part approved at its blob (slice-002c)
├── slices                          list the slices
│   ├── --state <state>
│   ├── --owner <agent>
│   └── <reads>
├── facts                           (slice-002a2)
│   └── copy                        a store refilled from another: stores.md
├── check                           the checks, one verdict, recorded as a check run (slice-003a)
├── handoff                         a branch at a pinned head, for review (slice-003b)
├── handoffs                        list the handoffs (slice-003b)
├── review                          a verdict on a handoff (slice-003b)
├── candidate                       the target's proposed next commit (slice-003c)
│   ├── build <branch>...           build the merge, run its stages
│   ├── show [<candidate>]          one, in full
│   ├── list                        every one, newest first
│   ├── retry <candidate>           a new attempt from the stage that failed
│   ├── abandon <candidate>         give one up; its slices back to rework
│   └── land <candidate>            fast-forward the target to it
├── relay                           the Evolu relay: stores.md
│   └── --port <port>                 4398 unless given
└── help                            every command's usage

<writes>  --author <agent>  [--relay <ws url>]                       to sqlite and evolu both
<reads>   [--store sqlite|evolu]  [--author <agent>]  [--relay <ws url>]   from one; sqlite by default
<state>   planned | backlog | building | landed-on-parent | landed-on-main | dropped
```

## What every command shares

- **Typed before it's built.** In a Claude Code session, `/dalbo <command>` runs any command
  here: dalbo's own if it has it; if not, a clanker does it by hand as this page designs it, says
  so, and logs it in [`by-hand.md`](../by-hand.md), so the commands asked for most show what to
  build next (backlog item 35).
- **Writes are signed.** A write needs `--author <agent>`: a person's name (`devalbo`), or a
  clanker's short form (`cl-albo1`). It's written to every [store](stores.md), a line a fact.
- **Reads come from one store,** SQLite unless `--store evolu` (which reads as an `--author`).
- **Exit codes:** 0 done, 2 unable. A refusal is `dalbo: <CODE>: <what's wrong>`, then what to do
  on the next line.
- **Color** only on a terminal, none with `NO_COLOR`. `DALBO_TIMINGS=1` adds timings on stderr.

Every case: [common.md](../../features/common.md).

## `dalbo slice`: add, assign, set

A slice is a piece of work with an id, a name, an owner and a state, and maybe a parent: a subslice
(`slice-002a`) lands on its parent's branch, a slice at the top on `main`. How a slice moves
from state to state, and which command moves it, is [in the concepts](concepts.md#how-a-slice-moves-in-the-default-workflow).

### `dalbo slice add`: a new slice

```sh
pnpm dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] --author <agent>
```

The id is never given: dalbo takes the next (`slice-003`; under `slice-003`, `slice-003a`; under
`slice-003a`, `slice-003a1`) and prints it. Read it from what's printed, never guess it.

```sh
$ pnpm dalbo slice add --parent slice-002a --name "gherkin integration tests" --author devalbo
dalbo: slice-002a3 added v-bbcFUp to sqlite and evolu
```

Contract: [slice-add.md](../../features/slice-add.md).

### `dalbo slice assign`: an owner

```sh
pnpm dalbo slice assign <slice> <agent> [--note "<text>"] --author <agent>
```

```sh
$ pnpm dalbo slice assign slice-002a3 cl-vk7 --author devalbo
```

Contract: [slice-assign.md](../../features/slice-assign.md).

### `dalbo slice set`: a state, an owner or a note

```sh
pnpm dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] --author <agent>
```

What isn't given stays as it was. The states: `planned`, `backlog`, `building`,
`landed-on-parent`, `landed-on-main`, `dropped`. A state must be a move the lifecycle allows from
the one it's in; a move it doesn't is refused, saying so. Landing without ever being `building` is
allowed, and warned about. The landings are final.

```sh
$ pnpm dalbo slice set slice-002a3 --state building --author devalbo
```

Contract: [slice-set.md](../../features/slice-set.md).

The states are to become a repo's own, its [workflow](concepts.md#workflow) (slice-002c).

## `dalbo slices`: list the slices

```sh
pnpm dalbo slices [--state <state>] [--owner <agent>] [--store sqlite|evolu] [--author <agent>]
```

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

Contract: [slices.md](../../features/slices.md).

## `dalbo relay`

Evolu's relay: [the stores](stores.md#the-relay-what-evolu-needs).

## `dalbo help`: the usage

```sh
pnpm dalbo help
```

Prints `usage:`, a line a command, then what writes, reads and states take. It works on any Node,
so it's there even when the others refuse an older one. A command dalbo doesn't have prints the
same, and exits 2.

Contract: ALL-05 to ALL-07 in [common.md](../../features/common.md).

## On the way

Each is written here as its slice designs it, and its concept first:

| Command                                                             | Concept                                                                  | Slice       |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------- |
| `dalbo slice start`                                                 | [workflow](concepts.md#workflow), [plan](concepts.md#plan-and-its-parts) | slice-002a  |
| `dalbo facts copy`; `DALBO_AUTHOR`                                  | [stores](stores.md#when-a-store-goes-wrong)                              | slice-002a2 |
| `dalbo slice approve`                                               | [plan](concepts.md#plan-and-its-parts)                                   | slice-002c  |
| `dalbo check`                                                       | [check run](concepts.md#check-run-and-task-run)                          | slice-003a  |
| `dalbo handoff`, `handoffs`, `review`                               | [handoff](concepts.md#handoff), [review](concepts.md#review-and-verdict) | slice-003b  |
| `dalbo candidate build`, `show`, `list`, `retry`, `abandon`, `land` | [candidate](concepts.md#merge-candidate), [landing](concepts.md#landing) | slice-003c  |
| `dalbo slik`, `skein`; `slice add --from-skein`                     | [slik and skein](concepts.md#slik-and-skein)                             | backlog 25  |
| `dalbo observation add`, `assess`; `observations`                   | [observation](concepts.md#observation)                                   | backlog 33  |
