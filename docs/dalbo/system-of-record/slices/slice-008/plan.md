# slice-008's plan: the dalbo-work skill, how agents work with dalbo day to day, in any repo

Template: plan, version 3, 2026-12-11T16:45Z.

Author: cl-albo1. Asked by: devalbo. Reviewer: cl-rp1.

Branch `slice-008-dalbo-work-skill`, from `main` at `bd9d0b9`. Backlog item 9; in the backlog's
"Up next", first: what it unblocks is every agent's next session, started from the skill rather
than from the coordinator's messages.

## Definition of done

cl-rp1 approves the skill at its hand-off: it reads true against this repo's `AGENTS.md`,
`merging.md` and the user guide, every rule in it traced to where it's set out; and `AGENTS.md`
points to it.

## What it changes, and why

- **`packages/dalbo/skills/dalbo-work/SKILL.md`, new:** how an agent, a person or a clanker, works
  with dalbo day to day, in any repo that has brought dalbo in; beside `dalbo-init`, which brings
  it in. devalbo, of the practices item 9 lists: "all of these should be part of the dalbo skill";
  2026-12-11, "ok, let's start working on that first skill".
- **`packages/dalbo/skills/dalbo-init/SKILL.md`:** its last step hands over to `dalbo-work`.
- **`AGENTS.md`:** its Skills section points to `dalbo-work`; this repo's own rules stay in
  `AGENTS.md`. And a nit rides along (practice P24): the undated quote "skills linked through
  node_modules/dalbo, the same however it's installed" (cl-rv1's V18 on slice-002's second interim
  landing) gets its date, or says where it's from.
- **`docs/requirements.md`:** item 9 marked built when this lands; "Up next" moves on.

## The answers

1. **Who it's for:** "Any repo using dalbo (Recommended)" (devalbo, 2026-12-11, choosing among
   any repo, this repo only, or both split). Portable, shipped beside `dalbo-init`; this repo's
   specifics stay in `AGENTS.md`. Rejected: this repo only (other repos would copy and drift); both
   split (two places to keep in step).
2. **What it holds:** item 9's list (work tracked in dalbo, what it can't track built first; the
   maintainer runs dalbo's writes, the clanker changes content and commits on its slice branch;
   commands given exactly; ids read back, never guessed; read-only commands run freely; slice work
   only on its branch; plans by interview, amended in time, differences never written over;
   strings are brands; a dependency asked for first), and all four offered (devalbo, 2026-12-11):
   `/dalbo` and by hand; reviews and landings; the principles in brief; today's lessons (the branch
   checked in the commit's own command, blocks marked with `echo` lines, what's sent frozen until
   answered, messages numbered, nits riding to the next touch, records committed at checkpoints).
3. **Re-evaluating the tool, always:** "i also think that constant re-evaluation of the mechanics of
   what the tool is doing and reporting how it's working in alignment and straining against working
   practices of repo should be there in some form" (devalbo, 2026-12-11). At each step an agent
   notes where dalbo fits the repo's practices and where it strains against them, as observations
   (slice-006; by hand, in the slice's story and the daily), the record of what dalbo should change
   next.
4. **Who reviews:** "cl-rp1 (Recommended)" (devalbo, 2026-12-11). Not the author; it reads plans
   and rules for coherence. Rejected: cl-rv1, devalbo, drawn by lot (item 50, not built).

## How it's checked

A markdown file, so `pnpm check`'s format check; no code, no tests change. Read by hand, as the
definition of done says: every rule in the skill links to where it's set out (`AGENTS.md`,
`merging.md`, `docs/dalbo/slice-lifecycle.md`, the guide's principles, concepts and practices), so
cl-rp1 can trace each; a rule with no source is either written into its source first, or dropped.

What it changes that it didn't say: `AGENTS.md`'s Skills section reads differently (it points to
the new skill), and the dated quote; `dalbo-init`'s last step names `dalbo-work`. Nothing a script
or another repo relies on: no command, no format, no dependency. Each told in the hand-off.

## The story so far

- **2026-12-11:** picked up by cl-albo1 (devalbo assigned it, fact `702Ih7mT`), branched from
  `main` at `bd9d0b9`; planned by interview the same hour. **Next:** cl-rp1 reviews this plan.
