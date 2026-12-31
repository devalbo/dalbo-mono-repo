# dalbo-version-control

What's asked of version control, by whoever isn't it, and no system (slice-066). git answers it, from
[`dalbo-version-control-git`](../version-control-git/README.md), and only the one file of a package that puts the two together
names that one.

- **The folder worked in, and what's committed** (`src/versionControl.contract.ts`): `WorkingFolder` and `History`, in words
  true of any system; `Depths`, what git alone answers; `ChangedSince` and `Conflicts`, for the checks and for a merge that has
  stopped; and `StartsProgram`, how a system's package is given a program to run.
- **A slice's branch** (`src/branches.contract.ts`): what it began with, where each has got to, and its start, whose steps are
  data (`src/startSteps.contract.ts`), printed or run by whoever takes them; and what a start looks at first
  (`src/startLooks.contract.ts`).
- **A checkpoint of the records** (`src/checkpoints.contract.ts`), and **whether two commits merge**
  (`src/triedMerges.contract.ts`).
- **What it says where it can't answer** (`src/answers.contract.ts`): `Failed`, in the system's own words, never an empty answer and never thrown; and
  `CommitUnknown`, for a commit that isn't here. The types make whoever asks say what it does then.
- **Paths in byte order** (`src/byteOrder.ts`), the order every answer that's a list of files is in.

**What any system behind it owes** is `VERSION_GUARANTEES` (`shared-test/versionGuarantees.ts`), 27 promises, each with where it
comes from in git's manual. A scenario tries each on a real repo, in git's package, and `test-tags` holds that one does.

It imports `dalbo-facts` and `dalbo-brands` (`package-rules`, in `pnpm check`), and has no `node:*`.
