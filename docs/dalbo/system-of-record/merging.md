# Merging, by hand until slice-003 is built

How a slice's branch reaches its parent's branch or `main` in this repo, until `dalbo all`,
`dalbo handoff`, `dalbo review`, `dalbo candidate build` and `dalbo candidate land` (slice-003) do it. Each step is
the one a command will take, so the command replaces exactly it (devalbo, 2026-12-09, asked about
merges until it's built: "By hand, the same steps"). Who: devalbo runs every git write and dalbo
write; cl-albo1 runs the checks, keeps the record and writes the commands; the builder hands off.
**Every message between clankers goes through devalbo.**

## 1. Hand off (slice-003b: `dalbo handoff`)

The builder, on its slice branch with nothing uncommitted:

1. Runs `pnpm check` at the head it hands off, and it passes (slice-003a: `dalbo all`, the run
   recorded at that commit).
2. Sends devalbo `<builder> → cl-albo1 @ <time> UTC: handing off <branch> at <full head>; pnpm check
   passed there (<its summary line>); risk <low|medium|high>; <what it changes, the tests it
   searched and ran>.`

cl-albo1 adds a dated line to the slice's `landing.md`, on `records` (never on the slice's branch,
where it would move the head it pins): the branch, the full head, the check's summary, the risk.
That line is the handoff. **The head is pinned:** a commit after it is a new
handoff.

## 2. Review (slice-003b: `dalbo review`)

The reviews the slice's process asks, each at the pinned head:

- **Into `main`:** cl-rp1 and cl-rv1, from their briefs, in rounds devalbo passes between them.
- **Into a parent's branch:** none required; one asked where the part is big.
- **Archiving the records (below):** none; the reviews are for a slice's work (devalbo, 2026-12-10, asked whether the reviewers read the records branch before it merges into `main`: "true... merging into main verbage is historically for code/slice work").

Each review is written in `slices/<slice>/reviews/<part>/by-<reviewer>.md` from
`templates/reviews/review.md`, its verdict naming the head. An approval holds for that head only;
a new handoff asks again, unless the reviewer says nothing it read changed. Changes asked send the
branch back to building.

## 3. The candidate (slice-003c: `dalbo candidate build`)

When every review asked has approved, cl-albo1 gives devalbo the commands. The candidate is built in
a worktree of its own, never in main's folder or a clanker's:

```sh
git worktree add --detach ../dalbo-mono-repo-candidate <target branch>    # once; after, git -C ../dalbo-mono-repo-candidate switch --detach <target branch>
pnpm --dir ../dalbo-mono-repo-candidate install                            # before the merge: the commit-msg hook runs commitlint from node_modules
git -C ../dalbo-mono-repo-candidate merge --no-ff -m "<slice> <one line>" <head>
```

Into `main`, the records are archived with it (below), so they land with the work. A conflict stops it: the branch goes back to its builder, and
nothing in the target has changed.

cl-albo1 then runs, in the candidate worktree, `pnpm install` where a lockfile or `package.json`
changed, then `pnpm check`, the full check (and, once slice-002e is in, the e2e tier). The result
goes in the slice's `landing.md`: the candidate's commit, each check's summary, the time, and why any
earlier try failed. **A failure is never patched in the target:** fixed on the branch and handed off
again.

## 4. Land (slice-003c: `dalbo candidate land`)

When the candidate's check passes, devalbo fast-forwards the target to it, without a checkout and
refusing anything but a fast-forward:

```sh
git fetch . <candidate commit>:<target branch>
pnpm dalbo slice set <slice> --state <landed-on-main|landed-on-parent> --author devalbo
```

cl-albo1 adds the landing to `landing.md`: the target, the commit it's at, and the slice's new state.
The closeout follows.

## Archiving the records (`dalbo records archive`, later)

**Archiving** brings the `records` branch into `main`: the records are data files recording history,
so it's an archival step, not a candidate (devalbo, 2026-12-10: "i think we need different
terminology from "build a candidate" for a records merge... it's more of an archival step since
we're using data files to record history"; then "use archive"). It happens with each landing, and
whenever devalbo asks between them ("With each landing, and on demand"). Only documents change, so
it's lighter than a candidate ("Lighter: format check only"): no candidate worktree, no install, no
full check.

**Records are committed at checkpoints, not as they're written** (devalbo, 2026-12-11: "i think the
pattern for a while is going to be i do fits of development or pass off jobs to clankers, then get
to a point where i commit things to main... constantly committing to git for record-keeping is not
going to be a thing"). cl-albo1 keeps the records' files current in the records worktree, as things
happen, and gives devalbo one commit for them at a checkpoint: when devalbo asks, before a
candidate or an archive, or when a clanker has to read something from `records`. Until dalbo's
json store writes the records itself (slice-003a).

**The user guide is folded into `main` regularly, with the records** (devalbo, 2026-12-11: "the
guide should be part of what gets folded into main regularly"): `main`'s copy is the one
`dalbo-init` and `dalbo-work` point at (the package doesn't carry it yet: backlog item 42), so an archive comes at least with each
daily, not only with each landing.

1. **Checked:** cl-albo1 runs the formatter's check over `docs/dalbo/system-of-record/` with
   `main`'s formatter config (`.oxfmtrc.json` and `.oxfmtignore`, which `records` doesn't have: run
   from the records worktree, oxfmt finds no config and checks against its defaults), and reads
   its links until the link check exists (slice-003a).
2. **Merged,** by devalbo, in the main checkout, with nothing uncommitted there, then switched back
   (devalbo, 2026-12-10: "why can't we just use merge command to pull into main?"):

   ```sh
   git switch main
   git merge --no-ff --allow-unrelated-histories -m "archive the records at <records head, short>" records
   git switch <the branch it was on>
   ```

   `--allow-unrelated-histories` is needed the first time only. A conflict stops the merge;
   `git merge --abort` leaves `main` as it was.

3. **On record:** cl-albo1 adds to the `landing.md` of each slice whose records it carried: the records
   head archived, and `main`'s commit.
