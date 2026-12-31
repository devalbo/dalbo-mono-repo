# Installing dalbo in your project

dalbo is a command-line tool that keeps a record, in your git repo, of why the code changes: the
pieces of work ("slices"), who has each one, and the messages between the people and coding agents
doing them. The record is plain files, committed beside your code.

It's early: there are no releases, and you install it straight from this repo's `main`. You don't
need a GitHub account or an SSH key.

## What you need

- **Node 26.15.1 or later** (`node --version`).
- **pnpm 12** (`pnpm --version`). dalbo doesn't support npm, yarn or bun yet.
- **A git repo with a `package.json` and at least one commit.** dalbo identifies your repo by its
  first commit.

It has been tried on a Mac only.

## Install it

**1. Let pnpm build it.** dalbo is built on your computer as it's installed, and pnpm runs a
package's build only if you allow it. Add this to `pnpm-workspace.yaml` in your repo's top folder.
Create the file if you don't have one; if it already has `allowBuilds:`, add only the second line
under it.

```yaml
allowBuilds:
  "dalbo@git+https://github.com/devalbo/dalbo-mono-repo.git": true
```

This allows any version of dalbo you install from this repo, now or later, to run its build on your
computer. You only get a new version when you update.

**2. Install it,** from your repo's top folder. Keep the quotes: the address has an `&` in it.

```sh
pnpm add --save-dev "github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo"
```

The first install downloads dalbo's build tools too, so it takes longer than later ones.

**3. Check it, and commit it.** The first command prints one line: when dalbo was built, and from
which commit.

```sh
pnpm dalbo --version
git add package.json pnpm-lock.yaml pnpm-workspace.yaml
git commit -m "add dalbo"
```

## Set it up

Say who you are, with any short name. dalbo signs everything it records with it. This lasts until
you close the terminal, so you may want it in your shell's startup file.

```sh
export DALBO_AUTHOR=ada
```

Then make the record, in a folder of your repo. `jsonl-fs` means it's kept as plain files.

```sh
pnpm dalbo init --store jsonl-fs --root docs/dalbo
```

## Try it

Add a piece of work, start it on a branch and in a folder of its own, and list what there is:

```sh
pnpm dalbo slice add --name "say hello"
pnpm dalbo slice start slice-001 --title "say hello" --in ../say-hello
pnpm dalbo slices
```

`../say-hello` is now a second checkout of your repo, on the branch `slice-001-say-hello`, with a
plan to fill in under `docs/dalbo/plans/`. Run `pnpm install` there before you work in it.

Send somebody a message, and read theirs to you:

```sh
pnpm dalbo sliks tx "can you look at slice-001?" --to bob --asks
pnpm dalbo poll ada
```

Nothing is sent over a network. A message is a file in the record, and Bob sees it once he has
pulled your commit and run `pnpm dalbo poll bob`.

Commit the record like any other files:

```sh
git add docs/dalbo
git commit -m "start dalbo's record"
```

`pnpm dalbo help` lists every command.

## Update it

```sh
pnpm update dalbo
pnpm dalbo --version
```

If an update fails or is interrupted, the version you had is still installed. In a workspace, run it
in the package that has dalbo, usually the top one.

**To go back** to the version you had, before you commit the update:

```sh
git checkout pnpm-lock.yaml
pnpm install --frozen-lockfile
```

## On another computer

Clone your repo, then run these in it. The record comes with the clone, and `init` keeps it.

```sh
pnpm install
export DALBO_AUTHOR=bob
pnpm dalbo init --store jsonl-fs --root docs/dalbo
pnpm dalbo slices
```

## Take it out

```sh
pnpm remove dalbo
```

Then take its line out of `pnpm-workspace.yaml`. The record in `docs/dalbo` stays until you delete
it. dalbo also keeps a small settings folder for each repo in `~/.local/share/dalbo`.

## If something goes wrong

| What you see                                                 | What to do                                                                                                        |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`                       | The line from step 1 is missing or differs. Use the one above, not the one pnpm suggests, which covers one commit |
| `NODE_TOO_OLD`                                               | Your repo's own `.nvmrc` asks for a newer Node than this one: run `nvm use`                                       |
| `AUTHOR_REQUIRED`                                            | `export DALBO_AUTHOR=<your name>`                                                                                 |
| `STORE_NOT_SET_UP`                                           | Run the `init` line above, in full                                                                                |
| `STORE_REQUIRED` or `ROOT_REQUIRED`                          | `init` needs both `--store jsonl-fs` and `--root docs/dalbo`                                                      |
| `branch slice-001-say-hello isn't made`, on another computer | Get the branch that was pushed, `git switch slice-001-say-hello`, and don't run the commands it prints            |
| `git rev-list --max-parents=0 HEAD failed`                   | Your repo has no commits yet: make one, then run it again                                                         |

Anything else: [open an issue](https://github.com/devalbo/dalbo-mono-repo/issues), with what
`pnpm dalbo --version` prints.

## Where to go next

- [What each command does](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/guide/commands.md)
- [The way of working dalbo was made for](https://github.com/devalbo/dalbo-mono-repo/blob/main/packages/dalbo/skills/dalbo-init/SKILL.md),
  if you use coding agents: give them this page. dalbo works without it.
