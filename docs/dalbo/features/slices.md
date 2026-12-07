# `dalbo slices`

```text
dalbo slices [--state <state>] [--owner <agent>] [--author <agent>]
```

Every slice as its facts make it now, a line each, parts indented under their parent: id, state,
owner, name, `part of <parent>`, `plan <path>`, `note: <note>` (`-` for no state or owner). For
a started slice still open, it asks git what its branch holds and says so under its line when it
isn't as it should be; then the maintainer's git commands again for each slice that needs them.
It reads both stores and refuses when they differ (ALL-14); it writes nothing. [Every
command](common.md) holds too.

| Id        | Given                                                                  | Comes back                                                                                                                                                                                      | Exit | Test |
| --------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| SLICES-01 | No slices                                                              | `dalbo: no slices`                                                                                                                                                                              | 0    | —    |
| SLICES-02 | Slices, some parts                                                     | A line each, by id (slice-2 before slice-10), a part indented two under its parent                                                                                                              | 0    | —    |
| SLICES-03 | `--state dropped`, `--owner cl-vk7`                                    | Only those slices                                                                                                                                                                               | 0    | —    |
| SLICES-04 | Started, its branch made with the plan as written                      | Its line, nothing more                                                                                                                                                                          | 0    | —    |
| SLICES-05 | Started, branch not made                                               | `started, but branch slice-001-validate-slice-start isn't made` / `run the git commands below`, under its line; then, after every slice, the three commands, as START-01 printed them           | 0    | —    |
| SLICES-06 | Started, the branch made, no commit of its own beyond where it started | `started, but branch … has no commit of its own …`, then its commands                                                                                                                           | 0    | —    |
| SLICES-07 | The branch's first commit adds the plan, changed since the start       | `plan changed since its start`, plain: normal, not a fault                                                                                                                                      | 0    | —    |
| SLICES-08 | Started, branch not made, the plan not in the working copy             | SLICES-05, then `dalbo: slice-003's plan isn't at docs/dalbo/plans/… in the working copy` / `git add needs it there`, then its commands                                                         | 0    | —    |
| SLICES-09 | The branch's first commit doesn't add the plan's path                  | `started, but the first commit on slice-003-other-plan (…) adds other.md, not its plan` / `docs/dalbo/plans/slice-003-other-plan.md`                                                            | 0    | —    |
| SLICES-10 | A part merged into its parent's branch, still open                     | `merged into slice-001-top` / `set its state to landed-on-parent: pnpm dalbo slice set slice-001a --state landed-on-parent`, with `--author …` when `slices` was given it (ALL-13); no commands | 0    | —    |
| SLICES-11 | A slice at the top merged into `main`, still open                      | The same, `landed-on-main`                                                                                                                                                                      | 0    | —    |
| SLICES-12 | The branch it started on is gone                                       | `started on …, but there's no branch … now, …` / what to do                                                                                                                                     | 0    | —    |
| SLICES-13 | A slice landed or dropped                                              | Its line; its branch isn't looked at                                                                                                                                                            | 0    | —    |
| SLICES-14 | Two starts of one slice (two stores, two machines)                     | The first holds; ties at the same moment broken by fact id                                                                                                                                      | 0    | —    |

SLICES-06 and SLICES-12's exact words, and SLICES-01, SLICES-11 and SLICES-14, weren't run when
this was written; they're from the code and slice-002a1's plan, and the verifier writes them down
as their tests are written.
