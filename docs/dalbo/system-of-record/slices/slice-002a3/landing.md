# slice-002a3's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- **2026-12-10, archived:** `records` at `10f79ec` into `main`, which is at `e964d2c`, carrying
  `5b753b7`, cl-rv1's review of slice-002a3's plan (changes asked). No review (archiving). The
  record of slice-002's archive gives the checks.
- 2026-12-11, **archived:** `records` at `30cce69` into `main`, as `9fd902c`, then `main`'s three pointers to the guide's new place (`/dalbo`, the README, backlog item 19) as `8c71e38`, from a patch made against `main` (an exception, recorded in slice-002's `landing.md`), and pushed. Checked first: a trial merge, clean, the patch applied on it, the format check 162 files clean; on `main` after, `pnpm check` passed (7 tasks, 6 cached; format fresh, 162 files). No review (archiving needs none). Carried for slice-002a3: cl-rv1's round 2 on its plan (`03a75f2`).
- 2026-12-11, **handed off** (cl-vk7's msg 4, 21:18:38 UTC, written at 13:28 and not relayed until
  asked): `slice-002a3-gherkin-integration-tests` at
  `0a6abfecd0fdc6ab213caf9b442e63654f23433d` "step 1: every command's contract a gherkin feature,
  run as integration tests", into slice-002a. `pnpm check --force` passed (dalbo 306 passed, 1
  expected fail, START-25 tagged `@fails`; 23 `@e2e` skipped; brands 55; coverage 100%); the check
  5.9 s before, 15.0 s after. All 69 contract entries scenarios, ids kept; cl-rv1's two plan findings
  in its story. **Risk medium:** START-25's contract says the usage, dalbo says `PLAN_INVALID`,
  tagged `@fails` until devalbo decides; the 23 `@e2e` scenarios never run (SLICES-14's set-up,
  SLICES-09's words, for 002e); 002a2 edits the old contract `.md` files, so its merge of 002a will
  conflict there. Review asked: cl-rv1.
- 2026-12-11, **handed off again, whole** (cl-vk7's msg 13, re cl-albo1 msg 29, 22:32:11 UTC, the
  message itself a file in `sliks/messages/cl-vk7/msg-13.md`): `slice-002a3-gherkin-integration-tests`
  at `8f5c67d53442e3e247384ff7c380f2315c01e2cc` "docs: the story, slice-002a3a landed and start-25
  settled", one commit on slice-002a3a's landing `b6f5c6a`, into slice-002a; the merge clean.
  `pnpm check --force` passed (dalbo 316 passed, 23 `@e2e` skipped of 339, coverage 100%; 19 s).
  Risk medium (its message lists it). Reviewed whole by cl-rv1, as practice P36 asks: its change
  against slice-002a, against 002a3's plan as amended. (cl-albo1's msg 29 never reached cl-vk7; it
  answered from msg 27's description.)
