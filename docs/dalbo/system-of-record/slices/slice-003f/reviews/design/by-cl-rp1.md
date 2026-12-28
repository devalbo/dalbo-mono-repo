# slice-003f, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `0ea204783cdf8ad578f7a70d1a38a1fb5bcd9e80`, `environment.contract.ts` at `55b9d1f069778d42e4a6797625c4ae6b29513b2b`. Asked of me: Design 6, the six counts, and Design 8, `one-way-to-home`. Counted at `main`, `cf563f06`, by parsing the code, not by a search of its text; its `fixtures/` left out.

**Sent back for Design 6: #1 to #3.** The rest I'd sign: a contract with no Node in it, small parts, one place where Node is asked, and a test failing on what it wasn't given.

## What the counts would miss

1. **Design 6, `computer`, certain, tried; design, blocks. The computer's language and time zone, which change answers.** `localeCompare` with no locale is in 20 places of the source and 13 of the tests. The same five words, sorted by it in Node 26: `aal` is first in English and last in Danish, and `ärlig` is second in English and last in Swedish. `factRows.ts:13` sorts rows of the same millisecond by their ids that way, so their order is the computer's. `toLocaleString` is given its locale in all 11 places. A time zone changes `new Date("2026-12-28T00:30")`, a text with no zone in it, which Design 6 says is only from what it's given.
   **What would mend it:** `computer` counts `localeCompare`, `toLocale…` and `Intl.…` given no locale, `getTimezoneOffset`, and a Date's local getters, `getHours` and the like, of which there are none today. A `new Date(text)` can't be told by its look, so the clean room gives one time zone and one language. Most of the 33 compare codes and times, so they need no language at all: a plain compare by characters' codes, as `evoluReader.ts`'s `byAuthor` does, is right for them.
2. **Design 6, `variables` and `working-directory`, certain, by count; design, blocks. A program started with no `env`, or no `cwd`, is handed all of ours, and nothing says so.** Of the starts whose options are written there, 42 give no `env`, 17 in the source and 25 in the tests; 33 give no `cwd`. "Handed on" is counted where `process.env` is written, so taking the `env` line out would lower the count, and hand on the same. Programs are out of this slice as a thing to do; what they're given of the environment is `handOn`'s, and so in it.
   **What would mend it:** a start with no `env` counts for `variables`, and one with no `cwd` for `working-directory`. One whose options aren't written there, 4, or are spread, is counted too, or said not to be.
3. **Design 6's last line, certain, by reading `codeSmells/command.ts`; plan, blocks. `--today` can't put the first rows in.** A row that isn't there is a rise from none, which it refuses but with `--raise --approved-by "<words>"`. So these rows need devalbo's yes, as slice-031h's did, and the plan should ask it with its approval, saying about how many: by my text count, some 80 mentions of `process.env`, 59 of `argv`, 44 of `Date.now` and so on. A number of its own is best given by step 2, before they're written in.
4. **Design 7's last sentence, certain; design, rides. A name read around the contract often can't be told.** dalbo reads `process.env` once, as `vars`, then `setIn(vars, "HOME")`: one find, for some dozen variables. The count's line can say so of `process.env.X` alone.
5. **Design 6, "by any way to it", certain; design, rides. A few ways more,** each of which I'd put in its row's cases: `Date()` with no `new`; `performance` from `node:perf_hooks`; `randomInt` and `randomFillSync`; `process.execPath`, `ppid`, `execArgv` and `argv0`, for `program`, the first in some 50 places; `process.loadEnvFile`; `isTTY`, in 7 places of the source, which decides whether words are colored. `isTTY` and `execPath` need a place in the contract too, if they're counted: dalbo needs both.
6. **`path`'s `resolve` of one thing, certain; question, rides.** It reads the working directory without saying so, 11 times in the source, as `resolve(given)` in most of the `bin/`s. Counted, it's `resolve(folder.startedIn, given)`. A file read by a path that isn't whole does the same, and only the clean room would find that.

## What they'd count that's no fault

7. **`computer`, "anything of `node:os`", certain; design, rides.** `constants`, the numbers of the signals, is in `vitest-preset/bin/checkRun.ts`, and `EOL` would be the same. Name those that read: `homedir`, `tmpdir`, `cpus`, `availableParallelism`, `loadavg`, `hostname`, `userInfo`, `platform`, `arch`, `release`, `totalmem`, `freemem`, `networkInterfaces` and so on; or all but those two.
8. **`clock`, `vi.useFakeTimers`, certain; design, rides. With `{ toFake: ["setTimeout"] }` it touches no clock,** and timers aren't part of this. slice-033d has one, `workerFaults.test.ts`. Count it where its `toFake` has `Date`, `performance` or `hrtime`, or isn't given.
9. **`packages/environment-node`'s own tests, certain; plan, rides.** Only its source is let out, and its tests have to change a variable, to show that a change isn't seen (Validation). Let them out too, or say they've rows.
10. **A `bin/`'s `process.argv`, likely; question, rides.** 59 mentions of `argv`, nearly all where a program starts. They're right to count, since `environmentOnNode` gives them. But each is a line of its own to move, and they'd be the largest count of the source, beside those that change a result. Say in the plan which counts matter most, so the subslices take those first: I'd say `computer`'s language, `variables` and `clock` in the source.

## `one-way-to-home`

11. **Design 8, certain; design, rides. "One place asks" is two, till the shared folder's package is moved over:** `onThisProcess.ts` asks `homedir` itself. Say so, and which subslice ends it.
12. **The same, certain; wording, rides. Its line would send people wrong.** For either fault it says "go through dalbo-shared-dalbo-folder, the one way there". For the home folder itself that's now the contract's `Computer`; for `.dalbo` it's still the shared folder's.
13. **The same, likely; question, rides. The home folder is no longer hard to get:** anyone given a `Computer` has it. The rule's second half still holds what matters, since `.dalbo` in a path is refused everywhere else, `environment-node` too. I'd keep both halves.
14. **`HOME`, certain; contract, rides.** dalbo reads it, and refuses to run without it, `node.ts:105`. It isn't in `variableNameSchema`, and nor are `NO_COLOR`, `VITEST_MAX_WORKERS` and `TEST_DALBO_DIST_DIR`, each read in the source or a `bin/`. `Computer.home` may be what `HOME` becomes: `homedir()` takes it from there, but falls back where it isn't set, and dalbo refuses then. Say which is wanted.

## The two you're least sure of

- **`handOn`:** enough for this slice, and I'd let it take a variable away as well, by null: a test that starts a suite has to. It takes our names alone, and `NODE_OPTIONS`, `NO_COLOR` and `NODE_COMPILE_CACHE` are given to programs today. "Only what it needs" is the better end, and is the clean room's to try, a program at a time.
- **The tests' own variables, `TEST_PAUSED_…` and the stress cases':** I'd have them in the list. "Each variable a program reads is in one list" is agreed, and those are read by programs, though a test starts them. `VariableUses` can say what each is.

## The second version

Read 2026-12-28 (UTC), for my own finds: plan `9ac8e1f4c565fc710ec3f437d3e82d7bda19c124`, contract `60238bd364872dad0b1141645dfa1aeb9ecf22e5`. **The three that blocked are mended as I meant:** the language and time zone are counted, in `computer`; a start with no `env`, and with no `cwd`; and the first rows are devalbo's, by step 2's numbers. No new find. The rest I didn't read again, as asked.

## The fifth version's third list

Read 2026-12-28 (UTC), the list alone, for the lint's and the codemods' programs: `environment.contract.ts` `f5c874ed7409e79c46bcbce908610cbf7d12c879`, plan `85cae780dd086c3abce6e6333d8ef806746cbe1f`, Design 7. **Nothing they need is missing.**

- **Tried,** each program twice, with all of my session's variables and with only those on the three lists that are set: the strict lint and the dailies' lint over `packages/codemods`, `oxfmt --check`, `knip` by `deadCode.ts`, moon by `moonPorts.ts`, `configConventions.ts`, `codeSmells.ts`, and the codemod `strict-equal`. Each ended the same and printed the same, but for a time in ms.
- **What else they read is set by nobody here:** `DEBUG`, `NODE_ENV` and `NAPI_RS_…` in oxlint and oxfmt, `KNIP_DISABLE_RAW_TRANSFER` in knip, `PROTO_HOME` in moon. If one's ever set, `unexpected()` says so, which is right.
- **Whether any on the list is needless I didn't try:** none of these eight shows a need for one of the third list by itself, and the rest are other programs'.
