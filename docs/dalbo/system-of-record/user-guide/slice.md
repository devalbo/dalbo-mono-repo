# `dalbo slice`: add, assign, set

A slice is a piece of work with an id, a name, an owner and a state, and maybe a parent: a subslice
(`slice-002a`) lands on its parent's branch, a slice at the top on `main`. How a slice goes from
the backlog to landed is [the slice lifecycle](../../slice-lifecycle.md).

## `dalbo slice add`: a new slice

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

## `dalbo slice assign`: an owner

```sh
pnpm dalbo slice assign <slice> <agent> [--note "<text>"] --author <agent>
```

```sh
$ pnpm dalbo slice assign slice-002a3 cl-vk7 --author devalbo
```

Contract: [slice-assign.md](../../features/slice-assign.md).

## `dalbo slice set`: a state, an owner or a note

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

The states are to become a repo's own, in its workflow (`dalbo/workflows.json`; slice-002's record
formats design, slice-002c builds it).
