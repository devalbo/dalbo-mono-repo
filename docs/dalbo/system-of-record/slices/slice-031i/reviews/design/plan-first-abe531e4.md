# slice-031i: where each scenario's time goes, kept at every full check

Branch `slice-031i-scenario-times`. Decided by devalbo.

Affects: `packages/dalbo`: what a command says of its own time, and the scenarios' helpers; `packages/vitest-preset`: the times put together, compared and kept; the root's `package.json`

**State: drafted 2026-12-28 (UTC), by cl-albo1, for its readers,** read against `main` at `cf563f06`. Its definition of done is agreed. Built after slice-033d, whose way of timing a command's steps it uses.

## Why this slice

The scenarios are 16 of a landing's 19 minutes: 2,256 runs, 203 minutes added up. Nobody can say what they go on, so nobody can say what to change. Slices 031j, 031h1 and 049's chunks each wait for it.

## Interview

- devalbo, 2026-12-27, to cl-ops1: "tell albo1 to add slice soon to instrument scenarios better and how to improve performance".
- devalbo, 2026-12-27: "i don't want to assume we'll only be tooling slices"; of what done means: "yes".

## Goal

```text
$ pnpm scenarios:times
2,256 scenarios, 203 min added up, at 93f24a25        (made-up numbers)

WHERE IT WENT                    MIN     %
setting up                       121    60
  starting dalbo                  70    34   6,100 times, 0.69 s each
  in the stores                   31    15
  …
what's tested                     74    36
clearing away                      8     4

SLOWER THAN AT 797d5ffc
start.feature, "a slice is started in a folder of its own", on evolu: 21 s, where 9 s was expected
```

## Done when

- [ ] **After a full check, anyone can see where each scenario's time went:** how many times it started dalbo; how long went on starting it, in the stores, in what stands in for git, and on waiting for the computer; and its setting up, beside what it tests.
- [ ] **The parts add up to the scenario's whole time,** to within a tenth.
- [ ] **The numbers are kept at every full check,** and a scenario made slower on purpose is named at the next.
- [ ] **It ends with a list for devalbo:** what could be changed, how many minutes each would save, and what each would risk.

**What isn't part of it:** making anything faster, or running any scenario on fewer stores: slice-031j's.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contracts: [commandTimes.contract.ts](commandTimes.contract.ts), a command's; [scenarioTimes.contract.ts](scenarioTimes.contract.ts), a scenario's, and what's kept.

1. **Each dalbo that a scenario starts says where its own time went,** a line of JSON added to the file that `TEST_DALBO_TIMES_FILE` names, as it ends. Read under `TEST_DALBO_STORE_DIR` alone, as each test's setting is, so no real run has it. **Never on stderr,** as `DALBO_TIMINGS` is: scenarios hold stderr to be what they say.
2. **A command's time is in six parts, in no two at once,** so they add up by how they're made:

   | Part              | From                                                                            |
   | ----------------- | ------------------------------------------------------------------------------- |
   | starting          | the test's start of it, till dalbo's first line runs: Node, and our code loaded |
   | waiting for locks | the locks' own times                                                            |
   | in programs       | git, by what stands in for it, or any other                                     |
   | in the stores     | open, read, write, close, any of them going                                     |
   | its own work      | what's left between dalbo's first line and its last                             |
   | ending            | from its last line till it's gone                                               |

   Where two go at once, the higher in the table has the time. slice-033d's steps know when each began and ended, so nothing is timed twice over. The first and the last are the test's to measure, which knows when it started it and when it was gone.

3. **Waiting for the computer is a second cut, beside the six and not among them,** since any of them may be held up. **It can't be measured straight:** what's known is how long the command took, and how long it had a core. What's between, less its locks and its programs, is waiting for a core, for the disk, or for the relay, and it's called that. The two runs in Design 8 say how much of it is the computer's being busy.
4. **A scenario's time is in three:** setting up, till its first `When`; what's tested, from there; and clearing away. By quickpickle's own `BeforeStep` and `AfterStep`, and which step is a `When` is from the feature, read as its tags are. In each: the commands' six, and **the test's own,** as a store it opens itself or a page it reads. Two commands at once share the time by the same table; one that's killed says nothing, and its time is `not said`. A relay started for a scenario is beside it, and in no part.
   - **What's in no part at all is said, `not told`,** and never spread over the others. Over a tenth of a scenario, and its line says so.
   - **Every place a step starts dalbo goes through `realDalbo.ts`,** but five: `commitMsgSteps`, `secretsScanRepo`, `keptRepo`, `smallRun` and `startRepo`. Each is given the same start and end.
5. **It's on in the whole scenarios alone,** `check:all` and the daily, whose times are the ones kept. An ordinary check and `quick` are as they are.
6. **`pnpm scenarios:times` puts them together:** by part; by feature, by step, by dalbo's command and by set of stores, the longest first; the twenty longest scenarios; and how much longer each takes on one set than another. `--keep <folder>` writes two files, as `tests:kept` does: every scenario's, the last run's alone, written over; and **the features' alone for each commit, kept,** since 2,256 lines a landing would grow git for nothing. cl-ops1 runs it with `counts:keep`, at each landing and in the daily.
7. **Slower is beside what was expected on that day's computer:** each scenario's time over its last, and the middle one of all those is how busy the computer was. One is named that took half as long again as that, and a second more at least; or that starts dalbo more times than it did. It's told, and fails nothing. **The two numbers are tried before they're trusted:** two whole runs of one commit name nothing, or the numbers go up, and the hand-off says to what.
8. **Two whole runs of the scenarios on a quiet computer, by cl-ops1, 13 workers and 9:** they say how much of a busy day's time is waiting, and why 9 were as fast as 13 (`idea.md`). About 15 minutes each; one of the two may be the daily's own.
9. **The list for devalbo** is `slices/slice-031i/what-could-change.md`, by the builder with cl-albo1, a row a change: the minutes it would save, by these times; what it would risk; what it takes. **First on it, a store made once and copied:** the time of every `init` in a setting up, less a copy's. Then fewer starts of dalbo in a setting up; the scenarios that never differ by store, by what the times of the four sets show; the stand-in for git; and how large a chunk of slice-049's may be, by time.

### What it changes, and what that reaches

- **Adds:** a test's setting, the two contracts, `pnpm scenarios:times`. **Reworks:** the scenarios' helpers, and the five places that start dalbo by themselves. **Takes out:** nothing.
- **No row, no migration, no new package, and nothing in a real run.**
- **Crosses:** slice-033d, after it. slice-052a, which rewrites the types of the same steps: after it. slice-003a4: neither waits for the other.
- **The guide's pages, and their words:** `test-design.md`: "Where the scenarios' time goes is `pnpm scenarios:times`, after a whole check." `dailies.md` and `merging.md`, by cl-ops1: `scenarios:times --keep` beside `counts:keep`. AGENTS.md, the commands: "`pnpm scenarios:times` # after check:all, where each scenario's time went; --keep <folder>, for the history".

## Implementation steps

1. dalbo's line, and its six parts.
2. The scenario's three, over them.
3. Put together, kept and compared.
4. The two runs, and the list.

## Validation

- **The parts add up:** a command's to its whole, to the millisecond, by a clock that's given; each scenario's to Vitest's own time for it, to within a tenth, over a whole run, with how many aren't.
- **Cases for a command:** a store and git at once; a lock waited for inside a store's write; one refused before a store's opened; one that throws; one that's killed; and its file that can't be written, which changes nothing it does.
- **Slower on purpose:** a second put in one step names its scenarios and no other; dalbo started once more names it; every scenario twice as slow names none.
- **A scenario that's new, one gone, and one renamed:** said as such, and never as slower.
- **`TEST_DALBO_TIMES_FILE` with no test's store:** nothing is written.
- **Every scenario as it was,** by name and by how it ended, with the times on and off.
- `pnpm check`, and `pnpm check:all`.

## Timings

What the times themselves add to the whole scenarios: over one part in fifty is too much. Said at the hand-off, from the two runs of one commit.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** what done means agreed by devalbo, in `slices/slice-031/scenario-times/idea.md`; added.
- **2026-12-28 (UTC):** put first of the designs by devalbo; drafted.
- **Next:** its readers; then devalbo's approval.
