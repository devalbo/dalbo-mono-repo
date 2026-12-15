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

## The build and the checks, brought together (building 2)

The build (cl-vk7, `slice-012a.implementation` at `9c89e9055c4ec5ff53b6fc19d6e9f30e74a3fbae`, msg 142) and the checks
(cl-rv1, `slice-012a.verification` at `551522d`, msgs 150 and 152), merged into `slice-012a.reconciliation` at `5e1a449`,
cleanly: the four steps files' move (`1c6fb42`) and `readerFollowsOptique.test.ts`, the one file both changed, came in
without a conflict. Run by cl-albo1, 2026-12-15.

**`pnpm check --force` at `5e1a449`:** exit 0, 16 tasks, 4 min 48 s (20:15:04 to 20:19:53 UTC), its log in
cl-albo1's scratch folder. Unit 1379 and 1 expected fail, coverage 100% (statements 5471/5471, branches 2700/2700);
property 32 of 32 (V2, V4); scenarios 453 passed, 1 expected fail, 230 skipped (USAGE-05, USAGE-06, CMD-08 among them);
integration 110 of 110, 22 files (V1, V3, V7, V8, V10, R10, V5b at 1,000). The two reds of cl-vk7's own run, R10 and V5b,
came in with cl-rv1's checks, as planned.

| #   | Done when                                                         | Built                                                                        | Checked, and what came back                                                                                 | Status |
| --- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Each kind replaced, in every field, read, unread and a `cmd` line | parts 1 to 5, Design 1 as amended through A4 and C11                         | unit, a test a kind; V2 32 of 32; V5, V6 (USAGE-05, 06, CMD-08); V1, V3, V10: all pass                      | match  |
| 2   | Nothing that isn't a secret taken; `bin/scrubCheck.ts`'s run kept | part 6, the check with `--text`; C3's empty reads                            | V4 passes; V8's three pass. The run over the shared store's export and the messages: to come                | open   |
| 3   | The docs: the data page, the README, the catalog                  | the README at `cf8ead6`; the data page and catalog on `records`, uncommitted | read against Design 1 as amended: A1 to A4, C7, C9, C10 in the data page; `COMMAND_TOO_LONG` in the catalog | match  |
| 4   | Reviewed and approved; `pnpm check` passes, coverage 100%         | the hand-off at `9c89e90`                                                    | `pnpm check --force` above; the sign-off is cl-rv1's, next                                                  | open   |

**Done when 2's run by hand** (the verification's "By hand, once"): `bin/scrubCheck.ts` over an export of the shared store
that devalbo gives, and every `by-*/msg-*.md` on `records` by `--text`, its output kept in the verification record. cl-rv1's,
at the sign-off; the export is devalbo's write.

**Nothing went back:** no code to the builder, no check to the verifier, no wording fixed here.

**What it took:** one merge each way and one full run; nothing mismatched. Every mismatch found during the build had
already been settled into the design as it was found (A1 to A4, C4 to C11), through cl-rv1's msgs 133 to 152 and cl-vk7's
135 to 142, between 18:37 and 20:15 UTC.

**`main` merged in after slice-017 landed** (`26de0fb`, merged at `2465731`), cleanly, and `tests/integration`'s row
in `folder-sizes.approved.json` lowered from 22 to 20 (`07697d0`), the shrink kept, as cl-rp1's finding 6 on slice-017
asked of whichever landed second. `sizes` before the row: "1 shrunk, of 63 folders", that one alone. **`pnpm check --force`
at `07697d0`:** exit 0, 22 tasks, 4 min 30 s (20:21:25 to 20:25:55 UTC): `sizes` "63 folders, none past its package's
limit but the 9 listed"; `limits` passing; unit 1379 and 1 expected fail, coverage 100% (5471/5471); property 32;
scenarios 453, 1 expected fail, 230 skipped; integration 110 of 110; `packages/limits` 49. Past it, this paragraph
alone.

## Taken back at the landing: A5 and A6, brought together

cl-rp1's landing review found a secret kept after `--owner` in a command dalbo couldn't read (its finding 1), and
`PGPASSWORD=` kept (its question 2); devalbo had both reworked into the slice, A5 and A6 (`cf964c4`). The build (cl-vk7,
`9f49c2f`, msg 145) and the checks (cl-rv1, `69ef871`, msg 157) merged at `9f0d69f` and `234a51c`, cleanly; C12, a value
A5 keeps judged by shape too, at `a35a3b8`.

**`pnpm check --force` at `a35a3b8`:** exit 0, 22 tasks, 4 min 26 s (21:26:12 to 21:30:38 UTC). Unit 1383 and 1 expected
fail, coverage 100% (5472/5472, branches 2706/2706); property 46 (`scrubPlaces` new); scenarios 453, 1 expected fail, 230
skipped; integration 111 of 111; `sizes` and `limits` passing.

**What reaches the kept places** (building 2, step 4): a value kept in a command not read is held at three levels. The
unit tests, `tests/unit/secrets/unread.test.ts` (cl-vk7's), twelve places, each a good value kept and three secrets
withheld, as the next word and after `=`. The property test, `tests/property/scrubPlaces.test.ts` (cl-rv1's), built from
`COMMANDS` itself, every command and every option that takes a value, so a new option is reached without anyone adding
it. And the integration case, V1's A5 and A6 describe in `tests/integration/scrubbed/fields.test.ts`, through the binary.
No case named for the verifier.

**cl-rv1's sign-off again** at `a0ec962` (msg 159), with msg 385's three cases at `8624d07` (case 2 through `slice start`,
since `slices` takes no `--onto`: cl-vk7's msg 146, my case wrong as written), merged at `5686cee`. **`pnpm check
--force` at `5686cee`:** exit 0, 22 tasks, 4 min 29 s (21:39:33 to 21:44:03 UTC); unit 1383 and 1 expected fail, coverage
100%; property 46; scenarios 453; integration 112 of 112; `sizes` and `limits` passing.
