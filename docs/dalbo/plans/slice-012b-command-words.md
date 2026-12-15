# slice-012b: one reading of a command's words, and slice-013a's riders

Branch `slice-012b-command-words`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: recording, then commands, then cli.

**State: approved by devalbo, 2026-12-14 (the Interview), and by cl-rp1 (its round 2); built after slice-003a3.**

## Why this slice

dalbo reads a command line twice: once with Optique, and once by itself, to keep the run's `commandRan`. The two can disagree,
and some of what dalbo knows of Optique is its wording, copied. The review against Optique's own skill found both
(`slices/slice-012/optique-review.md` on `records`, findings 2 to 6). With them, item 94: slice-013a's three riders, in the
same folders. It's maintenance: what a command does and prints stays as it is, but for `relay --port`. slice-012a, which
keeps secrets out of what's recorded, stands on it.

## Interview

| When       | Asked                                                                                                                               | Answered, in their words                                                                                                                                                                                         | Leads to                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 2026-12-14 | What else goes in?                                                                                                                  | "Item 94's fixes (Recommended)", "--help on each command"                                                                                                                                                        | Designs 6 and 7                       |
| 2026-12-14 | Halves?                                                                                                                             | "other stuff is more maintenance-y and we have regression coverage, so we are just trying to do that as cleanly as feasible without too much ceremony"                                                           | Design 8                              |
| 2026-12-14 | Cut by subject, this first?                                                                                                         | "i'm more focused on clean code and comprehensible/streamlined/reasonable process", then "i believe doing things clean and well compounds, so any slowdowns early are outweighed by maintenance and future work" | this slice                            |
| 2026-12-14 | (of `--help` as a slice of its own)                                                                                                 | "why is --help its own thing... i thought it would be auto-generated from optique", then "the help should really come from the command catalog, anyway"                                                          | Design 7, left to the catalog's slice |
| 2026-12-11 | START-25, a start given neither a plan nor a title                                                                                  | "go with A, the parser's default"                                                                                                                                                                                | Design 4: its words stay              |
| 2026-12-14 | Optique's trace, marked internal, read in tests only, to hold the two readings equal word for word?                                 | "Yes, in tests only (Recommended)"                                                                                                                                                                               | Design 1's property test              |
| 2026-12-14 | `relay --port` refusing `0x50`, `1e3`, `080`, `+80`; a block stopping at a `cd` to what isn't a folder; `usage`'s own line for git? | "All OK (Recommended)"                                                                                                                                                                                           | Designs 5 and 6                       |
| 2026-12-14 | A drain file left behind, taken in by anyone's next run, its own rows kept and the others' put back?                                | "Yes, anyone's run (Recommended)"                                                                                                                                                                                | Design 6                              |
| 2026-12-14 | Approve it as it stands, no halves, after slice-003a3?                                                                              | "Approve (Recommended)"                                                                                                                                                                                          | approved                              |
| 2026-12-14 | (an amendment) `--relay` without its trailing `/` crashes with a stack trace; fix it here?                                          | "ok to adding fix to slice 12b"                                                                                                                                                                                  | Design 10                             |

## Goal

One reading of a command's words, the same as Optique's, in code with one place for each thing it knows.

## Done when

- [x] What's kept of a command is what Optique read, word for word by its trace, and reads back to the same values, for every command in `COMMANDS`, `--` and values that begin with `--` among what's generated, withheld values aside: the property test. **Proof:** `tests/property/readerFollowsOptique.test.ts`, 300 seeds a command, more than 20 read by Optique each; with the value rule broken by hand, all 14 failed (step 2).
- [x] The reader gives each word's part, as Design 1's type has it, for a command read and one not: tests, `--note --relay hunter2` among them. **Proof:** `tests/unit/recording/reader.test.ts`.
- [x] A command taking a kind of term the marks don't know refuses to load: a test with `passThrough()`. **Proof:** `tests/unit/recording/marks.test.ts`, failing before step 1.
- [x] Every option and argument that can refuse a value refuses it as `VALUE_INVALID`: a test over `COMMANDS`. **Proof:** `tests/unit/cli/values.test.ts`, a case a command; `facts`' `ZIP` put back on Optique's `argument` by hand, two failed (step 3).
- [x] START-25's words are the parser's own: a test comparing them with what Optique says. **Proof:** `values.test.ts`, parsing `PLAN_WORDS`, the alternatives `slice start` takes.
- [x] `relay --port` refuses `0x50`, `1e3` and `" 80 "`, in dalbo's words: a scenario. **Proof:** `relay.feature`, RELAY-01a to 01c, on each of the four stores; `080`, `80.0`, `+80`, `0` and `65536` in `values.test.ts`.
- [x] Item 94's three, each with a test that fails on `main` today. **Proof:** a drain left behind, `run.test.ts`; `usage`'s git line, `usage.test.ts`; a `cd` to a file, `runBlock.test.ts`. Each failed with `main`'s code put back by hand in the branch, not run on `main` itself.
- [x] Every other scenario passes unchanged. **Proof:** 429 passing before, 441 after: RELAY-01's three on four stores; the one expected to fail and the 230 skipped as they were.
- [x] The docs brought up to date in the same commits: the data page, the README, the catalog. **Proof:** the package's README and the features' README here; on `records`, uncommitted for devalbo: `docs/guide/data/commands-run.md` (the words read once, the drain), `docs/guide/commands.md` (`usage`'s git line, a block's `cd`), `docs/guide/stores.md` (the port, the relay's address, RELAY-01).
- [x] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%. **Proof:** approved at `c411eb2`, round 3 (cl-rv1 msg 118), `slices/slice-012b/reviews/code/by-cl-rv1.md` on `records`; `pnpm check --force` at `75b8110`, exit 0, coverage 100%, only the plan after it.

## Design and contracts

1. **One reading of ours, held to Optique's.** Both `commandTyped` and `resolvedToCommand` come from one reader in
   `recording/typed.ts`, which knows `--` and takes the word after an option that takes a value as its value, whatever it
   is. So `--note --relay --owner devalbo` keeps `--owner devalbo`. `resolvedToCommand` has `--` before its positionals
   when one begins with `-`.

   **Why a reader at all,** against the skill's "Do not hand-write argument scanners around Optique parsers": a command
   Optique refused has no whole trace of which words went where, and it's recorded all the same (run by cl-rp1 on 1.4.0). For
   one it read, the parse's trace says which option took which word, and the property test holds our reader to it, word for
   word, not only to the values read back. The test alone reads it: the trace's entries are marked `@internal`
   (`ParserResult.consumed` is public, but gives a whole command's words at once; cl-rp1's 5).

   **What it gives, a type, for every command read or not** (cl-rp1's 1): each word in order, and its part:

   ```ts
   type Part =
     | { readonly is: "command" } // `slice`, `set`
     | { readonly is: "positional" }
     | { readonly is: "option"; readonly known: boolean } // `--state`, `--rely`
     | { readonly is: "value"; readonly of: TermWord | null } // the option it's the value of, if any
     | { readonly is: "end-of-options" }; // `--`
   type ReadWords = readonly { readonly word: CliWord; readonly part: Part }[];
   ```

   It's given the options of the command the first words name, or none when they name no command; `unread` passes them, as
   `recorded` does now. **Each word that begins with a dash is an option of its own,** known or not, never another's value,
   but after `--`, and but where the command was read and Optique took it as a value: there the reader follows Optique.

   **Withheld, as now, with one gap closed** (cl-rp1's 3, and slice-012a's 25): in a command that was read, the reader decides
   whose value a word is, so `--note --relay --owner devalbo` keeps `--owner devalbo`. In one that wasn't, the word after
   `--relay` is withheld always, whatever came before it, so `slices --note --relay hunter2` keeps no `hunter2`, as today. **Nothing `main` withholds becomes kept** (clarified by the planner, 2026-12-15, cl-albo1 msg 344, from cl-rv1's review, 1): after `--` too, read or not, the value given `--relay`, by `=` or as the next word, is withheld. The
   word for it, `<withheld>`, stays: slice-012a changes it.

   **`resolvedToCommand` puts its options first** whenever it has a `--`, since after it everything is a positional (cl-rp1's 2,
   run): `slice set --owner devalbo -- slice-001`.

2. **A term the marks don't know throws.** `wordsOf` and the reader's `optionTerms` share one walk over a usage, which
   gives nothing for `command`, `literal` and `ellipsis`, and throws for `passthrough` and any kind to come.
3. **A refused value is dalbo's message from the start.** dalbo's own `option` and `argument`, beside `value()` in
   `cli/args.ts`, give Optique `errors.invalidValue`, so the whole message, the option's name in it, is built there;
   `sayUnread` knows it by that, not by Optique's `": "`. Every command uses them. What's printed doesn't change. (Run by
   cl-albo1: the hook replaces the whole message, for an option and an argument both.) Two still print the usage, not through
   `invalidValue`: an option with no value after it, and a flag given one (`--keep-output=x`) (cl-rp1's 9).
4. **START-25 stays as it is,** the parser's words printed by `runStart` (devalbo, 2026-12-11), with a test that they're what
   Optique says, so an upgrade that changes them is seen. The test builds the two alternatives as `startWords` has them, by name,
   since `slice start`'s own parser has them inside an `optional` and no longer says those words (cl-rp1's 8).
5. **The port is read as digits, with no leading zero,** 1 to 65535 (so `080`, `80.0` and `+80` are refused too; cl-rp1's 6), then made a number, through dalbo's `value()`, refused as "a port is a whole
   number from 1 to 65535". Not Optique's `integer()`, whose words are its own and whose number isn't branded.
6. **Item 94's three:**
   - **A drain killed partway:** each run drains into a file of its own, `.draining-<pid>-<random>`; one whose process is
     gone, asked of a port (`Processes.running(pid)`, Node's in its adapter, as the core can't ask) was left behind, and the next drain by anyone takes it in, keeping its own author's rows and putting the
     others' back, since the file holds every author's (cl-rp1's 12, from `takePending`). A live run's is never touched; a pid
     used again by another process leaves a file waiting, never taken too soon. A row put back twice is harmless in a store, where its id is its, and `usage` counts a pending row once
     by its id (cl-rp1's 4).
   - **A block's git line in `usage`:** its own line, `git`, beside dalbo's commands, known by a row with no command name whose
     `commandTyped` begins `git `; "(not a command)" is for words dalbo couldn't read (cl-rp1's 10).
   - **A `cd` to what isn't a folder:** stopped when the block comes to that line, since an earlier line may be what makes it
     (`git worktree add`, then `cd`). It needs `Files.isFolder`, a method of the port slice-003a3 is moving, added after that
     lands (cl-rp1's 7).
7. **No `--help` here.** It comes from the command catalog (devalbo: "the help should really come from the command catalog,
   anyway"; item 49), the slice after slice-012a: the catalog has each command's and option's line, Optique makes the page.
   Descriptions written into the parser here would only be moved there.
8. **No halves:** maintenance the tests cover (planning.md, Exceptions). Built by cl-vk7, reviewed by cl-rv1.
9. **pnpm's own `.claude/skills/.gitignore` committed:** since `3643c9a` an install links Optique's skill there and writes
   this file, which ignores the link but isn't ignored itself, so every worktree shows it as untracked.

10. **A relay's address refused in dalbo's words** (amended 2026-12-14, cl-vk7 msg 114, a bug on `main`): `--relay ws://localhost:4499`,
    with no trailing `/`, passes `relayAddressSchema` and Evolu then throws "not a canonical URL", a stack trace. The schema takes
    the address in the form Evolu takes, and one that isn't is refused `VALUE_INVALID`, naming the form: `ws://localhost:4499/`.
    Whether to add the `/` instead of refusing is cl-vk7's to propose, said in "What went differently".

## Implementation steps

0. **Amended by the slice owner, 2026-12-15** (cl-albo1 msg 326, in place of msg 323's wording): "A file at its limit is
   split first, in a commit of its own (cl-rp1's landing review of slice-003a3, 2, through cl-ops1 msg 92): at `main`
   `e0763d2`, `planFile.ts` (299 lines), `sliceCli.ts` (298) and `init.ts` (291) are at the lint's 300. Whichever this
   slice adds to is split by subject before it grows; what's split, and why there, in What went differently. Folders
   are held by the size slice's ratchet, item 87, not by hand here (devalbo, 2026-12-15)."
1. The one walk over a usage (Design 2); pnpm's ignore file (9).
2. The one reader, its property test over every command (Design 1).
3. The refused value and START-25's test (Designs 3 and 4).
4. The port (Design 5).
5. Item 94's three, a commit each (Design 6); the relay's address (Design 10).
6. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

New: `relay --port 0x50` refused; a block stopped at its `cd` to a file. Every scenario there now passes unchanged.

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The recording's own cost, `DALBO_TIMINGS=1` before and after, within slice-013a's Design 24 (10 ms).

## Verification record

One row per step: its commit, what was run, what came back.

| Step                               | Commit    | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Came back                                                                                                                                                 |
| ---------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0                                  | `ede8c8d` | cl-vk7: typecheck, lint, format; unit tests with coverage                                                                                                                                                                                                                                                                                                                                                                                                                 | 1290 and 1 expected fail, coverage 100%                                                                                                                   |
| 1                                  | `bebf888` | cl-vk7: the same; the passthrough test fails before it (`wordsOf` gave nothing for one)                                                                                                                                                                                                                                                                                                                                                                                   | 1293 and 1 expected fail, coverage 100%                                                                                                                   |
| 2                                  | `a67f286` | cl-vk7: `pnpm check --force`, exit 0, 4 min 2 s; the value rule broken by hand, every command's property case failed                                                                                                                                                                                                                                                                                                                                                      | unit 1301 and 1 expected fail, coverage 100%; property 26; scenarios 429, 1 expected fail, 230 skipped; integration 99                                    |
| 3                                  | `c37f820` | cl-vk7: `pnpm check --force`, exit 0, 4 min; `facts`' `ZIP` put back on Optique's `argument` by hand, `facts export` and `facts import` failed the test over `COMMANDS`                                                                                                                                                                                                                                                                                                   | unit 1316 and 1 expected fail, coverage 100%; property 26; scenarios 429, 1 expected fail, 230 skipped; integration 99                                    |
| 4                                  | `a64925d` | cl-vk7: `pnpm check --force`, exit 0, 4 min 4 s; each of RELAY-01's three taken as a number on `main` (`z.coerce`)                                                                                                                                                                                                                                                                                                                                                        | unit 1325 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |
| 5, a drain                         | `d825789` | cl-vk7: `pnpm check --force`, exit 0, 4 min 10 s; a drain never taken in, and one taken while its run still runs, each failed its test; `usage` without the fix counted a row twice                                                                                                                                                                                                                                                                                       | unit 1330 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |
| 5, `usage`'s git line and the `cd` | `88f0863` | cl-vk7: `pnpm check --force`, exit 0, 5 min 33 s, at load 64; the `cd` checked by `exists` again, its test failed. Two runs before it failed a test of timing alone, under load 70 to 87: the backup's (`backup.test.ts`, the writer refused nothing, passing 5 of 5 alone) and two inits at once (`init.test.ts`, V9, 2 of 6 alone: the second didn't see the repo the first had named in Evolu, and named it again); neither touched here, not run on `main` to compare | unit 1330 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |
| 5, the relay's address             | `330fb58` | cl-vk7: `pnpm check --force`, exit 0, 5 min 29 s, at load 64; R10's integration test failed on the login, as it should, and was brought to the refusal                                                                                                                                                                                                                                                                                                                    | unit 1332 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |
| 6, the docs and the timings        | `65f8c2f` | cl-vk7: `DALBO_TIMINGS=1` on scratch stores, `main`'s dalbo beside the branch's, 7 runs each, at load 39 to 60, the stores deleted after; the docs' format checked                                                                                                                                                                                                                                                                                                        | `slice add` 16.2 ms on `main`, 16.6 ms here, `slices` 12.6 and 12.9 (medians, store and git as the timings take them): within 1 ms, inside Design 24's 10 |
| review, round 1                    | `bd6ae66` | cl-vk7: `pnpm check --force`, exit 0, 4 min; finding 1's two cases and finding 2's each failed with the fix taken out                                                                                                                                                                                                                                                                                                                                                     | unit 1334 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |
| msg 344's clarification            | `75b8110` | cl-vk7: `pnpm check --force`, exit 0, 4 min 10 s; the new case failed with the change taken out                                                                                                                                                                                                                                                                                                                                                                           | unit 1335 and 1 expected fail, coverage 100%; property 26; scenarios 441, 1 expected fail, 230 skipped; integration 99                                    |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 0, `sliceCli.ts` split by subject: `dalbo relay` into `src/cli/relayCli.ts`** (298 lines to 277, and 31).
  It's the file this slice grows: Design 3's option and argument are used there, and Design 5's port is `relay`'s.
  `relay` is a command of its own, as `init` and `usage` are, each in its own `*Cli.ts`, and Designs 5 and 10 land in
  it. `planFile.ts` and `init.ts` get nothing from this slice's design. Built to msg 323's wording, folders too;
  msg 326 then left folders to item 87, and asks only that none at or under 12 goes past it: `src/cli/` is at 12,
  `src/recording/` at 11, `tests/property/` at 8.
- **Step 1, a kind to come refused by the typecheck too:** the walk names every kind Optique has today, `passthrough`
  thrown, and its default takes `never`, so a kind Optique adds fails the typecheck here as well as the load.
- **Step 2, the reader in a file of its own,** `src/recording/reader.ts` (11 entries there): `typed.ts` keeps the
  lines made from it, `commandTyped` and `resolvedToCommand`, and what withholds and quotes.
- **Step 2, whether Optique read the words is the run's,** `Ran.read`: `unread` now passes the named command's
  options (`running` takes the commands, not their names), for the reader, and a run not read still has no
  `resolvedToCommand`.
- **Step 2, a word with a dash a read command has no option for is an argument:** the property test found Optique
  taking `-facts.zip` as `facts export`'s `ZIP`. Design 1 says the reader follows Optique where it read the command,
  and Optique refuses an unknown option, so in a command it read such a word can only be an argument. In one it
  refused, it's an option, known or not, as Design 1 says. `typed.test.ts`'s `--not-its-x`, an unknown flag given to
  `resolvedOf`, is gone from it: `resolvedOf` is only for words Optique read, which that one isn't.
- **Step 2, the trace read by giving the parse a trace of the test's own:** the trace's `createInputTrace` isn't
  exported, but a parse keeps whatever trace its context is given, an interface of `get`, `set` and `delete`. The test
  steps the parse as `parseSync` does (`tests/property/optiqueTrace.ts`), and reads every entry. A flag and `--` have no
  entry, so the comparison leaves them out.
- **Step 2, the trace's helper beside its test, in `tests/property/`:** `tests/helpers/` already holds 52 entries on
  `main`, far over the 12, and isn't this slice's to regroup.
- **Step 2, `--` in `resolvedToCommand` only when a positional begins with a dash** (Design 1's first paragraph). Its
  example, `slice set --owner devalbo -- slice-001`, read as the order alone: options first, whenever there's a `--`.
- **Step 3, dalbo's refusal known by the message itself:** `refusal` builds the whole message and keeps it in a
  `WeakSet`, and `sayUnread` asks the set (`isRefusal`), not the words. Optique passes the message up unchanged, through
  `object`, `merge` and `or`, so nothing is matched by its text. The `": "` test, and the colon dropped for `--note is
  …`, moved into `refusal`, where the message is built.
- **Step 3, the test over `COMMANDS` counts a refusal only where the same words with a good value parse:** given
  alone, an option's refusal can be a required argument's missing instead. Each command has words it takes whole, and
  each metavar a value its schema takes.
- **Step 3, START-25's test parses the real alternatives:** `PLAN_WORDS`, the `or` of `--plan-from` and `--title`, is
  exported and `startWords` takes it, so the test parses what `slice start` declares, rather than a copy built by
  name as Design 4 has it; `NEITHER_WORDS` is what `runStart` prints. In `values.test.ts`, as `main.test.ts` is at 300
  lines.
- **Step 4, `relay` given a feature of its own,** `relay.feature`, RELAY-01 (`dalbo relay` had none). RELAY-01c, the
  port with spaces, is a scenario of its own: an Examples cell is trimmed of the spaces it would show. `stores.md` on
  `records` names it, and the port's rule, in words, since the formatter strips a code span's spaces.
- **Step 5, `fakeContext.ts` split first** (at 300 lines, and the drain's processes go in it): the fake processes into
  `scriptedGit.ts`, `commitFailing` into `memoryStore.ts`, beside `heldOver`, which takes it; no new file in
  `tests/helpers/`, at 52.
- **Step 5, a drain left behind, the ports:** `Processes` gains `pid`, this run's, as well as `running(pid)`, and `Files`
  gains `list`, since a drain left behind is found by listing the pending file's folder; `isFolder` with them, for the
  `cd`. A drain of a run that's gone is moved to one of the taker's own before it's read, so of two runs taking it in,
  one does. An older dalbo's drain, `.draining-<random>`, whose random begins with eight digits and a dash, reads as
  that pid's, and is taken in when no such process runs: a drain left behind all the same. The other 39 in 40 are never
  taken in, left as `main` would leave them (cl-rv1's review, 4).
- **Step 5, Design 10, the relay's address refused, not given its `/`:** cl-vk7's to propose, and it's refused. What's
  typed is what's used, as the port is; `--relay` is withheld, so an address dalbo changed would be seen nowhere it's
  kept; and the refusal names the way it's written (`give it as the URL standard writes it: ws://localhost:4499/`), so
  the fix is one paste. Checked with the web's own `URL` (`href`), as `@evolu/*` stays in `src/facts/evolu*.ts`, with
  what Evolu's `isWebSocketUrl` refuses besides (a user, a password, a fragment, port 0). No scenario: the scenarios'
  world gives every command a `--relay` of its own, and Optique refuses a second; the unit tests hold it.
  slice-013a's R10 test gave the relay a login, to see it never kept: a login is now refused, as Evolu takes none, and
  the test sees the refused run's row keep it withheld, with no resolved command.
- **Step 5, `usage` counted a row twice when it was in the pending file twice:** the plan says it counts it once by its
  id (cl-rp1's 4); it did only against the store's. `withPending` now keeps each id once, the store's first.

- **cl-rv1's review, round 1** (its msg 116, at `12dcdf1`), each taken:
  1. **A withheld value after `--`, in words not read, was kept** (blocking): the reader ended options there for every
     command. Now, in words not read, a withheld option after `--` is still an option, so its value is withheld, every
     other word after it a positional; and a lone `--relay=…` is withheld wherever it is, an argument after `--` in a
     command read too, where Optique took it as one, the reader's parts left as Optique's. Both failed before.
     Then, as the planner clarified it (cl-albo1 msg 344, in Design 1), the word after a lone `--relay` taken as an
     argument after `--` is withheld too (`cmd blk-1 -- --relay …`); it failed before.
  2. **The address's refusal printed a login back:** a user, a password, a fragment or port 0 is asked first, and the last
     asked, so the form named after it is never printed with a login.
  3. **R10 shows `--relay` withheld in a command read again,** a second case, `ws://localhost:9/`, in the same test.
  4. The line above, of an older dalbo's drains.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

cl-rv1's code review, three rounds, in `slices/slice-012b/reviews/code/by-cl-rv1.md` on `records`: round 1 (msg 116), changes
asked, four findings, all taken at `bd6ae66`; round 2 (msg 117), changes asked, both already built at `75b8110`; round 3
(msg 118), approved at `c411eb2`.

## The story so far

- **2026-12-14:** Drafted by cl-albo1, cut from slice-012a and the Optique review, devalbo's interview carried over.
- **2026-12-14:** Added by devalbo, slice-012b, `EBKEdC2J`.
- **2026-12-14:** cl-rp1's round 1 (msg 71): the cut right, not approved; 1 to 4 written in, and 5 to 10. 11, the head's
  `slice-NNN`, is the template's: `slice start` fills it.
- **2026-12-14:** cl-rp1's round 2 (msg 73): approved once 12 is in; in.
- **2026-12-14:** **Approved** by devalbo, interviewed by cl-albo1.
- **2026-12-14:** Amended by devalbo: the relay's address refused in dalbo's words (Design 10).
- **2026-12-15:** Started by devalbo on `main` at `e0763d2`; the plan committed by cl-vk7 at `dd98ec5`, the worktree
  given its `node_modules` first.
- **2026-12-15:** Step 0 amended by cl-albo1 (msg 326): a file at its limit split first.
- **2026-12-15:** Built by cl-vk7, steps 0 to 6, `pnpm check --force` passing at `1a4614f`, the Done when ticked but the
  review's; to cl-rv1 for review (cl-vk7 msg 121).
- **2026-12-15:** cl-rv1's review, round 1 (msg 116): changes asked, for one finding; all four taken at `bd6ae66` (cl-vk7 msg 123).
- **2026-12-15:** Design 1 clarified by the planner (cl-albo1 msg 344); built at `75b8110`.
- **2026-12-15:** cl-rv1's round 2 (msg 117) crossed msg 124, its asks built at `75b8110` (cl-vk7 msg 125); round 3 (msg 118),
  **approved** at `c411eb2`. The Done when all ticked; handed off to cl-albo1, merging 1 (cl-vk7 msg 126).
- **Next:** cl-albo1 merges 1; cl-vk7 writes slice-012a's implementation plan.
