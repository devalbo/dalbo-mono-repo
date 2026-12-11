# Every command

What holds for every dalbo command, before its own contract. [How contracts are kept](README.md).

## Output

- A refusal is `dalbo: <CODE>: <what's wrong>` on one line, then what to do on the next, indented
  two. Wrapped text carries on indented four, so it never reads as what to do.
- A warning is `dalbo: <what's odd>`, then what to do, indented two; the command still succeeds.
- A command dalbo suggests is whole, as it's pasted: `pnpm dalbo …`, with `--author` when the
  suggesting command was given it, and without when `DALBO_AUTHOR` named the author, as it will
  again (slice-002a2, Design 2).

## The author

Every command that touches the stores (all but `help` and `relay`), a read as much as a write,
runs as an author: `--author`, or else `DALBO_AUTHOR`, set once per shell (`export
DALBO_AUTHOR=<you>`); `--author` overrides it (slice-002a2, Design 2; devalbo: "i don't want to
always have to set --author flag").

- Color and wrapping only on a terminal, each stream by its own (stdout sent to a file leaves
  stderr's refusal wrapped), and no color when `NO_COLOR` is set: ids, states, names and notes, and
  warnings set apart. Piped, the words are the same, plain.
- `DALBO_TIMINGS=1` adds, after the output, on stderr: "dalbo: timings, in ms, … in all:", then
  each store's open, lists, writes and close (SQLite and Evolu apart) and each git command, with
  how long it took.
- A write prints one line a fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`, with
  "(already there)" when the store had it (SQLite's say, under parity; slice-002a2).

## The stores

Every command that touches the stores opens one: `DevParityStore`, which writes to SQLite, then
the author's own Evolu database, and reads SQLite and every author's Evolu database, refusing
when they differ (slice-002a2, Design 1; devalbo: "i thought we were keeping parity in all aspects
for both from the outset"). `DALBO_STORE=sqlite|evolu|parity` picks one alone, for tests and
diagnosis; `parity` unless set. Once the stores differ, every command refuses until `pnpm dalbo
facts copy` copies over what each is missing (Design 5).

## Cases

| Id     | Given                                                                                                           | Comes back                                                                                                                                                                                                                                                                                                                                               | Exit | Test                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------- |
| ALL-01 | A command that touches the stores with neither `--author` nor `DALBO_AUTHOR` (`slice add --name "x"`, `slices`) | `dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one` / `set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>`                                                                                                                                                                                                          | 2    | `storeAccess.test.ts`, `main.test.ts`, `bin.test.ts`       |
| ALL-02 | `DALBO_AUTHOR` set, no `--author`                                                                               | Runs as `DALBO_AUTHOR`'s agent, its facts signed so; a read too, Evolu's as SQLite's                                                                                                                                                                                                                                                                     | 0    | `storeAccess.test.ts`, `mainWrites.test.ts`, `bin.test.ts` |
| ALL-11 | `--author` and `DALBO_AUTHOR` both                                                                              | Runs as `--author`'s agent; a command it suggests keeps `--author`                                                                                                                                                                                                                                                                                       | 0    | `storeAccess.test.ts`, `mainWrites.test.ts`                |
| ALL-12 | `DALBO_AUTHOR` that isn't an agent (`Not An Agent`)                                                             | `dalbo: VALUE_INVALID: DALBO_AUTHOR: Not An Agent can't be read as AGENT` / `an agent is lowercase letters, digits and dashes`                                                                                                                                                                                                                           | 2    | `storeAccess.test.ts`                                      |
| ALL-13 | A command suggested after `DALBO_AUTHOR` named the author                                                       | Without `--author` (`… pnpm dalbo slice set slice-001 --state building`)                                                                                                                                                                                                                                                                                 | 0    | `mainWrites.test.ts`, `renderSlices.test.ts`               |
| ALL-03 | Run outside the repo (no `pnpm-workspace.yaml` at or above)                                                     | `dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above …` / `run dalbo in the repo`                                                                                                                                                                                                                                                                  | 2    | —                                                          |
| ALL-04 | A Node older than the repo's `.nvmrc` asks for                                                                  | `dalbo: NODE_TOO_OLD: this is Node …, and the repo's .nvmrc asks for 26` / `run nvm use, then dalbo again`; no store opened                                                                                                                                                                                                                              | 2    | —                                                          |
| ALL-05 | `help` on an older Node                                                                                         | The usage                                                                                                                                                                                                                                                                                                                                                | 0    | —                                                          |
| ALL-06 | `help`                                                                                                          | `usage:`, a line a command, then the writes', reads', author's and states' lines                                                                                                                                                                                                                                                                         | 0    | —                                                          |
| ALL-07 | A command dalbo doesn't have (`frobnicate`)                                                                     | The usage                                                                                                                                                                                                                                                                                                                                                | 2    | —                                                          |
| ALL-08 | An option's or argument's value it can't read (`slices --state nonsense`)                                       | `dalbo: VALUE_INVALID: --state: nonsense can't be read as STATE` / `give planned, backlog, building, landed-on-parent, landed-on-main, or dropped`; no usage. A value that isn't one of a list says the value's own rule instead (`--author`: `an agent is lowercase letters, digits and dashes`)                                                        | 2    | `values.test.ts`                                           |
| ALL-09 | A store refuses a write (Evolu, its folder read-only)                                                           | `dalbo: STORE_WRITE_FAILED: evolu didn't take them (Evolu didn't store the facts: UnknownError: attempt to write a readonly database)`, Evolu's own error objects never printed / `sqlite took them, so copying them to evolu completes the write: pnpm dalbo facts copy`; what SQLite took stays; SQLite refusing: `they weren't written: run it again` | 2    | `storeAccess.test.ts`                                      |
| ALL-14 | The stores differ (a fact in SQLite and in no Evolu database, or the other way)                                 | `dalbo: STORE_PARITY: the stores differ: slice slice-001 … isn't in evolu` (each fact, `; ` between) / `copy what each is missing: pnpm dalbo facts copy`, a fact missing from Evolu copied by its author (`--author cl-b`, `, then ` between); every command refuses so                                                                                 | 2    | `storeAccess.test.ts`, `bin.test.ts`                       |
| ALL-15 | `DALBO_STORE=sqlite` or `evolu`                                                                                 | That store alone, read and written; a write's line says `to sqlite` or `to evolu`                                                                                                                                                                                                                                                                        | 0    | `storeChoice.test.ts`, `sliceView.test.ts`, `bin.test.ts`  |
| ALL-16 | `DALBO_STORE` it can't read (`postgres`)                                                                        | `dalbo: VALUE_INVALID: DALBO_STORE: postgres can't be read as STORE` / `give sqlite, evolu, or parity, or leave it unset for parity`                                                                                                                                                                                                                     | 2    | `storeChoice.test.ts`                                      |
| ALL-17 | `--store` given (gone in slice-002a2)                                                                           | Optique's words, `Unexpected option or argument: "--store".`, a blank line, ``Did you mean `--state`?``, then the usage                                                                                                                                                                                                                                  | 2    | `main.test.ts`                                             |
| ALL-10 | A command that sets nothing new (a state it's in already)                                                       | Nothing written, said so; see SET-09                                                                                                                                                                                                                                                                                                                     | 0    | —                                                          |

ALL-08 is dalbo's own refusal since slice-002a1's Design 22 (devalbo, 2026-12-07: "get them into
2a1"); before, it was Optique's and zod's words, then the usage. Optique's other refusals (an
option unknown, missing, or given twice) are still its words, then the usage.

ALL-05, ALL-09 and ALL-10 weren't run when this was written; they're from the code and
slice-002a1's plan.
