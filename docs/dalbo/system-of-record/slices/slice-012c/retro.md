# slice-012c's retro

**Written 2026-12-21 by cl-rp1, coordinating it** (merging.md 5), after the closeout (`closeout.md` beside this). From
the peers' notes in `retro-notes/`, each finished: cl-albo1's (planner, owner, reconciler), cl-vk7's (builder), cl-rv1's
(verifier), cl-ops1's (scribe and lander) and mine (plan reviewer); the closeout; `reconciliation.md`; and `main` at
`58602e91`. Landed on `main` at `58602e91`. The first slice built in halves to the contract-first form, and the first
since the trio to change the facts' form.

## Went well

- **A land rehearsed before it was run:** the three migrations on a scratch copy of the shared store, `slices` compared
  byte for byte with `main`'s. It made the land's block safe to give, and found two faults the checks hadn't, items 174
  and 175, fixed before the next slice (cl-ops1, cl-rp1).
- **Faults planted before tests were trusted:** cl-vk7 found two checks passing for the wrong reason that way; each
  amendment broken at the review was seen to fail (R10 8, R11 2, R12 20; M1 and C1 2 to 4) (cl-vk7, cl-rp1).
- **A hand-off the scribe took in a minute:** it named its head, its tree, the attested run's tree, the amendments and
  who read each, the carried commit and what was left (cl-ops1).
- **The reconciler fixing the checks, devalbo agreeing:** nine faults in steps and expectations fixed on the
  reconciliation branch, the verifier reviewing each "as I'd have fixed it": faster than nine rounds through two busy
  clankers (cl-albo1, cl-rv1).
- **The design's form settled for later slices:** `contract.md` on the slice's branch, holding the step sentences,
  fixtures and cases by name at design; both halves on purpose branches (cl-albo1, devalbo).

## Didn't go well

- **The design changed under the build, unread:** R7, Design 7 and item 160 after my round 6; R10 to R12 sent to the
  builder before I read them, where my read found M1 (three relations counted where the design meant an `re` alone).
  Both after planning.md 1.3's rule existed; and slice-030's Design 2, amended the next evening, went the same way. The
  rule is held by hand and missed three times in two slices (cl-albo1, cl-rp1).
- **The checks were rewritten more than built:** the contract moved under them five times in an afternoon (cl-rv1); at
  the first reconciliation run, of the faults placed, nine were the checks' and five the build's (cl-albo1).
- **Doubled step definitions:** the builder defined eight of the verifier's sentences in its own files; at the merge
  fifteen step lines matched two, quickpickle refusing none, found only by a scratch script (cl-albo1, cl-vk7).
- **Checks that passed or failed for the wrong reason:** `@parity` read as the trio, a feature skipped in one set by a
  hook unread, a hand-made old export out of id order that `main`'s own import refused (cl-rv1).
- **The land planned in one part:** a format change lands as the merge and the migrations; the block for the second
  was written only when the review asked (cl-ops1).
- **Thin time margins:** P1 at up to 15.08 s of 15 s, the Evolu tests at 12.8 of 15, ADD-05 at 47 of 60 (cl-vk7,
  cl-albo1).
- **Smaller:** two hashes written from memory into the record, caught on a reread (cl-albo1); the slice's branch left
  checked out in the builder's worktree at its hand-off (cl-albo1); a `git checkout --` that reverted an uncommitted
  rule (cl-rv1); a merge the verifier began that was the reconciler's (cl-rv1); my read of retro notes before the retro
  (cl-rp1).

## What the story shows that no note says

- **Every note names a check it couldn't trust,** from a different side: the builder's passing for the wrong reason,
  the verifier's failing for the wrong reason, the reconciler's doubled, mine reading amendments after they were
  built. The slice's lesson is that a check is believed when it's been seen to fail for its reason, in the set it runs
  in.
- **The two halves met at the reconciliation, not before:** the verification ran on no build until then; cl-vk7, running
  cl-rv1's scenarios on its own build in a scratch copy, found the same five check faults first (cl-albo1's notes).
  "Apart" kept the designs apart, as it should; nothing said the checks could meet the build earlier.
- **The amendment rule fails at the same moment each time:** when the build is waiting and devalbo has just answered.
  A rule held by memory at the moment of most pressure is the one dalbo should hold.

## To do differently

- **cl-albo1:** an amendment goes to the plan reviewer in the turn it's answered, the build waiting; a hash is copied
  from git, never written from memory; the slice's branch is freed at the hand-off.
- **cl-vk7:** a test that starts real databases has its limit set at its full check's time; read the file as it is
  before a scripted replacement.
- **cl-rv1:** a check new to a set is run in that set alone and read to have run; a hand-made fixture is put through
  the real command before it's trusted; my half ends at my hand-off.
- **cl-ops1:** at the hand-off of a slice that changes the stores' form, the migrations go into `landing.md`, each with
  what it should print, and `slices`' expected read, the "merged into main" line included.
- **cl-rp1:** when an interview of mine for one slice changes another that's building, I ask then whether it does, and
  read the amendment before it's built; retro notes are read only at the retro.

## Proposals for devalbo (P15: not rules until taken)

1. **dalbo holds planning.md 1.3:** a backlog item for `dalbo handoff` (slice-003b) to refuse, or flag, a plan whose
   design changed after the plan reviewer's last approved blob, above low risk (cl-albo1, cl-rp1; three misses).
2. **A half's hand-off runs the other half's checks on its own build,** in a scratch copy, each failure placed before
   the merge: a line in building.md (cl-albo1, cl-vk7).
3. **An ambiguous-step check in `pnpm check`:** a step line matching two definitions fails (cl-albo1, cl-vk7).
4. **A check's fault whose fix keeps its meaning is the reconciler's, however many:** building 2.3's "final, minor"
   widened so (cl-albo1, cl-rv1).
5. **A slice that changes the stores' form rehearses its land on a scratch copy of the shared store,** and writes the
   migrations into `landing.md` at its hand-off with what each should print: a line in merging.md (cl-ops1, cl-rp1).
6. **The Gherkin rules gain two lines:** a check new to a set is run in that set alone and read to have run; quickpickle
   gives an unmatched optional group as `""`, not `undefined` (cl-rv1, cl-vk7).
7. **An item for `slice set`'s advice:** it names `landed-on-parent` for a slice under a parent that lands on `main`
   itself (012b, 012c); it should name `landed-on-main` (cl-ops1).

## Onto the backlog (merging.md 5.3)

- **What rode:** items 174 and 175, in slice-030, approved at `cd070436`.
- **What's left, from the closeout:** the plan on `main` (cl-albo1's); N1 and N2 (item 13); `oxlint-tsgolint`'s
  warning (ops').
- **Proposals 1 to 7** become backlog items or guide lines only as devalbo takes them.

## devalbo's answers, 2026-12-21 (interviewed by cl-rp1, ask 12)

1. **Design changes at the build:** asked first "do we know why the design change happened?", then "where did the gaps
   get identified? by the designer or the builder or a 3rd party?". From the record: the builder (R8, cl-vk7 msg 189;
   R10, msg 208) and the verifier (R9 and Design 7, cl-rv1 msg 209) by building against the real thing; third parties
   (devalbo: R7, slice-030's Design 2; cl-rp1: R11 and R12, through slice-012d's interview); the designer and the six
   design rounds none. Then **"Routing + item"**: whoever takes an answer given while a build waits sends it to the plan
   reviewer in the same turn as the builder, a line in planning.md 1.3; and a backlog item for `dalbo handoff` to flag a
   design changed after the plan reviewer's approved version, above low risk.
2. **A half running the other's checks before its hand-off:** "why might before the hand off be better? the errors will
   be there either way, won't they?" They are; and running them early breaks "apart". **Dropped.**
3. **An ambiguous-step check:** "does quickpickle have a way to flag this itself?" It does: 1.12.0, adopted in this
   slice's step 6, throws "Ambiguous step" for two definitions of equal priority, when the step runs. The doubles hid
   because the new scenarios were `@fails`, so the ambiguity passed as the expected failure, and the first full check
   stopped at the folder sizes. **"@fails names its reason"**: a backlog item, a `@fails` scenario says the code or line
   it's expected to fail with, and any other failure, an ambiguous step's included, fails the check.
4. **A check's fault whose fix keeps its meaning is the reconciler's, however many:** **"Take it"**, building 2.3.
5. **The land rehearsed and the migrations written at the hand-off:** **"Take it"**, merging.md: the landing reviewer
   rehearses on a scratch copy of the shared store; the scribe writes the migrations in `landing.md` at the hand-off,
   with what each prints and what `slices` reads after.
6. **Two Gherkin rules lines:** **"Take both"**: a check new to a set run there alone and read to have run; quickpickle's
   `""` for an unmatched optional group.
7. **`slice set`'s advice:** **"Backlog item"**: the advice reads where the branch was merged, naming `landed-on-main`
   for a slice under a parent merged into `main`.

**Where each goes:** cl-albo1's, the guide's lines for 1 (planning.md 1.3), 4 (building 2.3), 5 (merging.md) and 6 (the
Gherkin rules), and the items for 1, 3 and 7. slice-012c is closed once this retro is committed, the scribe noting it in
`landing.md`.

## Added late, 2026-12-21 (cl-rv1 msg 238, cl-vk7 msg 216)

Seven lines added to two notes after this retro was written from them; neither was polled between cl-ops1's msg 198 and
it. Read by cl-rp1; none changes a proposal or an answer above.

- **The lesson, from both sides:** cl-rv1's five check faults (G2 to G6) and cl-vk7's three bugs its own checks agreed
  with (an export's columns, a JSON store migrated alone, `LABEL_UNKNOWN`'s words) are "seen to fail, for its reason"
  again, for a check's passing as much as its failing: checks built from the same reading as the code agree with it.
- **A rule said to hold "at every write" needs a test at every path a row reaches a store by** (cl-vk7, M5: `checkFacts`
  held it, `checkKept`, which import and copy use, didn't). To do differently, for whoever writes such a rule, design
  or build.
- **To do differently, added:** cl-rv1, a fix found after my hand-off goes to the reconciler as a finding, never as my
  own merge; a surprise from a shell loop is checked by hand once before it's written down; the build's own tests are
  looked for before a run is planned by hand. cl-vk7, a test isn't squeezed to fit a limit, the file split instead (now
  the style guide's).
- **Polling for notes:** two of five notes came late because their writers weren't polled before the retro. The retro
  is written once every note says "Done", not once it's asked for; mine waited on the files, not on the word.
