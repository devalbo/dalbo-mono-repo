# slice-012e's closeout

Written 2026-12-21 after the land by cl-rp1, its plan reviewer, who coordinates the closeout and the retro (merging.md
5). The plan: `docs/dalbo/plans/slice-012e-inbox-sliks-status.md` on `main`, its Done when unticked there (7 lines),
ticked here; its contract beside it (`.contract.md`) and as code (`src/sliks/queries/views.contract.ts`); the design and
its rounds in `plan-draft.md`, `contract.md` and `reviews/design/by-cl-rp1.md` on `records`.

## Done when

- [x] **First, slice-012d's landing findings** (Design 0): the reads refuse an unimported box (IMP-01); both refusals'
      advice names both variables (CLANKER-03, answer 10); the hook runs the poll as typed (HOOK-06, answer 14).
      _Proof:_ those cases; tried by hand on a copy of the shared store at `78d29af5` (cl-rp1's early read).
- [x] **`inbox --unread`** (Design 1). _Proof:_ INBOX-01, INBOX-02; IF-02's `unread`.
- [x] **`sliks`** (Design 2), each filter, supersedes both ways, answers named, `nobody` refused as a name (answer 19).
      _Proof:_ SLIKS-01 to SLIKS-06, SLIKS-05c; IF-02's `listed`; F1's byte order of addressees, SLIKS-01b on every store.
- [x] **`status`** (Design 3), its slices part the stub item 101 fills. _Proof:_ STATUS-01, STATUS-02, STATUS-02e.
- [x] **The contract held,** each case seen failing first, the halves reconciled (cl-albo1, `reconciliation.md`); cl-rv1's
      sign-off, round 4 at `f076b5f0` (msg 273).
- [x] **The docs:** the catalog's entries first, `built: slice-012e`; `inbox --for` and `--all` gone; `.claude/commands/
      dalbo.md`'s 1 and 4 (every message read refused till slice-012f, N1); the README; `concepts.md`'s View.
- [x] Reviewed and approved at its head, `8da74c59` (cl-rp1 msg 170, one finding, slice-012d's, item 189); `pnpm check`
      passed at the candidate, coverage 100%.

## The branch and its commits

`slice-012e-inbox-sliks-status`, started on slice-012d's candidate `e30ac829`; first `681e4dd4` (plan: approved),
handed off on `slice-012e.reconciliation` at `8da74c59` (an exception, in `landing.md`). 62 commits from `e30ac829`: the
build (cl-vk7, `.implementation`, part 0 first), the checks (cl-rv1, `.verification`), the reconciliation (cl-albo1, its
last full one before cl-ops1 takes the build's on trial, msg 618), the contract as code and its step stub (`eef6f3ce`,
`fc32dc55`), and the guide's lines from slice-012d's retro carried (`dalbo.md`'s step 1, the README, AGENTS.md's step 0,
the brief).

## The checks

The candidate's (`candidate-ops1-32`): `ae4deda8`, tree `adbd3d00`, the head's own, exit 0, 23 tasks, 14 cached, 8 m 41 s
at load 10.5; unit 1931 and 1 expected fail, coverage 100%; property 76; integration 103; scenarios 1569 and 1 expected
fail (ALL-09c), 638 skipped; the secrets scan 835 files, 45 allowed, nothing to stop on. The reconciliation's last run
and the candidate's, once; no check at the hand-off head (devalbo's, an exception in `landing.md`). On the way,
SLIKS-01b passed or failed by chance on Evolu, the addressees' order unset, fixed as a rule (F1, `5719afb9`).

`pnpm outdated -r`: not recorded by this slice.

## The merge and the land

The candidate `ae4deda8`: `main` `b4a5e06f` with the head merged, `--no-ff` (`cand-012e-1`). Landed by fast-forward,
`b4a5e06f..ae4deda8` (`land-ops1-34`); no store migration. Set `landed-on-main` (`set-ops1-37`, signed cl-ops1); pushed
(`push-ops1-38`). Risk: low, cl-ops1's and mine.

## The slice's facts

From `store/slices/slice-012e/slice.log.jsonl` (UTC):

- 2026-12-15 13:25:37, `sliceAdded` by devalbo, under slice-012.
- 2026-12-21 02:18:52, owner set, noting "design approved by devalbo 2026-12-21, plan blob 907a8666, contract blob
  cda2973a; starts once slice-012d lands".
- 2026-12-21 13:15:32, started on its branch, `planned`; 13:16:19, `building`, "started on the slice-012d candidate,
  e30ac829; halves planning"; 13:16:52 to 13:16:55, the three parts added and their owners set.
- 2026-12-21 16:06:03, `landed-on-main`, by cl-ops1.

The three parts show no state, and the slice's note still reads "halves planning": cl-albo1's to give devalbo (cl-ops1
msg 212).

## What's left

- **Item 189,** `tx` refusing `nobody` beside another addressee: a part of slice-012f (cl-albo1 msg 619).
- **slice-012f:** the import of the boxes and the switch-over, after which the message reads stop refusing.
- **Item 101:** `status`' slices part, stubbed here; item 115, the agents known (`clanker-d-albo-1` beside `cl-albo1`).
- **The retro:** from each peer's note, `retro-notes/by-<agent>.md`, once each says Done.
