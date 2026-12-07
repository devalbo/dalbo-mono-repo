# `dalbo slice assign`

```text
dalbo slice assign <slice> (<agent> | --owner <agent>) [--note "<text>"] [--author <agent>]
```

Gives a slice an owner: a `sliceUpdate` fact with the owner (and the note, if given). The agent is
given once, bare or as `--owner`. [Every command](common.md) holds too.

| Id        | Given                           | Comes back                                                                                                                                                       | Exit | Test               |
| --------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------------------ |
| ASSIGN-01 | `slice assign slice-001 cl-vk7` | `dalbo: slice-001 assigned … to sqlite and evolu`                                                                                                                | 0    | —                  |
| ASSIGN-02 | `--owner cl-vk7`, with `--note` | The same; the note kept                                                                                                                                          | 0    | —                  |
| ASSIGN-03 | No agent                        | `dalbo: AGENT_INVALID: no agent to assign` / `give it after the slice, or as --owner`                                                                            | 2    | —                  |
| ASSIGN-04 | The agent both ways             | `dalbo: AGENT_INVALID: the agent is given twice, as cl-vk7 and as --owner cl-albo1` / `give it once`; no usage                                                   | 2    | —                  |
| ASSIGN-05 | A slice not added               | `dalbo: SLICE_NOT_FOUND: no slice slice-009` / `add it before assigning it: pnpm dalbo slice add --name "<name>" --author …`, the command with this one's author | 2    | `sliceAdd.test.ts` |

ASSIGN-05 says what to do on a line of its own since slice-002a1's Design 22 (devalbo, 2026-12-07:
"get them into 2a1").
