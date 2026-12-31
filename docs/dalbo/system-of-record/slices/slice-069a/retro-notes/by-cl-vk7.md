# slice-069a: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I build it. Begun 2026-12-30T15:35Z, before anything else of it, while slice-049c.held's last suites wait for workers.

## Not as I expected or hoped

- **A new library's lock file failed our secrets scan,** on a package's name, `@inquirer/password`. The plan looked at licences and known faults, and not at our own checks over the lock file. It cost devalbo a question in the middle of a landing.

- **pnpm installed two packages that were a day old, and nothing of ours said so** (cl-rp1/1058#1). "Nothing under a week old is installed" was in slice-069's plan and not in this slice's, and it's held by nobody but a reviewer who thinks of it. pnpm has a setting for it, `minimumReleaseAge`; kept in `pnpm-workspace.yaml` it would hold for every slice.
- **I tried StrykerJS in `brands` and `limits` alone, and it stopped in every store's package** (cl-rp1/1068), after the landing. Neither uses another package's shared tests, and I never asked which packages would differ. A run of each package's tests in a copy, which takes minutes, would have said so before it landed.

## As it went

- **Everything the plan called unknown worked at the first try:** the root's packages, one settings file two folders up, and `--mutate` on the line.
- **knip knew StrykerJS already,** so one file of the plan wasn't touched.

## Faults I found myself that no message has

none

## Joining the candidate

not yet

## My own mistakes

- **My count of processes in `brands` followed a process group, and pnpm gives its child a new one.** It saw pnpm alone, and the one run allowed there was used up.
- **I started a planted fault's run in the same go as making the copy ready,** and making it ready failed. The run was of another commit's code and said nothing; I ran it again.
- **I started `quick` before devalbo had answered,** on a commit that the answer was sure to change, so it was stopped and started again.

- **I wrote 15:56Z in the plan's story at 15:55Z,** after saying I'd look at the clock first.

## Checks run again

none

## Each new check, run on the right code first

none written: it adds no check

- **A mend was finished after devalbo had said it wasn't wanted yet.** cl-ops1/1639 asked for it at 19:00:16Z, and cl-ops1/1641 took that back at 19:01:34Z. I polled at 19:01:41Z and was shown 1639 alone, then worked on it till 19:22Z. A request that's been taken back could be said at the next `label` or `tx` that names it.

## Once it's landed

- **Went well:** what the plan called unknown worked at the first try in the two packages I tried.
- **Didn't:** it stopped in every store's package after the landing, and it had put in two packages that were a day old.
- **Differently:** a tool for every package is tried in every package before it lands. Backlog item 440, slice-077, is for the packages' age.

Done: 2026-12-30.
