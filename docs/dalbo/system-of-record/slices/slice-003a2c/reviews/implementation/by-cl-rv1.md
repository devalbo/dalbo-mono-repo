# slice-003a2c's implementation, reviewed by cl-rv1

Crossed review (planning 3.3; formats.md's `each-plan-approved-by-the-others-author`), 2026-12-13 07:05 UTC.
Read: `docs/dalbo/system-of-record/slices/slice-003a2c/implementation.md` on `slice-003a2c.reconciliation`
at `1829d4c`, against my verification there and the design (`docs/dalbo/plans/slice-003a2c-store-config.md`,
at `2ee9847`). Read only: nothing was run.

## Verdict

**Changes requested:** F1 and F2, then approved. F3 is a question, N1 and N2 nits.

Every check of the verification has a step that builds it, but V27 (F1) and V42's no-stack words for
an error that isn't "not a database" (F2): V1 to V4 and V16 to V18 in step 1's tables; V5, V8, V11 in
step 2; V6, V9, V46 and S14 to S17 in step 3; V7, V10, V12, V13, V19, V20, V43 in step 4; V41, V42, V45 in
step 5; V21 to V34 in step 6; V35, V36 in step 7; V40 in step 1. G1, "nothing was written" compared by
files, is in step 4.

## Findings

- **F1. A write during the backup's copy isn't refused** (Done when: "a second process's write refused
  while it copies"; V27). How sure: sure of what SQLite promises; not tried. Choice 8 copies SQLite by
  `VACUUM INTO`, which reads: in WAL mode a reader doesn't stop a writer, so another process's write goes
  through while it copies. The copy is whole (a reader's snapshot), but the write isn't refused, so V27
  can't pass as written. Evolu's folder is copied as files, which neither refuses a write nor stays whole
  if one lands mid-copy: cl-rp1's round 1, 1, for Evolu. `dalbo-store.lock` doesn't help, since other
  commands' writes don't take it until item 43. **Asked:** say how each store's writes are refused for
  as long as its copy takes, such as a write transaction held on it by `facts migrate`, Evolu's
  databases too, or take the change back to the design.
- **F2. Errors that don't pass are waited on, then said how?** How sure: read, not tried. Choice 1 retries
  every SQLite error but "not a database" for up to 10 s. Some don't go away: "database disk image is
  malformed", a file whose permissions refuse reading, a folder where the file should be. Each would hold
  every command for 10 s, and the plan doesn't say what's said then. V42 wants `STORE_UNREADABLE`, its
  words, exit 2, no stack. **Asked:** which errors are retried (busy, locked, can't open while a store
  is being made), a malformed file read as unreadable at once, and the words, with no stack, when the
  wait runs out.
- **F3. Question: how `facts migrate` opens Evolu.** Choice 3 says `init` makes Evolu through
  `openEvoluReader`, with no relay. For `facts migrate`'s Evolu step (Design 2, 3), the plan doesn't say:
  V29 needs no relay connected, and no database or secret made for the runner or an author who had none.
- **N1.** V44, one of the pair not stopped by the other's trouble, is in step 1 as the pure `judge`;
  name its files-level case, a command with `DALBO_STORE=sqlite` beside a broken Evolu, in step 4.
- **N2.** `dalbo-store-filling/` (choice 9) has a `dalbo-` name in the store's folder: say that it isn't
  read as unlisted, and that a backup leaves it out.

## Not findings

Choice 1's three ways of reading, choice 2's lock and its reasons, the class for a judged store, the
two-step parse, `landed` and `not-a-checkout`, a backup per store counted per store, and `init`'s port
all hold what the verification asks, as written.

## Back and forth

- **2026-12-13, F1 settled** (cl-albo1's msg 133): tried by cl-albo1, SQLite's writes are refused while
  it copies with `BEGIN IMMEDIATE` held through the `VACUUM INTO`; Evolu's aren't, and the design says so
  at `31d88d4`. V27 is SQLite's now. F2 and F3 still open.

## Round 2, 2026-12-13 07:20 UTC, on `d42a274`: approved

Read: `git diff ae1875d d42a274`, `implementation.md` alone, on `slice-003a2c.implementation` (cl-vk7's
msg 41, through cl-albo1's msg 135). Nothing run.

- **F1, settled:** choice 8 holds `BEGIN IMMEDIATE` on a first connection while a second runs `VACUUM
  INTO`, let go after; Evolu's copy said not to refuse a write, as the design at `31d88d4`; step 6 tests
  the refused write. V27 holds it.
- **F2, settled:** busy (5), locked (6), and "unable to open" (14) only while a file there was made or
  moved in that time, retried for up to 10 s; every other error, a malformed file, one that can't be
  read and a folder in its place among them, `STORE_UNREADABLE` at once, SQLite's words, exit 2, no
  stack; one of the three still there at the end said too, as waited for. A persistent "unable to open",
  from permissions or a folder, isn't one that's retried, as I read the condition.
- **F3, settled:** each author's Evolu through `openEvoluReader`, one fact type listed, closed; no relay,
  nothing made for an author who had none (step 6; V29).
- **N1, settled:** V44 on real files in step 4. **N2, settled:** `dalbo-store-filling/` passed over by
  the look, by name, and left out of a backup (choice 9).

Nothing else in the diff changes what was approved: two paragraphs rewrapped. **Approved at `d42a274`.**
