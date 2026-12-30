# Writing Gherkin: the style guide

How dalbo's `.feature` files are written: each command's contract, as scenarios that run (devalbo,
2026-12-11: "we should be writing good gherkin"; then "yes, gherkin style guide now"). The
features are the expectations ([the layers](README.md#how-dalbo-is-defined-the-layers)); they're
read by people deciding what dalbo should do, and run by the tests, so they're written for both.
Practice P35 points here; this page is its one home.

Its starting point is the Gherkin community's own advice: Seb Rose and Gáspár Nagy's **BRIEF**
(_Formulation_, 2021: Business language, Real data, Intention revealing, Essential, Focused, Brief)
and Cucumber's "Writing better Gherkin". Where dalbo's needs differ (a contract's words are exact),
this page says so.

## A scenario is an acceptance criterion

Each scenario is written so it's enough to see the behaviour for oneself (devalbo, 2026-12-11: "my
acceptance criteria would be enough info to reproduce test context, copy paste setup to get into
error state, then specific command(s) to demonstrate error and a description of outcome (not too
detailed, but if details are desired, they can be defined externally and linked to... same for
setup, if you get long, use some sort of external text file)"):

- **The context,** enough to reproduce it: the `Background` and the `Given`s, stating the situation.
- **The set-up, to copy and paste** into that state: each `Given` a step anyone can run, and a long
  set-up kept in a file of its own, named and linked (as `{{name}}` texts are, rule 4).
- **The command or commands** that show the behaviour: the `When`, spelled out.
- **The outcome, described,** not too detailed: the `Then`s say what happens; when the exact words
  matter, they're a named text in a file of their own, linked, not pasted into every scenario.

The same four make a good report of something wrong, by hand or as an observation (slice-006): the
context, the set-up to paste, the command, and the outcome against the one expected.

## The rules

1. **One behaviour per scenario.** A scenario has one `When`, and its `Then`s check what that one
   action did, but where a refusal's advice is followed to its end (rule 11), one goal and so one scenario. Two actions to check are two scenarios; the same action over several inputs is a
   `Scenario Outline` with an `Examples` table, one row each. **Error cases, above all, as an Outline** (devalbo, 2026-12-11: "also, for errors
   at least, scenario outlines are good ways to demonstrate expected error cases/conditions"): the
   ways a command is refused are one behaviour with many inputs, so they're one `Scenario Outline`,
   a row of `Examples` each (the input, the code, what it says to do, the exit), the table itself
   the list of every error condition, easy to read whole and to add to. A row whose outcome needs
   different steps is a scenario of its own.
2. **Steps are literal enough to run by hand,** from the next slice on (devalbo, 2026-12-22: "as if a human who wasn't very
   familiar with tooling was going to have to run the steps manually"): a `Given` gives the commands that make its state, or says where
   to go and what to follow; the title says why ([test design](test-design.md#a-scenario-is-for-a-person)). **Before that, and in
   the scenarios there now** (backlog item 216), steps say what, not how: a `Given` states the situation (`Given slice-001 has been added`),
   not the commands that make it (`Given I have run "pnpm dalbo slice add …"`); the step
   definition knows how. The one command a scenario is about is spelled out in its `When`, since
   the command is what the contract promises. **A guarantee's scenario is the one kind whose steps nobody can run by hand:** they ask a store
   through its interface, and no command does just that. It has the store and its words as its title; its rows have their `id` column and
   its scenarios their `@test-id:`, as any. _Built: slice-062d._
3. **No quotes inside quotes.** A step's quoted text holds no quotes of its own. When a command's
   argument has spaces, the command goes in a doc string under the step, or the step takes the
   value as its own parameter (`When I start slice-001 with the title "Validate"`).
4. **Exact where the contract is exact, and defined once.** A contract's outputs are its words, so
   a `Then` checks them exactly, in a doc string. But a text many scenarios share (the usage, a
   refusal's standard line) is defined once and named (`Then it prints the usage`), so a change to
   it is one change, and a scenario about one command doesn't break when another's usage changes. A
   **part** of an output that many share (a refusal's standard second line, the maintainer's git
   commands, a plan's state line) is named too, and placed inside a doc string by its name,
   `{{name}}`, on a line of its own; the step expands it from where named texts are kept before
   comparing (cl-rv1's V26 on slice-002a3a's plan). A one-line result that's the whole of a scenario's
   outcome, repeated only within its own command's feature, its form set out once elsewhere (a
   write's line, `dalbo: slice-001 set … to sqlite and evolu`), stays written where it is (cl-rv1's
   N1 on slice-002a3a's hand-off).
5. **Every Rule's outcome is checked.** A scenario under `Rule: Refused, nothing written` checks
   both: the refusal's words and exit code, and that nothing was written (`And the store holds 0
   sliceStarted facts`).
   **A refusal is held whole:** every line it prints, by `it prints:`. A `…` stands for a time, an id or a folder, and never for words (slice-049a).
6. **Only the set-up the scenario uses.** A `Background` holds what every scenario under it needs;
   a scenario's own `Given`s hold only what it reads. A file it never opens isn't written.
7. **Real data, named.** Ids, names and texts look like the real ones (`slice-001`, `devalbo`,
   `cl-vk7`), not `foo`; where a value matters, its name says why.
8. **A Feature opens with its usage and what it does,** in a few lines, so the file reads as the
   contract it replaces; `Rule:`s group its scenarios by outcome, each with a sentence of why. **And it says which store it runs
   against** (devalbo, 2026-12-11: "for the different feature files, part of the scenario/set up
   should be clear about which stores are being tested"): the suite runs once per store, and the
   Background states the set's store ("Given the store is SQLite"); a scenario about one store, or
   about stores agreeing, says so in its steps; an Outline over the stores only where the stores
   are the point.
9. **Tags are `@group:value`, from one list,** the same on every kind of test (slice-031f; [test design](test-design.md#tags) says what each is for, and
   `TAG_GROUPS` in `packages/vitest-preset/src/tags/tags.contract.ts` has them all). `pnpm check` refuses any other, by file and line. What each older tag and ID became is in [slice-031f's list](../dalbo/system-of-record/slices/slice-031f/renamed.md); older documents keep the old ones. On a scenario:
   - **`@slice:012d`,** the slice it's written for, and **`@test-id:START-25`,** its contract's id, unique and kept across rewrites. The feature has
     `@command:slice-start`, and its scenarios have it from there.
   - **`@blocked-by:item-436`,** what has to come first: it's skipped till then. That one is what waits for git (slice-040b, from its landing; `slice-002e` till then); a command designed and not built,
     for the slice that builds it. **`@test-phase:by-hand`** is one done by hand, skipped too.
   - **What a trial is to show is a scenario as well** (devalbo, 2026-12-28: "it establishes the conditions, sets the trigger, and defines the expectations, all via words but in an organized fashion"): whether a trouble report tells its reader what went wrong, what a codemod did to the code. **Written with the plan,** and run by a test where it can be. Where a `Then` needs somebody's reading it's `@test-phase:by-hand`: a clanker runs it as it's written, and
     says what came of it in the slice's folder, `by-hand/<test-id>.md`: the commit, each step, what was seen, and whether each `Then` held.
   - **`@store-setup:…`** only where it needs certain stores. Left out, it runs on all the stores together in an ordinary check, and on every set in a whole one; `@store-setup:each` runs it on each alone in both (slice-031d). **A tag that narrows takes a check away: look at which sets it drops first** (cl-vk7/358, who lost three so).
   - **Some of them run,** from `packages/dalbo`: `npx vitest run --config vitest.scenarios.config.ts --project scenarios-on-sqlite-store --tagsFilter 'slice:012d && !blocked-by:*'`; without `--project`, on the sets an ordinary check gives it, and with `DALBO_TEST_RUN=whole` before it, on every set, which takes minutes. What's skipped:
     the same with `vitest list` and `'blocked-by:*'`.

   **No scenario is marked as expected to fail** (devalbo,
   2026-12-22: "in general, i'm not a fan of expected test failures"): `pnpm check` refuses `@fails`, `@fails-…` and `@expect:…`, run or not
   (slice-031a). A fault known and not mended is a backlog item, its scenario written with its fix. A verifier's checks fail unmarked till the
   reconciliation, the done message naming them (devalbo, 2026-12-21: "i don't know that it makes sense to mark tests to fail until merged"; "we know they're going to fail until reconciliation is complete"; "process docs should be updated with this as well").

   **In an Outline, a row's id is a column** (devalbo, 2026-12-11: "yes, build the outlines now
   with the id column"): quickpickle read only an Outline's first `Examples` table and no
   tags on one until 1.12.0 (cl-vk7's msg 9; slice-027), so a row carries its contract id in a column named
   `id`, the table's first, and the Outline's own tag names the group (`@test-id:START-25` on an Outline whose rows are `START-25a` and `START-25b`). One `Examples` table an Outline; the form kept since, until item 168 converts it. Rows that need a tag of their own, as `@blocked-by:item-436`, go in an `Examples` of their own, which may be tagged (slice-031f).

10. **Written before the code, when it can be** (devalbo, 2026-12-11: "we can start with
    gherkin/feature files, even if we don't have code to back it up"): a command's scenarios are
    written when it's designed, tagged `@blocked-by:` the slice that builds it, and run once it's built.

11. **A refusal's advice is followed, and succeeds.** A refusal that says what to do ("run it
    again", "pnpm dalbo facts copy --author cl-b") has its scenario, or one paired with it, do
    exactly that and see it work. dalbo's advice is a promise, and an untested one breaks quietly:
    slice-002a2's "run it again" after a partial write couldn't finish (`SLICE_STARTED`), and only a
    hand-made test found it (cl-vk7's finding; the retro's "what could have been known sooner").

12. **A known use case: its `Given`s drive to the state, its `When` is what's tested** (devalbo, 2026-12-16: "integration
    tests should be stringing together commands (using gherkin) for "known use cases""; then, asked whether that's a
    second kind of feature: "not necessarily 2nd kind of feature, but the part under test is the when, and givens can be
    used to drive towards the state being tested"). The commands a use case runs before the one under test are its
    `Given`s, each stating the situation it reaches (rule 2), its step reaching it by running dalbo's own commands, as
    the person in the use case would; the one `When` is the command tested (rule 1). Each later command of the use case
    is a scenario of its own, its `Given`s driven one step further. A use case in [use cases](use-cases/README.md) names
    the scenarios that run it, and says built only for those.

13. **A scenario that's `@blocked-by:` something isn't proof** (devalbo, 2026-12-20, slice-029's retro proposal 4, cl-ops1's: "Take both"): `pnpm
    check` skips it, so a behaviour, a line a command prints among them, held end to end only by one is held by nothing that runs. The plan says so where it's the case, rather than counting it as proof, and a case that runs is added where one can be; slice-029's printed commit line was held so. Backlog item
    171 finds the ones there are.

14. **A check new to a set is run in that set alone, and read to have run** (devalbo, 2026-12-21, slice-012c's retro
    proposal 6: "Take both"): before it's counted, its scenarios run with that set's store named, and the run's lines read
    for them, passed and not skipped.
15. **An optional group that doesn't match is `""` to a step, not `undefined`** (the same): quickpickle gives an unmatched
    `(…)?` as an empty string, so a step tests `thing !== ""`, or the group is made `(?:…)` with a default.

16. **No test relies on an order it didn't ask for** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 3): "maybe we need to ask for a sort order or
    explicitly test to accommodate unsorted... hoping for a certain sorting is bad news". Where order matters, the
    contract names a key of the rows' own and the scenario checks it; where it doesn't, the `Then` compares without order.

**How a step's code is written isn't settled yet** (item 333).

## An example: START-25, before and after

Before (slice-002a3 at `0a6abfe`): one scenario for two cases, the steps scripting commands, quotes
inside quotes, the whole usage twice, the Rule's "nothing written" unchecked, and a plan file the
second case never reads.

```gherkin
@test-id:START-25
Scenario: both --plan-from and --title, or neither
  Given I have run "pnpm dalbo slice add --name "first" --author devalbo"
  And plan.md holds:
    """
    …
    """
  When I run "pnpm dalbo slice start slice-001 --plan-from plan.md --title "Validate" --author devalbo"
  Then it prints:
    """
    usage:
      … (every command's usage)
    """
  And it exits 2
  When I run "pnpm dalbo slice start slice-001 --author devalbo"
  Then it prints:
    """
    usage:
      … (the same again)
    """
  And it exits 2
```

After: two scenarios, each one behaviour, the situation stated, the shared text named, the Rule
checked. (What it prints is devalbo's to decide: the usage, as the contract had it, or dalbo's own
refusal; written here as the contract has it.)

```gherkin
@slice:002a3a @test-id:START-25a
Scenario: refused when given both a plan's file and a title
  Given slice-001 has been added
  And plan.md holds a plan
  When I run:
    """
    pnpm dalbo slice start slice-001 --plan-from plan.md --title Validate --author devalbo
    """
  Then it prints the usage
  And it exits 2
  And the store holds 0 sliceStarted facts

@slice:002a3a @test-id:START-25b
Scenario: refused when given neither a plan's file nor a title
  Given slice-001 has been added
  When I run:
    """
    pnpm dalbo slice start slice-001 --author devalbo
    """
  Then it prints the usage
  And it exits 2
  And the store holds 0 sliceStarted facts
```

A split scenario keeps its contract id, with a letter for each part (`@test-id:START-25a`, `@test-id:START-25b`), so
the contract's numbering still traces.

## Checked

By review now: the reviewer of a slice that changes a `.feature` reads it against these rules. Later,
by a check: a lint over the features for what can be read mechanically (two `When`s in a scenario,
quotes inside a step's quotes, a `Then` doc string repeated across scenarios, a scenario under a
"nothing written" Rule with no store check), as the repo's other checks run (slice-010's
approved-list checks).
