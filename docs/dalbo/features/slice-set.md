# `dalbo slice set`

**On `main`:** built by slice-001; the cases here are slice-002a1's, which reach `main` when slice-002a lands ([where they stand](README.md#where-they-stand)).

```text
dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] --author <agent>
```

Sets a slice's state, owner or note: a `sliceUpdate` fact; what isn't given stays as it was. A
state is a move the lifecycle allows from the state it's in (`SLICE_MOVES`, drawn in
[the lifecycle](../slice-lifecycle.md)); a slice's first state may be any. Some moves are allowed
and warned about (`SMELLY_MOVES`): landing without ever being `building`. [Every
command](common.md) holds too.

The moves: from `planned` or `backlog` to any other open state, `landed-on-parent`,
`landed-on-main` or `dropped`; from `building` back to `planned` or `backlog`, or on to a landing
or `dropped`; from `dropped` back to `planned` or `backlog`. The landings are final. Only a part
can be `landed-on-parent`.

| Id     | Given                                                                              | Comes back                                                                                                                                                                                                               | Exit | Test |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---- |
| SET-01 | A move the lifecycle allows (`--state building` from `planned`)                    | `dalbo: slice-001 set … to sqlite and evolu`                                                                                                                                                                             | 0    | —    |
| SET-02 | `--owner`, or `--note`, alone                                                      | `dalbo: … set …`; the state as it was                                                                                                                                                                                    | 0    | —    |
| SET-03 | A landing from `planned` or `backlog`                                              | SET-01's line, then `dalbo: slice-002 moved from backlog to landed-on-main without being building: allowed, and a smell` / `next time, when its work starts: pnpm dalbo slice set slice-002 --state building --author …` | 0    | —    |
| SET-04 | `building` back to `planned`; `dropped` back to `backlog`                          | SET-01's line, no warning                                                                                                                                                                                                | 0    | —    |
| SET-05 | Nothing given                                                                      | `dalbo: NOTHING_TO_SET: nothing to set` / `give --state, --owner or --note`                                                                                                                                              | 2    | —    |
| SET-06 | A slice not added                                                                  | `dalbo: SLICE_NOT_FOUND: no slice slice-009` / `add it before setting it`                                                                                                                                                | 2    | —    |
| SET-07 | `landed-on-parent` for a slice at the top                                          | `dalbo: SLICE_MOVE_INVALID: slice-002 has no parent to land on` / `a slice at the top lands on main`                                                                                                                     | 2    | —    |
| SET-08 | A move the lifecycle doesn't allow (`dropped` to `landed-on-main`; from a landing) | `dalbo: SLICE_MOVE_INVALID: slice-003 can't move from dropped to landed-on-main` / `the moves are drawn in docs/dalbo/slice-lifecycle.md`                                                                                | 2    | —    |
| SET-09 | The state it's in already, nothing else                                            | `dalbo: slice-003 is dropped already: nothing written`                                                                                                                                                                   | 0    | —    |
