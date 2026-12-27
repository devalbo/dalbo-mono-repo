# For slice-031a's landing: the guide's words

By cl-albo1, 2026-12-23, from cl-rv1's msg 364. **Written in 2026-12-23,** right after slice-031a landed at `956e2367`.

- [x] **`docs/guide/gherkin.md`, rule 9,** in place of its lines on `@fails`: "**No scenario is marked as expected to fail** (devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures"): `pnpm check` refuses `@fails`, `@fails-…` and `@expect:…`, run or not. A fault known and not mended is a backlog item, its scenario written with its fix. A verifier's checks fail unmarked". That rule's last line, and the one at line 88: "`@e2e`" alone. The example at line 131: `@START-25`, with no `@fails`.
- [x] **`docs/guide/processes/building.md`,** after "one that still fails is named, with why": "never marked as expected to fail: the check refuses it (slice-031a)."
- [x] **`docs/guide/processes/merging.md`, line 219:** "each passed and skipped", for "each passed, expected to fail and skipped".
- [x] **`docs/guide/commands.md`, `STORE_WRITE_FAILED`:** "**A read too, for SQLite:** its file, its `-wal`, its `-shm` or its folder not writable, named, refused before SQLite opens it (slice-031a)."
- [x] **The verification template,** rule 9: its words on `@fails`, the same way.
- [x] **The backlog:** items 54, 171 and 219 closed.

- [x] **slice-031b, cl-albo1:** `docs/guide/test-design.md`, the integration row: `packages/store-tests` beside `tests/integration/`, once `dalbo-store-tests` is on `main` (devalbo, 2026-12-23).
- [x] **slice-031b, cl-albo1:** `docs/guide/style-guide.md`: what `pnpm check` runs has `:seams` and `:package-rules` too; and "Fences, by folder", from cl-vk7/328's table (`@evolu/*` in `packages/store-evolu/src/`; `node:sqlite` in `packages/store-sqlite/src/sqliteFile.ts`; `node:*` in six of dalbo's `facts/layout/`, three of `store-sqlite`, four of `store-evolu/src/node/`, and none in `dalbo-facts` or `dalbo-store-json`; `v1/` as it was; `createdAt` and `updatedAt` in `packages/store-evolu/src/`).
- [x] **slice-031b, cl-albo1:** `docs/guide/processes/getting-started.md`, the three lines that name `src/facts/evolu*.ts` or `src/facts/kinds/brands.ts`: the packages' paths.

slice-031b's three written in 2026-12-23, right after it landed at `787e31c3`, from the config as landed.

- [x] **AGENTS.md, on `main`, with the next change to it, cl-albo1:** under "Ask before adding or upgrading a dependency": "**and a reviewer who isn't its builder approves each one a slice adds, one between our own packages too** (devalbo, 2026-12-23: "dependencies added should be approved by someone other than builder as well")".
- [x] **slice-031f, cl-albo1** (2026-12-23, for its land)**:** `docs/guide/gherkin.md`'s rule 9 and its examples, and `test-design.md`'s tags, from its contract.
- [x] **AGENTS.md, on `main`, with the same change, cl-albo1** (landed with slice-031e)**:** under "The maintainer runs every dalbo write": "**or cl-albo1 runs it, asked in words by a message, once devalbo has seen its plan and said go: the guide's `processes/messages.md`, "Something to be run"** (devalbo, 2026-12-23: "after i take a look at your plan for running them")". And the same in `.claude/commands/dalbo.md`, point 2.

## slice-031d: the guide's words, once it lands

By cl-albo1, 2026-12-23, from cl-vk7/358 and cl-ops1/319. **Written in 2026-12-23,** right after it landed at `415819e9`.

- [x] **`processes/merging.md`:** `pnpm check:whole` for `pnpm check` in the diagram's step 3, the hand-off's 1 and 2, "is run once, by whoever hands off", the candidate's check, the secrets scan before its push, and "every commit on that line is one … passed at". "It fails `pnpm check`, not a reader" stays.
- [x] **`processes/merging.md`, the candidate's check, added:** "**It's run again only where the candidate's tree isn't the one that passed** (slice-031d, Design 4). A tree that differs in the slice's plan alone is the same one, and `landing.md` says so, with the diff's file names." And: "The scenarios are counted by set from a whole run, the only one that has all four."
- [x] **`processes/building.md`:** `pnpm check:whole` in "A full check needs its worktree left alone", in section 2's step 2 and the check on the reconciliation branch, and in "the reconciler commits, asks, and runs". A half's own, before it's joined, stays `pnpm check`.
- [x] **`processes/dailies.md`:** part 1, `pnpm check:whole`; part 12, the scenarios' count from `scenarios-whole-tests.json`; part 15, "from a whole run alone, since an ordinary one has cached tasks, whose times say nothing".
- [x] **`check-estimates/README.md`:** `full-check` is `pnpm check:whole` at a head that's relied on.
- [x] **`gherkin.md`, `@store-setup:…`:** "only where it needs certain stores. Left out, it runs on all the stores together in an ordinary check, and on every set in a whole one; `@store-setup:each` runs it on each alone in both. **A tag that narrows takes a check away: look at which sets it drops first.**"
- [x] **`test-design.md`, the `store-setup` row:** the same, and `each` in its examples.
- [x] AGENTS.md's line on who approves a dependency: in slice-031d's branch already.

## slice-031e: the guide's words, once it lands

By cl-albo1, 2026-12-23, from cl-rv1/426. **In the guide since 2026-12-23, once it was on `main` at `33f9c8d3`,** with a line of `dalbosAtOnce`. `processes/dailies.md` and `run-parts.py` are cl-ops1's, by the contract.

- [x] **`test-design.md`, "In use":** stress goes from _Agreed_ to _In use_; "_Agreed: slice-031e._" comes off the daily's line, and it gains: "**Stress runs last in `pnpm daily`, and by itself:** beside the scenarios its tries would be slowed past their bounds."
- [x] **`test-design.md`, stress, how it's run:** "`pnpm stress` runs every case on every store set; `pnpm stress <file>` one file's; `pnpm stress --tagsFilter test-id:STRESS-04` one case; `--project stress-on-evolu-store` one store set; `pnpm stress:list` names each case, its tries and what they rule out, and runs none. A failure prints the line that runs it again, its seed in it. **Leave the machine to it:** a heavy run beside it spoils its times and may fail a case."
- [x] **`processes/building.md`, a full check needs its worktree left alone:** `pnpm daily` and `pnpm stress` with it, and the machine left quiet too.
- [x] **`check-estimates/README.md`:** `daily` is `pnpm daily`, and `stress` `pnpm stress`, "once slice-031e has built it" off both. The first times: 24 m 33 s for the daily, 13 m 3 s of it stress.

## slice-038a: the guide's words, once it lands

By cl-albo1, 2026-12-23. **Held here till it's on `main`,** since the command is `check:whole` till then.

- [ ] **`check:whole` becomes `check:all`** in `processes/building.md`, `processes/merging.md` and `check-estimates/README.md`. `processes/dailies.md` is cl-ops1's; each `by-cl-*.md` and what's past stay as they are.
- [ ] **`processes/merging.md`, the reviewer:** "**A line gone from `dev-checks.json` is asked about by name:** a package has lost a check."
- [ ] **`AGENTS.md`, on `main`, with the next change to it, cl-albo1:** "**No limit on the machine, and no rule for how to behave, without its reason beside it; asked for one that has none, ask why** (devalbo, 2026-12-23: "i don't want clankers to manage machine limits or prescribe behavior without real reasoning"; the software principles, 18)."
