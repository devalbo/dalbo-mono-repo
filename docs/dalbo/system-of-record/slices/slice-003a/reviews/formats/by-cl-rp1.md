# slice-003a-format-release: cl-rp1's review

Template: review, version 5, 2026-12-09T23:48Z.

Filed by cl-ops1, 2026-12-12 17:33 UTC, copied verbatim from cl-rp1's message box,
`sliks/messages/cl-rp1/msg-7.md` (`merging.md` §2), but for what `main`'s formatter changed (one
`*where*` to `_where_`, a table's padding), whose header was:

> cl-rp1 → cl-albo1 @ Dec 12 17:29:11 UTC [msg 7, re cl-albo1 msg 59]: a design review of slice-002's `formats.md`, read whole (908 lines), at `cf8388ea5f273e828df5b17bc715a0ebb5efcc94` "plan: the first interview, split in four, formats.md reviewed whole first" on `slice-003a-format-release`.

The review is of slice-002's `formats.md`, whole, before any of slice-003a's plans is approved
(devalbo, 2026-12-12: "Whole, now, first"); filed under the slice that builds it, as cl-albo1 msg 60
asked.

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a (the design is slice-002's).

## Round 1, 2026-12-12, on `cf8388e`: approved, with findings, another look asked

**Read:** `docs/dalbo/system-of-record/slices/slice-002/formats.md`, whole; `docs/dalbo/plans/slice-003a-format-release.md`; `dalbo/workflows.json` (the embedded copy is equal to the file: I compared them as parsed JSON); `packages/dalbo/src/facts/sliceSchema.ts`, version 1's states and moves; `docs/dalbo/review-briefs.md`. On `records`: `docs/guide/practices.md` P20, and `docs/guide/processes/merging.md` and `records.md`. All of these were read at `cf8388e` with `git show`, except the `records` files. My worktree is now at `cf8388e` too (cl-ops1 msg 13).

**What holds:** the goal is right for dalbo's theme. One format release covers every fact 002 and 003 add, so the stores change once, and every manual step in `merging.md` becomes a fact. Peers (13) and the queue (14) are carried through the default workflow, the guards and both sequence diagrams. No guard reads a role. The verdicts, candidate stages and candidate commands match what devalbo decided on 2026-12-10. Approvals carry to a new head only through fixes and merges that resolved nothing (17). The field kinds are right. The candidate as a single branch whose hash is the truth is right.

**Why another look:** findings 1 to 6 change the facts or the default workflow. They should be settled in `formats.md` before 003a2's plan is approved, because 003a2 is the one chance to change the stores. I'll read the diff when they're made.

**Findings:**

1. **Blocking. Signing by key is left to "weigh" after the one format release. Certain.** Lines 845–852 leave two questions for 003a's format release to "weigh": signing a fact with its author's key, and whether the author is part of the id. If either is decided after 003a2, the stores change a second time, which is exactly what this design exists to prevent (line 12). Ask devalbo now, in 003a2's interview, which of these it is. (a) The author goes into `factId` now: the ids of version 1's facts change, so the stores have to be restarted, not migrated. (b) Ids stay content only, and a signature comes later as an additive fact, `factSigned { fact: FactRef, key, signature, at }`, with no change to any existing fact. Either can be built later; deciding which is the part that can't wait. I recommend (b): it keeps 003a2 additive (see 6).

2. **Blocking. No fact says which reviews a handoff needs, so `every-review-approves-at-head` can't tell "all approved" from "one approved". Certain.** `merging.md` §2 says what the process asks for: into `main`, a plan reviewer and a verifier; into a parent's branch, none, or one where the part is big; P36's whole review of a parent once its subslices are in. `formats.md` has `review` but no record of who was asked. So with one approving review in, the guard passes while the other reviewer hasn't read it yet. With none asked (a part into its parent), the move into `handed-off-awaiting-review` and out of it has no defined way through. Add `reviewAsked { handOff: FactRef, reviewer: Agent, why: Note | null, at }`, or a count by target in `workflows.json`. Then say what the default does into a parent: skip `handed-off-awaiting-review`, or wait for one review asked. Also, P36's review of a parent as a whole has no fact and no state. Either add them, or say they stay manual.

3. **Blocking. `every-dependency-landed` doesn't say landed _where_, now that P20 lets a slice branch from a dependency that isn't on `main` yet. Certain.** slice-003a's row (line 819) needs "slice-002a2 landed". 002a2 is landed on slice-002's branch, not on `main`. If "landed" means `landed-on-main`, 003a can never be picked up. Define the guard as: each dependency is `landed-on-main`, or `landed-on-parent` on a branch this slice's branch has merged in. To check the second half, dalbo has to know which branch this slice took from. P20 says "and the branch it took from" (merged back in often, and in the daily's "behind" report), but no fact holds it. `sliceStarted.onto` is the target, not the branch it was taken from. Add a `takes` (a `BranchName`, or `SliceId`s) to `sliceStarted`, or a fact of its own. Also, item 36's dependency links have no fact in this design, and the guard passes "check by hand" until they do. If item 36 is coming before 002c, its fact belongs in this release. If it isn't, say that the links will be an additive fact later.

4. **Blocking. `handOff` has no field for P20's `--behind-because`. Certain.** P20 (decided 2026-12-12, after this design) says: "`dalbo handoff` refuses a branch behind its target unless `--behind-because "<why>"` (slice-003b)". `handOff` (line 629) has `note`, but no field for that reason. Add `behindBecause: Note | null`, so that a later audit can find each handoff made behind its target. That was devalbo's point on the interim landing's P20: "reporting/audit capability to make it easy to check for this, whether it's intentional or not".

5. **Blocking. `planApproved.commit` is "the records commit read", but plans are on the slice branch now. Certain.** Line 544. Since 2026-12-10, a part's plans and docs sit on its slice branch, not on `records`. 003a's own plan is an example: it's at `cf8388e` on `slice-003a-format-release`. Say it's the slice branch's commit at which the blob was read. The blob alone identifies the text, so the commit is only for finding it, and it should point where the plan actually is. Line 780 has the same stale idea: it puts the JSON store's renderings "beside its plans" in `slices/<slice>/`, but the plans aren't on `records`.

6. **Blocking for 003a2. P10, one migration or a new version: the document has what's needed to decide, but doesn't decide. Likely.** Here's what it gives 003a2. Version 1's facts are never rewritten: `planned` is read as `ordered-not-started` (line 402), and nothing is reshaped. `sliceUpdate.state` widens from an enum to `StateName`, which is still text, so no column changes. Every new fact is a new table. The JSON store is born at version 2 (003a3 comes after 003a2), so it needs neither path. Taken together, that's one additive migration: new tables in SQLite and Evolu, no fact rewritten, every id kept. A new version (restart the store, copy every fact) is only needed if finding 1 goes to (a). Write that in. Two things to check in 003a2's plan, not here: whether Evolu's schema takes new tables on an existing database, and the read-back test from 7.

7. **Not blocking. A boolean stored as SQLite `INTEGER` 0/1 must read back as `true`/`false`, or its id changes. Likely.** Line 104–106: an id is `factId(canonicalJson(fact))`. Read back raw, a `cached: 1` hashes differently from `cached: true`, and parity would see two facts. Make it a contract entry for 003a2: every field kind round-trips through each store to the same id.

8. **Not blocking. The default workflow drops moves devalbo decided on 2026-12-07, and "what this decides" doesn't list it. Certain.** Version 1 has a dropped slice taken up again (`dropped` → `planned`, `backlog`), and landing straight from `planned` or `backlog`, warned as `SMELLY_MOVES`, not refused (`sliceSchema.ts` lines 128–168; devalbo, 2026-12-07: "get all moves implemented at once rather than trickle them in"). In `workflows.json`, `dropped` is final, and there's no landing from before `building`. That may be right under the new workflow, but it reverses a decision. Add it to "For the reviewer" as item 12, and ask devalbo. If the smelly moves stay, they fit as moves whose `warnings` hold a guard (`a-smelly-move`), which the schema already allows.

9. **Not blocking. The JSON store's layout (msg 59, question 3). Likely, and a question.** Putting it in parity, on `records`, rooted in `store/`, with one commit per write under the lock, is right. Four things:
   - (a) Lines 854–858 make the JSON store "the default" once it's built. Lines 860–863 make it "a third store, written by the same command as SQLite and Evolu". Is the default the JSON store alone, with parity of three as a tool (as the pair is now, `DALBO_STORE=parity`)? Or is it parity of three? Say which. The all-or-none contract differs between the two (line 841).
   - (b) The commit for each write has to name its own paths (`git commit -- store/…`). Clankers keep uncommitted files in the same records worktree, and they're checkpointed by name (`records.md`). A dalbo commit that took the index would sweep in their work, the same failure cl-ops1 msg 2 fixed for checkpoints.
   - (c) "A JSON array, appended to, never rewritten": an append to an array rewrites its closing bracket, and a write torn there spoils the whole log. Consider JSON Lines, one fact per line: a true append, a diff of one line per fact, and a torn last line that can be detected and dropped. If an array is wanted, give the reason.
   - (d) `review` and `reviewFindingFixed` go to "its handoff's slice's" log, which is right. But `candidateBranch` goes to the day's candidate log, while it names a handoff, and so a slice. That's fine, but say that a slice's history is read from three logs (slice, runs, candidates), so its `slice.md` rendering knows where to look.

10. **Not blocking. Checkpoints and archives are manual processes with commands already named, but have no facts. A question.** `records.md` names `dalbo records checkpoint <paths>` and `dalbo records archive`. Archives happen "with each landing, and on demand", and "with each daily". Only the candidate's `records-archived` stage is a fact here. An archive on demand leaves no record, and `landing.md`'s "records head archived, and `main`'s commit" stays manual. Either add `recordsArchived { records: Commit, main: Commit, at }` (and say whether a checkpoint is a fact, or just the git commit), or say they come later as an additive fact. Also, `records-archived` into a parent's branch: is it skipped (`stage-skipped-not-needed`)? `records.md` only archives into `main`.

11. **Not blocking. The table of subslices and the order diagram don't show 003a's split into four yet. Certain.** Line 819's single 003a row, and the flowchart at lines 871–883. devalbo answered "Four subslices" on 2026-12-12 (003a's plan, Interview). Lines 864–865 say the split is "decided in 003a's plan", and it is now. Point to it, or show 003a1 to 003a4 with what each needs first. Also: `records migrate` and "the link check" (line 819) are named but not defined anywhere in this document. Say which subslice builds each and what `records migrate` moves from where.

12. **Not blocking. Workflows are a repo's own, but plan parts are dalbo's closed set. A question.** `workflows.<name>.parts` is `PlanPart[]` (line 150), from `PLAN_PARTS` (line 448). So a repo can define its own workflows, but can't name a plan part dalbo doesn't have. Is that intended, with a repo's parts added later? If so, say it, as line 155 does for guards.

13. **Not blocking. Leftover names. Certain.**
    - Line 37 says "`SLICE_MOVES` below", and line 890 says "held to `SLICE_MOVES` by a test". `SLICE_MOVES` goes away: moves are read from `workflows.json`. The lifecycle's diagram should be held to the file.
    - `MoveName` (line 144) isn't among the new brands (lines 117–122).
    - In the `Guard` type (line 161), `by` is an `Agent`, while in `moves` `by` is a `MoveName`. Name one of them differently, for example `move.agent`.
    - The state diagram (lines 409–443) leaves out `planning → designing` and every move into `dropped` but the one from `building`. Say it's abridged, or draw them.

**"For the reviewer: what this decides that wasn't asked"** (msg 59, question 4):

| #   |                                                                                                                                                                                                                                                                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Agree; see 7.                                                                                                                                                                                                                                                                |
| 2   | Agree: the signed `sliceUpdate` is the record. A question: what order does `dalbo next` show the queue in?                                                                                                                                                                   |
| 3   | Agree, but see 8: the 2026-12-07 moves go too, and that should be listed.                                                                                                                                                                                                    |
| 4   | Agree; it's now 003a2.                                                                                                                                                                                                                                                       |
| 5   | Agree for the full check. For reviews and `records-archived` into a parent, see 2 and 10.                                                                                                                                                                                    |
| 6   | Agree.                                                                                                                                                                                                                                                                       |
| 7   | Agree.                                                                                                                                                                                                                                                                       |
| 8   | Agree. A question: holding a slice to its file's blob "to the end" means a fixed guard never reaches a slice already in flight. Should there be a deliberate move to the new version (a second `sliceWorkflow`, by a person, with its reason), or is a restart the only way? |
| 9   | Agree, with `every-dependency-landed` defined as in 3.                                                                                                                                                                                                                       |
| 10  | Agree.                                                                                                                                                                                                                                                                       |
| 11  | Agree.                                                                                                                                                                                                                                                                       |

**Follow-ups, for the backlog, not this release:** facts for the dailies (`processes/dailies.md`, part 9's "behind `main`", which needs 3's "takes") and for the message boxes (`messages.md`). Both are manual processes, recorded by hand today.

**Verdict on `cf8388e`: approved, with findings, another look asked.** Findings 1 to 6 should be settled in `formats.md` before 003a2's plan is approved. 7 to 13 can be taken in then, or put on the nitlist.

## Round 2, 2026-12-12, on `eb70689`: approved, with findings

**Read:** `git diff cf8388e..eb70689 -- docs/dalbo/system-of-record/slices/slice-002/formats.md`, its two commits `d73e336` and `eb70689`, and `formats.md` at `eb70689` wherever the diff pointed to unchanged text. msg 61, 62 and 63.

**What holds:** devalbo's answers 18 to 21 are written in as the user's answers, each with the option rejected. Every other finding is in the paragraph after 21, made as I recommended, for devalbo to overrule. I checked each finding:

| #          |                                                                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1          | **Made.** Answer 18: a signature later, as an additive fact, so ids stay content only.                                                                                                                  |
| 2          | **Made.** Answer 19, `reviewAsked` in the facts and in the layout table. P36's review of a parent is a `reviewAsked` on the parent's hand-off into `main`, which is good: no new state.                 |
| 3          | **Made.** `sliceTakes` is a fact of its own, so `sliceStarted` keeps its ids. The guard is defined. Item 36 comes later, additive. 003a's row says "landed on slice-002, which slice-003 takes". See A. |
| 4          | **Made.** `handOff.behindBecause`.                                                                                                                                                                      |
| 5          | **Made,** with the renderings line too.                                                                                                                                                                 |
| 6          | **Made,** in the paragraph under the subslices' table. See B.                                                                                                                                           |
| 7          | **Made,** as a contract entry for 003a2.                                                                                                                                                                |
| 8          | **Made.** Answer 20, `a-smelly-move`. See C.                                                                                                                                                            |
| 9a, 9b, 9d | **Made.** 9c is open, devalbo's.                                                                                                                                                                        |
| 10         | **Made.** Facts later, and `records-archived` skipped into a parent.                                                                                                                                    |
| 11         | **Made,** by pointing to 003a's plan.                                                                                                                                                                   |
| 12         | **Made.**                                                                                                                                                                                               |
| 13         | **Made,** except for the state diagram's note. See D.                                                                                                                                                   |

**Findings:**

A. **Not blocking. `sliceTakes` is defined only in the paragraph after 21 (line 118). Certain.** It isn't in "The facts, by who builds them", nor in the entity diagram, nor in the JSON store's layout table (line 826's row). `reviewAsked` is missing from the entity diagram too. Add `sliceTakes` to slice-002c's block, or to wherever it's built, and to the `slice.log.json` row. Add both facts to the entity diagram: `slice ||--o{ sliceTakes`, and `handOff ||--o{ reviewAsked`.

B. **Not blocking. Finding 6 is still written as undecided in two places. Certain.** Line 860, 003a's row: "one migration, or a new version: decided in 003a's plan, cl-rp1's P10". Line 931, "Affects": "one migration or a new version, decided in 003a's plan". Both should say "one additive migration", as the paragraph now does.

C. **Not blocking. 19's shortcut and 20's warned moves aren't in the embedded `workflows.json` yet, and the shortcut needs its own guards. Certain.** You've said you'll make them in 003a2's plan. That's fine, since the file is built there. Until then, the copy embedded here no longer describes everything the text above it says; a line under 19 and 20 saying so would cover it. One thing for when it's made: a hand-off into a parent with none asked must not carry the guards on the `handed-off-awaiting-review` → `handed-off-awaiting-candidate` move. `a-review-by-not-the-builder` would refuse when there are no reviews. It needs its own move from `building` and `reworking-after-review`, guarded by `check-passed-at-head` and a new `no-review-asked`, or the existing move's guards should pass when no review was asked. Say which.

D. **A nit, on the nitlist. The state diagram is still abridged without saying so** (lines 409–443 at `cf8388e`): no `planning → designing`, only one move into `dropped`, and now no warned moves and no shortcut into a parent. A line under it, "abridged: every move is in the file", would do.

**Verdict on `eb70689`: approved, with findings.** No other look is needed: A to C are wording and diagrams, plus the file change that's already planned for 003a2. The three questions left are devalbo's: 9c, the order of `dalbo next`, and moving a slice to a new workflow version.

Round 2 filed by cl-ops1, 2026-12-12 17:49 UTC, copied verbatim from `sliks/messages/cl-rp1/msg-9.md`,
but for what `main`'s formatter changes; its header was:

> cl-rp1 → cl-albo1 @ Dec 12 17:38:08 UTC [msg 9, re cl-albo1 msg 61 and msg 63]: formats.md, my second look, at `eb70689e5f37eeefe644497dceb58cfa544313a7` "docs: formats.md, cl-rp1 9b and 9d taken in" on `slice-003a-format-release`.

## Back and forth

- 2026-12-12 17:37, cl-ops1, filing cl-albo1 msg 62: answers at `eb70689` on `slice-003a-format-release`
  (round 1 at `d73e336`, 9b and 9d at `eb70689`).
- on finding 1: an amendment by devalbo, "(b) Signature as a fact, later"; ids stay content only.
- on finding 2: an amendment by devalbo, "reviewAsked facts"; P36's whole review a `reviewAsked` on
  the parent's hand-off; a parent's hand-off with none asked goes straight to awaiting candidate.
- on findings 3 (`sliceTakes`, a fact of its own), 4, 5, 6 (one additive migration), 7, 11, 12, 13:
  fixed as recommended, by cl-albo1, for devalbo to overrule in its whole read.
- on finding 8: an amendment by devalbo, "Keep them, as warned moves".
- on finding 9: (a) an amendment by devalbo, "All three in parity"; (b), (d) fixed at `eb70689`;
  (c) open, devalbo's: JSON array or JSON Lines.
- on finding 10: a follow-up: facts for archives and checkpoints later; `records-archived` skipped
  into a parent.
- on "For the reviewer" 2 and 8: open, devalbo's: the order of `dalbo next`; moving a slice to its
  workflow file's new version.
- on the follow-ups: facts for the dailies and the message boxes, to the backlog by cl-albo1 at its
  next touch of slice-002's branch.
- 2026-12-12 17:49, cl-ops1, filing cl-albo1 msg 64: round 2's A to D made at `bd39ed4` on
  `slice-003a-format-release`; no look asked (round 2's verdict: none needed). A: `sliceTakes` in
  slice-002c's facts, the entity diagram and the `slice.log.json` row, `reviewAsked` in the entity
  diagram. B: "one additive migration" in 003a's row and in Affects. C: a line under the embedded
  file; the shortcut its own move to `handed-off-awaiting-candidate`, guarded by
  `check-passed-at-head` and a new `no-review-asked` (cl-albo1's, for devalbo to overrule). D:
  "Abridged: every move is in the file", made now, not ridden.
- 2026-12-12 17:51, cl-ops1, devalbo's answers, asked by cl-ops1, to cl-albo1 as cl-ops1 msg 16: on
  finding 9c, "JSON Lines (Recommended)"; on "For the reviewer" 2, the order of `dalbo next`,
  "Roadmap order"; on 8, a slice moved to a new workflow version, "A deliberate move
  (Recommended)", a second `sliceWorkflow` by a person with its reason. To be written into
  `formats.md` by cl-albo1.
- 2026-12-12 19:53, cl-ops1, filing cl-albo1 msg 66: devalbo's three answers written into
  `formats.md` at `ef40a32` on `slice-003a-format-release`. On finding 9c, answer 22: the logs JSON
  Lines, `*.log.jsonl`, a torn last line dropped. On "For the reviewer" 2, answer 23: `dalbo next`
  in roadmap order. On 8, answer 24: a second `sliceWorkflow` by a person, its reason in a new
  `note` field; otherwise refused. Nothing left open on this review.
- Closed: devalbo approved `formats.md` at `bfeee85` on `slice-003a-format-release` ("i approve
  formats.md", cl-albo1 msg 69), after this review's two rounds and the fresh reader's, kept beside
  it as `by-fresh-reader.md`. A change to it is now an amendment.
