# `dalbo slice start`

**On `main`: designed, not built.** slice-002a builds it; until it lands, `main` has no `slice start` ([where they stand](README.md#where-they-stand)).

```text
dalbo slice start <slice> (--plan-from <file> | --title "<title>") [--short <name>] [--onto <branch>] --author <agent>
```

Run once, by the maintainer, for a slice that's added and has no state yet or is `planned`. It
checks everything before it writes; records `sliceStarted` (and `planned`, for a slice with no
state); writes the plan, filled in, to `docs/dalbo/plans/<branch>.md` in the working copy; and
prints the maintainer's three git commands. dalbo makes no git writes. [Every command](common.md)
holds too.

- **The branch** is `<slice>-<short>`. The short name is `--short`, else the plan's own, else the
  title's first three words, lowercased and joined by hyphens.
- **It starts on** `main` for a slice at the top; for a part, its parent's recorded branch, or
  `--onto` when the parent has no start recorded.
- **The plan** is `--plan-from`'s file, read against `docs/dalbo/plans/TEMPLATE.md`, or, with
  `--title`, drafted from the template: the how-to paragraph left out, the date filled in. Its
  title line and branch line are filled in with the slice's id and branch, nothing else.

## Started

| Id       | Given                                                    | Comes back                                                                                                                                                                                                                                                                                                                                                                                                                                             | Exit | Test |
| -------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---- |
| START-01 | An added slice, `--title "Validate slice start"`         | `For the maintainer, git (from Code's by-hand implementer):`, then `git switch -c slice-001-validate-slice-start <main's head>`, `git add docs/dalbo/plans/slice-001-validate-slice-start.md`, `git commit -m 'slice-001 its plan'`; then `dalbo: slice-001 sliceStarted …` and `dalbo: slice-001 sliceUpdate …`; then `dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md` | 0    | —    |
| START-02 | START-01's plan in the working copy                      | `# slice-001: Validate slice start`, ``Branch `slice-001-validate-slice-start` ``, no "How to use this template", `**State: drafted <today>, not approved yet.**`                                                                                                                                                                                                                                                                                      | —    | —    |
| START-03 | `--plan-from` a plan written from the template           | As START-01; the file's text, its title and branch lines filled in                                                                                                                                                                                                                                                                                                                                                                                     | 0    | —    |
| START-04 | A slice already `planned`                                | Only `sliceStarted` written                                                                                                                                                                                                                                                                                                                                                                                                                            | 0    | —    |
| START-05 | A part, its parent started                               | `… starts on slice-001a-a-part, from slice-001-validate-slice-start, …`; `git switch -c` from that branch's head                                                                                                                                                                                                                                                                                                                                       | 0    | —    |
| START-06 | A part whose parent has no start, with `--onto <branch>` | Starts on `--onto`                                                                                                                                                                                                                                                                                                                                                                                                                                     | 0    | —    |
| START-07 | A part whose parent is `dropped`, or landed              | Started, then `dalbo: slice-001, which slice-001b is part of, is dropped` / `started all the same; if its work isn't over: pnpm dalbo slice set slice-001 --state planned --author …`                                                                                                                                                                                                                                                                  | 0    | —    |

## Refused, nothing written

| Id       | Given                                               | Comes back                                                                                                                                                                                                                                      | Exit | Test |
| -------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- |
| START-10 | A slice not added                                   | `dalbo: SLICE_NOT_FOUND: no slice slice-009` / `add it before starting it: pnpm dalbo slice add --name "<name>" --author …`                                                                                                                     | 2    | —    |
| START-11 | A slice started already                             | `dalbo: SLICE_STARTED: slice-001 started already, at …, with … on …` / `a slice starts once: pnpm dalbo slices says how its branch stands`; checked before the plan                                                                             | 2    | —    |
| START-12 | A slice past `planned` (`building`)                 | `dalbo: SLICE_MOVE_INVALID: slice-003 is building` / `slice start takes a slice with no state yet, or planned`                                                                                                                                  | 2    | —    |
| START-13 | A part whose parent has no start, no `--onto`       | `dalbo: ONTO_INVALID: slice-004 has no start recorded` / `give --onto with the branch it's on`                                                                                                                                                  | 2    | —    |
| START-14 | `--onto` other than the parent's recorded branch    | `dalbo: ONTO_INVALID: slice-001a starts on slice-001-validate-slice-start, not main` / `leave out --onto`                                                                                                                                       | 2    | —    |
| START-15 | `--onto` a branch that isn't there                  | `dalbo: BRANCH_NOT_FOUND: no branch nowhere to start on` / `make or fetch it, then start again`                                                                                                                                                 | 2    | —    |
| START-16 | The branch there already                            | `dalbo: BRANCH_EXISTS: branch slice-002-taken is there already` / `give --short for another branch`                                                                                                                                             | 2    | —    |
| START-17 | A file at the plan's path already                   | `dalbo: PLAN_EXISTS: docs/dalbo/plans/… is in the working copy already, where slice start writes the plan` / `move it aside, or give --short for another branch and plan`; the file left as it was                                              | 2    | —    |
| START-18 | `--plan-from` a file that isn't there               | `dalbo: PLAN_INVALID: no plan at /nope.md` / `give --plan-from a plan's file, or --title for dalbo to draft one`                                                                                                                                | 2    | —    |
| START-19 | The template itself, its title unfilled             | `dalbo: PLAN_INVALID: the plan isn't the template: its title isn't filled in` / `put the plan's title in place of <title>, or give --title`                                                                                                     | 2    | —    |
| START-20 | A `##` heading renamed (or added, missing, moved)   | `dalbo: PLAN_INVALID: the plan isn't the template: its headings aren't the template's: "## Goal" is expected where it has "## Aim"` / `every ## heading of docs/dalbo/plans/TEMPLATE.md, in order, each bare or ending in one note in brackets` | 2    | —    |
| START-21 | A plan naming another slice                         | `dalbo: PLAN_INVALID: the plan names slice-007, not slice-002` / `start slice-007 with it, or leave its id slice-NNN`                                                                                                                           | 2    | —    |
| START-22 | A branch line naming the slice, its short `<short>` | `dalbo: PLAN_INVALID: the plan isn't the template: its branch line names slice-006 but still says <short>: it's half filled in` / `leave it slice-NNN-<short>, for slice start to fill in, or fill in both`                                     | 2    | —    |
| START-23 | `--short` against the plan's own                    | `dalbo: PLAN_INVALID: the plan's short name is mine, not --short theirs` / `leave out --short, or leave the plan's short name <short>`                                                                                                          | 2    | —    |
| START-24 | A title with no letters or digits, no `--short`     | `dalbo: PLAN_INVALID: the plan's title gives no short name` / `give --short`                                                                                                                                                                    | 2    | —    |
| START-25 | Both `--plan-from` and `--title`, or neither        | The usage                                                                                                                                                                                                                                       | 2    | —    |

## Recorded, the plan not written

| Id       | Given                         | Comes back                                                                                                                                                                                                                                                                                                                     | Exit | Test |
| -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---- |
| START-30 | The plans folder not writable | The plan's text on stdout; on stderr `dalbo: PLAN_WRITE_FAILED: slice-003 is started, but its plan couldn't be written to …: Error: EACCES: …` / `its text is on stdout (this on stderr): make docs/dalbo/plans writable and save it there; pnpm dalbo slices then gives the git commands`; no git commands; the facts written | 2    | —    |

START-30's facts are written before the plan, on purpose (devalbo, 2026-12-06: "shouldn't the
file/plan being written depend on the facts being written?"); `slices` then says the plan is
missing (SLICES-08).

START-03, START-04, START-06 and START-25 weren't run when this was written (START-03 and
START-06 were, in slice-002a's validation, with the words of then); the verifier writes their
words down as their tests are written.
