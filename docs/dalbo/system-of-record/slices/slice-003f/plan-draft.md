# slice-003f: one contract for the environment, and a count of what goes around it

Branch `slice-003f-environment-contract`. Decided by devalbo.

Affects: two new packages, `packages/environment` and `packages/environment-node`; `packages/lint`: a plugin of six counts; `packages/limits`: the new packages' rows; `oxlint.config.ts`; `code-smells.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 214); the sixth version, by cl-albo1, with a closed set of variables, by devalbo's words. All four readers have tried its lists on what they start, and the two names they found missing are in. The contract passes at `main`'s `98f885d4`, with slices 051 and 057d in. What done means is agreed.

## Why this slice

A program or a test that looks up a variable, the folder, the clock or the computer by itself can answer differently for something nobody wrote down. Then a check's pass can't be relied on from another folder or another day, which is what slices 003e and 003d are to do. Nothing says today where that happens, and nothing stops more of it.

## Interview

- devalbo, 2026-12-28: "yes... anything that could impact the outcomes should be injected at run time, from a version controlled source".
- devalbo, the same day, in this order: "i think we need another subslice for code smells that access environment info/libraries (e.g. env variables, change working directories) in the source and test code"; "make that check a dependency/subslice to be handled first"; "we should have a single access/interface/contract to do this, separated from implementation"; "i feel like we might be re-inventing parts of the zig language with some of this".

## Goal

```text
packages/dalbo/src/x.ts:12  environment/variables: reads DALBO_SEED by itself: take `Variables`, from dalbo-environment
code-smells: dalbo, tests: environment/clock is 41, and its row says 40
```

## Done when

- [ ] **Each kind is counted,** by package, source and tests apart, and only goes down.
- [ ] **There's one contract, in a package apart from what does it on Node.**
- [ ] **A test is given its environment;** what a function wasn't given fails it, and a program it starts has what was said and no more.
- [ ] **A new place that goes around it fails `pnpm check`,** naming the contract.
- [ ] **Each variable a program reads is in one list,** and each that a task names is on it.

**What isn't part of it:** moving over the places there are, which is by package, in subslices after; files, other programs and git, which have interfaces of their own; timers that go off by themselves.

## Design and contracts

### The subslices

One, whole. The check's cases are written by its reviewer, from this plan, and not by its builder.

### The design

Contract: [environment.contract.ts](environment.contract.ts).

1. **`packages/environment` has the contract and no Node.** It uses `dalbo-brands` alone, so every package can use it, and a browser's can be written later. **`Timestamp`, `Pid` and `FilePath` move here from `dalbo-facts`,** which takes them from it and goes on giving them by the same names, so there's one type for each (cl-vk7/749).
2. **`packages/environment-node` has one function, `environmentOnNode`,** and is the one place that asks Node. **It's imported where a program starts, and nowhere else:** a `bin/`, or a tool's own config file. A fence in `oxlint.config.ts` refuses it in any `src/` or test but its own. It reads once a process.
3. **Seven small parts:** variables, the folder, the computer, the program, the terminal, the clock, chance. A function's parameters name those it uses. The whole is for a program's first function, which hands on the parts.
4. **What's given is as the program started,** but for the clock, chance and the load, which are asked each time. There's no way in it to change the folder or a variable: a program started by ours is given its own, by `handOn`, with some added and some left out.
5. **A test has one of two things,** from the package's entry for tests:
   - **For a function, `givenEnvironment({ … })`.** Asking it for what wasn't given throws, naming it, and fails the test as it ends even where the code caught the throw. A variable a test means as not set is given as null. Its clock moves with each pause.
   - **For a real program that it starts, `forStartedProgram({ … })`:** what's said, and a short list from this computer, `PATH` and the temporary folder, **and never `HOME`,** since a test's dalbo would reach the person's own `~/.dalbo` by it. Never the shell with some taken out, as `realDalbo.ts` has it today. What nobody said is null there, on every computer; nothing can throw, since a program can't tell "not said" from "not set".
   - **The seed** is given to a test by Vitest's `provide`, from its config, which is where a program starts.
6. **Six counts, a plugin `environment` in `packages/lint`,** with a row for each package, source and tests apart, in `code-smells.approved.json`, held as the 23 there are.

   | Rule                | Counts                                                                                                                                                                                                                                     |
   | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `variables`         | `process.env` read, changed or handed on; `import.meta.env`; `process.loadEnvFile`; `vi.stubEnv`; **a program started with no `env`,** which is handed all of ours unsaid                                                                  |
   | `working-directory` | `process.cwd` and `process.chdir`; **a program started with no `cwd`;** `path.resolve` of one thing alone                                                                                                                                  |
   | `computer`          | what `node:os` reads, by name, and not `constants` or `EOL`; `process.platform` and `process.arch`; **the language and time zone:** `localeCompare`, `toLocale…` and `Intl.…` given no locale, `getTimezoneOffset`, a Date's local getters |
   | `program`           | `process.argv`, `argv0`, `execArgv`, `execPath`, `pid`, `ppid`, `version` and `versions`; `isTTY` and `columns` of an output                                                                                                               |
   | `clock`             | `Date.now`, `new Date()` and `Date()` with nothing in them, `performance.now`, from `node:perf_hooks` too, `process.hrtime`; `vi.setSystemTime`, and `vi.useFakeTimers` where its `toFake` has a clock or isn't given                      |
   | `chance`            | `Math.random`, `randomUUID`, `randomBytes`, `randomInt`, `randomFillSync`, `getRandomValues`                                                                                                                                               |
   - **By any way to it:** `process["env"]`, `globalThis.process`, `node:process` by its default or by name, and a name taken off by `const { env } = process`. A start whose options aren't written there, or are spread, is counted.
   - **Not counted:** `new Date(text)`, though a text with no zone goes by the computer's: that's told by no lint, and the clean room gives one zone and one language; `packages/environment-node`, its tests too, which have to change a variable; the archives.
   - **A `bin/` is counted too.** It's a program's start, and has `environmentOnNode` for it.
   - **The rows' first numbers are devalbo's to approve,** since a row that isn't there is a rise from none and `--today` refuses it (cl-rp1/840#3). Step 2 counts, the numbers are shown to them, and only then are the rows written, by `--raise --approved-by`.
   - **Which matter most, for those who clear them:** `variables`, `clock`, and `computer`'s language, in the source. `program` in a `bin/` is the most lines and the least harm.

7. **The list of variables is `variableNameSchema`,** and each has a row that says what it is to a check: `VariableUses`, which doesn't compile with one left out. **What only tests set and read is a list of its own,** so no program can ask for one; a test's helpers read theirs by `readTestVariable`.
   - **A third list, `passedOnNameSchema`, has what a program we start may need and no code of ours reads,** as `LANG`, `TZ`, `SSH_AUTH_SOCK` and `NODE_OPTIONS`. **The three together are every variable there is, to us** (devalbo, 2026-12-28: "we should have a set of "expected" environment variables that we draw from rather than allow it to be open-ended"). `handOn` hands on those alone, and a test may give no other. Before, a started program had all of the shell, whatever was in it, a session's token among them.
   - **`GIT_INDEX_FILE` is on it** since git gives it to a hook, and `git commit <path>` stages in that file: without it a hook would look at the wrong one.
   - **It holds in another folder only with care:** handed to a program that's started in another repo, it points that at the wrong one, so whoever starts one there leaves it out, by `without`. `GIT_DIR` is off the list for that: a hook is started at its worktree's top, and git finds it (cl-vk7/761, tried).
   - **One that a program sets for what it starts is said in `added`,** since `handOn` has what it was given as it began. `DALBO_RUN_HAS_WORKERS` is one (cl-rv1/939#3).
   - **`MOON_…` is off it:** a moon started inside another is confused by them (cl-ops1/1200).
   - **`INIT_CWD` is there for slice-003a4,** which reads it; nothing does yet.
   - **Tried by its readers, with nothing else handed on:** git with a hook, a commit and a worktree; `pnpm install` offline; moon; the lint's and codemods' programs; `vitest-preset`'s 859 unit tests, and the integration tests of `lint`, `shared-dalbo-folder` and dalbo; `trouble.feature`'s 31. All passed once the two names were in, but one that's slow on a busy computer. **Not tried:** a push, a fetch, an install that downloads, and the whole scenarios.
   - **One that's set and on no list is told by name, and never its value,** by `unexpected()`: in a report of trouble, so a program that missed one can be seen to have.
   - **A new one is a line in the list and a row in `VariableUses`,** in the change that needs it. No approval of its own.
   - **A variable that a moon task names, in `env` or `inputs`, and that isn't on either list fails `config-by-convention`.** One on it that changes results, and that no task names, is told by the same check.
   - **`library-reads`** is for those no code of ours reads: Vitest asks `CI`, `AI_AGENT` and `CLAUDECODE`, so a check can print otherwise for devalbo and for a clanker (cl-ops1/1145#2).
   - **`DALBO_AUTHOR` and `DALBO_CLANKER` reach every check from the session,** and no task names them. A whole check is run once with both taken away, and what differs is named.
   - A name read around the contract is said in its count's line where it's written there, as `process.env["PATH"]`; dalbo's own, read from one copy, can't be.
8. **The home folder.** `one-way-to-home` lets `packages/environment-node` ask Node too, and says of the home folder to go by `Computer`. `.dalbo` in a path is still refused anywhere but in `shared-dalbo-folder`. That package asks for the home folder itself till it's moved over, so till then two places do.
9. **Nothing is moved over here but one, to show it works:** `packages/limits`' or another small package's programs, the builder's to choose, with its counts down to none.
10. **`TEST_DALBO_NOW` is dalbo's own business:** its `bin/` puts that clock over the one it's given, and `environment-node` knows nothing of it.

**Left as they are, and why:** Evolu opens its database in the folder the process is in, so `store-evolu` changes it and changes it back. `withWorkers.ts` sets `DALBO_RUN_HAS_WORKERS` in its own process, for what Vitest starts. Both are counted, and stay till there's another way.

### What it changes, and what that reaches

- **Adds:** two packages, six counts, a fence. **Reworks:** the programs of one small package. **Takes out:** nothing.
- **Dependencies:** none from outside, `zod` 4.6.7 in the first as every package has it. Between our own: `dalbo-environment` uses `dalbo-brands`; `dalbo-environment-node` uses `dalbo-environment` and `dalbo-brands`; `dalbo-facts` uses `dalbo-environment`, for the three types. Each approved by a reviewer who isn't the builder.
- **Reaches:** every package, by its rows. **After:** slice-003a4. **Before:** slices 003e, 049 and 003d.
- **After it lands:** the small packages' places, in subslices; dalbo's as slice-049 splits it, its scenarios given only what's said among them; dalbo's `Environment` (`packages/dalbo/src/adapters/ports.ts`) and the clock and process number of `SharedFolderNeeds` are made from this one, so there aren't several.
- **The guide's pages, and their words:** `style-guide.md`: "**What a function needs of the world is handed to it,** by `dalbo-environment`'s parts: a variable, the folder, the computer, the clock, chance. Only where a program starts is the real one made. A compare that needs no language is by characters' codes." `test-design.md`: "A function under test is given its environment, by `givenEnvironment`; what it wasn't given fails the test. A program that a test starts is given what's said, by `forStartedProgram`, and never the shell." `packages/lint/README.md`: the six counts.

## Implementation steps

1. The two packages, with their rows and their tests.
2. The six counts; their numbers shown to devalbo; then the rows.
3. The fence, the variables' list held to the tasks, and `one-way-to-home`.
4. One small package moved over; the docs.

## Validation

- **Each count:** each word in its row, by each way to it; and each that isn't counted, a `Date` made from a text among them, and a name of our own that's `process` or `now`.
- **The contract on Node:** each part asked once on this computer and read by its schema; a variable set to nothing is null; one changed after the start isn't seen; what's handed on has what was added over what was there, and the program's own is as it was.
- **A test's own:** each thing not given throws and names it; **a function that catches everything, given nothing, still fails its test;** a variable given as null is null; a wait of 50 ms by a given clock takes none of the test's time, gives everything else a turn first, as `setImmediate` does, and leaves the clock 50 ms on; **a loop that waits by it for a real file still finds the file.**
- **Only what's expected is handed on:** a variable set and on no list isn't in the started program, is named by `unexpected()`, and its value is nowhere; each on the lists that's set is there. `git commit <path>` with the hook on, in the end-to-end test: the hook looks at what's staged.
- **For a started program:** what was said is there, `PATH` is, and a variable of this shell that nobody said isn't. One left out, and one of a library's added.
- **No language, no zone:** the same words sorted where the language is Danish and where it's English, by a compare that's counted and by one that isn't.
- **It fails, shown by one planted of each kind,** in source and in tests: the line names the contract. A row that's put up by hand fails too.
- **The fence:** `dalbo-environment-node` imported in a `src/` and in a test is refused, and in a `bin/` isn't.
- **The list:** a task naming a variable that isn't on it fails, and one on it that changes results and that no task names.
- `pnpm check`.

## Timings

`code-smells` before and after, from no cache: kept and shown. **It had a limit, taken out** (devalbo, 2026-12-29T17:42:15.252Z: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work").

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for by devalbo on seeing slice-003a4's plan; what done means agreed; designed, the first version.
- **2026-12-28:** after slice-003a4 and not before it, by devalbo's word.
- **2026-12-28, the second version:** cl-rp1/840, cl-ops1/1145, cl-vk7/749 and cl-rv1/923 taken. The first is `reviews/design/plan-first-0ea20478.md`.
- **2026-12-28, the third version:** cl-vk7/753's three.
- **2026-12-28, the fourth version:** cl-rv1/928's pause; and `EVERY_START_HAS` parsed, by cl-vk7/757.
- **2026-12-28, the fifth version:** the closed set, by devalbo's words; the fourth is in `reviews/design/`.
- **2026-12-28, the sixth version:** `DALBO_RUN_HAS_WORKERS` and `TEST_DALBO_TROUBLE_MS`; cl-vk7/761, cl-ops1/1200, cl-rp1/850 and cl-rv1/939.
- **2026-12-28:** approved by devalbo, "yes", with its contract, on being shown both. Handed to cl-ops1's queue.
- **Next:** its build, after slice-003a4. In it, step 2's counts are shown to devalbo before the rows are written.
