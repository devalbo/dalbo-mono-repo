# slice-002a3a's plan: the features rewritten to the Gherkin style guide

Template: plan, version 4, 2026-12-11T19:55Z.

Author: cl-vk7. Asked by: devalbo.
Reviewer: cl-rv1.

Branch `slice-002a3a-gherkin-style`, from slice-002a3's head `0a6abfe` "step 1: every command's
contract a gherkin feature, run as integration tests". It lands on slice-002a3's branch, and
slice-002a3 hands off again with it (slice-002a3's plan, amended).

## Definition of done

- [ ] Every `.feature` in `docs/dalbo/features/` meets the ten rules of the Gherkin style guide
      (`docs/guide/gherkin.md` on `records` at `30ba676`, practice P35), read against each rule.
- [ ] Every contract id is kept: the 69 ids at `0a6abfe` are there after, each once, and an id
      split into scenarios is lettered (`@START-25a`, `@START-25b`), none left unlettered beside
      its letters.
- [ ] START-25 stays `@fails` (both halves) until devalbo decides its words.
- [ ] `pnpm check` passes, every scenario not tagged `@e2e` run.
- [ ] cl-rv1 approves.

## What it changes, and why

devalbo, 2026-12-11: "we should be writing good gherkin"; then "yes, gherkin style guide now"; and,
asked whether slice-002a3 lands first or is rewritten before it lands: "we can lump this in with the
quickpickle slice or subslice". The guide's example is START-25, rewritten.

- **`docs/dalbo/features/*.feature`**, all six, to the ten rules. No contract's behaviour changes:
  what dalbo is said to print and exit is the same, entry for entry, said in better Gherkin.
  - **Rule 1, one `When` a scenario:** the eight that have two are split, each half lettered:
    ADD-03, SET-02, SET-03, SET-04, SET-08, SLICES-03, ALL-08, START-25 (as the guide's example).
    A `Scenario Outline` only where its rows share every step, each row's `Examples` tagged with
    its letter.
  - **Rule 2, Givens say what:** `Given I have run "<command>"` goes. The situation is stated
    (the steps below), and the step knows the command.
  - **Rule 3, no quotes in quotes:** a `When` whose command holds quotes takes it in a doc string
    (`When I run:`); one without stays on the line (`When I run "pnpm dalbo slices"`).
  - **Rule 4, shared texts named once:** the usage (ALL-05, ALL-06, ALL-07, START-25a, START-25b)
    becomes `Then it prints the usage`, its text in one file beside the features,
    `docs/dalbo/features/texts/usage.txt`. Any other `Then` text found in more than one scenario is
    named the same way, and listed in the story.
  - **Rule 5, every Rule's outcome checked:** a scenario that's refused checks that nothing was
    written, by a new step (below).
  - **Rule 6, only the set-up used:** a `Background` holds only what every scenario under it
    needs (slice-start's short template moves to where it's read); a file a scenario never reads
    isn't written (START-25b's plan). Ids that the contract's words print are kept, so the slices
    added before them stay, in one step.
  - **Rule 7, real data:** as now (`slice-001`, `devalbo`, `cl-vk7`); `frobnicate` and `nonsense`
    stay as what they are, a command and a value dalbo doesn't have.
  - **Rule 8, a Feature opens with its usage and what it does:** as now; each Feature gets
    `Rule:`s by outcome (as slice-start's are: done, refused and nothing written), each with a
    sentence of why.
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
  - `nothing was written`: every fact type's count in the store is what it was just before the
    `When`.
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
- **The ten rules:** each `.feature` read against each rule by cl-vk7, then cl-rv1. What can be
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
  the branch and switched cl-vk7's worktree to it. Planned here.
