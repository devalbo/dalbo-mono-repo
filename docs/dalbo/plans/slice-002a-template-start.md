# slice-002a: plan template and slice start

Branch `slice-002a-template-start`, from `slice-002-slice-start`, merged back into it when it
lands (`landed-on-parent`). Built by clanker-d-albo-vk7, signing as `cl-vk7`. Coordinated by
clanker-d-albo1 (`cl-albo1`). Decided by devalbo.

This plan was generated from its parent's (devalbo, 2026-12-06: "i am ok if subslice plans get
"auto-generated" after initial planning and subslices get auto prepped as well"). It holds no
design of its own: the design is the parent's, approved there, and this file is the part's record
and story.

**State: generated 2026-12-06 from slice-002's approved plan. Changes to the design are amendments
to slice-002's plan, agreed with devalbo through cl-albo1, never made here.**

## Why this part

The first of slice-002's three parts: every slice after it begins with one command (slice-002's
plan, Interview 1).

## Goal, design and contracts

In slice-002's plan, on this branch: `docs/dalbo/plans/slice-002-slice-start.md`, "Goal" and
"Design and contracts (slice-002a)" §1–§5. In short:

- `dalbo slice start <slice> --plan-from <file> [--short <name>] --author <agent>`, run once by
  the maintainer: checks, the plan filled in and hashed, `sliceStarted` recorded, and the git
  commands printed by `Code`'s by-hand implementer.
- `sliceStarted { repo, slice, branch, plan, planBlob, from, at }`, to both stores. The commit is
  inferred from git when asked, never stored.
- The `Code` interface: intents only; the git adapter resolves them; the `Git` port's reads move
  into it.
- `slices` says when a started slice's branch isn't made, or holds another plan.

## Definition of done

Added 2026-12-11 at the whole hand-off, the plan having been generated before the template had one
(devalbo, 2026-12-11, of the hand-off holding the whole against its Goal instead: "if there are
gaps, we should get them filled rather than substitute stuff"). Each line is ticked only where it
holds.

- [x] Every `slice start` and `slices` entry shown on real git, all but SLICES-14, slice-002e's (not
      settable by commands): the `@e2e` ones (START-01 to START-07, START-11, START-14 to START-17,
      START-30; SLICES-04 to SLICES-12) by the validation's runs in a scratch clone, cl-rv1 for
      devalbo, 2026-12-12, every step matched. As scenarios run in `pnpm check`, slice-002e's
      tier.
- [x] Every other entry passes as a scenario in `pnpm check`, all but ALL-09c, `@fails`, backlog
      item 54's (cl-rp1's B): 86 scenarios at its whole review.
- [x] The validation's output recorded for every step: devalbo's run at `4cfd08c` captured all but
      steps 3, 5, 6 and 7, whose cases the run at the whole review recorded, every step matched
      (Results of both, below).
- [x] Its parts landed, each with its own record: slice-002a1 (closeout), slice-002a2 (Done when,
      closeout, cl-rv1's approval at `83deb89`), slice-002a3 with 002a3a (definition of done,
      cl-rv1's approval whole at `8f5c67d`).
- [x] `pnpm check` passes, coverage 100%: at `52a2691`, Node 26.14.0.
- [x] cl-rp1 approves it whole (practice P36; devalbo: "yes to rp1"): approved with findings at
      `98dd28f`, A and B made at `6085e8f`, its approval holding without conditions (cl-rp1's msg 6).

## Implementation steps

slice-002's "Implementation steps (slice-002a)", 1–6, in order, each committed on this branch once
`pnpm check` passes, with a row in the verification record below.

## Validation

slice-002's "Validation". The commands for devalbo are written at step 6, from its outline, and
given to devalbo through cl-albo1.

### Commands for devalbo (final, 2026-12-06, settled with cl-albo1)

In a scratch clone and a store of its own, so the real repo gets no validation branches and the
shared store no facts or migration. Each step says what should come back.

**1.** A scratch clone of 002a's branch, a store of its own, and main made at 002a's head, so the
branches slice start makes hold this dalbo (slice start, the template), not main's.

```sh
SCRATCH=$(mktemp -d)
git clone --quiet --branch slice-002a-template-start \
  /Users/ajb/Projects/devalbo.com/dalbo-mono-repo "$SCRATCH/repo"
cd "$SCRATCH/repo" && git branch main && pnpm install --frozen-lockfile
export DALBO_STORE_DIR="$SCRATCH/store"
```

**2.** A plan drafted from the template, its title filled in.

```sh
sed 's/<title>/Validate slice start/' docs/dalbo/plans/TEMPLATE.md > "$SCRATCH/plan.md"
```

**3.** Add a slice, and start it: two facts written, then the four git commands under
"For the maintainer, git (from Code's by-hand implementer):", then
"slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/…".

```sh
pnpm dalbo slice add --name "validate slice start" --author devalbo
time pnpm dalbo slice start slice-001 --plan-from "$SCRATCH/plan.md" --author devalbo
```

**4.** slices before the commands: "started, branch not made: …", then the commands again.

```sh
time pnpm dalbo slices
```

**5.** Run the four commands step 3 printed, here in `$SCRATCH/repo`. The clone has no
`core.hooksPath`, so the commit hook doesn't run here; the commit is made as git's user.

**6.** slices after: slice-001 planned, its plan, and nothing more said.

```sh
pnpm dalbo slices
```

**7.** Start it again: "dalbo: SLICE_STARTED: slice-001 started already, …", exit 2.

```sh
pnpm dalbo slice start slice-001 --plan-from "$SCRATCH/plan.md" --author devalbo; echo "exit $?"
```

**8.** A branch whose first commit holds another plan: slices says
"started, branch holds another plan: its first commit … adds other.md".

```sh
pnpm dalbo slice add --name "another" --author devalbo
pnpm dalbo slice start slice-002 --plan-from "$SCRATCH/plan.md" --author devalbo
git switch -c slice-002-validate-slice-start main
echo x > other.md && git add other.md && git commit -m "slice-002 something else"
pnpm dalbo slices
```

**9.** A subslice, started on its parent's recorded branch:
"slice-001a starts on slice-001a-a-part, from slice-001-validate-slice-start, …".

```sh
pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo
pnpm dalbo slice start slice-001a --plan-from "$SCRATCH/plan.md" --short a-part --author devalbo
```

**10a.** A part under a parent never started, without `--onto`: refused, naming the parent
("dalbo: ONTO_INVALID: slice-003 has no start recorded: give --onto <its branch>", exit 2).

```sh
pnpm dalbo slice add --name "never started" --author devalbo
pnpm dalbo slice add --name "a part of it" --parent slice-003 --author devalbo
pnpm dalbo slice start slice-003a --plan-from "$SCRATCH/plan.md" --short onto-part \
  --author devalbo; echo "exit $?"
```

**10b.** The same part, with `--onto`:
"slice-003a starts on slice-003a-onto-part, from slice-001-validate-slice-start, …".

```sh
pnpm dalbo slice start slice-003a --plan-from "$SCRATCH/plan.md" --short onto-part \
  --onto slice-001-validate-slice-start --author devalbo
```

**11.** When done.

```sh
cd; rm -r "$SCRATCH"; unset DALBO_STORE_DIR
```

The `time` lines are the timings (a start's write to both stores and its git reads; a list and
its git reads), as slice-001's were taken.

### Results (devalbo's run, 2026-12-06)

devalbo ran the commands at `4cfd08c` (a scratch clone of `slice-002a-template-start` there, as
the printed `git switch -c … 4cfd08cb36e6…` shows), every step as written; the output, as devalbo
gave it, is summarised here, the lines that matter quoted. Steps 3, 5, 6 and 7 weren't captured
(the file says "to be added by devalbo from the terminal"; the clone was removed at step 11): what
the steps after them show is said in their rows, and nothing more is claimed.

| Step | Expected                                                                                 | Came back                                                                                                                                                                                                                                                                         |
| ---- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | A clone, `main` at its head, installed                                                   | First install on Node 24.12.0: "[WARN] Unsupported engine … wanted: {"node":">=26"}", and 6 packages wanting `^24.20.0 \|\| >=26.0.0`. Then `nvm use 26` and `pnpm install` again; the run went on, on Node 26                                                                    |
| 2    | No output                                                                                | No output                                                                                                                                                                                                                                                                         |
| 3    | Two facts, then the four commands, then "slice-001 starts on …"                          | Not captured. Step 4 shows it ran: slice-001 `planned`, its plan `docs/dalbo/plans/slice-001-validate-slice-start.md`, its staging copy there to `cp`. Its timing wasn't captured                                                                                                 |
| 4    | "started, branch not made: …", then the commands again                                   | As expected: "slice-001 planned - validate slice start plan docs/dalbo/plans/slice-001-validate-slice-start.md started, branch not made: run the git commands slice start printed", then the four commands, `git switch -c slice-001-validate-slice-start 4cfd08cb36e6…`; 1.221 s |
| 5    | The four commands run by hand; no hook in the clone                                      | Not captured. Step 9 shows the branch made: slice-001's recorded branch has head `abcf90f`                                                                                                                                                                                        |
| 6    | slice-001 planned, its plan, nothing more said                                           | Not captured. Step 8's `slices` shows it: "slice-001 planned - validate slice start plan docs/dalbo/plans/slice-001-validate-slice-start.md", nothing more said                                                                                                                   |
| 7    | "dalbo: SLICE_STARTED: slice-001 started already, …", exit 2                             | Not captured; nothing later shows it. The refusal is covered by `sliceStart.test.ts` and `main.test.ts`, not by this run                                                                                                                                                          |
| 8    | "started, branch holds another plan: its first commit … adds other.md"                   | As expected: "slice-002 planned - another plan docs/dalbo/plans/slice-002-validate-slice-start.md started, branch holds another plan: its first commit 1f54bdd adds other.md". `slice start` printed the four commands before its two fact lines (see the differences)            |
| 9    | "slice-001a starts on slice-001a-a-part, from slice-001-validate-slice-start, …"         | As expected, word for word; its `git switch -c slice-001a-a-part abcf90fe5700…`, the head of the branch step 5 made                                                                                                                                                               |
| 10a  | "dalbo: ONTO_INVALID: slice-003 has no start recorded: give --onto <its branch>", exit 2 | As expected, word for word; pnpm added "[ELIFECYCLE] Command failed with exit code 2.", then "exit 2"                                                                                                                                                                             |
| 10b  | "slice-003a starts on slice-003a-onto-part, from slice-001-validate-slice-start, …"      | As expected, word for word; its `git switch -c slice-003a-onto-part abcf90fe5700…`                                                                                                                                                                                                |
| 11   | The clone and store removed                                                              | `rm -r` asked about each read-only git object; finished with `rm -rf`                                                                                                                                                                                                             |

### The validation at the whole review (2026-12-12, option A)

devalbo, 2026-12-12, of the definition of done's two open lines (the 23 `@e2e` scenarios never run,
and steps 3, 5, 6 and 7 of the run above never captured): "let's do A", a validation run at the
head in a scratch clone. Written by cl-vk7 from the `@e2e` scenarios' words, each step naming the
ones it shows; run by cl-rv1 for devalbo, its list of writes approved by devalbo first, as
slice-002a2's was. **Not dry-run:** each step's words are the contracts', not a run's, so a step
that comes back otherwise is a finding.

A scratch clone at the head and a store of its own; real git only inside the clone; everything
deleted after. `DALBO_AUTHOR` is set for the shell, so the commands dalbo suggests carry no
`--author`. pnpm echoes each command and adds `[ELIFECYCLE] … exit code 2.` after a refusal;
neither is dalbo's. Where a step shows `slices`, its words are the lines for the slices it names;
the others are as the earlier steps left them.

**1.** The clone, `main` made at the head (so the branches `slice start` makes hold this dalbo),
a store of its own, and no relay listening on dalbo's port. Comes back: nothing but pnpm's install,
and nothing from `lsof`. If `lsof` prints a listener, stop and ask devalbo: the store would sync
through it.

```sh
SCRATCH=$(mktemp -d)
git clone --quiet --branch slice-002a-template-start \
  /Users/ajb/Projects/devalbo.com/dalbo-mono-repo "$SCRATCH/repo"
cd "$SCRATCH/repo" && git branch main && pnpm install --frozen-lockfile
export DALBO_STORE_DIR="$SCRATCH/store" DALBO_AUTHOR=devalbo
unset DALBO_STORE
lsof -nP -iTCP:4398 -sTCP:LISTEN
```

**2.** A plan from the template, its title filled in (`--plan-from`). Comes back: nothing.

```sh
sed 's/<title>/Validate slice start/' docs/dalbo/plans/TEMPLATE.md > "$SCRATCH/plan.md"
```

**3.** START-03: a start from a plan's file, timed. Comes back: "dalbo: slice-001 added … to sqlite
and evolu"; then "For the maintainer, git (from Code's by-hand implementer):", " git switch -c
slice-001-validate-slice-start …" (main's head), " git add
docs/dalbo/plans/slice-001-validate-slice-start.md", " git commit -m 'slice-001 its plan'"; then
"dalbo: slice-001 sliceStarted … to sqlite and evolu", "dalbo: slice-001 sliceUpdate … to sqlite
and evolu", "dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with
docs/dalbo/plans/slice-001-validate-slice-start.md"; the timings on stderr, `git` lines among them.
Then the plan as written: its title "# slice-001: Validate slice start", its branch line starting
"Branch `slice-001-validate-slice-start`." (the template's line goes on; cl-rv1's F4), the rest
the template's.

```sh
pnpm dalbo slice add --name "validate"
DALBO_TIMINGS=1 pnpm dalbo slice start slice-001 --plan-from "$SCRATCH/plan.md"
head -3 docs/dalbo/plans/slice-001-validate-slice-start.md
```

**4.** SLICES-05: its branch not made, timed. Comes back: "slice-001 planned - validate plan
docs/dalbo/plans/slice-001-validate-slice-start.md", then, indented, "started, but branch
slice-001-validate-slice-start isn't made" and "run the git commands below"; then step 3's git
commands again; the timings on stderr.

```sh
DALBO_TIMINGS=1 pnpm dalbo slices
```

**5.** SLICES-06 and cl-rp1's finding 2: the branch made with no commit of its own. Comes back,
under slice-001's line: "started, but branch slice-001-validate-slice-start has no commit of its
own on main", then "switch to it and commit its plan
docs/dalbo/plans/slice-001-validate-slice-start.md, as the git commands below do"; then the
commands, the first " git switch slice-001-validate-slice-start" (no `-c`).

```sh
git switch --quiet -c slice-001-validate-slice-start main
pnpm dalbo slices
```

**6.** The commands step 5 printed, run here, then SLICES-04: the branch made with the plan as
written. Comes back: git's own lines for the commit; then slice-001's line alone, nothing under it.

```sh
git switch slice-001-validate-slice-start
git add docs/dalbo/plans/slice-001-validate-slice-start.md
git commit --quiet -m 'slice-001 its plan'
pnpm dalbo slices
```

**7.** START-11: started again. Comes back: "dalbo: SLICE_STARTED: slice-001 started already, at …,
with docs/dalbo/plans/slice-001-validate-slice-start.md on slice-001-validate-slice-start", then,
indented, "a slice starts once: pnpm dalbo slices says how its branch stands", exit 2.

```sh
pnpm dalbo slice start slice-001 --plan-from "$SCRATCH/plan.md"; echo "exit $?"
```

**8.** START-05: a part, on its parent's recorded branch. Comes back: slice-001a added; the
commands, " git switch -c slice-001a-a-part …" (slice-001's branch's head); "dalbo: slice-001a
starts on slice-001a-a-part, from slice-001-validate-slice-start, with
docs/dalbo/plans/slice-001a-a-part.md". Then its commands run.

```sh
pnpm dalbo slice add --name "a part" --parent slice-001
pnpm dalbo slice start slice-001a --title "A part"
git switch --quiet -c slice-001a-a-part slice-001-validate-slice-start
git add docs/dalbo/plans/slice-001a-a-part.md
git commit --quiet -m 'slice-001a its plan'
```

**9.** START-14: `--onto` other than a part's parent's recorded branch. Comes back: slice-001b added;
"dalbo: ONTO_INVALID: slice-001b starts on slice-001-validate-slice-start, not main", then,
indented, "leave out --onto", exit 2.

```sh
pnpm dalbo slice add --name "another" --parent slice-001
pnpm dalbo slice start slice-001b --title "Another part" --onto main; echo "exit $?"
```

**10.** SLICES-10: a part merged into its parent's branch. Comes back, under slice-001a's line:
"merged into slice-001-validate-slice-start", then "set its state to landed-on-parent: pnpm dalbo
slice set slice-001a --state landed-on-parent" (no `--author`: `DALBO_AUTHOR` named the author).

```sh
git switch --quiet slice-001-validate-slice-start
git merge --quiet --no-ff -m merged slice-001a-a-part
pnpm dalbo slices
```

**11.** START-07: a part whose parent is dropped. Comes back: slice-001 set; slice-001b's start, its
commands and its lines as step 8's, from slice-001-validate-slice-start; then "dalbo: slice-001,
which slice-001b is part of, is dropped", then, indented, "started all the same; if its work isn't
over: pnpm dalbo slice set slice-001 --state planned".

```sh
pnpm dalbo slice set slice-001 --state dropped
pnpm dalbo slice start slice-001b --title "Another part"
```

**12.** SLICES-11: a slice at the top merged into `main`, then set as dalbo says. Comes back:
slice-001 set back to planned; under slice-001's line, "merged into main", then "set its state to
landed-on-main: pnpm dalbo slice set slice-001 --state landed-on-main"; then that command run, as
anyone following dalbo would (cl-rv1's F1; devalbo: "sounds like setup wasn't done/accounted for
properly in test design"): "dalbo: slice-001 set … to sqlite and evolu", then "dalbo: slice-001
moved from planned to landed-on-main without being building: allowed, and a smell", then,
indented, "next time, when its work starts: pnpm dalbo slice set slice-001 --state building".
Landed, slice-001's branch isn't looked at again.

```sh
pnpm dalbo slice set slice-001 --state planned
git switch --quiet main
git merge --quiet --no-ff -m merged slice-001-validate-slice-start
pnpm dalbo slices
pnpm dalbo slice set slice-001 --state landed-on-main
```

**13.** START-01 and START-02, then SLICES-07: drafted from the template with `--title`, the plan
changed before its first commit. Comes back: slice-002 added; its start as step 3's, the branch
`slice-002-drafted-plan`; the plan as written, starting "# slice-002: Drafted plan" and its branch
line, starting "Branch `slice-002-drafted-plan`.", the how-to paragraph left out, "**State: drafted <today>, not approved yet.**"; then, after
its commands are run with the plan changed, under slice-002's line, "plan changed since its start".

```sh
pnpm dalbo slice add --name "drafted"
pnpm dalbo slice start slice-002 --title "Drafted plan"
grep -c "How to use this template" docs/dalbo/plans/slice-002-drafted-plan.md
grep "State: drafted" docs/dalbo/plans/slice-002-drafted-plan.md
echo "More." >> docs/dalbo/plans/slice-002-drafted-plan.md
git switch --quiet -c slice-002-drafted-plan main
git add docs/dalbo/plans/slice-002-drafted-plan.md
git commit --quiet -m 'slice-002 its plan'
pnpm dalbo slices
```

**14.** SLICES-09: a branch whose first commit doesn't add the plan. Comes back: slice-003 started
(branch `slice-003-other-plan`); under its line, "started, but the first commit on
slice-003-other-plan (…) adds other.md", then "not its plan
docs/dalbo/plans/slice-003-other-plan.md" (the code's words; the contract's put "not its plan" on
the first line, as 002a3's story says: whichever comes back is recorded).

```sh
git switch --quiet main
pnpm dalbo slice add --name "other"
pnpm dalbo slice start slice-003 --title "Other plan"
git switch --quiet -c slice-003-other-plan main
echo "Other." > other.md && git add other.md && git commit --quiet -m other
pnpm dalbo slices
```

**15.** SLICES-08: its branch not made, the plan not in the working copy. Comes back, under
slice-003's line: "started, but branch slice-003-other-plan isn't made", "run the git commands
below"; then "dalbo: slice-003's plan isn't at docs/dalbo/plans/slice-003-other-plan.md in the
working copy", then, indented, "git add needs it there"; then its commands.

```sh
git switch --quiet main
git branch -D slice-003-other-plan
mv docs/dalbo/plans/slice-003-other-plan.md "$SCRATCH/"
pnpm dalbo slices
```

**16.** START-06, then SLICES-12 and cl-rp1's finding 4: a part whose parent has no start, with
`--onto`; then the branch it starts on gone. Comes back: slice-004 and slice-004a added; slice-004a
started, "from by-hand"; then, with `by-hand` gone and slice-004a's branch not made, "dalbo:
slice-004a's branch slice-004a-a-part can't be made: there's no branch by-hand now, which it starts
on", then, indented, "bring by-hand back, then pnpm dalbo slices gives the git commands", and no
commands for it; slice-004a's line says "started, but branch slice-004a-a-part isn't made".

```sh
pnpm dalbo slice add --name "fourth"
pnpm dalbo slice add --name "a part" --parent slice-004
git branch by-hand main
pnpm dalbo slice start slice-004a --title "A part" --onto by-hand
git branch -D by-hand
pnpm dalbo slices
```

**17.** SLICES-12, a branch made and the one it started on gone. Comes back: slice-001b's branch
made from its commands (step 11's); then, with `slice-001-validate-slice-start` deleted, under
slice-001b's line: "started on slice-001-validate-slice-start, but there's no branch
slice-001-validate-slice-start now, so the first commit on slice-001b-another-part can't be told",
then "bring slice-001-validate-slice-start back"; and under slice-001a's the same, its branch
`slice-001a-a-part`. Nothing under slice-001's: landed at step 12, its branch isn't looked at.

```sh
git switch --quiet -c slice-001b-another-part slice-001-validate-slice-start
git add docs/dalbo/plans/slice-001b-another-part.md
git commit --quiet -m 'slice-001b its plan'
git branch -D slice-001-validate-slice-start
pnpm dalbo slices
```

**18.** START-15, START-16 and START-17: refused before anything is written. Comes back:
"dalbo: BRANCH_NOT_FOUND: no branch nowhere to start on" / "make or fetch it, then start again";
"dalbo: BRANCH_EXISTS: branch slice-005-taken is there already" / "give --short for another
branch"; "dalbo: PLAN_EXISTS: docs/dalbo/plans/slice-006-mine.md is in the working copy already,
where slice start writes the plan" / "move it aside, or give --short for another branch and plan",
the file left as it was; each exit 2.

```sh
git switch --quiet main
pnpm dalbo slice add --name "a part" --parent slice-004
pnpm dalbo slice start slice-004b --title "A part" --onto nowhere; echo "exit $?"
pnpm dalbo slice add --name "taken"
git branch slice-005-taken main
pnpm dalbo slice start slice-005 --title "Taken"; echo "exit $?"
pnpm dalbo slice add --name "mine"
echo "Mine." > docs/dalbo/plans/slice-006-mine.md
pnpm dalbo slice start slice-006 --title "Mine"; echo "exit $?"
cat docs/dalbo/plans/slice-006-mine.md
```

**19.** START-04: a slice planned already when it's started (cl-rv1's F2; devalbo: "yeah, those
steps make sense"). Comes back: slice-007 added; slice-007 set; the maintainer's git block, " git
switch -c slice-007-planned-first …"; then "dalbo: slice-007 sliceStarted … to sqlite and evolu",
and no `sliceUpdate` line (it's planned already); then "dalbo: slice-007 starts on
slice-007-planned-first, from main, with docs/dalbo/plans/slice-007-planned-first.md"; exit 0.
(cl-rv1's proposal named it slice-008; steps 13 to 18 add slice-002 to slice-006, so it's
slice-007.)

```sh
git switch --quiet main
pnpm dalbo slice add --name "planned first"
pnpm dalbo slice set slice-007 --state planned
pnpm dalbo slice start slice-007 --title "Planned first"; echo "exit $?"
```

**20.** START-30: the plans folder not writable. Comes back: slice-008 added; on stdout, the plan
drafted ("# slice-008: Eighth", its branch line starting "Branch `slice-008-eighth`."); on
stderr, "dalbo: PLAN_WRITE_FAILED: slice-008 is started, but its plan couldn't be written to
docs/dalbo/plans/slice-008-eighth.md: Error: EACCES: …", then, indented, "its text is on stdout
(this on stderr): make docs/dalbo/plans writable and save it there; pnpm dalbo slices then gives
the git commands"; exit 2. Then `slices` says slice-008's plan isn't in the working copy, as step
15's.

```sh
pnpm dalbo slice add --name "eighth"
chmod a-w docs/dalbo/plans
pnpm dalbo slice start slice-008 --title "Eighth" > "$SCRATCH/eighth.md"; echo "exit $?"
head -3 "$SCRATCH/eighth.md"
chmod u+w docs/dalbo/plans
pnpm dalbo slices
```

**21.** Clean up. Comes back: nothing.

```sh
cd; rm -rf "$SCRATCH"; unset DALBO_STORE_DIR DALBO_AUTHOR SCRATCH
```

**Not covered:** SLICES-14, two starts of one slice from two machines' stores. Two store folders
are two machines' groups, which never sync, so the case can't be set up by commands; it's left to
slice-002e, with that question, and its definition of done's first line stays open for it alone.

### Results (cl-rv1's run for devalbo, 2026-12-12)

Run by cl-rv1 for devalbo, 03:30 to 03:31 UTC, at `6085e8f` (the branch's head when step 1 cloned
it, one commit past the `98dd28f` the steps were read at, changing no `.feature`), Node 26.14.0,
devalbo having said yes to the writes first ("yes to the writes"):
its report and its findings looked into, `sliks/messages/cl-rv1/msg-8.md` and `msg-9.md` on
`records`.

- **All 20 steps matched.** Steps 3 and 16 printed a line more than their words (F4, F3), step 17
  showed more than it spoke to (F1). No relay listening on 4398 before, during or after; the shared
  store's folder the same before and after.
- **Its findings, with devalbo's calls, made in the steps above:**
  - **F1:** at step 17 slice-001, merged at step 12 and never set landed, read "isn't made" once its
    branch was deleted: the steps' set-up (devalbo: "sounds like setup wasn't done/accounted for
    properly in test design"); step 12 now runs the `slice set` dalbo suggests. The gap it showed
    in dalbo, a merged branch deleted before landing read as never made, is backlog item 57.
  - **F2:** START-04 had no step; step 19 now (devalbo: "yeah, those steps make sense"), the old
    19 now 20, its slice slice-008.
  - **F3:** "run the git commands below" where none are given (step 16); a nit, riding with
    `renderSlices.ts`, noted there (devalbo: "ok").
  - **F4:** steps 3, 13 and 20 quote the real template's branch line by its start, not the short
    template's; `TEMPLATE.md` stays.
  - Step 14 showed SLICES-09's contract words were the ones off; the scenario now says the code's.
- **Run again,** by cl-rv1 for devalbo, 03:49 to 03:50 UTC at `f51b630`, devalbo's yes first, the
  same writes (`sliks/messages/cl-rv1/msg-10.md` on `records`): steps 12, 17 and 19, the ones
  changed, each matched, the rest run as their set-up. Step 12's `slice set` landed slice-001,
  with the smell's warning; at step 17 slice-001's line has nothing under it (F1's "isn't made"
  gone), and slice-001a's and slice-001b's say "can't be told"; at step 19 slice-007, planned
  first, started with no `sliceUpdate`: START-04 has run. Nothing new found. F3's line showed again
  at step 17, as the nit says.

## Timings

The store engines (a write to both, a list) and `slice start`'s git reads, end to end, as
slice-001's were timed.

From devalbo's run (2026-12-06, Node 26, a scratch clone and store):

| What                                                  | `time`                                              |
| ----------------------------------------------------- | --------------------------------------------------- |
| `slice start` (step 3)                                | not captured                                        |
| `slices`, one slice started, branch not made (step 4) | 1.221 s total (0.53 s user, 0.29 s system, 66% cpu) |

From cl-rv1's run at the whole review (2026-12-12, `DALBO_TIMINGS`, dalbo's own, one run each, one
author so no reader):

| What                               | In all   | git                                               | SQLite                                       | Evolu                                           |
| ---------------------------------- | -------- | ------------------------------------------------- | -------------------------------------------- | ----------------------------------------------- |
| `slice start` (step 3)             | 148.1 ms | rev-list 16.0, rev-parse ×2 19.8, hash-object 9.4 | open 2.8, lists 1.6, write ×2 0.9, close 0.5 | open 31.0, lists 16.1, write ×2 38.6, close 0.4 |
| `slices`, branch not made (step 4) | 125.3 ms | rev-list 20.9, rev-parse ×2 41.5                  | open 3.9, lists 2.7, close 0.5               | open 31.6, lists 16.6, close 0.7                |

Git's reads and Evolu's open and writes are most of either; SQLite's under 6 ms. devalbo's `time`,
above, is pnpm, Node's start and dalbo together, so it says little about the stores themselves
(devalbo, at step 4: "it's probably more important to measure performance of each DB
instance/implementation rather than total time"). dalbo's own timings, each store and each git
read apart, are slice-002a1's Design 1.

## Verification record

| Step       | Commit                          | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Came back                                                                                                                                                                                                                                                                                             |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1          | `44c62ea`                       | `planFile.test.ts` on the real `TEMPLATE.md`: its headings; the template refused as it is (title unfilled); a plan before its id and one `slice start` filled in; CRLF, `###` and fenced `##` lines; each section missing, renamed, moved, added; a bad title line, branch line, short name; the two lines naming different slices; a template with no headings throws. `pnpm check` on Node 26.14.0; the unbranded search over the new files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | 152 tests, coverage 100% (710/710 statements, 270/270 branches, 217/217 functions, 677/677 lines); `pnpm check` passed. Unbranded search: brand definitions only (`PlanText`, `PlanLine`, `PlanHeading`, `PlanTitle`, `ShortName`, `PlanMatched`) and the tests' raw text, parsed into brands at once |
| 1b         | `748bb64`                       | The amendment (slice-002's plan, Interview 3, `1ce160e`, merged in at `21f7768`): a heading with one note in brackets at its end read as the template's (`## Interview (devalbo's answers, 2026-12-06)`, `## Closeout (filled in when …)`); refused: a note mid-heading, two notes, an empty note, a nested one, a renamed heading with a note, a note with no space before it; step 1's "renamed" case made a real rename (`## Questions`). `pnpm check` on Node 26.14.0; the unbranded search over the changed files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 154 tests, coverage 100%; `pnpm check` passed. Unbranded search: as step 1's                                                                                                                                                                                                                          |
| 2          | `dd631a8`                       | `sliceSchema.test.ts`: `Commit` and `Blob` in full (SHA-1, SHA-256), refused short, upper case, too long; `BranchName` as git allows (`main`, `feature/x.y`) and refused (`-main`, `a..b`, `main.lock`, spaces, `:` and `~`); `sliceStarted` read, and refused with a bad branch, a short hash, an empty source, a field it doesn't know. The store contract round-trips a start through the memory, SQLite and Evolu stores; the SQLite and Evolu tables hold its fields; the migration makes `slice_started` (`plan_blob` in snake case) and changes no other table. `slices` shows a start and its plan in place of `slice add`'s, and holds to the first start of two. `pnpm check` on Node 26.14.0; the unbranded search over what changed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | 164 tests, coverage 100% (732/732 statements, 279/279 branches, 220/220 functions, 698/698 lines); `pnpm check` passed. Unbranded search: brand definitions only (`Commit`, `Blob`, `PlanSource`; `BranchName`'s spans lines)                                                                         |
| 3          | `97f6090`                       | `git.test.ts`, every intent on processes answering git's commands from a script (no real git): the repo's identity (the oldest root; none throws), its folder, git's own words when it fails; uncommitted changes or none; `hashOf` given the text on stdin; `whereWorkStarts` by the branch's full ref, null when it isn't there, git's words on any other failure; `sliceStart` missing, onto missing, empty, began (first commit, parent, the files added, a path with a space), a first commit with no parent and output it can't account for both throwing; `startSlice` keeping the plan in staging and printing the maintainer's four commands, a path with `'` quoted. `node.test.ts`: stdin given to a process, a file written with its folders. The `Git` port gone; `repoOf` and the store folder through `Code.repoIdentity`. `pnpm check` on Node 26.14.0; the unbranded search over what changed                                                                                                                                                                                                                                                                                                                                   | 174 tests, coverage 100% (792/792 statements, 298/298 branches, 238/238 functions, 755/755 lines); `pnpm check` passed. Unbranded search: brand definitions (`ToolInput`, `ShellWord`); git's own literal arguments, parsed as they go (`Runner`); the fake's and the tests' raw text, parsed at once |
| 4          | `1b5dfca`                       | `sliceStart.test.ts` on the fake with the real template: the start and `planned` written, the plan filled in (title and branch lines only) and hashed as git would (`gitBlobOf`), `Code` asked for the branch on `main`'s head with the plan kept in staging; a slice planned already writes only the start; `--short`, the plan's own, or its title's; refused: not added, started already, past planned, a plan missing, not the template, naming another slice, `--short` against the plan's, a title with no words, the branch already there, no branch to start on; a subslice on its parent's recorded branch, `--onto` agreeing or not, the first of two starts holding; `--onto` required for a parent with no start, and refused against `main` at the top. `signing.test.ts`: facts written together, and a store refusing the second after taking the first. `sliceView.test.ts`: made, another plan, not made, no commit, onto gone, an ended slice not looked at. `sliceStartAgain.test.ts`: the commands asked again for not made and no commit, from the staging copy. `renderSlices`, `main.test.ts` (the CLI end to end), `planFile.test.ts` (`fillPlan`, `shortFromTitle`). `pnpm check` on Node 26.14.0; the unbranded search | 197 tests, coverage 100% (938/938 statements, 406/406 branches, 261/261 functions, 897/897 lines); `pnpm check` passed. Unbranded search: nothing new but the tests' raw text, parsed at once                                                                                                         |
| 1c         | `2174fbb`                       | The amendment (slice-002's plan, Interview 3, `f49d88c`, merged in at `47f44be`): `## Review` in `TEMPLATE.md`, after `## Closeout` and before `## The story so far`; `planFile.test.ts`'s headings with it, so a plan without it is refused; this plan given its own. `pnpm check` on Node 26.14.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 197 tests, coverage 100%; `pnpm check` passed                                                                                                                                                                                                                                                         |
| 5          | `336218c`                       | Read against what's built: the lifecycle (slice-002's section, now part built; the flow from the backlog with the draft, `slice start` and the maintainer's commands before the interview; who does what; the sequence; what dalbo holds of a subslice; the by-hand table's branch, first commit, and whether the commands were run), the package README (the usage, how a slice starts, `Code` in the adapters), AGENTS.md and the conduct doc (the command to start a missing branch; tests on the fake `Code`), the backlog (slice-002's plan in Promoted; dalbo making the branch itself). `pnpm check`, its lifecycle test holding the marked diagram to `SLICE_MOVES`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 197 tests, coverage 100%; `pnpm check` passed                                                                                                                                                                                                                                                         |
| 6          | `2564035`, `f572c71`, `4cfd08c` | The docs review (stale names searched for; only the git adapter's own function names came back); the validation commands drafted, settled with cl-albo1 (main at 002a's head, `--onto`, no hook in the clone), then a block per step (devalbo), no command changed. `pnpm check` on Node 26                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 197 tests, coverage 100%; `pnpm check` passed                                                                                                                                                                                                                                                         |
| Validation | `4cfd08c`                       | devalbo's run of the commands, 2026-12-06 (Validation, "Results")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Steps 1, 2, 4, 8, 9, 10a and 10b as expected (step 1 after reinstalling on Node 26); 3, 5 and 6 not captured, shown by later steps; 7 not captured and not shown; 11 needed `rm -rf`                                                                                                                  |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 1: `ShortName` came in step 1, not step 2.** Reading a plan's branch line needs it, so it
  was defined with the reader (`src/commands/planFile.ts`), with `PlanTitle`. cl-albo1 agreed it as
  a difference here (2026-12-06: "ShortName moving into step 1 is fine as a difference in your
  plan"). Step 2 brings `BranchName` and the hashes.
- **Step 1: the template's headings are bare, and an interview is a table.** Settled with
  cl-albo1 before the template was written (2026-12-06): "Every section still there, in order, none
  added or renamed"; "The template's headings are bare names; what a heading explained goes in the
  section's first lines"; "The Interview section is one table, a row per answer: When | Asked |
  Answered, in their words | Leads to. Several interviews are rows with different dates." So
  slice-002's "Decided before this plan" isn't a section of the template: answers carried from
  earlier plans are rows of the Interview table, with their dates. The message I had began partway
  ("Every section still there…"); if what came before it said otherwise, it's an amendment to
  bring back here.
- **Step 2: a column is named in snake case.** `planBlob` is the first fact field of two words,
  and the SQLite tables named a column by its field as it is, so its column would have been
  `planBlob` while its table and its CHECK were snake case (`slice_started`,
  `slice_started_plan_blob`). Columns are now named as tables are (`columnNameOf`: `plan_blob`);
  the store reads and writes through Drizzle's mapping from field to column, so nothing else
  changed, and every column before it is one word, so no table but the new one is in the migration.
- **Step 2: a brand for where a plan came from.** Design §4 names the brands for the branch, the
  title, the short name and the hashes; the fact's `from` (the file given to `--plan-from`) needed
  one too: `PlanSource`, the path as given.
- **Step 2: the view holds to a slice's first start.** A slice starts once, and `slice start`
  will refuse a second; should two be written anyway (two stores, two machines), `slices` shows the
  first, as the decision that holds.
- **Step 3: `startSlice` is given a staging folder.** Design §3 has `slice start` write the
  filled plan into its store folder for the printed `cp` to copy; the copy is only needed because
  the write is by hand, so the by-hand implementer makes it, into a folder the command names
  (`SliceStartAsked.staging`, the store folder's `starting/`). A later implementer that writes git
  itself takes `planText` and ignores it.
- **Step 3: `sliceStart` asks against the branch the slice started on.** Design §2 has
  `sliceStart(branch)`; git keeps no record of where a branch began, so its first commit is the
  oldest on it, by first parents, that the branch it started on (`main`, or its parent's) doesn't
  have: `sliceStart(branch, onto)`. It answers `missing`, `onto-missing` (nothing to tell its
  first commit by), `empty`, or `began` with the commit, its parent and the files it added.
- **Step 3: two ports widened.** `Processes.run` takes text for stdin (`hash-object --stdin`
  needs it; stdin is now always a pipe, closed at once when there's none), and `Files` gains
  `writeText`, which makes its folders, for the staging copy.
- **Step 4: `sliceStarted` records `onto`, and step 2's migration was generated again.** The
  amendment to slice-002's plan (Design §1, `91b407b`; devalbo chose it, through cl-albo1):
  `onto`, the branch the slice starts on, `main` at the top or the parent's recorded branch, with
  `--onto` when the parent has none (as slice-002, started by hand) and refused against a
  recorded one. Step 2's migration had reached no store (this worktree's dalbo kept off the
  shared one), so it was removed and generated again with the column (`20261206171733_facts`),
  not followed by a second migration to add it (cl-albo1: "regenerate it with onto rather than
  adding a second one").
- **Step 4: signing writes several facts together.** `slice start` writes the start and
  `planned`; `signAndWrite` wrote one. `signAndWriteWith` writes facts in order under the same
  lock, handing back each as signed and what making them worked out; `signAndWrite` is it for one.
  Makers and reads are given the repo's folder too, for the template, the plan file and `Code`.
- **Step 4: `slices` prints the commands again after its list.** Design §3 says `slices` gives
  the commands again for a branch not made; they're asked of `Code` once the list is printed
  (`printStartsAgain`), with the plan as it was kept in staging at the start, for a branch not
  made or made with no commit of its own.
- **Step 4: the short name can come from the plan.** A plan whose branch line is filled in
  already gives its own short name; `--short` against it is refused.
- **Step 4: whether the branch began on the commit it should is not checked.** Design §3's first
  case says "on the commit it should start on"; that commit isn't recorded (only `onto`, a label,
  whose head moves on), so `slices` checks that the branch's first commit adds the plan with its
  hash, against `onto`, and no more.
- **Step 3, found at step 4: stdin is a pipe only when there's input.** Step 3 made it always a
  pipe, closed at once; a process that exits without reading it failed that write (EPIPE,
  unhandled), caught by `node.test.ts` in the full run.
- **Validation: `slice start` prints git's commands before its facts.** Step 3's expected output
  is "two facts written, then the four git commands"; step 8 printed the commands first. The CLI
  prints each fact once `startSlice` returns, and `startSlice` asks `Code` for the branch before
  returning, so the by-hand implementer prints first. Both are there and right; the order isn't the
  plan's. Not in 002a1's list as it stands: for cl-albo1 and devalbo to put in 002a1 or leave.
- **Validation: four steps' output not captured.** Steps 3, 5, 6 and 7, so `slice start`'s
  timing too. 3, 5 and 6 are shown by the steps after them (Results); 7, `SLICE_STARTED` from the
  real binary, is tested only by the unit and CLI tests.
- **Validation: the first install was on Node 24.12.0.** pnpm warned and went on; the run was on
  Node 26 after `nvm use 26` and a second install. That dalbo should refuse an older Node is
  slice-002a1's Design 6, and the commands beginning `nvm use 26` its Design 2.
- **Validation: step 11's `rm -r` asks about git's read-only objects.** `rm -rf` is needed;
  slice-002a1's validation commands (Design 2) carry it.
- **Step 1: generated subslice plans.** 002a's own plan isn't the template ("Why this part",
  "Goal, design and contracts"); it stays as it is, as it was started by hand. 002b's and 002c's
  plans are to be generated from `TEMPLATE.md` once 002a has landed on slice-002's branch
  (cl-albo1, 2026-12-06).

## Closeout (filled in when the part ends, landed or not)

As slice-001's: the branch and its commits, the final `pnpm check`, the validation, changes from
the plan, the merge into slice-002's branch, the landing (`landed-on-parent`), every fact about
the part from the store, the docs review, and what's left (which becomes subslices).

### As it stood at its whole review (2026-12-12)

The merge into slice-002 and the landing come after cl-rp1's approval, so they're given as what
happens next, and their record is git's and the store's.

- **Branch:** `slice-002a-template-start`, from `slice-002-slice-start` at `6eb801e`. Its own steps
  1 to 7, `44c62ea` to `819b958` (with slice-002's branch merged in eleven times); its parts, each
  landed on it: slice-002a1 at `f419fea` (its commits on this line, from `d4b01a2`), slice-002a3
  at `de74857`, slice-002a2 at `127668d`; slice-002 merged in at `52a2691`; then this review's
  docs and fixes, to the head named in the hand-off.
- **Candidate run:** `pnpm check --force` at the hand-off's head, on Node 26.14.0: in the hand-off.
- **Validation:** devalbo's run of 002a at `4cfd08c` (Results, above): as written where captured,
  steps 3, 5, 6 and 7 not; then, at the whole review, a run in a scratch clone at `6085e8f` by
  cl-rv1 for devalbo, every step matched, its four findings made, and steps 12, 17 and 19 run
  again at `f51b630`, each matched (Results, above). slice-002a1's, run twice by devalbo; slice-002a2's, run by cl-rv1 for devalbo,
  then its steps as scenarios; slice-002a3's, its scenarios. Every contract entry not needing git
  is a scenario run in `pnpm check`; those needing it are shown by those runs, all but SLICES-14
  (slice-002e).
- **Changes from the plan:**
  - The Goal's "In short", above, is the design as generated on 2026-12-06, and the code went past
    it (cl-rp1's 13 on the whole): `sliceStarted` records `onto` too; `slice start` takes `--title`
    (002a1) and `--onto` as well as `--plan-from`; `slices` says more than a branch not made or
    holding another plan (no commit of its own, a part merged into its parent's branch, a slice at
    the top merged into `main`, the branch it started on gone); and `Code.startSlice` is asked the
    slice, the branch, the `onto` commit, the plan's path and whether the branch is made already,
    not the plan's text (002a1 wrote the plan into the working copy instead; slice-002's design
    table has `startSlice(branch, onto, planPath, planText)`).
  - Its parts' amendments, each in its own plan; slice-002's amended four times, where 002a's
    design lives.
  - From cl-rp1's whole review: `slices` switches to a branch made already rather than making it
    again (2); a start written in part says what was written and gives its plan's text, without
    "run it again" (3); a branch to start on that's gone is said, not thrown (4); where plans live,
    said at each place until backlog item 40 (5); and, decided by devalbo (8: "let's compare for
    now, but be aware that verification with ID would be nice to have"), parity compares a fact's
    author with its id, a fact under two authors refused as a store gone wrong, and `facts copy`
    never signs a fact as its runner. Signing a fact by its author's key is slice-003a's.
  - cl-rp1's A, approving it whole: a several-facts write refused with nothing written says "they
    weren't written: run it again", as a one-fact refusal does, and a test follows it and finishes
    (the fake's store failing once, then freed). No feature scenario can: the real binary's only
    way to make a store refuse is a read-only file, which crashes the run after (item 54).
- **dalbo:** next, devalbo's, after the merge: `pnpm dalbo slice set slice-002a --state
  landed-on-parent --author devalbo`. Its facts are the store's record, read by devalbo.
- **Left for later:** backlog items 40 (plans where they now live), 54 (SQLite unwritable then
  writable crashes), 56 (a command's facts all or none) and 57 (a merged branch deleted before
  landing); slice-002e runs the `@e2e` scenarios, SLICES-14 with its question; cl-rv1's F3, a nit
  riding with `renderSlices.ts`;
  cl-rp1's riding nits (9 to 12, 14) and its placed findings (6 with item 32, 7 with slice-003a, 8
  devalbo's).

## Retro

Added at the closeout, as the template's `## Retro` asks (slice-002a2's step 5), for the whole of
slice-002a and its three parts.

- **Went well:** the plan read against the template, the start recorded before anything's written,
  git's writes printed for the maintainer; the contracts made scenarios that run in every check;
  every review's findings made the same day; the validation run in a scratch clone by a reviewer for
  devalbo, its writes approved first, which found what the scenarios couldn't.
- **Didn't:** the advice dalbo gives ("run it again", "copying completes the write") was written
  without trying it, so three reviews found it wrong in turn; the plan had no definition of done,
  so the whole was first handed off against its Goal, a stand-in devalbo refused ("if there are
  gaps, we should get them filled rather than substitute stuff"); a merge renumbered the backlog
  with no conflict; the validation's steps were written from the contracts, not run first, and
  their set-up missed what dalbo itself said to do (F1).
- **Next time:** a definition of done before the first step; each refusal's advice followed in a
  scenario (the Gherkin guide's rule 11); validation steps that do what dalbo says at each step;
  a numbered list checked by its handles after a merge.

## Review

Room for a review before 002a merges into slice-002's branch, should devalbo ask for one
(cl-albo1, 2026-12-06): the reviewers' reports, their answers, the last round and devalbo's answer
to each finding, verbatim and dated (docs/dalbo/review-briefs.md). If 002a isn't reviewed on its
own, this says so, and where its work was reviewed (with slice-002, say).

**Reviewed 2026-12-06 by cl-albo1, at `bcbd94b`, before the validation record and the closeout,
at devalbo's word ("i'm ok with you reviewing 2a").** Not a fresh reviewer: cl-albo1 drafted the
design (its own words, below). One round. Copied in from the scratchpad file it was sent in.

### The report (cl-albo1, 2026-12-06 22:33), verbatim

```text
cl-albo1 → devalbo @ Dec 6 22:33:15: review of slice-002a at bcbd94b (before its closeout), by
cl-albo1 at devalbo's word ("i'm ok with you reviewing 2a"). Not a fresh reviewer: I drafted the
design, so the plan's validity is self-reviewed. The closeout and validation record aren't written
yet; they're reviewed when they are.

R1 (certain) pnpm check passes at bcbd94b, on Node 26.14.0, in a snapshot of its tree: coverage
100% (938/938 statements, 406/406 branches, 261/261 functions, 897/897 lines), as step 4's row
says. Nothing excluded from coverage; no test runs real git (the fake's hashOf uses git's blob
formula); moon reruns coverage when TEMPLATE.md changes.

R2 (certain) The design is built as slice-002's plan has it: sliceStarted with onto, Code's
intents (repoIdentity, repoRoot, whereWorkStarts, sliceStart, hashOf, startSlice,
hasUncommitted), the checks before any write, onto/--onto as amended, slices' branch states, the
commands again for not made and no commit. Every validation step devalbo pasted matched (4, 8, 9,
10a, 10b).

R3 (likely) "made" needs the committed blob to equal planBlob exactly. A plan edited between the
start and its commit (formatted, a typo fixed) shows "branch holds another plan", though the
plan is there at its path. With 002a1's Design 5 (the plan written into the working copy) such
edits get likelier. slices should tell "the plan at its path, changed since the start" from
"another file". For 002a1, Design 4.

R4 (likely) A plan naming its slice with its short unfilled (`slice-002-<short>`) passes readPlan
(short read as null), and fillPlan fills only `slice-NNN-<short>`, so the plan is committed with
`<short>` in its branch line. planFile.ts, BRANCH_UNFILLED.

R5 (likely) Once a part merges into its parent and before its state is set, `rev-list <branch>
^<onto>` is empty, so slices says "branch has no commit of its own: run the rest of slice start's
git commands", which is wrong advice then. For 002a1, Design 4.

R6 (certain, minor) The first-start rule is written twice: sliceStart.ts's startOf (by at,
ascending) and sliceView.ts's (newestFirst, last). One could drift from the other.

R7 (question) sliceStarted's `from` keeps the plan file's absolute path on one machine
(/var/folders/... in the validation), and Evolu syncs it. Is it wanted in the fact?

R8 (question) A part can be started under a parent that's dropped or landed, with no warning.
The settling rules (backlog, "Found while drawing subslices") would cover it; now or later?

R9 (minor) slice start writes its facts, then the plan copy for the commands: if that write
fails, the start is recorded with no commands, and slices throws reading the missing copy. Moot
once 002a1's Design 5 writes the plan into the working copy.

Suggested answers: R3, R4, R5, R6 fixed in 002a1; R9 goes with Design 5; R7 and R8 for devalbo.
```

### devalbo's answers (2026-12-06), verbatim

As recorded in slice-002a1's Interview (`docs/dalbo/plans/slice-002a1-validation-fixes.md`), where
each leads to a fix in 002a1 or, for R7, to the backlog. R1 and R2 found nothing to answer.

| When       | Asked                                                                                                                                                                                                          | Answered, in their words                                                                                                                                                      | Leads to          |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 2026-12-06 | cl-albo1's review of 002a, R3: a plan edited before its commit shows as another plan                                                                                                                           | "yes, changing a plan is OK and should be recognized as a normal possible path"                                                                                               | Design 8          |
| 2026-12-06 | R6: the first-start rule written twice                                                                                                                                                                         | "consolidate it!"                                                                                                                                                             | Design 9          |
| 2026-12-06 | R9: a start recorded with no commands if the plan's copy fails                                                                                                                                                 | "ok, let's get this fixed up ASAP then"                                                                                                                                       | Design 5, step 1  |
| 2026-12-06 | R8: a part started under a dropped or landed parent, no warning                                                                                                                                                | "why not warn now?"                                                                                                                                                           | Design 10         |
| 2026-12-06 | R7: the plan's absolute local path kept in `sliceStarted`, synced by Evolu                                                                                                                                     | "yes, for now, although this means we might need some kind of relative but shared practice location (like a user or system wide app directory for storing this type of data)" | Kept; the backlog |
| 2026-12-06 | R4: a plan naming its slice with `<short>` unfilled is committed so                                                                                                                                            | "refuse the plan and say why"                                                                                                                                                 | Design 11         |
| 2026-12-06 | R4, what "say why" means                                                                                                                                                                                       | "(when i say "say why", i mean leverage Optique's error messaging capabilities)"                                                                                              | Design 13         |
| 2026-12-06 | R5: after a part merges into its parent, `slices` says "run the rest of the commands"; instead, the plan found on the parent's branch, and "merged into <parent's branch>: set its state to landed-on-parent"? | "OK"                                                                                                                                                                          | Design 12         |

## The story so far (dated; resume from the last entry)

- **2026-12-06:** Generated by cl-albo1 from slice-002's approved plan, for clanker-d-albo-vk7.
- **2026-12-06:** clanker-d-albo-vk7 began: read AGENTS.md, the conduct doc, the lifecycle,
  slice-002's plan and this one. devalbo assigned 002a to cl-vk7 and set it `building`. Told
  devalbo and cl-albo1 what step 1 would produce; cl-albo1 answered with how headings and the
  interview read (What went differently).
- **2026-12-06:** Step 1: `docs/dalbo/plans/TEMPLATE.md`, and `src/commands/planFile.ts`, which reads
  a plan against it (headings from the template itself, exactly and in order, outside fenced
  blocks; the title filled in; the slice and short name the title and branch lines name, agreeing),
  refusing with `PLAN_INVALID`. moon reruns coverage when the template changes.
- **2026-12-06:** cl-albo1: the amendment's first rule hadn't reached me. A heading matches
  when it's the template's, or that heading followed by one note in brackets at its end
  (slice-002's plan, Interview 3, amended at `1ce160e`; devalbo merged it into this branch,
  `21f7768`). Step 1 checked exactly, so step 1b fixes it: `headingMatches` in `planFile.ts`, the
  template's usage note, and tests for notes that count and ones that don't. "Decided before this
  plan" as dated Interview rows: held as it is until cl-albo1 says (asked of devalbo). `Commit`
  moving into `sliceSchema.ts` for step 2: agreed.
- **2026-12-06:** cl-albo1, through devalbo: clankers talk only through devalbo (no messages
  between sessions); both Interview 3 amendments stand (the bracketed note, built in 1b; no
  "Decided before this plan", carried answers dated Interview rows: devalbo, "yes"); slice-002's
  parts added: slice-002b decisions, slice-002c approval, slice-002d roles. devalbo merged
  slice-002's branch in at `0c38ca0` (`4e06767`).
- **2026-12-06:** Step 2: `Commit` moved from the ports into `sliceSchema.ts`, with `Blob`,
  `BranchName` and `PlanSource`; the `sliceStarted` fact in both stores, its SQLite migration, and
  columns named in snake case; `slices`' view showing a slice's start and its started plan.
  **The migration reaches the shared store** the first time a dalbo with it opens the store
  (`~/.local/share/dalbo/<repo-id>/`, shared by every worktree), adding the `slice_started` table;
  so I don't run `pnpm dalbo` from this worktree, and validation uses a store of its own.
- **2026-12-06:** cl-albo1, through devalbo: clankers may merge their slice's parent into their
  own branch, in their own worktree, between steps (AGENTS.md, conduct §3). I merged
  slice-002's branch at `92a7dbd` in: `c8039f8`. Step 2 and the merge agreed, its three
  differences standing. The shared-store catch became a lifecycle rule (`73ddc57`): a branch that
  changes the schema runs its dalbo only with `DALBO_STORE_DIR` set until it lands.
- **2026-12-06:** Step 3: the `Code` interface replaces the `Git` port (Design §2): its intents in
  `ports.ts`, resolved in git by `gitCodeByHand` (`src/adapters/git.ts`), whose `startSlice` keeps
  the plan in staging and prints the maintainer's commands; the fake's `Code` answers from fixed
  state (branches, how each began, uncommitted or not) and records each start it's asked for.
- **2026-12-06:** Merged slice-002's branch at `73ddc57` in: `c2998e1`. cl-albo1: step 3 and its
  differences stand; build step 4, leaving the check on a subslice's parent for last. Then
  devalbo's answer, through cl-albo1: `sliceStarted` records `onto`, `--onto` when the parent has
  none, an amendment at `91b407b`; step 2's migration generated again with it.
- **2026-12-06:** Step 4: `slice start` (`src/commands/sliceStart.ts`): its checks, the plan read
  against the template and filled in, its short name, the branch and the one it starts on, the
  start and `planned` written, `Code` asked for the branch; `slices` saying what a started
  slice's branch holds, and asking for the commands again (`sliceStartAgain.ts`); the CLI's
  `slice start` and its usage. Timings are for validation (step 6), on a store of its own.
- **2026-12-06:** Merged slice-002's branch at `46504d1` (`91b407b` in it) in: `c841176`. Then
  cl-albo1, through devalbo: the template gains `## Review` (Interview 3, amended at
  `f49d88c`; the reviewers' briefs, `docs/dalbo/review-briefs.md`), and this plan leaves room for
  a review before 002a merges into slice-002's branch. Merged `f49d88c` in: `47f44be`. Step 1c:
  `## Review` in the template, its test, and this plan.
- **2026-12-06:** cl-albo1, through devalbo: step 4 and 1c agreed; the lifecycle, the READMEs and
  AGENTS.md are mine to edit until step 5 is in slice-002's branch. devalbo: "ok, let's have
  review": 002a is reviewed by the two reviewers before it merges into slice-002's branch.
- **2026-12-06:** Step 5: the docs brought to what's built (the verification record's row 5). The
  flow from the backlog now has the plan's draft and `slice start` before the interview: the plan
  is drafted from the template, the slice started with it, and the interview goes on on its branch.
- **2026-12-06:** Step 6 begun: the docs review (stale names searched for: only the git adapter's
  own function names came back); the validation commands drafted under Validation, for cl-albo1
  to settle with me before devalbo runs them.
- **2026-12-06:** cl-albo1 settled the validation commands with three changes: the scratch `main`
  made at 002a's head (else the branches `slice start` makes hold `main`'s old dalbo, and the
  later steps test the wrong code); `--onto` for a part under a parent never started, refused
  without it and started with it; the clone's commit hook not running (no `core.hooksPath`). Made
  final under Validation. The review: after the closeout, cl-albo1 fills in the two briefs.
- **Next:** devalbo runs the validation commands; their output, and the timings, into the record;
  the closeout; then the review.
- **2026-12-06, the commands a block per step** (devalbo, through cl-albo1). The final commands,
  one block before, are now a block per step, each with its own copy button. Each step's words
  sit above its block as plain text. Step 5, run by hand, has no block, and step 10 is 10a (no
  `--onto`) and 10b (with it). No command changed; step 11's, which was a comment, has a block of
  its own. slice-002's branch merged in twice before this, cf62ad4 and 86a5cdc (the reviewers
  named), at 4cc8714 and 91dc699.
- **2026-12-06:** slice-002's branch merged in at `a052961` (`bcbd94b`): slice-002a1, the
  validation fixes, a part of 002a, its plan generated by cl-albo1 and settled with devalbo.
- **2026-12-06:** devalbo ran the validation at `4cfd08c` (Results, under Validation): as expected
  where captured; steps 3, 5, 6 and 7 not captured. Recorded, with the timings and four
  differences, and the closeout written, pointing at 002a1 for the fixes.
- **2026-12-06:** slice-002's branch merged in at `08ee0f1` (`486d485`): slice-002's plan amended
  a third time, so 002a has no closeout yet. This step records 002a's validation (kept from
  `3eec1e4`) and its review; 002a1 branches from it, and 002a closes out after 002a1 lands in it.
  The closeout written at `3eec1e4` is taken back out: Closeout is unfilled again. cl-albo1's
  review (R1–R9) and devalbo's answers are in Review, verbatim.
- **Then (from the parts, as they landed):** devalbo's missing outputs (steps 3, 5, 6, 7) into Results, if they're still there;
  002a1, on its own branch from this step; 002a's closeout once 002a1 lands in it.
- **2026-12-11:** all three parts in: slice-002a1 (2026-12-07), slice-002a3 at `de74857` and
  slice-002a2 at `127668d` (devalbo, each set `landed-on-parent`). slice-002's branch merged in by
  cl-vk7, as 002a's builder, at `45d1857` (`52a2691`). Twelve files conflicted, as cl-albo1 found
  with `git merge-tree`; each resolved so:
  - **The six old contract `.md` files** (common, slice-add, slice-assign, slice-set, slice-start,
    slices): 002a's side, gone, as slice-002a3 replaced them; slice-002's marks of what `main` has
    (`37508d4`) carried into each `.feature`'s first lines, `facts-copy.feature` given one too:
    built by slice-001, the cases here reaching `main` when slice-002 lands; `slice start` and
    `facts copy` designed, not built on `main`. No scenario is `@designed`: on this branch every
    command is built.
  - **`docs/dalbo/features/README.md`:** 002a's table of `.feature` files with slice-002's "On
    `main`" column, `facts copy` in it; "Where they stand" says why nothing is `@designed`.
  - **`AGENTS.md`:** slice-002's rules (the slice's folder for newer plans; signing a write that's
    one's own act, devalbo running it), with 002a2's fact kept: `slices` needs `DALBO_AUTHOR` or
    `--author`, and a clanker's own reads run with `DALBO_AUTHOR` set.
  - **`docs/dalbo/review-briefs.md`:** both lines kept: the validation as the scenarios (002a3),
    and what a change changes that it didn't say (slice-002).
  - **`docs/dalbo/slice-lifecycle.md`:** slice-002's note that the design is superseded (formats.md,
    `workflows.json`) above 002a's paragraph of what's built; the flow drawn with slice-002's
    "waits, unbranched, until work on it starts" before 002a's draft, start, branch and check.
  - **`docs/requirements.md`:** slice-002's table of slices (slice-003 to slice-010 and slice-002's
    rename and design), with 002a's "its parts' plans beside it" kept in slice-002's row.
  - **`packages/dalbo/README.md`:** 002a's table of folders, the newer facts (`Code`, `paint`,
    `DevParityStore`, `steps.ts`).
  - And cl-rv1's X1 to X3 on slice-002a2, riding to this touch of `common.feature`: ALL-15a and
    ALL-15b told apart by a fact SQLite holds alone (X1); ALL-18's missing git line said (X2);
    ALL-09's Rule says the partway case (X3). X4 (backlog items for the two findings) is
    devalbo's to place.
    `pnpm check --force` at `52a2691`, Node 26.14.0: passed, dalbo 380 passed and 23 skipped (`@e2e`)
    of 403, coverage 100%, brands 55; 21 s.
- **2026-12-12:** cl-rp1's whole review asked changes (its msg 3; cl-albo1's msg 37): 2 to 5 and
  13 made (the Closeout, "As it stood at its whole review"). Its definition of done added at
  devalbo's word ("if there are gaps, we should get them filled rather than substitute stuff").
  **A merge renumbered a list with no conflict:** slice-002's merge put 002a1's smell-checks item
  in as item 14 and moved every item after it down one, though their numbers are handles that
  plans, reviews and messages cite (cl-albo1's msg 39). Put back at slice-002's numbers; the smell
  checks are item 55, the all-or-none write item 56; this branch's references to items 41 and 55
  now say 40 and 54. For the retro: a numbered list merged as text keeps no handle.
- **Next:** handed off whole into slice-002, reviewed by cl-rp1 (practice P36; devalbo: "yes to
  rp1"); then 002a's closeout and its landing.
