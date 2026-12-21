# slice-012d: the verification

Template: verification, its version as on `records` at `47436aad`. Written by cl-rv1, the verifier, apart from the
build (planning.md 2), from the design alone: the plan and `.contract.md` beside it, at `b0f68233`, the contract with
its "Answered at the build" (cl-albo1 msgs 552, 556, 557).

**State: written 2026-12-21. My nine questions answered (cl-albo1 msg 552); each check leaning on one names its
answer, as A1 to A9.**

## The tests already in the area, read

At `main` `197d35fc`:

- **Leveraged as they are:**
  - `label.feature` and `label-build.feature` (slice-012c): a response's rules, R11's one response, `ALREADY_SAID`.
    OWED-05's refusal is theirs, so OWED-05 checks only what it adds: a change of mind by `re` answering.
  - `pages.feature` and `pages-render.feature`: a message's page as 012c renders it, the page that `sliks tx` writes
    and `rx` prints whole (A6).
  - `usage.feature`: `commandRan` kept for every run, a read's at its author's next write, the pending file. It is the
    `since` source; SINCE-01 checks only `since` read from it.
  - `facts-import.feature` and `steps/sliks/`: `Given the store holds these messages:`, the `has said` step, and
    `it refuses, <CODE>`, reused as the contract names them.
- **Extended:**
  - `slices.feature`: `slices` with no `--changed` printing as it does today, CHG's regression.
  - `common.feature`: ALL-30's form, a command's `--help` exact, once for each of the five new commands, and `slices --help` as changed by `--changed`
    (cl-vk7's review, 5).
- **Replaced:** none.
- **To read at the build:** every feature naming `ping`, `--replaces` or `alias ping` (`grep -rn` over
  `docs/dalbo/features` and `packages/dalbo/tests`). Today none does but slice-012c's migration cases, which are
  kept.

## What's new, and where it's tested

| What the design adds or changes                                       | Covered already, by | Where it's best tested, and why                                                                   |
| --------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------- |
| `sliks tx`: numbered, rows all or none, the page, the lines (D1)      | none                | scenarios, TX-01 to TX-03, TX-06, TX-08, TX-09: words printed, rows in each store                 |
| `tx`'s refusals, in order (D1)                                        | none                | scenarios, TX-04, each alone; TX-10, two at once, the first named alone                           |
| "imported", from the root's files (D1)                                | none                | scenario, TX-07: no box, every set; a box file under the root, `@json-store` (cl-vk7's review, 2) |
| numbers under concurrent sends (D1)                                   | none                | property, TX-05, real processes (A8)                                                              |
| `sliks rx`: whole, oldest first, then seen; `respond:` (D2)           | none                | scenarios, RX-01, RX-02, RX-04, RX-05                                                             |
| a run stopped before all are printed marks nothing (D2, D7)           | none                | the build's unit tests, RX-03 and POLL-03; read at the sign-off                                   |
| `sliks owed` (D3)                                                     | none                | scenarios, OWED-01 to OWED-06                                                                     |
| `sliks receipts` (D4)                                                 | none                | scenarios, REC-01 to REC-03                                                                       |
| `slices --changed` (D5)                                               | none                | scenarios, CHG-01, CHG-02                                                                         |
| each query's own `since` (D6)                                         | `usage.feature`     | scenarios, SINCE-01, SINCE-02; POLL-09 for `--check`                                              |
| `poll`: four parts, in order, `--self`, refusals (D7)                 | none                | scenarios, POLL-01, POLL-02                                                                       |
| `poll`'s one line and `--exit-code` (D7, R13)                         | none                | scenarios, POLL-04 to POLL-06; POLL-07 the build's unit                                           |
| `poll --check` writes nothing (D7, R13b)                              | none                | scenario, POLL-09                                                                                 |
| the poll hook, its bin, inert without `DALBO_CLANKER` (D7, R13b)      | none                | the build's unit tests, POLL-08; the bin run by hand once, H2                                     |
| each query function's structure (D9)                                  | none                | the build's unit tests, IF-01                                                                     |
| a request's round trip between two clankers (D2 to D8, drawing 3)     | none                | scenario, TRIP-01: the objective, as two clankers reach it                                        |
| a `commandTyped` that doesn't parse counts as no look (A, cl-vk7's 1) | none                | the build's unit tests, POLL-10                                                                   |
| each command's `--help` (D11, the catalog first)                      | ALL-30's form       | scenarios, one each, exact, against the catalog's entry                                           |

## Holes in the existing tests

- **The seen marks naming only the messages printed** (cl-rp1 msg 155, 1): filled by the contract's RX-06 (cl-albo1
  msg 562), a unit case, the build's, read at the sign-off with the others.

None else found yet. To look at again once the build names its files.

## Acceptance criteria

Each of the plan's "Done when", by the cases above: `tx` (TX-01 to TX-10), `rx` (RX-01 to RX-05), `owed` (OWED-01 to
OWED-06), `receipts` (REC-01 to REC-03), `--changed` (CHG-01, CHG-02, SINCE-01, SINCE-02), `poll` (POLL-01 to POLL-09),
the contract held (every case built, each seen failing first), the hook (POLL-08, H2), the docs (H3). The skill's and
AGENTS.md's lines are read at H3, not tested.

## Unit coverage, and the kinds past it

The build brings `packages/dalbo`'s unit tests to 100% of what it adds and changes. The contract's unit cases, RX-03,
POLL-03, POLL-07, POLL-08, POLL-10, RX-06 and IF-01, are the build's; I read them at the sign-off, each against its case, and put a
fault into one or more to see it caught. Past them:

- **Integration (the scenarios):** every case of kind scenario, in `docs/dalbo/features/`. There is one feature a
  command: `sliks-tx.feature`, `sliks-rx.feature`, `sliks-owed.feature`, `sliks-receipts.feature`,
  `slices-changed.feature` and `poll.feature`. **Each runs on every set,** `rx`, `poll` and TRIP-01 too, so a page's
  text rendered from the rows is checked where no page is kept (A9). Only what a page on disk shows is `@json-store`:
  `tx`'s page written and its path line, split out as cases of their own, and TX-07's box (cl-vk7's review, 2 and 3). The steps go in `steps/sliks/`, since `steps/` holds 12 entries.
- **TRIP-01, the round trip** (drawing 3), as two clankers would run it. Each `When` is a command as the agent:
  1. cl-vk7 sends cl-rv1 a request;
  2. cl-rv1's `poll` shows it under `## new` with its `respond:` line;
  3. cl-rv1 runs `label … accepted`, then `sliks tx --re`;
  4. cl-vk7's `poll` shows the answer whole under `## new`, and under `## receipts` that cl-rv1 saw, accepted and
     answered;
  5. cl-rv1's `owed` reads `nothing owed`;
  6. each `poll` run again, `nothing new for …` (A1).

  Set up by 012c's `Given the store holds these messages:` and the steps' own `tx` runs, never the fixture (A7).

- **Property:** TX-05, numbers unique and gapless over concurrent `tx` runs from one writer and from several (A8).
  Run on the SQLite and JSON stores, each a scratch store, and once on the trio, the shared store's form, where a
  number is taken under one lock over three stores (cl-rp1 msg 155, 2). Settled as mine (cl-albo1 msg 560, M1).
- **Conformance, browser, repo:** none. No new format crosses a boundary; the query functions keep to web APIs
  (D9), which the build's lint holds, as for every core file.
- **e2e:** none past TRIP-01; no server is involved.
- **Misbehaviour:** each refusal in the contract, TX-04, RX-05 and POLL-02, each checked to write nothing. A box file
  under the root with no row (TX-07). A `poll` refused or broken moves no `since` (SINCE-01).
- **Things at once, and kills:**
  - TX-05's concurrent sends. On failure, each process's number, output and exit is printed.
  - The kills, a run stopped before its seen marks, are the build's unit tests (RX-03, POLL-03). Each stops after
    each of its writes in turn, which a scenario can't reach.

## The schemas (the unit tests')

Each query's structure under its zod schema (D9, IF-01): the build's.

## The commands

- **Each `--help`** exact, as ALL-30's, matching the catalog's entry word for word (Design 11).
- **Each example run** in the contract's "What each command prints", as a scenario printing it exactly. A `<time>`
  is the header's form, `Mon D HH:MM:SS UTC` (A2), `owed`'s the request's written time (A3), matched exactly where a
  `Given` sets it and by its form where the store does.
- **Each refusal:** `it refuses, <CODE>[, naming <thing>]`, and nothing written (A5).
- **The usage error:** `--asks` with `--for-the-record`, exit 2, nothing written: a line of TX-04's, not a code
  (Design 1; cl-vk7's review, 4).

## By hand, once

- **H1:** `sliks tx` and `poll`, timed by `DALBO_TIMINGS=1` on a scratch store, against a poll by hand today (the
  plan's Timings).
- **H2:** the hook's bin, run as Claude Code would run it, with a prompt on stdin that is `/dalbo poll --self`:
  - with `DALBO_CLANKER` unset: passes the prompt through;
  - with nothing to do: blocks, showing `poll`'s line;
  - with something to do: passes;
  - with an agent the store has never seen: blocks, `nothing new for <agent>, none seen yet`, so a misspelt
    `DALBO_CLANKER` shows at once (cl-albo1 msg 560, M2; R13, POLL-04);
  - after each, `poll`'s news unmoved.

  Checked against Claude Code's hooks documentation, as the build's first step finds it. **Its timeout isn't run
  here:** Claude Code enforces it, not the bin, so a bin run by hand can't show it (cl-rp1 msg 155, 4). Held instead
  by the settings file's `timeout` of 10, read at H3, and POLL-08's case, the build's. What Claude Code does with a hook
  that times out is quoted at the sign-off only if its hooks documentation says; otherwise it's devalbo's look at
  slice-012f's switch-over (cl-rp1 msg 156, 2).

- **H3:** the docs read against the build:
  - the catalog's six entries, each first written in the build;
  - `data/sliks.md`;
  - the dalbo-work skill's `/dalbo` section;
  - `.claude/commands/dalbo.md` and AGENTS.md's poll lines, as built here or left for slice-012f, as the build says.

## What it changes that it didn't say

To be found at the sign-off, by reading the whole change against the plan's "Affects". What I'll look for:

- `poll`'s `ping` alias gone;
- `sliks rx` no longer taking the oldest request;
- `--replaces` now `--supersedes`;
- the hook's settings entry, a file for slice-012f to put in place
  (`packages/dalbo/skills/dalbo-work/poll-hook.settings.json`), nothing in `.claude/settings.json` till then;
- `slices`' own output, unchanged without `--changed`.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once, run alone in each set it runs in
  and read to have run (Gherkin rule 14).
- **At the merge of the build** (cl-rp1 msg 155, 3): every `@fails` taken off at once and every failure placed, its
  reason named; the run's output searched for `Ambiguous step` and `Undefined` by name, since a mark hides both
  (slice-012c's doubled steps).
- Nothing regressed: the search above, with what matched run; the head's `--quick`; the full check at the candidate.
- No e2e of a server; TRIP-01's result named.
- Every change it didn't say, listed above, each told to whoever it touches.
- The sign-off, in `slices/slice-012d/reviews/sign-off/by-cl-rv1.md`.

## What went differently from the plan, and why

- **Each `--help` isn't exact yet (ALL-31).** The plan had each page exact, ALL-30's form, against the catalog's entry.
  The design gives each command's line and options, but not each option line's words; those are in the build's
  catalog code, on `slice-012d.implementation`, which isn't handed to me. So ALL-31 holds the usage line, the
  catalog's line, and each option the design names. Each page is made exact at the sign-off, from the entry as
  built, read then against the guide's catalog.
- **TX-05 is `it.fails` until the merge**, as the scenarios are `@fails`: its unmarked run fails at the first `tx`, after
  `init` made each store.
- **At the merge of the build (`5b2af530`), each failure placed.** Every mark came off at once. On SQLite, 55 of 154
  failed. 52 of those were my checks' faults, and are fixed on this branch. 3 are the build's, and keep `@fails`.
  - **`--self is <agent>, from DALBO_CLANKER` and a blank line first** (answer 24), under every `--self` run's
    `it prints:`: my blocks left the line out. Added, by script, and its diff read.
  - **A relation in the header** is `re cl-rv1 msg 90`, as the records' own headers are; I'd guessed `re cl-rv1/90`
    (TX-06, TX-06c, TRIP-01, REC-03c). The contract gives only `<relations>`, so it takes the code's words.
  - **POLL-01's owed part is `nothing owed`:** a request first shown by this poll isn't seen until all four parts are
    printed, so it isn't owed yet. I'd changed it the wrong way before the merge.
  - **`nothing is marked seen` was never counted before `I run`** (RX-05d, RX-07b, SELF-01): the count is now taken
    by a hook in `runAsAsked`, `beforeEachCommand`, where `nothing was written`'s is.
  - **Words and set-ups:** TX-04's refusal patterns (`…` is one character or more); TX-08's smell row named a slice
    no case added; TX-09 assumed a page line on every set; CHG-01c's note alone is `NOTHING_TO_SET` (SET-02b), now a
    state set with a note; CHG-03b's usage error prints the usage tree, its line indented, no `Usage:`.
  - **TX-04c retired:** a typed 64,000 is `COMMAND_TOO_LONG` by answer 20; TX-04e holds "the most, taken" by
    `--file`.
  - **The `--help` pages made exact** (ALL-31 to ALL-31e), from the built pages; ALL-31b's option outline and
    ALL-31c retired, ALL-30 (the build's) holding `slices --help` whole.
  - **TX-05's `it.fails` off:** it passes on SQLite, the JSON store and the trio.
  - **The build's, keeping `@fails`: CHG-01b, CHG-01e, CHG-02.** `slices --changed`'s own look, kept or pending,
    doesn't move its `since`: a second look shows every fact again. The same set-up for `receipts` (REC-02) and
    `poll` (SINCE-01) passes. Holds the landing.
- **cl-vk7's review taken in (msg 229, through cl-albo1's msg 585).** Its checks' faults (2.1 to 2.7) and its wordings
  (3) I'd fixed at `3dbc8009` already. Since then:
  - **The `--changed` fault was the build's, fixed at `4817431a`.** A look kept with its `--relay` withheld didn't
    read back. It's merged in, and CHG-01b, CHG-01e and CHG-02 have their `@fails` off.
  - **Answer 33, merged in at `df52c9e4`:** a request new in this poll is under `## new` alone. POLL-01 says
    `nothing owed`, as it had since `3dbc8009`.
  - **Cases added** (msg 229, 5 and 6):
    - SINCE-02 checks `slices --changed --self` after devalbo's look;
    - RX-05c checks its error line;
    - POLL-07, `--exit-code`'s 1, a look though it writes nothing, through a `Given … which exits 1`;
    - POLL-09c, the hook's own command, all three flags at once;
    - H2 as scenarios, HOOK-01 to HOOK-05, of `bin/pollHook.ts`, its input on stdin (`pollHook` in
      `realDalbo.ts`). H2 is no longer by hand.
    - CHG-01c also says its note line.
  - **Each new case seen failing on a fault put into the build, then taken out:**
    - the hook blocking at 1, not 0: HOOK-02, HOOK-02b, HOOK-03 and HOOK-04;
    - `--check` marking: POLL-09 and POLL-09c;
    - `since` taking any author's look: SINCE-02;
    - `endingOf` without `found`: POLL-07.

    POLL-07 first passed with the fault in: its poll wrote seen marks, and a write keeps its run as done whatever its
    exit. It now takes its messages in first.

  - **HOOK-03b and HOOK-01b, as cl-albo1's msg 586 lists H2:** a request owed lets the prompt through; so does
    `DALBO_AUTHOR` empty.
  - **HOOK-01 and HOOK-01b can't fail on the hook's own check.** With `DALBO_CLANKER` or `DALBO_AUTHOR` empty,
    `poll --self` is refused anyway, so the prompt goes through either way. The unit case POLL-08 holds the check.
