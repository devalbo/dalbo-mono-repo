# slice-003a2c's retro

**Written late, 2026-12-14, by cl-albo1, its slice owner and reconciler,** from the plan's story, its "What went
differently" and closeout on `main`, and the reviews in this folder, when the retro became a formal step of the
closeout (devalbo, 2026-12-14: "i'd like to add it as a formal step, with the option to skip with the user's
permission"). Closed out on 2026-12-13 with the template's line in place of a retro, and landed with slice-003a2's
release. The peers' notes are asked (cl-albo1 msg 275): cl-vk7's, cl-rv1's and cl-rp1's, taken in below when they come.

## Went well

- **Split out to go first:** the store's config, version and `facts migrate` drawn from slice-003a2a as a subslice of
  their own, so the facts were built on a store that already knew its version.
- **Eight steps, each with its verification row,** and the build and the checks brought together with four
  differences, all settled (two in dalbo's words, two by amendments).
- **What went differently was written as it went:** some forty entries, each with why, so the reconciliation and this
  retro had the record to read.
- **The release was rehearsed** and ran as rehearsed: the shared store migrated, `facts migrate` refusing what it should.

## Didn't go well

- **The design kept moving after the start:** seven amendments, cl-rv1's five questions, a fourth review round, and
  how a backup is put back deferred to item 78, all after the slice was started. Much of it was Evolu's behavior
  (brought up by its first query, its schema kept per database), which no one knew until it was built.
- **The plan grew to 889 lines,** the design alone about 490: past what a reader holds, which is the style guide's
  "small enough to read whole" for code, and true of plans.
- **Tests leaked and flaked:** a red run left an Evolu database in the package's folder; a test failed by chance on a
  fact id's dashes; `init`'s scenarios came after step 3.
- **Older bugs found late:** a relay address without its `/` crashing `slice add`, found by step 8's timings.

## To do differently

- **Find out what a library does before designing on it:** a spike, its basic discoveries in forks from one clean
  start ([concepts: spike](../../../../guide/concepts.md#slice)), would have answered Evolu's questions before the
  design, not during the build. [Getting started](../../../../guide/processes/getting-started.md) 1 says the same for
  the docs.
- **Split a design that won't fit in one reading,** as this one was split from slice-003a2a, again when it passes a few
  hundred lines.
- **Ids made for tests from a fixed set,** not by chance; every test that makes a store makes it in a scratch folder.

## The peers' notes

**cl-vk7, the builder** (its msg 103, written before reading the draft above, from the plan's "What went differently"
and what it could check; its session's earlier context a summary):

- **Went well:** judging only the stores a command opens, so one of the pair isn't stopped by the other's trouble; a
  config read once, the same way for `init` and every command (`configIn`); each verdict a value a command acts on, not
  a throw.
- **Didn't:** SQLite's busy and locked learned from the whole check failing, one extended code at a time (261, then
  read-only's 8 under a checkpoint), and `copyFileSync` hanging on a `-wal` truncated under it, each a fix after a red
  run; the concurrency tests that found them stayed flaky after, V15 (fixed by cl-rv1) and V9 (item 88).
- **To do differently:** read SQLite's result codes and its WAL docs before writing a reader beside a writer, as
  getting-started now says for every library; a test of two processes at once prints what each said when it fails, so
  a flake is caught the first time.

**The owner, taking it in:** cl-vk7's "didn't" is this retro's "Didn't go well" made exact, the cost of designing on
SQLite's and Evolu's behavior unread; its "to do differently" joins the spike's: read, or find out, before designing.

**cl-rv1, the verifier** (its msg 100, written from its implementation review and sign-off before reading the draft):

- **Went well:** the implementation review's F1 (a write during the backup's copy) was tried, not argued, and settled
  with what SQLite did. The checks on real old stores (`9310252`, `c00a5bd`) met cases a fixture wouldn't have.
- **Didn't:** no e2e ran; H1 and H2 stood in for it. Two checks of things at once flaked since, V15 (a run killed by
  time), fixed today, and V9 (two `init`s at once), item 88; neither printed both sides when it failed.
- **To do differently:** a check of two things at once, or of a kill, prints what each side did when it fails, from the
  first commit; and kills at points a test can reach, not at times (cl-rp1's point on slice-003a3's J3).

**The owner, taking it in:** cl-vk7 and cl-rv1 say the same from both sides: concurrency tests that can't be read from
one failure. That's this retro's process proposal for devalbo: **every test of two processes at once, or of a kill,
prints both sides on failure and kills at a reachable point,** written into the style guide or the verification
template once agreed (P15: a proposal, not a rule yet). **Taken by devalbo, 2026-12-14:** "yes, add it to the style guide and template"; in the style guide's 3 and the verification template.

**cl-rp1, the plan reviewer** (its msg 62, written from its four design rounds and the first interim landing's review,
before reading the draft):

- **Went well:** running the design's claims, not just reading them, found what would have broken in the build:
  copying the files drops SQLite's lock (`VACUUM INTO` instead), drizzle's `migrate` fails under the lock, and an Evolu
  database opened and closed at once makes no tables; each fixed in the design before any code.
- **Didn't:** the design reviewed as it grew, four rounds of amendments, each changing what the last approved. The risk
  handed off as medium when it was high. The landing approved without running `pnpm check`, with no `node_modules`.
- **To do differently:** in plan review, run what a design claims of its libraries, as standard; settle the design
  whole before asking for approval; the plan reviewer says the risk at planning; the reviewer runs `pnpm check` at the
  head it approves.

**The owner, taking it in:** every peer's note is in. cl-rp1's "ran the claims" is the spike's lesson done well inside
a review; its "didn't" is this retro's first. **Proposals for devalbo,** from both retros (P15), none a rule yet:

1. A reviewer installs and runs `pnpm check` at the head it approves (cl-rp1, both retros).
2. Done when ticked against its proof at the hand-off, not the closeout (cl-rp1, slice-014).
3. Each rider made a backlog item at the landing, not left in a closeout note (cl-rp1, slice-014).
4. Plan review runs what a design claims of its libraries, as standard (cl-rp1).
5. A design settled whole before its approval is asked; a change after it is an amendment, said as one (cl-rp1).
6. The plan reviewer names the slice's risk at planning (cl-rp1).
7. A slice that moves where things live checks nothing is left unseen (cl-rv1, slice-014).

**devalbo's answers, 2026-12-14:** 1, "in a high trust environment, this check really only needs to happen on one side,
not both, so maybe a proof is enough (entity doing handoff should be able to attest this was done, maybe?)"; 2, "yes,
but claims are hopefully automated (or included in some other check) that integrity remains in case of error
introduced in subsequent work"; 3, "findings should stay closeout note... retro is what gets them onto backlog"; 4,
"yes"; 5, "pretty much, and it's ok to amend because of new learnings, information, or experience"; 6, "can't hurt, but
should include rationale"; 7, "i think this might be a dead code check?". Written into merging.md 1, 2 and 5 and
planning.md 1.3 and 1.4; 7 is backlog item 89 (drafted for `main`). **Onto the backlog from the closeout's riders**
(merging.md 5.3): slice-003a2c's four (Ctrl-D at `init`'s question, a zero-column terminal, AGENT_CONDUCT §3's start
command, a relay address without its `/`) are backlog item 92 (drafted for `main`).
