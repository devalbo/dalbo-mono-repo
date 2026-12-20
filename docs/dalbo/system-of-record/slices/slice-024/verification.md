# slice-024's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the approved design alone, `docs/dalbo/plans/slice-024-the-secrets-scan.md` at `327b3a9`, and the code at that commit,
which is `main`'s at `969801a`. Nothing of the implementation has been read: cl-vk7 had committed nothing past `327b3a9` when
this was begun (2026-12-20 13:42 UTC).

**Said first, since it bears on "apart":** before the slice was put in halves (cl-albo1 msg 436), I reviewed the design's
contracts as its reviewer (msgs 202 and 203). I read cl-vk7's msg 179 and the older msg 178 to their first lines only. The
design carries cl-vk7's contract points, as it carries mine; that's the contract, not their plan.

## The tests already in the area, read

- **Extended:** `packages/dalbo/tests/integration/scrubbed/`, whose `check.test.ts` (slice-012a's V8) runs
  `bin/scrubCheck.ts` over an export, pending files and text files beside an export: exits 0, 1 and 2, each change by its
  place, no secret printed. Its `checkFixtures.ts` runs the binary, and gains the stand-in `git` (below).
- **Changed by the build, not by me:** `tests/unit/secrets/check.test.ts`, the judging in memory. The check becomes async
  (Design 5), so each case waits for it. What each expects must stay the same: a changed expectation there is a finding.
- **Leveraged as they are:**
  - `tests/property/secrets/`: the scrubber's laws over generated secrets, and its list, `SECRETS`, one or more of each
    kind. What is a secret isn't this slice's to change.
  - `packages/limits/tests/unit/folderSizes/`: `sizes`' judging through fake ports. Design 10 changes only git's list.
- **Replaced:** none.

## What's new, and where it's tested

| What the design adds or changes                                   | Covered already, by         | Where it's best tested, and why                                                                           |
| ----------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------- |
| `--repo`'s files from git: which are read, which left out (2)     | none                        | unit for the split and filter; integration, the real binary with a stand-in `git`, for the whole (V1, V2) |
| Gone, empty, unreadable, git failing, nothing to read (2)         | unit, for given files alone | integration: the exit code is what the check and the land rely on (V3)                                    |
| A match with a row passes; moved, changed, in another file (3)    | none                        | unit for the cases; integration for the whole, over a real list file (V4)                                 |
| A row refused: stale, twice, a key's, a test value's (3, 9)       | none                        | the same (V5)                                                                                             |
| `--row`, each outcome (5)                                         | none                        | integration: its output is pasted by a person (V6)                                                        |
| A line accepted from its stop to its row, and back (3, 5)         | none                        | e2e: several runs to one objective (V7)                                                                   |
| Never the text, and no hash at a stop (5)                         | part: `expectSilent`, V8    | integration, over every kind (V8)                                                                         |
| An export, pending rows or one file by hand: no list read (3)     | part: slice-012a's V8       | integration (V9)                                                                                          |
| The task `secrets-scan`, its cache, its place in `pnpm check` (1) | none                        | by hand, once (H1 to H3)                                                                                  |
| `sizes` reads a name outside ASCII (10)                           | none                        | unit, the split; by hand, once, the whole (H4)                                                            |
| The first rows (4), the docs and merging.md (6)                   | none                        | by hand, at the sign-off (H5, H6)                                                                         |

## Holes in the existing tests

| What isn't held, and where                                                                                                                                                                                                                      | What could go wrong unseen                                                                            | Decided                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **Text files alone, no export, through the real binary.** The form `pnpm check` has used since slice-022c. The unit tests hold its judging; every run of the binary in `scrubbed/check.test.ts` passes an export too, or fails for want of one. | The binary passes with nothing read, or with the wrong exit, and `pnpm check` is green over a secret. | Asked of cl-albo1 (cl-rv1 msg 204). Proposed: here, as V9, since it's one run. |

## Acceptance criteria

The slice has no `notes.md`; its plan's Done when, line by line:

| Done when                        | Shown by                                                           |
| -------------------------------- | ------------------------------------------------------------------ |
| `secrets-scan`, its files by git | V1, V2, V3; H1 (git's own list), H2 (cached)                       |
| `sizes` the same                 | the builder's unit test of the split; H4                           |
| The allow list                   | V4, V5, V9                                                         |
| A row made by a run on purpose   | V6, V7                                                             |
| Its first rows                   | H3, H5                                                             |
| No secrets scan in the block     | H6                                                                 |
| Never the text                   | V8; H3, the scan passing over the tests, this slice's own included |
| The docs                         | H6                                                                 |
| Reviewed, `pnpm check`, coverage | the sign-off                                                       |

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s and `packages/limits`' unit tests to 100% of what it adds and changes. Design 7's
faults are a case each there. Past them:

- **Integration:** V1 to V6, V8 and V9, the real `bin/scrubCheck.ts` in a folder of its own, in
  `packages/dalbo/tests/integration/scrubbed/` (6 entries now, so within the folder limit; `tests/integration` itself is at
  its row, 20, and can't grow).
  - **A stand-in `git`,** an executable put first on the run's `PATH`, so no test runs real git. It prints NUL-separated
    names, as scripted, and it goes by the flags it's given: without `-z` it quotes as git does, without `--others` it
    leaves out the new files, and without `--exclude-standard` it lists the ignored ones too. So a flag dropped later fails
    a test. Tried 2026-12-20 on `bin/folderSizes.ts`, which asks git the same way: it took the stand-in's list, in a folder
    that's no repo.
  - **This goes past the design's Design 2** ("git's own call ... by `pnpm check`'s run"), which was my own point 3, and too
    narrow: `pnpm check` shows git's call finding files, never that it fails when it should.
  - **TypeScript, not scenarios** (building.md 1 asks why): `scrubCheck` isn't a dalbo command, and the features' runner
    takes `pnpm dalbo` lines alone, four times over, a store each, where this has no store. Done when says "a scenario each"
    of `--row`: contract question 1.
- **e2e:** V7, a person accepting a line, from the stop to the pass and back. It needs no real git, so it runs with the rest.
- **Property:** none. The law that matters, what's a secret, is the scrubber's, held by `tests/property/secrets/`; the
  list's own ("a row passes its match and no other") is equality of a hash and a file, which V4 and the unit tests' cases
  settle. V7 and V8 run over every kind in `SECRETS`.
- **Conformance, browser:** none. No port gains a second implementer; the core keeps to web APIs (`crypto.subtle`), which the
  review reads.
- **Repo:** H1 to H6, by hand, once.
- **Misbehaviour:** V3.
- **Things at once, and kills:** none. It only reads.

## The contract questions

Each a format or a word the checks read and the design doesn't settle, asked of cl-albo1 (cl-rv1 msg 204) before the checks
that need it are written. What's proposed is what the checks will hold if it's taken.

1. **`--row`'s proof:** integration tests in place of "a scenario each"? Proposed: yes, for the reason above.
2. **A row whose `why` or `approved` is empty or only spaces.** The design leaves both blank in what `--row` prints, and
   never says the list refuses them blank. Pasted as printed, a row would pass a match nobody approved. Proposed: refused,
   as a list that can't be read, exit 2, naming the row by its file.
3. **The folder `--repo` scans.** Proposed: the folder it's run in, as moon runs it, and every path (a stop's, a row's
   `file`, `--row`'s) from there, as git lists it.
4. **What `--row` prints.** Proposed: each row one JSON object on stdout, `file`, `sha256` as 64 lower-case hex digits, `why`
   and `approved` as `""`; every other word on stderr.
5. **The lines of a stop, an allowed match and what's left out.** Proposed: `  <file>:<line>: <kind>` for each, the stops
   under `it would change N:` as now, the allowed under `allowed N:`; `left out: 1 empty, 2 gone` as the design has it, said
   only when there's any. A run with a stop and a refused row says both.
6. **`--allowed` without `--repo` or `--row`.** "Read only when given" doesn't say what it does beside an export or
   `--text`, where most rows would match nothing. Proposed: the usage, exit 2.
7. **A test value's file:** "a file under `tests/`". Proposed: a path with a folder named `tests` in it, or under
   `docs/dalbo/features/`.

## The checks (integration and e2e, the verifier's)

Each is written from the design, marked `it.fails` until the build is merged in, and then seen to fail again with the fault
named here put in (building.md 1). Every secret is built from its parts, as the style guide says. Each prints the run's whole
output when it fails.

- **V1, which files are read** (Design 2, 8). One secret in each of: a tracked file, a new one not added, one in a folder
  starting with a dot, one with no extension, one under `docs/guide/` and one under `docs/changelog/`: six stops, exit 1. The
  same under `archive/`, under `docs/dalbo/system-of-record/` and in an ignored `.env`: none named. A folder that only starts
  alike (`archived/`, `docs/dalbo/system-of-records/`) is read. _Faults:_ `--others` dropped; `--exclude-standard` dropped; an
  exclusion matched without its `/`.
- **V2, a name git would quote** (Design 2). A secret in `café.txt`, and one in a file whose name holds a space and a quote:
  each a stop, and nothing counted as gone. _Fault:_ `-z` dropped.
- **V3, an empty read is never a pass** (Design 2, 6). A clean file beside an empty one and a listed one not there: exit 0,
  `1 empty, 1 gone`. Then each alone exits 2: git failing; git listing nothing; every file listed empty, gone or excluded; a
  listed file that can't be read, named. A file with bytes that aren't text, holding a secret: read, a stop. _Faults:_ any
  read failure taken as gone; git's exit not looked at.
- **V4, an allowed match** (Design 3). With its row: exit 0, counted as allowed, by file and line. Still 0 with a line put
  above it and the rest of its line changed. Exit 1 again with the match changed by one character, or the same match in
  another file. One value twice in a file, and one value after two names (Design 7's last): one row each. Two different matches on a
  line with one row: the other stops. A line holding the scrubber's own placeholder: no match. _Faults:_ the row matched by
  its file alone; by its hash alone; the hash of the line.
- **V5, a row refused** (Design 3, 9). Each alone exits 1, naming the file and the first 8 characters of the hash: its match
  gone; its file gone; its file left out (under `archive/`); the same row twice; a private key's; a file under a `tests/`
  folder; one under `docs/dalbo/features/`. Two keys with one BEGIN line and a row for it: refused. A list that isn't there,
  isn't JSON or has an unknown field: exit 2. A blank `why` or `approved`: question 2. _Faults:_ each refusal taken out in
  turn.
- **V6, `--row`'s outcomes** (Design 5). Two different matches on the line: two rows. Two equal: one. Already allowed: no
  row, its row's first 8 characters, exit 0. One allowed and one not: the other's row. No match: exit 1. A private key: none,
  saying it's never allowed, exit 1. A test value's file: none, saying so, exit 1. A file that isn't there, or a line past its
  end: exit 2 and exit 1. No `--allowed`: exit 2. It never asks `git`: the stand-in fails if it's run. _Faults:_ the
  key's refusal taken out; the list not read.
- **V7, a line accepted and taken back** (Designs 3, 5; e2e). For each kind in `SECRETS` but a key: `--repo` stops on it;
  `--row` at the place the stop named prints its row; the row, its blanks filled, in the list: `--repo` passes; the secret
  taken out of the file: the row is refused; the row taken out: it passes. The stop's place is read from the stop, so the
  advice is followed as given. _Fault:_ `--row` and `--repo` hashing different text.
- **V8, never the text** (Design 5; Done when). Over every run of V1 to V7: no part of any secret in what's printed, and at a
  stop no run of 8 or more characters of its hash. `--row` alone prints a whole hash. _Fault:_ the match printed at a stop.
- **V9, by hand over files** (Design 3). `--text` alone, no export, the approved list lying in the folder: the stop is still
  a stop, exit 1; a clean file, exit 0; `--allowed` beside it: question 6. slice-012a's V8 passes unchanged. _Fault:_ the
  list read whenever it's there.

## The checks built, and each seen to fail

**V1 to V5 and V9, 2026-12-20** (cl-rv1), in `scrubbed/scanFiles.test.ts` and `scrubbed/scanAllowed.test.ts`, the stand-in
`git` in `scrubbed/repoScanned.ts`: 33 tests, 32 of them `it.fails` until the build is merged in, and V9, which holds of
`main` already. V4's and V5's lines are read loosely (a place, a word, 8 characters of a hash) until question 5 is answered,
and a blank `why` or `approved` isn't tested until question 2 is. V6 to V8 wait for questions 2, 4 and 5.

**Shown able to pass, and to fail on each fault,** before any of the build was read: in a scratch clone, deleted after, with
a throwaway scanner of my own written from the design in place of `bin/scrubCheck.ts`'s `--repo`. With none of the faults,
33 of 33 passed. Then one fault at a time, the same 33 run:

| Fault put in                                                  | Failed        | Which                   |
| ------------------------------------------------------------- | ------------- | ----------------------- |
| `-z` dropped                                                  | 3             | V2, each name           |
| `--others` dropped                                            | 1             | V1, the new file        |
| `--exclude-standard` dropped                                  | 1             | V1, the ignored file    |
| nothing left out; left out by a name without its `/`          | 3; 1          | V1, V3, V5; V1          |
| any read failure taken as gone                                | 1             | V3, the unreadable file |
| git's exit not looked at; an empty read passed                | 1; 4          | V3                      |
| a file with a NUL byte skipped                                | 1             | V3                      |
| the scrubber's placeholders judged                            | 1             | V4                      |
| the line hashed, not the match                                | 7             | V4                      |
| a row matched by its file alone; by its hash alone            | 2; 2          | V4; V4, V5              |
| each refusal taken out: a key, stale, twice, tests, a feature | 1, 3, 1, 1, 1 | V5, its own case        |
| a list that can't be used taken as empty                      | 4             | V5                      |
| the whole hash printed                                        | 7             | V5                      |

**V6 and V8, as far as they go without msg 204's answers, 2026-12-20** (cl-rv1), in `scrubbed/scanRow.test.ts` and
`scrubbed/scanSilent.test.ts`: 12 tests, 11 `it.fails`, and one, that every secret on the list is a match, which holds now.
They read no format: an exit, a hash whole or none, and nothing of a secret. `--row` runs with a `git` that fails, so a row
that asks git is caught. "Without `--allowed`" passed on `main` at first, for the wrong reason (the usage, `--row` unknown),
so it now asks the refusal to name `--allowed`. A line past its file's end isn't tested: the design doesn't say its exit.
Still to write: V6's printed form and V7, after questions 2, 4 and 5.

The same throwaway scanner, given `--row`: 12 of 12 passed. One fault at a time:

| Fault put in                                     | Failed | Which                         |
| ------------------------------------------------ | ------ | ----------------------------- |
| `--row` taken without `--allowed`                | 1      | V6, without `--allowed`       |
| `--row` asking git                               | 7      | V6, every run that reaches it |
| a key's row printed; a test value's or feature's | 1; 2   | V6, its case                  |
| the line hashed, not the match                   | 3      | V6, each printing a row       |
| two equal matches, two rows                      | 1      | V6, two equal                 |
| an allowed match printed again                   | 1      | V6, already allowed           |
| the match's text in the row                      | 1      | V6, one match                 |
| a stop with its hash's first 8; with its text    | 2; 2   | V8, both                      |

They're run again on the real build, its own faults put in, at the sign-off; V9's fault, the list read whenever it's there,
is tried then too.

## By hand, once

Each in the plan's Verification record, with its output, at the reconciled head; anything made is in a scratch clone, deleted
after.

- **H1, git's own list.** With the real git: an ignored `.env` holding a made-up secret is never named, and a new file not
  added, holding one, is a stop. The files counted are `git ls-files`' own count less what's left out.
- **H2, the cache.** `pnpm check` twice, nothing changed: `secrets-scan` cached the second time. A dotfile changed, a file
  added: it runs again.
- **H3, the gate.** `pnpm check` passes; with each of three rows taken out, it fails at `secrets-scan`; with one match
  changed by a character, exit 1.
- **H4, `sizes`.** A folder over the limit only by a file named `é.ts`: `sizes` fails. On `main`'s `nodePorts.ts` the same
  folder passes, which shows the fault was there.
- **H5, the first rows.** 45 rows, or the number step 0's run gives, each new one with devalbo's word for it; each match's file
  and line against those devalbo read, in cl-rp1's review; no `why` or `approved` blank.
- **H6, the docs.** No `scrub` task named in `moon.yml`, `package.json`, `AGENTS.md`, the README or the guide; merging.md 3
  without the stopgap; items 139 and 140 closed; the scan's time, uncached and cached, in the record.

## What it changes that it didn't say

Looked for by reading the design against what uses the task and the files it'll now read; looked for again in the whole change
at the sign-off.

- **Any change to an accepted line can stop its author's check,** even deleting it: the row then matches nothing, and is
  refused. It touches everyone who edits `packages/dalbo/README.md`, the old plans or the guide. The refusal has to say what to
  do: take the row out. Whether taking one out needs devalbo's word isn't said; proposed: no, as a folder's row comes off
  (asked in msg 204).
- **`moon run :scrub` is no longer there,** for anyone who runs it by name. A line in the hand-off and the changelog.
- **Branches already underway** meet the wider scan when they merge `main`: each runs it then, before its own hand-off.

## What "done" means

- V1 to V9 built, passing on the reconciled head, each seen to fail on each of its faults, the runs named in the record.
- H1 to H6 run, their output kept.
- Nothing regressed: every test and fixture naming `scrubCheck`, `checkOf` or `scrub` read; `pnpm check --force` at that head.
- Each contract question answered, and the answer in the design.
- The sign-off, in `reviews/sign-off/by-cl-rv1.md`.
