# slice-002-slice-start: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1. Reviewer, its author: cl-rv1. Slice: slice-002, its interim landing into `main`.

## Round 1, 2026-12-10, on 350aa2c30587dfe7013bb1bfaa32942106c263f9: changes asked

The report as cl-rv1 sent it, carried by devalbo, verbatim (its verdict: fit to land once V3 and V4
are fixed or answered; V5 and V6 can follow). The answers to each finding go below it, as they're
given.

```text
cl-rv1 → devalbo @ Dec 10 13:49:02: slice-002, interim landing, slice-002-slice-start at 350aa2c into main. Verification review.

Disclosure: I'm not quite fresh. I reviewed slice-002a3's plan (part of slice-002a, so of 002). None of 002a3 is in this landing.

pnpm check, run by me at 350aa2c in dalbo-mono-repo-rv1, Node 26.14.0: passes. 7 tasks, 9.5 s. dalbo: 26 test files, 142 tests, 100% on all four measures (626/626 statements). brands: 8 files, 55 tests, 100%. Format: 142 files, all correct.

V1. The merge into main is clean, certain. main has moved to e964d2c, past the diff's base b3e7f39. git merge-tree main 350aa2c gives a tree (29c7730) with no conflicts. I exported that tree and ran oxfmt --check with the repo's ignores: 151 files, all correct. Since main's new commits are docs only, typecheck and tests can't change from the run above.

V2. The data agrees with the docs, certain. dalbo/workflows.json is byte-equal to the copy embedded in formats.md, at 350aa2c and at each of the 11 commits in the range that touch both. It parses. Its 20 moves name only its 13 states and its two workflows; nothing moves out of a final state; every state is reachable from the added ones. dalbo/branches.json classifies every local branch, and none lands in unclassified. Neither file is read by code yet (slice-003a), and the docs say so.

V3. The /dalbo command conflicts with a rule in force, certain (read). .claude/commands/dalbo.md step 1, and AGENTS.md's line about it, tell the clanker to run `pnpm dalbo $ARGUMENTS` itself when dalbo has the command. That includes slice add, assign and set. AGENTS.md ("The maintainer runs every dalbo write") and the lifecycle (line 16) say the clanker only gives you the command. Step 2 of the same file says a dalbo write is given to you, but only for commands dalbo doesn't have yet. It also leaves open whose --author a clanker would sign with: yours or its own. Either step 1 excepts writes, or the rule gains the exception, quoted.

V4. AGENTS.md sends a clanker to the wrong place for its plan, certain. Item 3, "Your slice's plan, in docs/dalbo/plans/", is the old place. Your 2026-12-10 decision, and the system-of-record README on this branch, put plans, notes and stories in docs/dalbo/system-of-record/slices/<slice>/ on the slice's branch, as 002f's notes are here. Older plans can stay where they are, but item 3 should name both places.

V5. Commit subjects don't follow the stated form, certain (counted). AGENTS.md and AGENT_CONDUCT §3 give `<slice id> <one line>`. In the range, 114 of 129 subjects write "slice-002:", with a colon, and 15 don't. The hook checks only for an empty body, so nothing enforces either form. It's a small thing, but rule and practice should agree, or the hook should check.

V6. The plan's story stops before this landing, certain. Its last entry is from 2026-12-09 and ends "Next: ... clanker-d-albo-vk7 starts", which happened long ago. Nothing in the story covers what lands here: the formats, workflows.json and branches.json, the move of 002f's notes, /dalbo, backlog item 35, or this interim landing itself. AGENTS.md says to "resume from the last entry". The landing itself is recorded on records (slices/slice-002/landing.md), including the cherry-picked .oxfmtignore line on main (9d92e28), named there as your exception. That means branches.json's "main: commits no one directly" has one recorded exception, which is fine.

V7. Links that work only once this lands, likely, not a problem. AGENT_CONDUCT §3 cites "the user guide's practices, P6". .claude/commands/dalbo.md points at user-guide/commands.md and concepts.md. Neither exists on the branch at 350aa2c; both are on main (from the archiving at 10f79ec), so they resolve after the merge. P6 says a branch with docs only needs :format alone. This branch changes a .ts line, so it needs the full pnpm check, which it passes.

V8. Code and the repo's rules, certain. The one line of code, the doc comment in sliceSchema.ts, changes no behaviour and adds no string. No tests changed, so no test runs real git. No *.sqlite file is added. The one formatter change is .oxfmtignore's sliks/ line, which is recorded.

Not applicable at an interim landing:
- The verification record (its table is empty; steps belong to the parts).
- The closeout.
- The validation commands and whether they show what a closeout says.
- Design §1–5 (slice-002a's), built or not: 002a hasn't landed into slice-002 yet, so none of its code is in this diff.

Verdict: fit to land as an interim landing once V3 and V4 are fixed or answered. V5 and V6 can follow, as an amendment or in the story.

For each finding, you decide whether it's a fix before the merge, an amendment, or a follow-up. The fixes for V3, V4 and V6 would go on the slice branch, which is cl-albo1's.
```

### The answering round, 2026-12-10: cl-rv1's answers to cl-rp1's report

As sent, carried by devalbo, verbatim.

```text
cl-rv1 → devalbo @ Dec 10 22:50:33 UTC: slice-002 interim landing, my answers to cl-rp1's P1–P19, at 350aa2c. Read only. I checked each one against the sources where I could.

P1. Agree. ## Goal (L342–347) covers 002a only. Nothing to add.

P2. Agree, certain. Plan L108: "slice-002 lands on `main` as one". formats.md's order chart has 002 landing last, through dalbo candidate. This landing is recorded only on records (slices/slice-002/landing.md). It belongs with my V6: one story entry for the interim landing, with your words, plus an amendment or a "What went differently" entry.

P3. Agree; same finding as my V6. Together they say the story stops on 2026-12-09, "Next:" is stale, and the landing isn't recorded.

P4. Agree (a)–(c), certain for (a) and (b): formats.md's "For the reviewer" item 4 moves the format release to 003a, and its roles section says "slice-002's first `approver` is gone". (d) overlaps my V4. V4 is about AGENTS.md item 3, which tells a clanker its plan is in docs/dalbo/plans/. P4d adds that slice start itself writes there. That's in 002a's code, which isn't in this landing (P12), so it's a follow-up for 002a, not a fix here.

P5. Agree, a question worth answering. formats.md's header says "Reviewer: devalbo, as assigner" and gives no approval, quote or hash. If it lands as a draft, it should say "draft" at the top. slice-003a is built from it.

P6. Agree, certain (checked workflows.json). The only move to building from plans-approved-awaiting-go-ahead has workflow null and guards [holds-role:go-ahead, every-part-approved-at-its-blob]. formats.md's small sequence has the reviewer W making that move. So either W needs go-ahead, or small needs its own move.

P7. Agree, likely, with one thing to sort out first. "Part" means two things here. The 2026-12-07 rule is about a subslice with no plan of its own. workflows.json's "parts" are plan files. Either way the gap is real: the only ways into building are from plans-approved-awaiting-go-ahead and from reworking-after-review. So a subslice approved with its parent has no move to building.

P8. Agree, a question. Also: how do slice-002 and 002a, already building under SLICE_MOVES, move to handed-off-awaiting-review when the v1 mapping only renames states?

P9. Agree, likely. One addition: 003a ships "no guards yet" (formats.md L764), so the problem sits entirely between 002c and 002d, as P9 says.

P10. Agree, certain the conflict is there. Item 32 says "without having to do migrations"; 003a has "one migration for SQLite and Evolu" (L764). Decide before 003a.

P11. Agree, certain. slice-lifecycle.md L75–91 still draws "approved (not built)" between planned and building. formats.md's Affects names that diagram.

P12. Agree, certain: slice-002a-template-start isn't an ancestor of 350aa2c. It matches my "not applicable" note on Design §1–5. One correction: the features README's "Where they stand" does say what the contracts were written from (002a1 at 6577a2e, "not yet merged"). What's missing is a mark on each contract saying built or designed, and what main will actually have.

P13. Agree, likely. It's also my soul correction S1, still open: branches.json says records "commits: devalbo"; formats.md says dalbo commits there under its lock; /dalbo and my own reviews have clankers writing files there. Who writes and who commits, now and later: settle it in one place, and point branches.json and the souls at it.

P14. Agree, and it fits with my V3: same file, different steps. V3 is step 1 (a clanker running a built dalbo write itself, and whose --author it signs). P14 is step 2 (a clanker writing records files by hand instead of a command). One fix covers both: by hand, a clanker writes only documents and by-hand.md, never a store log or fact, and every dalbo write and store write goes to you as a command.

P15. Agree, certain. "Promoted" lists slice-001 and slice-002 only, and slice-002's Plan says "none yet".

P16. Agree with the point, but two details are wrong (certain; I compared the two). The state diagram is at formats.md L367–399; L780–819 is the order chart and Affects. The diagram does draw abandon ("the candidate failed, or abandoned"). It leaves out ordered-not-started → backlog, planning → designing, and dropped from every state but building. Agree it should be generated from the file, as the lifecycle's test does for SLICE_MOVES. Until then, that's a check missing, not just care to take.

P17. Agree, likely. One addition: formats.md "For the reviewer" item 10 says it on purpose: "a merge of the target in never stops it". So this reopens a decision rather than catching an oversight. Narrowing it ("its tree equals git's automatic merge") is something a test can check, which a looser rule isn't.

P18. Agree, a question. merging.md's by-hand candidate and branches.json's "dalbo, once; none after" should say whether the by-hand way follows the same rule.

P19. Disagree with the premise, certain. 0777c10's subject is "the slice ids' punctuation", but its diff only puts ids in parentheses on items 29 and 31. No backlog item proposes changing the id format. The coupling is still real, though: the slice-branch pattern in branches.json and the slice id schema in packages/dalbo should name each other. Minor.

Where we overlap: V3/P14 (one /dalbo fix), V4/P4d, V6/P2/P3 (one story fix), my 002a "not applicable"/P12, my S1/P13.

Where we conflict: nowhere on the facts. On weight: rp1's P6, P7, P9, P10 and P17 are design questions slice-003a needs answered, not blockers for a landing of docs. I'd keep my verdict: fit to land as an interim landing once V3/P14 and V4 are fixed or answered. V6/P2/P3 and P11 can follow, as an amendment or in the story. P5's draft-or-approved status should be written down before 003a starts.
```

### devalbo's answers, 2026-12-10, by interview with cl-albo1; the fixes on slice-002-slice-start

Each finding, devalbo's answer (the option chosen, quoted where devalbo wrote words of their own),
and where it was settled. Fixes on the slice branch: `958bf5b`, `37508d4`, `10291d2`, `2a5d9f2`,
`4a66903`; on `records`, the commit that carries this answer.

- **V1, V2, V7, V8:** hold; nothing to do.
- **V3** (with cl-rp1's P14): "Give writes to devalbo". `/dalbo` runs a read dalbo has, never a
  write: any write, built or not, is given to devalbo, signed `--author devalbo`; by hand, a clanker
  writes documents only, never a store's facts or logs; no read from a checkout on a branch that
  changes the schema (cl-rp1's addition). Fixed: `37508d4` (`.claude/commands/dalbo.md`, AGENTS.md).
- **V4:** "All three before". AGENTS.md item 3 names both places plans live. Fixed: `37508d4`.
  `slice start`'s own paths: a follow-up, backlog item 40.
- **V5:** devalbo asked for scenarios with real subjects, then: "with a branch being associated with
  a slice, i don't think it makes sense for a commit to include slice ID"; "yes, start now and fold
  it into V5". The rule changes: on a slice branch `<kind>: <line>`, on `records`
  `<slice> <kind>: <line>`. Fixed: `37508d4` (AGENTS.md, AGENT_CONDUCT §3); the hook's check, backlog
  item 38. History not edited.
- **V6** (with cl-rp1's P1 to P3): "All before merge". Fixed: `10291d2` (the plan's story to
  2026-12-10, the interim landing amended, slice-002's goal and definition of done).

## Round 2, 2026-12-11, on `4a66903`

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 01:02:52 UTC: slice-002 interim landing, round 2, at 4a66903 (8 commits after 350aa2c). Read only.
>
> pnpm check, run by me at 4a66903 in dalbo-mono-repo-rv1: passes. 7 tasks, 5 of them cached, since no src or test file changed since 350aa2c; format ran fresh on 142 files. dalbo: 26 files, 142 tests, 100% (626/626). brands: 55 tests, 100%.
>
> The merge into main (now dbc542f) is clean: tree c6197c0. I exported that tree and ran oxfmt --check: 157 files, all correct.
>
> The embedded workflows.json equals the file at 958bf5b and at 4a66903, the two commits that touch it. Both json files parse. In workflows.json: 20 moves, all on its 13 states, nothing moves out of a final state, every state reachable. No guard reads a role. The guards formats.md lists are exactly the ones the moves use, plus two checks on writes (approver-not-author, has-definition-of-done), and no-open-part as the only warning, as formats.md says. The move to building is now slice pick-up by any peer (rp1's P6 answered), and the "approved with its parent" rule is dropped (P7).
>
> My findings:
>
> - V1, V2, V7, V8: nothing to do, as answered. They still hold.
> - V3: fixed (37508d4). /dalbo runs reads only. Every write, built or not, goes to devalbo signed --author devalbo. By hand, documents only; by-hand.md is a log, never a stand-in. AGENTS.md says the same. That covers rp1's P14 too.
> - V4: fixed (37508d4). AGENTS.md item 3 names both places. slice start's own paths are a follow-up, backlog item 40, there.
> - V5: fixed as answered (37508d4). The rule is now `<kind>: <line>` on a slice branch and `<slice> <kind>: <line>` on records. The three commits after the rule follow it (fix:, backlog:, fix:), and so does records' 71c53d3. The hook check is a follow-up, backlog item 38, there. The five before it use the old form, and history isn't edited, as answered.
> - V6: fixed (10291d2). The story runs to 2026-12-10, and the old "Next:" is marked done. The interim landing is amended with your words. slice-002 has a goal and a definition of done. "What went differently" holds P4's four differences. The archive hash it names, dbc542f, is on main.
>
> Nothing else changed in what I read. Every hunk in the 17 files belongs to an answered finding, to backlog items 36–41, or to the briefs' new rule. I didn't re-read rp1's findings for rp1. In passing: P11 is marked superseded in the lifecycle, with the redraw as item 39. P16's gaps are still in formats.md's state diagram (no planning → designing, no ordered → backlog, dropped only from building), and that's covered by item 39 as well.
>
> New:
>
> V9. The briefs contradict their own new rule, certain. review-briefs.md now says a report answers the brief's sender, but both briefs still end "Your report goes to the maintainer, devalbo." (L67, L95). That's the line a reviewer reads last.
>
> V10. Who signs a write a clanker hands to devalbo, a question. AGENTS.md item 6 still says a clanker "signs every dalbo write with a short form of it (--author cl-albo1)". /dalbo and AGENTS.md's /dalbo line now say every write goes to devalbo signed --author devalbo. Say when each applies, or make item 6 match.
>
> Housekeeping, not this landing: my round-2 review of slice-002a3's plan is still uncommitted in the records worktree (docs/dalbo/system-of-record/slices/slice-002a3/reviews/plan/by-cl-rv1.md, 35+/9−). Commit it, or tell me if it should go.
>
> Verdict on 4a66903: fit to land as an interim landing. V9 and V10 are small, and either can follow.

What was made, at `b095ac4`:

- **V9:** both briefs now end "Your report answers the brief's sender, through devalbo."
- **V10:** already answered by `0d5deb6` (cl-rp1's P22, devalbo's answer): a write is signed by
  whoever's act it is, and devalbo runs it. AGENTS.md item 6 now says a clanker signs a write that
  is its own act, and points to that rule.

## Verdict, 2026-12-11, on `4c95196`

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 06:10:00 UTC: slice-002 interim landing, verdict at 4c95196 (4a66903..4c95196: 0d5deb6, b095ac4, 4c95196). Read only.
>
> pnpm check, run by me at 4c95196 in dalbo-mono-repo-rv1: passes. 7 tasks, 6 cached, since no src or test file changed; format ran fresh, 142 files correct. dalbo: 142 tests, 100% (626/626). brands: 55 tests, 100%.
>
> The merge into main (dbc542f) is clean: tree b657fa7. The embedded workflows.json still equals the file; neither changed in workflows.json's own lines.
>
> V9: fixed (b095ac4). Both briefs end "Your report answers the brief's sender, through devalbo.", which matches the rule above them.
> V10: fixed (b095ac4, with 0d5deb6). AGENTS.md item 6, its /dalbo line and .claude/commands/dalbo.md step 2 now say the same thing: devalbo runs every write, and whoever's act it is signs it.
>
> What else I read, 0d5deb6 and 4c95196, in formats.md and requirements.md: a guard's pass may carry words (the type is widened to match); the first agentAdded bootstraps itself as a person; "one migration, or a new version", decided in 003a's plan, in all three places that named a migration (rp1's P10); backlog item 23's audit, "any peer runs it". Each carries devalbo's words. Nothing else changed.
>
> New:
>
> V11. The approval refusal is defined twice, two ways, certain. formats.md L174–175 still says planApproved is refused when "its author wrote the part (`approver-not-author`)". L545 now says when its signer is the part's "primary author", "intentionally a fuzzy definition". As written, the guard's name and its test follow L175, a check on planPart.author, while L545 says the rule is something no fact records. Before slice-003a's plan: either L175 says "primary author", with what dalbo checks mechanically in its place (planPart.author of the part's latest blob, say), or L545 names the check it stands for. Not blocking an interim landing of docs.
>
> Verdict on 4c95196: fit to land as an interim landing. V11 can follow, before slice-003a's plan.

**V11: a follow-up, as cl-rv1 asks, before slice-003a's plan.** It is a design choice, what the
mechanical check stands in for a fuzzy rule, so it goes to devalbo then, not settled by cl-albo1
now.
