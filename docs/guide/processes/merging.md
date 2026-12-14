# Merging: a branch from hand-off to landed

How a slice's branch reaches its parent's branch or `main`, by hand until `dalbo check`,
`dalbo handoff`, `dalbo review`, `dalbo candidate build` and `dalbo candidate land` (slice-003) do
it. Each step is the one a command will take, so the command replaces exactly it (devalbo,
2026-12-09, asked about merges until it's built: "By hand, the same steps"). Moved here from
`docs/dalbo/system-of-record/merging.md` on 2026-12-12, its steps unchanged, its names made kinds of
work ([processes](README.md)).

Who: the user runs every git write and dalbo write but the reconciliation's merges, which are the
reconciler's ([planning](planning.md#3-brought-together), [building](building.md#2-brought-together)); the scribe runs the checks, keeps the
record and writes the commands; the reconciler hands off to the scribe, or the builder where a slice
has no reconciliation. The scribe may make a fix that
unblocks a step, and says it's a smell if it does more ([P37](../practices.md)). **Every message
between clankers goes through the user** ([messages](messages.md)).

**The commands** that take these steps, and whose role each is: [commands](../commands.md#the-commands-by-process-and-role).

## Where it starts, and where it goes

- **In, from [building](building.md#4-merged-into-the-slices-branch):** a slice signed off and merged into its own
  branch, or one too small for a reconciliation, built (its Exceptions).
- **Back, to [building](building.md#3-signed-off):** a fix made here that changes what the slice or subslice does, signed off again
  before its new hand-off.
- **Out:** landed on its parent's branch or `main`, then its closeout.

## The flow

The steps below, drawn; each box names its step and, in parentheses,
who does it, or that [nobody's named](README.md#where-nobodys-named); a rounded end names another process or the end. Where
the two disagree, the one that's wrong is fixed in the same change.

```mermaid
flowchart TD
  ready(["From building: signed off, merged into the slice's branch"]) --> handoff["1. Handed off, the head pinned<br/>(reconciler to scribe)"]
  small(["From building: built, with no reconciliation"]) --> handoff1["1. Handed off, the head pinned<br/>(builder to scribe)"]
  handoff --> asked{"2. Reviews asked?<br/>(nobody named)"}
  handoff1 --> asked
  asked -->|"into main, or a big part"| review["2. Reviewed at the pinned head<br/>(reviewers)"]
  asked -->|"no, into a parent's branch"| candidate["3. Candidate built in its own worktree<br/>(scribe's commands, user runs them)"]
  review --> reconciled["2. Hand-off and reviews read against each other<br/>(scribe)"]
  reconciled --> answered{"2. Findings answered<br/>(user)"}
  answered -->|"holds the landing: changes"| fix["Fixed on the slice's branch<br/>(builder, or the scribe only to unblock)"]
  answered -->|"approved; the rest rides"| candidate
  candidate -->|"a conflict"| fix
  candidate --> check{"3. pnpm check passes?<br/>(scribe)"}
  check -->|"no"| fix
  fix --> does{"3. Changes what the slice or subslice does?<br/>(nobody named)"}
  does -->|"yes"| again(["To building: signed off again, then back here"])
  does -->|"no: a new hand-off, a new head pinned"| asked
  again -->|"a new hand-off, a new head pinned"| asked
  check -->|"yes"| land["4. Landed: fast-forward, the slice's state set<br/>(user)"]
  land --> recorded(["4. Recorded in landing.md, by the scribe; the closeout"])
```

## 1. Hand off (slice-003b: `dalbo handoff`)

**By the reconciler** (devalbo, 2026-12-13: "yes, update handoff responsibility to reconciler, since
they have all the information to make decision about whether it's "done (enough)""; until then, the
builder). Once the slice is built, signed off and merged into its own branch
([building](building.md#4-merged-into-the-slices-branch)), it decides it's done enough to land
([P42](../practices.md)). Then it:

1. Sees that the slice's branch is at the commit the verifier signed off, or a clean merge past it (devalbo,
   2026-12-13: "Check it at the hand-off"; by hand, then `dalbo handoff`'s to refuse), and `pnpm check` pass at
   the head it hands off, nothing uncommitted (slice-003a: `dalbo check`, the
   run recorded at that commit).
2. Sends, through the user, `<reconciler> → <scribe> @ <time> UTC [msg N]: handing off <branch>
   at <full head>; pnpm check passed there (<its summary line>); risk <low|medium|high>; <what it
   changes, the tests searched and run>; <what's left undone, and where it went>.`
   ([P14](../practices.md), what a hand-off says).

**A slice with no reconciliation,** one too small for multiple subslices ([building](building.md#exceptions)),
is still handed off to the scribe for its candidate, by its builder, the same way (devalbo, 2026-12-13:
"and for small slices, it should still be handed off to integrator for candidate merging"; the
integrator is the scribe, in this work).

The scribe adds a dated line to the slice's `landing.md`, on `records` (never on the slice's
branch, where it would move the head it pins): the branch, the full head, the check's summary, the
risk. That line is the hand-off. **The head is pinned:** a commit after it is a new hand-off.

## 2. Review (slice-003b: `dalbo review`)

The reviews the slice's process asks, each at the pinned head:

- **Into `main`:** a plan reviewer and a verifier, from their briefs, in rounds the user
  passes between them.
- **Into a parent's branch:** none required; one asked where the part is big. A parent is reviewed
  whole once its subslices have landed ([P36](../practices.md)).
- **Archiving the records ([the records](records.md)):** none; the reviews are for a slice's work
  (devalbo, 2026-12-10, asked whether the reviewers read the records branch before it merges into
  `main`: "true... merging into main verbage is historically for code/slice work").

The scribe gives the user the command block that puts each reviewer's worktree at the pinned
head ([P31](../practices.md)), and the reviewer's brief. Each review is written in
`slices/<slice>/reviews/<part>/by-<reviewer>.md` from `templates/reviews/review.md`, its verdict
naming the head: by the reviewer, or by the scribe copying the reviewer's message verbatim. An
approval holds for that head only; a new hand-off asks again, unless the reviewer says nothing it
read changed. Changes asked send the branch back to building. The scribe never judges a finding:
the user answers each, with a fix, an amendment or a follow-up; a nit rides to the next touch
([P29](../practices.md)).

**Reconciled, the scribe running point** (cl-ops1's proposal, msg 19, from the first, slice-002's
third interim landing; devalbo, 2026-12-12: "how about you act as reconciler now then?"). Once the
reviews asked are in, before the candidate is called the candidate, the scribe reads the hand-off
and each review against each other in `slices/<slice>/reviews/<part>/reconciliation.md`, as
[planning](planning.md) 3.2 does for a plan's two parts:

1. **The table:** a row per question the reviews were asked, and per claim any of them makes beyond
   it; for each, what the hand-off said, what each review found, and **match**, **gap** (one says
   what the other doesn't) or **mismatch** (two say it differently).
2. **A gap** is placed: to the builder, to a reviewer, or to the slice owner, as what it asks needs. **A mismatch** goes in rounds through the user, each side saying what it read, until
   both say settled; two rounds unsettled go to the user to decide. The scribe lays them side
   by side and never judges one (above).
3. **What it took,** kept every time: the rows, matched first time, the gaps and mismatches and
   where each went, the rounds, and the time. Nothing to do is the best case.
4. **Done** when every row matches or is placed; then the candidate.

## 3. The candidate (slice-003c: `dalbo candidate build`)

When every review asked has approved, the scribe gives the user the commands. The candidate
is built in a worktree of its own, never in main's folder or a clanker's:

```sh
git worktree add --detach ../dalbo-mono-repo-candidate <target branch>    # once; after, git -C ../dalbo-mono-repo-candidate switch --detach <target branch>
pnpm --dir ../dalbo-mono-repo-candidate install                            # before the merge: the commit-msg hook runs commitlint from node_modules
git -C ../dalbo-mono-repo-candidate merge --no-ff -m "<slice> <one line>" <head>
```

Into `main`, the records are archived with it ([the records](records.md)), so they land with the
work. A conflict stops it: the branch goes back to its builder, and nothing in the target has
changed.

The scribe then runs, in the candidate worktree, `pnpm install` where a lockfile or `package.json`
changed, then `pnpm check`, the full check (and, once slice-002e is in, the e2e tier). The result
goes in the slice's `landing.md`: the candidate's commit, each check's summary, the time, and why
any earlier try failed. **Into `main`, the tests counted by kind** (devalbo, 2026-12-14: "as a candidate gets brought to main, it would be good to have a count of the different test types brought in and where (e2e, integration, etc)"):
unit, property, integration, the scenarios by store set, and e2e, each passed, expected to fail and skipped, the
target's last check against the candidate's and the difference; the skipped by their tag (`@e2e`, `@parity`,
`@designed`, `@by-hand`); and the test files added, changed and removed, by folder. By hand until
`dalbo candidate build` writes it (backlog item 79). **A failure is never patched in the target:** fixed on the branch and handed
off again by the reconciler (the builder, with no reconciliation), or by the scribe when the fix only unblocks ([P37](../practices.md)).
**A fix that changes what the slice or subslice does is signed off again** by the verifier
([building](building.md#3-signed-off)), before that hand-off (devalbo, 2026-12-13, asked of it: "yeah").

**A migration isn't run until its schemas have been reviewed as built** (devalbo, 2026-12-13: "we should review data schemas as part of pre-migration review"): the schema files and the migration
read with the user against `schema-review.md` ([planning](planning.md#1-the-design) 1.3), after the rehearsal on a
copy and before the shared store's.

**Whoever merges says how risky it reads to them** (devalbo, 2026-12-13: "merger should also assess/record risk"): before the candidate's merge, a risk label on the merge request (`low-risk`,
`medium-risk`, `high-risk`), signed by whoever runs the merge, with why if it differs from the request's. By hand, in `landing.md`, until labels are built. So each merge has the requester's reading and the
merger's, and the reviewers' where they give one.

## 4. Land (slice-003c: `dalbo candidate land`)

When the candidate's check passes, the user fast-forwards the target to it, refusing anything but a fast-forward, in two blocks (cl-ops1, its msg 51; devalbo, 2026-12-13: "ok for merging.md"):

**First the land, and the target's new head shown.** Onto `main`, which the main checkout always has checked out, a fast-forward there; onto a parent checked out nowhere, without a checkout:

```sh
cd <the main checkout>
git merge --ff-only <candidate commit>
git rev-parse main
```

```sh
git fetch . <candidate commit>:<target branch>
git rev-parse <target branch>
```

`git fetch .` refuses a branch that's checked out, so it's never used for `main`.

**Then the slice's state, once the head shows the candidate**, never before: run first, the store said `landed-on-main` for minutes while `main` hadn't moved (slice-014's landing):

```sh
pnpm dalbo slice set <slice> --state <landed-on-main|landed-on-parent> --author devalbo
```

`dalbo candidate land` will do both, in that order (slice-003c).

The scribe adds the landing to `landing.md`: the target, the commit it's at, and the slice's new
state. The closeout follows.
