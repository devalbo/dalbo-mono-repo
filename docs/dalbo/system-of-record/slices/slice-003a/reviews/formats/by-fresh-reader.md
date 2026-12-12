# formats.md: a fresh reader's interview and confirmations

By an unnamed clanker, no soul, read only, started by devalbo on 2026-12-12 to help devalbo review
slice-002's `formats.md`; kept here by cl-albo1, word for word, since the reader keeps nothing (its
scratch folder isn't kept). Three parts: its interview of devalbo, written to its scratch folder
(at `966573e`); its confirmation of cl-albo1's edits (at `2ec20da`), pasted to cl-albo1 by devalbo;
its second confirmation (at `715d6fd`), and its third look (at `bfeee85`), the same way. cl-albo1's edits after each: `2ec20da`,
`dd6d3d7` and `715d6fd`, then the commit after the second confirmation, on
`slice-003a-format-release`. The words are kept exactly; the confirmations' code marks and bold
are not, since they came as pasted plain text (the reader's nit, its third look, at `bfeee85`: no
blockers left).

## 1. The interview, at `966573e`

### formats.md: devalbo's answers from a fresh read's interview

A fresh reader (no soul, read-only) reviewed slice-002's `formats.md` at `966573e`
(`docs/dalbo/system-of-record/slices/slice-002/formats.md`, on `slice-003a-format-release`) and
interviewed devalbo on what it found, Dec 12 18:47 UTC. Line numbers are at that commit. devalbo's
answers are quoted where they were typed in their own words; otherwise the option they chose is given.

### Decisions

1. **The default store** (answer 21, lines 111–114; it contradicts lines 900–903 and 918–922).
   devalbo: "i want to operate all 3 in parallel for parity testing, but only the JSON store is what
   gets persisted... this might be a problem for parity testing if a DB becomes unrecoverable, but
   maybe we should do some type of "daily" backup process to try to compensate." Asked what happens
   to a lost or wrong SQLite or Evolu store: **it's rebuilt from the JSON store**, which is the
   system of record. The daily backup only saves rebuild time. Answer 21 is amended to say this, and
   lines 900–903 and 918–922 are made to agree.

2. **Signing** (lines 913–916). **Answer 18 holds**: ids stay content only, and a signature is a
   later `factSigned`. Lines 913–916 are cut back to what's done now (parity compares id and
   author) and point to 18.

3. **`dropped` and `final`** (lines 182 and 250, against answer 20). **'final' means no unwarned
   moves out**: guarded moves never leave a final state, but `a-smelly-move` moves may.

4. **Where a dropped slice goes back to** (answer 20, line 217, "back to the queue"). devalbo:
   "this should be set when moving, no defaults for a "smelly" action". The move out of `dropped`
   names its target state, and nothing is defaulted.

5. **Lines 924–929** (stale: "this document governs until 003a's plan decides otherwise", with
   parity and the split left open). **Struck**, and replaced by a pointer to answer 21 (as amended
   in 1) and to the four-way split in 003a's plan.

6. **Version 1's table** (answer 16; lines 453–458 map only `planned`). Version 1's `landed` reads
   as **`landed-on-main`**. `dropped` stays `dropped`, and `backlog` and `building` keep their
   names.

7. **Hand-off with no review** (lines 443–448, and the default move at 346–351). Two changes, both
   chosen:
   - **A hand-off into `main` requires a review**: it's refused unless at least one `reviewAsked`
     is recorded.
   - **No vacuous pass**: `every-review-approves-at-head` refuses when no review was asked.

   (`has-parent` on the no-review move wasn't chosen, but the first rule means only a hand-off into
   a parent can go without review.)

8. **Who "the builder" is** (`a-review-by-not-the-builder`). **The `handOff`'s author.**

9. **Who can't approve a plan part** (lines 218 and 602–606). **Anyone who wrote a `planPart` for
   that part.** Any author of the part's text is refused, not only the latest or the first.

10. **Which copy of `guardModule` runs** (lines 193 and 220–221). devalbo: "this should be driven
    by repos "system of record" store version... if they want to change guard module, system of
    record should reflect it". Chosen: **`sliceWorkflow` records the guard module's blob beside
    `workflows.json`'s**, so a slice is held to both. A change is a deliberate second
    `sliceWorkflow` (answer 24).

11. **What a guard reads** (line 204, where `SliceFacts` and `GuardCode` aren't defined). **The
    whole store, read only.** Define `SliceFacts` (or rename it) and `GuardCode` in the document.

12. **A subslice landing on its parent** ("For the reviewer" 5, line 769). devalbo: "i think it
    should be defined by a "candidate evaluation process" as defined by the set of the
    packages/areas of code changes involved... for whole project, a candidate is the complete set
    of packages/areas". **Direction now, design later**: formats.md records this direction, the
    process goes to the backlog for 003c or after, and the candidate stage facts stay as designed.

13. **State changes by the candidate commands** (table at 741–746, swimlane line 798). **The command
    writes its own `sliceUpdate`**: build and land list it under "Writes", and line 798 becomes
    land's own write, not devalbo's.

14. **"Part" and "subslice."** "Part" is kept for plan parts only, and "subslice" is used for slices
    (lines 28, 769, 879's column, 892, 897; and "sub-slices" at 877).

15. **cl-rp1's item 13, "the leftover names fixed"** (line 136). The author should **spell out**
    which names were fixed.

### Nits, fixed in the same pass as the decisions above

- Line 137: "22 to 24 below" should be "above".
- Answers 23 and 24 cite "For the reviewer" 2 and 8, but those numbers belong to an older version of
  that list. Fix the citations.
- Swimlane: "runEnded passed" (785) should be `every-check-passed`; "candidateEnded passed (merge,
  record)" (796) should use the field `records`; and the alt at 788 should show
  `approved-with-findings-another-look-asked`.
- Stage diagram (810–827): show a skip as a `stage-skipped-not-needed` record, not a bypass edge, as
  line 533 says. Also show `records-archived` skipped into a parent (cl-rp1's item 10).
- Line 857: a slice's history is read from four logs, not three (`decisions.log.jsonl`, line 848).
- Line 867: `&lt,repo-id&gt,` should be `&lt;repo-id&gt;`.
- Introduce `dalbo/branches.json` (862), and 003a's split into 003a1 to 003a4, before they're used
  (114, 444, 889).
- `MoveName` is "a command's words" (162), but one move's `by` is `"a plan part set"` (324). Either
  make it a command or widen the definition. `WorkflowName`'s comment "the same" is unclear.
- `runStarted.targets: Note` (673) is a list packed into text, which line 145 rules out. Make it
  facts of their own, or say why it's an exception.
- `workflows.<name>.start` (191) duplicates the `slice start` moves (269–284). Add a schema check
  that they agree, or drop one.

### Not asked

The rest of the reader's list was judged fine as is and not put to devalbo. That covers cl-rp1's
items 3–6, 8, 9b and 12; "For the reviewer" 1–4 and 6–11; review replacement; the dropped archive
fields; and the last candidate facts reaching `main` at the next archiving. devalbo didn't rule on
them in this interview.

## 2. The first confirmation, at `2ec20da`

Read-only review of the diff 966573e..2ec20da (one commit). Most of it landed as decided. Two edits break something, and one item points at a backlog entry that doesn't exist.

The 15 decisions

1. Default store: landed. Answer 21 is amended with your words. Lines 931–933 and 950–952 are marked superseded rather than rewritten, which is enough. The heading "The default during burn-in: the JSON store" (about line 946) still reads as a live decision until the reader reaches the note. It's a nit, but it could be retitled.
2. Signing: landed. Lines 943–944 now point to 18.
3. final means no unwarned moves out: landed differently. It's in 20's amendment and noted at 466. But the schema comment at line 197 still says // no moves out, so it now contradicts 20. Fix before approving.
4. A dropped slice's target is named at the move: landed in 20's amendment. Answer 20 itself (111) and line 235 still say "back to the queue" with no qualifier. That's a nit: point them at the amendment.
5. Lines 924–929: landed. Struck, with a pointer to 21 and the split.
6. Version 1's states, your (a): landed differently, and cl-albo1 is right. My item 6 was wrong. Version 1's SLICE_STATES (packages/dalbo/src/facts/sliceSchema.ts:109–116) are planned, backlog, building, landed-on-parent, landed-on-main and dropped, and there is no bare landed. Mapping only planned and keeping every other name is what your answer amounts to once that's corrected.
7. Hand-off with no review: landed in the text, but it broke something. Fix before approving:
   - Answer 19 now says every-review-approves-at-head refuses when no review was asked. But the move from handed-off-awaiting-candidate to in-candidate-being-checked is guarded by that same guard (the embedded JSON, about line 384). A no-review hand-off into a parent reaches handed-off-awaiting-candidate and can never leave. Either that move takes a different guard for a no-review hand-off, or the vacuous rule applies only on the move out of handed-off-awaiting-review. The paragraph about what 003a2 changes in the file (460–468) needs to say which.
   - The rule that a hand-off into main needs a review is stated, but no guard enforces it. The normal hand-off move is still guarded by check-passed-at-head alone. It needs a named guard.
   - "no-review-asked and has-parent in effect" (465) is vague: is has-parent a guard on that move or not?
8. The builder is the handOff's author: landed (232).
9. Any planPart author is refused: landed at 237 and 623–627.
10. guardModule blob in sliceWorkflow: landed as guards: Blob | null, and at 187–188 and 239. Worth a look: one blob pins one file. A guard module that imports other files isn't pinned by it. Either the module must be a single file, or the text should say so.
11. Guards read the whole store: landed. StoreReader and GuardCode are defined (215–217).
12. Candidate evaluation as a direction: landed differently. The text is in, but it names backlog item 66, and docs/requirements.md at 2ec20da stops at 65. Either add item 66 or drop the reference.
13. The commands write their own sliceUpdate: landed for build and land, and the swimlane at 828 matches. Two rows are still missing it. abandon moves its slices to reworking-after-review but lists only candidateEnded. A build that fails also moves the slices, and its row only shows the in-candidate update. Nit.
14. "Part" becomes "subslice": landed differently, partly. The table, the sections at 877–930 and "For the reviewer" item 5 are fixed. "Part" still means a subslice at lines 16–17 ("each part's commands", "each part's implementation") and at 990 ("the first part built"). The quote at 926, "1st part", is your own words, so it stays. Nit.
15. "The leftover names" spelled out: landed (147).

Nits

- "below" → "above": landed.
- Citations in 23 and 24: landed differently. They now read "cl-rp1's question on 'For the reviewer' 2 / 8". They still give an old list's numbers without saying which version of the list. Nit: cite the commit or cl-rp1's message instead.
- Swimlane values: landed.
- Your (c), another look asked: landed, and it agrees with the verdict text (the one asking another look "doesn't approve yet"). But it exposes a gap that was already there. A fix while the slice is in handed-off-awaiting-review makes a new head and a new handOff, yet dalbo handoff has no move from that state. The same goes for approved-with-findings fixes. Worth a look: either say a handOff at a new head is written without a move, or add the move.
- Stage diagram: landed.
- Four logs: landed, at both 147 and 886.
- &lt;: landed.
- branches.json introduced: landed (865).
- 003a's subslices introduced: landed differently. The split is first explained at 467, but 003a1, 003a2 and 003a3 are already used at 120–121 and 146. Nit: move the explanation up, or gloss the names at 120.
- MoveName widened: landed.
- runStarted.targets, your (b): landed as a stated exception (159–160, 694). Your nit allowed either fixing it or saying why it's an exception, so this is within what you decided.
- workflows.start checked equal: landed (207).

Other

- Unrequested change: the flowchart's signer now reads "--author, else the session clanker" (897). That didn't come from the interview, and it presumably follows backlog item 64 (the session clanker and the author, apart). It's fine if that's intended, but it isn't one of these decisions.

Three to fix before approving: the stuck no-review hand-off and the missing guard into main (item 7), the final comment at line 197 (item 3), and the missing backlog item 66 (item 12).

## 3. The second confirmation, at `715d6fd`

All three fixes and the nits landed, and both of the calls you agreed to read as written. But the hand-off moves still have one route where a slice sticks, and answer 19's own text now disagrees with the fix below it. Diff 2ec20da..715d6fd (dd6d3d7, 715d6fd); item 66 checked at a0b36ad.

The three fixes

1. final: landed. Line 198 now reads "no guarded moves out; a warned move may (20)", which matches 20's amendment at 115–117.
2. The hand-off guards: landed, with two problems.
   - Answer 19 contradicts the fix. Lines 106–107 still say every-review-approves-at-head "refuses when none was asked" with no exception. The bullet that fixes the stuck state (479–482) says it passes into a parent. Change 19 to match. Fix before approving.
   - A parent hand-off with no review can still get stuck. Details under the trace below. Fix before approving.
3. Backlog item 66: landed at a0b36ad (docs/requirements.md:1043), and it agrees with the direction in formats.md.

Nits and the two calls

- 20 and line 235, "the queue": landed. Both now say the move names its state.
- The candidate table's state changes: landed for abandon and for a build that fails. The two edited rows are now wider than the table's dash row. Run the format check (oxfmt --check) before the commit is relied on.
- 003a's subslices explained at 120: landed. The inserted lines 121–122 aren't indented under item 21. Markdown still renders them, but the format check may reflow them. Nit.
- Citations in 23 and 24: landed. They now point at cl-rp1's msg 7 at cf8388e.
- "Part" to "subslice" at 16–17 and 1008: landed.
- The burn-in heading: landed, marked superseded in the heading itself.
- A guardModule is a single file: landed as written (240–244). One question it leaves: a package import (from node_modules) isn't one of "the repo's other files". Is that allowed and unpinned? Nit.
- A new head while awaiting review is a new handOff with no move: landed as written (483–486). One consequence to know about: with no move, no hand-off guard runs, so check-passed-at-head is never checked at the new head. The candidate's full check catches it later, so this is a nit, unless "every hand-off was checked at its head" should hold.
- Citations of the interview: the path formats-review-interview.md is gone. That's right, since that file sits in my scratch folder, which isn't kept. But "devalbo's interview" now points at nothing durable. If the answers should be kept, they belong on records. Nit.

Trace: from building to landed

These are the embedded moves plus the four 003a2 additions at 465–486.

Into main, with a review asked.

1. dalbo handoff: building → handed-off-awaiting-review. Guards: check-passed-at-head, a-review-asked-into-main.
2. dalbo review approves: → handed-off-awaiting-candidate. Guards: every-review-approves-at-head, a-review-by-not-the-builder.
3. candidate build: → in-candidate-being-checked (every-review-approves-at-head passes).
4. candidate land: → landed-on-main (candidate-passed).

If something fails along the way: a failed build or an abandon goes to reworking-after-review. From there dalbo handoff with a fresh reviewAsked goes back to step 1's state. Nothing sticks.

Into a parent, with a review asked. The same route; the last step goes to landed-on-parent (candidate-passed, has-parent). The no-review move is refused because no-review-asked fails. Nothing sticks.

Into a parent, with none asked: this is where it sticks. dalbo handoff has two moves out of building, and both pass:

- the new no-review move (check-passed-at-head, has-parent, no-review-asked) → handed-off-awaiting-candidate;
- the normal move (check-passed-at-head, a-review-asked-into-main, which passes because the target isn't main) → handed-off-awaiting-review.

Nothing says which one is taken. If it's the second, the slice waits in handed-off-awaiting-review, and the only way out is dalbo review. With no reviewer asked, no review ever comes, so it never leaves.

The simplest fix is to replace a-review-asked-into-main with a-review-asked: at least one asked, whatever the target. Then the outcomes are:

- into main with none asked: both moves refuse, which is correct;
- into a parent with none asked: only the no-review move passes;
- any hand-off with a review asked: only the normal move passes.

The alternative is a stated rule for which of a command's moves is taken when more than one passes. Fix before approving.

Once the no-review move is taken, the rest goes through: candidate build passes (into a parent, none asked), then candidate land → landed-on-parent.

Also worth a look

- When do the hand-off guards run? a-review-asked-into-main (or a-review-asked) and no-review-asked read reviewAsked facts. Those name the handOff by its content id, so they're written in the same command, after the handOff exists. If a guard runs before the command writes, it never sees them. The guard needs to read the command's facts-to-be, or the text should say when the guards run. This applies to both new guards.
- Already there before these edits: the move in-candidate-being-checked → landed-on-main is guarded by candidate-passed alone. Nothing stops a subslice's candidate from taking it. A guard such as "no parent" would close that. Nit.

To fix before approving:

1. Make answer 19 (106–107) agree with the "except into a parent" rule.
2. Close the stuck route: use a-review-asked, or state which move a command takes when two pass.
3. Say when hand-off guards run, so they see the command's own reviewAsked facts.

## 4. The third look, at `bfeee85`

Fixes

1. Answer 19, "except into a parent": landed (lines 106–108).
2. The stuck route: landed. a-review-asked replaces a-review-asked-into-main (235, 475–480). MOVES_AMBIGUOUS refuses a command when two of its moves pass (481–483).
3. Guards see the command's own facts: landed (484–486). They run before anything is written, on the store plus the facts the command is about to write, and a refusal writes nothing.
4. Format: landed. I read the check by its exit code: bfeee85 passes (0) and 715d6fd failed (1). The table and the indent at 120–122 are fixed.

The three hand-offs, traced

Into main, with a review asked:

1. dalbo handoff. The normal move passes (check-passed-at-head, a-review-asked). The no-review move fails no-review-asked and has-parent. Exactly one passes, so there's no MOVES_AMBIGUOUS, and the slice is handed-off-awaiting-review.
2. dalbo review approves (every-review-approves-at-head, a-review-by-not-the-builder), and the slice is handed-off-awaiting-candidate.
3. candidate build moves it to in-candidate-being-checked.
4. candidate land. The move to landed-on-main passes (candidate-passed, has-no-parent). The move to landed-on-parent fails has-parent. Exactly one passes, so the slice is landed-on-main.

Into a parent, with a review asked: steps 1 to 3 are the same. At land, has-parent passes and has-no-parent fails, so the slice is landed-on-parent.

Into a parent, with none asked:

1. dalbo handoff. The normal move fails a-review-asked. The no-review move passes (check-passed-at-head, has-parent, no-review-asked). Exactly one passes, and the slice is handed-off-awaiting-candidate.
2. candidate build: every-review-approves-at-head passes, because it's a parent and none was asked. The slice is in-candidate-being-checked.
3. candidate land: the slice is landed-on-parent.

(Into main with none asked, both hand-off moves refuse, which is correct.)

No state is stuck, and no command can have two moves pass. The way back is the same in every case. A failed build, an abandon or changes asked sends the slice to reworking-after-review, and dalbo handoff from there goes through the same choice as step 1.

cl-albo1's three calls

- check-passed-at-head checked on the write when a hand-off makes no move: landed (496–498). Every hand-off is checked at its head. Fine as is.
- has-no-parent on landing into main: landed (499–500). Fine as is, and it's what makes the landing step exclusive.
- node_modules imports allowed, pinned by the lockfile: landed (243–244). Fine as is.

None of the three needs overruling, in my view.

Records

- The kept interview: committed at dda9dcc on records, so answer 19's citation now resolves.
- "Word for word" is true of the words, not the formatting. The interview keeps its formatting, but the two confirmations (from line 116 on) still have their code marks and bold stripped. For example, line 204 reads a-review-asked-into-main without backticks. The meaning is unchanged. Nit, only if you want an exact copy.
- The exit-code rule: committed in the same commit, at records.md line 45.

No blockers are left from my reads.
