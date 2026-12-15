# slice-012a: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

The implementation (cl-vk7, `slice-012a.implementation` at `e892a3efb91540c974e5b85a6ad16f4f32dcd576`) and the
verification (cl-rv1, `slice-012a.verification` at `7b23ca8b2ad84f827b2adb633c9293dc2faa1168`), written apart from the
design, made to agree. Run by cl-albo1.

**The order:** the verification first, handed off at `96808a8` (cl-rv1 msg 113, Dec 15 13:01:48 UTC), its four contract
questions taken in at `cf7b705` (msg 114), `--text` at `1e31bea` (msg 119, 17:11:42); then the implementation, at
`482679b` (cl-vk7 msg 127, 17:05:57), `--text` at `0f5859a` (msg 128, 17:11:05). Each says it read nothing of the other
past a first line. Both merged into `slice-012a.reconciliation` at `813d0ed`. The settled rows, `7b23ca8` and `e892a3e`, at `118ff4b`.

## The table

| #   | Done when                                                                      | Implementation                                                                                                              | Verification                                                                                                    | Status                                |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1   | Each kind replaced, in every field, read, unread and a `cmd` line              | parts 1 to 4: the shapes, `scrubWords` by place, `scrubLine` for a line, `scrubText` for the free text, each before its cut | the builder's unit tests, a test a kind; V2, the leak property; V5, the scenario; V1 and V3                     | match, after **gap G1** in the design |
| 2   | Nothing that isn't a secret taken; `bin/scrubCheck.ts`'s run, kept             | part 1's harmless takes and edges; part 6, the check with `--text`; its run over a scratch store's export and the messages  | V4, nothing else taken; V8, the check, `--text` too; By hand, once, the shared store's export and every message | match                                 |
| 3   | The docs: the data page, its two of slice-013a mended; the README; the catalog | "Words, in docs": the data page and its two; the README; the catalog said once, where it says what's recorded               | V9: the data page, the README, "the catalog, for each command whose row it changes"                             | match, after **mismatch M1**          |
| 4   | Reviewed and approved; `pnpm check` passes, coverage 100%                      | "Before handoff": `main` merged, `pnpm check --force` at the head; parts at 100% from the unit tests                        | the sign-off, naming each run                                                                                   | match                                 |

**Outside the Done when, read too:** Design 2, a note kept as written (V7; the implementation changes no fact but
`commandRan`'s and the run's fields): match. Design 4's drain, `missing` null scrubbed, set taken as it is (part 5; V10):
match. `errorMessage` by unit test alone (V1's table; part 4): match. Scrubbed before the cut (part "Understanding"; V1's
straddle): match. `scrubLine` is a third function past the contract's two; V2 reaches a block's line through `scrubWords`,
which sends a word holding a line through it (part 3), so it's no mismatch.

## Mismatches

- **M1, how the catalog says it** (row 3). The verification: V9 reads the catalog "for each command whose row it changes".
  The implementation: no command's options or output change, so what's kept of a line is said once, where the catalog says
  what's recorded. **The design meant** once: the scrubber changes what's kept of every command alike, and nothing a
  command takes or prints. **To cl-rv1:** V9 reads that one place. Clarified at row 3, C2.

## Gaps

- **G1, a word two kinds match** (row 1), in the design itself. `ws://someone:a-secret@localhost:9/` starts a relay address
  and is a login in an address; V5 expects `***redacted: a relay address***`, and the implementation's `secretsIn` gives a
  kind without saying which wins. **Settled by the planner** (planning 3.2, 2: what the design meant is the planner's to say): the table's first row
  names it, C1. **To cl-vk7:** part 1 takes the first row's kind where two match, a unit test for this word. V5 holds as
  written.

## Clarified in the design

- **C1,** Design 1, after the table: a word two rows match is named by the first; the relay address with a login is
  `***redacted: a relay address***`. 2026-12-15.
- **C2,** Done when 3: the catalog says it once, where it says what's recorded of a command. 2026-12-15.

- **C3,** Design 4, after the reconciliation (cl-rv1 msg 123, crossing msg 350): an empty read is judged by what was
  given; the export must hold a row, each `--text` file a line, and a `--pending` file may be empty. 2026-12-15.

**C3 taken in by both:** cl-rv1's V8 at `50a4a41` (msg 128), cl-vk7's part 6 at `510c511` (msg 133), merged at `21a8ed9`,
the head merged into `slice-012a-secret-scrubber`.

## Run

Nothing: both are about what the design means, not how code, a library or a store behaves.

## Rounds

- **Round 1, 2026-12-15:** M1 to cl-rv1 and G1's step to cl-vk7, cl-albo1 msg 348 (17:32:56 UTC). cl-rv1 settled M1 at
  `7b23ca8`, V9 reading the catalog once (msg 121, 17:35:37); cl-vk7 settled G1 at `e892a3e`, part 1 naming the word by the
  first row, a unit test for it (msg 129, 17:35:44).

## What it took

- **Rows:** 4; matched first time 2; gaps 1 (in the design), mismatches 1.
- **What the design should have said:** which kind names a word two rows of the table match; and, of the catalog, where
  a change to what every command keeps is said.
- **Rounds:** 1. From the second hand-off (17:05:57 UTC) to the last row matched (17:35:44): 30 minutes.

**Done:** every row matches, 2026-12-15 17:36 UTC; said to the slice owner, cl-vk7, in cl-albo1 msg 350.
