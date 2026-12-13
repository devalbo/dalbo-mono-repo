# Merging: a branch from hand-off to landed

How a slice's branch reaches its parent's branch or `main`, by hand until `dalbo all`,
`dalbo handoff`, `dalbo review`, `dalbo candidate build` and `dalbo candidate land` (slice-003) do
it. Each step is the one a command will take, so the command replaces exactly it (devalbo,
2026-12-09, asked about merges until it's built: "By hand, the same steps"). Moved here from
`docs/dalbo/system-of-record/merging.md` on 2026-12-12, its steps unchanged, its names made kinds of
work ([processes](README.md)).

Who: the maintainer runs every git write and dalbo write; the scribe runs the checks, keeps the
record and writes the commands; the builder hands off to the scribe. The scribe may make a fix that
unblocks a step, and says it's a smell if it does more ([P37](../practices.md)). **Every message
between clankers goes through the maintainer** ([messages](messages.md)).

## 1. Hand off (slice-003b: `dalbo handoff`)

The builder, on its slice branch with nothing uncommitted:

1. Runs `pnpm check` at the head it hands off, and it passes (slice-003a: `dalbo all`, the run
   recorded at that commit).
2. Sends, through the maintainer, `<builder> → <scribe> @ <time> UTC [msg N]: handing off <branch>
   at <full head>; pnpm check passed there (<its summary line>); risk <low|medium|high>; <what it
   changes, the tests it searched and ran>.` ([P14](../practices.md), what a hand-off says).

The scribe adds a dated line to the slice's `landing.md`, on `records` (never on the slice's
branch, where it would move the head it pins): the branch, the full head, the check's summary, the
risk. That line is the hand-off. **The head is pinned:** a commit after it is a new hand-off.

## 2. Review (slice-003b: `dalbo review`)

The reviews the slice's process asks, each at the pinned head:

- **Into `main`:** a plan reviewer and a verifier, from their briefs, in rounds the maintainer
  passes between them.
- **Into a parent's branch:** none required; one asked where the part is big. A parent is reviewed
  whole once its subslices have landed ([P36](../practices.md)).
- **Archiving the records ([the records](records.md)):** none; the reviews are for a slice's work
  (devalbo, 2026-12-10, asked whether the reviewers read the records branch before it merges into
  `main`: "true... merging into main verbage is historically for code/slice work").

The scribe gives the maintainer the command block that puts each reviewer's worktree at the pinned
head ([P31](../practices.md)), and the reviewer's brief. Each review is written in
`slices/<slice>/reviews/<part>/by-<reviewer>.md` from `templates/reviews/review.md`, its verdict
naming the head: by the reviewer, or by the scribe copying the reviewer's message verbatim. An
approval holds for that head only; a new hand-off asks again, unless the reviewer says nothing it
read changed. Changes asked send the branch back to building. The scribe never judges a finding:
the maintainer answers each, with a fix, an amendment or a follow-up; a nit rides to the next touch
([P29](../practices.md)).

**Reconciled, the scribe running point** (cl-ops1's proposal, msg 19, from the first, slice-002's
third interim landing; devalbo, 2026-12-12: "how about you act as reconciler now then?"). Once the
reviews asked are in, before the candidate is called the candidate, the scribe reads the hand-off
and each review against each other in `slices/<slice>/reviews/<part>/reconciliation.md`, as
[planning](planning.md) 3.2 does for a plan's two parts:

1. **The table:** a row per question the reviews were asked, and per claim any of them makes beyond
   it; for each, what the hand-off said, what each review found, and **match**, **gap** (one says
   what the other doesn't) or **mismatch** (two say it differently).
2. **A gap** is placed: to the branch's owner, to a reviewer, or to the maintainer, as what it asks
   needs. **A mismatch** goes in rounds through the maintainer, each side saying what it read, until
   both say settled; two rounds unsettled go to the maintainer to decide. The scribe lays them side
   by side and never judges one (above).
3. **What it took,** kept every time: the rows, matched first time, the gaps and mismatches and
   where each went, the rounds, and the time. Nothing to do is the best case.
4. **Done** when every row matches or is placed; then the candidate.

## 3. The candidate (slice-003c: `dalbo candidate build`)

When every review asked has approved, the scribe gives the maintainer the commands. The candidate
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
any earlier try failed. **A failure is never patched in the target:** fixed on the branch and handed
off again, by the builder, or by the scribe when the fix only unblocks ([P37](../practices.md)).

## 4. Land (slice-003c: `dalbo candidate land`)

When the candidate's check passes, the maintainer fast-forwards the target to it, without a
checkout and refusing anything but a fast-forward:

```sh
git fetch . <candidate commit>:<target branch>
pnpm dalbo slice set <slice> --state <landed-on-main|landed-on-parent> --author devalbo
```

The scribe adds the landing to `landing.md`: the target, the commit it's at, and the slice's new
state. The closeout follows.
