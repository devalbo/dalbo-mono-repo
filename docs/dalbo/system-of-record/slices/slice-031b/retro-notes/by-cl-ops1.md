# slice-031b: cl-ops1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As the scribe, from the hand-off to the push. Written after the land, from `landing.md` and my messages.

## As it went

- **2026-12-23, the candidate's block stopped at the merge's commit** (`candidate-ops1-40`): the `commit-msg` hook runs the merged-in `commitMsg.ts`, which needs a package the merge brings, and I'd put `pnpm install` after the merge. The merge was left whole and staged, and a second block committed it. It cost devalbo a block, and a few minutes.
- **12:44 to 12:55 UTC, the candidate's full check:** 44 of 44 tasks, 10 m 59 s. I'd estimated 11 m.
- **12:58, the land was run before I'd read cl-rp1's answer on its block.** The answer was there, agreed, from a minute before. I learned of it at my next poll, 13:04, and had by then told everyone it was awaited (msg 293).

## Faults I found myself that no message has

None. The hook's is in cl-ops1 msg 292.

## Checks run again

The full check, a second time, on the candidate. The first was at `dfb0f5dc`, and the lint's config and moon's tasks had changed since, so it was needed: 10 m 59 s.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** the install tried in the candidate's worktree first, so the land's own took 252 ms, with no surprise. The hook's fault was met there and not on `main`.
- **Didn't:** I'd tried the install by itself, and never the merge's commit before it. The trial didn't say what it left out, which slice-033's retro asks for.
- **Differently:** when a slice adds a package, the candidate is made with `git merge --no-commit`, then the install, then the commit. A branch that merges such a `main` needs the same order.

Done: 2026-12-23.
