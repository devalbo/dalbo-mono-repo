# `dalbo slice assign`

**On `main`:** built by slice-001; the cases here are slice-002a1's, which reach `main` when slice-002a lands ([where they stand](README.md#where-they-stand)).

```text
dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] --author <agent>
```

Gives a slice an owner: a `sliceUpdate` fact with the owner (and the note, if given). The agent is
given once, bare or as `--owner`. [Every command](common.md) holds too.

| Id        | Given                           | Comes back                                                                                                     | Exit | Test |
| --------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| ASSIGN-01 | `slice assign slice-001 cl-vk7` | `dalbo: slice-001 assigned … to sqlite and evolu`                                                              | 0    | —    |
| ASSIGN-02 | `--owner cl-vk7`, with `--note` | The same; the note kept                                                                                        | 0    | —    |
| ASSIGN-03 | No agent                        | `dalbo: AGENT_INVALID: no agent to assign` / `give it after the slice, or as --owner`                          | 2    | —    |
| ASSIGN-04 | The agent both ways             | `dalbo: AGENT_INVALID: the agent is given twice, as cl-vk7 and as --owner cl-albo1` / `give it once`; no usage | 2    | —    |
| ASSIGN-05 | A slice not added               | `dalbo: SLICE_NOT_FOUND: no slice slice-009: add it before assigning it`                                       | 2    | —    |

ASSIGN-05 is still one line, not yet a refusal with what to do on its own line (slice-002a1's
Design 13 moves commands over as they're touched).
