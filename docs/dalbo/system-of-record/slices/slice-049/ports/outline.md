# slice-049's sixth step: each part has its own ports. An outline

By cl-albo1, 2026-12-30 (UTC), on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. **Not a plan yet:** slices 062f to 062h move much of what's counted here, and steps 3 and 5 change how a part is given things. The plan is written, and all of this counted again, once those are on `main`. What done means is agreed, [steps.md](../steps.md), step 6.

## What's there to go by

- **51 of 78 outside things are used by one part alone,** [ports-by-part.output.txt](ports-by-part.output.txt).
- **What the shared packages use that the language hasn't,** by the compiler, [outside-language.output.txt](outside-language.output.txt):

  | Package                     | Files | What                                                             |
  | --------------------------- | ----- | ---------------------------------------------------------------- |
  | `brands`, `store-interface` | none  |                                                                  |
  | `facts`                     | 4     | hashing, `TextEncoder`, `btoa`, `URL`, a timer and `performance` |
  | `store-json`                | 2     | hashing, `TextEncoder`                                           |
  | `limits`                    | 1     | `URL`; a tool of the repo's, and no part of dalbo                |

  In `dalbo` itself, `adapters` apart, it's `TextEncoder`, `TextDecoder` and hashing, in the stores' care and what's recorded above all, and `node:*` in 18 files, 13 of them for `node:path` alone.

- **`PART_TABLE` says which packages a part may use, and not which parts.** All but one of its 13 rows are alike. So "a part may not take another's" is held by nothing today, and the table is a contract: it needs a new field.

## How it would go

1. **The table first:** `PART_TABLE` has the parts as the proposal has them, and each says which other parts it may use. What goes against it today is counted, and only goes down. By that alone nothing moves, and no new knot is tied while the rest is built.
2. **The list comes apart:** each shape of `ports.ts` goes to the part that uses it, by `pnpm codemod move`, one part a commit. What several use stays, as the ground's.
3. **`facts` and `code` are cut by who asks,** as `Facts` has 18 things for the stores' care alone: a list for each, in place of one for all.
4. **The making comes apart:** each part has its own file for Node, and `adapters/node.ts` joins them.
5. **The middle uses the language and what it's given:** paths joined, text encoded and hashes made are asked for. A lint rule refuses the rest, `node:*` and the web's, but in the files that make the real things.

**Each is a slice of its own, 1 first.** 5 needs none of 2 to 4, so it can go beside them.

## To be settled in the plan

- **What a path is, with no `node:path`:** 13 files join, and a few ask for a folder's name or the whole of a path. A few lines of our own would do for `/`; Windows isn't looked at.
- **Hashing is asked for, and is async in a browser,** `crypto.subtle`. In `facts` it is already.
- **Encoding text is pure,** so it could be ours in the middle, in place of asked for. Which is simpler is tried on `factId.ts`.
- **AGENTS.md's line that web APIs are allowed in the core** would go: devalbo's to approve, with the plan.
- **A fence with it:** nothing outside `adapters/` and `bin/` imports from `adapters/node/` (item 434): none does once slice-062g is mended.
