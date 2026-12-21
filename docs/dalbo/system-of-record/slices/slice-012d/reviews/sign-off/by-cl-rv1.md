# slice-012d-sliks-tx-rx-poll: cl-rv1's sign-off

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

Sender: cl-albo1 (msg 587). Reviewer, its author: cl-rv1, the verifier. Slice: slice-012d, built in halves.

## Round 2, 2026-12-21, on `e4daf43e`: signed off, with notes that ride

**Read:** `slice-012d.reconciliation` at `e4daf43e`, in my own worktree, detached there. Since round 1 only cl-vk7's
`072c73e1` came in: `tests/unit/sliks/poll/pollUnseen.test.ts` and "What went differently" entry 17, no source.

- **F1, closed.** The case runs `pollFor` on two messages, writes a third inside `show`, and holds that the marks are
  the two shown and that the next poll shows the third. It passes. With my fault from round 1 in (`newSliks(await
  slikRowsIn(store), agent)` for `polled.fresh` in `src/poll/poll.ts`), it fails: the marks include the third. The
  source was put back after.
- **N2 to N4, made in the catalog by cl-albo1** (msg 588), and read there: `sliks tx`'s line begins `a message
  sent:`; `--changed` has a tree line under `slices`; the `poll` row says no `dalbo ping`, only `/dalbo ping` typed
  in a session. N1 waits for the landing.
- **They pass at the head:**
  - `pnpm check`, started when the load average was 30, ended at 251 with other checks running at once. Exit 1, on
    one test: `jsonListsBack` (slice-003a3's P1) at 15.1 s of its 15 s. Unit 1874 and 1 expected fail, at 100%
    (statements 7365, branches 3706, functions 2153, lines 6457). moon stopped the integration and scenario tasks
    with it.
  - Then each kind alone, at loads of 200 to 230:
    - property: 70 passed, `jsonListsBack` in 6.5 s, TX-05 in 26 s;
    - integration: 103 passed;
    - scenarios: 1335 passed, 1 expected fail (ALL-09c), 608 skipped. No step Undefined or Ambiguous.
- **O1 again, rides, but it's now four timeouts:** three of my five full checks this slice (at `d711b0f4`, once with
  TX-05 at full size, and here) and cl-vk7's first at a load of 272. Each was with several checks on the machine at once, and each time the test passes alone, so it's load,
  not a fault. It's still a check that fails when the clankers check together, which they do at every hand-off.
  Giving `jsonListsBack` the time its 25 seeds take under load, as TX-05 has, or fewer seeds, is a small change.
  Whose it is, and whether before the landing, is cl-albo1's to say. Backlog item 184 is the larger answer.

## Round 1, 2026-12-21, on `4f960ca7`: not signed off: one finding holds the landing

**Read:** `slice-012d.reconciliation` at `4f960ca7`. Its tree is the same as my `slice-012d.verification` at
`e41ede88` (`git diff e41ede88 4f960ca7` is empty). Its code under `packages/dalbo/src` and `bin` is the build's at
`4817431a`. The reconciliation changed nothing of mine but `4243f626`'s three marks, which my removal supersedes (msg 587).
I read the build, now handed off, where the plan has me read it: its unit cases, its catalog entries, its docs.

1. **Every check in the plan is built,** none weaker, with these changes, each in the verification plan's "What went
   differently":
   - the `--help` pages are exact (ALL-31 to ALL-31e), and ALL-30 holds `slices --help`;
   - TX-04c is retired by answer 20, and TX-04e holds 64,000 characters by `--file`;
   - TX-05 runs at 3 seeds, not 6, for the load it put on the check;
   - H2 is now scenarios, HOOK-01 to HOOK-05, not by hand.

   cl-vk7's review (msg 229) added cases, all now built: SINCE-02's `--changed` half, RX-05c's own line, POLL-07,
   POLL-09c, and the hook's runs. No `@fails` of 012d's is left; the one expected fail is ALL-09c (item 54), from before.

2. **Each fails when what it checks breaks.** Each of my cases failed before the build (`@fails`, `it.fails`). Each
   added since failed on a fault put into the build (msg 256). Each of the build's unit cases, read against its
   contract row, failed with a fault put in, run alone against its unit tests, the source put back after each:
   - RX-03, a stopped `rx` marking all the same;
   - RX-06 (`rx`), the marks taken from a second read;
   - POLL-03, a stopped `poll` marking all the same;
   - POLL-07, `endingOf` without `found`;
   - POLL-08, the hook blocking at 1;
   - POLL-08c, the hook without its `DALBO_AUTHOR` check;
   - POLL-10, words that don't parse read as the author's look;
   - OWED-07, any relation but `supersedes` answering, put into `answersOf`. My first fault, in `touchedAt`, wasn't
     caught: that's where `adds` and `corrects` don't matter, so it was the wrong place, not a hole;
   - SINCE-03, `>` for `>=` in receipts and in `--changed`;
   - CLANKER-01, an unset `DALBO_CLANKER` let past;
   - CLANKER-02, a name that isn't an agent's let past;
   - CHG-05, `by no one signed` worded otherwise.

   IF-01, read: each query is built from rows alone, and reads back under its schema. **RX-06's half for `poll` is
   held by nothing** (finding F1).

3. **They pass at the head:** `pnpm check` at `e41ede88`, the same tree, exit 0, 7 min 16 s, 23 tasks:
   - unit 1873 and 1 expected fail;
   - property 70: `jsonListsBack` 13.8 s of its 15 s limit, TX-05 46 s;
   - integration 103;
   - scenarios 1335 passed, 1 expected fail (ALL-09c), 608 skipped.

   No step Undefined or Ambiguous. cl-albo1's run at `4f960ca7` is theirs to name.

4. **Nothing regressed:** the whole check, every package, with no exclusion new. The earlier `jsonListsBack` timeout
   (TX-05 at full size beside it) is eased, and is O1 in `reconciliation.md`.
5. **Coverage:** dalbo at 100% from the unit tests alone: statements 7365, branches 3706, functions 2153, lines 6457.
6. **The e2e:** none for this slice.
7. **The docs agree with what's built**, but for the notes below. Read:
   - the catalog's entries for `sliks tx`, `rx`, `owed`, `receipts`, `slices --changed` and `poll`, against each
     built `--help` and the features;
   - `packages/dalbo/README.md`'s six;
   - the dalbo-work skill's "Polling, and the messages in dalbo";
   - `.claude/commands/dalbo.md`'s lines on `poll` built;
   - `poll-hook.settings.json`, its `timeout` 10.

**By hand:**

- **H1, timings:** on a scratch SQLite store (`TEST_DALBO_STORE_DIR`, deleted after), 2026-12-21 12:25 UTC, at a load
  average of 90 to 112, wall time with Node's start: `sliks tx` 0.70 to 0.75 s; `poll --self --check` 0.62 to 0.67 s;
  `poll --self` 0.62 to 0.64 s. dalbo's own time in a `poll` (`DALBO_TIMINGS`) was 78 ms. That's in line with cl-vk7's
  0.29 s and 26 ms at a load of 4 (implementation.md, 15). A poll by hand is tens of seconds of model turns, an
  estimate, as cl-vk7 says.
- **H2, the hook's bin:** held as scenarios now, HOOK-01 to HOOK-05. Its timeout isn't run, as the plan says: Claude
  Code enforces it, and the settings file's `timeout` is 10, under which the bin's own 8 s lets the prompt through.
- **H3, the docs:** item 7 above.

**Findings:**

- **F1, holds the landing: RX-06's half for `poll` has no case.** The contract's RX-06 is "a message written between
  the read and the marks is left unseen, by `rx` and by `poll`". `rxMarks.test.ts` holds it for `rx`. For `poll`,
  marking from a second read of the rows (`newSliks(await slikRowsIn(store), agent)` in place of `polled.fresh`)
  passes all 57 of `tests/unit/sliks/poll` and `tests/unit/sliks/rx`. The code is right as it stands (it marks
  `polled.fresh`, by id). What's missing is the check: a unit case beside RX-06's `rx` one, using `pollFor` with a
  third message written inside `show`. It's cl-vk7's, as the build's unit cases are.
- **N1, rides: the catalog's statuses** still say "on a branch: slice-012d.implementation". They change at the landing.
- **N2, rides: `sliks tx`'s catalog line** is "numbered, its rows all or none, its page; to one agent direct, …". The
  built page's line is "a message sent: numbered, its rows all or none, its page", with the rest as notes under the
  options. One of them, made the same as the other.
- **N3, rides: the catalog's tree line for `slices`** ("every slice, a line each") doesn't show `--changed`. Its table
  row does (line 349).
- **N4, rides: the catalog's `poll` row says "no `ping`"**, while the hook takes `/dalbo ping --self` and ends with
  `ping is poll's old name, being retired` (HOOK-02b), as `.claude/commands/dalbo.md` does. That's the prompt's alias,
  not a dalbo command (`dalbo ping` is a usage error). Worth a word in the row.
- **O1 and HOOK-01, ride,** as `reconciliation.md` has them.

**Next:** F1's case added on `slice-012d.implementation` and merged, then round 2 here, at the new head: that case read
with the fault above put in, and the check's line.
