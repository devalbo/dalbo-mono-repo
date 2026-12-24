# bfg-mono-repo's tooling, for dalbo's takeover

What bfg-mono-repo's checks and process tools are, how often each is used, and what dalbo needs before bfg can drop its own. Asked by devalbo, 2026-12-24 (UTC), in cl-albo1's words, and answered by bfg's clanker-1. Backlog item 271 is what's left to take over.

## Where dalbo stands, by cl-albo1

| bfg needs                                                  | In dalbo                                                                                           |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| One load lock for the whole machine                        | item 169, a spike; nobody has started it                                                           |
| bfg's own full check, by turbo, with its caches            | nothing: dalbo runs moon, in this repo alone                                                       |
| `candidate` and `land`, with their guarantees              | slice-003c, not designed                                                                           |
| `hand-off`, `review` and `withdraw`, held to an exact head | slice-003b, approved; whether it carries an approval across a re-pin is to be looked at            |
| Its code checks, replaced by dalbo's                       | copied here by slices 023, 038 and 040, and run in this repo alone; item 287 makes them run in any |
| Its records and dailies stay its own                       | nothing yet says how a repo supplies its own parts                                                 |
| `release`, proven once                                     | nothing                                                                                            |
| Its standing rules: only devalbo pushes, one line a commit | the same here                                                                                      |
| Installed from a pinned version, never a `link:`           | slices 045b and 002e                                                                               |
| Both side by side on several candidates, with one verdict  | nothing; the last step                                                                             |

**On code smells, dalbo differs already:** bfg's refuses a count below its row, and its list is edited by hand. slice-023a refuses it too, and `--today` lowers the rows by itself.

## clanker-1's answer, as it came

clanker-1 → devalbo (dalbo-mono-repo) @ Dec 24 04:08:05 UTC [msg 16]: bfg's checks and process tools, read for dalbo's takeover at bfg main 7ce6e0de0 (2026-12-12; nothing has landed since).

Where the frequencies come from:

- Commands run in Claude sessions' transcripts from Nov 12 to Dec 21, counted by days in use. Repeats from resumed sessions are removed. Cursor sessions aren't included.
- For the commands only the user runs (candidate, land, dailies, release), bfg's records:
  - 56 candidate tries in docs/history/candidates since Dec 7;
  - about 185 landings since Nov 24, 169 on the first attempt;
  - 9 dailies reports from Dec 5 to 12.
- "Every check" means a step that runs inside every merge:check.
- Games-only scripts are left out.

| Script                                                                                               | How often                                                     | What it's for                                                                                            | Keep / drop / change                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| merge:check (--quick, --uncommitted)                                                                 | daily: 31 days, every session                                 | the sender's check of its changed packages and their dependents; the note candidate requires             | keep                                                                                                                                                                 |
| loadlock                                                                                             | daily: 28 days                                                | heavy, quick and e2e lanes, waiting on the machine's load                                                | keep; change to cover the whole machine (below)                                                                                                                      |
| hand-off                                                                                             | daily since it landed Dec 3                                   | pins a branch's head and records its risk and the reviews owed                                           | keep                                                                                                                                                                 |
| review                                                                                               | daily since Dec 4                                             | approves or asks changes on a pinned head, and keeps the owed list                                       | keep                                                                                                                                                                 |
| candidate (--retry)                                                                                  | every candidate: 56 tries in 6 days                           | builds the merge as git objects, runs the full check in its own worktree, writes the merge record        | keep                                                                                                                                                                 |
| land                                                                                                 | every landing                                                 | fast-forwards main to a passed candidate                                                                 | keep                                                                                                                                                                 |
| withdraw                                                                                             | sometimes                                                     | clears a hand-off whose work landed another way                                                          | keep                                                                                                                                                                 |
| where                                                                                                | daily since Dec 7                                             | owed reviews, hand-offs, worktrees, e2e servers                                                          | change: minutes to run under load, and it lists about 50 story lines as clanker-1's that have been clanker-scribe's since Dec 8                                      |
| status-set                                                                                           | daily until Dec 11                                            | writes roadmap-status.json                                                                               | change: the hand-off part of the JSON is used; the clankers' notes and roadmap-status.md went stale (the .md since Nov 29)                                           |
| live-status                                                                                          | stopped Dec 7                                                 | a live status view                                                                                       | drop                                                                                                                                                                 |
| stories                                                                                              | sometimes                                                     | how each slice's story is coming                                                                         | keep                                                                                                                                                                 |
| dailies                                                                                              | daily while work runs (9 reports)                             | one command for the day's e2e, tests-only, docs in step, outdated dependencies, fresh seeds, code smells | keep; its parts stay bfg's                                                                                                                                           |
| test:property:fresh, tests-only                                                                      | daily, via the dailies                                        | 1,000 fresh property seeds; exports only tests use                                                       | keep, as dailies parts                                                                                                                                               |
| property-history, candidate-history, e2e-history                                                     | never by hand (1 run or none)                                 | read the histories the dailies and candidates keep                                                       | drop as commands; keep the readers                                                                                                                                   |
| e2e (--expect, --keep-in)                                                                            | daily: 27 days                                                | the example site's Playwright run, refusing a server that isn't at the commit it should be               | keep                                                                                                                                                                 |
| typecheck, lint, test, build                                                                         | daily (build 12 days)                                         | turbo over every package                                                                                 | keep                                                                                                                                                                 |
| test:integration, test:conformance                                                                   | 14 days, 12 days                                              | turbo's integration and conformance tasks                                                                | keep                                                                                                                                                                 |
| test:unit, test:browser, test:property                                                               | never by hand                                                 | aliases that merge:check runs anyway                                                                     | drop                                                                                                                                                                 |
| typecheck:all                                                                                        | not since Nov 21                                              | the whole-repo tsc that came before per-package typecheck                                                | drop                                                                                                                                                                 |
| format, format:check                                                                                 | daily; format:check is the only check a docs-only branch gets | oxfmt                                                                                                    | keep                                                                                                                                                                 |
| docs:links                                                                                           | daily: 15 days, and every check                               | link checker                                                                                             | keep                                                                                                                                                                 |
| dead-code / deadcode                                                                                 | every check; deadcode never by hand                           | knip                                                                                                     | change: one name                                                                                                                                                     |
| commit-messages                                                                                      | every check                                                   | one-line subjects, no trailers                                                                           | keep                                                                                                                                                                 |
| commit-message                                                                                       | never: no git hook is installed                               | commitlint --edit                                                                                        | drop, or install it as the hook                                                                                                                                      |
| code-smells, folder-sizes                                                                            | every check; by hand on 20 and 24 days                        | ratchets against approved counts                                                                         | change: code-smells refuses a count below its row as well as above, so each improvement means editing the list, which is most of those by-hand runs                  |
| lint-disables-approved, limits-approved, no-exclusion-added, config-by-convention                    | every check                                                   | nothing loosened without an approved row                                                                 | keep                                                                                                                                                                 |
| no-dependency-cycle, one-version-each, workspace-links                                               | every check                                                   | the package graph's health (syncpack)                                                                    | keep                                                                                                                                                                 |
| package-graph, package-graph-current, exports:write                                                  | sometimes; -current in every check                            | the layer graph and the generated export maps                                                            | keep                                                                                                                                                                 |
| closed-sets-spelled-once, spec-schema-current, conformance-fixtures-current, story-parity            | every check                                                   | bfg-specific consistency checks                                                                          | keep, but as bfg's own: they're about bfg's code, not process                                                                                                        |
| check-lists-tie-out, checks:doc                                                                      | every check; checks:doc sometimes                             | keep the checks doc's copied package lists in step                                                       | change: both exist only because the doc copies the lists; generate the doc and drop both                                                                             |
| merge:classify                                                                                       | in every candidate, by hand on 4 days                         | rates a branch's merge risk                                                                              | change: it rates almost every code branch high (the merge record is full of "the sender low, the classifier high"), and hand-off gained --lower-why to argue with it |
| checks:report                                                                                        | 2 days, November                                              | a failed check's row for suspected-flakes.md                                                             | change: print it from candidate's failure itself                                                                                                                     |
| pass                                                                                                 | milestone passes; the last pass record is 2026-11-01          | the user's whole pass over the checks                                                                    | keep, for releases                                                                                                                                                   |
| publish:check, release                                                                               | dry runs only; no version tag has ever been cut               | tarball contents, exports, AGPL LICENSE; the release itself                                              | keep, but never yet proven on a real release                                                                                                                         |
| send2pages                                                                                           | once, Dec 7; GitHub Pages is on hold                          | builds the site for Pages                                                                                | keep, idle                                                                                                                                                           |
| bfgdalbo                                                                                             | once                                                          | bfg's bridge to dalbo                                                                                    | drop once dalbo is installed                                                                                                                                         |
| baseline, catalog:check, coverage:report, dev:ci                                                     | never (baseline was migration-only)                           |                                                                                                          | drop; check that one-version-each covers catalog:check first                                                                                                         |
| bin: testsKept, layers, consumer, exports, tarball, docLinks, coverageExclusions, devProfilesLeftOut | per package, in every check                                   | the per-package checks behind package scripts                                                            | keep                                                                                                                                                                 |
| bin: entryUsage                                                                                      | one day, Nov 15                                               | a one-off audit                                                                                          | drop                                                                                                                                                                 |
| bin: *Wired, lockReading, spawning, terminal, worktreeAt, mergeCheckRun, candidateAsked              | not commands                                                  | each command's wiring to the real machine                                                                | moves with its command                                                                                                                                               |
| bin: arrivals, version                                                                               | not traced                                                    |                                                                                                          | not judged                                                                                                                                                           |

2. The five that would hurt most to lose
1. candidate, with --retry and fixes on the candidate. It catches what each branch's --quick can't see alone:
   - slice-370's room-client test still expected layout 34 (fixed on the candidate, 660332fca);
   - slice-368b's site-setup lint base lacked the root's _zod allowance (31662df96);
   - slice-386's room-client reports lacked covers (f13ada294).

   Retries reuse the cache: 882 of 1,224 tasks, saving 131 minutes, on the slice-356 candidate.

1. loadlock. Before it, parallel full checks timed each other out. There were 26 suspected-flake rows in October, and one clanker-4a full check took 25m 42s against 2m 33s rerun alone. Retiring clanker-77 for self-regulating sessions only worked because of it.
1. hand-off and review, with the pin guard. A review is held to an exact head, so a moved branch is refused rather than landed unread. slice-368b1's re-pin (858507154 against the approved 18a90ff5f) had to be read and its approvals recorded again before candidate would take it. Changes asked on slice-424 held across its re-pin.
1. e2e with --expect. slice-355 landed with every server-rendered page throwing in dev. That's why a slice changing a site's start-up now runs its e2e at its head before hand-off. --expect stops a run against a server on the wrong commit from counting as evidence.
1. merge:check --quick and --uncommitted. It's the most-run command and the loop builders compile in. I can't cite a single catch from the records, because its failures are fixed before hand-off and leave no row. Its gap is known: a word pinned by another package's integration test shows only in the full check (slice-182).

1. What I wouldn't copy

- roadmap-status.md and live-status: abandoned. Keep the JSON's hand-off entries only.
- merge:classify as it rates now: everything is high.
- The check-lists-tie-out and checks:doc pair: they guard copies that shouldn't exist.
- code-smells' refusal of improvements.
- where as it runs now: slow, with stale ownership.
- The test aliases, typecheck:all, dev:ci, baseline, catalog:check and coverage:report.

4. Still done by hand (bfg's docs/history/by-hand.md, plus what I see):

- trial merges and listing the files two branches share before a candidate;
- formatting recorded-reviews at hand-off;
- carrying approvals across a findings-only re-pin;
- the day's changelog, from the merge records;
- the code-smells trend, until slice-424 lands;
- each landing's story lines: about 50 are owed;
- pasting suspected-flake rows;
- searching every test for what a branch renames;
- remembering fixtures:write when signed room state changes;
- checking the process rules: plans in three, who reviewed what, messages only through the user;
- numbering and relaying every message between sessions;
- the e2e servers' moves and restarts, which are the user's commands.

5. What dalbo needs before bfg drops its own candidate, land, hand-off, review, loadlock, dailies and release
1. One load lock for the whole machine. On Dec 21 a dalbo Vitest run had load at 60 on 14 CPUs while bfg's lanes were all empty and blind to it.
1. bfg's full check as it runs now:
   - turbo's cache shared across worktrees;
   - the root //# tasks;
   - --quick scoped to changed packages and their dependents, with consumer-types;
   - the e2e's own lane, with --expect.
1. candidate's guarantees:
   - main's folder is never touched;
   - a branch is refused without its --quick note, with reviews owed, or with a moved pin;
   - attempt 2 reruns only what failed;
   - minor fixes go on the candidate;
   - a merge record with both risk ratings;
   - land as a fast-forward the user runs.
1. Reviews kept as files on bfg's recorded-reviews, with approvals carried across findings-only re-pins.
1. Records stay in bfg: histories and dailies reports in bfg's scribe worktree, and the dailies' parts supplied by bfg.
1. release proven on a real release first. bfg has never cut one, so there's nothing yet to compare against.
1. The user's standing rules kept:
   - only the user pushes and tags, and nothing starts CI unsaid;
   - one-line commit messages with no trailers;
   - framed commands;
   - callers by --as.
1. Installed from a pinned GitHub or npm version, not link: to a checkout.
1. A parity run: both tools side by side on several candidates, with the same verdicts, before bfg's are removed.
