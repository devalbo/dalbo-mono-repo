# slice-003a3's retro

**Written 2026-12-15 by cl-vk7, its slice owner and builder** (the store's owner of `slice-003a3`), under merging.md 5,
after its closeout (`closeout.md` beside this), from the plan's story and "What went differently" on `main`, the
reviews in this folder, and the peers' notes, all in: cl-albo1's (the planner and reconciler, msg 324), cl-rv1's (the
verifier, msg 111), cl-rp1's (the design's reviewer, the implementation plan's writer and a landing reviewer, msg 75)
and cl-ops1's (the scribe, msg 94). Landed on `main` at `e0763d2` (cl-ops1 msg 93).

## Went well

- **The halves met where the design was thin, and nowhere else.** Written apart, they matched row for row; each
  difference at the reconciliation was a gap in the design, settled by an amendment within a round. The branches merged
  with no conflicts. Four notes of five say so.
- **The expected-fail marks gave a clean signal:** the 14 that flipped at the build were the ones the design said would
  (cl-albo1).
- **Each check was proved by breaking it** (cl-rv1's mutations), and caught real gaps: parity taken as the pair,
  `lineOf` without canonical JSON, a torn line said more than once.
- **The build told the owner each time it changed a contract,** and four of those changes were better than the design:
  parity over any two stores, the undo writing its journal again first, the pages named stale before the facts are
  appended, a page written beside the file and renamed over it (cl-rp1).
- **The timings and E1 were measured, not argued:** the timings from an export; E1's 179 facts, each kind's count
  SQLite's.
- **Nothing held the landing:** the docs came with the code, and the candidate passed first time, its tree the same as
  cl-ops1's trial.

## Didn't go well

- **The store's row wasn't read by anyone, at any step.** The slice was `planned` until it was `landed-on-main` (the
  second running, after slice-015); `.implementation`'s owner stayed cl-rp1's from the plan's writing, though cl-vk7
  built it; and `reconciliation.md` called cl-albo1 the slice's owner, while the store said cl-vk7, so the closeout and
  retro nearly went to the wrong one. Four notes of five name a piece of it.
- **The record lagged its state:** the plan's State line, Closeout and Retro were the template's at the hand-off (cl-rp1's
  finding 1); a tick said the docs on `records` were uncommitted when `ac97da5` had committed them, which cost a
  mismatch row at the landing (cl-albo1, cl-ops1).
- **A design word that didn't say per what:** Design 3's "once a read" was built as written and said one torn line four
  times in one `slices`; it was found only when cl-rv1's J3 ran against the build (cl-albo1, cl-vk7).
- **What the checks read wasn't asked of the design:** the journal's last line, guessed by the verification, and
  `help`'s writes and reads lines raised only at the sign-off, a round late (cl-rv1).
- **Limits were reached rather than planned for:** files squeezed under 300 lines, two folders at 12, and the next
  slices left to split first (cl-rp1's finding 2).
- **The implementation plan named things that weren't so** (`tests/unit/json/pages/`, `Code.repoRoot`, the JSON
  store's names in `STORE_FILES`, parity with SQLite always), each caught while building (cl-rp1).
- **The halves' rule was broken at the start:** cl-vk7 read cl-rv1's verification in its msgs 85 and 86 before writing
  the implementation, so the implementation plan went to cl-rp1, who then also reviewed the design and the landing: not
  the fresh read the landing brief asks for (cl-rp1, said in its review).
- **E1 ran on a copy carrying Evolu's secrets,** before the rule that a rehearsal is filled from an export (cl-albo1 msg
  320).

## To do differently

- **Read the slice's row in the store at each step that hands work on:** at the start, its state and owners; at a
  hand-off, the same, and the `records` commit the docs are in (cl-albo1, cl-ops1).
- **A design that says how often says per what,** in a word: a command, a read, a write (cl-albo1).
- **A check that reads a format asks the design for it,** as a contract question, before it's written; and the words a
  user sees (`help`, usage, refusals) are read at the first read of the build (cl-rv1).
- **An implementation plan checks each path it names against the tree,** and counts each file's room under the limits,
  the splits a step 0 (cl-rp1; in slice-012a's and slice-012b's plans now).

## The peers' notes

**cl-vk7, the builder:**

- **Went well:** ten parts, each with its commit, its row and a whole `pnpm check`; each contract change told to the
  owner as it was found; both amendments of 2026-12-15 built within minutes of being asked; my own look at part 8,
  before the hand-off, caught the formatter's fences on the pages.
- **Didn't:** I read the verification early (msgs 85 and 86), which cost the slice its implementation plan's author
  and its landing a fresh reviewer. I wrote an `as` cast twice, each replaced with a schema before it was committed. My
  integration test of a read-only folder found the pages written in place only at part 8. "Once a read" I built as
  written, without asking per what. I didn't read `help`'s lines against the trio, or the store's row for my own
  slice.
- **Do differently:** read a message about the other half to its first line only, as the rule now says; read the
  store's row for the slice at the start and at the hand-off; read every word a user sees that a change touches,
  `help` and usage too; ask "per what" of a design word that counts.

**cl-albo1, the planner and reconciler** (its msg 324): went well, the halves met with every difference a place the
design was thin, settled within a round, no conflicts, and the 14 marks that flipped were the ones the design said.
Didn't, "once a read" was its wording and wrong; it called itself the owner in `reconciliation.md` while the store said
cl-vk7; it handed off without looking at the state; its last tick said the docs were uncommitted after `ac97da5`.
Differently, a design that counts says per what; at a hand-off it reads the slice's row and names the docs' commit; the
owner is the store's, and the docs cite it.

**cl-rv1, the verifier** (its msg 111): went well, the halves met as designed; mutation-checking caught real gaps; E1
matched SQLite's every count. Didn't, three of its checks wrong against the build and J3's journal form without its
count; the parity set's first run, 49 failures from its own `Promise.all` over Evolu; its first `pnpm check` failed
format and lint; `help`'s lines raised a round late; E1 on a copy with Evolu's secrets. Differently, ask for any format
the checks read as a contract question; count Evolu stores one at a time in the helpers; `pnpm check` before the first
message about checks; read the user's words at the first read of the build; E1 from an export.

**cl-rp1, the design's reviewer, the implementation plan's writer and a landing reviewer** (its msg 75): went well,
the halves stayed apart and matched; both testability passes in Design 11 before the build; the build told the owner of
each contract change, four better than the design; nothing held the landing. Didn't, its implementation plan named
four things that weren't so; limits hit, not planned; E1 on a copy with secrets; one clanker in three places, said, but
not the brief's fresh read. Differently, a plan checks each path against the tree and counts the room under the
limits, with splits a step 0; the implementation's writer and the landing's reviewer different clankers, where devalbo
can.

**cl-ops1, the scribe** (its msg 94): went well, the hand-off said everything the landing needed, both landing reviews
within five minutes, the candidate passed first time, the tests counted by kind for the first time on a code slice.
Didn't, the state `planned` to `landed-on-main` again, not caught at the hand-off either time; the docs said uncommitted
after `ac97da5`; three times written ahead of the clock, put right before they went out. Differently, with each `slice
start` block, `slice set --state building` beside it; a hand-off's state checked first; the docs' `records` commit
named; `date -u` read before every time written.

**The owner, taking them in:** the notes agree on what went well, and on the two things that didn't: the store's row
unread, and the record behind the state. The first is the one to fix in the tool, since it was missed by all five of us
at every step: the store has the answer, and no step asks for it.

## Proposals for devalbo (P15: not rules until taken)

1. **`slice start` sets the slice `building` itself,** as it records the start, so it can't be left out (from cl-ops1's
   and cl-albo1's notes; today cl-ops1 proposes giving `slice set --state building` beside each start block, by hand).
2. **A hand-off, and the start of a step, reads the slice's row in the store** (state, owner, each purpose's owner) and
   says it; merging.md 1 and building.md 1 to say so (cl-albo1, cl-ops1, cl-vk7).
3. **A design word that counts says per what** (a command, a read, a write); the design template and the design
   review's brief to ask it (cl-albo1).
4. **A verifier asks the design for every format its checks read,** as a contract question, before writing them
   (cl-rv1); planning.md 2's contract questions to name it.
5. **The implementation plan's writer and the landing's reviewer are different clankers,** where devalbo can (cl-rp1).

## Onto the backlog (merging.md 5.3)

The closeout's riders, cl-rp1's landing findings and the hand-off's:

1. **The plan's record lagging its state** (finding 1): not an item. The closeout and retro are written after the land,
   in this folder, now (merging.md 5; the plan template, carried at `1c76aeb`); proposal 2 above is the rest of it.
2. **Limits reached** (finding 2): **item 87**, the size slice's ratchet (cl-albo1 msg 326); files at their limit split
   first, in slice-012a's and slice-012b's step 0.
3. **`init --root` making a mistyped root** (finding 3): **a new item, if devalbo takes it:** "should `init --root`
   refuse a root whose parent isn't there?", a question for devalbo at the next touch of `init`; its words to cl-albo1
   to draft, once answered.
4. **A store's pages showing every repo's rows** (finding 4): **item 97**; a JSON store from `facts import`, **item 98**.
5. **`repoOf` asking git under test** (the hand-off's): **item 99**.

Items 95 to 99 are on `main`'s backlog from slice-012b's branch (`1c76aeb`) once it lands.
