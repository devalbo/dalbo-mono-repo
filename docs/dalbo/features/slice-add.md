# `dalbo slice add`

**On `main`:** built by slice-001; the cases here are slice-002a1's, which reach `main` when slice-002a lands ([where they stand](README.md#where-they-stand)).

```text
dalbo slice add --name "<name>" [--parent <slice>] [--plan <path>] --author <agent>
```

Adds a slice: a `slice` fact with its name, its parent, and its plan's path if there's one. The id
is never given: dalbo takes the next by the scheme (`slice-001`, `slice-002`; under `slice-001`,
`slice-001a`, then `slice-001b`; under `slice-001a`, `slice-001a1`). It's written to both stores.
[Every command](common.md) holds too.

| Id     | Given                                           | Comes back                                                                  | Exit | Test |
| ------ | ----------------------------------------------- | --------------------------------------------------------------------------- | ---- | ---- |
| ADD-01 | A name and an author, no slices yet             | `dalbo: slice-001 added … to sqlite and evolu`                              | 0    | —    |
| ADD-02 | Another at the top                              | The next number: `slice-002 added …`                                        | 0    | —    |
| ADD-03 | `--parent slice-001`                            | Its next child: `slice-001a added …`, then `slice-001b`                     | 0    | —    |
| ADD-04 | `--parent` of a slice not added                 | `dalbo: SLICE_NOT_FOUND: no slice slice-009 to be the parent: add it first` | 2    | —    |
| ADD-05 | `--parent` of a slice with every child id taken | `dalbo: SLICE_INVALID: … has all its children already`                      | 2    | —    |
| ADD-06 | No `--author`                                   | ALL-01                                                                      | 2    | —    |
| ADD-07 | `--plan <path>`                                 | The path kept on the slice; `slices` shows it until a start records its own | 0    | —    |

ADD-04 and ADD-05 are still one line, not yet a refusal with what to do on its own line
(slice-002a1's Design 13 moved `slice start`'s and `slices`' over; `slice add` is to follow).

ADD-05 and ADD-07 weren't run when this was written.
