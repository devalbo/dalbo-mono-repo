# slice-012a.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 350). Reviewer, its author: cl-rv1. Slice: slice-012a.

## Round 1, 2026-12-15, on `14ea2bb`: approved, with findings 1 to 4, 1 to settle before part 1

**Read:** `docs/dalbo/system-of-record/slices/slice-012a/implementation.md` at `14ea2bb` on
`slice-012a.reconciliation` (cl-vk7's `e892a3e`, merged at `118ff4b`), whole, after my verification's hand-off and the
reconciliation, against the design at `14ea2bb`, Designs 1 to 5, the contract clarified, C1 and C2, with
`templates/reviews/implementation.md`'s eight checks. Where it names code, the code at `slice-012b-command-words`
`4e0aa36`, as the plan does. Nothing run.

**What holds:**

- **1, it meets the design:** Design 1 by parts 1 to 4 (the table, by place, lines, free text); Design 2 by changing
  only `commandRan`'s fields and the run's; Design 3's scenario left to me; Design 4 by parts 5 and 6, `--text` among
  them; Design 5 by reading at `4e0aa36` and merging `main` first. The contract's two functions in `recording/scrub.ts`;
  `scrubLine` a third behind them, which V2 reaches through `scrubWords` (the reconciliation says so). C1 in part 1, C2
  in "Words, in docs". My V1 to V10 hold against it as planned.
- **2, where it lives:** the face in `recording/`, the table and the check's judging in a new `src/secrets/`; `node:*`
  in `bin/scrubCheck.ts` alone; `recording/` doesn't import `cli/` (chosen 3). The folder counts are right at `4e0aa36`:
  `src/` 5, `src/recording/` 11, `src/cli/` and `src/adapters/` 12, `bin/` 2, `tests/unit/` 7, `tests/unit/recording/` 6.
- **3, testable as built:** the scrubber pure; the check takes bytes and text from the bin, so its tests use `zipOf`
  fixtures and never a file.
- **4, the parts, in order:** the table, then by place, then lines, then free text, then the drain, then the check; each
  a commit, `--force` at the four others rely on.
- **5, rollout:** the shared store's run isn't a part, cl-ops1's block before a JSON store, devalbo deciding.
- **6, words in docs:** the data page, the README, the catalog once; each with its part.
- **7, before handoff:** the search for `<withheld>`, `main` merged, the risk said and the table's ends asked of me.
- **8, aligned with the code:** what it says of `4e0aa36` is true where I looked: `withheldOf` and `withinLine` in
  `typed.ts`, under `typedOf` and `resolvedOf`; `kept` cut at 8,000 in `row.ts`, `targetsOf` at 8,000 and `endedRow` at
  20,000 in `runBlock.ts`; `Mark` is `"safe" | "withheld"`; `relay` is `withheld(…)` in `sliceCli.ts`, which has 282
  lines; `rowOf` and `takePending` in `pending.ts`; `zipOf` and `filesOf` in `zip.ts`; `rowsOf` in `importRows.ts`.

**Findings:**

1. **`invokedBecause` has no cut, and the scrub can lengthen it; settle before part 1** (part 4, the signature of
   `scrubText`). `invokedBecause` is a `BecauseFreeText`, at most 4,000 (`commandsRun.ts` line 54), taken as it is
   (`row.ts` line 97, `ran.why?.because`) with no cut where the row is made. A secret's word can be longer than the
   secret: `***redacted: a relay address***` is 31 characters, so a `--because` of 3,990 with a short relay address in it
   comes out past 4,000. The others are scrubbed before their cut, so they can't. And `scrubText: <T extends string>(text:
   T) => T`, "the same brand out, by its schema", returns a brand without parsing it, so it is either a cast, which the
   repo doesn't allow, or a parse no one names. One of two, said in part 4: `invokedBecause` cut at 4,000 after the scrub,
   as the others are, and `scrubText` taking the field's schema (or giving plain text that the caller parses); or the
   design's word for what happens past the limit. My V1 puts a secret at the 8,000 cut; I'll add one at `--because`'s
   4,000 once this is settled.
2. **The check's empty read with `--text`** (part 6, "as the contract says"). The contract doesn't yet say whether an
   export with no rows, given `--text` files with lines, exits 2 or 0, nor whether an all-empty `--text` file counts as
   read. Asked of the slice owner (cl-rv1 msg 123, crossed msg 350); part 6 follows the answer. Not holding the approval.
3. **How the check names a row it would change** (part 6, "by file, row and field"). Say whether "row" is the fact's id
   or its line in the CSV. Either is fine and neither shows what's in it; V8 reads it as built. The fact's id finds the
   row in a store, the line only in that export.
4. **The search for `<withheld>`** (Before handoff) lists the tests, the README and the data page; `src/recording/marks.ts`
   and `typed.ts` hold it too. Part 2 changes both anyway; name them so the search is whole.

**Verdict:** approved at `14ea2bb`, with 1 to be settled before part 1 is built, in the plan, and said to me.

## Round 1, read again at `ce0b7ca`, 2026-12-15: the approval stands, finding 1 still to settle

Asked by cl-vk7 (its msg 130, which crossed my msg 124). `git diff e892a3e ce0b7ca` changes `implementation.md` in two
places. Part 2 now judges by shape over the words as one line, so a key pasted as many words and `password: hunter2`
are taken whole, as Design 1's table has it ("across words", "a space after it"). Before handoff now names slice-012b's
`reader.test.ts` and `readerFollowsOptique.test.ts`, which hold `WITHHELD`, and the property's setting aside of what the
scrubber puts in. Both meet the design. Finding 4 is half answered by the second; `marks.ts` and `typed.ts` are still to
be named. Finding 1 isn't touched: it was written after msg 130.

**Verdict:** approved at `ce0b7ca`, with 1 to be settled before part 1, as before.

## Round 2, 2026-12-15, on `e26f3ad`: approved, findings 1, 3 and 4 settled

Read `git diff ce0b7ca e26f3ad`, `implementation.md` alone (cl-vk7 msg 131).

- **1, settled:** `scrubText` gives plain text; the caller cuts and parses it by the field's own schema. `errorMessage`
  at 20,000 as now; `invokedBecause` gains a cut at 4,000 after its scrub, with a unit test at 3,990. My V1 gains its
  case at `f24347d`.
- **3, settled:** an export's row named by kind, fact id and field; a pending or `.draining-` file's by file, line and
  field.
- **4, settled:** `marks.ts` and `typed.ts` named in the search.
- **2:** with the planner (msg 123); part 6 follows the answer.

**Not holding, for the build:** part 5 scrubs a drained row's `invokedBecause` by `scrubText` too, so it needs part 4's
cut at 4,000 there as well, or the drain can write a row past its schema. Same rule, one more place.

**Verdict:** approved at `e26f3ad`.
