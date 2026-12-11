# slice-002a2's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- 2026-12-11, **archived:** `records` at `30cce69` into `main`, as `9fd902c`, then `main`'s three pointers to the guide's new place (`/dalbo`, the README, backlog item 19) as `8c71e38`, from a patch made against `main` (an exception, recorded in slice-002's `landing.md`), and pushed. Checked first: a trial merge, clean, the patch applied on it, the format check 162 files clean; on `main` after, `pnpm check` passed (7 tasks, 6 cached; format fresh, 162 files). No review (archiving needs none). Carried for slice-002a2: its validation, run by cl-rv1 for devalbo (`validation/`: the brief, the report, the run's log).
- 2026-12-11, **its closeout waits for slice-002a3** (devalbo, asked whether 002a2 closes on
  cl-rv1's hand run of its validation or after 002a3: "wait for 2a3"): 002a3's decision 4 stands,
  its ten validation steps become scenarios once 002a3 has landed on slice-002a and 002a2 has
  merged it; then its closeout. cl-rv1's three findings are fixed meanwhile.
- 2026-12-11, **archived:** `records` at `1706f35` (with `4a45158`) into `main`, as `cbd6e3e`, and pushed. On `main` after, `pnpm check` passed (7 tasks, 6 cached; format fresh, 163 files). No review (archiving needs none). Carried for slice-002a2: its closeout waiting for 002a3.
- 2026-12-11, **the validation's findings made:** at `f755c2b` "fix: the validation's findings, each
  store gap named with who copies it; the timings and record" (cl-vk7's report, msg 3, filed in
  `validation/fixes-cl-vk7.md`): step 5's words, cl-rv1's three findings, the verification
  record's step-6 rows and the Timings; `pnpm check --force` passed, dalbo 281 tests. Closeout held
  for slice-002a3.
