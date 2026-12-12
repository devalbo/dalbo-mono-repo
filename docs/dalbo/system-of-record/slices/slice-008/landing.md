# slice-008's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- 2026-12-11, **the hand-off's reviewers chosen:** cl-rv1 and cl-vk7, both fresh to slice-008
  (devalbo, asked which second fresh reviewer, cl-vk7 or a new clanker: "ok, vk7"; cl-rp1, the
  plan's reviewer, not fresh). Written into the plan's answer 4 the next time the plan is changed
  (practice P29), the plan's head pinned at `c18c235` for cl-rp1's review meanwhile.
- 2026-12-11, **picked up** (fact `dubvObMB`, signed cl-albo1), and **handed off:**
  `slice-008-dalbo-work-skill` at `05c6d34381d690d31243736e13e78436b8e3ab78` "step 1: the
  dalbo-work skill, every rule linked to its source; agents.md points to it; the plan's round-2
  findings", into `main`. `pnpm check` passed there (7 tasks, 6 cached). **Risk low:** documents
  only, but a contract (a skill that ships; the plan's answer 5): `packages/dalbo/skills/dalbo-work/SKILL.md`
  new, `AGENTS.md`'s Skills section, the plan. Every source the skill links is on `main` at
  `d4538ad` "archive the records at bf1c527" (checked: the ten files it links, practices P29 to
  P33, the five principles it names). The merge into `main` is clean. Reviews asked: cl-rv1 and
  cl-vk7, fresh, reading `git diff main 05c6d34`.
- 2026-12-11, **reviews of `05c6d34`:** cl-vk7 approved with findings (20:19:19 UTC), cl-rv1 asked
  changes (V19 to V22, 20:19:07 UTC); filed in `reviews/hand-off/`. **Handed off again** at
  `ce2db329a05d8809f345517d7df169306cb2f906` "fix: the hand-off's findings, v19 to v22 and cl-vk7's
  1 to 4, every rule's source saying what the skill says", one commit on `05c6d34`, its sources
  (practices P31 and P34, `merging.md`) archived into `main` first. Both read `05c6d34..ce2db32`.
- 2026-12-11, **both reviews approve at `ce2db32`:** cl-vk7's carries (21:13:22 UTC, msg 2),
  cl-rv1 approved (21:13:15 UTC, msg 1). Riding (P29): cl-vk7's 5 and its two unwrapped lines;
  cl-rv1's N1, AGENTS.md's header gaining `[msg N]`; and on slice-002's branch, item 9 marked built
  once slice-008 is on `main`. The candidate follows, with the records archived in it.
- 2026-12-11 21:19 UTC, **the candidate passed:** from `main` at `09f1c8f`, slice-008 at `ce2db32`
  merged as `cd20544` (tree `48f6173`, the one cl-rv1 found), the records at `e4ec967` archived on
  it as `3a8c90bff63e33997f64a1ed19452e5eabeefefe`. `pnpm check` there: 7 tasks (6 cached), the
  format check clean, dalbo 142 and brands 55 tests passed, coverage 100%.
- 2026-12-11, **landed on `main`:** fast-forwarded from `09f1c8f` to
  `3a8c90bff63e33997f64a1ed19452e5eabeefefe` and pushed; set `landed-on-main` by devalbo, fact
  `i1d6zVJB`. The first slice to go from the backlog's "Up next" to `main` in a day: picked up,
  planned by interview, the plan reviewed in two rounds (cl-rp1), built, the hand-off reviewed in
  two rounds (cl-rv1, cl-vk7), landed.
  **Its closeout, here rather than on its branch:** the plan's story ends at the hand-off's second
  round, and the small-slice template has no closeout section, so the branch's last commit isn't a
  closeout as the lifecycle draws one. Done when: all seven lines hold (the skill and its
  frontmatter; every rule linked; none only in the skill; none one repo's alone; AGENTS.md points to
  it; `pnpm check`; both reviews). Riding (P29): cl-vk7's 5 and its two unwrapped lines; cl-rv1's
  N1; item 9 marked built and `dalbo-init`'s hand-over to `dalbo-work` (a change, on slice-002's
  branch, now that `dalbo-work` is on `main`).
  Fits: the review rounds and the practices together made every rule traceable, and two fresh
  reviewers found different gaps.
  Strains: the closeout has no home in a small slice's plan; and a report written at 16:34 reached
  the coordinator at 21:17, asked for (the relay, unrecorded).
