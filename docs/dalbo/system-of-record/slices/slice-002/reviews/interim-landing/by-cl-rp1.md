# slice-002-slice-start: cl-rp1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-002, its interim landing into `main`.

## Round 1, 2026-12-10, on 350aa2c30587dfe7013bb1bfaa32942106c263f9: changes asked

The report and its addendum as cl-rp1 sent them, carried by devalbo, verbatim. The answers to each
finding go below them, as they're given.

```text
cl-rp1 → devalbo @ Dec 10 18:48:03 UTC:

Plan review of slice-002 ("slice start and plan approval, with roles") at 350aa2c, an interim landing into main. I read only and changed nothing.

Overall: I agree with the goal and with the shape the design has reached. What fails is the record. Most of what changed since 2026-12-09 shows up in formats.md and in landing.md on records, but not in the plan, which is meant to be the branch's story. Also, the design that lands contradicts itself in a few places, and the backlog contradicts it in one. Those need deciding before slice-003a builds the format release.

P1 — The goal. Agree it fits the theme: making the branch, the plan's first commit, approval and who may do what all move from the maintainer's words into recorded facts. But the plan's ## Goal (L344–347) covers slice-002a only. It says "002b and 002c get their goals when they're started", and slice-002 as a whole never got one, even after the amendments added decisions, workflows, the JSON store and e2e. Backlog item 34 asks for exactly this. The plan should state slice-002's own goal and its definition of done. Certain.

P2 — The interim landing isn't in the plan. The 2026-12-07 amendment (L108) says "slice-002 lands on main as one, so the format changes land together". formats.md (its order chart, L790–793) has slice-002 landing after slice-003, through dalbo candidate. The interim landing appears only in records:…/slice-002/landing.md. I agree with doing it: only documents and data land, and no format change. But it needs an amendment in the plan with your words, or an entry under "What went differently". Certain.

P3 — The story stops on 2026-12-09. No entry is dated 2026-12-10, although that day brought the formats design, the Gherkin amendment, "plans on the slice's branch" and the interim handoff. The "Next:" entry (L731–734) is still the one written on 2026-12-06. A clanker resuming from the last entry would be misled. "What went differently" (L582–584) and the verification record are both empty. Certain.

P4 — Differences decided in formats.md, missing from the plan:
- (a) The format release moved from 002b to 003a (formats.md L773–776; "For the reviewer" item 4). This contradicts the 2026-12-07 amendment (L105–107).
- (b) No approver role (L480–486). This contradicts the Interview table's "Who approves?" (L36) and 002d's stated goal (L62).
- (c) planned and approved became the verbose states.
- (d) Where plans live. The 2026-12-10 amendment (L193–200) puts plans in system-of-record/slices/<slice>/. Yet this plan is still in docs/dalbo/plans/, and 002a's slice start writes docs/dalbo/plans/<branch>.md from docs/dalbo/plans/TEMPLATE.md, while the same amendment keeps the templates on records.

Each needs an amendment or a difference entry in the plan. Certain.

P5 — Is formats.md approved? It says "Reviewer: devalbo, as assigner", but records no approval: no quote, no hash. The brief says what lands is "its design", so it should say whether that design lands approved or as a draft. Question.

P6 — The small workflow contradicts itself. Your 2026-12-09 answer (L126) was that small's reviewer's approval "starts the build", and formats.md's small sequence (L551–552) has the reviewer W moving the slice to building. But in workflows.json, the move from plans-approved-awaiting-go-ahead to building applies to every workflow and requires holds-role:go-ahead. Unless the reviewer holds go-ahead, that move is refused. One of the two has to change. Certain, from reading.

P7 — "A part approved with its parent" has no path. The rule (2026-12-07; formats.md L500–501) can't be expressed in workflows.json: every workflow has at least one part, and slice start always puts a slice into designing or planning. A part with no plan of its own has no move to building. Likely.

P8 — Slices started before the workflows exist. slice-002, 002a and 002f, and slice-003, have no sliceWorkflow. Which workflow holds them, and how do 002b–e, which have no state, start? "Version 1's states" (L780–783) maps the states only. Question.

P9 — 002c needs roles that come in 002d. formats.md's subslice table orders 002c (the workflow engine and its guards) before 002d (agent add, role grant). The default's guards include holds-role:assigner and holds-role:go-ahead, so 002c can't check them, or anything at all, until a role can be granted. Either the role facts' commands come first, or 002c ships those guards as by-hand checks. Likely.

P10 — Backlog item 32 contradicts the design. Item 32 ("Versioned systems of record, not migrations") conflicts with 003a's "one migration for SQLite and Evolu" (L764) and 002f's records migrate. slice-003a comes next, so decide this before it starts. Certain that the conflict is there; which way to go is your call.

P11 — The lifecycle document is stale against the design that lands. slice-lifecycle.md's "With slice-002, not built yet" (L75–91) still draws approved and the old moves. The flow and sequence charts still show planned → building. formats.md's "Affects" names the lifecycle document. A design that has been decided but not built should be drawn there as decided, in the same change. Certain.

P12 — The command contracts describe a command main won't have. slice-002a is not in this branch: git merge-base --is-ancestor slice-002a-template-start HEAD is false, and the only code in the diff is one doc comment. Yet docs/dalbo/features/ lands slice-start.md, and its README doesn't say what's built. Mark each contract as built or designed. Certain.

P13 — Who commits on records? branches.json says "commits: devalbo". formats.md (L744–745) has dalbo committing there under its lock. /dalbo and the user-guide work have clankers writing files there. Settle it in one place. Likely.

P14 — /dalbo: a good fit, with one caveat. It counts manual processes, which is the theme exactly (item 35). But step 2 ("write docs and records files") reads as if a clanker may write records by hand in a command's place. That should exclude the store's logs and facts, so it can't patch the store with hand-made writes (AGENTS.md). Say that by-hand.md is a log only. Question.

P15 — The Promoted table is stale. It lists slice-002 as "Plan: none yet", and doesn't list slice-003 to slice-006, which items 29, 31 and 33 name. Certain.

P16 — The state diagram drifts from workflows.json. The diagram at formats.md L785–819 leaves out planning → designing, candidate abandon, and drops from most states. Only by-hand discipline keeps it equal to the file. Likely. Follow-up: generate it from the file, as the lifecycle's test does for SLICE_MOVES.

Follow-ups not written down anywhere:
- A subslice to rework slice start for workflows, plan parts and the records layout: no path in the fact; template and plan locations (P4d).
- Where a slice's goal and definition of done live (P1).
- The decision on migrations versus versions (P10), before 003a.

Not applicable at an interim landing: the closeout, whether the goal was met, and the validation of slice-002 as a whole.
```

```text
cl-rp1 → devalbo @ Dec 10 18:50:39 UTC:

An addendum to my report of 18:48:03, after cl-albo1's handoff note (18:47:27). That note reached me after my report was written. My report already covered item 35 (P14, the /dalbo command), and none of P1–P16 changes. As the note suggested, I went back over the candidate and branch-kind design and backlog items 19–35. Note that formats.md has no section on branch kinds; they're in dalbo/branches.json and backlog item 26.

P17 — An approval can carry over changes no reviewer saw. formats.md ("An approval carries to a new head", L603–609) lets an approval carry when the change between two heads "comes from merging the target in". But that merge commit can resolve conflicts, and the resolution is new code inside the very files the reviewer read. Narrow the rule: carry only over a target merge that resolved no conflicts, meaning its tree equals git's automatic merge result; otherwise ask the reviewer again. This matters because the rule decides when code reaches main without a second look. Likely.

P18 — Candidate branches: who commits on them, by hand for now. branches.json gives a candidate's committer as "dalbo, once; none after". Until slice-003c is built, merging.md has you making the candidate by hand. So either a hand-made candidate is held to the same rule, made once and never committed on, or it gets a note saying the by-hand way differs. Question.

P19 — The slice-branch pattern depends on how slice ids are written. The slice pattern in branches.json (^slice-\d{3}[0-9a-z]*-…) fixes the current id format. The backlog entry on slice id punctuation (commit 0777c10) may change that format. Each should name the other, so changing one changes both. Likely, and minor.

Agreed, no finding: a candidate as a single branch, with the hash as the truth and the branch as its label; records-archived taking the place of bfg's record commit; the branch kind told by name and its content worked out apart; unclassified as the last rule, refused by handoff and candidate build; and a part landing on its parent through a candidate ("For the reviewer" item 5). That last one costs a full check for every part, which is worth it.

I'm done reading for this round. Next is answering cl-rv1's report, when you pass it to me.
```
