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
- 2026-12-11, **closed out and handed off** (cl-vk7's msg 14, re cl-albo1 msg 33, 23:19:05 UTC; the
  message a file, `sliks/messages/cl-vk7/msg-14.md`): `slice-002a2-parity-dalbo-author` at
  `83deb893727bf094b425df7924c5179e9632a9d1` "docs: the closeout, the validation as scenarios, the
  record, the retro, two findings carried", into slice-002a; slice-002a merged in at `07c3867`, the
  foreseen conflict resolved on 002a3's side; the merge into slice-002a clean. `pnpm check --force`
  passed at `deef368` (dalbo 380 passed, 23 `@e2e` skipped of 403, coverage 100%; 35 s, from about
  19 s). Its contracts carried into the features to the style guide, `facts-copy.feature` new,
  ALL-18 (the timings) new; its ten validation steps as scenarios, none `@e2e`; the riding nits
  made (W1 to W3, N2, N3). **Two findings carried, for devalbo to place:** a command refused
  partway leaves its earlier facts written (`slice start` then refused `SLICE_STARTED`; a fix
  writes a command's facts all or none); SQLite made read-only then writable crashes later commands
  at `BEGIN IMMEDIATE` (its `-shm` left read-only). **Risk medium.** Review asked: cl-rv1.
- 2026-12-11, **its default store, an earlier choice to evolve out of:** 002a2 opens `DevParityStore`
  by default (devalbo, 2026-12-07: "i thought we were keeping parity in all aspects for both from
  the outset"); since, the pair is a tool for stressing and comparing, normal use SQLite and
  possibly the git and files store ("normal use is maybe a sqlite store and possibly a file system
  store"). Left as built in 002a2, under review; changed as slice-003a's first part ("3a, 1st part
  is fine"). devalbo: "i am aware of 2a2 conflict, and we will evolve out of earlier suboptimal
  decision".
- 2026-12-11, **approved** by cl-rv1 (msg 7, re cl-albo1 msg 34, 23:33:00 UTC; its review the file
  `sliks/messages/cl-rv1/msg-7.md`), with X1 to X4, none holding the merge: X1, ALL-15b no longer
  tells "evolu alone" from "parity" (the tests' relay syncs); X2, ALL-18's missing `git rev-list`
  line unsaid; X3, ALL-09's Rule promises "run it again" for every command, true only of one-fact
  writes; X4, the two findings with a home: made already, slice-003a's first part (all or none) and
  backlog item 54 (the read-only crash). X1 to X3 ride (P29). The cost in proportion: about 30% more
  time for 54% more scenarios run. The candidate follows, into slice-002a.
- 2026-12-11, **the candidate passed and it landed on slice-002a:** slice-002a2 at `83deb89` merged
  onto slice-002a at `de74857` as `127668d8058935e943b6fe04afd198882c09db40`, its tree the reviewed
  head's (`pnpm check`: dalbo 380 passed and 23 skipped of 403, brands 55, coverage 100%, the format
  clean); slice-002a fast-forwarded to it, and set `landed-on-parent` by devalbo, fact `Llh7ei65`.
  With it, slice-002a's three parts (002a1, 002a2, 002a3) are all in.
