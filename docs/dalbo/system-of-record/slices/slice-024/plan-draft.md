# slice-NNN: the secrets scan before a push, folded into pnpm check, its accepted lines approved

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`; reviewed by cl-rv1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`'s secrets check (`src/secrets/check.ts`) and its bin (`bin/scrubCheck.ts`); a new approved list at the root, `secrets-scan-allowed.approved.json`; moon's `secrets-scan` task and its file group, widened to the whole repo; the guide's merging process, concepts and style guide. `pnpm check`'s gate holds everything it holds today, and more.

**State: drafted 2026-12-20 by cl-albo1, interviewed the same day, not approved yet; to be done before slice-012c (devalbo, 2026-12-20: "yes, do the small slice first"). Added as slice-024 (`rp6rPpL6`).**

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

| When       | Asked                                                                    | Answered, in their words                                                                                                                           | Leads to                                      |
| ---------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 2026-12-16 | Plans' prose about secrets: leave plans out, or write around it?         | "should we come up with an allow list?", then "Yes, that allow list"                                                                               | Design 3.                                     |
| 2026-12-20 | The scan run ahead by the scribe until item 139?                         | "fine, but should we prioritize 139?"                                                                                                              | Why; Design 5.                                |
| 2026-12-20 | A small slice for 139 and 140 before slice-012c?                         | "yes, do the small slice first"                                                                                                                    | The head's State.                             |
| 2026-12-20 | slice-016a's five lines and slice-022c's six the list's first rows?      | "Yes, all eleven"                                                                                                                                  | Design 4.                                     |
| 2026-12-20 | The list read by `pnpm check`'s `scrub` too, or only the push's scan?    | "are we duplicating the pnpm check scrub task?"                                                                                                    | Why; Design 1.                                |
| 2026-12-20 | One scan, `scrub` widened to the whole repo, or two as first drafted?    | "i think we'd be fine doing this at check time, not landing... or am i missing something?"                                                         | Designs 1, 5; Not covered.                    |
| 2026-12-20 | A binary file: left out by a NUL byte, by its extension, or not skipped? | "Don't skip them"                                                                                                                                  | Design 2.                                     |
| 2026-12-20 | Who builds it, and who reviews?                                          | "cl-vk7 builds, cl-rv1 reviews"                                                                                                                    | The head.                                     |
| 2026-12-20 | One slice, or 139 and 140 apart?                                         | "single slice"                                                                                                                                     | Design 6.                                     |
| 2026-12-20 | The scan's names: the list, the task, the process?                       | "let's better qualify that \"scan-allowed\" with \"secrets-scan-allowed\" and other scan filenames/processes... there can be other types of scans" | Designs 1, 3, 5; the title.                   |
| 2026-12-20 | The name, now the design's changed?                                      | "yes, rename/make accurate"                                                                                                                        | The title; the store's name waits on item 41. |

## Goal

There's no secrets scan before a push of its own any more: `pnpm check`'s `secrets-scan` reads every file in the repo but the archives,
and stops only on what nobody has approved. The candidate's `pnpm check` is the push's secrets scan, at the commit pushed, and the
block has no line for it. A line devalbo accepts once is a row in `secrets-scan-allowed.approved.json`, and never stops a check
again while its text is unchanged.

## Done when

- [ ] **`secrets-scan` over the whole repo:** its file group every file but `archive/`, `docs/dalbo/system-of-record/` and what
      git ignores; empty files left out and counted. _Proof:_ the group's count against `git ls-files`, by hand once at
      step 0, in the record; the scenarios of Design 2.
- [ ] **The allow list:** `secrets-scan-allowed.approved.json`, a row a match, read by the check; a match with a row passes and
      is counted as allowed; a row matching nothing, or a key twice, refused. _Proof:_ Design 3's unit tests, each seen
      failing first (building.md 1).
- [ ] **Its first rows,** the eleven, each with devalbo's words and date (Design 4). _Proof:_ `pnpm check` passes on
      `main` merged in, and fails with any one row taken out, tried once, in the record.
- [ ] **No secrets scan in the land's block:** merging.md 3's stopgap ended, the candidate's `pnpm check` named as the scan; the
      scribe's run-ahead gone. _Proof:_ the docs review.
- [ ] **Never the text:** no output, row or test holds a matched text whole; the row holds its hash. _Proof:_ a test
      over the output, and `secrets-scan` itself over the tests.
- [ ] **The docs:** every mention of the `scrub` task named `secrets-scan` (`moon.yml`, the concepts, the style
      guide); merging.md 3, the concepts' scan, the style guide's test values, `commands-run.md`'s `scrubCheck`
      row, the backlog's 139 and 140 closed; the plan's record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **One secrets scan, in `pnpm check`.** moon's `scrub` task, **renamed `secrets-scan`** (devalbo, 2026-12-20: "let's better qualify that "scan-allowed" with
   "secrets-scan-allowed" and other scan filenames/processes... there can be other types of scans"), keeps its command, `scrubCheck --text @files(<group>)`, over a
   file group widened from the tests and features to every file in the repo (Design 2), and reads the allow list
   (Design 3). No `--changed-since`, no git in the bin: moon lists the files, and caches the task by them, so it reruns
   only when a file changes. The candidate runs `pnpm check` (merging.md 3), so the push's secrets scan is that run, at the
   candidate's commit, the one the block pushes (slice-016a's retro proposal 6, cl-vk7's condition, met without a line
   for it).
2. **What's read, and what isn't.** Every file but `archive/` (the snapshot, never changed) and
   `docs/dalbo/system-of-record/` (the records' archive), and what git ignores (`node_modules`, `.check`). Empty files
   are left out, since the check refuses one, and counted on the summary (`left out: 3 empty`). **Binary files are read
   as text, as now** (devalbo, 2026-12-20: "Don't skip them"): random bytes that match a shape stop the check, and are
   approved as a row like any other match. The group is globs (moon's file groups can't ask git), so at step 0 the
   builder counts it against `git ls-files` by hand, and says any difference in the record.
3. **`secrets-scan-allowed.approved.json`,** at the root beside the other approved lists: `[{ "file", "sha256", "why",
   "approved" }]`, `approved` devalbo's words and date. A match passes when a row has its file and the SHA-256 of the
   exact text matched (Web Crypto, `crypto.subtle`, so the core stays web; never the text); it's counted on the summary
   as allowed, by file and line, as a stop is now. A row whose file and hash match nothing is refused, exit 1, named by
   its file and the first 8 characters of its hash, so the list holds only what's there, as the ratchets' lists do; a
   key twice is refused. A line moved within its file still matches; a line changed doesn't, and stops again, which is
   the point. **Test values aren't let in by the list:** the style guide's rule, a test value built from its parts,
   stays, and a row naming a file under `tests/` or `docs/dalbo/features/` is a review finding.
4. **The first rows, all eleven** (devalbo, 2026-12-20: "Yes, all eleven"): slice-016a's five
   (`packages/dalbo/README.md` 333, 335, 336, 341; `src/secrets/shapes.ts` 69; "i accept those prose lines",
   2026-12-16) and slice-022c's six, in its plan (accepted, "yes", 2026-12-16), each a row with those words. Whatever
   else the wider group finds on `main` at step 0 goes to devalbo, each match by file and line, before it's a row.
5. **The stopgap ends.** merging.md 3's "The secrets scan before a push is run ahead by the scribe, until item 139" is
   replaced: the candidate's `pnpm check` is the secrets scan, its `secrets-scan` line in `landing.md` with the check's summary. Its exit codes
   are as now: 0 read and would change nothing (allowed matches included), 1 a stop or a row refused, 2 can't read what
   it was given.
6. **One slice** (devalbo, 2026-12-20: "single slice"). 140's list is what lets 139's wider scan pass on `main`, so they
   land together; both are small (a file group, a list, its reading).

**Not covered, said so** (asked by devalbo, "or am i missing something?", 2026-12-20):

- **A commit's history:** a land pushes the slice branch's commits, and a host's push protection reads each, while
  `secrets-scan` reads the files as they are. A secret written in a WIP commit and taken out later passes `pnpm check` and is
  still refused at the push. The scan this replaces had the same gap. It costs a rework, never a leak, since the push is
  refused; left as it is.
- **The records:** `records` is pushed at each checkpoint, outside `pnpm check`, and this slice leaves its archive out.
  A backlog item of its own, named at the land.

## Implementation steps

0. `main` merged in; `pnpm outdated -r` read. The widened group counted against `git ls-files`; `secrets-scan` run over it
   with no list, each match listed by file and line for devalbo (Design 4); its time.
1. Design 2: the group widened; empty files left out and counted; the scenarios.
2. Design 3: the list, its schema (zod, branded), the hash, the refusals; the unit tests, each seen failing first.
3. Design 4: the rows devalbo approves; `pnpm check` passing on `main` merged in, and failing with a row taken out.
4. Design 5 and the docs (Done when's list); `pnpm check --force`; the hand-off.

## Validation

The scenarios and unit tests in `pnpm check`; `secrets-scan` passing over the whole repo with the first rows; the same with one
row's line changed by a byte on a scratch copy, exit 1; `pnpm check` timed before and after.

## Timings

`secrets-scan`'s time over the whole repo, uncached and cached, said in the record beside its time over the tests and features
today: it runs at every check now, not once a land.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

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
