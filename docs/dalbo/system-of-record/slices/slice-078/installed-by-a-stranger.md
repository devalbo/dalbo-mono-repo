# slice-078: dalbo installed as a stranger would

By cl-rp1, 2026-12-31, from `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`. Node 26.15.1, pnpm 12.30.1, a Mac.

**Today it can't be installed.** With three small patches it can, by one command after one line in a settings file, with no key, no sign-in and `ssh` never called. A stranger can then set it up, add and start a slice, send and read a message, update, go back, and carry on from a second computer.

**What's still to be seen is the patched dalbo coming from GitHub itself,** since that needs the patches on `main` or on a branch that's pushed. It was tried with a stand-in for GitHub's download server on this computer; the address, `main`'s commit and every library came from the real ones.

## The question that came first: can the whole repo be allowed, once?

**Yes.** This one line, with no commit in it, let two different commits be built, and wasn't touched by the update between them:

```yaml
allowBuilds:
  "dalbo@git+https://github.com/devalbo/dalbo-mono-repo.git": true
```

- **So `pnpm update dalbo` is enough to update.** slice-002e1's plan adds a line for each commit, and its `dalbo update` is mostly there to add one and take one away safely.
- **An update that fails leaves the one from before,** and it runs. Tried with a build that fails, and with pnpm killed after 1 second and after 4, while it was building. Not tried: killed in the moment it swaps the files.
- **To go back:** `git checkout pnpm-lock.yaml`, then `pnpm install --frozen-lockfile`.
- **What it costs:** any later commit of ours that they install may run its build on their computer. They get one only when they update.
- pnpm's own message suggests the other line, for one commit. The guide says to use this one.

## What stops a stranger, in the order it's met

| #   | What they do                                                                     | What they see                                                                                 | What mends it                                                  | In slice-002e1's plan? |
| --- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------- |
| 1   | Open the repo's page                                                             | Nothing says how to install dalbo in another project                                          | patch 4, the guide                                             | yes, Design 5          |
| 2   | `pnpm add --save-dev "github:devalbo/dalbo-mono-repo#main&path:/packages/dalbo"` | `Failed to resolve dalbo-brands@workspace:*`                                                  | patch 1: our own packages are only needed to build it          | yes, Design 1          |
| 3   | The same                                                                         | It installs, with exit 0, and there's no program in it: `Command "dalbo" not found`           | patch 1: it's built as it's packed, and has a `bin`            | yes, Design 1          |
| 4   | The same                                                                         | `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`                                                        | the line above, in the guide                                   | a line for each commit |
| 5   | The same, from GitHub, which gives an archive with no git in it                  | The build stops with an error of ours and its stack: a build has to say its commit, and can't | patch 2: git writes the commit into the archive                | yes, Design 8          |
| 6   | `pnpm dalbo init --author ada`, as dalbo tells them to                           | `STORE_REQUIRED`, then `ROOT_REQUIRED`                                                        | the guide gives the whole command; dalbo's advice isn't mended | no                     |
| 7   | `pnpm dalbo slice start slice-001 --title "say hello"`                           | A stack trace: `ENOENT … docs/dalbo/plans/TEMPLATE.md`                                        | patch 3: dalbo brings a template, used where a repo has none   | yes, Design 2          |

Past 7, everything asked for works.

**Met on the way, stopping nobody who follows the guide, and in no patch:**

- **A repo with no commit yet:** `init` ends in a stack trace of git's. The guide says to make a commit first.
- **On a second computer,** `slices` says a branch "isn't made" when it's on `origin`, and tells them to make it again, which would make a second one. The guide says to use `git switch`.
- **An older Node isn't refused.** dalbo looks only in the repo's own `.nvmrc`. With patch 1 pnpm says which Node dalbo wants, as a warning. On 24.24.0 it still installed, and before patch 1's line for Node `slices` ran there.
- **Some of what it prints is about us:** "For the maintainer, git (from Code's by-hand implementer)", and "on records" of a message in a repo with no such branch.

## The patches, smallest thing first that makes the next one useful

**Since built to land,** on `slice-078-tooling-spike` at `61b453f0fa3de54bdcb5c8b81b85ce8a4e363c7b`, by devalbo's word (ask 66, 2026-12-31T15:13:07.380Z). The files here are as they were tried first; the branch is what's reviewed. It has what this table says was left, and mends three places that found our packages by `dependencies`.

Each is a file in [`patches/`](patches/), against `main` as above, touching none of the others' files. The four together make the tree that was tried (`d1997667c98d301ca749248c3549242f908693f7`).

| Patch                                             | What it does                                                                                                                  | How big                                    | What's left before it can land                                                                                                   |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| [1, installable](patches/1-installable.patch.txt) | dalbo's `package.json`: our packages to `devDependencies`, a `bin`, a build as it's packed, the Node it needs                 | 3 files, the lockfile one of them          | **our check `package-rules` refuses it, 20 lines,** and has to learn that dalbo is a package that's built: a rule, and its tests |
| [2, archive](patches/2-archive.patch.txt)         | An archive says which commit it is, and `--version` says "as an archive of it"                                                | 7 files, 18 lines                          | tests; and slice-002e1's rule that an archive never counts as released in dalbo's own repo                                       |
| [3, template](patches/3-template.patch.txt)       | A plan template that comes with dalbo                                                                                         | 3 files, 93 lines, 77 of them the template | tests, one that its headings stay ours                                                                                           |
| [4, guide](patches/4-guide.patch.txt)             | `INSTALLING.md`, for somebody who doesn't know the project; the same steps in the `dalbo-init` skill; links from both READMEs | 4 files                                    | nothing, but **it's only true once 1 to 3 are in**                                                                               |

**The guide was asked for by devalbo,** 2026-12-31T14:57:58.102Z, "add install guide and instructions with skill", and 14:58:32.371Z, "also, basic install instructions for somewhat technically capable reader who is unfamiliar with project".

**Checked on the patches:** they compile; the 1,668 unit tests that reach what 2 and 3 change pass; plain types, code smells, lint counts and folder sizes are as they were. **Not run:** the scenarios, the integration tests, and the rest of the static checks.

## How it was tried

A new home and a new folder each time, with nothing of this computer's passed on but Node and pnpm: no git settings, no `DALBO_*`, git told not to ask for a password, and `ssh` a program that fails and writes down that it was called. It never was. The scripts are in [`trial/`](trial/).

- **The guide itself was followed, word for word:** a script takes its command blocks out of the page and runs them in order. Install to update, twice, the second time on the finished patches with an empty home; a second computer, and taking dalbo out, once. Going back was run by itself.
- **bfg's pnpm, 12.25.1:** installs and runs.
- **A workspace of several packages:** installs from its top folder, and runs in a package.
- **Not tried:** Linux, Windows, npm, yarn or bun; bfg's repo itself.

Nothing was mended on `main`, nothing pushed, and none of our stores or the shared count of workers was used.

## What it means for slice-002e1

Patches 1, 2, 3 and 4 are its Designs 1, 8, 2 and part of 5. Its Design 3, `dalbo update`, looks like it isn't needed. What's left of it is the test that does all this before and after each land, which could begin from `trial/`: with it, the guide's own commands are what's tested. That's cl-albo1's to say.
