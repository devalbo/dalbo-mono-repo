---
name: dalbo-init
description:
  Set dalbo up in a repo, or check that it's set up: the store, the clankers' profiles, the areas of
  code and their principals, the roadmap of slices, the first beliefs, and the slots. Use when dalbo
  is new to a repo, when `dalbo status` or `dalbo next` shows nothing, or when asked to initialize,
  onboard or bootstrap dalbo.
---

# Setting dalbo up in a repo

dalbo keeps a repo's work as facts in a store outside the repo (`~/.local/share/dalbo/<repo-id>/`):
who the clankers are, what areas of code there are, the slices on the roadmap, beliefs, hand-offs
and runs. A repo is set up when those exist and `dalbo next` can say what's next. This skill is the
order to set them up in. Each step is safe to repeat: it reads what's there first.

**Run dalbo as `pnpm dalbo <command>`** from the repo root. **Sign every write with `--author <you>`**,
the clanker you are (never a generic name like "claude"; ask the maintainer if you don't know yours).

## Two rules that hold throughout

- **Suggest, then the maintainer approves.** Profiles, beliefs, areas and the roadmap are the
  maintainer's to approve. Gather what each step needs, then give the maintainer the exact commands
  in one copy-paste block, and run them only once they say so (or let them run them).
- **Never write git state.** dalbo's store isn't git, so its writes are fine. But a step that would
  write git (`dalbo hooks install` sets `core.hooksPath`; `dalbo candidate` and `land` write refs) is
  given to the maintainer as a command to run, never run by you.

## 0. What dalbo needs from the repo

dalbo's coordination (profiles, areas, slices, the roadmap, beliefs, comms, slots) needs little; its
checks need moon and each check's tool. Check what's there, and report what's missing and what each
gap blocks. **Adding a dependency is the maintainer's decision**: name it, with the version the
repo's other projects use (or the latest), and wait. Never install one yourself.

| For                                                          | Needs                                                                                                                                                                                                                     | How to check                    |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Anything                                                     | Node 26 or later (`node:sqlite`; dalbo's TypeScript runs as is)                                                                                                                                                           | `node --version`                |
|                                                              | A pnpm workspace: `pnpm-workspace.yaml` at the root                                                                                                                                                                       | the file                        |
|                                                              | git: the store is named by the repo's first commit                                                                                                                                                                        | `git rev-parse --show-toplevel` |
|                                                              | dalbo itself: a dependency linked from dalbo-mono-repo (`link:…/packages/dalbo`), or that repo's own workspace package; not yet installable from GitHub or npm                                                            | `pnpm dalbo help`               |
| The repo's name on its facts                                 | The root `package.json`'s `name` (else the first commit's start)                                                                                                                                                          | the field                       |
| `dalbo report areas`, `dalbo handoff show`                   | moon, for where projects live                                                                                                                                                                                             | `pnpm exec moon --version`      |
| The checks: `dalbo all`, `run`, `verdict`, `times`, `smells` | moon, and its tasks wired to dalbo: `.moon/workspace.yml`, `.moon/toolchains.yml`, and `.moon/tasks/*.yml` whose tasks run `dalbo run <check>`                                                                            | `pnpm exec moon query tasks`    |
|                                                              | Each check's tool, as a dev dependency: `typescript` (typecheck), `oxlint` and `oxlint-tsgolint` (lint), `oxfmt` (format), `stylelint` and its configs (css), `vitest` with coverage (coverage), `@playwright/test` (e2e) | the root `package.json`         |
| `dalbo candidate`, `dalbo land`                              | git and moon (the candidate's check runs `dalbo all`)                                                                                                                                                                     | —                               |
| `dalbo hooks install`                                        | `@commitlint/cli`, and `.githooks/`                                                                                                                                                                                       | the root `package.json`         |

A repo without moon can still use dalbo for its roadmap, profiles and beliefs: start there, and
list the checks as what's left. How a repo wires its checks is dalbo's
[usage](../../docs/usage.md#where-things-are-wired), "Where things are wired".

## 1. Check dalbo runs here

```sh
pnpm dalbo help          # the usage: dalbo is installed and runs
pnpm dalbo status        # what the store holds; on a new repo, nothing
```

- The repo is named by its root `package.json`'s `name` (its moniker); facts carry it. A repo
  without one is named by its first commit's start. Tell the maintainer if `name` is missing.
- `dalbo status` failing to open the store usually means the store was made by an older dalbo; say
  so, with the folder, rather than deleting anything.

## 2. Profiles: who the clankers are

A clanker holds beliefs, and can be an area's principal, only once it has a profile.

```sh
pnpm dalbo profiles      # who's here already
```

For yourself, and each clanker the maintainer names, suggest a profile: one purpose line, and the
areas it's concerned with (by area name, once areas exist; packages or paths until then).

```sh
pnpm dalbo profile set --purpose "<what this clanker is for>" --area <area> --author <clanker>
```

Roles (coordinator, reviewer) are granted by the maintainer: `pnpm dalbo role grant <clanker> <role>
--author <maintainer>`.

## 3. Areas of code, and their principals

An area is a named part of the repo, made of moon projects and folders; a file belongs to the most
specific area that holds it. Each area has at most one principal clanker, responsible for it.

```sh
pnpm exec moon query projects     # the projects, and where each lives
pnpm dalbo areas                   # the areas drawn already
```

Suggest an area per package or group of packages that belong together, plus folders outside any
package that matter (docs, tooling). Name each the way people already talk about it.

```sh
pnpm dalbo area set <area> --project <moon project> --path <folder>/ --principal <clanker> \
  --note "<what it is>" --author <you>
```

Check with `pnpm dalbo report areas`: little should fall under `(no area)`.

## 4. The roadmap: slices, in order

The roadmap is the ordered slices still to do. Find the work that's already written down (a
roadmap doc, plans, an issue list, TODOs the maintainer points to), and suggest it as slices:

```sh
pnpm dalbo slice add --name "<what it is>" --author <you>                    # takes the next id
pnpm dalbo slice add --parent slice-007 --name "<a part>" --author <you>     # slice-007a, …
pnpm dalbo slice link <slice> --affects <area> --author <you>
pnpm dalbo slice link <slice> --waits-on <slice> --author <you>              # refused if a loop
pnpm dalbo slice set <slice> --state planned --author <you>                  # or backlog
pnpm dalbo slice assign <slice> <clanker> --author <you>
pnpm dalbo slice place <slice> [--before <slice>] --author <you>             # only where order isn't implied
```

- **No estimates**, in points or time: dalbo doesn't keep them.
- **Place only what the dependencies don't already order**; the rest is inferred (each slice after
  what it waits on, a parent after its children, then by number).
- Bring in an existing slice by its own id (`pnpm dalbo slice add slice-042 --name …`) to keep a
  repo's numbering.

Check with `pnpm dalbo roadmap` and `pnpm dalbo next`.

## 5. Beliefs: what's true now

Beliefs are each clanker's own observations of the repo's state: branch and tree, what's running
(servers, ports), blockers and focus, and the environment. Observe each one yourself, then suggest
it with how you checked, what you saw, and what it rests on:

```sh
pnpm dalbo belief set <key> --section "<heading>" --statement "<what's true>" \
  --confidence verified --checked "<the command you ran>" --seen "<what it showed>" \
  --depends branch:<branch> --author <you>
```

`--confidence verified` needs `--checked`; use `assumed` for what you haven't checked. Read them
back with `pnpm dalbo beliefs`.

## 6. Slots, if the machine is shared

If several clankers run checks on one machine, give full runs a slot so they queue instead of
competing: `pnpm dalbo slots set run 1 --note "one full check at a time" --author <you>`. Other
things to lock are named by category (`worktree:<folder>`, `port:<n>`, `schema:<db>`); see
`pnpm dalbo slots categories`. None is needed to start.

## 7. Hooks: the maintainer's step

`dalbo hooks install` sets git's `core.hooksPath` to the repo's `.githooks/` (subject-only commit
messages). That writes git config, so give it to the maintainer:

```sh
pnpm dalbo hooks install
```

## Done when

- what dalbo needs is there, or the maintainer has been told what's missing and what it blocks;
- `pnpm dalbo profiles` lists every clanker working here;
- `pnpm dalbo areas` covers the repo, each area with its principal;
- `pnpm dalbo next` names a ready slice (or says why there's none);
- `pnpm dalbo status` shows the beliefs held, with nothing they rest on moved.

Report what was set up, what the maintainer still has to approve or run, and anything that didn't
fit (work with no area, a slice whose dependencies are unclear).
