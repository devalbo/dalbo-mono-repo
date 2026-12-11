# For agents

What a coding agent working in dalbo-mono-repo reads first. People should start at the
[README](README.md).

**dAlbo** (typed `dalbo`) is one CLI for a pnpm monorepo's checks, run through moon and judged as
one verdict, and a store of facts that agents coordinate through: runs, slices and the roadmap,
hand-offs and reviews, beliefs, profiles, areas of code, slots. It was `slik` (and `dbfc`) in
devalbo's repo until 2026-12-05; this repo started fresh then, so that history is devalbo's.

**Its theme is moving manual processes into the tool, recorded by it** (devalbo, 2026-12-06: "i think the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""). When you
do something by hand (make a branch, quote an approval, write a decision down), that's a step
dalbo is meant to take over: say so, and it goes to the backlog.

All of it came over in [`archive/`](archive/), a snapshot that isn't changed. It's promoted into
`packages/` a slice at a time: so far the slice commands and their two stores (slice-001). What's
wanted next is in [the backlog](docs/requirements.md).

## At the start of work

1. **[docs/AGENT_CONDUCT.md](docs/AGENT_CONDUCT.md)**, whole: how agents work here. Its git rules
   (§3), dependency rule (§10) and slices and plans (§13) are the ones most often needed.
2. **[docs/dalbo/slice-lifecycle.md](docs/dalbo/slice-lifecycle.md)**: how a slice goes, from the
   backlog to merged or stopped, who does each part, and what's by hand until dalbo does it.
3. **Your slice's plan**, in [docs/dalbo/plans/](docs/dalbo/plans/): resume from the last entry of
   its story. `pnpm dalbo slices --owner <you>` lists your slices, with `DALBO_AUTHOR` set (or
   `--author`): every dalbo command that touches the stores says who runs it.
4. **[packages/dalbo/README.md](packages/dalbo/README.md)**: what dalbo does now, its commands,
   where its code lives.
5. **The archive's docs**, for what isn't promoted yet: [archive/dalbo/docs/](archive/dalbo/docs/README.md)
   (the design records in `design/`, read 001 first; 019 is the move into this repo), and
   [the hand-off from devalbo](archive/docs/handoff-from-devalbo.md), where the work stood at the
   move (history now: it isn't kept up to date).
6. **Your clanker name, and what you sign as.** A clanker has a name (as `clanker-d-albo1`) and
   signs every dalbo write with a short form of it (`--author cl-albo1`, or `export
   DALBO_AUTHOR=cl-albo1` once for the shell), never a generic name like "claude". Ask the
   maintainer if you don't know yours.

## Rules that catch agents out

- **Commit on your slice branch; every other git write is the maintainer's.** On the slice
  branch you're working on, commit it yourself, as often as is useful:

  ```sh
  git add -A
  git commit -m "<slice id> <one line, lowercase>"
  ```

  No body: the `commit-msg` hook refuses one. A commit while work is in progress may fail
  `pnpm check` (devalbo, 2026-12-06: "i am ok with WIP commits being broken"); one that's relied
  on passes: the commit a step's verification row names, one named in a relay message to merge or
  branch from, and anything merged into a parent or `main`. In your own worktree you may also merge your slice's
  parent branch (or `main`, for a slice at the top) into your slice branch, when you see fit:
  between steps, with nothing uncommitted, never a rebase. Any other git write (push, checkout,
  branch, any other merge, config, a commit on another branch) is the trigger to give the
  maintainer the command instead, in a block to copy and paste. Reading git is fine.
- **Slice work only on the slice's branch.** If it doesn't exist, say so and give the maintainer
  the command to start it: `pnpm dalbo slice start <slice> --plan-from <draft> --author devalbo`
  (or `--title "<title>"` in place of `--plan-from`, for dalbo to draft the plan from the template),
  which records the start, writes the plan into the working copy, and prints the git commands that
  make the branch (`--onto <branch>` for a subslice whose parent was started by hand). `pnpm dalbo
  slices` says, naming the branch, when a started slice's branch isn't as it should be, and what to
  do.
- **The maintainer runs every dalbo write** (`slice add`, `assign`, `set`). Give the exact command;
  read ids back from `pnpm dalbo slices`, never guess one. `slice add` takes no id.
- **A store that's gone wrong is restarted, never patched** with hand-made writes.
- **A plan isn't rewritten to match what happened.** Amendments agreed with the maintainer go into
  it; other differences go into its "What went differently from the plan, and why".
- **Tests never run real git**, not even in a temporary repo. Unit tests use the fake context
  (`tests/helpers/fakeContext.ts`); integration tests (`tests/integration/`) run the real binary
  with `TEST_DALBO_STORE_DIR` set, so dalbo never asks git for anything.
- **Each command's scenarios are its integration tests** (`docs/dalbo/features/*.feature`), run by
  `pnpm check`; a validation run by hand is never required, and allowed (devalbo, 2026-12-10:
  "Never required, allowed").
- **Ask before adding or upgrading a dependency**: name it with its exact version, and wait.
- **Never run the formatter over all of `tests/`.** The archive's `tests/fixtures/` holds files
  built to fail each check, and the checks will bring them back here. Format from `packages/dalbo`
  by naming the folders:

  ```sh
  npx oxfmt --ignore-path ../../.gitignore --ignore-path ../../.oxfmtignore src tests/unit tests/helpers tests/integration
  ```

- **No database file in git.** dalbo's stores are outside the repo
  (`~/.local/share/dalbo/<repo-id>/`: `dalbo-db.sqlite` and `dalbo-db-evolu/`, beside the archive's
  `facts.sqlite`); `*.sqlite*` is ignored in case one lands here.
- **Beliefs and profiles aren't in the new dalbo yet.** When they're back, they're suggested, then
  approved: the maintainer runs the exact command. Only people create profiles.
- **Don't stop processes you didn't start**, such as a dev server on a port.

## Running things

Node 26 or later (`.nvmrc`; dalbo refuses an older one, saying `nvm use`), pnpm 12
(`packageManager`).

```sh
pnpm install
pnpm check                        # typecheck, lint, coverage and format, every package, through moon
export DALBO_AUTHOR=<you>         # who you are, once per shell: every store command needs it
pnpm dalbo help                   # every command
pnpm dalbo slices --owner <you>   # your slices
pnpm dalbo facts copy             # when dalbo says STORE_PARITY: copy what each store is missing
DALBO_TIMINGS=1 pnpm dalbo slices # with dalbo's own timings, each store and git command, on stderr
```

dalbo's verdict over the checks isn't promoted yet; `pnpm check` is moon's result alone.

From `packages/dalbo`:

```sh
npx vitest run                                                               # the tests
rm -r src/facts/migrations && pnpm exec drizzle-kit generate --name facts   # after changing the schema
```

Coverage is held at 100%. A change isn't done until `pnpm check` passes.

## Skills

Not promoted yet. The archive has **dalbo-init** (`archive/dalbo/skills/`), which sets dAlbo up in
a repo; the dalbo-work skill, how clankers work with dalbo day to day, is in the backlog.

## Who uses it

devalbo's site repo (`../site-devalbo.com`) runs the full dalbo from the working copy
(`link:../dalbo-full-2026-12-05/packages/dalbo`), not from this repo, while promotion goes on. A
promotion that splits a file there runs the working copy's tests and site-devalbo.com's
`pnpm check` after. bfg's monorepo (`brute-force-games/bfg-mono-repo`) is the next to adopt dalbo,
and the codemods come from it.
