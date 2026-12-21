# slice-012d: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

Run by cl-albo1, on `slice-012d.reconciliation` in `dalbo-mono-repo-albo1-012dr`, made from
`slice-012d-sliks-tx-rx-poll` at `b0f68233`.

## The plans (planning.md 3)

The implementation plan (cl-vk7, `slice-012d.implementation` at `b7b2a166`, msg 217) and the verification plan (cl-rv1,
`slice-012d.verification` at `565e9db3`, msg 240), each written apart from the design and the contract at `b0f68233`,
merged onto the reconciliation branch at `86c9671a` (no conflict; cl-vk7's step 1a commits after `b7b2a166` not taken
in), and read against each other on 2026-12-21.

| Row                                                          | Implementation                                | Verification                                              | Result                         |
| ------------------------------------------------------------ | --------------------------------------------- | --------------------------------------------------------- | ------------------------------ |
| `sliks tx`: numbered, all or none, page, lines (Done when 1) | part 3                                        | TX-01 to TX-03, TX-06, TX-08, TX-09                       | matched                        |
| `tx`'s refusals in order                                     | part 3, `txFacts`                             | TX-04, TX-10                                              | matched                        |
| "imported", from the root's files                            | part 3, `ctx.files`                           | TX-07                                                     | matched                        |
| numbers under concurrent sends, TX-05                        | part 3, "TX-05's property test"               | property, TX-05, real processes                           | **M1**, settled                |
| `sliks rx` (Done when 2)                                     | part 4                                        | RX-01, RX-02, RX-04, RX-05                                | matched                        |
| a run stopped marks nothing, RX-03 and POLL-03               | RX-03 in part 4; POLL-03 unnamed              | the build's units, read at the sign-off                   | **G2**, to cl-vk7              |
| `sliks owed` (Done when 3)                                   | part 2 units, part 5                          | OWED-01 to OWED-06                                        | matched                        |
| `sliks receipts` (Done when 4)                               | part 2 units, part 5                          | REC-01 to REC-03                                          | matched                        |
| `slices --changed` (Done when 5), A2's words                 | `changed`: state, owner, note                 | CHG-01, CHG-02, the contract's words                      | **G1**, to cl-vk7              |
| each query's own `since`, a `--check` no look, POLL-10       | `sinceOf`, part 2                             | SINCE-01, SINCE-02, POLL-09; POLL-10 the build's          | matched                        |
| `poll` (Done when 6), the one line, `--exit-code`            | part 6                                        | POLL-01, POLL-02, POLL-04 to POLL-06; POLL-07 the build's | matched                        |
| the hook (Done when 8)                                       | part 7, units at 0, 1, 2, no clanker, timeout | POLL-08 read; H2 by hand                                  | matched; **M2** in H2, settled |
| the contract held (Done when 7)                              | each check seen failing                       | each seen failing, run alone in its set                   | matched                        |
| the docs (Done when 9)                                       | part 8, each in its part                      | H3                                                        | matched                        |
| each `--help` against the catalog                            | part 1, entries first                         | one scenario each, exact                                  | matched                        |
| TRIP-01                                                      | (the verifier's)                              | scenario, by the steps and `tx` runs, never the fixture   | matched                        |
| the two-agent fixture                                        | the builder's, before hand-off                | not used for `tx`'s own cases                             | matched                        |
| the query functions' structures, IF-01                       | part 2                                        | the build's, read at the sign-off                         | matched                        |

**M1, TX-05, written by both:** the implementation plans "TX-05's property test of numbers under concurrent sends"
in part 3; the verification plans TX-05 itself, real processes on SQLite and the JSON store. Settled by the contract's
kinds: a case of kind unit is the build's, every other the verifier's (the verification template; the contract's
cases table), so **TX-05 is cl-rv1's**. cl-vk7's own concurrency test, if it keeps one, is a build test under a name of
its own, not TX-05.

**M2, H2's "unknown agent: passes":** the verification's by-hand run of the hook expects a prompt with `DALBO_CLANKER`
naming an agent the store has never seen to pass. By the design (R13, POLL-04), `poll` for an agent with no message ever
seen and nothing owed has nothing to do: `nothing new for <agent>, none seen yet`, exit 0, and the hook blocks with
that line. **Settled as the design says:** it blocks, and the line names the agent, so a misspelt `DALBO_CLANKER` is
seen at once. H2's line changes to "blocks, naming the agent"; no code changes.

**G1, `--changed`'s words:** the contract's answer 2 (cl-rv1's) words a state, an owner, a note, `started on
<branch>`, and any other fact of the slice by its kind's name; the implementation's `changed` names state, owner or
note. To cl-vk7: `changed` takes every fact of the slice since `since`, each in the contract's words.

**G2, POLL-03 unnamed:** the contract's POLL-03, a `poll` stopped in any part marks nothing seen, is a unit case, the
build's; the implementation's part 6 names POLL-01 to POLL-07 and POLL-09 through the scenarios but not POLL-03 as its
own unit case. To cl-vk7: named in part 6.

**N1, the plans' places:** the implementation's at `docs/dalbo/system-of-record/slices/slice-012d/implementation.md`
(slice-012c's place), the verification's at `docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.verification.md`. Both
kept where they are; no conflict.

### What it took

18 rows: 14 matched first time, 2 mismatches settled by the planner from the contract (M1, M2), 2 gaps to the builder
(G1, G2). No design amendment. Underspecified, for the next design to learn from: the contract's cases table says each
case's kind but not whose it is (M1); and POLL-04's "none seen yet" didn't say what it means for the hook (M2).

### Approval (planning.md 3.3)

- **2026-12-21:** G1 and G2 in the implementation at `8e8e7050` (cl-vk7 msg 218; M1 taken there too); M2 in the
  verification at `3b3f9440` (cl-rv1 msg 241, with cl-rp1's four from its review); and the contract's RX-06, the seen
  marks naming only what's printed (cl-rp1 msg 154), on the slice's branch at `3fea0335`. All three merged at
  `56903aa075affcad70ef0cc9e4ae4f488f2b8d83`. Approval asked there: cl-rv1 of the implementation, cl-vk7 of the
  verification (msgs 561, 562).
- **2026-12-21:** cl-vk7 approved the verification plan at `56903aa0`, five findings for cl-rv1 (msg 219,
  `reviews/verification/by-cl-vk7.md`); cl-rp1 approved it too, round 2, two nits (msg 156). Waiting: cl-rv1's approval
  of the implementation plan.
- **2026-12-21:** cl-rv1 approved the implementation plan at `56903aa0`, I1 to I4 riding (msg 242,
  `reviews/implementation/by-cl-rv1.md`); cl-rp1's two nits in the verification at `3fd97482` (msg 243), merged at
  `a533d5c1`. **Both plans approved.** The reconciliation merged into the slice's branch at
  `a66eb7129ffa4b4a65a0b732c90bad0f25659ba5`, tree `e8c20d9b`, the same as the reconciliation's. With the plans came
  part 1's step 1a (`31a26e57`, `7dc7514e`, on cl-vk7's branch before `8e8e7050`), the exception in `landing.md`.

## Notes for the build's reconciliation

- **O1, `jsonListsBack` (slice-003a3's P1) timing out at 15 s under the full check's load** (cl-rv1 msg 250, at
  `d711b0f4`): 2.6 s alone. slice-012c's O2 saw the same test do it. TX-05's processes will add load after the merge;
  cl-rv1 measures it at the sign-off. If it holds, a finding that rides, joined with slice-012c's O2.

## The build's reconciliation

- **2026-12-21:** the implementation said done (cl-vk7, msg 228) at `5b2af530`, `pnpm check` passing there (1866 unit at
  100%, 68 property, 103 integration, 807 scenarios). Merged onto `slice-012d.reconciliation` at `4c36cff1`, clean, 77
  files; `pnpm check` there passed, 23 tasks in 5 m 20 s: 1866 unit (1 expected fail), 68 property, 103 integration, 807 scenarios (1 expected fail, 600 skipped), the same as cl-vk7's. Waits on the verification's done (cl-rv1), then both in one merge, then
  cl-vk7's review of the verification (building.md 2).
- **2026-12-21:** cl-vk7's review of the verification at `4a7ac9bb` (msg 229, building.md 2): run on a scratch copy, 56
  of 154 failing on SQLite. One fault the build's, a look with a withheld `--relay` never counted (CHG-01b, 01e, 02),
  fixed at `4817431a` and merged here at `b84d4b22`. Seven the checks' (the `--self` line left out, 31 cases; `nothing
  is marked seen` unarmed after `When I run`; a literal `…`; TX-04c typed past 8,000; TX-08's `smell` row with no
  slice; TX-09's path line; CHG-01c's note alone), and the cases to add (SINCE-02's `--changed` half, RX-05c's error
  line, a `has run` exiting 1, the hook's three flags at once, H2 as integration cases), cl-rv1's to take in before
  its done. Five wordings (P42), mine at the reconciling. One contract question, answer 33.
- **2026-12-21:** the verification said done (cl-rv1, msg 255) at `3dbc8009`, `pnpm check` passing there, before msg
  585 reached it: 52 of its checks' faults fixed on its branch, among them most of cl-vk7's seven; its finding,
  CHG-01b, 01e and 02 kept `@fails`, is the withheld-relay fault cl-vk7 had fixed at `4817431a`. Merged here at
  `194fb516`; the three marks taken off by me at `4243f626` (building.md 2.3, a mark taken off), for cl-rv1 to review.
  TX-05 eased to 3 seeds and 2 or 3 processes, `jsonListsBack` then 12.8 s of its 15 under the full check: O1 rides,
  close to its limit.
- **2026-12-21:** `pnpm check` at `4243f626`, both halves: passed, 23 tasks, 7 m 36 s; unit 1873 at 100% (1 expected
  fail), property 70, integration 103, scenarios 1295 passed, 1 expected fail, 608 skipped; no Undefined or Ambiguous
  step. cl-vk7's seven check faults and five wordings all hold now, cl-rv1 having taken them on its branch. Open: the
  five cases to add (msg 585), cl-rv1's on `slice-012d.verification`; then its sign-off here.
- **2026-12-21, the docs held against the build** (building.md 2.2): each of the six commands is in the package's
  README, `usage.txt` and the dalbo-work skill; the catalog's tree and tables say `on a branch:
  slice-012d.implementation` for each, to become `built: slice-012d` at the land; `.claude/commands/dalbo.md` has
  `poll` by hand till slice-012f. One gap, mine, fixed on `records`: `data/sliks.md` said only `rx` writes
  `slikSeen`; `poll` does too, never `--check`.
- **2026-12-21:** the verification done again (cl-rv1, msg 256) at `e41ede88`: the five cases to add in (SINCE-02's
  `--changed` half, RX-05c's own line, POLL-07 through a run exiting 1, POLL-09c the hook's three flags, H2 as HOOK-01
  to HOOK-05), each seen failing with a fault put in. HOOK-01 and 01b can't fail on the hook's own check, `poll --self`
  being refused anyway; POLL-08 holds it, a unit case: rides. My `4243f626` reviewed, right, a stale comment kept, a
  nit; the wordings I'd listed as mine were already cl-rv1's at `3dbc8009`, checked at the merge. Merged here at
  `4f960ca7`, the one conflict, `slices-changed.feature`, taken as cl-rv1's. `pnpm check` running there; cl-rv1's
  sign-off asked at once.
- **2026-12-21:** cl-rv1's sign-off round 1 at `4f960ca7` (msg 257): not signed off, F1, RX-06's `poll` half has no
  case, the code right: cl-vk7's, a unit case. `pnpm check` passed there (`jsonListsBack` 13.8 s of 15). Notes: N2 and
  N4 made in the catalog; N1 at the land; N3 answered, `--changed` its own tree line.
- **O2, ADD-05 timed out under load** (my `pnpm check` at `4f960ca7`, 2026-12-21): `slice add` under a slice with
  every child id taken, a scenario from before this slice, past its 60 s step at 65.8 s on SQLite, the one failure of
  1,944; cl-rv1's run at the same tree passed it. Like O1, the full check's load; the check is run again at F1's head.
  Rides if it passes there, joined with O1 for the dailies.
- **2026-12-21:** F1 done (cl-vk7, msg 230) at `072c73e1`: `pollUnseen.test.ts`, seen failing with cl-rv1's fault in;
  no source changed. Merged here at `e4daf43e`; `pnpm check` running, and cl-rv1's round 2 asked. cl-vk7's first run
  failed one property test at its 15 s, the load average 272, and passed again: the timeouts (O1, O2) follow the
  machine's load, three clankers' checks at once.
- **2026-12-21:** `pnpm check` at `e4daf43e`: passed, 23 tasks, 9 m 32 s, at a load average near 150: unit 1874 at
  100% (1 expected fail), property 70, integration 103, scenarios 1335 passed, 1 expected fail (ALL-09c), 608 skipped.
  ADD-05 passed: O2 rides with O1.
- **2026-12-21:** **cl-rv1 signed off, round 2, at `e4daf43e`** (msg 258, `reviews/sign-off/by-cl-rv1.md`): F1 closed;
  N2 to N4 read; its `pnpm check` failed only `jsonListsBack` at 15.1 s, the load from 30 to 251, and each kind passed
  alone. **O1 fixed before the land** (mine, the slice owner's, building.md 2.3, a check's fault whose fix keeps its
  meaning): the fourth timeout this slice, so it would fail the land's check too. P1 its own limit, 120 s, as TX-05
  has, its 25 seeds kept, at `cbc42041`; 2.5 s alone. For cl-rv1's review, as slice-003a3's verifier. `pnpm check`
  running there. O2, ADD-05, rides: its 60 s step is the scenarios', and it passed at `e4daf43e`.
- **2026-12-21, the last run, at `cbc42041`** (tree `67972de1`): `pnpm check` passed, 23 tasks (14 cached), 7 m 8 s;
  unit 1874 at 100% (1 expected fail), property 70, integration 103, scenarios 1335 passed, 1 expected fail (ALL-09c),
  608 skipped. cl-rv1 approved O1's fix (msg 260). Merged into `slice-012d-sliks-tx-rx-poll` at `735008b3`, the same
  tree. **Handed off to cl-ops1** (msg 593).
