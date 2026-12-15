# slice-012a's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7, who builds it (Design 3), once both halves are handed off.

From the design alone: `docs/dalbo/plans/slice-012a-secret-scrubber.md` at `b2b9a27`, its Goal, Done when and Designs 1
to 5, approved by devalbo and cl-rp1, and `commandRan` and `runEnded` as `docs/guide/data/` on `records` has them. The
implementation plan isn't written, and I've read nothing of it. Where a check names a file, the code is `b2b9a27`'s,
`main` at `e0763d2`. slice-012b's single reading of the words comes first and isn't on `main` yet (Design 5): checks
here say what's seen in a row, never how the words were read. Written for `slice-012a.verification`, 2026-12-15
(cl-albo1 msg 331). My four questions (msg 113) answered in the design at `0984d3b` (cl-albo1 msg 334), and taken in here;
so is `--text`, the check's third kind of path, clarified at `7d43de4` (cl-albo1 msg 346), the reconciliation's C2
(cl-albo1 msg 348), and C3, an empty read with `--text` (cl-albo1 msg 352).

**The docs sweep** (planning.md 2): slice-012a has no `notes.md`. Its parent's, `slices/slice-012/notes.md`, says nothing
of secrets, scrubbing or `<withheld>`. Since the approval, only the plan's step 0 (2026-12-15) was added, and it bears on
the build, not on any check. Nothing to raise.

## The tests already in the area, read

Searched at `b2b9a27` for `withheld`, `WITHHELD`, `commandTyped`, `resolvedToCommand`, `invokedBecause`, `targetsTyped`,
`errorMessage`, `takePending` and `draining`.

- **Replaced or changed, the builder's (unit):**
  - `tests/unit/recording/typed.test.ts` and `marks.test.ts`: `<withheld>` after `--relay`, in `--relay=…` and inside a
    line given as one word. From this slice, `<withheld: a relay address>` where it can say, and the kinds by shape (Design 1, amended at `6969362`).
  - `tests/unit/commands/cmd/runBlock.test.ts` and `blockView.test.ts`: a block's `targetsTyped` with `<withheld>`. Each
    dalbo line judged as a command of its own, other lines by shape (Design 1, "In a block").
  - `tests/unit/recording/run.test.ts`, `why.test.ts` and `usage.test.ts`: a row's fields, `--because` among them. They
    gain `invokedBecause` scrubbed.
- **Changed, mine:** `tests/integration/commandsRecorded.test.ts` R10 (slice-013a's): a login in `--relay`'s address
  never kept, `<withheld>` in `commandTyped` and `resolvedToCommand`. It keeps its absence checks and expects
  `<withheld: a relay address>` for a command read, `<withheld>` for one not (Design 1, amended). V1 below extends it.
- **Leveraged as they are:**
  - `tests/integration/commandsRecorded.test.ts` R1 to R4, R8 to R12, and `commandsReadLate.test.ts` R13: every
    command's row kept, how it ended, `--because`, the pending file written in at the author's next write. They show the
    scrubber took nothing a row needs: each passes unchanged.
  - `tests/property/resolvedReadsBack.test.ts`: `resolvedToCommand` read back by the command's parser. Its generated
    text has no secret's shape (no `@`, `:`, `password` or prefix), so it shows scrubbing leaves an ordinary line able
    to read back.
  - `docs/dalbo/features/usage.feature` and `cmd.feature` (CMD-07, `usage --block`): what a person reads of the rows.
- **To read at the build:** every test and fixture matching `<withheld>`, each changed to the new words or said why not.

## What's new, and where it's tested

| What the design adds or changes                                                                                 | Covered already, by     | Where it's best tested, and why                                                              |
| --------------------------------------------------------------------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------- |
| Each kind in Design 1's table, replaced by what it was (Design 1, "By shape")                                   | none                    | unit, a test a kind (Done when 1); property, V2, for any place in a line                     |
| `--relay`'s value by place, whatever it looks like, read or not (Design 1, "By place")                          | R10, for a login only   | integration, V1, through the binary; unit for the cases                                      |
| An unknown option's value, in a command that wasn't read (Design 1)                                             | none                    | integration, V1, and the scenario V5; unit for the cases (`—relay`, `=`/`:`, a dash after)   |
| The five fields scrubbed: `commandTyped`, `resolvedToCommand`, `invokedBecause`, `targetsTyped`, `errorMessage` | R10, two fields         | integration, V1, four of them; `errorMessage` the unit tests' (below, why)                   |
| Scrubbed before cut to the field's length (Design 1)                                                            | none                    | integration, V1, a secret placed at the cut                                                  |
| Scrubbing twice gives what once does (Design 1)                                                                 | none                    | property, V2                                                                                 |
| A block: dalbo lines as commands, git/echo/cd by shape, other lines as unread, an open quote whole (Design 1)   | CMD-07, none of it      | integration, V3, and the scenario V6 through `usage --block`; unit for the cases             |
| Nothing that isn't a secret taken: ids, hashes, branches, paths, `git@github.com:o/r` (Done when 2)             | none                    | property, V4; and `bin/scrubCheck.ts` over the real rows and messages, by hand (Done when 2) |
| The two harmless takings and the misses, said (Design 1, best effort)                                           | none                    | unit; and the README and data page read (V9)                                                 |
| A note and a commit's message kept as written (Design 2)                                                        | R3 for `--because` only | integration, V7                                                                              |
| `bin/scrubCheck.ts`: counts by kind and file, rows it would change, never their content (Design 4)              | none                    | integration, V8, over a scratch store's export and pending files                             |
| `bin/scrubCheck.ts --text <file>…`: each file whole by `scrubText`, a change by file and line (Design 4)        | none                    | integration, V8, over messages of mine                                                       |
| A pending row scrubbed as it drains when `missing` is null; one in some stores never changed (Design 4)         | R13, the drain alone    | integration, V10                                                                             |
| `<withheld>` kept, `<withheld: <kind>>` where it can say; old rows read the same (Design 1, amended, A1)        | R10                     | V1, R10 changed; old rows by V10's second case                                               |

## Holes in the existing tests

None found. What's untested today (a mistyped option's value kept, `invokedBecause` never looked at for secrets) is the
gap this slice closes, and the table above covers it.

## Acceptance criteria

The plan's Done when, in order:

1. **Each kind replaced, in every field, read, unread and a `cmd` line:** the unit tests, a test a kind; V2, the property
   test; V5, the scenario of a mistyped `--relay`. With V1 and V3 for the fields.
2. **Nothing that isn't a secret taken:** V4; and `bin/scrubCheck.ts` run by hand over the shared store's export and every
   message on `records`, its output kept in this file's record (By hand, once).
3. **The docs:** V9, read at the sign-off.
4. **Reviewed and approved; `pnpm check` passes, coverage 100%:** the sign-off.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes. Theirs to show:
each kind of Design 1's table, where it starts and ends, with its edge words (`git@github.com:o/r` kept, `password` with
and without a space after, a quoted value to its quote, a key across words); a withheld option read and unread; an
unknown option's value (`=`, `:`, the next word, not one beginning with a dash, a Mac's dash); a block's four kinds of
line; `errorMessage` (a thrown error's text is made in the code, not by a command anyone types, so only a unit test puts a
secret in one); the two harmless takings and the stray password missed.

Past them:

- **Integration** (`tests/integration/`, the real binary, real stores, read back through `facts export` as R1 to R13
  are):
  - **V1, every field a command fills:** with a secret in each place a person could type one, by kinds from my own list:
    `--relay`'s value on a command that's read; `--because`; a mistyped option's value (`--rely`, `--onwer --rely …`,
    `—relay`) on a command refused for its words; a word with a secret's shape where a positional goes. In each row no
    piece of the secret is found, in any field, and `commandTyped` names the kind where it was. One more, a line long
    enough that the secret straddles the field's 8,000-character cut: no piece of it kept (Design 1, scrubbed first, then
    cut). And a `--because` of 3,990 characters with a relay address near its end: the row is written, `invokedBecause` at
    most 4,000, no piece of the address kept, its word cut where it falls (cut at 4,000 after the scrub, the implementation
    at `e26f3ad`, from my review's finding 1). R10 is changed with it.
  - **V3, a block:** `dalbo cmd` with a dalbo line holding a secret, a mistyped one, a git line with one in its message,
    a line with a quote left open. The `cmd` row's `commandTyped` and `resolvedToCommand`, the run's `targetsTyped`, and
    each dalbo line's own row hold no piece of any; the open-quote line is `<withheld>` whole. Only what the shape
    rule takes is gone from the git line.
  - **V7, only the command's record:** `slice set --note` with a secret's shape: the `sliceStateSet` note kept as
    written, the `commandRan` of the same command scrubbed (Design 2).
  - **V8, `bin/scrubCheck.ts`:** over a scratch store's export, a pending file and a `.draining-` file, with rows of
    mine holding secrets put in by hand in dalbo's own row form, each path given (`<export zip> --pending <file>…`). It
    prints the rows read by kind and by file, and each row it would change, an export's by its fact's id and a pending
    file's by file and line, since a pending row has no id (cl-vk7's review, riding 1); no piece of any secret is in its
    output; it exits 1. Over clean rows it names none and exits 0. Over an export with no rows, or a file it can't read,
    it exits 2, so an empty read never passes for clean (Design 4, its use clarified at `0984d3b`).
    **With `--text <file>…`** (Design 4, clarified at `7d43de4`): message files of mine, one holding a secret of each
    kind on a known line, one clean. It counts them by file, beside the rows; names the file and line of each change,
    and no piece of the secret; exits 1. The clean file alone exits 0. A `--text` file that can't be read exits 2. An empty
    read is judged by what was given (Design 4, C3, `9b11cff`): an export with no rows exits 2 even with `--text` files
    that have lines; an empty `--text` file exits 2, named, as an unreadable one is; an empty `--pending` file counts 0
    and, beside an export with rows, exits 0. A message is judged by shape alone:
    a mistyped `--relay hunter2` in prose is left as it is, a token's shape taken (the property test's, V2, for
    `scrubText`).
  - **V10, the drain:** a pending row with `missing` null, a secret put back into its `commandTyped` in dalbo's own form
    (as a worktree without this slice would write it): after its author's next write, the row in the store holds none
    of it, its id dalbo's. A pending row already in one store of the pair, `missing` naming the other: drained into the
    other unchanged, the same in both, its id the same (Design 4).
- **Property** (`tests/property/`, seeded, a failure naming its seed):
  - **V2, the leak property** (Done when 1, "cl-rv1's property test"): a secret of each kind, from my own list, put at
    any word of a generated line, inside a word, as an option's value, as `--relay`'s, and in a block's line, through
    `scrubWords` with slice-012b's reading of the same words; and anywhere in free text, through `scrubText`. What comes
    out never holds any piece of it, and scrubbing it again changes nothing. My list is the test's, written before I
    read the build, and kept to myself until my hand-off (cl-albo1 msg 300).
  - **V4, nothing else taken** (Done when 2): generated lines of dalbo's ids, run and block ids, 40-hex hashes, branch
    names, slice ids, paths and `git@github.com:o/r`, mixed with ordinary words: each comes through unchanged.
  - Both reach the scrubbing through `scrubWords` and `scrubText`, the two functions the contract names (Design 1,
    clarified at `0984d3b`), and never a module it doesn't. The row itself is the binary's, read back by `facts export`
    in V1 and V3.
- **Conformance, browser, repo:** none. The scrubber is pure and in `src/` (Design 1), so the browser rule holds of it
  as of the rest. Nothing reaches another repo.
- **e2e:** V5 and V6 are each a person's whole objective in one view: type a command wrong, then read what was kept.
  None past them: the secret is either kept or not at the row, and V1 to V10 read the rows.
- **Misbehaviour:** V8's empty read and its open-quote line; V3's open quote.
- **Things at once, and kills:** none. The drain's two writers are slice-013a's, held by R13; this slice adds a step to
  the drain, not a writer.

## The schemas (the unit tests')

None new. `commandRan` and `runEnded` keep their fields and lengths.

## The scenarios

- **V5, `usage.feature`, a new tag after USAGE-04:** a mistyped `--relay` refused, its row read. `pnpm dalbo slices
  --rely ws://someone:a-secret@localhost:9/ --author devalbo` exits 2. The row of `slices` names
  `--rely <withheld>` and holds neither `someone` nor `a-secret` (Design 1, amended, A2: a command not read keeps its
  names and options, each other word withheld). One with no shape (`--rely hunter2`) holds `<withheld>` in its place. Each is one word, quoted in the line as any
  word with spaces is (Design 1, clarified at `0984d3b`).
- **V6, `cmd.feature`, a new tag after CMD-07:** a block with a mistyped `--relay` in a dalbo line, read back by
  `pnpm dalbo usage --block`: the line shown with the kind in the secret's place, and nothing of it.
- Every scenario there now passes unchanged, in all four sets.

## The docs

- **V9, read at the sign-off** (Done when 3): the data page's `commandTyped` names the scrubber, its kinds and its words,
  and says it's best effort, with the stray password and Evolu's secrets missed and `npm:foo@1.2.3` and `mailto:` taken.
  Its two "on its branch till it lands" of slice-013a are mended. The README says the same. The catalog says it
  once, where it says what's recorded of a command, and no command's options or output are said to change (Done when 3,
  clarified at the reconciliation, C2, `a944a6f`). Each read against the build, not the plan.

## By hand, once

- **`bin/scrubCheck.ts` over the real rows** (Done when 2): over an export of the shared store devalbo gives me, and over
  every message on `records`, each `by-*/msg-*.md` given by `--text`, in one run. Its output kept in the verification
  record, what it would change named: `--relay`'s value and slice-012a's own examples only. No copy of the shared store (cl-albo1 msg 320).
- **Timings:** `DALBO_TIMINGS=1` on `slices` and `slice set`, before and after, the recording's own cost within slice-013a's
  10 ms (Design 24 there).

## What it changes that it didn't say

Read for at the sign-off, by the whole change against the plan's Affects. Said already: `<withheld>` becomes
`<withheld: a relay address>` in new rows of a command read, and `usage --block` shows the new words. Anything else a user or a script
could see, such as a mistyped command's row now with fewer words than typed, or a refusal's text, is listed here then,
with who it touches.

## What "done" means

- V1 to V10 built on `slice-012a.verification`, each failing until the code it checks is there, merged once at the
  reconciliation (building.md 2), and each shown failing once when what it checks is broken.
- Nothing regressed: every test and fixture matching `<withheld>` run; R1 to R13 and every scenario, in all four sets;
  `pnpm check --force` at the head handed off.
- `bin/scrubCheck.ts`'s run by hand, its output kept.
- Every change it didn't say, listed above, each told to whoever it touches.
- The sign-off, in `slices/slice-012a/reviews/sign-off/by-cl-rv1.md` on `records`, naming each run.

## Verification record

| Check                | Commit    | Run                                                                                                                                                                                            | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V2, V4               | `e319adc` | `vitest run --config vitest.property.config.ts` on the two files, before the build                                                                                                             | both fail: `src/recording/scrub.ts` isn't there                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| V1, R10              | `ef44380` | `vitest run --config vitest.integration.config.ts tests/integration/scrubbed/fields.test.ts`, before the build                                                                                 | both fail on the scrub: `<withheld>` where the kind goes; the token half kept at the 8,000 cut (`ghp_R4nd0m`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| V3, V7               | `83c0a29` | the same, `block.test.ts`                                                                                                                                                                      | V3 fails on the token kept in `cmd`'s row; V7's note kept as written passes, its `commandRan` fails, holding the secret                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| V8                   | `4a8c632` | the same, `check.test.ts`                                                                                                                                                                      | all three fail: `bin/scrubCheck.ts` isn't there; the fixtures written by the real binary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| V10                  | `a51ec70` | the same, `drain.test.ts`                                                                                                                                                                      | the first fails, the drained row holds the token; the second's row is the same in both stores, its id too, and fails only on the write's own secret (V1's)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| V5, V6               | `aa76f24` | `vitest run --config vitest.scenarios.config.ts --project scenarios-on-sqlite-store` on `usage.feature` and `cmd.feature`                                                                      | USAGE-05, USAGE-06 and CMD-08 each find the row or the line and fail only on the kind's word; the other 10 pass                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Done when 2, by hand | `eb7689b` | `node packages/dalbo/bin/scrubCheck.ts <the shared store's export, devalbo's export-1> --pending ~/.local/share/dalbo/pending/a5e9d7879587.jsonl --text <every by-*/msg-*.md on records, 828>` | exit 1, "it would change 33": 28 message lines, each slice-012a's or slice-012b's own example (`--relay`'s value, a key, `api_key=`, `password=`, `npm:foo@1.2.3`); 5 rows, each a command dalbo couldn't read, holding no secret (`slice view slice-003a3`, `help slice`, `slik`, `help slice add`, `slices --own cl-albo1`), withheld by A2, which Done when 2's words don't yet name. Rows read: 72 sliceAdded, 75 sliceStateSet, 45 sliceOwnerSet, 20 sliceStartedOnBranch, 16 rowLabelled, 71 commandRan, 1 repoNamed; the pending file 75 rows. The changes kept in the sign-off. |
| Timings              | `eb7689b` | `DALBO_TIMINGS=1`, scratch stores, 7 runs each, `main`'s dalbo at `26de0fb` and the branch's                                                                                                   | medians, dalbo's own "in all": `slices` 12.0 ms and 14.2 ms; `slice set` 17.1 ms and 19.3 ms: 2.2 ms each, within slice-013a's 10 ms                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| A5, A6               | `69ef871` | `scrubPlaces.test.ts` and V1's A5 and A6 case over `b76bc42`                                                                                                                                   | every command fails: a token after `--author`, `--owner` or `--asked-by` kept (cl-rp1's leak)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| A5's three, C12      | `72bacd4` | V1's three cases (cl-albo1 msg 385) over `a0ec962`, and with C12's shape check taken out of `secrets/unread.ts` by hand                                                                        | pass at `a0ec962`; with C12 out, `slice start <withheld> --onto ghp_… --rely <withheld>` keeps the token, so case 2 fails; put back, the diff clean. No build has A5 without C12 (`7cff540` brought both)                                                                                                                                                                                                                                                                                                                                                                               |

## What went differently from the plan, and why

- **My list of secrets was written at the build, not before I read the other half** (V2, "written before I read the
  build, and kept to myself until my hand-off"). It was never in a file before 2026-12-15 18:10 UTC; I wrote it then, in
  `tests/property/secrets.ts`, from Design 1's table, after reading cl-vk7's implementation plan (allowed once both were
  handed off), which quotes a few of the design's own examples. No code of the build had been written. So it's less
  independent of the implementation than the plan said: its kinds are the design's, its values my own.
- **V3's git line is only in a refused block.** Tests never run real git, and a block's git line would run it; so V3's
  block that runs has an `echo` line with a secret (judged by shape alone, as git's is), and a second block, refused
  before any line runs by its `git push`, holds the git line and the open quote, read back from `cmd`'s own row.
- **V5 runs `usage`, not `slices`, with the author by `DALBO_AUTHOR`.** A slice command in the scenarios is given the
  tests' relay, whose own word, `<withheld: a relay address>`, would satisfy the check whatever the scrubber did; and
  words not read can't name an author, so a row needs `DALBO_AUTHOR` (R9). Two steps added to read a kept row back
  (`the row kept of … names` and `doesn't name`, by `facts export`), and one for `usage --block … doesn't name`.
- **V10's second case is made, not written by hand:** a write on SQLite alone keeps its row pending with `missing`
  `["evolu"]` (slice-013a, Design 16); `facts copy` levels the pair for its slice, and the pair's next write drains it.
- **The integration tests' folder regrouped before it grows** (devalbo, 2026-12-15, asked my msg 130 question: "Regroup
  first, in 012a"; the plan's step 0 at `413e9eb`): the scenarios' four steps files into `tests/integration/steps/`
  (`1c6fb42`), the folder 22 to 19, and 20 with `scrubbed/`, which holds V1, V3, V7, V8 and V10. slice-017's row for it
  comes down to 20 at whichever merge of `main` meets both.
- **Four faults of my own, found by running the checks over cl-vk7's steps at `6a67b74`** (cl-rv1 msg 133): V2 and V4
  gave `scrubWords` the reader's `{word, part}` rather than each word's `Part`, as the contract has it, so V4 passed
  without testing anything and V2 failed for the wrong reason; my OpenAI key was shorter than a real one, and than the
  build's shape (`e310d69`). V1 named a login only as `a login`, and V3 refused a word quoted inside its line, which the
  contract asks for (`3e94bc0`). Each check's failing before the build (the record) was true, but for V2 and V4 not for
  the reason it said.
- **Design 1 amended at the build** (cl-albo1 msg 362, `6969362`, from devalbo's answers): `<withheld>` and
  `<withheld: <kind>>` in place of the redacted words (A1), a login one kind; a command not read keeps its names, its
  options as typed and its safe values, every other word `<withheld>` (A2). The checks taken to it at `8831328`: V4 now
  through `--because`'s value in a command read, V1's 8,000 cut through a block's long line, since a command not read
  keeps too little to straddle. Two contract questions asked first (cl-rv1 msg 137): a safe free-text value in a command
  not read, and `scrubWords`' argument, taken as the reader's list as built.
- **A fifth fault of mine, and a finding withdrawn for it:** V1's and V3's blocks had ids the block's rule refuses
  (`blk-v3`, `blk-cut`; a word, then a count, as `checkpoint-13`), so each `cmd` was refused for its words; over
  `2ead9bd` I took the rows that came back for a build fault, F (cl-rv1 msg 147), and withdrew it (msg 148). Valid ids
  at `ecff867`. Design 1's A4 (a command over its most refused, cl-albo1 msg 367) and C9 taken in the same commit.
- **A leak my checks missed, found by cl-rp1 at the landing** (its msg 86): in a command dalbo couldn't read, a secret
  given as the value of a safe option that names an agent (`--owner`, `--author`, `--asked-by`) was kept, as C7 kept
  such values whatever they held. V2 put secrets after `--because`, `--relay` and mistyped options, never after a safe
  option in a line not read, so it couldn't see it; my sign-off said nothing of a secret survives. Reworked into the slice
  as A5 and A6 (cl-albo1 msg 382). V2 gains the place: `scrubPlaces.test.ts`, every command's every valued option, three
  secrets, next word and `=`, in a line not read; V1 a case of each. Both seen failing over `b76bc42`, every command
  keeping a token after `--author` or `--owner`.
