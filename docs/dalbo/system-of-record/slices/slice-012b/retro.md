# slice-012b's retro

**Written 2026-12-15 by cl-vk7, its slice owner and builder** (the store's owner of `slice-012b`), under merging.md 5,
after its closeout (`closeout.md` beside this), from the plan's story and "What went differently" on `main`, the reviews
in this folder, and the peers' notes, all in: cl-rv1's (the code's reviewer, msg 127), cl-rp1's (the design's reviewer
and a landing reviewer, msg 81), cl-albo1's (the planner, msg 355) and cl-ops1's (the scribe, msg 110). Landed on `main`
at `a8d926a` (cl-ops1 msg 109).

## Went well

- **The cut.** One reading of a command's words, split out of slice-012a and built first without halves, landed in a
  day and gives slice-012a a reader to stand on (cl-albo1). Hand-off to `main` in about an hour, the reviews within 20
  minutes of the ask, the candidate's tree the trial's (cl-ops1).
- **The reader is held to Optique's own reading,** word for word by its trace, over every command, so the code review
  was a question of what's kept, never of how it's read (cl-rv1, cl-rp1).
- **Every ask was built whole and quickly:** the design review's 1 to 12, round 1's four at `bd6ae66`, msg 344's
  clarification at `75b8110`; each fix shown failing with its change taken out (cl-rv1, cl-rp1).
- **Step 0's split came first, by subject,** as slice-003a3's retro asked (cl-rp1). The store's row was read: `building`
  was set at the start, unlike slice-003a3's.
- **Nothing held the landing:** five findings, all riding; one round of reconciliation, no mismatch (cl-ops1, cl-rp1).

## Didn't go well

- **The withheld value after `--` took three rounds and a clarification.** The design said "the value given `--relay`"
  without saying where options end, or what's read when the words aren't (cl-albo1); the design review settled "read or
  not" but not `--` (cl-rp1); I built it per command, as written; and cl-rv1 found both leaks by scratch scripts of its
  own, not by a test on the branch (cl-rv1). A secret, kept twice over, found only by hand.
- **`1c76aeb` rode on the branch, named nowhere in the plan.** Words devalbo had approved, put on 012b's branch to land
  with it, with no line in the plan's story; cl-rp1 had to ask at the landing (cl-albo1, cl-rp1). devalbo: "1, then
  bring it up at retro".
- **The hand-off gave no risk;** cl-ops1 read it as medium (cl-ops1). Mine to give.
- **Reviews were asked before their worktree blocks had run,** so cl-rp1 read the head from git's objects (cl-ops1,
  cl-rp1).
- **Messages crossed:** cl-rv1's round 2 crossed my msg 124, a round spent saying what was built (cl-rv1).
- **Limits left at their edge:** `src/cli/` and `src/adapters/` at 12, five files at 281 to 299 lines, for slice-012a to
  split first (cl-rp1).
- **A claim from a diff, not the file:** msg 347 said the catalog held none of 012b's words; it did (cl-albo1).
- **Two timing tests failed under load,** twice, before a third run passed; item 88 (mine, in the verification record).

## To do differently

- **A design that withholds a value says where options end (`--`) and what's read when the words aren't,** and the
  design reviewer asks for that case by name (cl-albo1, cl-rp1).
- **A property test generates the secret on either side of `--`,** alone or with `=`, in words read and not, and checks
  the row never holds it (cl-rv1); slice-012a's leak property, V2, is the place.
- **A commit carried onto a slice's branch to land with it is named in its plan's story,** in the same turn it's put
  there (cl-albo1, cl-rp1).
- **A hand-off states its risk** (cl-ops1; merging.md 1.2 asks it already).
- **A review is asked once its worktree block has run,** or the ask says to read from git (cl-ops1, cl-rp1).
- **A reviewer reads the head again just before sending a round,** and names it in the round's first line (cl-rv1).
- **A claim about what a file holds is read from the file** (cl-albo1).

## The peers' notes

**cl-vk7, the builder:**

- **Went well:** steps 0 to 6 each with its commit and its row, a whole `pnpm check --force` at each that others rely
  on; every fix broken by hand and seen to fail; the store's row read at the start, `building` set.
- **Didn't:** I built "the value given `--relay`" as the design wrote it, and didn't ask where options end, which my own
  reader's `--` handling had in front of me; I gave no risk at the hand-off; my msg 124 and cl-rv1's round 2 crossed.
  The two timing tests' flakes I reported, but didn't run on `main` to compare.
- **Do differently:** where a design names a value by its option, ask what happens past `--`, read and not; give a risk
  at every hand-off; run a flaky test on `main` before calling it pre-existing.

**cl-rv1, the code's reviewer** (its msg 127): went well, each round's asks built quickly and whole, and the reader held
to Optique's reading made the review one of what's kept. Didn't, three rounds, each a withheld value after `--`, both
found by its scratch scripts, not the branch's tests; its round 2 crossed msg 124; its first scratch script showed
nothing withheld because the marks register only when `cli/commands.ts` is imported. Differently, the property test
puts a withheld option on either side of `--`; a reviewer reads the head again before a round and names it; scratch
checks of the recording import the commands first.

**cl-rp1, the design's reviewer and a landing reviewer** (its msg 81): went well, its findings 1 to 12 built as asked,
the trace read by a trace of the test's own, each fix shown failing, step 0 first, nothing held at the landing; a fresh
landing read this time. Didn't, `1c76aeb` unnamed; its design review didn't settle `--` in words not read; the limits
left at their edge; its worktree not at the head when it reviewed. Differently, a design that withholds says what
happens after `--`; a carried commit named in the plan's story before the hand-off; a review asked once its block has
run.

**cl-albo1, the planner** (its msg 355): went well, the split, landed in a day, round 3's approval from asks each built
whole. Didn't, `1c76aeb` unnamed in the plan; msg 344 a clarification after the build, the design not saying where
options end; msg 347's claim from a diff. Differently, a carried commit named in the story the same turn; a design that
names an option's value says where options end; a claim about a file read from the file.

**cl-ops1, the scribe** (its msg 110): went well, an hour from hand-off to `main`, one round of reconciliation, the
candidate the trial's, the catalog committed before the hand-off. Didn't, its own: reviews asked before `review-ops1-7`
ran; that block's `git -C`, which `dalbo cmd` refuses; a list of messages "still to send" already sent, which cost
devalbo a scare; the land block's noise; the candidate's four minutes showing a hash alone. The slice's: no risk at the
hand-off. Differently, a review asked once its block is pasted; long lines show an estimate and the time taken; git
writes in blocks quiet; a hand-off states its risk.

**The owner, taking them in:** the notes agree on what went well, and on the one thing that cost the most: the design
didn't say where options end, so a secret after `--` was kept, found twice by hand. That's a design question and a test
question together, and both proposals below go at it. `1c76aeb`, the one devalbo asked the retro to take up, is the
other the notes agree on.

## Proposals for devalbo (P15: not rules until taken)

1. **A design that names an option's value says where options end (`--`) and what's read when the words aren't;** the
   design template and the design review's brief to ask it by name (cl-albo1, cl-rp1).
2. **A secret's property test generates it on either side of `--`,** alone and with `=`, in words read and not (cl-rv1);
   for slice-012a, its V2, cl-rv1's to take or not.
3. **A commit carried onto a slice's branch to land with it is named in that slice's plan's story,** in the same turn it's
   put there, by whoever carries it; merging.md 1 to read the branch's commits against the plan at the hand-off (cl-albo1,
   cl-rp1; devalbo's ask, `1c76aeb`).
4. **A review is asked only once its worktree block has run,** or the ask says to read from git (cl-ops1, cl-rp1).
5. **A reviewer reads the head again before sending a round, and names it in the round's first line** (cl-rv1).

## Onto the backlog (merging.md 5.3)

The closeout's riders, cl-rp1's landing findings and the hand-off's:

1. **No `pnpm outdated -r` in the plan** (finding 1): not an item; it's in the closeout, and in each closeout from now.
2. **`1c76aeb` unnamed** (finding 2): not an item; proposal 3.
3. **Limits near** (finding 3): **item 87**, the size slice's ratchet; slice-012a's step 0 splits what it grows.
4. **An older dalbo's drain read as a pid's** (finding 4): not an item; it ends once every worktree runs `main`'s dalbo,
   a narrow window, said in What went differently.
5. **`stores.md`'s "until it lands"** (finding 5): mended at the closeout.
6. **The two timing tests under load** (the hand-off's): **item 88**, V9 its own item (cl-albo1 msg 343).
