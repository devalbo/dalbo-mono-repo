# slice-027: retro notes, cl-rv1 (reviewer)

Written at the end, 2026-12-20, from my review alone (`reviews/landing/by-cl-rv1.md`, msg 223). Done.

- **Went well:** cl-ops1's hand-off listed its probes, by case, so I tried only new ones (merging.md 2); the review took
  minutes. Its head named with its tree made moving my own worktree there exact.
- **Didn't:** one of my probes misfired: `pnpm dalbo help` run from `packages/dalbo` fails (`dalbo` is a root script),
  and I read it as the slice's fault until `main` failed the same way. Cost a few minutes, nothing else.
- **Do differently:** a claim about every moon task (Design 4) is checked against moon's resolved tasks
  (`moon task <id> --json`), not read off the files: `dalbo:coverage` holds the lockfile only by inheritance, which the
  files alone don't show. Worth a line in the review process for any "every task" claim.
