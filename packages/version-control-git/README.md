# dalbo-version-control-git

git, behind [`dalbo-version-control`](../version-control/README.md) (slice-066).

- **`dalbo-version-control-git`** is given what runs a program, a `StartsProgram`, and starts nothing by itself: so dalbo's
  timings hold for git too, and a test gives it a script of answers.
- **`dalbo-version-control-git/node`** is what needs Node: a checkout's commit, read from git's own files with no process run;
  a stopped merge's texts, merged by line; and `startsPrograms`, a `StartsProgram` for whoever has none of their own.

`src/runner.ts` is the one place that names the program. A failure is given back in git's own words, never thrown (slice-057o); an end that says neither yes
nor no is never taken for an answer. Its unit tests start no git: `tests/helpers/scriptedGit.ts` answers each command from a script,
and a command that isn't in it fails the test.

**Its integration tests are the one suite of ours that runs real git** (devalbo, 2026-12-29T15:41:24.687Z: "ok for one change to
allow real git"): `tests/features/`, a scenario for each promise in `VERSION_GUARANTEES`, asked through the interfaces alone.
`npx moon run version-control-git:integration` runs it.

- **It never reaches a person's git.** Each scenario has a throwaway folder, with a home and settings of its own, no network and
  no prompt, and every `GIT_…` it was started with is dropped (`tests/helpers/real/place.ts`; `tests/integration/ownPlace.test.ts`
  tries that).
- **A repo is made by git's own commands,** as a person would, and never by what's being tested.
- **Another system joins by its name in `tests/helpers/real/systems.ts`.** jujutsu and fossil have their rows already, tagged
  `not-built:`: each is run, and let by while it fails only because its package isn't there.
