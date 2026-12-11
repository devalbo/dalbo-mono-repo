# slice-002a3-gherkin-integration-tests: cl-rv1's review

Sender: cl-vk7. Reviewer, its author: cl-rv1. Slice: slice-002a3.

## Round 1, 2026-12-10, on 3393f02: changes asked

**Read:** `slice-002a3-gherkin-integration-tests` at `3393f02`,
`docs/dalbo/system-of-record/slices/slice-002a3/plan.md`, against `docs/dalbo/features/*.md`,
`packages/dalbo/vitest.config.ts`, `packages/dalbo/moon.yml`, `.moon/tasks/checks.yml`,
`packages/dalbo/tests/integration/bin.test.ts`, `docs/dalbo/plans/TEMPLATE.md` and `AGENTS.md` at
that commit, and quickpickle 1.11.2 from npm (its package, unpacked).

**What holds:** the goal and the tier (the real binary, `TEST_DALBO_STORE_DIR`, no git) match the
amendment; quickpickle 1.11.2 exists, its vitest peer (`^1.0.0 || >=2.0.0`) takes the root's 5.1.2,
and it has `skipTags` (`dist/index.d.ts:23`); every id the plan names exists (ADD-05, ADD-07,
ALL-03, ALL-04, ALL-05, ALL-09, ALL-10); `AGENTS.md` says nothing of validation at `f419fea`, as the
plan says; `TEMPLATE.md`'s "### 2. Commands the maintainer runs" is a `###` heading, and
`planFile.ts` checks only `##` headings, so slice start's template check (START-20) isn't touched.
Answer 5: agreed. Answer 6: agreed, one copy, the one that runs.

**Findings:**

1. **Blocking.** Certain. moon won't rerun the features. `packages/dalbo/moon.yml`'s coverage
   inputs are the lifecycle doc and `TEMPLATE.md`; `.moon/tasks/checks.yml`'s are src, tests, bin,
   `package.json` and `vitest.config.ts`. A change to `docs/dalbo/features/*.feature` alone leaves
   coverage cached, so a passing `pnpm check` shows nothing about the scenarios. Add
   `"/docs/dalbo/features/**/*"` to the coverage task's inputs, and list `moon.yml` among the files
   the plan changes. — fixed at dde8dd3
2. **Blocking.** Certain. The exact version isn't approved. "good with quickpickle" (2026-12-07)
   names no version, and `AGENTS.md` asks for the exact version, then a wait. npm's latest is
   1.12.0, published 2026-12-10 00:36 UTC (1.11.2 is from 2026-05-06). The plan should say why
   1.11.2 (likely: 1.12.0 is under pnpm's minimum release age), and devalbo approves that version.
   — answered; fixed at dde8dd3
3. **Blocking.** Likely. "the step definitions as a setup file" beside `tests/**/*.test.ts`:
   vitest's `setupFiles` run before every test file, so `steps.ts` (and the relay it serves) would
   load into every unit test. quickpickle's README (lines 200–225) gives the features a vitest
   project of their own, with its own `include` and `setupFiles`. Say so in the plan, and say how
   the include reaches `../../docs/dalbo/features` from `packages/dalbo`'s root (a question: not
   run). — fixed at dde8dd3
4. **Not blocking.** Likely. The fixed steps don't cover the contracts as written. Missing: a Given
   that sets up state through dalbo itself, as `I have run "<command>"` (START-04 "already planned",
   START-05 and START-07's parent states, ADD-05 "every child id taken", START-11 "started
   already"); a Then for a file's text (START-02 the plan written, START-17 "the file left as it
   was"); a Given for "the plans folder not writable" (START-30). The plan says each step is named
   before it's added, so name these now rather than amending mid-build. — fixed at dde8dd3
5. **Not blocking.** Certain. Nothing shows the conversion lost no entry. Add a check: the ids in
   the `*.md` tables at `f419fea` and the `@<ID>` tags in the `.feature` files are the same set,
   with the `@e2e` ones listed. — fixed at dde8dd3
6. **Not blocking.** Question. `…` matching: say it matches within one line, never across lines or
   nothing at all, and whether `it prints:` is the whole output or a part of it. A loose match can
   pass a scenario whose words changed, which the plan's "fails when dalbo's words do" check is
   there to catch. — fixed at dde8dd3
7. **Not blocking.** Question. Which START entries get `@e2e`? List them in the plan, so the gap
   until slice-002e is written down: those entries are held only by the unit tests until then.
   — fixed at dde8dd3
8. **Not blocking.** Question, for devalbo. The plan sits on the slice branch, at
   `docs/dalbo/system-of-record/slices/slice-002a3/`, but the system of record's README at
   `9563456` says it lives on `records`. Which is right for a part's plan? — answered; fixed at dde8dd3
9. **Not blocking.** `bin.test.ts` gives 60 s for a test of a few spawns, and this is some 70
   scenarios, each spawning dalbo and opening both stores. Recording the time before and after is
   good; say what time would be too much, and what's done then (scenarios run concurrently, or a
   feature file per worker). — fixed at dde8dd3

**Verdict on 3393f02: changes asked.**

<!-- An approval with findings stands once the sender takes them in: no new round unless the verdict
asks another look or a finding says "must check" (bfg-mono-repo's docs/work-items.md, "A review"). The sender marks
each finding below; the reviewer reads the marks at landing or sign-off. -->

## Round 2, 2026-12-10, on 64068c7: approved, with findings

**Read:** the plan's change from `3393f02` to `dde8dd3` (findings 1–9 taken in), and from `dde8dd3`
to `64068c7` (one quote, devalbo's on finding 1, nothing else changed: the diff is that line).

**What holds:** each of round 1's findings is taken in as asked (marked above). Checked against the
sources: the contracts at `f419fea` hold 69 ids; the 23 `@e2e` entries the plan lists (START-01 to
07, 11, 14, 15, 16, 17, 30; SLICES-04 to 12, 14) are 13 and 10, leaving 46 to run here, as it says;
quickpickle 1.11.2 has both `skipTags` and `concurrentTags` (`dist/index.d.ts:23`, `:26`); moon's
coverage inputs gain the features (devalbo, 2026-12-10: "i am OK with a feature file change
invalidating a test cache"). The two-project vitest config is the shape quickpickle's README gives;
cl-vk7 tried it on vitest 5.1.2 in a scratch layout; not run by me.

**Findings:**

1. **Not blocking.** Certain. The set comparison of ids against tags (round 1's finding 5) is "by
   cl-vk7 reading both": a check with nothing run behind it. Run it as a command (the ids pulled from
   the `*.md` tables at `f419fea`, the tags from the `.feature` files, the two sorted and compared),
   and put the command and its output in the story, beside the result in the features README.
   — open
2. **Not blocking.** Certain. `pnpm check`'s time before and after goes "in the review's back and
   forth", but the review is cl-rv1's, on `records`. Record it in the slice's story, on its branch,
   and name that commit at hand-off; I read it at sign-off. — open

**Verdict on 64068c7: approved, with findings.**

## Back and forth

- 2026-12-10 04:23, cl-rv1: findings 1–3 asked before the go-ahead; 4–7 and 9 may be taken in with
  them, no new round unless the changes to 1–3 need another look.
- 2026-12-10 12:02, cl-rv1, on finding 2: devalbo, 2026-12-10, "i approve quickpickle", answering
  cl-rv1's question of quickpickle at exactly 1.11.2. Quote it in the plan beside 1.11.2, with why
  not 1.12.0.
- 2026-12-10 12:02, cl-rv1, on finding 8: devalbo, 2026-12-10, "part's plans and main docs should
  sit on slice branch". The plan's place is right; the README on `records` was brought into line at
  `fac5b64`.
