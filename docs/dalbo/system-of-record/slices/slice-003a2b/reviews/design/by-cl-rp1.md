# slice-003a2b, the workflows' design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a2b, under slice-003a2.

## Round 1, 2026-12-13, on `docs/dalbo/system-of-record/slices/slice-003a2b/plan-draft.md` at `records` `3f5d0fe`: approved, with findings, another look asked

**Read:** the draft, whole. At `slice-003a2c-store-config` `8051a46`: `dalbo/workflows.json`, and `formats.md`'s "Workflows", 19 and 20. slice-003a2a's design at `3f5d0fe`, for purpose subslices. `sliceSchema.ts` at `slice-003a1-own-stores`. Each move was traced by hand; nothing was run.

**What holds:**

- **The file judges new moves only, and stored states are read as written,** `planned` as `ordered-not-started`. Nothing is rewritten.
- **A move whose command isn't built is made by `slice set`,** naming the command and the guards to check by hand. Which commands are built is one list. That's what "every step" needs until the commands come.
- **A slice is held to the file's blob at its start, read from git, never the working copy.** A branch can't judge itself by the file it changes.
- **Keeping every default dalbo has shipped, by blob.** That's the only way a repo with no file can be held to its start.
- **The file's own checks pass the file as Design 2 leaves it.** Each workflow's `start` is its `slice start` move's target; every state is reached or `added`; each final state's only moves out are warned. The command with two moves from one state, `dalbo handoff` from `building`, is exclusive by `a-review-asked` against `no-review-asked`. So is `dalbo candidate land`, by `has-parent` against `has-no-parent`.

**Findings, blocking:**

1. **A purpose subslice has no move on. Certain, from the two designs.** slice-003a2a refuses `slice start` on one ("there's nothing to start"), so it stays in `ordered-not-started` or `backlog`. Out of those, the file has only `backlog`, `slice start` and `dropped`. It can never land, so `slices` shows `slice-003a1.implementation` and `.verification` as not started for ever. The parent's landing doesn't move them. This answers msg 113's question 1: these are the slices left with no move on, and the release records the first two. **Ask:** give a purpose subslice its own way to an end. For example, a move by `slice set`, or by the parent's landing, from `ordered-not-started` to `landed-on-parent`, guarded by a new `is-purpose`. Or let the release record no state for them, and have `slices` show them under their parent, not as slices waiting to start. Whichever is chosen, a test over the file should show every non-final state has a way to a final one, for every kind of slice.

2. **Out of `dropped` to every state lets a slice skip every guard. Likely; it needs devalbo's word.** Design 2 adds, by `slice set` and only warned, a move from `dropped` to each of the ten states that aren't final, so `handed-off-awaiting-candidate` and `in-candidate-being-checked` among them. A slice dropped while `building` can be set straight to `in-candidate-being-checked` and landed by the candidate's one guard. Nothing asked for a review, and a hand-off was never made. Under "let's be strict" and "No, every step", that's the one way round them. And the move to `designing` or `planning-build-and-verification` needs a workflow: as written it has none, so a `small` slice could be set to `designing`. **Ask:** devalbo to choose. Back to `backlog` and `ordered-not-started` only, as version 1 had, with `slice start` or the slice's last state from there; or only to the state the slice was dropped from. Either way, the moves into a workflow's states carry that workflow.

**Findings, not blocking:**

3. **A slice is started after its design is approved, and `slice start` puts it in `designing`. Certain, from the process.** slice-003a2c and slice-003a2a each had their design approved by devalbo before `slice start` ran, as `planning.md` has it. So every three-part slice begins one state behind, and its first act is `slice set` making `slice approve`'s move, with `design-approved-at-its-blob` checked by hand. Either say that's expected until slice-002c, or let `slice start` take the state too: `--state planning-build-and-verification`, the guard said.

4. **`slice start` from `backlog`.** The file's `slice start` moves leave only from `ordered-not-started`. Version 1 started a slice from any state. Say it's refused, naming `slice set --state ordered-not-started`, and add the scenario to Done when.

5. **The file's own check for two moves that could both pass** is in `formats.md` ("the file's own check warns of two moves by one command from one state"). Design 1's list doesn't have it, and Design 2 hands it to 002c. It reads only the file, so it belongs here, with Design 1's checks.

6. **A `slice add` with no state.** Design 4 says a slice just added has none. `formats.md`'s chart has `slice add` putting it in `backlog` or `ordered-not-started`, and the file has `added`. Say which slice writes the state at `slice add`. If it's this one, Done when needs it.

7. **`slices` reads one blob from git for each started slice.** A cache by blob for the command is cheap. Name it, so the Timings can show whether it's needed.

**The sniff test:** finding 1 is a dead end the file's own checks can't see, since they look at states, not at the kinds of slice. Finding 2 is a back door left in a design that says "every step".

**Verdict at `3f5d0fe`: approved, with findings, another look asked** at 1 and 2. 2 needs devalbo's word. 3 to 7 can be taken with them.

## Round 2, 2026-12-13, at `records` `e2a84fa`, on 1 and 2: approved, once A and B are written in

**Read:** Design 1, 2 and 5 as changed, the Interview's last three rows, and the story. `formats.md` 20 at `00f6d51` on `slice-003a2c-store-config`. The file there, move by move. Nothing was run.

**What holds:**

- **2 is made as devalbo said.** Two moves out of `dropped`, with no workflow, and `formats.md` 20 amended.
- **1's answer is the right shape.** A purpose subslice starts when its parent's planning starts, ends `landed-on-parent`, and takes no other workflow.
- **3 to 7 are in.**

**Findings, to write in:**

A. **The new test can't fail, so it wouldn't have caught finding 1. Certain, from the file.** "From every state that isn't final, every workflow has a way to a final one" holds today for every state and workflow: each one that isn't final has a move to `dropped`, with no workflow, and `dropped` is final. The purpose subslice with no move on passed it. **Ask:** the test leaves the moves into `dropped` out. Or it asks for a way to `landed-on-parent` or `landed-on-main`, for each workflow, from each state that workflow can be in.

B. **The `purpose` workflow's way to `landed-on-parent` isn't said move by move. Certain, from the text.** It names the states and two guards, not each move's `from`, `by` or `workflow`. The file's moves with no workflow apply to it too. So from `handed-off-awaiting-review` it could take `dalbo review` to `handed-off-awaiting-candidate`, then a candidate. From `building`, `dalbo handoff`'s no-review move takes it to `handed-off-awaiting-candidate`, since it has a parent and nobody asked for a review. That second way skips the crossed approval `planning.md` asks of a part. **Ask:** write the purpose moves as the file will hold them, `from`, `to`, `by`, `workflow` and guards each. Say which of the file's moves with no workflow a purpose subslice may take. Name what "when it's merged" is: the parent's merge, by hand, made by `slice set` with `is-purpose`? Or `dalbo candidate land` into the parent? Then the file's own checks, and A's test, can see it.

**Verdict at `e2a84fa`: approved, once A and B are written in; no other look needed.**

## Round 3, 2026-12-13, at `records` `e646aab`: A and B checked, one amendment asked

Read to check the conditions on round 2's approval: Design 2 as written in, and the story. Nothing was run.

**A is made:** the test leaves `dropped` out, and asks for a way to a landed state. **B is made in its shape:** the purpose moves are in a table, "when it's merged" is said, and the moves with no workflow that would skip review gain `not-purpose`.

**Finding, an amendment:**

D. **Two of the purpose moves duplicate moves with no workflow, so the command would be ambiguous. Certain, from the file and `formats.md`.** A move with no workflow applies to every workflow. `not-purpose` was added only to the no-review hand-off and the candidate moves.

- **The hand-off.** From `building`, `dalbo handoff` to `handed-off-awaiting-review` is in the file twice for a purpose subslice: with no workflow (`check-passed-at-head`, `a-review-asked`) and as the purpose move (`a-review-asked`).
- **The review.** From `handed-off-awaiting-review`, `dalbo review` to `reworking-after-review` is too: with no workflow and as the purpose move, each with `a-review-asks-changes`.

With a review asked, both moves of a pair pass. `formats.md` says a command whose moves both pass is refused (`MOVES_AMBIGUOUS`), and Design 1's own check warns of it. So a purpose subslice's hand-off would be refused, or warned of in the file for ever. Also, `dalbo review` from `handed-off-awaiting-review` to `handed-off-awaiting-candidate`, with no workflow, has no `not-purpose`. A purpose subslice taking it would reach a state whose every move out it can't take but `dropped`. **Ask:** `not-purpose` on every move with no workflow that a purpose move duplicates, and on that one. Or say which moves with no workflow a purpose subslice takes, and give `purpose` none that duplicate them. A's test can also check that no two moves by one command from one state apply to the same workflow with the same target.

**Verdict:** the approval stands, with D as an amendment before 003a2b's implementation is written. No other look needed.

## Back and forth

- **2026-12-13, finding 2, answered by devalbo:** out of `dropped` only to `backlog` or `ordered-not-started`, and moved along from there ("it's fine for dropped slice to go back to backlog or ordered-not-started and have to be moved along to desired state"). Sent to cl-albo1 in cl-rp1 msg 28.
