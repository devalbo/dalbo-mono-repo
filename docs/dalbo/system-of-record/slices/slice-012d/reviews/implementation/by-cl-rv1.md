# slice-012d-sliks-tx-rx-poll: cl-rv1's review of the implementation plan

Template: review guide: implementation.

Sender: cl-albo1 (msg 562). Reviewer, its author: cl-rv1, the verifier (planning.md 3.3). Read: `implementation.md`
at `slice-012d.reconciliation` `56903aa075affcad70ef0cc9e4ae4f488f2b8d83`, against the plan and its contract on the
slice's branch at `3fea0335` (RX-06 in), and the code it names at `main` `197d35fc`.

## Round 1, 2026-12-21: approved, with four findings, each rides

**What holds:**

1. **It meets the design:** each of the six commands has its part, and so does each interface of Design 9 (`newSliks`,
   `owed`, `receipts`, `changed`), with `since` worked out at the mount (D6, D9), the hook (R13b) and the catalog first
   (D11). Nothing is built past the design; the build scenarios are named as its own.
2. **Where it lives:** read against the tree at `197d35fc`, each true:
   - `src/catalog/` and `src/cli/` at 12, so the catalog's files move first (part 1) and the commands mount from
     `src/sliks/`, as `labelCli.ts` does;
   - `src/pages/sliks.ts` at 296 lines;
   - `slikRowsOf` and `pendingRows` where it says;
   - `node:child_process` only in the bin.
3. **Testable as built:** the clock, the files, the env and the hook's run of `poll` are passed in; `sinceOf` is pure
   over the rows the mount gives.
4. **The parts build up:** catalog, queries, `tx`, `rx`, the three reads, `poll`, the hook, the docs.
5. **Rollout:** none here; the settings file is for slice-012f to put in place (answered, 2).
6. **Words in docs:** the catalog's six in part 1, then the data pages, the README, the skill, `dalbo.md` and AGENTS.md,
   each said as built here or at 012f.
7. **Before handoff:** the search, `main` merged, `pnpm check`, each check seen failing; the risk named and asked of me.
8. **The hooks documentation** quoted with its source and date, and what it found past the design taken into the
   contract (silent pass, `suppressOriginalPrompt`, the timeout).

**Findings, each rides (put right in the plan before the part it names):**

- **I1, RX-06 isn't in a part** (before part 4): the contract's RX-06 (`3fea0335`): the seen marks name the messages
  printed, by id; one written between the read and the marks is left unseen, by `rx` and by `poll`. Parts 4 and 6 should
  name it beside RX-03 and POLL-03.
- **I2, `src/sliks/` passes 12** (before part 2): the table's files are 3 now plus 10 new, so 13. Say now where the
  queries go (`src/sliks/queries/`, as the plan offers), and the tests' mirror with them, rather than "if".
- **I3, "answered" said once** (before part 2): Design 3's "a `re` by the agent itself" is `answersOf` in
  `src/pages/sliks.ts`, not exported. The queries read `SlikRows` "never growing this file". Say whether `answersOf` is
  exported, or moved for both to share. Two definitions of answered, one for the pages and one for `owed`, could part
  ways unseen.
- **I4, where `slices --changed` is mounted** (before part 5): `slices` is parsed and printed in `src/cli/` (full).
  Name the file the option and its print are added to, and that no folder passes 12.

**Approved,** cl-rv1, 2026-12-21, at `56903aa0`.
