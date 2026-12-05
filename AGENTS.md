# For agents

What a coding agent working in dalbo-mono-repo reads first. People should start at the
[README](README.md).

**dAlbo** (typed `dalbo`) is one CLI for a pnpm monorepo's checks, run through moon and judged as
one verdict, and a store of facts that agents coordinate through: runs, slices and the roadmap,
hand-offs and reviews, beliefs, profiles, areas of code, slots. It was `slik` (and `dbfc`) in
devalbo's repo until 2026-12-05; this repo started fresh then, so that history is devalbo's.

## At the start of work

0. **[docs/handoff-from-devalbo.md](docs/handoff-from-devalbo.md)**, if you're the first clanker
   here: where the work stood when it moved from devalbo, and what to do first.
1. **[docs/AGENT_CONDUCT.md](docs/AGENT_CONDUCT.md)**, whole: how agents work here. Its git rules
   (§3) and dependency rule (§10) are the ones most often needed.
2. **[packages/dalbo/README.md](packages/dalbo/README.md)**: what dAlbo is, its commands, where
   its code lives.
3. **[packages/dalbo/docs/](packages/dalbo/docs/README.md)**: usage, coordination, data, the
   roadmap, and the design records (`docs/design/`, read 001 first; 019 is the move into this repo
   and the codemods to come).
4. **Your clanker name.** Every dalbo write is signed `--author <you>`, the clanker you are (as
   `clanker-d1`), never a generic name like "claude". Ask the maintainer if you don't know yours.

## Rules that catch agents out

- **Never write git state; reading it is fine.** Wanting to run a git write (add, commit, mv,
  checkout, config, `dalbo hooks install`, `dalbo candidate`, `dalbo land`) is the trigger to give
  the maintainer the command instead, in a block to copy and paste. A commit is always:

  ```sh
  git add -A
  git commit -m "<one line, lowercase>"
  ```

  No body: the `commit-msg` hook refuses one.
- **Tests never run real git**, not even in a temporary repo. Unit tests use the fake context
  (`tests/helpers/fakeContext.ts`); integration tests (`tests/integration/`) run the real binary
  with `TEST_DALBO_STORE_DIR` set, so dalbo never asks git for anything.
- **Ask before adding or upgrading a dependency**: name it with its exact version, and wait.
- **Never run the formatter over all of `tests/`.** `tests/fixtures/` holds files built to fail
  each check; formatting them breaks the fixture tests. Format from `packages/dalbo` by naming the
  folders:

  ```sh
  npx oxfmt --ignore-path ../../.gitignore --ignore-path ../../.oxfmtignore src tests/unit tests/helpers tests/integration
  ```

- **No database file in git.** dalbo's store is outside the repo
  (`~/.local/share/dalbo/<repo-id>/facts.sqlite`); `*.sqlite*` is ignored in case one lands here.
- **Beliefs and profiles are suggested, then approved.** Give the maintainer the exact
  `pnpm dalbo belief set | refresh | drop …` or `profile set …` command, and run it once they agree.
- **Don't stop processes you didn't start**, such as a dev server on a port.

## Running things

Node 26 or later (`.nvmrc`), pnpm 12 (`packageManager`).

```sh
pnpm install
pnpm check                      # every check in every package (moon, then dalbo's verdict)
pnpm dalbo help                 # every command
pnpm dalbo next --agent <you>   # your next slice
```

From `packages/dalbo`:

```sh
npx vitest run                                  # the tests
npx vitest run -u tests/unit/reports/contracts.test.ts   # after changing a report's shape
pnpm contracts                                  # rewrite the reports' JSON Schemas
rm -r src/facts/migrations && pnpm exec drizzle-kit generate --name facts   # after changing a table
```

Coverage is held at 100%. A change isn't done until `pnpm check` passes.

## Skills

`packages/dalbo/skills/<name>/SKILL.md`; `pnpm dalbo skills install` links them into
`.claude/skills/`. **dalbo-init** sets dAlbo up in a repo, or checks that it's set up.

## Who uses it

devalbo's site repo (`../site-devalbo.com`) runs dalbo from this folder, linked as a dependency
(`link:../dalbo-mono-repo/packages/dalbo`), until it's published on npm. So a change here is live
in devalbo at once: run devalbo's `pnpm check` after one that changes a command or a report. bfg's
monorepo (`brute-force-games/bfg-mono-repo`) is the next to adopt it, and the codemods come from it.
