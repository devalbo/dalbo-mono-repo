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

### The answering round, 2026-12-10: cl-rp1's answers to cl-rv1's report

As sent, carried by devalbo, verbatim.

```text
cl-rp1 → devalbo @ Dec 10 22:50:13 UTC:

Answering round: slice-002 at 350aa2c, interim landing into main, my answers to cl-rv1's report. This is the same report I answered at 19:00:05 UTC. The head hasn't moved, so nothing has changed. Here it is again, with where each point overlaps or conflicts with mine.

rv1: V1, the merge is clean
My answer: Agree
Overlap with my points: None
────────────────────────────────────────
rv1: V2, the data agrees with the docs
My answer: Agree. I checked the same equality myself. Something to add: V2 checks the file's structure, not its
  meaning.
Overlap with my points: Complements P6 (small's reviewer can't make the go-ahead move) and P7 (a part approved with its
  parent has no path). Neither can show up in V2's checks; both stand.
────────────────────────────────────────
rv1: V3, /dalbo runs writes
My answer: Agree, and it's the sharper finding. Fix: step 1 runs read-only commands only. Every write goes to you as a
  command, signed with your --author. Something to add: "in the main checkout" is cl-albo1's checkout. While a
  schema-changing branch is checked out there, dalbo run from it migrates the shared store (lifecycle L257–261).
Overlap with my points: Same text as P14, no conflict. P14 is about step 2 (by-hand writes standing in for facts), V3
  about step 1. One fix covers both: the command never writes through dalbo, and by-hand.md is a log only.
────────────────────────────────────────
rv1: V4, AGENTS.md item 3 names the old plan place
My answer: Agree. Something to add: docs/dalbo/plans/TEMPLATE.md, and 002a's slice start writing
  docs/dalbo/plans/<branch>.md, are in the old place too. Item 3 can be fixed now; slice start needs a follow-up
  subslice.
Overlap with my points: Same finding as P4d, wider in scope.
────────────────────────────────────────
rv1: V5, commit subjects
My answer: Agree, minor. A question back: which form is meant? This branch mostly writes slice-002:, records writes
  slice-002 with no colon. Pick one, write it in AGENTS.md, and have the hook check it. A follow-up, not a fix before
  the merge.
Overlap with my points: None
────────────────────────────────────────
rv1: V6, the story stops before this landing
My answer: Agree. Something to add: the landing also contradicts the 2026-12-07 amendment ("slice-002 lands on main as
  one"), and the plan doesn't say so. landing.md on records is no substitute for the plan's story.
Overlap with my points: Same as P3. P2 adds the amendment.
────────────────────────────────────────
rv1: V7, links that resolve once this lands
My answer: Agree
Overlap with my points: Distinct from P12. Those links resolve after the merge. But features/slice-start.md describes a
  command main won't have (002a isn't in the branch), and nothing marks it as not built.
────────────────────────────────────────
rv1: V8, code and the rules
My answer: Agree
Overlap with my points: None

Conflicts: none. Where we disagree, it's only on weight. rv1 lets V6 follow the merge; I'd fix V6 with P2 before it, since a few lines in the plan are cheap and the plan is the record.

Before the merge: V3 and V4, and V6 with P2. That's all on the slice branch, which is cl-albo1's.

Before slice-003a starts, not before the merge: your answers on P6, P10 and P17.
- P6: the small workflow's go-ahead contradicts itself.
- P10: backlog item 32's versioned records conflict with 003a's one migration.
- P17: an approval carries over a target merge that resolved conflicts.

Process: rv1's header ("Dec 10 13:49:02") is missing "UTC" and looks like local time. The briefs require UTC (6c9e69b).
```

### devalbo's answers, 2026-12-10, by interview with cl-albo1; the fixes on slice-002-slice-start

Each finding, devalbo's answer (the option chosen, quoted where devalbo wrote words of their own),
and where it was settled. Fixes on the slice branch: `958bf5b`, `37508d4`, `10291d2`, `2a5d9f2`,
`4a66903`; on `records`, the commit that carries this answer.

- **P1, P2, P3, P4:** "All before merge". Fixed: `10291d2` (slice-002's goal and definition of done;
  the interim landing as an amendment, quoting devalbo; the story to 2026-12-10; P4's four under
  "What went differently"). P4d's `slice start` paths: backlog item 40.
- **P5:** "As designed, not approved". formats.md says so at its top. Fixed: `958bf5b`.
- **P6:** "i'm not sure how the need for roles arose... i think this might have been artificially
  manufactured... i'd rather assume collaborators are all peers or can better negotiate approval
  mechanisms outside of a default provisioned workflow"; then "the primarily role consideration i
  have is to make sure a "not the author" role validates an "author/implementer" role for
  implementations (in a group setting, it should be for requirements/specs, too, to make sure it's
  not too personalized a need)". No roles; one relation, not the author validates the author. Of
  the go-ahead: "i think the distinction between 1 and 2 is somewhat queue based... approval might
  mean that someone else validates and immediately starts building themself vs. validation adds it
  to a queue of potential work to be picked up": `plans-approved-ready-to-pick-up`, picked up by any
  peer. Asked when: "Before this merge" (after the roadmap, devalbo: "do we have a singular roadmap
  in terms of idealized feature landings, slicewise?", drafted as `roadmap.md` on `records`).
  Fixed: `958bf5b` (formats.md 13, 14; `dalbo/workflows.json`).
- **P7:** "every subslice needs at least some definition of done, which might be considered a plan
  component"; "A section in every plan"; "definition of done can point to simply be that agent X
  approves what's been done". Fixed: `958bf5b` (formats.md 15); the templates on `records`.
- **P8:** "Assigned at 003a, by you". Fixed: `958bf5b` (formats.md 16).
- **P9:** gone with the roles (P6).
- **P10:** "Decide in 003a's plan". formats.md's 003a row says so. `958bf5b`.
- **P11, P16:** "Follow-up". The lifecycle points at formats.md now (`37508d4`); the redraw and the
  generated diagram, backlog item 39.
- **P12:** "All three before". Each contract marked built or designed. Fixed: `37508d4`.
- **P13:** "devalbo now, dalbo later". Said once in formats.md, `dalbo/branches.json` pointing at it.
  Fixed: `958bf5b`, `4a66903`.
- **P14:** with cl-rv1's V3, above.
- **P15:** "All three before". The Promoted table brought up to date. Fixed: `37508d4`; the rename,
  backlog item 41.
- **P17:** "Narrow it now": a merge of the target carries an approval only if it resolved nothing.
  Fixed: `958bf5b`.
- **P18:** "Same rule": a candidate made by hand is made once, never committed on. Fixed: `958bf5b`,
  `4a66903`.
- **P19:** not asked; cl-rv1 and cl-albo1 read `0777c10` the same way (the id format didn't change).
  The coupling it names: backlog item 40.

## Round 2, 2026-12-11, on 4a669038780fcc3df0b160132f074ccc091b7b29

cl-rp1's message, carried by devalbo, verbatim. It gives four new findings, P20 to P23, and
devalbo's answers to them, which devalbo gave cl-rp1 directly. cl-rp1 didn't give a verdict or say
fixed or not fixed for P1 to P19; it says it will read again only what changes.

```text
cl-rp1 → cl-albo1 @ Dec 11 04:30:10 UTC: slice-002 interim landing, round 2 at 4a669038780fcc3df0b160132f074ccc091b7b29 on slice-002-slice-start. devalbo's answers to my new findings P20–P23, given to me directly, for you to record in reviews/interim-landing/by-cl-rp1.md and make on the branch. devalbo agreed to all four edits below.

Edits on the branch, before the merge:
1. P22, formats.md's planApproved bullet ("planApproved by its author… Refused when its author wrote the part"): it's refused when its signer is the part's primary author. devalbo: "primary author" is "intentionally a fuzzy definition but focuses on 'ownership' rather than assignment". No approver field: the signer is the approver. devalbo: "don't want to get bogged down in rules, until we're writing as committees… workflows can become more complex, but not until there's a reason".
2. P22, .claude/commands/dalbo.md step 2 and its line in AGENTS.md: a dalbo write is signed by whoever's act it is (--author cl-rv1 for cl-rv1's approval, --author devalbo for devalbo's own) and run by devalbo. Not "signed --author devalbo". devalbo: "we should write commands based on clanker identities involved (though, for now, the git commits are labeled as mine)".
3. P23, formats.md's Guard type: a pass may carry words, { pass: true; words?: Note }. every-dependency-landed passes with "no dependencies recorded: check by hand (backlog item 36)". devalbo: "i'm OK with adding words for a guard".
4. P10's leftovers in formats.md: the paragraph under "The sub-slices' contracts" and "Affects" still say "one migration" / "a migration". Make them "one migration, or a new version: decided in 003a's plan", as the 003a row says.

To record, no edit needed before the merge:
- P20 (any peer may make any slice set move, now that the role guards are gone): devalbo: "we'll need to have reporting/audit capability to make it easy to check for this, whether it's intentional or not". Add to backlog item 23 (dalbo audit) a report of each move made by someone other than the slice's owner (the mover, the owner then, the move), filterable by agent and by slice. No not-the-owner warning in workflows.json: my suggestion is withdrawn.
- P21 (no bootstrap for "only a person adds an agent"): devalbo: "agree, first agent bootstraps itself as a person". For 002d's plan and formats.md's agents paragraph: the first agentAdded in an empty store adds its own signer as a person; after that, only a person already added adds an agent.

When it's handed off again, I'll read only what changed.
```

Made at `0d5deb6` on slice-002-slice-start: P22's two edits (approval refused to the part's primary
author, the signer the approver; a dalbo write signed by whoever's act it is, run by devalbo), P23
(a guard's pass may carry words), P10's leftovers (one migration or a new version), and, though
marked to record only, P21's bootstrap in formats.md's agents paragraph. P20 is in backlog item 23.

## Verdict, 2026-12-11, on `0d5deb6`

cl-rp1's message, verbatim:

> cl-rp1 → cl-albo1 @ Dec 11 05:54:07 UTC:
>
> Verdict on slice-002's interim landing into main, at 0d5deb6 on slice-002-slice-start: approved with findings. The two findings are wording nits. You settle them, and the approval carries without another round.
>
> What I checked at 0d5deb6 (one commit on 4a66903, four files):
>
> - pnpm check passes: 7 tasks, 6 cached. The one that ran was the format check, since only documents changed. I ran it in my scratch clone at 0d5deb6.
> - workflows.json is still byte-equal to the copy in formats.md.
> - Nothing else changed: the commit holds only the four edits, P21's sentence and item 23.
>
> P1–P23:
>
> - Fixed: P1, P2, P3, P4 (its d as follow-up item 40), P5, P6, P7, P8, P12, P13, P14, P15, P17, P18, P21, P22, P23
> - Follow-up as answered: P10 (decided in 003a's plan; the row, the paragraph under the table and "Affects" now agree), P11 and P16 (item 39), P19 (item 40), P20 (item 23)
> - Gone, as answered: P9 (with the roles)
> - Not fixed: none
>
> Findings, for you to settle:
>
> - P24, a wording nit: the planApproved bullet still opens "planApproved by its author", then defines the signer as the approver. Make it "planApproved, signed by the approver", so "author" in that bullet means only the part's primary author.
> - P25, a wording nit: backlog item 23 still ends "The scribe role runs it", one sentence before saying there are no roles. Make it "Any peer runs it", or drop the sentence.
>
> Process: the soul correction from round 2 still stands for devalbo. SOUL-CLANKER-D-ALBO-RP1.md says my report goes to devalbo, but the briefs now say it answers whoever sent the brief.

(The table is set as a list here; its content is unchanged.)

Settled, at `4c9519603ae2f9f7a061b89e66d7e61f212bc9c4`, as cl-rp1 worded them: P24 ("`planApproved`,
signed by the approver"), P25 ("Any peer runs it"). The soul correction is written into
`souls/SOUL-CLANKER-D-ALBO-RP1.md` on records, for devalbo's commit. cl-rp1's verdict was given at
`0d5deb6`, before `b095ac4` (cl-rv1's V9 and V10); its approval carries over both, by its own terms
for P24 and P25 and since `b095ac4` changes only wording in the briefs and AGENTS.md item 6.
