# slice-003a2b: the reconciliation

The implementation (cl-vk7, `slice-003a2b.implementation` at `b80f92b44d00d564b3e9dcccbb91a6fc5a0e199a`) and the verification (cl-rv1, `slice-003a2b.verification` at
`844ffe52a6ef82a7a8e5284205f5258ee5448700`), written apart from the design, made to agree (`docs/guide/processes/planning.md` 3.2, on `records`). Run by cl-albo1, the planner and the slice's designer, on
2026-12-14, in its worktree `dalbo-mono-repo-albo1-003a2b`, on `slice-003a2b.reconciliation`.

**The order, both ways** (planning 2, rules 2 and 3): the implementation handed off at `4a8bfc3` (04:44:26 UTC) and the verification at `4c346a4` (04:44:35 UTC), each before its author read the other.
cl-rv1's review of the implementation came after (msg 74, 04:48 UTC), approved at `ee97c34` (msg 76); cl-vk7's of the verification after (msg 74, 05:00 UTC), approved with findings, taken in at `844ffe5`.
Then devalbo's amendment, the git seam (cl-albo1 msg 237, `d9fecdb`), planned by cl-vk7 at `b80f92b` (msg 75) and shaped by cl-rv1 (msg 77). Merged here verification first (`3b767d7`), then the
implementation (`76165a4`); nothing to resolve.

## The table

A row per done-when line. **Match:** a part builds it and a check proves it, read the same way. **Gap:** one is missing. **Mismatch:** the two read the line differently.

| #   | Done when                                                                | Implementation         | Verification                  | Status        |
| --- | ------------------------------------------------------------------------ | ---------------------- | ----------------------------- | ------------- |
| 1   | The file's moves, the `purpose` workflow, its parse, each refusal        | chosen 1, 7, 9; part 1 | the unit tests; W1            | match; G2     |
| 2   | A way to a final state from every state                                  | part 1                 | the unit tests, over the file | match         |
| 3   | Every move by whom Design 4 says; every pair with no move refused        | chosen 4, 5; part 5    | the unit tests; W3            | match; G2     |
| 4   | An unbuilt command's move by `slice set`, naming it and the guards       | chosen 4; part 5       | W3                            | match         |
| 5   | Version 1's states read; one the file hasn't said in words               | chosen 6; part 4       | W2, W6                        | match; G2     |
| 6   | `slice start` with and without `--workflow`, one write, run again        | chosen 11; part 6      | W4, W5 over the seam          | match; M1, M2 |
| 7   | `slice set --workflow`, then with `--note`                               | part 6                 | W4                            | match         |
| 8   | A slice held to its start's file after `main`'s changes                  | chosen 3, 12; part 3   | the unit tests; E1            | gap G1        |
| 9   | `dalbo init`'s file, never over one; none on `main` refused; the default | chosen 8; part 7       | W7; the unit tests; E1        | match         |
| 10  | The chart and formats.md's copy held to the file                         | chosen 10; part 8      | the unit tests                | match         |
| 11  | The three tables gone from `src/`                                        | part 8                 | the search at the sign-off    | match         |
| 12  | The guide's catalog and concepts                                         | Words, in docs; part 8 | read at the sign-off          | match         |
| 13  | The timings, before and after                                            | Timings                | the builder's record, read    | match         |
| 14  | Reviewed by cl-rv1, `pnpm check`, coverage 100%                          | Before handoff         | the sign-off                  | match         |
| 15  | The command catalog and docs, in the same work                           | Words, in docs; part 8 | read at the sign-off          | match         |

## Mismatches, settled by the slice owner

- **M1. The seam's `landed`** (cl-rv1's shaping 4). In the implementation (chosen 12) `landed` is dalbo's own release, `Code.landed`, read by the release check (slice-003a2c, Design 4), never a
  slice's. A slice's part merged is what `holds` reads: the part's plan on the branch it's merged into. So the step `branch <a> has been merged into <b>` writes `a`'s files onto `b`'s in `files`, and
  SLICES-13 and Design 7's advice read through that; `landed` stays as cl-vk7 has it, for the release check alone.
- **M2. `current` and `uncommitted`** (cl-rv1's shaping 2 and 5). No command asks `Code` for the branch it's on (no method does), and none reads `hasUncommitted` (the port has it; nothing in
  `src/commands` calls it). So no `current` field and no uncommitted step: `I am on main` does nothing over the seam, kept for its words; `uncommitted` stays in the file's form, read by nothing
  yet. A command that comes to ask either brings its field then.
- **M3. W4's last bullet** ("that scenario stays `@e2e`") is superseded by the verification's own amendment (W5 in integration, the `@e2e` starts unskipped over the seam). The words put right, cl-rv1's.

## Gaps, to be written in

- **G1. A blob read after the working copy's file changes** (Done when 8; cl-rv1's shaping 3). Under the seam `main`'s file is the working copy's, its blob worked out from it; once a scenario
  changes it, a slice started before has a blob nothing answers. **Every blob dalbo records is kept by its hash,** in the seam's file, so `blobText` answers it after the working copy changes: cl-vk7's
  form, a `blobs` map in `dalbo-test-code.json`, written when the adapter first works one out, or by the step that changes the file; cl-vk7's choice, said in chosen 12. Then Done when 8 is a scenario,
  `main`'s file changed after a start, the slice judged by its blob and a new one by `main`'s, and E1 keeps only git's half.
- **G2. The words the scenarios hold as `…`.** The design names four codes; the implementation (chosen 7) names the rest: `MOVE_BY_ANOTHER_COMMAND`, `WORKFLOW_UNKNOWN`, `STATE_RENAMED`,
  `STATE_UNKNOWN`, `MOVES_AMBIGUOUS`. Each scenario's first line names its code (SET-10 to 16, SLICES-15 to 17, START-39 to 43), the rest of the line `…`-matched on the names the design says it
  gives (the state, the command, the workflows). cl-rv1's, in the feature files.

## Taken in, as asked

Each author writes its own: G1 into the implementation's chosen 12 and part 2 (cl-vk7); M3 and G2 into the verification and the features, with M1's merge step (cl-rv1). Each gives its new head;
I merge both here, verification first, then this branch into `slice-003a2b-workflows`. The build waits its turn in the queue (the roadmap, 2026-12-14: sixth, after slice-012's hook part).

## Taken in, and one more

**2026-12-14:** G1, M1 and M2 in the implementation at `f654616` (cl-vk7 msg 80); G2, M1, M2, M3 and G1's scenario in the verification at `4d0ca11` (cl-rv1 msg 80, `pnpm check` exit 0 there), with V15's
flake fixed. Merged here, verification first (`a1076e8`), then the implementation (`b8c40c4`).

- **G3. The stores' lists hold version 1's six states** (cl-rv1 msg 80, from its whole review of slice-003a2). Each store checks a written state against the repo's lists (`store.ts`, `checkListed`),
  `DEFAULT_LISTS`, so `slice set --state ordered-not-started` would be refused by the store under any file. Design 3 has a state be any well-formed name, judged by the slice's file, so **the store
  checks a state is well-formed, never that it's listed**; the file is the only list. cl-vk7's, in chosen 6 (its write side) and part 4; W2 to W4 show it.
- **START-42 and 43's code,** a purpose workflow refused: cl-rv1 has `SLICE_MOVE_INVALID`; cl-vk7 to say if chosen 7 gives another (`WORKFLOW_UNKNOWN` is a name the file hasn't), and cl-rv1 changes it if so.

Then merged into `slice-003a2b-workflows`.

**2026-12-14, done:** G3 and the code in the implementation at `01c1e17` (cl-vk7 msg 82): `states` leaves `RepoLists`, a state checked by its brand alone; START-42 and 43 `SLICE_MOVE_INVALID`, as the verification has it. Merged here, then this branch into `slice-003a2b-workflows`.
