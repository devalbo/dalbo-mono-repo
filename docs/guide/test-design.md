# Test design: what to test, where, when, and how it's written

For everyone who designs, builds, verifies or reviews a slice (devalbo, 2026-12-22: "let's turn this slice, the comments, and the principles into a "test design" kind of reference doc that verification clankers and implementation clankers and design/review clankers are all aware of"). Start here for any decision about a test. How each part is done is in the pages it links; where one of them differs from this page on a test's design, this one wins, and the other is put right.

**What stands today** is marked where it matters: _in use_, or _agreed_, with the slice or backlog item that builds it. Kept by cl-albo1.

## In short

1. **Decide what could go wrong,** then the cheapest kind of test that would catch it ([kinds](#which-kind-of-test)).
2. **Name the seam** it's tested at. No seam, and hard to test: the design changes, not the test.
3. **Say when it runs:** every check, or daily ([phases](#when-it-runs)).
4. **Write it so someone new could follow it,** and so its title says why it matters ([scenarios](#a-scenario-is-for-a-person)).
5. **See it fail** on the fault it's for ([proof](#does-the-test-test-anything)).
6. **Tag it only where a tag says something** the file doesn't ([tags](#tags)).

## The principles a test starts from

From the [software principles](software-principles.md), by their numbers there:

- **Hard to test means badly factored (8).** Refactor the code; don't grow the test.
- **Assume it's broken until verified (9).** Passing isn't proof until it has been seen to fail.
- **Decomposable is testable (7).** Each port is a seam, with its fake, named in the contract by the designer, the builder and the verifier together.
- **Logic apart from time (14).** A test steps a clock; it doesn't wait. One that varies with the machine's load is first a question about the code.
- **Parsed, never cast (1, 3, 5).** A step turns its words into branded values by the contract's own definitions, the ones the command prints with.
- **A test that takes many steps may be telling you about the software** (devalbo, 2026-12-22: "if something takes a lot of steps, it might mean the software system under test might need some cleaning up/revisiting more than anything else"). A long scenario is a smell: look at the software first, then the scenario.

## Which kind of test

| Kind            | What it catches                                                        | Where                                        | Whose        |
| --------------- | ---------------------------------------------------------------------- | -------------------------------------------- | ------------ |
| **unit**        | one function's logic; no code left untested                            | `tests/unit/`                                | the builder  |
| **property**    | a law broken by a case nobody thought of                               | `tests/property/`                            | the verifier |
| **seams**       | a part and its port disagreeing, a real one and its fake differing     | `tests/seams/`                               | the verifier |
| **integration** | what the real binary and real stores do: a command's scenarios, mostly | `docs/dalbo/features/`, `tests/integration/` | the verifier |
| **e2e**         | a person's goal, over several commands and real git                    | `docs/dalbo/features/e2e/`                   | the verifier |
| **stress**      | what goes wrong once in many tries: writers at once, one killed        | `docs/dalbo/features/stress/`                | the verifier |

_In use:_ the first four. _Agreed:_ e2e's folder (slice-002e), stress (slice-031e).

- **What every store owes is one shared test,** run on each store, below any command. A scenario is for a command's behaviour, not for finding a store that differs. _Agreed: slice-031a, slice-031d._
- **Coverage counts `tests/unit/` alone,** so nothing else goes in it. In the other folders a test may be put where it's handy and sorted out later, its type said by its tag (devalbo, 2026-12-22).
- **Any kind may use any other's helpers** (devalbo: "nothing prevents steps from leveraging integration or other test type infrastructure!").
- **A command's integration tests are scenarios, not TypeScript,** but for what a scenario can't say ([building](processes/building.md) 1).

## When it runs

Two phases, and the daily runs everything the check does. _Agreed: slice-031f; today everything but the dailies is in `pnpm check`._

- **`check+`: it fails every time something's wrong.** Nearly every test. Too slow for a check is a reason to make it faster.
- **`daily+`: it fails only sometimes,** so it's tried many times.
- **The daily is a group of kinds, not a kind** (devalbo, 2026-12-22: "yes, pnpm daily should run all the daily tests, which are probably a group of test types"). `pnpm daily` runs them all, with more tries, and `pnpm stress` the stress tests alone. _Agreed: slice-031e._
- **No test is marked for a landing** (devalbo, 2026-12-22: "i don't think we need tests marked for landing... that's implied by being on the verification branch"). There, the same tests are run whole: from no cache, and on every store set.
- **How hard it's tried is the run's, not a tag:** a property test runs a few cases in a check, more in the whole one, most in the daily.
- **A fault met once in fifty tries isn't found by a check that tries once.** Say in the test how many tries there are, and what they rule out.
- **Each check runs what the change can break, once.** Everything is still run whole before `main` changes. _Agreed: slice-031d._

## A scenario is for a person

**Write it as if someone who doesn't know the tooling will run it by hand** (devalbo, 2026-12-22: "i would REALLY like them written as if a human who wasn't very familiar with tooling was going to have to run the steps manually, so being literal in terms of steps and not trying to be terse will go a long way"). The rest of its rules are in [writing Gherkin](gherkin.md).

- **The title says why:** the goal of whoever runs it. A line or two under it says how they came to be here and what they want.
- **What a step turns on is given exactly:** the command, the file, the name, the code it exits with.
- **The rest may be described,** as long as it says where to go and what to follow (devalbo: "most other stuff can be "descriptive" in the what but need to give a sense of where to go/what to follow").
- **A refusal's advice is followed, and works.** That may take a second `When`, and it's worth it.
- **One goal a scenario.** That's what keeps full wording from growing without end.
- **A stress test says what's intended and expected,** as any scenario does: how many tries, and what holds each time.

```gherkin
Scenario: Getting back to work when my stores don't match

  dalbo keeps the same facts in three places. A crash can leave one of them with something the others are missing,
  and dalbo then stops, so that nothing is built on half a record. I want to find out what's missing, put it right
  with the command dalbo gives me, and carry on.

  Given I have added a slice to SQLite only, so that the three no longer match, by running:
    """
    DALBO_STORE=sqlite pnpm dalbo slice add --name "half written" --author devalbo
    """
  When I list my slices:
    """
    pnpm dalbo slices --author devalbo
    """
  Then dalbo doesn't list them, and says "STORE_PARITY: the stores differ"
```

The whole of it: [the sample](../dalbo/system-of-record/slices/slice-031/sample-scenario.feature), its commands run by hand.

**Where this leaves the usual advice, on purpose.** Cucumber's says "what, not how", and three to five steps. That keeps tests off details that change, like a page's buttons. For a command line, the command is the behaviour.

_In use_ for scenarios written from the next slice on. Those already being written keep their form, and the ones there now are backlog item 216.

## Tags

**None is required, and each says what a person decided that a run can't find out.** How it exited, how long it took and which stores it had are the run's to record. One form, `group:value`, and one meaning on every kind of test: `@slice:012d` in Gherkin, `{ tags: ["slice:012d"] }` in TypeScript. _Agreed: slice-031f. Until it lands, the tags are those of [writing Gherkin](gherkin.md), rule 9._

| Group         | Says                                                             | Such as                                                | Left out                               |
| ------------- | ---------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| `slice`       | the slices it was written for, or changed by                     | `slice:012d`                                           | not known                              |
| `test-id`     | which test it is, for good, beside its file and line             | `test-id:TX-02`                                        | known by file and title                |
| `command`     | what it tests                                                    | `command:sliks-tx`                                     | not known                              |
| `test-type`   | its kind, where the folder doesn't say it                        | `test-type:property`                                   | the folder's                           |
| `test-phase`  | the first phase it runs in                                       | `test-phase:check+`, `daily+`, `by-hand`               | its type's usual one                   |
| `store-setup` | the stores it's set up with                                      | `store-setup:all-together`, `with-json`, `sqlite-only` | any                                    |
| `blocked-by`  | what has to come first; it's skipped till then                   | `blocked-by:slice-002e`, `blocked-by:item-54`          | nothing                                |
| `expect`      | it's known to fail, and runs                                     | `expect:fail`                                          | it should pass                         |
| `fails-with`  | the reason it's expected to fail for (slice-031a)                | `fails-with:sqlite-read-only`                          | none, which is refused beside `expect` |
| `flaky`       | it has failed with nothing wrong, and what it seems sensitive to | `flaky:load`, `timing`, `order`, `relay`, `unknown`    | not known to be                        |

Every value, and the sets each `store-setup` runs on: [slice-031f](../dalbo/system-of-record/slices/slice-031/031f-tags.plan-draft.md).

- **Use them to start a slice:** find the tests there already for its command and the slices it builds on, and say in the plan what you take from them (devalbo: "work/patterns on a slice could be useful/be leveraged for the future").
- **Suggest one** in a hand-off: the question it would answer, and three tests it fits. They're decided together when the slice closes.
- **One for a while is fine,** through a migration, say, if its row says from the start what ends it. Then it's taken off, and its row stays, marked retired.
- **`flaky` excuses nothing.** The test runs, and fails when it fails. It's for finding them when there's time to look, and seeing what they share.
- **A wrong tag is refused; a missing one never is.**

## Does the test test anything

- **Seen to fail first,** on the fault it's for, or on the feature's absence ([building](processes/building.md) 1).
- **A fault planted, then taken out:** the verifier's surest check. On 2026-12-22 a store was made to drop a note's last letter, and all five scenarios on that command passed.
- **A planted fault nothing catches may have changed nothing.** Before calling the check weak, or the fault harmless, print what the program says with it in: a second layer may be hiding it (cl-rv1, 2026-12-22, who met one of each that day).
- **A setup that tidies its input hides the faults in it.** A path made real first never meets the link a person's would go through, and that was a fault in slice-033b (cl-vk7, 2026-12-22).
- **Read to have run:** passed, and not skipped, in the set it's for. A scenario that's skipped, or `expect:fail` for another reason than its own, holds nothing.
- **No order it didn't ask for,** and no wait where a clock could be stepped.
- **A failure shows what the program said:** its output and its errors, not an exit code alone. (Today a scenario's setup leaves them out: slice-031a.)
- **A test changed to pass is a decision:** wrong code, or wrong expectation? Say which.

## What each of you looks at

| You're                       | Ask                                                                                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **designing**                | What could go wrong here, and which kind of test catches it? Is every seam named, with its fake? Does anything need a step no command can make? Which behaviours does this reverse, and which tests hold them now? |
| **building**                 | Is what's hard to test telling me about my code? Is time a clock I was given? Do the unit tests hold the logic, and leave behaviour to the scenarios?                                                              |
| **verifying**                | Do my tests come from the contract, not the build? Has each been seen to fail? Could someone new run my scenarios? What needs many tries, and is it in the daily?                                                  |
| **reviewing**                | For each promise, which test fails if it's broken? What is held only by a skipped one? Which test would still pass with the feature gone? Is a long scenario hiding a design fault?                                |
| **reconciling, and landing** | Is each failure the code, the check, or the join of the two? Are there as many tests of each kind as on `main`, or more? Is each skip and each expected failure accounted for?                                     |

## Finding out later

A small file of each full run is kept: the commit, the machine's load, each test file's time, and each test that failed, was slow or has tags. Questions are asked across them: what's slower, what fails sometimes, what a slice's tests cost. _Agreed: backlog item 215, as bfg-mono-repo keeps its own._
