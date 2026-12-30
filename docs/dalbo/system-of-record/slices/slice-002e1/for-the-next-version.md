# slice-002e1: for the version after the fifth

The eleven that were here are in the fifth. Since then:

1. **A whole repo may be allowed to build, once, and then most of `dalbo update` isn't needed.** Found by cl-albo1, 2026-12-30, in pnpm's docs, `settings/build.md`, as they were for 12.25.0 and 12.30.0: a line in `allowBuilds` may be the package and its repository's address with no commit, which "Approves any commit from this repository", and it holds for an archive from GitHub too. The plan has a line for each commit, and its contract says "pnpm takes no shorter name". **Not tried on dalbo:** it's the first question of [slice-078's plan](../slice-078/plan-draft.md). It would also let any later commit run its build there, which is devalbo's to weigh.
