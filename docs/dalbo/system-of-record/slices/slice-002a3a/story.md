# slice-002a3a's story

The features rewritten to the Gherkin style guide, on `slice-002a3a-gherkin-style`, built by
cl-vk7. [The plan](plan.md), approved by cl-rv1 at `cb4f53b`, amended for START-25.

## How it was built

- **Every `.feature` rewritten**, the 69 ids kept: `I have run` gone, the situation stated
  (`these slices have been added:` with a table whose ids are checked, `slice-001 is dropped`,
  `slice-002 is assigned to cl-vk7`, `slice-001 has every child id taken`, `plan.md holds a plan`);
  a command with quotes in a doc string under `When I run:`; each feature's scenarios under
  `Rule:`s by outcome; every refusal checking `nothing was written`.
- **Eight entries split**, lettered: ADD-03, SET-02, SET-03, SET-04, SET-08, SLICES-03, ALL-08
  into scenarios; START-25 into an Outline's two rows (below). 77 scenarios.
- **Five error Outlines** (the plan's second amendment), one `Examples` table each, a row's id in
  its first column, `id`: four tagged `@refusals` (ALL-01, ALL-02, ALL-08a, ALL-08b; ADD-04,
  ADD-06; ASSIGN-03, ASSIGN-04, ASSIGN-05; START-18, START-24), and `@START-25` (START-25a,
  START-25b). 13 rows; every other refusal needs steps of its own, and stays a scenario.
- **Named texts**, in `docs/dalbo/features/texts/`: `usage`, `git-slice-001`, `git-slice-001a`,
  `plan-state-given`, `plan-state-read` (the plan's), and three more the rules check found shared:
  `started-slice-001` (START-01, START-03),
  `plan-written-slice-001` (START-02, START-03), `slice-001-branch-not-made` (SLICES-05, 08, 12,
  14), and `short-template` (the short template, given in two features). (A fourth,
  `author-required`, went once ALL-01 and ADD-06 became Outline rows.) A named text may hold
  names; they're expanded in turn.
- **The steps** (`tests/integration/steps.ts`), as the plan lists them; the texts and the store
  counts moved to `tests/helpers/featureTexts.ts` and `tests/helpers/storeCounts.ts` to keep the
  file within lint's 300 lines. `nothing was written` counts every fact type in SQLite and in
  Evolu (each author's database read through the tests' relay, a type's count the most any holds),
  before the `When` of a scenario that names it and after; a store not there counts as empty and is
  left so.
- **`@designed` and `@by-hand`** added to `skipTags`.
- **START-25, the parser's default** (amended in the plan, devalbo's word quoted there):
  `--plan-from` and `--title` exclusive in the parser (`sliceCli.ts`, Optique's `merge` and
  `or`); `slicePlan.ts`'s check gone and `StartAsked` one of the two in its type; a CLI test in
  `main.test.ts`. What Optique says, set down as it printed on the real binary:
  - both: `dalbo: "--plan-from" "<the path given>" and "--title" "Validate" cannot be used together.`
  - neither: `dalbo: No matching option found.`
  - each then the usage, exit 2, nothing written.

## How it was checked

- **The ids** ([checks/ids.sh](checks/ids.sh)), the ids at `0a6abfe` against the features now:

  ```text
  ids before: 69  scenarios after: 77
  bases after: 69
  same 69 ids: yes
  tagged twice: 0
  split: ADD-03(2) ALL-08(2) SET-02(2) SET-03(2) SET-04(2) SET-08(2) SLICES-03(2) START-25(2)
  a split id also unlettered: 0
  e2e before: 23  after: 23  same: yes
  outline rows: ALL-01 ALL-02 ALL-08a ALL-08b ADD-04 ADD-06 ASSIGN-03 ASSIGN-04 ASSIGN-05 START-18 START-24 START-25a START-25b
  scenarios with no id or two (an Outline's rows carry theirs): 0
  outlines: 5, each one Examples table: yes
  ```

- **The rules that can be read mechanically** ([checks/rules.py](checks/rules.py)):

  ```text
  files: 6
  two Whens in a scenario: 0
  quotes inside a step's quotes: 0
  refused (exit 2 or a Refused Rule), not @e2e, no store check: 1
    common.feature: Scenario: a store refuses a write
  'I have run' anywhere: 0
  a Then doc string repeated across scenarios: 6
     'dalbo: slice-001 added … to sqlite and evolu' in 2 : slice-add.feature: Scenario: a name and an author, no slices yet; slice-add.feature: Scenario: with a plan's path
     'dalbo: slice-001 assigned … to sqlite and evolu' in 2 : slice-assign.feature: Scenario: the agent after the slice; slice-assign.feature: Scenario: the agent as --owner, with a note
     'dalbo: slice-001 set … to sqlite and evolu' in 4 : slice-set.feature: Scenario: a move the lifecycle allows; slice-set.feature: Scenario: the owner alone; slice-set.feature: Scenario: a note alone; slice-set.feature: Scenario: back to planned from building
     '{{started-slice-001}}' in 2 : slice-start.feature: Scenario: drafted from the template; slice-start.feature: Scenario: from a plan's file
     '{{plan-written-slice-001}}' in 2 : slice-start.feature: Scenario: the plan it wrote; slice-start.feature: Scenario: from a plan's file
     '{{slice-001-branch-not-made}}\n{{git-slice-001}}' in 2 : slices.feature: Scenario: its branch not made; slices.feature: Scenario: two starts of one slice
  ```

  (An Outline's doc string is a template filled from its rows, so it isn't counted as repeated.)
  Each finding answered: ALL-09 has no store check by design, under its own Rule ("Refused, what
  one store took kept"), its outcome checked by `slices lists:`. The repeated `Then` texts are
  named (`{{…}}`), or a one-line write result (`dalbo: slice-001 set … to sqlite and evolu`): each
  is the scenario's whole result, and its form is set out once in `common.feature`'s description,
  so they're left written; cl-rv1 to judge.

- **The new steps fail when they should**, on scratch files removed after: a table naming the wrong
  id; the usage one word off; a name with no text; a command that writes, said to write nothing;
  an Outline row one word off. Each failed.
- **START-25 failed for the right reason before it changed:** with `@fails` off on a scratch copy,
  both halves failed on the usage against `PLAN_INVALID`.
- **`pnpm check --force`** on Node 26.14.0, passed: 7 tasks; dalbo 316 passed and 23 skipped
  (`@e2e`) of 339, coverage 100%; brands 55. Before START-25 changed, 313 passed with 2 expected
  fails. Its time: 15.0 s at `0a6abfe` (slice-002a3's story), 18 s after, every run alike.

## The rules, each feature read against each (cl-rv1's V29)

Read by cl-vk7 against `docs/guide/gherkin.md` at `bc12862`, rule 1's Outline sentence as quoted in
cl-albo1's msg 21:

1. One behaviour a scenario, a command's refusals that share their steps one Outline:
   [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (slice-set
   has none that share every step; slices has no refusals.)
2. Steps say what, not how: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices.
3. No quotes inside quotes: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices.
4. Exact, and shared texts defined once: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (One-line write results left written, above.)
5. Every Rule's outcome checked: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (ALL-09's Rule checked by `slices lists:`.)
6. Only the set-up used: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (The slices before an id the output prints stay, in one table:
   START-12, START-13, START-22, SET-07, SET-08a, SET-09.)
7. Real data, named: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (ALL-01's `x` is `first`.)
8. A Feature opens with its usage and what it does: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (`common.feature` the exception,
   said in its opening: it points to `texts/usage.txt`.)
9. Tags as fixed, an Outline's rows' ids in its `id` column: [x] common [x] slice-add
   [x] slice-assign [x] slice-set [x] slice-start [x] slices.
10. Written before the code: [x] common [x] slice-add [x] slice-assign [x] slice-set [x] slice-start [x] slices. (Nothing designed and unbuilt is in them; `@designed` and
    `@by-hand` are skipped.)

## For slice-002e: the `@e2e` steps to define

Written here and never run: `<slice> has been started with the title "<title>"`; `<slice> has been
started on another machine with the title "<title>"`; `<slice>'s branch has been made with its plan
committed`; `<slice>'s branch has been made with no commit of its own`; `<slice>'s branch has been
made with a first commit adding other.md`; `branch <branch> has been made from main`; `branch
<branch> has been merged into <branch>`; `branch <branch> has been deleted`; `I am on <branch>`.

## What went differently from the plan, and why

- **No tags on `Examples`:** quickpickle 1.11.2 reads only an Outline's first `Examples` and none
  of its tags (`index.esm.js` 296 to 323), so the splits are lettered scenarios, as the plan's
  fallback says; the Outlines the amendments ask for carry each row's id in an `id` column, as rule
  9 now says.
- **More named texts than the plan listed:** three more, found shared by the rules check, and the
  short template; the plan's "any other … named the same way" covers them.
- **Evolu counted as the most any author's database holds**, not per author: a refused command
  can make an author's secret without writing a fact, and per-author keys would call that a write.
- **The real binary run by hand once** to see Optique's words for a start with a title: `slice
  start` reads git (no git write); the plan it wrote in the worktree was removed.
