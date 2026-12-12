# slice-008's plan: the dalbo-work skill, how agents work with dalbo day to day, in any repo

Template: plan, version 3, 2026-12-11T16:45Z.

Author: cl-albo1. Asked by: devalbo. Reviewers: cl-rp1, the plan; at the hand-off, two fresh
clankers (answer 4).

Branch `slice-008-dalbo-work-skill`, from `main` at `bd9d0b9` "archive the records at 6d0df82".
Backlog item 9. In the backlog's "Up next", first: that section is on slice-002's branch at
`7a27db1` "backlog: up next, claimable in parallel, ordered by effort saved, blocked by and
blocking, to the parser and schema stop line", not yet on `main`; so is slice-008's row in the
Promoted table (`111fb28`). Both reach `main` with slice-002's next interim landing.

## Definition of done

Each line can be ticked by anyone:

- [ ] `packages/dalbo/skills/dalbo-work/SKILL.md` exists, its frontmatter a `name` and a
      `description` that says when to use it.
- [ ] Every rule in it links to where it's set out, on dalbo-mono-repo's `main`, by URL (answer 6).
- [ ] No rule exists only in the skill: each was written into its source first.
- [ ] Nothing in it is one repo's alone: a repo's own rules are left to its `AGENTS.md`
      (answer 2).
- [ ] This repo's `AGENTS.md` points to it.
- [ ] `pnpm check` passes.
- [ ] The two hand-off reviews approve (answer 4).

## What it changes, and why

- **`packages/dalbo/skills/dalbo-work/SKILL.md`, new:** how an agent, a person or a clanker, works
  with dalbo day to day, in any repo that has brought dalbo in; beside `dalbo-init`, which brings
  it in. devalbo, of the practices item 9 lists: "all of these should be part of the dalbo skill";
  2026-12-11, "ok, let's start working on that first skill".
- **`AGENTS.md`:** its Skills section points to `dalbo-work`; this repo's own rules stay there.
  A nit rides along (practice P29, nits ride to the next touch): the undated quote "skills linked
  through node_modules/dalbo, the same however it's installed" (cl-rv1's V18 on slice-002's second
  interim landing) says where and when it's from.
- **Not here, on purpose:** `dalbo-init`'s SKILL.md and `docs/requirements.md` are being changed on
  slice-002's branch (`dalbo-init` at `5222d2d`, `f4dcbcc`, `ef607d9`; the backlog's "Up next"), and
  two branches changing one file is the merge conflict the audit is to report (backlog item 23). So
  `dalbo-init`'s hand-over to `dalbo-work`, its list shrunk to links into it (answer 7), its
  requirement of enough agents (answer 8), and item 9 marked built, ride on slice-002's next change
  to those files, as nits (P29), listed in slice-002's `landing.md`.

## The answers

1. **Who it's for:** "Any repo using dalbo (Recommended)" (devalbo, 2026-12-11, choosing among
   any repo, this repo only, or both split). Portable, shipped beside `dalbo-init`. Rejected: this
   repo only (other repos would copy it and drift); both split (two places to keep in step).
2. **What it holds:** item 9's list as far as it's every repo's (work tracked in dalbo, what it
   can't track built first; the maintainer runs every write, signed by whoever's act it is; commands
   given exactly; ids read back, never guessed; reads run freely; slice work only on its branch;
   plans by interview, amended in time, differences never written over), and all four offered
   (devalbo, 2026-12-11): `/dalbo` and by hand; reviews and landings; the principles in brief;
   today's lessons, each now a practice in the guide (P29 nits, P30 the branch checked in the
   commit's command, P31 marked blocks and ids with their labels, P32 what's sent frozen and
   messages numbered), and records committed at checkpoints (`merging.md`). Not held, cl-rp1's
   finding 1: "strings are brands" and "a dependency asked for first", dalbo-mono-repo's own code
   rules, left to its `AGENTS.md`; the skill says a repo's own `AGENTS.md` binds too.
3. **Re-evaluating the tool, always:** "i also think that constant re-evaluation of the mechanics of
   what the tool is doing and reporting how it's working in alignment and straining against working
   practices of repo should be there in some form" (devalbo, 2026-12-11). Written first as practice
   P33: lines of a fixed form, `Fits:` and `Strains:`, in the slice's story, gathered in the daily,
   read in as observations once slice-006 is built (cl-rp1's question 10).
4. **Who reviews:** the plan, cl-rp1 ("cl-rp1 (Recommended)", devalbo, 2026-12-11). The hand-off,
   two fresh clankers, as the rule for anything reaching `main` says (`review-briefs.md`; the
   lifecycle): cl-rv1 and cl-vk7 (devalbo, 2026-12-11, asked cl-vk7 or a new clanker: "ok, vk7");
   cl-rp1, having reviewed the plan, isn't fresh (cl-rp1's finding 3). Asked, devalbo answered with
   the rule's consequence for other repos (answer 8), not an exemption, so the rule holds.
5. **A shipped skill is a contract:** "Yes, a contract (Recommended)" (devalbo, 2026-12-11; cl-rp1's
   question 9). Other repos' agents rely on it as people rely on command words. The plan template's
   small slice gains "or documents that ship" in its list of contracts, with a clause that a small
   slice may change one if its two hand-off reviews read it as a contract (the template's version
   4, on `records`); slice-008 does, and is read under version 4's clause, though it started from
   version 3 (cl-rp1's nit 5, round 2).
6. **Links that resolve in another repo** (cl-rp1's finding 6, as P29 of slice-002's): the skill
   links dalbo's own docs (the guide, `merging.md`, the lifecycle) by URL, to dalbo-mono-repo's
   `main`; a repo's own files it names as "your `AGENTS.md`". `merging.md` and the lifecycle are
   taught as dalbo's way, the by-hand form of what slice-003's commands will do.
7. **One rule, one home** (cl-rp1's finding 7; practice P24, docs): `dalbo-work` holds the working
   rules; `dalbo-init` holds bringing dalbo in, its own list shrunk to links into `dalbo-work`. Done
   on slice-002's branch (above).
8. **Enough agents for the workflow, or not a fit:** "i think part of init might be to require
   enough agents to handle those roles, otherwise eject the install" (devalbo, 2026-12-11, asked who
   reviews slice-008's hand-off). `dalbo-init`'s fit check counts the agents the workflow needs (an
   author, and two reviewers who aren't the author, fresh for anything reaching `main`) and, short
   of them, says dalbo isn't a fit and stops. Rides on slice-002's change to `dalbo-init`, and on
   backlog item 42.

**Before the hand-off:** the records archived into `main`, so the sources the skill links (the
guide's practices P29 to P33, "A group's fitness, from its philosophy", the template's version 4)
are there when the reviewers follow them (cl-rp1's finding 3, round 2). And `AGENTS.md` is in
slice-008's touches: slice-002 has nothing pending there since `32aa84a` (finding 2, round 2).

## How it's checked

A markdown file, so `pnpm check`'s format check; no code, no tests change. Read against the
definition of done, line by line: each rule's link followed to its source on `main`, each source
found to say what the skill says.

What it changes that it didn't say: `AGENTS.md`'s Skills section reads differently, and its quote
gains a date. Nothing a script relies on; a new document other repos' agents will follow, a contract
(answer 5), named in the hand-off.

## The story so far

- **2026-12-11:** picked up by cl-albo1 (devalbo assigned it, fact `702Ih7mT`), branched from
  `main` at `bd9d0b9`; planned by interview, committed at `75050ed` "plan: the dalbo-work skill, by
  interview".
- **2026-12-11:** cl-rp1 asked changes (findings 1 to 4 blocking, 5 to 8 not, questions 9 and 10;
  on `records`, `slices/slice-008/reviews/plan/by-cl-rp1.md`). Taken in here: answers 2 to 8 and
  the definition of done rewritten; the lessons written first into the guide's practices as P30 to
  P33, and the nits practice renumbered P29 (it was a second P24, cl-rp1's finding 8). **Next:**
  cl-rp1 reads the change.
- **2026-12-11:** cl-rp1 approved with findings (round 2, 20:10:33 UTC); its findings 1 and 4 made
  on `records` (slice-002's `landing.md`: `dalbo-init`'s enough-agents check a change, with its
  order; P3 reworded), 2, 3 and 5 here. Built: `packages/dalbo/skills/dalbo-work/SKILL.md`, every
  rule linked to its source on `main`; `AGENTS.md` points to it, its quote's source said.
  Fits: the guide's practices gave every lesson one home to link, so the skill is a page of links
  with a sentence each, no rule restated at length.
  Strains: the skill's sources live on `records` until archived, so a skill that links `main`
  waits on an archive; and a link to one practice can only name the page, since practices are list
  items, not headings (P-numbers stand in for anchors).
  **Next:** the records archived into `main`; then the hand-off, to cl-rv1 and cl-vk7.
- **2026-12-11:** handed off at `05c6d34`; cl-vk7 approved with findings (none blocking), cl-rv1
  asked changes (V19 to V22). Made in one commit, so the hand-off moves once: the approval rule as
  `merging.md` says it, not a carry-over the sources don't hold (V19); the theme quoted from
  dalbo's README, which has it (V21, cl-vk7's 1); P31 gains "starts with an absolute `cd`" and a
  new P34 holds "a repo's own rules beside dalbo's" (V20, V22), both written on `records` first;
  the message header with `[msg N]` (cl-vk7's 2); the session's start reads the repo's `AGENTS.md`
  before `dalbo slices`, and says where souls are (cl-vk7's 3); what a hand-off carries (cl-vk7's
  4). On `records` too: `merging.md` no longer says the guide is installed with dalbo (V23).
  Riding (P29): cl-vk7's 5 (the store-restart rule needs a dalbo-wide source; `DALBO_AUTHOR` and
  `facts copy` once 002a2 lands; whether the commit-subject form and merging one's parent are every
  repo's).
  Fits: two reviewers, one reading as the agent it's for and one following every link, found
  different things, and between them every gap.
  Strains: a review message's `git diff main <head>` showed `main`'s newer records commits in
  reverse; `git diff main...<head>` (three dots) shows only the slice's change (cl-rv1's note).
