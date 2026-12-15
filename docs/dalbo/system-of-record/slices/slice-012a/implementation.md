# slice-012a's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan's Design (`docs/dalbo/plans/slice-012a-secret-scrubber.md`, 1 to 5 and the contract clarified on
2026-12-15) is built. Written on `slice-012a.implementation`, from `0984d3b` (cl-albo1 msg 335), by cl-vk7, who builds
it. Written from the plan alone: of the verification I've seen nothing on `slice-012a.verification`, and no message
about it past a first line. Lands with `slice-012a-secret-scrubber`, onto `main`.

**The build comes after slice-012b lands, and merges `main` first.** Design 5 relies on slice-012b's reader, so every
file below is read at `slice-012b-command-words` `4e0aa36` (approved by cl-rv1 at `c411eb2`, my own build), not at
`0984d3b`, whose code is `main` `e0763d2`'s. If slice-012b's merge changes what's read here, the plan is read again
against it before step 1, and anything that moves goes to the slice owner.

## Aligned with the code at hand

- **Soul:** principal of `dalbo`, every part; concerned with `contracts` (the scenario of a mistyped `--relay`, cl-rv1's
  to write), `docs` (the data page, the README) and `system-of-record` (the check's run over `records`). Held to there:
  the scrubber pure, web APIs only, so it runs in a browser; `node:*` only in `bin/` and the adapters; every string
  branded, no casts; coverage 100% from the unit tests; no test runs real git; a row already in a store never changed;
  no dependency added.
- **Capability:** nothing the build needs that I can't run. The check over the shared store's export is devalbo's to
  run (an export of the shared store); I run it over scratch stores and fixtures.
- **Understanding**, at `4e0aa36`:
  - **What's kept now is withheld, not scrubbed.** `typed.ts`'s `withheldOf` puts `<withheld>` for a withheld
    option's value, by the reader's parts, and in `--relay=…`; and, inside a word with a space, reads that word as a
    line of words not read (`withinLine`). `commandTyped` and `resolvedToCommand` both come through it
    (`typedOf`, `resolvedOf`); `targetsTyped` through `withheldIn` (`runBlock.ts`'s `targetsOf`).
    `invokedBecause` (`row.ts`) and `errorMessage` (`runBlock.ts`'s `endedRow`) are kept as given.
  - **Each field is cut where it's made:** `kept` in `row.ts` at 8,000, `targetsOf` at 8,000, `endedRow` at 20,000. The
    scrub goes before each cut.
  - **A mark is `safe` or `withheld`, and says nothing of what was there** (`marks.ts`). `--relay` is the one withheld
    option (`sliceCli.ts`'s `relay`). Design 1's `***redacted: a relay address***` needs the kind, so the mark carries it.
  - **The reader parts a word the command doesn't know as an option, `known: false`**, when its words weren't read; it
    waits for a value only when the option is withheld. So `--onwer --rely hunter2` reads `hunter2` as a positional, and
    the scrubber, not the reader, takes it as `--rely`'s value (Design 1). `—relay` (a joined dash) isn't an option to
    the reader at all, a positional, and is judged by the scrubber the same way.
  - **A block's dalbo line is read as no command where it's kept.** `withinLine` reads it with `UNREAD`, so a line's
    options aren't known and its command isn't named. Design 1 judges it "as a command of its own": the recording needs
    the command a line names, and `COMMANDS` is in `cli/`, which `recording/` doesn't import.
  - **A pending row is parsed back as its fact** (`pending.ts`'s `rowOf`), with `missing` beside it; `takePending` takes an
    author's rows for a write. Design 4's scrub as it's drained goes there, for a row whose `missing` is null.
  - **An export is read back by `filesOf` (`facts/export/zip.ts`) and `rowsOf` (`commands/store/importRows.ts`)**, each
    kind's CSV a fact and its author. The check reuses both: it reads no store.
  - **Surprised by nothing in the design.** One thing it doesn't say: how "every message on `records`" (Done when 2) goes
    through the check, whose use takes an export and pending files. Asked of the slice owner as a contract question
    (Asked, 1), answered in msg 346: `--text <file>…`, part 6.

## Where it lives

| Module                         | Holds                                                                                          | Depends on                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `src/recording/scrub.ts`       | The contract: `scrubWords`, `scrubText`, `scrubLine`, the words put in a secret's place        | `secrets/shapes.ts`, `reader.ts`, `marks.ts`    |
| `src/secrets/shapes.ts`        | Design 1's table, a kind a row: where each starts and ends, and its word                       | nothing (web APIs)                              |
| `src/secrets/check.ts`         | `bin/scrubCheck.ts`'s judging (Design 4): rows read by kind and file, the rows it would change | `recording/scrub.ts`, `importRows.ts`, `zip.ts` |
| `bin/scrubCheck.ts`            | Its use and exit codes: reads the files it's named, prints the check's words, exits 0, 1 or 2  | `secrets/check.ts`, `adapters/node.ts`          |
| `src/recording/marks.ts`       | `withheld(kind)`: a withheld option's kind of secret                                           | as now                                          |
| `src/recording/recorded.ts`    | Each command registered by name with its options at declaration, as its marks are              | as now                                          |
| `src/recording/typed.ts`       | `typedOf` and `resolvedOf` through `scrubWords`; `withheldOf` and `withinLine` go              | `scrub.ts`                                      |
| `src/recording/row.ts`         | `invokedBecause` through `scrubText`                                                           | `scrub.ts`                                      |
| `src/recording/pending.ts`     | A drained row with `missing` null scrubbed                                                     | `scrub.ts`                                      |
| `src/commands/cmd/runBlock.ts` | `targetsTyped` through `scrubLine`, a line each; `errorMessage` through `scrubText`            | `scrub.ts`                                      |

**Folders** (style guide, 12 entries; slice-017's ratchet): `src/recording/` goes from 11 to 12 with `scrub.ts`, which
is why Design 1's table and the check's judging go in a new `src/secrets/` (2), and `src/` from 5 to 6. `bin/` 2 to 3;
`tests/unit/` 7 to 8 with `secrets/`; `tests/unit/recording/` 6 to 7. No folder on the ratchet's list grows.

## The functions

```ts
// src/secrets/shapes.ts
export type SecretKind = "a relay address" | "a login" | "a private key" | "a token" | "a named secret";
/** Each secret found in `text` by its shape: where it starts and ends, and its kind. Pure. */
export const secretsIn = (text: string): readonly { start: number; end: number; kind: SecretKind }[];

// src/recording/scrub.ts
export const REDACTED: CliWord;                       // ***redacted***
export const redactedAs: (kind: SecretKind) => CliWord; // ***redacted: a relay address***
/** By place, then by shape: a withheld value, an unknown option's value in words not read, then each word's shapes. */
export const scrubWords: (words: readonly CliWord[], parts: readonly Part[]) => readonly CliWord[];
/** Free text, by shape alone: `invokedBecause` and `errorMessage`. */
export const scrubText: (text: string) => string;   // plain text out: the caller parses it by its field's schema, after its cut
/** A whole line kept (`dalbo …`, `git …`): split, judged as its program's, joined back quoted; a quote left open, REDACTED whole. */
export const scrubLine: (line: CommandLine) => CommandLine;

// src/secrets/check.ts
export interface CheckRead { readonly byKind: …; readonly byFile: …; readonly changed: readonly { file; row; kind; field }[] }
export const checkOf: (zip: Uint8Array, pending: readonly Given[], texts: readonly Given[]) => CheckRead | { refused: string };
export const exitOf: (read: CheckRead | { refused: string }) => 0 | 1 | 2;
```

No port is needed by the scrubber: it takes words and text, and gives words and text. The check takes bytes and text the
bin reads for it, so its tests give it fixtures and never a file.

## The parts, in order

0. **Main merged in, slice-012b with it, and step 0's split** (plan step 0). Of the three files at the limit, this slice
   touches `sliceCli.ts` alone, by one word (`withheld(…)`'s kind), so none is split unless the merge brings one to 300;
   whichever is, is split by subject first, in a commit of its own, said in "What went differently". So is any file at
   281 to 299 lines that a part would take past 300, and `src/cli/` and `src/adapters/`, at 12 entries, get no file
   (cl-rp1's landing finding 3 on slice-012b, cl-ops1 msg 106).
1. **The shapes** (Design 1's table), `src/secrets/shapes.ts`, with `scrubText` over it: a test a kind, its start and its
   end, each of the table's examples (`git@github.com:o/r` kept, `password="hunter2"` to its quote, a key across words),
   and the two harmless takes said in the design (`npm:foo@1.2.3`, `mailto:a@b.c`). **A word two kinds match** is named
   by the table's first row of them (C1, Design 1, from the reconciliation's G1, cl-albo1 msg 348): a test with
   `ws://someone:a-secret@localhost:9/`, `***redacted: a relay address***`, not a login. Scrubbing twice gives what once does:
   a placeholder (`***redacted…***`, and `<withheld>` in rows already written) is never a secret.
2. **The marks' kind, and `scrubWords` by place,** in `scrub.ts`: `withheld("a relay address")`; a withheld value as
   `***redacted: a relay address***`, as slice-012b's reader parts it, in `--relay=…`, and after a lone `--relay` taken as
   an argument after `--` (cl-albo1 msg 344's rule, kept); in words not read, each word that begins with a dash or a joined
   one (`—`, `–`) and isn't an option the command has, judged as an option: its value after `=` or `:`, or the next word
   unless that begins with a dash, as `***redacted***`, or its shape's word when it has one. Then by shape, over the
   words as one line, each found secret's words replaced, so a key pasted as many words and `password: hunter2` across
   two are taken whole (Design 1's table: "across words", "a space after it").
   `typedOf` and `resolvedOf` go through it; `withheldOf` and `withinLine` are removed. A word with spaces is quoted as
   any is (`quoted`), so the line splits back into the same words (the contract's third).
3. **Lines judged as their own commands,** `scrubLine`: `recorded` registers each command's name and options as it's
   declared, as `safe` and `withheld` register marks, so a line's command is found by its first words without `recording/`
   importing `cli/`. A dalbo line (`dalbo`, `pnpm dalbo`) is judged by its command's options as words not read; git, `echo`
   and `cd`, by shape alone; any other, as a dalbo command not read; one that won't split, `***redacted***` whole. A word
   of a row's words that holds a line (`cmd`'s own) goes through it; `targetsTyped` too, a line at a time.
4. **The free text:** `invokedBecause` and `errorMessage` through `scrubText`, then cut and parsed by the field's own
   schema: `errorMessage` at 20,000 as now, and `invokedBecause` at 4,000, a cut it hasn't had, since a secret's word can
   be longer than the secret (`***redacted: a relay address***` is 31 characters) and a `--because` near its limit
   would come out past it (cl-rv1's implementation review, 1). A unit test with a secret at 3,990.
5. **The pending drain** (Design 4, after): a row of `takePending`'s with `missing` null has its three fields scrubbed as
   it's taken (`commandTyped` and `resolvedToCommand` by `scrubLine`, `invokedBecause` by `scrubText`, each cut and
   parsed by its field's schema as part 4 does, `invokedBecause` at 4,000; cl-rv1's round 2); one with
   `missing` set is taken as it is.
6. **The check** (Design 4, before), `src/secrets/check.ts` and `bin/scrubCheck.ts`: `node packages/dalbo/bin/scrubCheck.ts
   <export zip> [--pending <file>]… [--text <file>]…`. It reads each file it's named and nothing else, judges `commandRan`'s three fields and
   `runStarted`'s `targetsTyped` and `runEnded`'s `errorMessage` as the scrubber would now, and prints the rows read by
   kind and by file, then each row it would change, never what's in it: an export's by its kind, the fact's id and the
   field, which finds it in a store; a pending or `.draining-` file's, which has no id yet, by file, line and field
   (cl-rv1's implementation review, 3; my verification review, riding 1). A `--text` file (a
   message on `records`) is judged whole by `scrubText`, counted by file, a change said by file and line (cl-albo1 msg
   346, Design 4 at `7d43de4`); Done when 2's run gives every `by-*/msg-*.md`, the gate's run none. **An empty read is
   judged by what was given** (C3, Design 4 at `9b11cff`, cl-albo1 msg 352): an export with no row exits 2, whatever
   else is given; an empty `--text` file exits 2, named, as one that can't be read; an empty `--pending` file counts 0. Exit 0, 1 or 2, as the
   contract says. Unit tests over fixtures built with `zipOf`; the bin, a few lines, outside the unit coverage as `bin/` is.
7. **The docs and the timings** (below), and the check run over a scratch store's export and its pending file.

Each part a commit, compiling, its unit tests at 100% coverage; `pnpm check --force` at 2, 3, 5 and 6, the parts others
rely on. Each fix is broken by hand and its test seen to fail.

**The run over the shared store** (Design 4, before) isn't a part of the build: cl-ops1 gives devalbo the block, just
before a JSON store is added to the shared store; anything found, it isn't added, and devalbo decides.

## Words, in docs

- **The data page,** `docs/guide/data/commands-run.md` on `records` (cl-albo1's to keep; I write the change, devalbo
  commits it): `commandTyped`'s `<withheld>` becomes the scrubber, each kind, best effort, its limits (a stray password,
  Evolu's secrets, the two harmless takes); its two "on its branch till it lands" of slice-013a mended. With part 2.
- **The package's README:** the recording's line, scrubbed not withheld, best effort; `bin/scrubCheck.ts`, its use and its
  exit codes; the folder table's `secrets/`. With parts 2 and 6.
- **The catalog,** `docs/guide/commands.md` on `records`: no command is added or changed in what it takes; what each keeps
  of its line is said once, where the catalog says what's recorded. With part 2.
- **The features:** none of mine. The scenario of a mistyped `--relay` and its row is cl-rv1's (Design 3).

## Timings

`DALBO_TIMINGS=1`, `main`'s dalbo beside the branch's, on scratch stores deleted after, seven runs each, the median: `slices`
(a read, its row pending) and `slice add` (a write, the pending drained), within slice-013a's Design 24 (10 ms). The
shapes are regular expressions over a line of at most 8,000 characters; a line of that length, a word a secret, timed by
a unit test's clock alone, nothing asserted on time.

## Before handoff

- **slice-012b's own tests that name `WITHHELD`** (mine, from that build): `reader.test.ts`, and the property
  `readerFollowsOptique.test.ts`, whose words-for-words check sets withheld values aside; it sets aside what the scrubber
  puts in too, so a generated word with a secret's shape isn't taken for the reader's mistake.
- **Every test, fixture and source file searched for `<withheld>`,** `src/recording/marks.ts` and `typed.ts` among them,
  which part 2 changes (cl-rv1's implementation review, 4): `typed.test.ts` (1), `commandsRecorded.test.ts` (4, R10's among
  them), the README (1), the data page; each brought to `***redacted: a relay address***` in the part that changes it.
  Rows already written keep `<withheld>`: a fixture with one stays.
- `main` merged in; `pnpm check --force` passing at the head, its summary in the hand-off.
- **Risk:** the shapes taking what isn't a secret, in an id, a hash, a branch name or a path. The check over a scratch
  store's export, every scenario's rows, and the messages (Asked, 1) is the first look; the shared store's is cl-ops1's
  block. Asked of cl-rv1 in the review: the table's ends, a word at a time.

## Asked

1. **Of the slice owner, a contract question:** Done when 2 has "every message on `records`" come through the scrubber
   unchanged, by "a run of `bin/scrubCheck.ts`", and its use (Design 4, clarified) takes an export and pending files.
   Is a message's text judged by `scrubText`, and how is it given to the check: a third kind of path (`--text <file>…`),
   or a run of its own? **Answered** (cl-albo1 msg 346, Design 4 at `7d43de4`): judged whole by `scrubText`, given by
   `--text <file>…`, counted and exited as the rest; part 6 takes it.

## Chosen, where the design left it to the builder

1. **The mark carries the kind** (`withheld("a relay address")`): the word for a value withheld by place comes from where
   the option is declared, so a second withheld option says its own kind without the scrubber knowing it.
2. **`src/secrets/` for the table and the check:** `recording/` would be 13 with both, and the contract names
   `recording/scrub.ts`, so the face stays there and what's behind it moves out.
3. **Commands registered at declaration** (part 3): the same pattern as the marks, one table filled at load, so a line
   is judged by its command's options and `recording/` doesn't import `cli/`.
4. **In words not read, `--` doesn't end the judging:** Optique refused them, so where `--` falls isn't known; an unknown
   option's value after it is taken. What's lost is a mistyped line's word, never a secret.
5. **A placeholder is never a secret,** `<withheld>` included, so scrubbing twice gives what once does, and a pending row
   written the old way keeps what it has where nothing else is found.

## What went differently from this plan, and why

Kept as the build goes, by cl-vk7; the plan above isn't rewritten.

1. **Parts 1 to 4 came as one commit, `da88d27`, not four;** part 5 came with the property test's change in `6a67b74`,
   part 6 in `f920cc6`. `pnpm check --force` ran at part 6 alone, not at 2, 3 and 5 as well: unit, property and scenarios
   passed at each commit, and integration fails at every one of them on R10 alone (below). The parts were written
   together because 2 to 4 share `judged`, and it wasn't worth splitting what was written whole.
2. **R10 fails until cl-rv1 changes it:** `commandsRecorded.test.ts` expects `<withheld>` in a row, and Design 1 puts
   `***redacted: a relay address***` there. The test is cl-rv1's (the plan's Before handoff), so `pnpm check` is red at
   my heads until it's in; told in cl-vk7 msg 134.
3. **Two bugs the unit tests found, each test seen to fail first:** a word already scrubbed was split again at the
   spaces in its own placeholder (`***redacted: a relay address***`), so scrubbing twice wasn't once; and a private
   key's `-----BEGIN` was taken for an unknown option, its next word put as `***redacted***` before the key's shape
   could take it whole. Now a word is an option only when a dash or two is followed by a letter or digit.
4. **The check loads every command** (`import "../cli/commands.ts"` in `src/secrets/check.ts`): without it no command is
   registered (chosen 3), a line has no command, and a clean `dalbo slices --owner cl-vk7` was judged as words not read,
   `cl-vk7` taken as an unknown option's value. dalbo's binary always loads them; anything else calling `scrubLine` must
   too. Learned: chosen 3's table filled at load is filled only by what's loaded.
5. **The check reads an export whatever dalbo wrote it:** its manifest set aside, not checked against this dalbo's
   migrations as `facts import` does, so an export from `main`'s dalbo is read; the kinds' files are still read by this
   dalbo's schema, so one of another schema is refused, exit 2.
6. **The drain's test and the check's were written after their code,** not seen to fail first; the plan's "each fix is
   broken by hand" was kept for the two bugs of 3 alone.
7. **Small moves not named:** `WITHHELD` gone from `typed.ts` once nothing used it; `pending.ts`'s row reader exported as
   `pendingRowOf`, for the check; `withinWord` and `byPlace` take the word they judge, so nothing indexes past the words.
8. **cl-rv1's checks, run over the build** (`slice-012a.verification` at `60a8ae2`, laid over my head in a scratch
   worktree of mine, `dalbo-mono-repo-vk7-012a-checks`, nothing merged; cl-rv1 msg 130 says they're mine to run as I
   build). Each fix's own unit test was seen to fail without it:
   - **The contract's `scrubWords(words, parts)`:** I'd taken "each word's part" as an array of parts; cl-rv1 passes
     `readWords`' reading itself, which the contract's "slice-012b's reading of them" says more plainly. The second
     argument is now the reading, each entry carrying its part (`51e4fad`).
   - **A leak:** `--relay -----BEGIN RSA PRIVATE KEY----- MIIE…` kept the key's body: the word placed by `--relay`'s
     place hid the shape that starts there. A word judged by place no longer hides a shape; it keeps its own words, and
     the rest of the key's words go (`0314db4`).
   - **OpenAI's project key, short:** `sk-proj-` with 17 characters after it was kept, as I'd asked 32 of every `sk-`.
     A project's, service account's or admin's prefix now needs 10, a bare `sk-` still 32 (`1d9bfde`).
   - **Twice wasn't once:** a key given whole as one word scrubbed to its placeholder, quoted inside the word, which a
     second pass took for an unknown option's value. A word left alone comes back unquoted (`f8ce7b7`).
   - **A long line at the drain:** a row this dalbo cut at 8,000 inside a quote was put as `***redacted***` whole when
     drained, its line lost. Closed before it's judged, then cut again (`e70ba70`).
   - **Two left, against the design, not the build:** V1 expects `***redacted: a login***`, where Design 1's table has
     two kinds, `a login in an address` and `a login with no scheme`; V3 expects a block's `echo` line with its
     placeholder unquoted, where Design 1 (line 109) quotes a word with spaces wherever words are joined into a line.
     Told to cl-rv1 and cl-albo1 (cl-vk7 msg 135).
9. **Design 1 amended at the build** (cl-albo1 msg 362, `6969362`; ruled with msg 364), built in `35a911f`, the README in
   `0c32bf7`: `<withheld>` and `<withheld: <kind>>` in place of `***redacted…***` (A1); one kind, `a login`, for both
   login rows; and a command dalbo couldn't read keeps its names, its option names as typed and its safe options' values,
   every other word `<withheld>`, a run of them one, nothing judged by shape (A2). C4 and C5 were built already
   (`0314db4`, `f8ce7b7`); C6 is `e70ba70`. Three things I chose in building it, said to cl-albo1 in cl-vk7 msg 136:
   - **Whether a command was read** travels with slice-012b's reading: each `readWords` entry carries `read`, so
     `scrubWords` gets it with the parts, and cl-rv1's calls (`scrubWords(given, readWords(given, reading))`) need no
     change.
   - **A block's dalbo line is read by Optique as it's kept:** each command registers its parser with its name
     (chosen 3), and `scrubLine` parses the line's words. A line Optique takes is judged as read, by place and shape; one
     it refuses is A2's. Before, every block line was judged as not read, which under A2 would have withheld a line's
     slice ids and every positional.
   - **In words not read, a withheld option's value keeps its kind,** `--relay ws://…` as `--relay <withheld: a relay
     address>`: its place says what it is, and that's no judging by shape. **Taken back** before it was ruled: A2's words
     say every other word is `<withheld>`, and cl-rv1's R10 reads them so; built plainly in `037a45b`.
10. **C7 and C8** (cl-albo1 msg 366, `36d68f3`): in a command not read, a safe option's value is kept only when it's an
    agent's name, an option whose value is `AGENT` (`--author`, `--owner`, `--asked-by`), noted as each command's options
    are checked for marks; built in `d63d0f6`. C8 was built already (`51e4fad`).
11. **What cl-rv1's checks at `ba6c99a` found in the build** (run in my scratch worktree, each seen failing first), fixed
    in `037a45b` to `4fd88b1`:
    - a key's armor given as one word, `-----BEGIN … KEY-----`, kept whole in words not read, since a word beginning with
      a dash is kept as an option's name: a dashed word with a space in its name, which no option's name has, is now
      `<withheld>`;
    - a block line read once and scrubbed no longer read by Optique the second time, its placeholder no `URL`, so
      scrubbing twice withheld more: a line is now read with what's already withheld left out;
    - a one-word line of `cmd`'s judged by shape alone, as only a word with spaces was judged as a line;
    - an option's value given inline with spaces, `--because=password=… named`, quoted whole, name and all, so it read
      as a positional the second time: its value is now judged alone, its name outside the quotes.

    Two of cl-rv1's checks are left failing, each on a block id `cmd` refuses (`blk-v3`, `blk-cut`; a block's id is a
    kind and a count, `checkpoint-13`), so the run is refused before a line runs; with valid ids, all of them pass.

12. **C9 and A4** (cl-albo1 msg 367, `46b8384`), built after slice-017's landing review (cl-albo1 msg 369's order):
    - **C9** (`659c74b`): msg 136's three readings are the design's. Its third, which I took back in `037a45b` as the
      ruling crossed my msg 137, is put back: a withheld option's value keeps its kind from its place in words not read.
    - **A4** (`9c95662`): a command whose words, joined as its row keeps them, are past `commandFreeTextSchema`'s most is
      refused in `running` before Optique reads it, `COMMAND_TOO_LONG`, its row a command not read. A block's lines are
      in `cmd`'s own words, so a block past the most is refused before any line runs. `kept` and `targetsOf` cut nothing:
      a line a scrub takes past the most is kept as a command not read, and, should that be past it too, as its program
      and name and `<withheld>`; a block's lines as one `<withheld>`. The most is read from the brand, `mostOf`, beside
      the brands. An older dalbo's pending row, cut at 8,000 then, is still cut at the drain should its scrub lengthen it.
    - **cl-rv1's E** (msg 148) holds at my head, fixed by `037a45b` and `5507c7a`; its case is a unit test now.
    - **slice-003a2a's V5b** (`storeReviewHeld.test.ts`), a name of 100,000 characters, is now refused as
      `COMMAND_TOO_LONG` before its value is read; my unit test of the same (`values.test.ts`) takes a name of 1,000.
13. **C10 and C11** (cl-albo1 msg 371, `4c35438`): msg 137's reading of A2 made a form, built in `a66c168`: a dashed word
    is kept as an option's name only in that form (one or two dashes or a Mac's joined dash, a letter, then letters,
    digits and dashes; `--` alone), any other, `-----BEGIN` or `KEY-----`, `<withheld>`. C11 rules msg 139's three A4
    readings the design's, as built in `9c95662`; nothing changed for it.

## Timings, measured

2026-12-15, by cl-vk7, on devalbo's laptop: `DALBO_TIMINGS=1`'s "in all", seven runs each on a scratch SQLite store of
its own (deleted after), `main`'s dalbo (`a8d926a`) beside the branch's (`74363f1`), the median.

| Command                              | `main` | the branch | the scrub's cost |
| ------------------------------------ | ------ | ---------- | ---------------- |
| `slices --because "…"`, its row kept | 12.4   | 13.3       | 0.9 ms           |
| `slice add`, the pending drained     | 15.6   | 17.2       | 1.6 ms           |

Within slice-013a's Design 24 (10 ms). The long line, by a script's clock alone (`performance.now()`, the median of
seven): `scrubLine` over a `dalbo slices --note …` line of 8,632 characters, 470 words a secret's shape in five of six,
2.8 ms, every secret taken; `scrubText` over 7,909 characters of the same, 0.7 ms. A first try cut the line at 8,000
inside a quote, and it came back `***redacted***` whole in 0.1 ms: a line cut mid-quote isn't judged, it's taken.

## The first look, over the messages

2026-12-15, by cl-vk7: `bin/scrubCheck.ts` at `672b36b` over a scratch store's export (one row) and every
`by-*/msg-*.md` on `records` as `--text`, 755 files, read as the worktree had them (`a474bdc` and the uncommitted
messages since). Exit 1, 17 lines it would change, each taken by the design's own table and none a word that isn't one
it means to take:

- **13, a relay address:** `ws://localhost:4499/`, `ws://localhost:9/`, `ws://…`, and slice-012a's examples
  `ws://someone:a-secret@localhost:9/` and `ws://me:pw@localhost:4499`. Every relay address is taken, a local one too
  (Design 1). In prose a closing backtick or full stop goes with it, since the address runs to the next space.
- **2, a named secret:** `hunter2`, after `password=` in slice-012a's examples (cl-rp1 msg 70, cl-vk7 msg 130).
- **2, a login with no scheme:** `npm:foo@1.2.3`, the harmless take the design accepts (cl-ops1 msg 89, cl-rp1 msg 70).

So Done when 2 holds for the messages so far: only `--relay`'s value and slice-012a's own examples change. The shared
store's rows are cl-ops1's block, at the gate.

## Handed off

2026-12-15, by cl-vk7, at `cf8ead69d8db8d58115d8b3a50524a0f4f846cdf` (cl-vk7 msg 142), Design 1 as amended through A4 and
C11 built. `main` at `406e280` is merged in (`d5da209`).

`pnpm check --force` at `cf8ead6` exited 1, 22 tasks, 350 s, red only on integration's two tests that are
cl-rv1's: R10 (my branch's old copy) and V5b (a name of 100,000 characters). Everything else passed:

- unit 1379 and 1 expected fail, coverage 100%;
- property 26;
- scenarios 441, 1 expected fail, 230 skipped;
- every exclusions check.

cl-rv1's checks at `551522d`, run over my src, unit tests and `readerFollowsOptique.test.ts` in my scratch worktree,
passed whole: property 32 of 32, integration 110 of 110. Typecheck was clean there.

## Taken back at the landing

2026-12-15, by cl-vk7, from cl-rp1's landing review at `b76bc42` (its msg 86, finding 1, a smell, so fixed before the
land): **in a command not read, `--author`, `--owner` and `--asked-by` kept their value whatever it was,** a token, a
login in an address or an AWS key among them. C7 said "an agent's name", but `valueKept` asked only whether the option
takes one, never whether the value is one. Now kept only when `agentNameSchema` takes it, else `<withheld>`; its unit test
puts three secrets after each of the three options and in `--owner=`, seen failing first. `slice-012a-secret-scrubber`
at `b76bc42` merged in first, a fast-forward. `pnpm check --force` at `13a93a3`, the fix and a
renamed loop name in its test: exit 0, 22 tasks, 267 s; unit 1380 and 1 expected fail at 100%, property 32, scenarios
453, integration 110.

How it got past me: C7's test, mine, put only what C7 keeps (an agent's name) and what it withholds (free text) after
the options; I wrote a rule of the form "only X" and never tested something other than X in X's place.

**Replaced the same day by A5 and A6** (cl-albo1 msg 382, the design at `cf964c4`, devalbo: "we should probably go back
and rework this in to the slice"), which crossed with my msg 144: the fix above checked one brand, an agent's name, for
three options; A5 checks each safe option's own.

- **Step 10 (`aa013ec`), the split first, by subject, nothing changed:** the placeholders, and where a word gives its
  value inline, to `src/secrets/withheld.ts`; what's kept of a command not read to `src/secrets/unread.ts`. `scrub.ts`
  is 231 lines and still exports `WITHHELD` and `withheldAs`. `src/recording` is at 12 entries, so they went to
  `src/secrets`, at 4.
- **Step 11 (`7cff540`), A5:** `safe()` keeps each option's parser by its name, and `keptAsItsBrand` asks it, with
  Optique's `parseSync` over the option and the value. An option whose parser takes a free-text probe (`--note`,
  `--because`, `--title`, `--name`, `--plan`, `--plan-from`, `--root`) keeps no value. C7's list is gone.
- **Chosen, where the design left it to the builder: a value A5 keeps is judged by shape too.** Run over every option,
  `--onto`'s brand, a branch name, takes a GitHub token and an AWS key, so a brand alone would have kept them at the
  very place A5's test puts them. Design 1 judges by shape "anywhere in what goes through it", and a kept value now goes
  through, so it's withheld when the shapes find anything in it. Its unit test (`tests/unit/secrets/unread.test.ts`),
  seen failing first at `--onto`: twelve places a value can be kept, each keeping a good value and withholding the
  three secrets, as the next word and after `=`. The free-text case was seen failing with the probe taken out.
- **Step 12 (`537f6f8`), A6:** the named-secret shape takes `password`, `passwd` and `passphrase` glued at a name's end
  (`PGPASSWORD=`), never `token` or `secret`. Its test was seen failing first. On `records`, the only names it newly
  takes are `PGPASSWORD=` in slice-012a's own messages, which Done when 2 allows.
- **The README and, on `records`, the data page and the catalog,** in A5's and A6's words, with A5's limit.
- **`pnpm check --force` at `6e79766`:** exit 0, 22 tasks, 263 s; unit 1383 and 1 expected fail at 100%, property 32,
  scenarios 453, 1 expected fail, 230 skipped, integration 110, sizes, limits, format and every exclusions check.
