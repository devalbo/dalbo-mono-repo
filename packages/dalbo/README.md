# dalbo

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code. Git records what
changed; dalbo records why, by what process, and who decided (devalbo, 2026-12-10: "what we're
really trying to do here is to create the system of record about the workflows and requirements
that drive changes in git repos", then "(at least code changes)").

The dAlbo CLI and its store, as promoted so far. The rest of dalbo is in the archive
([`archive/dalbo`](../../archive/dalbo/README.md)), and comes back a slice at a time
([the backlog](../../docs/requirements.md)).

It gets there by moving manual processes into the tool, recorded by it (devalbo, 2026-12-06: "i think
the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""): each
command takes over a step people and agents did by hand, or records it as it's done.

## What it does now

Slices: add them, assign them, move them through their states, list them. Every write goes to two
stores, SQLite and Evolu, signed by its author; a read comes from one.

```text
dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] <writes>
dalbo slice assign <slice> <agent> [--note "<text>"] <writes>
dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
dalbo slices [--state <state>] [--owner <agent>] <reads>
dalbo relay [--port 4398]
dalbo help

writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
states: planned backlog building landed-on-parent landed-on-main dropped
```

From the repo's root: `pnpm dalbo <command>`.

- **Ids come from dalbo.** `slice add` takes none: a slice gets the next number (`slice-002`), or
  with `--parent` its parent's next child, a letter under a number and a number under a letter
  (`slice-002a`, `slice-002a1`).
- **States move as the table allows** (`SLICE_MOVES` in `src/facts/sliceSchema.ts`, drawn in
  [the slice lifecycle](../../docs/dalbo/slice-lifecycle.md)). A move it doesn't hold is refused.
- **The stores** are per machine, outside the repo, shared by every worktree:
  `~/.local/share/dalbo/<repo-id>/` (the repo id is the start of its first commit), holding
  `dalbo-db.sqlite` and `dalbo-db-evolu/`. `DALBO_STORE_DIR` puts them elsewhere;
  `TEST_DALBO_STORE_DIR` is the folder itself, for tests of the real binary, with no git asked.
- **Evolu syncs through a relay.** `dalbo relay` serves one on port 4398; a command that opens
  Evolu with none running waits up to 5 seconds for it, then goes on.
- **Exit codes:** 0 done, 2 unable. An error prints `dalbo: <CODE>: <message>`.

## Where the code is

| Folder                              | What                                                                                                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `bin/dalbo.ts`                      | The binary: runs the command line and exits once its output is flushed                                                                   |
| `src/cli/`                          | The command line (Optique), its usage, and what it prints                                                                                |
| `src/commands/`                     | What each command does, through the ports, so tests run them on fakes                                                                    |
| `src/adapters/`                     | The ports (processes, files, git read-only, the stores) and their Node versions                                                          |
| `src/facts/`                        | The schema (`FACTS`, defined once), the tables each store derives from it, the SQLite and Evolu stores behind one `FactStore`, the relay |
| `tests/unit/`, `tests/integration/` | Unit tests on the fake context; the real binary on a store of its own                                                                    |

Every string is a brand (`dalbo-brands`, [`packages/brands`](../brands/README.md)), parsed where it comes in.
Coverage is held at 100%.

## Its design

The design records are still the archive's, in
[`archive/dalbo/docs/design/`](../../archive/dalbo/docs/design/) (001 first; 018 for the two
stores; 019 for the move into this repo; 021 for the command log). How the promoted code was cut and
why is in [slice-001's plan](../../docs/dalbo/plans/slice-001-promote-minimum.md).
