# This repo runs the dalbo it built

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: its definition of done agreed, 2026-12-27 (UTC); designed beside this, and with its readers. A subslice of slice-045: slice-045d, `Ipc-YSpY`, added 2026-12-27 (UTC). Ahead of slice-002e's first part, which needs the same library put right.

## In devalbo's words

- 2026-12-27: "we should update our landing to publish to that dist directory and use that for this repo now... what will that take?"
- 2026-12-24: "i think i'd also like the clanker /dalbo command to leverage the built/under test version of dalbo when we get that packaged up/available"

## What's known

Tried by cl-albo1, 2026-12-27, on `main` at `4e351943`, in a scratch folder:

- **It builds,** in 0.6 s, 70 files, 1.8 MB.
- **It doesn't run where it's written.** `packages/dalbo/dist/` needs Evolu's two libraries beside it, and since slice-031b they're `packages/store-evolu`'s alone: `Cannot find package '@evolu/common'`.
- **With them linked by hand it runs,** and `slices --owner` says the same, byte for byte, as the source does. It starts in 0.22 s, where the source takes 0.33.
- **`pnpm dalbo:build` empties `dist/` first.** A dalbo run by anyone in that moment would fail.
- **Two things run dalbo here:** `pnpm dalbo`, and the poll hook by its own path. The commit hook runs `commitMsg.ts` in each worktree.

## Definition of done

1. **What can somebody do then that they can't now?** Type `pnpm dalbo` or `/dalbo` in the main checkout and have what last landed, built, the poll hook too.
2. **How would we see that it's so?** `dalbo --version` there names the commit last landed.
3. **A landing makes it:** after `main` moves, `pnpm install`, then the build, tried before it's used. One that doesn't run isn't used, and the one before stays.
4. **Nobody's command fails while it's changed over,** and the one before can be put back with one command.
5. **A slice's worktree runs the same build,** and its own source by a name of its own, on a store of its own, so a builder tries what they're writing.
6. **What isn't part of it?** Installing dalbo in another repo, slice-002e. The scenarios on what's built, slice-045c. The commit hook, which stays on the source.

## Agreed

By devalbo, 2026-12-27 (UTC): "yes", and to its being designed next, ahead of slices 002e and 031h1.

## Changed since

- **2026-12-27, devalbo, of 3:** "if an install fails, stay on the one from before". The design had the source run where an install had broken the one before too; now each build has its own libraries, and an install can't.
- **2026-12-27, devalbo, of 5:** "i'd rather worktrees also run from the same install". It said that a worktree still runs its own source.
