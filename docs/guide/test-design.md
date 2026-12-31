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
- **Refactor code and tests relentlessly, never both at once (8)** (devalbo, 2026-12-23: "we should be ok with refactoring
  code and tests relentlessly... just not at the same time"). While the code moves, the tests stand still and say whether
  it still does the same; while the tests move, the code does. So each is a commit of its own, its tests passing before
  the other starts. A new behaviour isn't a refactor: its test and its code come together, as building has it. Nor is a
  name or a path that both must follow in one commit, with nothing else in it.
- **Assume it's broken until verified (9).** Passing isn't proof until it has been seen to fail.
- **Decomposable is testable (7).** Each port is a seam, with its fake, named in the contract by the designer, the builder and the verifier together.
- **Logic apart from time (14).** A test steps a clock; it doesn't wait. One that varies with the machine's load is first a question about the code.
- **A suite answers for how its tests behave** (devalbo, 2026-12-24: "a suite is responsible for the "well behaved citizen" nature of its tests"): it keeps to the workers it was given, says how far it has got, and leaves nothing running that its tests started.
- **A suite says how far it has got, in numbers, as a progress bar does; two minutes without is the most, on a loaded computer** (devalbo, 2026-12-24: "a suite that doesn't make or record measurable progress needs to be broken into smaller chunks/increments... 2 minutes is the upper bound for no progress report (on a loaded system)"; "think progress bars"). A test that would go longer is cut into several; one that makes the same try many times tells of each. Over 30 s on a quiet computer is one to cut already. By hand and in reviews till slice-031h2 holds it.
- **A limit says beside it where its number came from,** the runs it was measured in; **and only a performance test's limit is set close to what was measured** (devalbo, 2026-12-24, of slice-031h's retro: "we should really only be worrying about close limits for performance tests... so yes, add the note about where measurement came from"). Any other's is there to catch a hang, and is set far above.
- **Parsed, never cast (1, 3, 5).** A step turns its words into branded values by the contract's own definitions, the ones the command prints with.
- **A test that takes many steps may be telling you about the software** (devalbo, 2026-12-22: "if something takes a lot of steps, it might mean the software system under test might need some cleaning up/revisiting more than anything else"). A long scenario is a smell: look at the software first, then the scenario.

## Which kind of test

| Kind            | What it catches                                                                                                                        | Where                                                                                                                        | Whose        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **unit**        | one function's logic; no code left untested                                                                                            | `tests/unit/`                                                                                                                | the builder  |
| **property**    | a law broken by a case nobody thought of                                                                                               | `tests/property/`                                                                                                            | the verifier |
| **integration** | what the real binary and real stores do: a command's scenarios, mostly; two things that must agree, a real one and its fake among them | `docs/dalbo/features/`, `tests/integration/`, `tests/integration/pairs/`, and `packages/store-tests` for the stores together | the verifier |
| **e2e**         | a person's goal, over several commands and real git                                                                                    | `docs/dalbo/features/e2e/`                                                                                                   | the verifier |
| **stress**      | what goes wrong once in many tries: writers at once, one killed                                                                        | `docs/dalbo/features/stress/`                                                                                                | the verifier |

_In use:_ the first three, and stress; and e2e, once slice-078 has landed: dalbo installed in another repo by its page, and used.

- **What every store owes is one shared test,** run on each store, below any command. _Agreed: slice-031a, slice-031d._ It's in the features of `packages/store-tests`, `every-store.feature` first, a scenario for each guarantee, run on each store through the interface. A command that leans on something it hasn't adds it there first. A fault in a command that turns out to be a store's gives it a new one. _Built: slice-062d._
- **A lint rule's cases are ordinary tests,** by `problemWith` (`packages/lint/tests/helpers/problemWith.ts`): never `tester.run` outside one. _In use: slice-057a._
- **Coverage counts `tests/unit/` alone,** so nothing else goes in it. In the other folders a test may be put where it's handy and sorted out later, its type said by its tag (devalbo, 2026-12-22).
- **Any kind may use any other's helpers** (devalbo: "nothing prevents steps from leveraging integration or other test type infrastructure!").
- **A command's integration tests are scenarios, not TypeScript,** but for what a scenario can't say ([building](processes/building.md) 1).

### By what changed, and its risk

**Start a new test from the risk, and then pick its kind** (devalbo, 2026-12-26: "framework 2 is useful in terms of how to guide new test development, because of the risks it helps to minimize/mitigate"). The rows are cl-albo1's, to be put right as we learn what catches what.

| What changed                                                    | The risk                                                       | Tests that matter most                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| logic inside a function                                         | a wrong answer                                                 | unit; property, where there's something that must always hold                         |
| what a package offers                                           | those who use it break                                         | the tests of every package that uses it                                               |
| code that talks to git, files, a clock, a store                 | the real one differs from its stand-in                         | one set of cases held by both                                                         |
| a store's shape, or a migration                                 | facts lost                                                     | integration on every store; property, over made-up stores                             |
| locks, or several writers                                       | it goes wrong once in many tries                               | stress; and the one bad order made to happen each time                                |
| a program that starts others                                    | what it started goes on when it's killed                       | integration: it's killed, and what's left running is looked for                       |
| how a check is run: a script, a task's inputs, a config, a list | it passes and has stopped looking, or passes from an old cache | the check itself on a planted fault; an input changed, and the task seen to run again |
| what a command says or does                                     | a person is misled                                             | scenarios                                                                             |

**A seam is two things that must agree,** two packages, or a real thing and its stand-in. Its tests are integration's, in `tests/integration/pairs/`, each naming the two by a tag in the alphabet's order, `joins:checkpoints+its-fake` (devalbo, 2026-12-26: "yes"; slice-047g); `test-tags` refuses one there that names none, one elsewhere that does, and one that names two.

### What 100% coverage is for

**So that tests stay in place, or are replaced, as code is refactored or reorganized** (devalbo, 2026-12-26: "the intent for 100% unit test coverage is that tests stay in place or get replaced as code get refactored or reorganized"). Code moved without its tests falls under 100%, and `pnpm check` stops it. It isn't a measure of how good the tests are, and it can't see a test gone whose lines another happens to run, nor any test but a unit test: `tests-kept` (slice-047f) and the code's review are for those.

## When it runs

Two phases, and the daily runs everything the check does. _In use, since slice-031f: a test tagged `daily+` is left out of a check, and none is yet._

- **`check+`: it fails every time something's wrong.** Nearly every test. Too slow for a check is a reason to make it faster.
- **`daily+`: it fails only sometimes,** so it's tried many times.
- **The daily is a group of kinds, not a kind** (devalbo, 2026-12-22: "yes, pnpm daily should run all the daily tests, which are probably a group of test types"). `pnpm daily` runs them all, with more tries, and `pnpm stress` the stress tests alone. **Stress runs last in `pnpm daily`, and by itself:** beside the scenarios its tries would be slowed past their bounds.
- **No hand-off or sign-off waits for a stress run by default** (devalbo, 2026-12-27: "i don't think stress tests should be "by default" types of handoff checks, either, though"). The daily runs them. A plan that needs one before its landing says which case, how many tries, and why the daily is too late for it.
- **No test is marked for a landing** (devalbo, 2026-12-22: "i don't think we need tests marked for landing... that's implied by being on the verification branch"). There, the same tests are run whole, on every store set, what has passed over the same files taken from the cache; the daily runs them from no cache (devalbo, 2026-12-28, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh").
- **How hard it's tried is the run's, not a tag:** a property test runs a few cases in a check, more in the whole one, most in the daily.
- **A fault met once in fifty tries isn't found by a check that tries once.** Say in the test how many tries there are, and what they rule out.
- **Each check runs what the change can break, once.** Everything is still run whole before `main` changes. _Agreed: slice-031d._
- **Where the scenarios' time goes is `pnpm scenarios:times`, after a whole check.** Each landing's is kept, and any two can be put beside each other. Nothing waits for a time or fails by one (devalbo, 2026-12-29T16:23:16.286Z: "stop being so interested in timings as gates"), and no plan says how long a suite should take ([planning](processes/planning.md) 1). _Built: slice-031i._

**Every run's workers come from one pool, the machine's** (slice-031h), so several checks at once share its cores: a run says how many it has, `4 of 13 workers`, and a long suite may wait for its least, saying who holds them. A run of one file never waits. **A test that starts a program has a minute at least,** and one with less is refused as it starts it; a program started in a hook, or by `exec` through `promisify`, isn't seen, so reviews look.

## A scenario is for a person

**Write it as if someone who doesn't know the tooling will run it by hand** (devalbo, 2026-12-22: "i would REALLY like them written as if a human who wasn't very familiar with tooling was going to have to run the steps manually, so being literal in terms of steps and not trying to be terse will go a long way"). The rest of its rules are in [writing Gherkin](gherkin.md).

- **The title says why:** the goal of whoever runs it. A line or two under it says how they came to be here and what they want.
- **What a step turns on is given exactly:** the command, the file, the name, the code it exits with.
- **The rest may be described,** as long as it says where to go and what to follow (devalbo: "most other stuff can be "descriptive" in the what but need to give a sense of where to go/what to follow").
- **A refusal's advice is followed, and works.** That may take a second `When`, and it's worth it.
- **Every scenario runs alone,** and sets up its own state (devalbo, 2026-12-23, slice-031a's retro, cl-rp1's ask 25, 1: "each scenario should be independently runnable and desired states should be set up as // Arrange or Given statements"). **Test tooling that must hold something across scenarios has a test that runs two,** as `failedSteps.ts` does: its list of commands carried over from one scenario to the next, and no test of one could see it.
- **A tool of ours that reports what happened has a feature file too,** and not `dalbo`'s commands alone. **On trial for the next one,** slice-023h's `counts:trend` (devalbo, 2026-12-24: "why not put the expectations in the feature files themselves?", then "yes"). Each thing that can have happened is a row of a `Scenario Outline`'s `Examples`, with what's said and the exit code; devalbo sees it with the design. It's in the tool's own package, `tests/features/`, run by its `integration`. **Each row runs the real tool wherever a `Given` can bring the thing about.** Where none can, as a task skipped by another's failure, the row may run only the part that picks the words, on a result read through the tool's own shape; the scenario says so, and one row beside it runs the whole tool.
- **One goal a scenario.** That's what keeps full wording from growing without end.
- **A stress test says what's intended and expected,** as any scenario does: how many tries, and what holds each time.
- **Stress, how it's run:** `pnpm stress` runs every case on every store set; `pnpm stress <file>` one file's; `pnpm stress --tagsFilter test-id:STRESS-04` one case; `--project stress-on-evolu-store` one store set; `pnpm stress:list` names each case, its tries and what they rule out, and runs none. A failure prints the line that runs it again, its seed in it. **Not beside another whole check or stress run,** which may fail a case; anything else may go on.
- **e2e, how it's run** (once slice-078 has landed): `pnpm e2e` installs this folder's commit from a git address on this computer, `pnpm e2e --tagsFilter test-id:INSTALL-02` one scenario, and `pnpm e2e --github main` the first of them from GitHub itself. Before each landing, in each daily, and from GitHub once it's pushed; never by `pnpm check`. What the test puts in for itself is in the folder's README.
- **How hard it presses is `dalbosAtOnce`,** how many dalbos are at one store together: 6, in `packages/dalbo/tests/stress/stress.json`, or `DALBO_STRESS_AT_ONCE=10 pnpm stress` for one run. It's load at a moment that's looked for, and not time (devalbo, 2026-12-23).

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

## What's the library's, and what's ours

Read what the library does before testing around it ([getting started](processes/getting-started.md), 1) (devalbo, 2026-12-29: "how could we have set things up so you wouldn't have done so much duplicative testing of a library that should provide capabilities/features about these things we hopefully don't have to make concerns of ours?"). Then:

- **What we take for so of a library is held by one small set of tests for that library,** in the package that uses it, and looked at when it's upgraded. No slice tests it again: it adds to that set, or names the test there.
- **Each new test can name the line of ours that would break it.** Where only the library could, it isn't written. In slice-062b a test of Evolu's copying passed and proved nothing, and two said again what others had (cl-rv1/999).

Both by hand. The tests there are now aren't gathered by library yet: backlog item 385.

## Tags

**None is required, but `joins` in `pairs/`, and each says what a person decided that a run can't find out.** How it exited, how long it took and which stores it had are the run's to record. One form, `group:value`, and one meaning on every kind of test: `@slice:012d` in Gherkin, `{ tags: ["slice:012d"] }` in TypeScript. _In use, since slice-031f._ How a scenario has them, and how some are run: [writing Gherkin](gherkin.md), rule 9.

| Group         | Says                                                                                                                             | Such as                                                        | Left out                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------- |
| `slice`       | the slices it was written for, or changed by                                                                                     | `slice:012d`                                                   | not known               |
| `test-id`     | which test it is, for good, beside its file and line                                                                             | `test-id:TX-02`                                                | known by file and title |
| `command`     | what it tests                                                                                                                    | `command:sliks-tx`                                             | not known               |
| `test-type`   | its kind, where the folder doesn't say it                                                                                        | `test-type:property`                                           | the folder's            |
| `test-phase`  | the first phase it runs in                                                                                                       | `test-phase:check+`, `daily+`, `by-hand`                       | its type's usual one    |
| `store-setup` | the stores it's set up with; left out, all together in an ordinary check and every set in a whole one                            | `store-setup:all-together`, `each`, `with-json`, `sqlite-only` | any                     |
| `blocked-by`  | what has to come first; it's skipped till then                                                                                   | `blocked-by:item-436`, `blocked-by:item-54`                    | nothing                 |
| `not-built`   | what brings what it tests; it's run, and let by only while it fails because that isn't built. _Built: slice-041._                | `not-built:slice-020`, `not-built:item-404`                    | what it tests is built  |
| `joins`       | the two things that must agree, in the alphabet's order; only in `tests/integration/pairs/`, where each test has one             | `joins:checkpoints+its-fake`, `joins:dalbo+store-sqlite`       | refused in `pairs/`     |
| `flaky`       | it has failed with nothing wrong, and what it seems sensitive to                                                                 | `flaky:load`, `timing`, `order`, `relay`, `unknown`            | not known to be         |
| `guarantee`   | which of what every store owes it tries, by its name in `packages/store-interface/shared-test/guarantees/`. _Built: slice-062d._ | `guarantee:store/kept-whole`                                   | none                    |
| `also-in`     | on a TypeScript test: the scenario that says the same, by its id. _Built: slice-062d._                                           | `also-in:STORE-16`                                             | said nowhere else       |

Every value: `TAG_GROUPS`, in `packages/vitest-preset/src/tags/tags.contract.ts`. The sets each `store-setup` runs on: [slice-031f](../dalbo/system-of-record/slices/slice-031/031f-tags.plan-draft.md).

- **`by-hand` isn't for what's hard to test:** it's for a `Then` that needs somebody's reading. How one is written, run and kept: [the Gherkin rules](gherkin.md), rule 9.
- **Use them to start a slice:** find the tests there already for its command and the slices it builds on, and say in the plan what you take from them (devalbo: "work/patterns on a slice could be useful/be leveraged for the future").
- **Suggest one** in a hand-off: the question it would answer, and three tests it fits. They're decided together when the slice closes.
- **One for a while is fine,** through a migration, say, if its row says from the start what ends it. Then it's taken off, and its row stays, marked retired.
- **`flaky` excuses nothing.** The test runs, and fails when it fails. It's for finding them when there's time to look, and seeing what they share.
- **A wrong tag is refused; a missing one never is.** `pnpm check` names it by its file and line.
- **A test is expected to pass, and a skip is written beside it** (slice-040b; devalbo, 2026-12-30: "we should have a deliberate skip state that can be seen and confirmed by reader that the test setup and the skip together make sense"). No step decides one alone: a test that skips itself, with nothing beside it to say so, fails its run. `store-setup:not-json-alone` is how a scenario says it isn't for the JSON store by itself.
- **What a filter would skip is asked with `vitest list`,** since a run says `skipped` of what was asked for and of the rest alike. **A test run by its file and line runs whatever its tags.**

## Does the test test anything

- **Seen to fail first,** on the fault it's for, or on the feature's absence ([building](processes/building.md) 1).
- **Whoever builds a new check switches it off once, and something has to fail** (devalbo, 2026-12-23, slice-031d's retro, 2: "yes, this is generally good design/testing anyway"). If nothing does, nothing would say that it had stopped working.
- **Whoever writes a case's check takes each thing the case promises, and plants its loss, before the build** (devalbo, 2026-12-23, slice-031e's retro, 1: "i think i said yes already").
- **A fault planted, then taken out:** the verifier's surest check. On 2026-12-22 a store was made to drop a note's last letter, and all five scenarios on that command passed.
- **A planted fault nothing catches may have changed nothing, or never have run.** See first that it ran (slice-040c's retro, cl-rp1/1106). Before calling the check weak, or the fault harmless, print what the program says with it in: a second layer may be hiding it (cl-rv1, 2026-12-22, who met one of each that day). Where it does show a test missing, whether it's sent now or with the rest is the reviewer's call: [the decision guide](processes/decision-guides/missing-tests.md).
- **A test's bad row is bad in one way only, one that only the check under test refuses.** Plant the fault on every store to know: an empty name is refused by SQLite itself, so C-KEEPING-04 had proved nothing there (cl-rv1/1174, slice-057o).
- **A stand-in that fails does so at whichever question it's told to, and each is asked in turn.** A git that failed at the first question alone hid six faults behind it (slice-057o's retro, cl-rp1/1105).
- **A program that runs on any repo has cases from outside ours,** listed before it's built: a file at the root, conditions in `exports`, entries that change places. `move` came back three times for those (slice-064b's retro, cl-rp1/1106).
- **Every fault is planted by hand for now,** the small ones too, where one matters: StrykerJS is out of building and reviewing (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to take it out for now"), till slice-069b runs it by itself ([planted faults](planted-faults.md)).
- **Faults are planted in settings too,** `moon.yml` and the lint's config, where a slice's rule is held by one. **On trial** (devalbo, 2026-12-24, slice-031g's retro, 2: "try it and we'll see how it goes"); slice-031h is the first.
- **A tool that lists what it finds has one of each kind planted, and looked for in its list, before its count is believed** (devalbo, 2026-12-24, slice-023c's retro: "generally, yes").
- **A setup that tidies its input hides the faults in it.** A path made real first never meets the link a person's would go through, and that was a fault in slice-033b (cl-vk7, 2026-12-22).
- **Two callers at once, wherever work can stop partway or is left for later** (devalbo, 2026-12-28, slice-033c's retro): two commands arrive together, one of them while the other's is half done. Asked for in the design, and not remembered at the review.
- **Two troubles at once, for a command that can stop partway, and for no other** (devalbo, 2026-12-31T05:40:34.092Z: "yes", cl-rp1's ask 63, 1): the plan lists what can go wrong, and names the test that holds each pair. Slices 062g and 062h tested a store that's lost, and a run that's stopped, but never both together. Five faults hid in pairs like that, and one made the next command wait for ever.
- **Each skip the change adds or leaves is confirmed:** the reviewer reads what's written beside the test with its setup, and says whether the two make sense together (slice-040b).
- **Read to have run:** passed, and not skipped, in the set it's for. A scenario that's skipped holds nothing.
- **No test is expected to fail** (devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures"; 2026-12-23, asked to stop allowing them: "yes"). A fault known and not mended is a backlog item, and its test is written with its fix. `pnpm check` refuses a mark (slice-031a).
- **Something wanted and not built yet is different from a fault** (devalbo, 2026-12-23: "one case for "failing tests" is making assertions that we want to work at some point, but aren't implemented yet", then "i'd be OK if slice planning sets up failing test cases"). Its test may be written at planning, from the contract, and fail till the slice builds it. Two places for one:
  - **In the slice's `checks/`, or on its branch:** unmarked, failing till it's built.
  - **On `main`, ahead of its slice:** tagged `not-built:` with the slice or the backlog item that brings it: run, let by only while it fails because that isn't built, and failing the check the day it passes. _Built: slice-041._ Not `blocked-by:`, which is a test that can't be run yet.
- **Whoever designs or reviews a slice looks for the tests already waiting for it** (devalbo, 2026-12-23: "part of design/review should be checking for existing test cases of this type"): each tagged `blocked-by:` or `not-built:` with its id. The design says what becomes of each: runs and passes when it lands, changed and why, or moved to another slice. The review sees that none is left naming it.
- **A new refusal is tried on what works today** (devalbo, 2026-12-23, the same ask, 2: "Take it (Recommended)"): `main` and the build side by side, on the same stores. Nothing that works on `main` is refused, unless the design says so. The builder does it, before the hand-off.
- **No order it didn't ask for,** and no wait where a clock could be stepped.
- **A test that times a wait starts its count at something it saw happen,** and not at the command's start, which a loaded computer puts off (devalbo, 2026-12-29, "yes", cl-rp1's asks 54 and 56, as the next three).
- **A setting read from the environment is tested not set, blank, and wrong.**
- **A check of a file that people write by hand is tried on what a hand could leave in it:** an old key, a row twice, a word misspelt (cl-rv1/1019#1).
- **What reads an older form is given one as it was written then,** never one made by today's code (cl-rv1/1011).
- **What's made two ways, in memory for the tests and in SQLite for real, is asked the same list of cases** (devalbo: "the point of some of these integration tests is to ascertain parity").
- **Each helper that a stress case looks by has a small test of its own,** that says what it looks at (devalbo: "if we can isolate where the stress happens, that would be ideal").
- **A failure shows what the program said:** its output and its errors, not an exit code alone. Its setup's steps too (slice-031a).
- **A test changed to pass is a decision:** wrong code, or wrong expectation? Say which.

**A check that reads what another tool reads is tried against that tool from its first round,** and not against a list of ours: files changed by a script, before the first hand-off. The script is kept, so the tool can be asked again when it's upgraded (slice-038a's retro, 2; devalbo: "this makes sense").

## What each of you looks at

| You're                       | Ask                                                                                                                                                                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **designing**                | What could go wrong here, and which kind of test catches it? Is every seam named, with its fake? Does anything need a step no command can make? Which behaviours does this reverse, and which tests hold them now? Which tests wait for this slice already? |
| **building**                 | Is what's hard to test telling me about my code? Is time a clock I was given? Do the unit tests hold the logic, and leave behaviour to the scenarios?                                                                                                       |
| **verifying**                | Do my tests come from the contract, not the build? Has each been seen to fail? Could someone new run my scenarios? What needs many tries, and is it in the daily?                                                                                           |
| **reviewing**                | For each promise, which test fails if it's broken? What is held only by a skipped one? Which test would still pass with the feature gone? Is a long scenario hiding a design fault? Is any test still waiting for this slice?                               |
| **reconciling, and landing** | Is each failure the code, the check, or the join of the two? Are there as many tests of each kind as on `main`, or more? Is each skip accounted for?                                                                                                        |

## Finding out later

A small file of each full run is kept: the commit, the machine's load, each test file's time, and each test that failed, was slow or has tags. Questions are asked across them: what's slower, what fails sometimes, what a slice's tests cost. _Agreed: backlog item 215, as bfg-mono-repo keeps its own._
