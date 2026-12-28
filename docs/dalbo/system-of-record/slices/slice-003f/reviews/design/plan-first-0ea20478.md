# slice-003f: one contract for the environment, and a count of what goes around it

Branch `slice-003f-environment-contract`. Decided by devalbo.

Affects: two new packages, `packages/environment` and `packages/environment-node`; `packages/lint`: a plugin of six counts; `packages/limits`: the new packages' rows; `oxlint.config.ts`; `code-smells.approved.json`

**State: the first version, 2026-12-28 (UTC), by cl-albo1, for its four readers.** Read against `main` at `cf563f06`. What done means is agreed.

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
- [ ] **A test is given its environment;** what it wasn't given fails it.
- [ ] **A new place that goes around it fails `pnpm check`,** naming the contract.
- [ ] **Each variable a program reads is in one list,** and each that a task names is on it.

**What isn't part of it:** moving over the places there are, which is by package, in subslices after; files, other programs and git, which have interfaces of their own; timers and pauses.

## Design and contracts

### The subslices

One, whole. The check's cases are written by its reviewer, from this plan, and not by its builder.

### The design

Contract: [environment.contract.ts](environment.contract.ts).

1. **`packages/environment` has the contract and no Node.** It uses `dalbo-brands` alone, so every package can use it, and a browser's can be written later.
2. **`packages/environment-node` has one function, `environmentOnNode`,** and is the one place that asks Node. **It's imported where a program starts, and nowhere else:** a `bin/`, or a tool's own config file. A fence in `oxlint.config.ts` refuses it in any `src/` or test but its own.
3. **Six small parts:** variables, the folder, the computer, the program, the clock, chance. A function's parameters name those it uses. The whole is for a program's first function, which hands on the parts.
4. **What's given is as the program started,** but for the clock, chance and the load, which are asked each time. There's no way in it to change the folder or a variable: a program started by ours is given its own, by `handOn`.
5. **A test's is `givenEnvironment({ … })`,** from the package's entry for tests. **Asking it for what wasn't given throws, naming it,** so a test can't lean on this computer without its writer knowing. A variable a test means as not set is given as null.
6. **Six counts, a plugin `environment` in `packages/lint`,** with a row for each package, source and tests apart, in `code-smells.approved.json`, held as the 23 there are.

   | Rule                | Counts                                                                                                                   |
   | ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
   | `variables`         | `process.env` read, changed or handed on; `import.meta.env`; `vi.stubEnv`                                                |
   | `working-directory` | `process.cwd` and `process.chdir`                                                                                        |
   | `computer`          | anything of `node:os`; `process.platform` and `process.arch`                                                             |
   | `program`           | `process.argv`, `process.pid`, `process.version` and `process.versions`                                                  |
   | `clock`             | `Date.now`, `new Date()` with nothing in it, `performance.now`, `process.hrtime`; `vi.useFakeTimers`, `vi.setSystemTime` |
   | `chance`            | `Math.random`, `randomUUID`, `randomBytes`, `getRandomValues`                                                            |
   - **By any way to it:** `process["env"]`, `globalThis.process`, `node:process` by its default or by name, and a name taken off by `const { env } = process`.
   - **Not counted:** a call whose answer is only from what it's given, as `new Date(text)`; `packages/environment-node`'s own source; the archives.
   - **A `bin/` is counted too.** It's a program's start, and has `environmentOnNode` for it.
   - **A row's first number is what's there on the day it lands,** by `--today`. It never rises but by devalbo's words.

7. **The list of variables is `variableNameSchema`,** and each has a row that says whether it changes what a check finds, or only describes: `VariableUses`, which doesn't compile with one left out. **A variable that a moon task names, in `env` or `inputs`, and that isn't on the list fails `config-by-convention`.** The other way round, one that changes results and that no task names, is told by the same check. A read of one not on the list, around the contract, is named in its count's line.
8. **One place asks for the home folder:** `one-way-to-home` lets `packages/environment-node` ask Node, as it lets `shared-dalbo-folder` today, and still refuses `.dalbo` in a path anywhere but there.
9. **Nothing is moved over here but one, to show it works:** `packages/limits`' or another small package's programs, the builder's to choose, with its counts down to none.

**Left as it is, and why:** Evolu opens its database in the folder the process is in, so `store-evolu` changes it and changes it back. It's counted, and stays till there's another way.

### What it changes, and what that reaches

- **Adds:** two packages, six counts, a fence. **Reworks:** the programs of one small package. **Takes out:** nothing.
- **Dependencies:** none from outside, `zod` 4.6.7 in the first as every package has it. Between our own: `dalbo-environment` uses `dalbo-brands`; `dalbo-environment-node` uses `dalbo-environment` and `dalbo-brands`. Each approved by a reviewer who isn't the builder.
- **Reaches:** every package, by its rows. **Before:** slice-003a4, whose own reads are by this contract, then 003e and 003d. **After:** none.
- **After it lands, in subslices by package:** the places there are; dalbo's `Environment` (`packages/dalbo/src/adapters/ports.ts`) and the clock and process number of `SharedFolderNeeds` are made from this one, so there aren't several.
- **The guide's pages, and their words:** `style-guide.md`: "**What a function needs of the world is handed to it,** by `dalbo-environment`'s parts: a variable, the folder, the computer, the clock, chance. Only where a program starts is the real one made." `test-design.md`: "A test is given its environment, by `givenEnvironment`; what it wasn't given fails it." `packages/lint/README.md`: the six counts.

## Implementation steps

1. The two packages, with their rows and their tests.
2. The six counts, and today's rows.
3. The fence, the variables' list held to the tasks, and `one-way-to-home`.
4. One small package moved over; the docs.

## Validation

- **Each count:** each word in its row, by each way to it; and each that isn't counted, a `Date` made from a text among them, and a name of our own that's `process` or `now`.
- **The contract on Node:** each part asked once on this computer and read by its schema; a variable set to nothing is null; one changed after the start isn't seen; what's handed on has what was added over what was there, and the program's own is as it was.
- **A test's own:** each thing not given throws and names it; a variable given as null is null.
- **It fails, shown by one planted of each kind,** in source and in tests: the line names the contract. A row that's put up by hand fails too.
- **The fence:** `dalbo-environment-node` imported in a `src/` and in a test is refused, and in a `bin/` isn't.
- **The list:** a task naming a variable that isn't on it fails, and one on it that changes results and that no task names.
- `pnpm check`.

## Timings

`code-smells` before and after, from no cache: over 2 seconds more is too slow.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for by devalbo on seeing slice-003a4's plan; what done means agreed; designed, the first version.
- **Next:** its four readers; then devalbo's approval.
