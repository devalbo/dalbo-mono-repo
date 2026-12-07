# Every command

What holds for every dalbo command, before its own contract. [How contracts are kept](README.md).

## Output

- A refusal is `dalbo: <CODE>: <what's wrong>` on one line, then what to do on the next, indented
  two. Wrapped text carries on indented four, so it never reads as what to do.
- A warning is `dalbo: <what's odd>`, then what to do, indented two; the command still succeeds.
- A command dalbo suggests is whole, as it's pasted: `pnpm dalbo …`, with `--author` on a write
  (the suggesting command's author; for `slices`, its `--author`, else the slice's last writer).
- Color and wrapping only on a terminal, each stream by its own (stdout sent to a file leaves
  stderr's refusal wrapped), and no color when `NO_COLOR` is set: ids, states, names and notes, and
  warnings set apart. Piped, the words are the same, plain.
- `DALBO_TIMINGS=1` adds, after the output, on stderr: "dalbo: timings, in ms, … in all:", then
  each store's open, lists, writes and close (SQLite and Evolu apart) and each git command, with
  how long it took.
- A write prints one line a fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`, with
  "(already in sqlite)", "(already in evolu)" or "(already in both)" when a store had it.

## Cases

| Id     | Given                                                                     | Comes back                                                                                                                                                                                                                                                                                        | Exit | Test             |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------- |
| ALL-01 | A write with no `--author` (`slice add --name "x"`)                       | `dalbo: AUTHOR_REQUIRED: every write says who` / `name yourself with --author`                                                                                                                                                                                                                    | 2    | —                |
| ALL-02 | A read from Evolu with no `--author` (`slices --store evolu`)             | `dalbo: AUTHOR_REQUIRED: --store evolu reads as an author` / `name this agent with --author`                                                                                                                                                                                                      | 2    | —                |
| ALL-03 | Run outside the repo (no `pnpm-workspace.yaml` at or above)               | `dalbo: ROOT_NOT_FOUND: no pnpm-workspace.yaml at or above …` / `run dalbo in the repo`                                                                                                                                                                                                           | 2    | —                |
| ALL-04 | A Node older than the repo's `.nvmrc` asks for                            | `dalbo: NODE_TOO_OLD: this is Node …, and the repo's .nvmrc asks for 26` / `run nvm use, then dalbo again`; no store opened                                                                                                                                                                       | 2    | —                |
| ALL-05 | `help` on an older Node                                                   | The usage                                                                                                                                                                                                                                                                                         | 0    | —                |
| ALL-06 | `help`                                                                    | `usage:`, a line a command, then the writes', reads' and states' lines                                                                                                                                                                                                                            | 0    | —                |
| ALL-07 | A command dalbo doesn't have (`frobnicate`)                               | The usage                                                                                                                                                                                                                                                                                         | 2    | —                |
| ALL-08 | An option's or argument's value it can't read (`slices --state nonsense`) | `dalbo: VALUE_INVALID: --state: nonsense can't be read as STATE` / `give planned, backlog, building, landed-on-parent, landed-on-main, or dropped`; no usage. A value that isn't one of a list says the value's own rule instead (`--author`: `an agent is lowercase letters, digits and dashes`) | 2    | `values.test.ts` |
| ALL-09 | A store refuses a write                                                   | `dalbo: STORE_WRITE_FAILED: …` / `run it again`; the facts before it stay written                                                                                                                                                                                                                 | 2    | —                |
| ALL-10 | A command that sets nothing new (a state it's in already)                 | Nothing written, said so; see SET-09                                                                                                                                                                                                                                                              | 0    | —                |

ALL-08 is dalbo's own refusal since slice-002a1's Design 22 (devalbo, 2026-12-07: "get them into
2a1"); before, it was Optique's and zod's words, then the usage. Optique's other refusals (an
option unknown, missing, or given twice) are still its words, then the usage.

ALL-05, ALL-09 and ALL-10 weren't run when this was written; they're from the code and
slice-002a1's plan.
