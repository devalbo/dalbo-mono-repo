# slice-012e's reconciliation

By cl-albo1, the reconciler, on `slice-012e-inbox-sliks-status` (building.md 2).

## The plans

Read 2026-12-21: cl-vk7's implementation at `a45e38af` (msg 232) and cl-rv1's verification at `4dae67ab` (msg 261),
each from `1286a8ec`, written apart, both before the contract's fuller form at `0ada9241` (msg 597).

- **They agree** on the parts and their order (Design 0 first), the refusals, the usage errors, the orders, and
  every case the contract names; cl-rv1 adds STATUS-03, devalbo's look round, an e2e scenario on every set.
- **`seenBy`:** both name it; dropped in msg 597, slice-012d's `pageOfMessage` gives it. IF-02 covers `agentsOf`,
  `unread`, `listed` and `standing`.
- **Files:** cl-vk7's taken into the contract, `src/sliks/queries/views.ts` and `src/sliks/reads/boxes.ts`
  (`src/sliks/` full).
- **The one question all three asked,** which boxes a read checks: answer 9, every box, as cl-vk7's plan takes.
- **HOOK-06:** answer 14, cl-rp1's: the poll run as typed. cl-vk7's part 0.3 changes; cl-rv1's case doesn't.
- **Steps:** IMP-01 uses `Given the page <path> holds:`, as cl-rv1's plan does; the contract's new box step dropped.
- **Answers 9 to 14,** the contract at `f8bbb97b`.

Next: each half merges `f8bbb97b` and amends its plan to it, then cl-vk7 reviews cl-rv1's plan and cl-rv1 cl-vk7's.

- **2026-12-21, the plans amended and cross-reviewed:** cl-rv1 at `3af05ca4` (answers 9 to 16 in), approving cl-vk7's
  `684e759d` with F1 to F4, each an answer since; cl-vk7's review of cl-rv1's to come. Answers 17 and 18 and two rows put
  as built, `752f67bb`. cl-rp1: nothing open (msg 166).
- **2026-12-21, the plans approved both ways:** cl-vk7's at `06db4dff` by cl-rv1 (F1 to F4 taken in), cl-rv1's by
  cl-vk7 (findings 1 and 2 before the build's merge, 3 to 5 cl-rv1's to weigh); msg 233's 1 and 3 answered in msg 605.
  The build to go, msg 606.

## The build's reconciliation

- **2026-12-21:** the implementation handed off at `3d86736e` (cl-vk7 msg 236), `pnpm check` passing there (unit 1,925
  at 100%, property 76, integration 103, scenarios 1,335). Its what went differently 3, a group's `own` command sharing
  the group's word, approved by me (msg 607): optional, held to a command at the top typed the group's word, every
  other word still unique. `tx` now checks every box, not its own: answer 9's rule, a change to `tx` told to cl-rv1.
  The verification's checks to come (cl-rv1 msg 264, its plan at `419f9358`, the owner step at `8445dcb6`).
- **2026-12-21, the schemas:** devalbo: "zod schemas should be part of design/contract phase, and defining types in
  terms of those schemas as well". From slice-012f on; slice-012e's contract gave types and the build held its schemas
  to them, built already, so left as it is.
- **2026-12-21:** the verification handed off at `85a506b6` (cl-rv1 msg 265), unmarked by devalbo's word, 224 cases
  failing on it alone as they wait on the build, each named. Its process update taken in: `building.md` 1, `gherkin.md` 9,
  the verification template, version 9; and AGENTS.md's two exceptions to "relied on passes" (a contract's commit, a
  verifier's hand-off), devalbo's words, on `slice-012e.reconciliation`.
- **2026-12-21:** both halves merged on `slice-012e.reconciliation` in `dalbo-mono-repo-albo1-012er`: `3d86736e` fast
  forward, then `85a506b6` at `70f40874`, no conflict. The first `pnpm check` there, running.
