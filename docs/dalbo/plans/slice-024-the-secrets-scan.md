# slice-024: the secrets scan before a push, folded into pnpm check, its accepted lines approved

Branch `slice-024-the-secrets-scan`. Built by cl-vk7, signing as `cl-vk7`; reviewed by cl-rv1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/limits`' file list (git's list with `-z`, its split a pure function in `src/`); `packages/dalbo`'s secrets check (`src/secrets/check.ts`) and its bin (`bin/scrubCheck.ts`); a new approved list at the root, `secrets-scan-allowed.approved.json`; moon's `scrub` task, renamed `secrets-scan`, its files from git and its inputs widened to the whole repo; the guide's merging process, concepts and style guide. `pnpm check`'s gate holds everything it holds today, and more.

**State: slice-024 (`rp6rPpL6`, [its record](../system-of-record/slices/slice-024/slice.md)) approved 2026-12-20 by devalbo, at the draft's blob `e1ac617` (this line, its interview row and its story line aside), with what rides on it established and recorded here: slice-025 (`K1K-pJwQ`, [its record](../system-of-record/slices/slice-025/slice.md)), the secrets scan at the records' checkpoint, before its push, backlog item 155 (devalbo: "make it a slice") ("did we create backlog item for record's archive step? do that, then i approve"), after cl-rp1's design review (three rounds) and cl-vk7's and cl-rv1's contract points; drafted and interviewed by cl-albo1 the same day; to be done before slice-012c (devalbo, 2026-12-20: "yes, do the small slice first"). Added as slice-024 (`rp6rPpL6`).**

**A1, in halves** (devalbo, 2026-12-20: "verifier for 24 should be working on verification parts in parallel with implementation, though"; planning.md, Exceptions: "Security, however small: both halves"): cl-vk7 writes the implementation, cl-rv1 the verification, apart and at once (planning.md 2), neither reading the other's until its own hand-off; cl-albo1 reconciles (planning.md 3, building.md 2); cl-rp1 reviews the landing as plan reviewer, with cl-rv1 as verifier (merging.md 2).

**A2, the contract's questions answered** (cl-albo1 msg 438, 2026-12-20, its words; asked by cl-rv1, msg 204; 1 is devalbo's):

1. **End to end, scenarios: the features' runner widened** (devalbo, 2026-12-20, asked whether integration tests or scenarios: "Scenarios, runner widened"; the guide's Gherkin rule 12). The runner gains a step that runs a check's bin, as `When scrubCheck runs with --repo --allowed secrets-scan-allowed.approved.json`, its `Given`s putting files, an allow list and git's list in place, git's list served by a stand-in `git` on the `PATH` the step puts there, never real git (AGENTS.md: tests never run real git). Design 2's "git's own call, by `pnpm check`'s run" now has this beside it. Where Done when says "a scenario each", it holds as written.
2. **A row whose `why` or `approved` is blank is refused, exit 2:** the schema takes each as a non-empty branded string, so a list holding one can't be parsed, as Design 3's "a list that can't be read or parsed is exit 2". So a row pasted from `--row` unfilled never passes a match.
3. **`--repo` scans the folder it's run in,** every path as git lists it from there; a row's `file` is that path. moon runs `secrets-scan` at the root.
4. **What `--row` prints:** each row a JSON object, one a line on stdout, `sha256` as 64 lower-case hex digits, `why` and `approved` as `""`; every other word on stderr.
5. **The report's lines:** `  <file>:<line>: <kind>` each, the stops under `it would change N:`, the allowed under `allowed N:`; `left out: 1 empty, 2 gone` only when there's any; a run with a stop and a refused row says both. Where `scrubCheck` prints a stop now, it keeps its words.
6. **`--allowed` with an export or `--text`,** no `--repo` or `--row`: the usage, exit 2.
7. **"A file under `tests/`":** a path with a folder named `tests` anywhere in it, or under `docs/dalbo/features/`.

**Taking a row out needs no word from devalbo** (cl-albo1, as the plan's owner; devalbo may say otherwise): it only narrows what passes, as a folder's row coming off `limits.approved.json` does. A row that matches nothing is refused (Design 3), and the refusal says to take it out.

**A3, cl-vk7's three contract points settled** (cl-albo1 msg 439, 2026-12-20, its words; cl-vk7 msg 180):

- **A3, 1, a name that isn't UTF-8:** git's bytes for it can't be read back as its path, so it's **exit 2, naming the file** (as best its bytes allow), never counted gone. Design 2's "gone means not found, and nothing else" holds with it.
- **A3, 2, every stop names its kind,** `--text`'s as `--repo`'s: `  <file>:<line>: <kind>` (A2, 5). Where A2, 5 said a stop keeps the words it prints now, the kind is added to them.
- **A3, 3, what's async:** `--repo` and `--row` alone, which hash; the judging of an export, pending rows and `--text` stays as it is. Design 5's "the check becomes async" means those two paths.

**A4, a symlink read as git commits it** (cl-albo1 msg 449, 2026-12-20, its words; proposed by cl-vk7, msg 184, at devalbo's word):

- **A4** (devalbo, 2026-12-20, asked whether to take cl-vk7's msg 184 in slice-024: "Yes, in slice-024"): to Design 2, **each listed file is looked at first without following a link (`lstat`); a link is read as its target's path (`readlink`), the text git commits, and judged like any other text, never followed.** "Gone means not found, and nothing else" holds; a link that can't be read is exit 2, as any file. The bin's read port gains this alone; the judging is unchanged.

The implementation is on the slice's branch, with no purpose branch of its own; its notes are this plan's Verification
record, Timings and "What went differently".

## Why this slice

Every candidate into `main` is scanned for secrets before its push, so no host's scanner refuses it. Today that scan has three faults:

- **Its line is too long for a block.** `scrubCheck` takes files only as `--text <file>`, and a plain block has no
  `$(…)`, so slice-022c's candidate named all 69 changed files, about 3,700 characters (devalbo: "what is going on with
  that script?"; at slice-016a's, "why is that command so long?"). Since slice-016a's land, cl-ops1 runs it ahead on a
  copy instead, its result in `landing.md` (merging.md 3, until this slice; slice-016a's retro proposal 6). Backlog
  item 139.
- **It stops on prose it has already been told is fine.** slice-022c's land stopped on six lines of its own plan, and
  slice-016a's would have on five lines of `packages/dalbo/README.md` and `src/secrets/shapes.ts`: each prose or a
  comment describing a secret's shape, no secret, and each accepted by devalbo by hand. Every later change to those files
  stops again. Backlog item 140, decided as an allow list (devalbo, 2026-12-16: "Yes, that allow list").
- **It's a second run of the same judge, at the last moment.** `pnpm check`'s `secrets-scan` task already runs the scrubber, over
  the tests and features alone; the push's secrets scan runs it again over what the candidate changed, at the land. Asked whether
  the list should apply to both, devalbo asked back, "are we duplicating the pnpm check scrub task?", and then, "i think
  we'd be fine doing this at check time, not landing". So the push's secrets scan becomes `secrets-scan`, over the whole repo, and a
  secret's shape is found at the builder's check.

## Interview

| When       | Asked                                                                                               | Answered, in their words                                                                                                                           | Leads to                                      |
| ---------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 2026-12-16 | Plans' prose about secrets: leave plans out, or write around it?                                    | "should we come up with an allow list?", then "Yes, that allow list"                                                                               | Design 3.                                     |
| 2026-12-20 | The scan run ahead by the scribe until item 139?                                                    | "fine, but should we prioritize 139?"                                                                                                              | Why; Design 5.                                |
| 2026-12-20 | A small slice for 139 and 140 before slice-012c?                                                    | "yes, do the small slice first"                                                                                                                    | The head's State.                             |
| 2026-12-20 | slice-016a's five lines and slice-022c's six the list's first rows?                                 | "Yes, all eleven"                                                                                                                                  | Design 4.                                     |
| 2026-12-20 | The list read by `pnpm check`'s `scrub` too, or only the push's scan?                               | "are we duplicating the pnpm check scrub task?"                                                                                                    | Why; Design 1.                                |
| 2026-12-20 | One scan, `scrub` widened to the whole repo, or two as first drafted?                               | "i think we'd be fine doing this at check time, not landing... or am i missing something?"                                                         | Designs 1, 5; Not covered.                    |
| 2026-12-20 | A binary file: left out by a NUL byte, by its extension, or not skipped?                            | "Don't skip them"                                                                                                                                  | Design 2.                                     |
| 2026-12-20 | Who builds it, and who reviews?                                                                     | "cl-vk7 builds, cl-rv1 reviews"                                                                                                                    | The head.                                     |
| 2026-12-20 | One slice, or 139 and 140 apart?                                                                    | "single slice"                                                                                                                                     | Design 6.                                     |
| 2026-12-20 | The scan's names: the list, the task, the process?                                                  | "let's better qualify that \"scan-allowed\" with \"secrets-scan-allowed\" and other scan filenames/processes... there can be other types of scans" | Designs 1, 3, 5; the title.                   |
| 2026-12-20 | Leave what `records` holds out of the scan, scanned at its checkpoint?                              | "Scan them in pnpm check"                                                                                                                          | Design 8.                                     |
| 2026-12-20 | The 32 other lines on `main`: accept them all as prose?                                             | "I'll go through them"; then "i reviewed 32 lines at end of [cl-rp1's review] and am OK with them"                                                 | Design 4.                                     |
| 2026-12-20 | A private key's row: refused outright, or a key matched whole?                                      | "yes, never allow a key is good"                                                                                                                   | Design 9.                                     |
| 2026-12-20 | `nodePorts.ts`'s same fault: here, or a backlog item?                                               | "Fix it in slice-024"                                                                                                                              | Design 10.                                    |
| 2026-12-20 | Approve slice-024's plan (`rp6rPpL6`, [its record](../system-of-record/slices/slice-024/slice.md))? | "did we create backlog item for record's archive step? do that, then i approve" (item 155 written)                                                 | The head's State.                             |
| 2026-12-20 | The name, now the design's changed?                                                                 | "yes, rename/make accurate"                                                                                                                        | The title; the store's name waits on item 41. |

## Goal

There's no secrets scan before a push of its own any more: `pnpm check`'s `secrets-scan` reads every file git has or
would add, but `archive/` and the records' archive, and stops only on what nobody has approved. The candidate's `pnpm
check` is the push's secrets scan, at the commit pushed, and the block has no line for it. A match devalbo accepts once
is a row in `secrets-scan-allowed.approved.json`, and never stops a check again while its text is unchanged.

## Done when

- [x] **`secrets-scan` over the repo, its files from git:** every file `git ls-files --cached --others
      --exclude-standard` gives, but `archive/` and `docs/dalbo/system-of-record/` (Design 2); empty files, and files tracked but
      gone from the working copy, left out and counted; git's list read with `-z`, a name outside ASCII scanned. _Proof:_
      the unit tests over the split, the filter and what's left out, through a port, no git run; git's own call by
      `pnpm check`'s run; `pnpm check` run twice with nothing changed, `secrets-scan` cached the second time, in the
      record. **Ticked** (cl-albo1, the reconciliation, 2026-12-20): the unit tests over the split, the filter and what's left out (step 1 and 2's row, A2's); git's own call by `pnpm check`'s run at `121a387`, `secrets-scan` 672 files; cached the second time in a scratch clone (step 3's moon row); a name outside ASCII stopped on there (step 3's real-git row).
- [x] **`sizes` the same:** `nodePorts.ts` reads git's list with `-z` (Design 10). _Proof:_ a unit test of its split,
      a pure function in `packages/limits/src/`, a name outside ASCII counted. **Ticked:** `packages/limits/src/gitList.ts`, its unit tests, a name outside ASCII among them (step 4's row).
- [x] **The allow list:** `secrets-scan-allowed.approved.json`, read only when given (`--allowed`); a match with a row
      passes and is counted as allowed; a row matching nothing, a key twice, a row for a private key, or one naming a
      test value's file, refused. _Proof:_ Design 3's unit tests, each seen failing first (building.md 1), the faults of
      Design 7 a case each. **Ticked:** the scan's unit tests, each seen failing first, and 23 faults put in, each caught (A2's row); the verification's SCAN scenarios over the refusals, 63 of 63 on the build (`reconciliation.md`).
- [x] **A row made by a run on purpose:** `--row <file>:<line>` prints a row for each different match on the line, never
      the text, each outcome of Design 5 as it says, and no stop prints a hash. _Proof:_ a scenario each, and a test over
      a stop's output. **Ticked:** `secrets-scan-row.feature`'s 8 scenarios and the verification's `--row` ones; text printed or a key given a row, each failing (step 2's `--row` row).
- [x] **Its first rows,** all 43 lines devalbo accepted, 45 rows (Design 4), each with devalbo's words and date. _Proof:_ `pnpm check` passes on `main` merged in, and fails with any one row
      taken out, tried once, in the record. **Ticked:** 46 rows, the 45 and devalbo's one for this plan's two lines ("Accept them"); `pnpm check` passes at `121a387`; any one row taken out, exit 1, each tried in a scratch clone (step 3's real-git row). `main` is still `969801a`, so nothing to merge in.
- [x] **No secrets scan in the land's block:** merging.md 3's stopgap ended, the candidate's `pnpm check` named as the
      scan; the scribe's run-ahead gone. _Proof:_ the docs review. **Ticked:** merging.md 3 on `records` now names the candidate's `pnpm check` as the scan, the scribe's run-ahead past tense (cl-vk7's docs, uncommitted there until the checkpoint).
- [x] **Never the text:** no output, row or test holds a matched text whole; the row holds its hash. _Proof:_ a test
      over the output, and `secrets-scan` itself over the tests. **Ticked:** a test over a stop's output, and the verification's SCAN-23 and 24, nothing of a secret nor its hash said; `secrets-scan` over `tests/` in every `pnpm check`.
- [ ] **The docs:** every mention of the `scrub` task named `secrets-scan` (`moon.yml`, `package.json`'s `check`
      script, `AGENTS.md`'s `pnpm check` line, the concepts, the style guide); merging.md 3, the concepts' scan, the
      style guide's test values, `commands-run.md`'s `scrubCheck` row, the backlog's 139 and 140 closed, item 155
      (the records' scan) named in the closeout; the plan's record. **Partly:** `moon.yml`, `package.json`'s `check`, `AGENTS.md`, the READMEs on the branch; the concepts, the style guide, merging.md 3 and `commands-run.md` on `records`, uncommitted until the checkpoint. **Open for the closeout:** items 139 and 140 closed, item 155 (slice-025) named.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%. **Open:** cl-rp1's landing review at the candidate's head. `pnpm check` passed at `121a387`, coverage 100%; this head adds `reconciliation.md` and these ticks alone.

## Design and contracts

1. **One secrets scan, in `pnpm check`.** moon's `scrub` task, **renamed `secrets-scan`** (devalbo, 2026-12-20: "let's
   better qualify that "scan-allowed" with "secrets-scan-allowed" and other scan filenames/processes... there can be
   other types of scans"), runs `scrubCheck --repo --allowed secrets-scan-allowed.approved.json` over the files of
   Design 2 and reads the allow list (Design 3). The candidate runs `pnpm check` (merging.md 3), so the push's secrets
   scan is that run, at the candidate's commit, the one the block pushes (slice-016a's retro proposal 6, cl-vk7's
   condition, met without a line for it), for everything the candidate brings (Design 2 says what it doesn't).
2. **Its files, from git** (cl-rp1's design point 1, cl-vk7's contract point 3: moon's globs read what git ignores, its
   own cache included, so the task was never cached, and a developer's `.env` would stop their check). `--repo` has the
   bin ask git, `git ls-files -z --cached --others --exclude-standard`, as `packages/limits/bin/nodePorts.ts` does for
   `sizes` but with `-z` (cl-rp1's 9, cl-rv1's 1: without it git quotes a name outside ASCII, `café.txt` as
   `"caf\303\251.txt"`, so the file would be counted gone and never read, with exit 0), split on NUL by a pure function: new files read before they're added, ignored ones never, what's ignored said once, in `.gitignore`. The
   list comes into the check through a port, as in `packages/limits`, so no test runs git. **Where each is proven**
   (cl-rv1's 3): the split, the filter, what's left out and the judging, by unit tests through the port; git's own call,
   one thin adapter in `bin/`, by `pnpm check`'s run, since tests never run real git. **Gone means not found, and nothing
   else:** any other failure to read a file is exit 2; git failing, or a list with no file to read, is exit 2, so an
   empty read can't pass for a clean one. Left out: `archive/` (the
   snapshot, never changed) and `docs/dalbo/system-of-record/` (the records' archive); `docs/guide/` and `docs/changelog/`
   are read (Design 8). Empty files, and a file tracked but gone
   from the working copy, are left out and counted on the summary (`left out: 1 empty, 2 gone`); the empty case's proof
   is a test, since none is empty today (cl-rp1's nit 8). **Binary files are read as text, as now** (devalbo,
   2026-12-20: "Don't skip them"): none is binary today; random bytes that match a shape stop the check, and are
   approved as a row like any other match. moon's `inputs` stay globs, for its cache alone, with `.moon/cache/`,
   `.check/`, `node_modules/` at any depth (vitest's cache is in `packages/dalbo/node_modules/`) and
   `packages/*/coverage/` left out by name; cl-rv1 tried such globs in a scratch clone, cached when nothing changed, run
   again for a changed dotfile, a new file, one with no extension and one with a name outside ASCII.
3. **`secrets-scan-allowed.approved.json`,** at the root beside the other approved lists: `[{ "file", "sha256", "why",
   "approved" }]`, `approved` devalbo's words and date.
   - **Read only when given,** `--allowed <file>` (cl-rp1's 4, cl-vk7's 5): `scrubCheck` run by hand over an export,
     pending rows or one file reads no list. With `--repo`, every row is judged; a list that can't be read or parsed is
     exit 2.
   - **What's hashed** (cl-rv1's 2): the span the scrubber takes out, `secretsIn(line, placeholdersIn(line))`, each line
     judged alone, as `scrubText` does. For `password: x` it's `x`, not the name with it; the same after `Bearer`. That
     gives the first run's 43 lines, 55 matches and 45 rows; without `placeholdersIn`, 73 and 52, the scrubber's own
     placeholders in tests. 16 of the 18 named-secret matches are 3 characters or fewer, so such a row passes that value
     anywhere in its file: known, and fine, since no real secret is that short.
   - **A match passes** when a row has its file and the SHA-256 of that span (Web Crypto, `crypto.subtle`,
     so the core stays web; never the text); it's counted on the summary as allowed, by file and line, as a stop is now.
     The hash is of the match, not its line (cl-vk7's words point): the rest of the line may change and the row still
     holds; the match moved within its file still holds; the match itself changed stops again, which is the point. Two
     equal matches in one file are one row.
   - **Refused, exit 1, each named by its file and the first 8 characters of its hash:** a row whose file and hash match
     nothing (its file gone, or the match changed), so the list holds only what's there, as `limits.approved.json`'s
     reader does; a key twice; **a row for a match of kind `a private key`, never allowed** (cl-rp1's 3, cl-vk7's 2: a
     key's match is its BEGIN line alone, the same for every key of its kind, so one row would pass any key in that
     file; Design 9); and a row naming a file under `tests/` or `docs/dalbo/features/` (cl-rp1's nit 7:
     test values are built from their parts, the style guide's rule, now held by the reader, not by hand).
4. **The first rows. The first run, made at review** (cl-rp1, cl-vk7, 2026-12-20, a scratch clone of `main` at
   `969801a`, today's `scrubCheck --text` over the 651 files outside the two archives, about half a second): **43 lines,
   55 matches, 45 rows.** The eleven devalbo accepted on 2026-12-16 ("Yes, all eleven", 2026-12-20) are 11 rows:
   slice-016a's five (`packages/dalbo/README.md` 333, 335, 336, 341; `src/secrets/shapes.ts` 69; "i accept those prose
   lines") and slice-022c's six, in its plan ("yes"). **The other 32 lines are accepted too** (devalbo, 2026-12-20, having read them by file and line at the end of cl-rp1's
   review: "i reviewed 32 lines... and am OK with them"), 8 of them under `docs/guide/`: prose in plans, the backlog and
   the guide describing a secret's shape, dalbo's own local relay address in its code, and its doc comments' examples. So
   all 43 lines, 45 rows, are the first rows, each with devalbo's words and date. Step 0 runs
   it again on `main` merged in, and anything new goes to devalbo before it's a row.
5. **How a row is made** (cl-rp1's 5, cl-vk7's 4): a stop prints its file, line and kind, never its text or its hash,
   since a short real secret can be guessed from its hash and a check's output goes into logs and messages.
   `scrubCheck --row <file>:<line>`, run on purpose once devalbo has accepted the line, prints a row for each different
   match on the line (cl-vk7, msg 179; cl-rp1's 10: 9 of the 43 lines hold several, `packages/dalbo/README.md` 335
   four), its `why` and `approved` left for devalbo's words, and devalbo accepting a line accepts each. **Its other
   outcomes** (cl-rv1's nit 4), each said in a line, never the text: no match on the line, exit 1; a private key, no
   row, saying it's never allowed (Design 9), exit 1; a file under `tests/` or the features, no row, saying test values
   are built from parts, exit 1; a match already allowed, no row for it, saying so with its row's first 8 characters,
   exit 0 if nothing else is new; a file that can't be read, exit 2. **`--row` takes `--allowed` and is refused without
   it, exit 2** (cl-rp1's 11): it needs the list to say a match is already allowed, and a row pasted in twice is what
   that stops. Each match comes out of the check as data, its file, line, kind and
   hash, so nothing is parsed back from printed lines; `crypto.subtle` is async, so the check becomes async, its
   existing tests with it.
6. **The stopgap ends.** merging.md 3's "The secrets scan before a push is run ahead by the scribe, until item 139 (slice-024)"
   is replaced: the candidate's `pnpm check` is the secrets scan, its `secrets-scan` line in `landing.md` with the
   check's summary. Its exit codes are as now: 0 read and would change nothing (allowed matches included), 1 a stop or a
   row refused, 2 can't read what it was given.
7. **The faults, a case each** (cl-vk7's list, for cl-rv1 too): two keys with one BEGIN line, a row for it refused; two
   equal matches on one line, one row, and two different ones, two rows (cl-rp1's 10); one value twice in a file; a row whose file is gone; a key twice; an ignored `.env`
   holding a secret, never read; a new file not yet added, read; a list given by hand over one file, not read. And cl-rv1's probes: git's NUL-separated bytes for `café.txt` given to
   the split, the file there through the port holding a built test value, a stop, not "1 gone"; a line holding a
   placeholder, no match; `password: x` and `passwd: x` in one file, one row.
8. **What `records` holds: the guide and the changelog are scanned** (devalbo, 2026-12-20, asked whether to leave them
   out, as cl-rp1's 2 recommended: "Scan them in pnpm check"). They reach `main` by the records' archive, after the
   candidate's check, so a guide edit about a secret's shape can stop the next builder's check on a line that isn't
   theirs: that's taken, and the line goes to devalbo as any other, its row with the next slice. The 8 guide lines are
   among the 32. Only `docs/dalbo/system-of-record/` is left out, scanned in the records' own item (Not covered).
9. **A private key's row is refused outright** (devalbo, 2026-12-20: "yes, never allow a key is good", after asking "if
   private keys are never allowed, how can a test contain the string?": a test builds it from its parts, as the style
   guide says, so its file never holds the BEGIN line whole). cl-rp1's 3, one line in the list's reader; cl-vk7's 2, a
   key matched whole to its END line, not taken: a change to slice-012a's matching for a case with no row.
10. **`sizes` gets the same fix** (devalbo, 2026-12-20, asked whether to fix `nodePorts.ts` here or as a backlog item:
    "Fix it in slice-024"): `packages/limits/bin/nodePorts.ts` reads git's list with `-z`, split on NUL, so `sizes` no
    longer skips a file whose name is outside ASCII (cl-rp1's 9, cl-rv1's 1). Its own step: the split moves
    out of `bin/nodePorts.ts` into a pure function in `packages/limits/src/`, as Design 2 has it for dalbo, since
    `listPaths` gives paths already split and no unit test reaches the bin (cl-rp1's 12); its test is of that function,
    the NUL-separated bytes for such a name, the file counted.
11. **One slice** (devalbo, 2026-12-20: "single slice"). 140's list is what lets 139's wider scan pass on `main`, so they
    land together.

**Not covered, said so** (asked by devalbo, "or am i missing something?", 2026-12-20):

- **A commit's history:** a land pushes the slice branch's commits, and a host's push protection reads each, while
  `secrets-scan` reads the files as they are. A secret written in a WIP commit and taken out later passes `pnpm check`
  and is still refused at the push. The scan this replaces had the same gap. It costs a rework, never a leak, since the
  push is refused; left as it is.
- **The records' archive:** `docs/dalbo/system-of-record/` is pushed at each checkpoint, outside `pnpm check`, and left
  out here. Its own slice, slice-025 (`K1K-pJwQ`), backlog item 155 (written and added 2026-12-20, before approval): the secrets scan at the records' checkpoint,
  before its push; and a guide line it finds there is caught before the archive brings it to `main` (Design 8).

## Implementation steps

0. `main` merged in; `pnpm outdated -r` read; the first run again on it, anything new to devalbo.
1. Design 2: `--repo`, git's list with `-z` through a port, the split and the filter, what's left out counted, the unit
   tests through the port; the thin git adapter in `bin/`; moon's inputs.
2. Designs 3, 5 and 9: the list, its schema (zod, branded), the hash, the refusals, `--allowed`, `--row`; the check made
   async; the unit tests, Design 7's faults each seen failing first.
3. Design 4: the rows devalbo accepts; `pnpm check` passing on `main` merged in, failing with a row taken out; `pnpm check`
   run twice, `secrets-scan` cached the second time.
4. Design 10: `nodePorts.ts` with `-z`, its split a pure function in `src/`, its test.
5. Design 6 and the docs (Done when's list); `pnpm check --force`; the hand-off.

## Validation

The scenarios and unit tests in `pnpm check`; `secrets-scan` passing over the repo with the first rows; the same with one
row's match changed by a byte on a scratch copy, exit 1; `pnpm check` run twice, `secrets-scan` cached the second time; `pnpm check` timed
before and after.

## Timings

The first run: about half a second over 651 files, uncached (cl-rp1, cl-vk7, 2026-12-20). At the build, `secrets-scan`'s
time uncached and cached, beside `scrub`'s over the tests and features today: it runs at every check now, not once a
land.

At the build (cl-vk7, 2026-12-20, through moon, in a scratch clone): 477 to 566 ms uncached over 669 files; cached, the whole
of moon's run 86 to 95 ms. `scrub` was 345 ms over 274 files when it came in (slice-022c).

## Verification record

| Check                                   | Commit            | Who ran it         | Result                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------- | ----------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0, `main` merged in                     | `327b3a9`         | cl-vk7, 2026-12-20 | `main` still at `969801a`, so nothing to merge. `pnpm check` before any change: passed, 23 tasks, 2 min 31 s; scenarios 469 passed, 1 expected fail, 230 skipped                                                                                                                                                                                                                                                                                     |
| 0, `pnpm outdated -r`                   | `327b3a9`         | cl-vk7             | listed, none upgraded: @moonrepo/cli 2.6.8 to 2.6.10, @types/node 26.6.11 to 26.6.12, typescript 7.1.1-rc to 7.1.2, oxfmt 0.81.0 to 0.83.0, oxlint 1.96.0 to 1.98.0, oxlint-tsgolint 7.0.2009 to 7.1.2000, pnpm 12.25.1 to 12.30.1, quickpickle 1.11.2 to 1.12.0                                                                                                                                                                                     |
| 0, the first run again                  | `2d5945c`         | cl-vk7             | the 43 lines as reviewed, and 2 new, both this plan's own: lines 118 and 163, the value after the name in Design 3's and Design 7's example. One row for both. To devalbo                                                                                                                                                                                                                                                                            |
| 1 and 2, Designs 2, 3, 5, 9             | `2d5945c`         | cl-vk7             | 60 unit tests, failing first with nothing built; then 21 faults put in one at a time, each caught: the list split on newlines, a file unreadable or misnamed passed over, an empty read passing, a key or a test value allowed, a key twice, a row for any file or any text, a stop showing its hash, `--row` without its list, and the rest. Coverage 100%                                                                                          |
| 4, Design 10                            | `40988a4`         | cl-vk7             | `sizes`' split in `packages/limits/src/gitList.ts`, 52 unit tests, coverage 100%; split on newlines again, 2 fail                                                                                                                                                                                                                                                                                                                                    |
| 2, `--row`'s scenarios                  | `40988a4`         | cl-vk7             | 8 pass; with the text printed 2 fail, with a key and a test file given rows 2 fail                                                                                                                                                                                                                                                                                                                                                                   |
| 3, the rows                             | `c0cb499`         | cl-vk7             | 45 rows, made by `--row` from the 43 lines; the scan allows the 43 and stops on the 2 new                                                                                                                                                                                                                                                                                                                                                            |
| 3, real git, in scratch clones, deleted | `c0cb499`         | cl-vk7             | the 2 new given a trial row there: exit 0. Any one of the 46 rows taken out: exit 1, each tried. One row's hash changed: exit 1. Outside a git repo: exit 2. A new file not added, its name outside ASCII, holding a made-up secret, stopped on; without `--others`, missed. An ignored `.env` holding one: never read; without `--exclude-standard`, stopped on                                                                                     |
| 3, moon's cache, in the same clone      | `c0cb499`         | cl-vk7             | cached the second time, and after `.check/`, `coverage/` and `node_modules/.vite/` were written; run again for a new file with no extension, `.gitignore` changed, and a new `café.md`                                                                                                                                                                                                                                                               |
| A2                                      | this row's commit | cl-vk7             | the tests changed first, 18 failing; then the scan's 63 unit tests pass, coverage 100%; 23 faults put in the changed code, each caught; 16 scenarios, 8 of them `--repo`'s; git asked without `-z` 7 fail, without `--exclude-standard` 7, its failure passed over 1, the list not read 10                                                                                                                                                           |
| A3, and the row                         | this row's commit | cl-vk7             | `--text`'s 2 tests changed first, failing; then pass, and fail again with its kinds taken out. The row for lines 118 and 163 (135 and 180 at `199ee11`), made by `--row`, one row; the scan then passes: 670 files, 46 rows, nothing it would change                                                                                                                                                                                                 |
| 5, `pnpm check`                         | `851f075`         | cl-vk7             | `--force`: 22 tasks passed and `dalbo:property` failed, `jsonListsBack` timing out at 15 s under the whole run's load (this slice changes neither it nor what it tests); alone it passed in 2.8 s, 54 of 54. Then `pnpm check`: passed, 23 tasks, 2 min 21 s; unit 1499 and 1 expected fail, coverage 100%; integration 103; property 54; scenarios 485, 1 expected fail, 278 skipped; `secrets-scan` 670 files, 45 allowed, nothing it would change |
| A4                                      | this row's commit | cl-vk7             | the read's 5 unit tests, failing with no read; 2 scenarios, a link to a folder, one to a file outside the repo holding a relay's address, and one whose target is a relay's address, failing on the bin before A4. With the read following links again: 2 unit tests and both scenarios fail. With the merge's stale `.claude/skills/.gitignore`: 673 files read, nothing to stop on                                                                 |
| cl-rp1's landing review, 1 and 2        | this row's commit | cl-vk7             | 1: a file under a folder that's become a link is gone, as git sees it, each folder on its path looked at without following a link. 4 unit tests and SCAN-21 (`sub` a link to a folder outside the repo whose `b.md` holds a relay's address), failing first on `3922f33`; with the folders' look taken out again, the 4 and SCAN-21 fail. 2: `packages/limits/bin/nodePorts.ts`' git call given `maxBuffer`, as `scrubCheck`'s has                   |

## What went differently from the plan, and why

- **`--text`, `--pending` and an export stay judged without waiting** (Design 5 has the check made async; A3, 3): they
  need no hash, so only `--repo` and `--row` are async. `--text`'s stops name their kind, as `--repo`'s do (A3, 2).
- **A name that isn't UTF-8:** git's bytes for it can't be read back as its path, so the file would be counted gone and
  never read, the fault `-z` was for. Exit 2, naming it, with its test; made a contract by A3, 1.
- **The scenarios' steps** (A2, 1) are in `tests/integration/steps/secretsScanSteps.ts`: a file's line 2 holding a named
  value, an empty file, what devalbo has accepted, `git lists …`, `scrubCheck runs with …`, and `what it says holds no
  address`. The stand-in `git` answers the scan's one question, word for word, and fails on any other. They run in the
  parity set alone, the scan opening no store.
- **The report counts the lines it prints** (A2, 5): a line of a file holding two kinds is two, one for each kind.
- **A folder git lists as one name,** another repo inside this one not ignored, can't be read as a file, so it's exit 2,
  as Design 2 has any failure to read but not found. A link to a folder is no longer one: by A4 it's read as its path.
- **The list and `--row`'s file are read as the scan reads,** through the same port, so a link there is read as its
  path too (A4 names the scan's files alone).
- **2026-12-20:** drafted by cl-albo1 from backlog items 139 and 140, at devalbo's word through cl-vk7 (msg 177): "yes,
  do the small slice first", before slice-012c.
- **2026-12-20:** added by devalbo as slice-024 (`rp6rPpL6`); the draft moved to `slices/slice-024/`.
- **2026-12-20:** interviewed: the eleven rows, binary files read as text, cl-vk7 and cl-rv1; and the push's secrets scan folded
  into `pnpm check`'s `secrets-scan` at devalbo's question, the `--changed-since` design dropped.
- **2026-12-20:** one slice, and renamed "the secrets scan before a push, folded into pnpm check, its accepted lines approved" (devalbo:
  "yes, rename/make accurate"); the store keeps its first name until `slice set --name` is built (item 41).
- **2026-12-20:** every name qualified as the secrets scan's (devalbo: "there can be other types of scans"):
  `secrets-scan-allowed.approved.json`, moon's task `secrets-scan` (was `scrub`), the title; `bin/scrubCheck.ts` keeps its
  name, since it checks an export and pending rows as well.
- **2026-12-20:** cl-rp1's design review round 1 (msg 109, not approved yet, 1 to 4) and cl-vk7's contract points (msg 178,
  five asked) taken in: files from git, the list read when given, a row made by `--row`, the first run's 43 lines; two
  points to devalbo, Designs 8 and 9.
- **2026-12-20:** devalbo read the 32 lines and accepted them; the design's questions all answered, to cl-rp1 for its second
  look.
- **2026-12-20:** cl-rp1's round 2 (msg 110): approved once 9 (git's list with `-z`) and 10 (`--row` a row per different
  match) are in; cl-rv1's contract points (msg 202): `-z`, what's hashed, where each is proven, `--row`'s outcomes;
  cl-vk7 (msg 179) withdrew its Design 9 for cl-rp1's. All written in; `nodePorts.ts`'s same fault to devalbo.
- **2026-12-20:** `nodePorts.ts` fixed here (devalbo: "Fix it in slice-024"), Design 10.
- **2026-12-20:** cl-rp1's round 3 (msg 111): the changes approved once 11 (`--row` takes `--allowed`) and 12 (`nodePorts.ts`'
  split a pure function in `src/`) are in, and its nit (Affects); all three in. To devalbo for approval.
- **2026-12-20:** backlog item 155 written, the records' scan; **approved by devalbo** ("do that, then i approve"), item 155 made slice-025 (`K1K-pJwQ`, "make it a
  slice"), at blob `e1ac617`; the approval names the
  slice's id and its record (devalbo: "slice ID/link should be part of approval record").
- **2026-12-20:** started by devalbo, branch from `main` at `969801a`; built by cl-vk7, steps 0 to 4, and 5's docs. Two lines
  of this plan stop the scan, to devalbo; `pnpm check` waits on them alone.
- **2026-12-20:** amendment A1, in halves (cl-albo1 msg 436), written in at the head; nothing in the design changed. Steps 0
  to 5 were built before it was read, and nothing of cl-rv1's half has been read.
- **2026-12-20:** amendment A2 (cl-albo1 msg 438) written in at the head and built: `--row`'s rows alone on stdout, the report's
  words, the scenarios' runner widened with a stand-in `git`; `--text`'s stops put back to a file and line.
- **2026-12-20:** amendment A3 (cl-albo1 msg 439) and devalbo's acceptance of the plan's two lines ("Accept them") written in
  and built: `--text`'s stops name their kind again; the row added, 46 in all.
- **2026-12-20:** amendment A4 (cl-albo1 msg 449; devalbo: "Yes, in slice-024") written in and built: a link read as its target's
  path, never followed.
- **2026-12-20:** cl-rp1's landing review, round 1 (msg 116, through cl-albo1 msg 457): a link among a path's folders no longer
  followed, and `nodePorts.ts`' `maxBuffer`; built by cl-vk7 from `3922f33`.
