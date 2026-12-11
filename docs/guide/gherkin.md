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

## The rules

1. **One behaviour per scenario.** A scenario has one `When`, and its `Then`s check what that one
   action did. Two actions to check are two scenarios; the same action over several inputs is a
   `Scenario Outline` with an `Examples` table, one row each.
2. **Steps say what, not how.** A `Given` states the situation (`Given slice-001 has been added`),
   not the commands that make it (`Given I have run "pnpm dalbo slice add …"`); the step
   definition knows how. The one command a scenario is about is spelled out in its `When`, since
   the command is what the contract promises.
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
   comparing (cl-rv1's V26 on slice-002a3a's plan).
5. **Every Rule's outcome is checked.** A scenario under `Rule: Refused, nothing written` checks
   both: the refusal's words and exit code, and that nothing was written (`And the store holds 0
   sliceStarted facts`).
6. **Only the set-up the scenario uses.** A `Background` holds what every scenario under it needs;
   a scenario's own `Given`s hold only what it reads. A file it never opens isn't written.
7. **Real data, named.** Ids, names and texts look like the real ones (`slice-001`, `devalbo`,
   `cl-vk7`), not `foo`; where a value matters, its name says why.
8. **A Feature opens with its usage and what it does,** in a few lines, so the file reads as the
   contract it replaces; `Rule:`s group its scenarios by outcome, each with a sentence of why.
9. **Tags, as fixed:** each scenario is tagged with its contract id (`@START-25`), unique and kept
   across rewrites; `@e2e` for what needs real git (skipped until slice-002e); `@designed` for a
   command designed and not built, `@by-hand` for one done by hand (both skipped until the code is
   there); `@fails`, with a comment saying why and who decides, for what the code doesn't yet do.
10. **Written before the code, when it can be** (devalbo, 2026-12-11: "we can start with
    gherkin/feature files, even if we don't have code to back it up"): a command's scenarios are
    written when it's designed, tagged `@designed`, and run once it's built.

## An example: START-25, before and after

Before (slice-002a3 at `0a6abfe`): one scenario for two cases, the steps scripting commands, quotes
inside quotes, the whole usage twice, the Rule's "nothing written" unchecked, and a plan file the
second case never reads.

```gherkin
@START-25 @fails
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
@START-25a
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

@START-25b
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

A split scenario keeps its contract id, with a letter for each part (`@START-25a`, `@START-25b`), so
the contract's numbering still traces.

## Checked

By review now: the reviewer of a slice that changes a `.feature` reads it against these rules. Later,
by a check: a lint over the features for what can be read mechanically (two `When`s in a scenario,
quotes inside a step's quotes, a `Then` doc string repeated across scenarios, a scenario under a
"nothing written" Rule with no store check), as the repo's other checks run (slice-010's
approved-list checks).
