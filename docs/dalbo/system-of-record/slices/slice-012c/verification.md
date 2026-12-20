# slice-012c's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the design alone, `docs/dalbo/system-of-record/slices/slice-012c/plan-draft.md` on `records` at `7c97279` (blob
`3911215`), with `schema-review.md`, as approved by devalbo, 2026-12-20: "i approve slice-012c as refreshed, with 026 and
012f riding on it"; and the plan on the slice's branch at `fddde93`, Design 7 with cl-vk7's A and B (cl-albo1 msg
463). Written apart, in a scratch folder of mine, until the slice's branch is made from `main` after
slice-024 lands ("Plans now, branch after"). Not read: the implementation's plan, nor anything of cl-vk7's for this slice.

## The tests already in the area, read

On `main` at `969801a`, `packages/dalbo`:

- **Replaced:**
  - `tests/helpers/kindRows.ts`, `kindRowsFilled.ts`: a row of each kind, `slikAnswers` and `slikWritten.replacesSlikId`
    among them; changed to `slikRelatesTo` and a `slikWritten` without it (the builder's, with the schema).
  - `tests/unit/facts/kinds/kinds.test.ts`: "the 36 kinds of row", each taking its row and refusing a field it hasn't
    got; the count and the `slikRelatesTo` row change, the test as it is otherwise.
- **Extended:**
  - `tests/unit/facts/json/pages.test.ts` (106 lines): golden pages for `slice.md` and `slices.md`, in parts
    (`pages/slice-001.md` … `slices-none.md`), and the paths a write touches read back to their slice. Before the move, a
    whole-page golden test from today's code, seen failing on a changed template line (Design 2); after, the same golden
    files, unchanged. The near-miss paths join "no other path is a page".
  - `tests/unit/facts/json/pagesWritten.test.ts`: a write's pages written after its facts, a page that can't be written
    named stale and caught up. Gains the sliks' three kinds and the write check's refusals.
  - `tests/unit/facts/kinds/lists.test.ts`: "ships the labels the page defines, each once, with what each is owed";
    gains the three responses and the four fields, `defaults/labels.json`'s new blob.
  - `tests/unit/facts/layout/migrations.test.ts`: "version 1's five and the sixth, by name and hash"; gains the seventh.
  - `docs/dalbo/features/slice-add.feature`: added with the next id; refused, nothing written. Gains `--owner`.
- **Leveraged as they are:**
  - `tests/integration/jsonPages.test.ts`, `jsonStoreHeld.test.ts` (J5): `slice.md` and `slices.md` written at each write
    through the real binary, a read-only folder said and caught up. They hold the slice pages through the move unchanged.
  - `tests/unit/facts/parity/trio.test.ts`: the three stores hold the same rows; holds the new kind's parity.
  - `docs/dalbo/features/facts-import.feature`, `facts-export.feature`: an export built again from its zip; the way a
    scenario's store gets slik rows (contract question 1).
  - `docs/dalbo/features/slice-assign.feature`: the owner refusals `--owner` takes.
- **To read at the build:** every test and fixture naming `slikAnswers`, `answersSlikId`, `replacesSlikId`,
  `pagesTouched`, `pageSliceOf`, `DEFAULT_LABELS` or `labels.json` (17 files on `main`), each kept or changed.

## What's new, and where it's tested

| What the design adds or changes                                           | Covered already, by     | Where it's best tested, and why                                                    |
| ------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------- |
| `slikRelatesTo` for `slikAnswers` and `replacesSlikId`, one migration (1) | kinds, migrations, part | unit (schema); integration: a store at the old version migrated, rows kept (C1)    |
| A label's four fields, checked at every `rowLabelled` write (1a)          | none                    | unit (each rule, each way); integration through `label` (C2)                       |
| `label <writer>/<n> <label> [--reason]` (1a, msg 513)                     | none                    | scenarios: written, refused, its page re-rendered (C2)                             |
| `slice add --owner` (1a)                                                  | none                    | scenarios, beside `slice add`'s (C3)                                               |
| Five page kinds, query function and template each (2)                     | slice pages, in parts   | unit (structures, golden pages); integration (pages on disk) (C4)                  |
| The slice pages moved, unchanged (2)                                      | golden parts            | unit, the whole-page golden test before and after (builder's); C4 holds it on disk |
| Each kind's path both ways, a near-miss refused (2)                       | slice paths             | unit; property: params to path to params (P1)                                      |
| The write check: only a page path, absent or with the generated line (2)  | none                    | unit; integration: a hand-written file at a page path never touched (C5)           |
| Which pages a write renders, every fact type named (2)                    | slice facts             | unit; integration: the files a write changes, exactly (C4)                         |
| A slik page only where a row puts it (2)                                  | none                    | integration: no slik rows, the boxes beside, nothing touched (C5)                  |
| `pages render` and `--check` (2)                                          | none                    | scenarios (C6)                                                                     |
| Each agent's icon and colour (2)                                          | none                    | unit (five agents, five of each); C4 sees the icon on a page                       |
| Every page passing `oxfmt --check` as written (2)                         | none                    | integration: the store's rendered pages run through the formatter (C4)             |

## Holes in the existing tests

| What isn't held, and where                                                  | What could go wrong unseen                         | Decided                                                                                           |
| --------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `slice.md` and `slices.md` are held in parts, never whole (`pages.test.ts`) | a line between parts changes with the move, unseen | The design holds it: the whole-page golden test first, seen failing (Design 2). None other found. |

## Acceptance criteria

From the plan's Done when (no `notes.md`):

- **The facts changed once:** C1; the unit tests' schema and migration rows.
- **The pages rendered:** C4, C5, C6, P1; the golden pages the unit tests'.
- **The halves reconciled:** the reconciliation, after this.
- **Responses:** C2, C4's message page.
- **`slice add --owner`:** C3.
- **The docs:** by hand, H3.
- **`pnpm check`, coverage 100%:** at the sign-off.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes; the behaviours
below marked as the unit tests' are theirs to show. Past them:

- **Integration, as scenarios** (the guide's Gherkin rule 12; devalbo, 2026-12-16: "i'd rather avoid typescript based
  integration tests"): C1 to C6, the real binary on each set's stores, the JSON store's pages read on disk.
- **Property:** P1, a page's params to its path and back, for every kind, over generated writers, numbers, agents and
  slices; and a path that's a near-miss never taken. Listing cases wouldn't reach what `%20`, leading zeros and the
  canonical names let through.
- **e2e:** E1, by hand: a slice added with its owner, a message's rows imported, labelled by the agent it's to, the pages
  rendered and checked, the store exported and imported again, the pages the same. Its result named, never holding the
  merge.
- **Conformance, browser, repo:** none: the slice adds no port or store. `node:*` stays out of the core (AGENTS.md), held
  by the lint already.
- **Misbehaviour:** C5, a hand-written file at a page's path; C2's refusals.
- **Things at once, and kills:** none: nothing here runs two processes or a run partway.

## The schemas (the unit tests')

- `slikRelatesTo`: takes each of `re`, `adds`, `corrects`, `after`, `replaces`; refuses any other word (`from`), a
  missing `toSlikId`, an extra field. `slikWritten` refuses `replacesSlikId`. `slikSeen` as before.
- `LabelDefined`: `on` (kinds of row, or any), `by` (`anyone`, `addressee`), `because` (`none`, `optional`, `needed`),
  `stands` (`each`, `latest-per-agent`); each refusing a word off its list. `defaults/labels.json`'s three responses as
  `schema-review.md` gives them; today's labels `any`, `anyone`, `optional`, `each`, `status` `latest-per-agent`.
- Each page kind's structure under its zod schema; its params: `n` digits, `writer` and `agent` canonical names.

## The checks

- **C1, the migration (Design 1).** A store at today's version, holding a slice's rows, migrated: every row kept, the
  migration's name in its list, each set's store; then a `slikRelatesTo` row taken by each store and read back. The
  shared store's "no rows to move" is the unit test's.
  - A: the JSON store's set: `facts migrate` with every row readable, the claim moved, exit 0; with a log holding a
    `slikAnswers` row, refused naming it, the claim unchanged.
- **C2, `label` for a message (Design 1a).** A store holding `cl-vk7/181`, to cl-rv1 and cl-ops1:
  - cl-rv1 `accepted`: written, exit 0; `declined` with a because: written; `questioned` with and without: written.
  - Refused, nothing written, each with its code from the catalog entry: `declined` without a because; `accepted` by its
    writer, cl-vk7; by cl-albo1, not an agent it's to; on a slice (`slice-001`), saying it waits on item 27; a message
    not in the store; a label not on the list; `accepted` with a because (`because: none`).
  - Its why is `--reason` (devalbo's answer to ask 15, cl-albo1 msg 513): `accepted --because`, the run's reason, is
    taken; `declined` with `--because` alone is refused `REASON_NEEDED`.
  - Latest per agent: cl-rv1 `accepted`, then `questioned`: both kept, the page showing `questioned` alone for cl-rv1.
    Amended by R11 (contract 12): the second refused `ALREADY_SAID`, the page showing the first; `status` the label
    whose latest stands.
  - A label of today's (`each`) on a message, by anyone, still written, its rules unchanged.
  - B: an export holding an `accepted` on its own message by its writer, a `by` the `label` command refuses: `facts
    import` takes it as written; one holding a `declined` with no because (an `on`/`because` rule): refused at the import
    as at any write.
- **C3, `slice add --owner` (1a).** Added and owned in one write: `slices` shows the owner; `--owner` naming no agent:
  refused as `slice assign` refuses it, and no slice added (both or neither); on each set's store.
- **C4, the pages on disk (Design 2), the JSON store's set.** After the store's rows are put in, then one write each:
  - each `by-<writer>/msg-<N>.md`, `inbox.md` and `to-<agent>.md` there, with the generated line, its header line and
    its writer's icon; a message's page naming each agent it's to as not seen, then after `label`, `accepted`;
  - the files each write changes are exactly its fact type's pages, read by the folder's listing before and after: a
    `label` its message's page alone; a `slice add` its `slice.md` and `slices.md` alone; a read none;
  - every page written passes `oxfmt --check`;
  - the slice pages' text the same as `main`'s for the same rows (the move unchanged on disk).
- **C5, the write check (Design 2).** `board.md`, a hand-written `by-cl-vk7/msg-181.md` and `inbox.md` without the
  generated line, beside a store with no slik rows: `pages render`, `--check` and a slice write touch none of them, byte
  for byte, and `--check` passes. With rows for that message: the hand-written file still never written, and said.
- **C6, `pages render` (Design 2).** A page deleted, then one edited: `--check` refuses each, naming it, writing nothing;
  `pages render` writes them back, leaving the rest untouched (their times kept); `--check` then passes. Run twice, the
  second writes nothing.
- **P1, paths (Design 2):** above.

## The commands

- `label`, `pages render`, `slice add --owner`: each `--help` as its catalog entry says, word for word; each catalog
  example run printing what the entry shows (the scenarios' `it prints:`); each refusal's code as the entry names it.

## By hand, once

- **H1:** `pages render --check` over the shared store, from `main`'s dalbo at the candidate: the two slice kinds current,
  the sliks' none, the 1,037 hand-kept files untouched (`git status` on `records` clean after).
- **H2:** the render's time on a write, and `pages render` over the shared store (the plan's Timings), measured.
- **H3:** the docs read against the build: `data/sliks.md`, `data/said-about-rows.md`, the concepts, the catalog entries.
- **H4:** B at `facts import`, both ways, with an export of the build's.
- **H6:** R8's 22 on a trio, migrated store by store, the same ids in each; 23 stopped halfway and run again; a `status`
  label never standing in place of a response (msg 480). By hand at the sign-off, unless the reconciliation finds them
  in the build's tests.
- **H5:** C1 on a store at `fddde93`'s version: a copy of the shared store, migrated, `slices` the same; R8 on SQLite
  and Evolu, each kind rewritten and labelled `migrated`, by hand, since their old rows need `main`'s dalbo to write.
- **E1:** above. Recorded in the sign-off.

## The by-hand runs, made cases where they can be (cl-albo1 msg 490)

**Made cases,** in `facts-import.feature`, every set unless said, read through each store's own `facts export`
(`steps/sliks/exportSteps.ts`), the old pair's rows the fixture `texts/export-before-slice-012c/`:

- **H5's rewrite on SQLite and Evolu, at import (R8's 24):** IMPORT-R8, each `slikWritten` a new id labelled `migrated`,
  every id a row names a row there, 7 labels.
- **H6's rerun (23):** IMPORT-R8b, `facts migrate` after it, nothing rewritten twice. **Same ids in every store (22):**
  IMPORT-R8c, the trio's JSON logs holding the export's slik ids.
- **H4, B at import:** IMPORT-B1, a `declined` with its because emptied, refused naming `rowLabelled`; IMPORT-B2, an
  `accepted` by the message's own writer, taken. The label's row from the store's own export, one cell changed.

**By hand at the sign-off, and why:**

- **H5, in place on SQLite and Evolu (msg 484):** a store at `fddde93`'s version holding old slik rows can't be made in
  a scenario: the build's dalbo can't write the old kinds, and no database file is kept in git. Made from git each time:
  `fddde93`'s dalbo, `init --store parity` in a scratch workspace (`pnpm-workspace.yaml`, a `package.json` named
  `dalbo-mono-repo`, `TEST_DALBO_STORE_DIR` its `store`), `slice add --name first`, then `facts import` of its export
  with the fixture's four CSVs put in, checked by the import (done 2026-12-20, `old-pair` in my scratchpad). Then the
  build's `facts migrate`: the backup made; the same checks as IMPORT-R8, by `facts export`; Evolu's old rows
  `isDeleted`; run again, already current.
- **H6, stopped halfway (23):** a process killed between the JSON store's journal and its claim; the build's unit tests
  first, if one holds it.
- **H6, a `status` never standing for a response (msg 480):** its label's words are the build's; once read at the
  reconciliation, a `label.feature` scenario, not a run by hand.

## Contract questions, answered (cl-albo1 msg 459, Design 7)

Asked in msg 209; answered as the contract for both halves:

1. Slik rows come in by `facts import` of an export holding them.
2. `label`'s refusals: `LABEL_UNKNOWN`, `SLIK_UNKNOWN`, `REFERENCE_NOT_YET`, `LABEL_NOT_HERE`, `LABEL_NOT_YOURS`,
   `REASON_NEEDED`, `ALREADY_SAID`; each says why and names the message, nothing written, `slice set`'s refusals' exit.
3. A page's path holding a file without the generated line: the facts kept, the page not written, the write saying so
   and naming it; `--check` then refuses on it.
4. An agent's line: `<icon> <agent>: not seen`; `: seen <time>`; `; accepted`, `; declined: <because>`,
   `; questioned[: <because>]`; `; answered by msg <N>`, always the agent's own box's number (the other-writer
   form dropped, cl-albo1 msg 501). No scenario of mine reads the answered line; the build's page tests hold it.
5. `pages render`: `  <path>: written` each, then `<N> written, <M> current`, exit 0. `--check`: nothing written;
   `  <path>: missing` or `  <path>: stale` each, then the counts, exit 1 if any, else `<M> current`, exit 0; a store
   it can't read, exit 2. Made exact by cl-albo1 msg 511: the lines sorted by path; `, <K> stale` after the counts where
   `pages render` left a page kept by hand, which it counts stale and `--check` names stale; `--check`'s counts the
   missing and stale where there are any, then `<M> current`; a store with no JSON store refused, `JSON_STORE_REQUIRED`,
   exit 2.
6. Inbox and index lines: the structure's fields (writer, number, first line, time, icon) and the generated line, never
   the template's words.
7. The same label by the same agent twice: `ALREADY_SAID`; a change is written, the latest standing.
8. A because given where its label takes none (`accepted --reason`): refused, `REASON_NOT_TAKEN`, nothing written
   (cl-albo1 msg 461).
9. **A, the JSON store's migration** (msg 463): `facts migrate` on a JSON store moves its config's claim to the latest
   when every row in its logs reads under the new schema, and refuses, naming the row, when one doesn't (a `slikAnswers`,
   or a `replacesSlikId`); no backup.
10. **B, where a label's rules are checked** (msg 463): `on` and `because` at every store's every write; `by: addressee`
    and `ALREADY_SAID` by every writer of a `rowLabelled` before it writes (`label` here); neither at `facts import` nor
    `facts copy`, which keep rows as written.
11. **`label`'s why is `--reason`** (devalbo's answer to cl-albo1's ask 15, msg 513): the codes `REASON_NEEDED` and
    `REASON_NOT_TAKEN` in place of the `BECAUSE_` two; `--because` stays every command's, the run's reason, taken with
    any label; `labels.json`'s `because` and the row's `labelledBecause` keep their names.
12. **R11, R12 and `label`'s lines** (cl-albo1 msg 516, from devalbo's answers on slice-012d): an agent gives one of
    the three responses once, a second of any of them `ALREADY_SAID` (`stands: once-per-agent`), a change of mind a new
    message; `status` stays `latest-per-agent`, a change written, kept apart from the responses; a label that stands
    `each`, the same by the same agent again, `ALREADY_SAID`. The migration's relation is `supersedes`, never
    `replaces`. A write says `dalbo: <message> labelled <label> <id> to <stores>`; the rules' refusals
    `dalbo: <CODE>: <writer>/<number>: <label>: <why>` on stdout (msg 521), `REASON_NEEDED`'s why "it needs a reason: say why",
    `REASON_NOT_TAKEN`'s "it takes no reason: give it without one"; the others' words their own, what to do on a
    second line. `label` runs in every set, Evolu's alone too. `slice add --owner` says `dalbo: <slice> added …` then
    `dalbo: <slice> assigned …`, both kept or neither.

**So the checks read:** C2's refusals by these codes, `accepted` with a reason by `REASON_NOT_TAKEN`; C2 adds the same label
twice, `ALREADY_SAID`. C4 reads an agent's line as in 4, and an inbox's or index's lines by their fields alone. C5's second
half: the write exits 0, its facts kept, the page named, `pages render` leaving it and counting it stale, and `--check`
then exits 1 naming it. C6 reads 5's lines whole, in order, and exits; PAGES-10 its refusal where there's no JSON store.

## The checks built, each seen to fail

On `slice-012c.verification`, as scenarios, each `@fails` until the build is merged in, each run with its marks off on
`main`'s dalbo at `fddde93` and failing for its reason (the command, option or page not there):

| Check | Where                                                                     | Sets             | Today, unmarked                                |
| ----- | ------------------------------------------------------------------------- | ---------------- | ---------------------------------------------- |
| C1    | the migrate scenarios from version 1, as they are                         | each             | they run the new migration with the rest       |
| A     | `facts-migrate.feature` MIGRATE-J1, J2                                    | the JSON store's | J1 claim not moved; J2 `slikAnswers` not named |
| C2    | `label.feature` LABEL-01 to 08, 25 scenarios                              | each             | `label` unknown                                |
| C3    | `slice-add.feature` ADD-15 to 17                                          | each             | `--owner` unknown                              |
| C4    | `pages.feature` PAGES-01 to 05                                            | the JSON store's | no message page; 04, 05 hold already           |
| C5    | PAGES-06, 07                                                              | the JSON store's | `pages render` unknown                         |
| C6    | PAGES-08                                                                  | the JSON store's | no page to delete                              |
| C6    | PAGES-10, no JSON store refused (msg 511)                                 | SQLite, Evolu    | `pages render` unknown                         |
| P1    | PAGES-09, near-miss paths never written or named; the law the unit tests' | the JSON store's | `pages render` unknown                         |

**Messages in a scenario's store** (contract 1; R9, cl-albo1 msg 477): by `facts import` in every set, from an export
built from the store's own with this dalbo's columns (`steps/sliks/`); msg 472's fixture through the JSON store's
writer withdrawn. A's old rows (R8) are fixtures written by `main`'s JSON store at `fddde93`, which the build can't
write, and the unknown kind's by hand, its fault: `docs/dalbo/features/texts/json-log-*-before-slice-012c.jsonl`, a
case a file.

**Changed from the plan, and why:**

- **P1 as a property over generated params** needs the build's path functions, whose names are the build's: held by the
  unit tests (rule 2), with PAGES-09 the outside view.
- **B at `facts import`** (a `declined` with no because refused, an `accepted` by its writer taken): an export holding a
  `rowLabelled` needs the labels' blob the build makes, so it's by hand at the sign-off (H4), `checkFacts`' rule the
  unit tests'.
- **C1's rows kept:** the migrate scenarios from version 1 run every migration, the new one among them; a store at
  `fddde93`'s version needs `main`'s dalbo, so H5 by hand: `main`'s shared store copied, migrated, `slices` the same.
- **Readings to confirm:** the sliks' pages under `sliks/messages/` in the root, as `records` keeps them; an agent's line
  read by its name and its response's words, its icon and order the build's.

## What it changes that it didn't say

To be found at the build, by reading the whole change against Affects. Looked for already in the design: the labels'
blob changes, so `defaults/labels.json`'s blob in every `rowLabelled` written after differs (said, `schema-review.md`);
`slice add`'s usage gains `--owner`.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it checks is broken.
- Nothing regressed: the search of every test and fixture for what the slice changes, with what matched run; the head's
  quick check; at the candidate, the full check.
- E1's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, naming each run, in `docs/dalbo/system-of-record/slices/slice-012c/reviews/sign-off/`.
