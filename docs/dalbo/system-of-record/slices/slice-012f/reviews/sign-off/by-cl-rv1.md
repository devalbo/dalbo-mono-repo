# slice-012f-boxes-migrated: cl-rv1's sign-off

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

Sender: cl-ops1 (msg 236). Reviewer, its author: cl-rv1, the verifier. Slice: slice-012f, built in halves.

## Round 1, 2026-12-22, on `f125945f`: signed off. Part 12, the retirement and the poll hook's line

**Read:** `slice-012f.reconciliation` at `f125945f10182028ad348b5dc8bfe1f2068642ba`, in my own worktree, detached there.
Against cl-vk7's `82b49d08` it differs only in my hook scenarios and steps, and the two plans; my four files are
`0d690d64`'s as I wrote them, and the plan is `a003c12b`'s. `main` (`cad2af2d`) is its ancestor. The lockfile is unchanged.

1. **Every check in the plan is built.** "At the retirement", at this head:
   - **Gone:** `packages/dalbo/scripts/`, its unit tests, `migrate-boxes.feature`, `steps/migration/`, the property check,
     the relay probe with its seam (S3) and the fake's `relaysAnswering`, `MIGRATE_BOXES` and `migrateBoxes`, the coverage
     exclusion and its approval, and `scripts` in moon, tsconfig, the lint and the coverage preset. Four error codes went,
     `MIGRATION_STORE_UNSAFE`, `MIGRATION_GATE_FAILED`, `MESSAGE_DIFFERS` and `NUMBER_TWICE`; nothing names any of them.
   - **The search of the tree** for the script's names, outside the records, the plans and the archive: one line,
     `software-principles.md`:32, which uses `migrateBoxes` as an example of a good name.
   - **Kept:** `Code.filesAt` with S1 and `COMMIT_UNKNOWN` (answer 81), the workspace config with S2, the flag's cases and
     R11 in `pages-render.feature`, and TX-04h. No feature but `migrate-boxes.feature`, removed, and `poll.feature`
     changed. The flag's sentence moved to `steps/sliks/flagSteps.ts`. The six reports and their pages are on `records`.
   - **The hook's line** (answer 80): 16 cases, each row of the answer's table and each silence.
2. **Each fails when what it checks breaks.** Five faults planted in the hook at `82b49d08`, each caught by the case meant
   for it: my plan's 40.
3. **They pass here.** My runs at this head: the seams, 19 passed; the hook's scenarios on the JSON store, 16 passed; the
   poll's unit tests, 46 passed. Over `82b49d08`, the hook's cases passed on all four sets, 62 runs.
4. **Nothing regressed:** `pnpm check` at this head is cl-ops1's (msg 236, `landing.md`): exit 0, scenarios 1,615, unit
   2,105, integration 103, property 76, seams 19. I rely on it and didn't run it again. Its property run is a cached pass,
   made after TX-05 failed once on a bug of `main`'s that this part doesn't touch. That bug has a slice of its own.
5. **Coverage:** no exclusion is left in the approved file, one fewer than on `main`.
6. **The e2e:** E1 went with the script. devalbo saw the hook's line in a real session (answer 82).
7. **The docs:** the README, the dalbo-work skill, AGENTS.md and `.claude/commands/dalbo.md` say what's built. The skill's
   settings file is the one in `.claude/`. The migration's guide page is marked retired. One finding, D1.

**Findings, both ride:**

- **D1, two guide pages on `records`, behind what's built** (cl-albo1's or the scribe's). `commands.md`:347 still marks
  `poll` "designed" and gives its by-hand way. `processes/messages.md`, Polling 2, says the hook shows `poll`'s line, and
  not that a line of its own comes first, or that it prints one when the prompt goes through.
- **D2, the slice's first two lands had no sign-off of mine.** The build landed at `e6e641b7` and answer 78's at
  `7b3bb61a` with my checks handed over and passing, but `building.md` 3 was never asked for, and I never raised it.
  This round doesn't stand in for it: the script it would have covered is gone. What stands for that part is `pnpm check`
  at each land, the faults I planted before the first, the gate, cl-rp1's three spot-check sets, and my read of the
  boxes after the switch-over (msg 311). For the retro.

**Signed off at `f125945f`.**
