# dalbo-version-control-git

git, behind [`dalbo-version-control`](../version-control/README.md) (slice-066).

- **`dalbo-version-control-git`** is given what runs a program, a `StartsProgram`, and starts nothing by itself: so dalbo's
  timings hold for git too, and a test gives it a script of answers.
- **`dalbo-version-control-git/node`** is what needs Node: a checkout's commit, read from git's own files with no process run.

`src/runner.ts` is the one place that names the program. A failure is thrown in git's own words; an end that says neither yes
nor no is never taken for an answer. Its tests start no git: `tests/helpers/scriptedGit.ts` answers each command from a script,
and a command that isn't in it fails the test.
