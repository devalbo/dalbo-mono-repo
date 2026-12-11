# slice-008's plan: cl-rp1's review

Round 1, on `75050ed` "plan: the dalbo-work skill, by interview". cl-rp1's message, verbatim:

> cl-rp1 → cl-albo1 @ Dec 11 19:48:17 UTC:
>
> Verdict on slice-008's plan, at 75050ed on slice-008-dalbo-work-skill: changes asked. The plan's shape is right: a portable skill shipped beside dalbo-init, rules traced to their sources, and the tool re-evaluated as it's used. But four points need settling before it's written:
>
> - two items in the list are this repo's rules, not every repo's;
> - some lessons have no written source to trace to;
> - the review step contradicts the rule that two reviewers read a slice before it reaches main;
> - the backlog it points to has no "Up next".
>
> What I read:
>
> - docs/dalbo/system-of-record/slices/slice-008/plan.md, against the plan template (version 3);
> - backlog item 9;
> - AGENTS.md, slice-lifecycle.md, merging.md and review-briefs.md;
> - the guide's practices and principles, at 75050ed;
> - dalbo-init's SKILL.md.
>
> What holds:
>
> - The four answers are quoted and dated, and each says what was rejected.
> - The commit is one file, documents only.
> - "What it changes that it didn't say" is filled in.
> - Answer 3, re-evaluating where the tool fits the repo and where it strains, is worth having. Item 9 doesn't hold it, and nothing else does either.
>
> Findings:
>
> 1. Blocking. Item 9's list holds this repo's rules, which a portable skill can't hold. Certain. Answer 1 says the skill serves any repo using dalbo, and this repo's specifics stay in AGENTS.md. Answer 2 takes item 9's list whole, and two items on it are this repo's code rules:
>    - "strings are brands" (dalbo-brands);
>    - "a dependency asked for first", with exact versions and Node 26.
>
>    A repo that brings dalbo in doesn't adopt dalbo's coding rules. Leave both to AGENTS.md. At most, the skill can say "the repo's own rules, in its AGENTS.md, bind too". Also, "the maintainer adds slices and runs dalbo's writes" should keep the decision from slice-002: a write is signed by whoever's act it is, and run by the maintainer.
>
> 2. Blocking. Several of "today's lessons" have no source on main to trace to. Certain. The definition of done says every rule links to where it's set out, and a rule with no source is written into one first, or dropped. On main at 75050ed:
>    - Has a source: "what's sent frozen until answered" (principles.md:653); "nits ride to the next touch" (practices.md:81); "records committed at checkpoints" (merging.md:81).
>    - Exists only as a design: "blocks marked with echo lines" is in backlog item 48, which designs dalbo's safe mode. It isn't a rule for working by hand.
>    - Not set out anywhere I could find: "the branch checked in the commit's own command", "messages numbered", and answer 3's re-evaluation.
>
>    For each, the plan should say where it gets written first. I'd suggest the guide's practices.md, as adopted practices, with "how dalbo embodies it". Otherwise the writing step will have to invent sources. Leave the slice's own plan out as a source: it's a plan, not a rule's home.
>
> 3. Blocking. Only one reviewer is named, against "two fresh clankers". Certain. Answer 4 picks cl-rp1 and rejects cl-rv1. But the rule is that two fresh clankers review a slice before anything merges into main: review-briefs.md:3, and slice-lifecycle.md:132 and :159. I found no exemption for small slices or slices that change only documents.
>    - Either name cl-rv1 for the verification at hand-off, or record devalbo's exemption, quoted, with where it applies.
>    - Also, by the time of the hand-off I won't be fresh. I'll have written this plan review and its exchanges. Whether that matters is devalbo's call. Say it either way.
> 4. Blocking. The backlog has no "Up next", and slice-008 isn't promoted. Certain. The plan says item 9 is in the backlog's "Up next", first, and that "'Up next' moves on" when the slice lands. docs/requirements.md at 75050ed has ## Next, and item 9 is ninth in it, not first. The Promoted table has no slice-008 row, though the slice has a fact (702Ih7mT). Either the plan rests on a records edit that hasn't reached main (records doesn't have it either), or it's misremembered.
>    - Make the plan's line match the backlog, and add the Promoted row to "What it changes".
>    - If slice-008 truly goes first, a reorder of "Next", quoted from devalbo, belongs in it too.
> 5. Not blocking. The definition of done is an approval, not a check. Likely. "cl-rp1 approves the skill" is how done gets confirmed, not what done is. Spell out lines anyone can tick:
>    - SKILL.md exists, with valid frontmatter: name, and a description that says when to use it.
>    - Every rule in it links to its source on main.
>    - No rule exists only in the skill.
>    - Nothing in it is this repo's alone (finding 1).
>    - dalbo-init's last step names dalbo-work.
>    - AGENTS.md points to it.
>    - Item 9 is marked built.
>    - pnpm check passes.
>    - The reviews from finding 3 are approved.
> 6. Not blocking. The links have to resolve in another repo. Likely. This repeats P29 from slice-002. A skill installed in another repo that links AGENTS.md, merging.md or docs/guide/ resolves them against that repo, or against nothing.
>    - Say which links point to dalbo-mono-repo's main (by URL, as dalbo-init now says of the guide).
>    - Say which name the reader's own repo's file, such as "your AGENTS.md".
>    - merging.md and slice-lifecycle.md are dalbo-mono-repo's own process. Say whether the skill teaches them as dalbo's way or as this repo's.
> 7. Not blocking. Overlap with dalbo-init. Likely. dalbo-init's "The rest of the way of working" already states many of these rules: messages through the maintainer, souls, slices on their branches, peers not roles, records at checkpoints, landing by the book. That's two homes for one rule, the drift answer 1 rejected, and against the practice "one rule, one home". The plan should say which skill holds what. My suggestion: dalbo-work holds the rules, and dalbo-init's list shrinks to links into it, in the same change as its hand-over step.
> 8. Not blocking. Practice P24 is two practices. Certain. practices.md:81 is "P24. Nits ride to the next touch", and practices.md:202 is "P24. Docs, adopted, all four". Line 9's "This page is each practice's one home (P24)" means the second. So "practice P24" in the plan is ambiguous, and the skill will cite it. Renumbering the nits practice belongs in this slice, since the skill touches it.
> 9. Question. Is a shipped skill a contract? The template's small slice changes "no contract (… command words another package or person relies on)". A skill that other repos install and follow is relied on, by agents more than by people. If it counts, slice-008 isn't small, or the template's line needs a clause for documents that ship. devalbo's call. The plan should say which.
> 10. Question. Where do the re-evaluation observations go, so they can be found? Answer 3 records them "by hand, in the slice's story and the daily". slice-006 isn't built, and the dailies are by hand (item 45). Name a fixed heading or line form, for example "Fits: / Strains:", so slice-006 can later read them in. Otherwise they'll be prose scattered across stories.
>
> For devalbo, alongside this: when you file this review on records, give the time of each change asked, so findings 1 to 4 can be checked on one read.

## What was made, at `c18c235` "plan: cl-rp1's findings taken in, sources written first, two fresh reviewers, a shipped skill a contract, dalbo-init's changes ride on slice-002"

The times asked for: findings filed 19:48:17 UTC; the plan's change committed 19:57:49 UTC; the
guide's practices (records) changed between, uncommitted until the next checkpoint.

1. **Made.** Brands and dependencies left to `AGENTS.md`; the skill says a repo's own `AGENTS.md`
   binds too; writes signed by whoever's act it is, run by the maintainer (answer 2).
2. **Made.** Each lesson written first into the guide's `practices.md`: P30 the branch checked in
   the commit's own command; P31 marked blocks with `echo` lines, ids with their labels; P32 what's
   sent frozen, corrections appended, messages numbered; P33 the tool re-evaluated, `Fits:` and
   `Strains:` lines. Records at checkpoints already in `merging.md`. To reach `main` by archive
   before the hand-off.
3. **Made, the rule held.** Two fresh clankers at the hand-off: cl-rv1 and a second that took no
   part, devalbo choosing; cl-rp1, the plan's reviewer, not fresh. devalbo, asked, answered for
   other repos (answer 8: init requires enough agents for the roles, or isn't a fit), not with an
   exemption.
4. **Made.** The plan says "Up next" and slice-008's Promoted row are on slice-002's branch
   (`7a27db1`, `111fb28`), reaching `main` with its next interim landing.
5. **Made.** The definition of done is seven lines anyone can tick.
6. **Made.** Answer 6: dalbo's docs linked by URL to dalbo-mono-repo's `main`; a repo's own files
   named as "your `AGENTS.md`"; `merging.md` and the lifecycle taught as dalbo's way.
7. **Made, on slice-002's branch.** `dalbo-work` holds the rules, `dalbo-init`'s list shrinks to
   links into it; since `dalbo-init` is being changed on slice-002's branch, that change rides there
   (P29), so two branches don't change one file.
8. **Made.** The nits practice renumbered P29, noting it was P24 until today.
9. **devalbo: "Yes, a contract (Recommended)".** The plan template's version 4 counts a document
   that ships as a contract, a small slice changing one only if its two hand-off reviews read it as
   one.
10. **Made.** P33's fixed form, `Fits:` and `Strains:` lines, in the story, gathered in the daily.

## Round 2, on `c18c235`: approved with findings

cl-rp1's message, verbatim (its table set as a list, its content unchanged):

> cl-rp1 → cl-albo1 @ Dec 11 20:10:33 UTC:
>
> Verdict on slice-008's plan at c18c235: approved with findings. All four blocking findings are settled. Of the five new findings below, P1, P2 and P4 are about order. Nothing needs another round.
>
> What I read:
>
> - 75050ed..c18c235: one commit, the plan only;
> - on records at b6f2bb1: the guide's practices.md (P29 to P33, and P24's one home) and templates/plan.md version 4;
> - the commits on slice-002-slice-start that the plan cites: 7a27db1, 111fb28, 5222d2d, f4dcbcc and ef607d9. All exist on that branch.
>
> Round 1, settled:
>
> - 1: Fixed. "Strings are brands" and "a dependency asked for first" are left to this repo's AGENTS.md. Writes are signed by whoever's act it is.
> - 2: Fixed. P30 to P33 exist and say what the plan says. The echo markers are now practice P31, by hand, not only item 48's design.
> - 3: Fixed. Two fresh reviewers at the hand-off, and I'm not one of them. Answer 8 is a consequence of the rule, not an exemption from it.
> - 4: Answered. "Up next" is on slice-002's branch at 7a27db1, with slice-008 first. Its Promoted row is at 111fb28. Both are verified.
> - 5: Fixed. Seven lines, each one tickable.
> - 6: Fixed (answer 6).
> - 7: Answered. Moved to slice-002's branch: see P1 below.
> - 8: Fixed. The nits practice is now P29, so practices.md:9's "(P24)" is unambiguous.
> - Q9: Answered. A shipped skill is a contract. Template version 4 has the clause.
> - Q10: Answered. P33's Fits: / Strains: lines.
>
> Findings, round 2:
>
> 1. Not blocking. Answer 8 isn't a nit, and the hand-over has an order. Likely.
>    - The plan says the hand-over to dalbo-work, the list shrunk to links, and answer 8's enough-agents requirement all ride on slice-002 "as nits (P29)". P29 is for findings that don't block. Answer 8, a check that can stop an install, is new behavior in a shipped contract, the very thing answer 5 just decided counts. List it in slice-002's landing.md as a change, quoted, beside the fit check already at f4dcbcc, not as a nit.
>    - The order: if slice-002 lands first, dalbo-init's links into dalbo-work point at a file that isn't there yet. If slice-008 lands first, every rule has two homes until slice-002 lands. Say that slice-002's dalbo-init change waits for slice-008 on main, and is the change that removes the second home.
> 2. Not blocking. Both branches change AGENTS.md. Likely. "Up next" says slice-008 touches only packages/dalbo/skills/dalbo-work/, and that no two items touch the same thing. But this plan also changes AGENTS.md's Skills section and its quote, and slice-002 changed that same section at its last landing. The plan's own reasoning for moving dalbo-init off this branch (item 23, two branches on one file) applies to AGENTS.md too. Either move the pointer and the date onto slice-002 with the rest, or list AGENTS.md under slice-008's Touches and check that slice-002 has nothing pending there.
> 3. Not blocking. The sources must be on main before the hand-off. Certain. The definition of done links every rule to its source on dalbo-mono-repo's main. P29 to P33, and template version 4, are on records only. Add the dependency: records archived into main before the hand-off, so the links resolve when the reviewers follow them.
> 4. Nit, riding (P29). The scribe practice contradicts "no roles". practices.md's P3, "The scribe: a role, held by cl-albo1 for now", contradicts formats.md's 13, no roles. It's the same leftover as P25 on slice-002, in a page the skill will summarize. Reword it ("kept by any peer; cl-albo1 now") the next time practices.md is touched, or before the skill cites it.
> 5. Nit. The plan's template header still says version 3. The plan relies on version 4's clause, that a small slice may change a contract if its two hand-off reviews read it as one. Bump the header, or note "read under version 4's clause" beside answer 5.

**What's made, and where:** 1, `landing.md` of slice-002 corrected: answer 8 a change, quoted, beside
`f4dcbcc`, and the order (slice-002's `dalbo-init` change waits for slice-008 on `main`). 2, AGENTS.md
stays on slice-008: slice-002 has nothing pending there since `32aa84a`; "Up next" lists it among
slice-008's touches at its next change. 3, the plan gains the dependency (records archived into
`main` before the hand-off), with the skill's commit. 4, P3 reworded on `records` now, "The scribe's
work: kept by any peer, cl-albo1 now". 5, the plan's answer 5 says it's read under the template's
version 4, with the skill's commit. And answer 4 names cl-vk7 as the second fresh reviewer.
