# slice-002a3a's plan: the features rewritten to the Gherkin style guide

Template: plan, version 4, 2026-12-11T19:55Z.

Author: cl-vk7. Asked by: devalbo.
Reviewer: cl-rv1.

Branch `slice-002a3a-gherkin-style`, from slice-002a3's head `0a6abfe` "step 1: every command's
contract a gherkin feature, run as integration tests". It lands on slice-002a3's branch, and
slice-002a3 hands off again with it (slice-002a3's plan, amended).

## Definition of done

- [x] Every `.feature` in `docs/dalbo/features/` meets the ten rules of the Gherkin style guide
      (`docs/guide/gherkin.md` on `records` at `bc12862`, practice P35, its rule 4 as amended
      after cl-rv1's V26), read against each rule: the story's list, a tick for each `.feature`
      under each rule (cl-rv1's V29).
- [x] Every contract id is kept: the 69 ids at `0a6abfe` are there after, each once, and an id
      split into scenarios is lettered (`@START-25a`, `@START-25b`), none left unlettered beside
      its letters.
- [x] START-25 is the parser's refusal, its two rows an error Outline, no longer `@fails`
      (amended below).
- [x] `pnpm check` passes, every scenario not tagged `@e2e` run.
- [ ] cl-rv1 approves.

## Amended, 2026-12-11: START-25, the parser's default

devalbo, 2026-12-11, choosing between the usage the contract had and dalbo's own `PLAN_INVALID`:
"go with A, the parser's default; it's an evolution to try to refine it, but it costs nothing to
inherit behavior and if it's OK and low-effort, at least we have it, even if it's not perfect". So:

- **`packages/dalbo/src/cli/sliceCli.ts`:** `--plan-from` and `--title` exclusive in the parser
  (Optique's `merge` and `or`), so both or neither is refused as every other argument mistake is:
  Optique's words, then the usage, exit 2.
- **`packages/dalbo/src/commands/slicePlan.ts`:** its check for both or neither goes, and
  `StartAsked` (`sliceStart.ts`) says one of the two in its type (`PlanGiven`), so the case can't
  be built; `slicePlan.test.ts`'s test of it goes, and `main.test.ts` holds the parser's refusal.
- **START-25** is one error `Scenario Outline`, a row each for both and neither (START-25a,
  START-25b), its `Then` Optique's words as they print, then `{{usage}}`; `@fails` comes off.
  The guide's rule 1 gained a sentence for this (cl-albo1, 2026-12-11, its msg 21, quoting devalbo:
  "also, for errors at least, scenario outlines are good ways to demonstrate expected error
  cases/conditions"): a command's refusals are one Outline, a row each.

## Amended, 2026-12-11: the refusals that share their steps, one Outline each

devalbo, 2026-12-11, asked whether future work adopting the patterns already here changes the
thinking about the Outlines: "yes, build the outlines now with the id column". The guide's rule 9
(cl-albo1's msg 23, quoted): "In an Outline, a row's id is a column: quickpickle 1.11.2 reads only
an Outline's first Examples table and ignores tags on Examples, so a row carries its contract id in
a column named id, the table's first, and the Outline's own tag names the group (@START-25 on an
Outline whose rows are START-25a and START-25b). One Examples table an Outline. A row that needs
@e2e or @fails can't carry it, so it stays a scenario of its own." So, beside START-25's, four
Outlines, `@refusals`, of the refusals whose every step is shared: ALL-01, ALL-02, ALL-08a,
ALL-08b; ADD-04, ADD-06; ASSIGN-03, ASSIGN-04, ASSIGN-05; START-18, START-24. A row each: its id,
its case, the command, what dalbo says and what it says to do; then exit 2 and nothing written.

## What it changes, and why

devalbo, 2026-12-11: "we should be writing good gherkin"; then "yes, gherkin style guide now"; and,
asked whether slice-002a3 lands first or is rewritten before it lands: "we can lump this in with the
quickpickle slice or subslice". The guide's example is START-25, rewritten.

- **`docs/dalbo/features/*.feature`**, all six, to the ten rules. No contract's behaviour changes:
  what dalbo is said to print and exit is the same, entry for entry, said in better Gherkin.
  - **Rule 1, one `When` a scenario:** the eight that have two are split, each half lettered:
    ADD-03, SET-02, SET-03, SET-04, SET-08, SLICES-03, ALL-08, START-25 (as the guide's example).
    A `Scenario Outline` only where its rows share every step, each row's `Examples` tagged with
    its letter, once it's checked at build time that quickpickle filters by tags on `Examples` (a
    tagged `Examples` run alone, and skipped by `skipTags`); if it doesn't, they're lettered
    scenarios instead.
  - **Rule 2, Givens say what:** `Given I have run "<command>"` goes. The situation is stated
    (the steps below), and the step knows the command.
  - **Rule 3, no quotes in quotes:** a `When` whose command holds quotes takes it in a doc string
    (`When I run:`); one without stays on the line (`When I run "pnpm dalbo slices"`).
  - **Rule 4, shared texts and parts named once** (the guide's rule 4, amended after cl-rv1's
    V26: "A part of an output that many share (a refusal's standard second line, the maintainer's
    git commands, a plan's state line) is named too, and placed inside a doc string by its name,
    {{name}}, on a line of its own; the step expands it from where named texts are kept before
    comparing"). Each named text is a file in `docs/dalbo/features/texts/`, `<name>.txt`:
    - `usage`: the whole usage (ALL-05, ALL-06, ALL-07, START-25a, START-25b), as `Then it prints
      the usage`. Its writes, reads and states lines, which cl-rv1 counted five times, are in it,
      so they're named with it and appear nowhere else.
    - `git-slice-001`: the "For the maintainer, git" block for `slice-001-validate-slice-start`,
      its heading and three commands (START-01, START-03, START-04, SLICES-05, SLICES-06,
      SLICES-08, SLICES-12, SLICES-14: 8 of cl-rv1's 11; SLICES-07's git lines are `Given`s, cl-rv1's
      N2); `git-slice-001a`: the same for `slice-001a-a-part` (START-05, START-06). START-07's, for
      `slice-001b`, is its only one and stays written out.
    - `plan-state-given`: a plan's state line as a scenario gives it, `**State: drafted
      2026-12-11, not approved yet.**` (7); `plan-state-read`: as it's read back, drafted `…` (3).
    - Any other text or part found in two or more scenarios as the rewrite goes, named the same
      way and listed in the story.
      A `{{name}}` line is expanded in every doc string a step takes, a `Given`'s (a file written)
      and a `Then`'s (an output or a file compared), before anything else; a name with no file fails
      the scenario, naming it.
  - **Rule 5, every Rule's outcome checked:** a scenario that's refused checks that nothing was
    written, by a new step (below).
  - **Rule 6, only the set-up used:** a `Background` holds only what every scenario under it
    needs (slice-start's short template moves to where it's read); a file a scenario never reads
    isn't written (START-25b's plan). Ids that the contract's words print are kept, so the slices
    added before them stay, in one step.
  - **Rule 7, real data, the names saying why** (cl-rv1's V28): one name changes, ALL-01's `x`,
    which becomes `first`. The rest say why already, and stay: `first` to `sixth` say a slice's
    order, which is what its id follows; `slice 1` to `slice 10` (SLICES-02) say the number each
    is listed at, the point of that entry being `slice-010` after `slice-009`; `a part`,
    `another` and `one more` say a part, a second part, and one past the last id; `part a` to
    `part z` (ADD-05) say the child id each takes; titles `Validate slice start` (the short name
    `validate-slice-start` comes from it), `!!!` (no letters or digits), `Mine`, `Taken`,
    `Another`, `Third` say their role; `frobnicate` and `nonsense` are a command and a value
    dalbo doesn't have; `devalbo`, `cl-vk7`, `cl-albo1` are real agents.
  - **Rule 8, a Feature opens with its usage and what it does:** as now; each Feature gets
    `Rule:`s by outcome (as slice-start's are: done, refused and nothing written), each with a
    sentence of why. `common.feature` is the exception, said in its opening (cl-rv1's V30): it's
    no one command's, so its usage is `dalbo help`'s, the whole usage, and that is the named text
    `texts/usage.txt`; it points there rather than writing it out a second time.
  - **Rule 9, tags:** as fixed. `@fails` keeps its comment, saying why and that devalbo decides.
  - **Rule 10, written before the code:** nothing designed and unbuilt is in these features yet;
    `@designed` and `@by-hand` are added to quickpickle's `skipTags`
    (`packages/dalbo/vitest.config.ts`), so the first such scenario is skipped as the guide says.
- **`packages/dalbo/tests/integration/steps.ts`:** the steps, amending slice-002a3's list
  ("one not named is added only by amending this plan"). Gone: `I have run "<command>"`. Kept:
  `the repo's .nvmrc asks for Node <n>`, `<path> holds:`, `the store's Evolu folder is read-only`,
  `the plans folder is read-only`, `I am outside the repo`, `I run "<command>"`, `it prints:`,
  `it prints nothing`, `it says on stderr:`, `it exits <n>`, `the store holds <n> <fact type>
  facts`, `slices lists:`, and `…` matching as it does. New:
  - `these slices have been added:` with a table (`slice`, `name`, and `parent` where there is
    one): each added in order, the id dalbo prints checked against the table's, so a table that
    names the wrong id fails there.
  - `<slice> is <state>`: its state set (`slice set --state`).
  - `<slice> is assigned to <agent>`.
  - `<slice> has every child id taken` (ADD-05: its 26 parts added).
  - `<path> holds a plan`: a plan read against the template, whose words the scenario doesn't
    read.
  - `I run:` with the command in a doc string.
  - `it prints the usage`: stdout is `texts/usage.txt`, exactly.
  - `nothing was written`: every fact type's count in both stores, SQLite and Evolu, is what it
    was just before the `When` (cl-rv1's V27). Evolu is read through dalbo's own store adapters,
    each author's database in the store folder opened with no relay, which reads without writing
    (slice-002a2's risks, tried 2026-12-07). A store that doesn't exist counts as empty and is
    left not existing, as `the store holds <n> <fact type> facts` does for SQLite.
  - **For the `@e2e` scenarios, written here, defined by slice-002e** (skipped here, so never
    called): `<slice> has been started with the title "<title>"`, `<slice>'s branch has been made
    with its plan committed`, `<slice>'s branch has been made with no commit of its own`,
    `<branch> has been merged into <branch>`, `<branch> has been deleted`, `<branch> is there`,
    `I am on <branch>`, `<slice> has been started on another machine with the title "<title>"`,
    and the like. Their exact words are fixed as each scenario is written, listed in the story,
    and given to slice-002e.
- **`docs/dalbo/features/README.md`:** "How a contract is kept" points to the guide (P35), says
  where named texts live, and that a split id is lettered; "Where they stand" counts again.
- **slice-002a3's plan:** amended, quoting devalbo: it lands with this subslice, and its
  definition of done waits for it.

## The answers

1. **This rewrite's home:** a subslice of slice-002a3, landing on its branch before it hands off
   again (devalbo, 2026-12-11: "we can lump this in with the quickpickle slice or subslice").
   Rejected: landing slice-002a3 first and rewriting after (devalbo's word lumps them).
2. **START-25's words:** the usage, as the contract has it, `@fails` on both halves, until devalbo
   decides between the usage and dalbo's own `PLAN_INVALID` (cl-albo1, 2026-12-11: "START-25's
   wording waits on devalbo: keep it @fails until then").
3. **Where a named text lives** (proposed): a file of its own under `docs/dalbo/features/texts/`,
   so a reader of the contracts finds it beside them, and moon's inputs (the features folder)
   already cover it. Rejected: the text taken from dalbo's code (a contract checked against the
   code it checks), or from ALL-06's doc string by its tag (a step reaching into another
   scenario).
4. **"Nothing written" checked as a whole** (proposed): `nothing was written`, every fact type's
   count before the `When` and after, rather than one fact type a scenario. Rejected: one type
   only, as the guide's example has it (`the store holds 0 sliceStarted facts`), which misses a
   refusal that writes a fact of another type. The guide's form stays valid where a scenario says
   how many of one type there are.
5. **A split id's letters:** `a`, `b`, … in the order of the old scenario's `When`s, as the guide
   does START-25.

## How it's checked

- **`pnpm check`** on Node 26: every scenario not tagged `@e2e`, `@designed` or `@by-hand` run;
  START-25a and START-25b expected to fail (`@fails`); coverage 100% (the steps are test code, so
  coverage is `src/` as now).
- **The ids:** the ids at `0a6abfe` and after, compared by a command whose output goes in the
  story, as slice-002a3's: the same 69, a lettered id counted as its base, each base either once
  unlettered or two or more times lettered, none twice; the `@e2e` ones the same 23.
- **The ten rules:** each `.feature` read against each rule by cl-vk7, then cl-rv1, the reading
  a ticked list in the story, a line for each `.feature` under each rule (cl-rv1's V29). What can be
  found mechanically is found by a scratch script, its output in the story: a scenario with two
  `When`s, a step's quoted text holding a quote, a `Then` doc string repeated across scenarios, a
  refused scenario with no store check, `I have run` anywhere.
- **The new steps fail when they should:** on a scratch copy, a table naming the wrong id, a
  usage one word off, and a refusal that writes are each tried; each scenario fails; then removed.
- **Its cost:** `pnpm check`'s time before (`0a6abfe`) and after, in the story.

What it changes that it didn't say: none found. The contracts' outputs are the same; the scenario
count rises by the splits (eight ids become sixteen scenarios); a reader of a `.feature` sees new
step words, and slice-002e gets the `@e2e` steps' words to define. A test that reads a `.feature`
by its old step words would break; none does (searched: `tests/`).

## The story so far

- **2026-12-11:** cl-albo1 (msg 14): a subslice for cl-vk7, from slice-002a3's head; devalbo made
  the branch and switched cl-vk7's worktree to it. Planned here, committed at `0bc411d`.
- **2026-12-11:** cl-rv1 asked changes (its msg 2; on `records`,
  `slices/slice-002a3a/reviews/plan/by-cl-rv1.md`), its counts all checked: V26 to V30, taken in
  here, with the guide's rule 4 amended on `records` for V26.
