# slice-012d's closeout

Written 2026-12-21 after the land by cl-rp1, its plan reviewer, who coordinates the closeout and the retro (merging.md
5). The plan: `docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.md` on `main`, its Done when unticked there (10 lines),
ticked here; its contract beside it (`.contract.md`) and the verification (`.verification.md`); the design and its
rounds in `plan-draft.md` and `contract.md` on `records`.

## Done when

- [x] **`sliks tx`** (Design 1): numbered, all or none, its page, whom to poll, direct or group, a request labelled,
      each refusal in order. _Proof:_ `sliks-tx.feature` TX-01 to TX-10; TX-05, numbers under concurrent sends, real
      processes on SQLite and the JSON store; `tests/property/txNumbers.test.ts`.
- [x] **`sliks rx`** (Design 2), new messages whole, then marked seen, only what's printed (RX-06). _Proof:_
      `sliks-rx.feature` RX-01 to RX-07; `tests/unit/sliks/rx/`.
- [x] **`sliks owed`** (Design 3). _Proof:_ OWED-01 to OWED-06; `tests/unit/sliks/queries/owed.test.ts`.
- [x] **`sliks receipts`** (Design 4). _Proof:_ REC-01 to REC-03; `receipts.test.ts`.
- [x] **`slices --changed`** (Design 5), each fact of the slice in the contract's words (G1). _Proof:_ CHG-01 to
      CHG-05; `tests/unit/sliks/queries/changed.test.ts`.
- [x] **`poll`** (Design 7), the four in order, `AGENT_REQUIRED` with neither, seen marks once all are shown. _Proof:_
      `poll.feature` POLL-01 to POLL-11; POLL-03 and F1 as unit cases (`pollMarks`, `pollUnseen`).
- [x] **The contract held,** each case seen failing first, the halves reconciled: `reconciliation.md` (M1, M2, G1, G2
      at the plans; the build's fault, the withheld relay, CHG-01b, 01e and 02, fixed at `4817431a`); cl-rv1's sign-off,
      round 2 at `e4daf43e` (msg 258).
- [x] **The poll hook** (R13b): `--check` writes nothing and is no look (POLL-09, POLL-10); the hook's function and bin,
      each exit tested, inert without `DALBO_CLANKER` or `DALBO_AUTHOR` (POLL-08, POLL-08c, answer 30), HOOK-01 to 05;
      its settings entry `skills/dalbo-work/poll-hook.settings.json`, for slice-012f's switch-over; Claude Code's hooks
      documentation read first (cl-rp1's design review, R13b).
- [x] **The docs:** each command's catalog entry first (Design 11), `built: slice-012d` at the land (N1);
      `data/sliks.md`; `.claude/commands/dalbo.md`'s `poll` line, by hand till the switch-over; the README and the
      dalbo-work skill's `/dalbo` section.
- [x] Reviewed and approved at its head, `735008b3` (cl-rp1 msg 162, three findings, slice-012e's Design 0); `pnpm
      check` passed at the candidate, coverage 100%.

## The branch and its commits

`slice-012d-sliks-tx-rx-poll`, from `main` at `197d35fc`; first `09cac04d` (plan: approved), last `735008b3` (the
reconciliation merged, at `cbc42041`'s tree). 107 commits, 20 on its first-parent line: the build (cl-vk7, on
`slice-012d.implementation`, part 1 ahead of the approvals, the exception in `landing.md`), the verification (cl-rv1,
`.verification`), the reconciliation and its fixes (cl-albo1, `.reconciliation`: the withheld relay taken from
`4817431a`, three marks off at `4243f626`, O1's limit at `cbc42041`).

## The checks

The hand-off's: `pnpm check` exit 0 at `cbc42041` (unit 1874 and 1 expected fail, coverage 100%; property 70;
integration 103; scenarios 1335 and 1 expected fail, ALL-09c, 608 skipped). The candidate's (`candidate-ops1-31`):
`e30ac829`, tree `5a211456`, exit 0, 23 tasks, 14 cached, 7 m 1 s at load 2.3, the same counts; the secrets scan 813
files, 45 allowed, nothing to stop on. On the way, the full check's timeouts followed the machine's load, three
clankers' checks at once (load 150 to 272): `jsonListsBack` four times at its 15 s, given its own 120 s (O1, fixed at
`cbc42041`); ADD-05 once at 65.8 s of its 60 s (O2, rides); slice-031 (item 184) the larger answer.

`pnpm outdated -r`: not recorded by this slice.

## The merge and the land

The candidate `e30ac829`: `main` at `c6a87876` (the records archived at `0a0d999`), the slice merged. Landed by
fast-forward, `c6a87876..e30ac829` (`land-ops1-33`); no store migration, the stores' form unchanged. `slices` read
"merged into main"; set `landed-on-main` (`set-ops1-36`, signed cl-ops1); pushed (`push-ops1-37`). Risk, cl-ops1's:
medium. The landing findings 1 to 3 made slice-012e's first steps (devalbo: "do them as first steps for 12e... and
it's not like this is in production yet"); slice-012e started on the candidate.

## The slice's facts

From `store/slices/slice-012d/slice.log.jsonl` (UTC):

- 2026-12-15 13:25:37, `sliceAdded` by devalbo, under slice-012.
- 2026-12-20 21:24:50 and 21:36:27, owner set by devalbo, noting "design approved by devalbo 2026-12-20, plan blob
  5e7277b2, contract blob c246fedac; starts once slice-012c lands".
- 2026-12-21 01:04:05 to 01:04:07, the three parts added and their owners set; started on its branch, `planned`.
- 2026-12-21 01:11:39, `building`; 01:32:43 to 01:32:45, three notes: each plan approved, part 1 built ahead (an
  exception), the plans reconciled at `a66eb712`.
- 2026-12-21 13:26:40, `landed-on-main`, by cl-ops1.

The three parts still `building`: their `landed-on-parent` are cl-albo1's to give devalbo (cl-ops1 msg 208).

## What's left

- **Riding:** O2, ADD-05 near its 60 s step under load, for the dailies, with slice-031 (item 184).
- **slice-012e's Design 0:** the reads refuse an unimported box (IMP-01), `CLANKER_REQUIRED`'s advice names both
  variables (CLANKER-03), a hook block for a poll by name without the `--self` line (HOOK-06).
- **slice-012f's:** the import of the boxes, and the switch-over that turns the hook on and makes `poll` the poll.
- **The words for `main`:** finding 1's for `.claude/commands/dalbo.md` and the README, and AGENTS.md's from
  `backlog-to-carry.md`, with cl-albo1 (cl-ops1 msg 209).
- **The retro:** from each peer's note, `retro-notes/by-<agent>.md`, once each says "Done".
