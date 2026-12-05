# 019: Its own repo, published on npm, with bfg's codemods

**Status:** The move under way (2026-12-05); codemods next · **Date:** 2026-12-05 · **Builds on:** 001, 015, 016

The reviewer, 2026-12-05: "part of this tooling should involve codemods... i think i'm going to
want to move the tool into its own repo soon". Asked where it's published: **public npm**. Asked
about codemods: **bring over bfg's**. The name: **dAlbo**, typed `dalbo` (below).

## What ties slik to this repo today

| Tie                                                                                                  | Where                                       | After the move                                                                                                    |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `tsconfig.json` extends `../../tsconfig.base.json`                                                   | the package                                 | Its own base config                                                                                               |
| The lint, format and coverage settings                                                               | the root's oxlint, oxfmt and vitest configs | Its own copies                                                                                                    |
| `moon.yml` (`tags: ["tool"]`, `layer: "tool"`) and devalbo's `.moon/`                                | the package, the root                       | Its own small moon workspace, so it checks itself with `slik all`                                                 |
| Links out of the package: `docs/SLIK.md` (the first design record) and `docs/AGENT_BELIEFS_GUIDE.md` | 9 links in `docs/`, `README.md`             | **The beliefs guide moves with slik** (it's slik's rules now, 014); SLIK.md moves as `docs/design/000-origins.md` |
| `"devalbo"` in three tests (`runSlot`, `workspace.repo`, `contracts`)                                | tests                                       | Names of a sample repo, renamed                                                                                   |
| The `slik` script, `.claude/skills/slik-init` link, moon tasks running `slik run <check>`            | devalbo's root                              | Kept, pointing at the published package                                                                           |
| `private: true`, no `license`                                                                        | `package.json`                              | Public, with a license (below)                                                                                    |

## Publishing to npm: what it takes

- **A build step.** slik runs its TypeScript as is, on Node 26's type stripping, but **Node won't
  strip types in a file under `node_modules`** (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). The
  published package has to be JavaScript: `tsc` emitting `dist/` (with `.d.ts` for the report
  types), `bin` pointing at `dist/bin/slik.js`. The repo itself keeps running the `.ts` directly.
- **What's in the package** (`files`): `dist/`, `contracts/` (the reports' JSON Schemas, which
  others validate against), `skills/`, the migrations, `README.md`. Not the tests or the design.
- **The migrations ship** with it, so a newer slik opening an older store migrates it. That makes
  each migration a promise: **no more squashing** once a version is published; a new column is a
  new migration. (Today's single squashed migration, and copying the store across by hand, end
  here.)
- **Versions:** semver, with the report contracts' `v1` as part of the promise: a breaking report
  change is a major version and a `v2` schema beside `v1`.
- **The name on npm**: `dalbo`, which has never been published (an unscoped `slik` is taken, by
  an old library), so no scope or npm organization is needed. The command is `dalbo` either way.
- **Skills install from `node_modules`**: `slik skills install` links
  `node_modules/<package>/skills/<name>` into `.claude/skills/`, the links git-ignored, as bfg does.

## The repo: `devalbo/dalbo-mono-repo`

Made by the reviewer, 2026-12-05: <https://github.com/devalbo/dalbo-mono-repo>. Public, on `main`,
with one commit (a `LICENSE` and a `.gitignore`). Three things follow from it:

- **A monorepo, like bfg's.** dAlbo itself is one package (`packages/dalbo`, published as `dalbo`),
  and **the codemods another** (`packages/codemods`, published as `@dalbo/codemods` or
  `dalbo-codemods`). ts-morph is then the codemods package's dependency alone, and a repo that uses
  dAlbo for its roadmap and checks never installs it; `dalbo codemod` loads the package when it's
  there and says how to add it when it isn't.
- **AGPL-3.0**, the license GitHub shows, as bfg's. That settles the license question: bfg's
  codemods come over under the license they already have.
- **SHA-1, like devalbo and bfg.** It was first made with SHA-256 object names, which git can't
  move commits into from a SHA-1 repo, and remade with SHA-1 the same day (`main` at `a5e9d78`), so
  the split history moves across as it is.

## Moving it, keeping its history

slik's history lives in this repo's commits under `packages/slik/`. Splitting it out keeps those
commits (and their messages) as the new repo's history. It writes git state, so these are the
maintainer's commands, given at the time, not run by a clanker. In outline:

1. `git subtree split --prefix=packages/slik -b slik-split` in this repo (a new branch, nothing
   else changed);
2. in a clone of `dalbo-mono-repo`, that branch fetched and moved under `packages/dalbo/`
   (`git subtree add --prefix=packages/dalbo`), merged onto its first commit;
3. the new repo's first commits: the workspace (`pnpm-workspace.yaml`, moon), its own configs, the beliefs guide and SLIK.md brought in, the
   build, the license, and the rename to `dalbo`;
4. **publish**, then in devalbo: the workspace package removed, the published one added as a
   pinned dev dependency, the root script and skill link pointed at it, `pnpm check` green.

**The store doesn't move.** It's outside every repo (`~/.local/share/slik/<repo-id>/`), keyed by
devalbo's first commit, so devalbo's facts stay devalbo's. The rename moves the folder once, to
`~/.local/share/dalbo/`.

## Codemods, from bfg

bfg's `tooling/codemods` changes code by reading it as TypeScript (ts-morph 28.0.0), so a rename
reaches every use, and never a word that only looks like one. A run lists what it would change;
`--write` saves it; the repo's own checks then judge the result. It's 25 codemods, about 6,000
lines of source and 4,500 of tests.

### Which come over

Most are general; some are bfg's conventions, and stay in bfg (or come later as opt-in).

| Come over: any TypeScript repo                                                                      | Stay bfg's: its conventions                                                    |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `rename-export`, `rename-local`, `rename-member`, `rename-literal`, `rename-kind`, `rename-package` | `brand-returns`, `wrap-coded`, `unwrap-calls`, `inferred-types` (bfg's brands) |
| `move-file`, `move-declarations`, `move-imports`, `entry-imports`, `import-sources`                 | `words`, `tests-only`, `aaa-spacing` (bfg's lint rules and test style)         |
| `nest-members`, `add-parameter`, `required-parameter`, `readonly-types`, `await-alone`              | `tsconfig-conventions`, `lint-config` (bfg's config packages)                  |

The general ones use `@brute-force-games/brands` (mostly `defaultBranded`, `freeText`) for their
arguments' schemas; slik has its own zod schemas, so those imports become slik's.

### As a slik command, and a fact

```sh
slik codemod <name> [--write] [--<arg> <value>]...    # a dry run unless --write
slik codemods                                         # the list, each with its one-line summary
```

- **The workspace** comes from what slik already reads: the pnpm workspace's packages, each by its
  `tsconfig.json`, into one ts-morph project, skipping installs, builds and check fixtures.
- **Arguments through Optique**, as every other command (`taking`, `read`).
- **Each `--write` run is a fact**, `codemodRun`: who ran which codemod, its arguments, the commit
  it ran on, the files it changed, and the cases it left for a person. A hand-off can then say
  "renamed by codemod run X", and `slik handoff show` can tell a codemod's files from the rest.
  A dry run isn't stored.
- **Tests** as bfg's: each codemod on small in-memory projects (ts-morph's in-memory file system),
  so no real repo or git is touched.

## Installable from GitHub first, npm later (2026-12-05)

devalbo, 2026-12-05: "let's not worry about publishing to npm yet, but be installable from
github". So the first way to get dalbo outside this folder is a git dependency, pinned to a tag or
a commit, of the package in its subfolder:

```sh
pnpm add -D 'github:devalbo/dalbo-mono-repo#<tag or commit>&path:/packages/dalbo'
```

(pnpm's [package sources](https://pnpm.io/package-sources): `path:` picks the subfolder, `&` joins
it to the ref. Quote it: zsh reads a bare `&` as "run in the background".)

**It still needs JavaScript.** A git dependency is installed under `node_modules`, where Node won't
strip types, as for npm (above). So the build step stays. There are two ways to get the built files
to a consumer:

- **(a) Built at install** (proposed). The package gets a `prepare` script that runs `tsc` to
  `dist/`, and `bin` points at `dist/bin/dalbo.js`. pnpm 12 prepares a git-hosted dependency that
  ships sources: it installs that dependency's own dependencies and runs its build, using the
  package manager the dependency names. A consumer approves the build by the repository's URL in
  `allowBuilds` (`'dalbo@git+https://github.com/devalbo/dalbo-mono-repo.git': true`), since pnpm
  never approves a git dependency's build by name alone. Without that entry, `strictDepBuilds`
  fails the install with `ERR_PNPM_IGNORED_BUILDS`. There's one source of truth and no generated
  code in git. The cost is that each fresh install builds, with dalbo's dev dependencies (TypeScript
  7, a beta).
- **(b) Built files on a tag.** A release commit holding `dist/` is tagged, and consumers pin that
  tag. Installing is quick and runs no scripts, but generated code goes into git, and every release
  is a commit and a tag. Both are git writes, so they're the maintainer's to make.

**The same promises as npm, from the first tag another repo installs:** migrations are never
squashed again, and a breaking change to a report is a `v2` schema beside `v1`.

**Unverified until it's tried:** that `path:` and preparing a git dependency work together in pnpm
12; that TypeScript 7's `tsc` emits what `bin` needs; that the in-repo `pnpm dalbo` and devalbo's
`link:` keep running the `.ts` directly beside `dist/`.

**Proof:** devalbo switches from `link:` to a pinned GitHub ref, and runs `pnpm check --force`
green. That needs a pushed tag or commit, which is devalbo's to push.

## The order

1. ~~Decide the name~~: dAlbo (below). The rename is done as part of the move, once.
2. **Decide the license** (below).
3. **The move**: ~~split~~ a fresh start, the new repo's configs, the build, **installable from
   GitHub** at a pinned ref (above); devalbo switched over from its `link:` to that ref. npm comes
   later.
4. **The codemods**, in the new repo: the renames and moves first (the ones a rename needs), then
   the rest of the general ones; `codemodRun` facts.
5. **bfg switches** its general codemods to slik's, keeping its own convention codemods as they are.

## Costs

- **A new runtime dependency, ts-morph** (28.0.0, the version bfg uses), which brings TypeScript
  with it: tens of megabytes. In its own package
  (`packages/codemods`), only a repo that wants codemods pays for it.
- **Releasing is a new chore**: a version per change others need, and devalbo and bfg bumping it.
  Until it settles, working on slik and trying it in devalbo means `pnpm link` or a local
  `file:` dependency.

## The name: dAlbo (decided 2026-12-05)

The reviewer weighed `deva`, `devaK`, `dva`, `albo` and `dalbo`, and chose **dAlbo**:

- **Written "dAlbo"**: the README's title, the docs, the first line of help. The capital A marks
  "albo" inside it, Italian for a register or roll (as in _albo d'oro_): what the store is, a
  signed, dated record of who did what.
- **Typed `dalbo`**, lowercase, everywhere it's typed or installed: npm takes only lowercase names,
  a capital in a command means Shift mid-word, and a folder's case is ignored on macOS but not on
  Linux or by git.
- **Why not the others**: `slik` is taken on npm; `dva` is Alibaba's React framework and sits inside
  "advanced"; `deva` is the start of "devalbo"; `devak` was the runner-up, clean but with no meaning; `albo` sits inside every
  "devalbo" (418 matches in this repo). "dalbo" isn't in "devalbo", so a search finds only the tool.
- **What it renames, at the move**: the package and command (`dalbo`), the store folder
  (`~/.local/share/dalbo/`), the skill (`dalbo-init`), `TEST_SLIK_STORE_DIR` (`TEST_DALBO_STORE_DIR`),
  the root package.json's `slik` field (018, 017) and script, and its messages (`dalbo: …`).

## Questions for the reviewer

1. ~~The license~~: AGPL-3.0, as the repo was made.
2. ~~npm names~~: **`dalbo` and `dalbo-codemods`**, both unscoped.
3. ~~ts-morph as an optional peer dependency~~: the codemods are their own package instead.
4. ~~Keep the history~~: **a fresh start.** The new repo begins with the code as it stood on
   2026-12-05; what came before is devalbo's history, under `packages/dbfc` and `packages/slik`.
5. **Codemods before the move, or after?** After is proposed: the move is smaller without them, and
   they're then built in the repo they'll live in.

## The move, as done (2026-12-05)

- **A fresh start**, not a split: `packages/slik` copied into `dalbo-mono-repo` as `packages/dalbo`
  and renamed there (package `dalbo`, `bin/dalbo.ts`, `DALBO_*`, `dalbo-init`, `~/.local/share/dalbo/`).
- **The workspace is its own**: `pnpm-workspace.yaml`, moon (`.moon/`, the root `moon.yml`), the
  TypeScript, oxlint, oxfmt and commitlint configs, and `.githooks/`, as devalbo had them, pointed
  at `packages/dalbo`.
- **Docs for the agents who work here**: `AGENTS.md` at the root (what to read first, the rules,
  how to run things), `docs/AGENT_CONDUCT.md` (devalbo's, with git and beliefs brought up to date),
  the beliefs guide (`packages/dalbo/docs/beliefs-guide.md`) and the origin record
  ([000](./000-origins.md)).
- **devalbo uses the peer folder until dalbo is published** (the reviewer, 2026-12-05: "remove
  from here, and leverage implementation from peer folder"): `packages/slik` is deleted there, and
  devalbo depends on `dalbo` by `link:../dalbo-mono-repo/packages/dalbo`. A link's files resolve to
  their real place, outside `node_modules`, so Node still strips their types and no build is needed
  yet. Publishing, with its build step, comes later.
