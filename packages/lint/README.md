# dalbo-lint

Checks of dalbo's own, copied from bfg-mono-repo's at `7ce6e0de0`, then fitted: **code-smells** (slice-023a), which the lint
finds and a list judges, **lint-counts** (slice-023b1), the same for the lint's own design rules, six over the whole repo, **doc-links** and **closed-sets-spelled-once** (slice-023e),
**one-way-to-home** and **vitest-configs-by-preset** (slice-031h2), **config-by-convention** (slice-023f) and
**brand-names** (slice-047c), and bfg's
eleven lint plugins, whose rules the dailies count and `lint-counts` holds (slice-023d).

It also has the one list of every checker of ours, and keeps what they count (slice-023h, below).

**code-smells** (`node packages/lint/bin/codeSmells.ts`, `pnpm check`'s `code-smells` task) counts 23 smells in each
package's source and in its tests, and holds each count to its row in `code-smells.approved.json`, at the root. A count
past its row fails, naming each site. One under its row fails too, till the row is lowered, so the list only goes down.
Its exits: 0 as the list has it, 1 not, 2 when oxlint or git couldn't run.

| Smells                                                                                | What each is                                                                                                                                                                       |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `unknown`, `any`, `loose-shape`, `untyped-argument`                                   | a type left open, or an object type written in place on a parameter                                                                                                                |
| `satisfies`, `cast`, `as-const`, `non-null`                                           | the compiler overridden, or nudged                                                                                                                                                 |
| `ts-suppression`, `lint-disable`                                                      | a comment that lets an error by                                                                                                                                                    |
| `mutable`                                                                             | a `@mutable` tag in source; in tests, a field or list with no `readonly`                                                                                                           |
| `let`, `hand-narrowing`, `default-export`                                             | a `let`; `typeof x === "object"` or `"key" in x`; a default export no tool asks for                                                                                                |
| `parent-import`, `deep-import`, `subfolder-import`, `folder-reach`, `stray-re-export` | an import out of its folder, which `#src/…`, `#tests/…`, `#shared-test/…` and `#bin/…` say instead; two files or more of another folder's, by a dot or by name; a hidden re-export |
| `no-aaa`, `aaa-crowded`                                                               | a test with no Arrange, Act or Assert, or one with no blank line before it                                                                                                         |
| `near-file-cap`, `near-function-cap`                                                  | a file or function at 98% of its package's limit, or more                                                                                                                          |

A plain `string` or `number` is `naked-types`', in `packages/limits`.

**The smells' list is never edited by hand, nor merged by hand:** merge `main` in, then `pnpm lists:today` (below, "The approved lists").

**The dailies' part** (`node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]`) prints one JSON object: where the
smells stand, what each land on `main` since did to them, each row raised, and where a small change would help. Its
`line` is the day's one line. What the code did and what a change to the rules did are told apart, never netted; a land
that did both is flagged. It reads the lists as they were landed, from git, and runs no lint. **What it can't tell:** what
moved inside a count that stayed the same, and which site it was.

The rules are in `src/codeSmells/rules/`, one a smell, and are run by oxlint through `src/codeSmells/oxlint.json` and
`bin/smellsPlugin.ts`, where alone a rule's reads touch the disk. Everything else that's read, git, files and what oxlint
prints, comes through `bin/` too, so the unit tests need none of it. `src/immutable/` is bfg's plugin on writing in place,
whose `readonly` rule `mutable` runs in tests.

## The lint's design rules

**lint-counts** (`node packages/lint/bin/lintRatchet.ts`, `pnpm check`'s `lint-counts` task; slice-023b1) runs oxlint by
`oxlint.dailies.config.ts`, counts what each **design** rule flags in each package's source and in its tests, and holds each count to its row in
`lint-counts.approved.json`, at the root, as code-smells does: past its row fails, naming each place; under it fails till it's lowered. A
**layout** rule, which only blank lines, braces or order put right, has no row: the daily has them as one number.

**Each design rule has one home:** a row; or it's an error in `oxlint.config.ts`, once it has come to none; or a smell of code-smells counts it
already, and the list says which. One with none of these fails, saying to name it in `src/lintCounts/atNone.ts`, which is what makes it an error.

**The list says what it was measured by too:** each design rule with its options and where it's on, and every pattern left out, `overrides`
and all, as oxlint reads them. So a rule loosened or a folder left out fails, though each count is its row's. Each file is named to oxlint, as given a
folder it obeys a `.eslintignore` and says nothing. **What it can't see:** one find taken out and another put in, in the same row.

Neither list is edited or merged by hand: `pnpm lists:today`. Its exits: 0 as the list has it; 1 not; 2 where oxlint or git
couldn't run, or oxlint ran another number of rules than the list has.

**Some finds are for later: counted, and failing nothing** (slice-023k). A rule whose finds in scenario code nobody has judged yet is at
`measured.forLater` in the list, with the option of its own that lets those by (`letBy`), what it's for later for (`laterFor`), why, and devalbo's approval. That's one of a closed set: `scenario-style`, till there's a style settled for scenarios; `waits-for-a-slice`, till the slice it names brings it down; or `junk-drawer`, which has to say what's to be looked at. oxlint is run once more for each,
with that option, over the files the rule found something in: what it finds even so is held to its row, and the rest is for later. A smell can be put
there whole, at `forLater` in `code-smells.approved.json`: `folder-reach` is, till slice-065 (slice-051).

```sh
pnpm counts:for-later                    # how many, by which rule, why, and in which files
pnpm counts:for-later --of eslint/new-cap # one rule's, with each line
```

- **In `--json`** they're beside the rule's own, as `for-later/eslint/new-cap`, so the history has them by name. `lint-dailies` goes on counting every find.
- **The option goes by a function's name:** one of ours called `Then` is let by too.
- **The same four are in `src/codeSmells/bucket/bucketed.ts`,** and the list is compared with it. So a rule put in, or an option that lets more by, fails till
  `pnpm lists:today --raise lint-counts` with their approval.
- **A rule comes out** by taking it from `bucketed.ts`. Its finds go back over their rows, which then rise, by devalbo's words.

**`pnpm lint-dailies`** (`bin/lintDailies.ts`, slice-023b) is the daily's count by the same config, by folder: each rule bfg-mono-repo has on
that `pnpm check` didn't hold, its own eleven plugins' too, and the seven smells of size, at their own numbers and never in tests. It prints one JSON object, `dailyLintCountsSchema`, or with
`--json` the shape every checker has, and exits 0 whatever it counted; 2, with nothing on stdout, where oxlint couldn't run, or ran another number of
rules than the list has. A rule joins by its name in `src/lintCounts/dailyRules.ts`, under `DESIGN` or `LAYOUT`; its settings, if it has any, are in `bfgBase.ts` beside it.
An upgrade of oxlint with a new rule of bfg's categories fails a test until it's there, or left out with why.

## The approved lists

Nine `*.approved.json` at the root each let by what a check would refuse: `{ "note"?, "approvedBy": [approval, …], "rows": [{ …what it's for, "most"?, "approvedBy"? }] }`
(slice-047d). A row that lets by a thing, and no count, has no `most`. What a list has besides stays beside its rows: `forLater`, `measured`, `forGood`.
**The secrets scan's alone has another form,** since `dalbo secrets-scan` reads it in any repo: a new row's `approved` begins with who and when, the time given, as
`devalbo, 2026-12-29T04:36:55.685Z: "yes"`, and is held by those two as any other. With a day alone it's refused.

An approval is `{ "approver", "at", "asked", "words" }`: who, when in UTC, what they were asked or shown, and what they said. **One at noon exactly, from before
slice-047d, is one whose time wasn't kept:** the day is right, the hour is a stand-in, and the list's `note` says so.

**lists-held** (`node packages/lint/bin/listsHeld.ts [<root>]`, `pnpm check`'s `lists-held` task) holds each list to itself where the branch left `main`; on `main`, to
`origin/main`. A row that's new, or higher, fails without an approval of its own: one that list has never had, by its `at`, on any row or over the whole. A file that's
moved is a new row. So is an entry new in `forLater` or `forGood`, and what's `measured` changed, whose approval is `measuredApprovedBy`. **Each approved raise is printed with its words,** for whoever
reviews. Who may approve is in `dalbo/approvers.json`, read as it was at that commit, so no branch approves its own. It never says a list is good when it can't
compare: no `main`, a clone with part of its history, a list that's gone, one of no name it knows, or two rows of one name, each exits 2. **What it can't see:** whether the words are theirs.

```sh
pnpm lists:today                    # each list brought to what its check counts: rows lowered, those at none taken out, none raised
pnpm lists:today --raise naked-types --approver devalbo --at 2026-12-29T14:05:00.000Z --asked "<what>" --words "<theirs>" # that list's rows raised too, each with the approval
```

- **Where something would rise, that list is as it was,** what rises is named, and it exits 1; the other lists are lowered all the same. 2 is a check that couldn't look.
- **The time is when they said it.** None is implied.
- **Three rows are written by hand,** since each says why too, which only a person can: a new one of `switched-off-checks`, of `config-conventions` where there's a list, and of `coverage-exclusions`.
- **The secrets scan's rows are written and taken out by hand too:** each is by a match's hash, which its count doesn't say. `--raise` refuses that
  list, exit 2, and says how a new row's `approved` begins; and it refuses one whose check isn't at that root.
- `bin/ownLists.ts` has the three brought down by their own code; every other is brought by what its check prints with `--json` (`src/counts/today/`).

## Imports by name

**`pnpm imports:by-name`** (`bin/importsByName.ts`, slice-051) writes every import, re-export, `import()` and type's `import()` in a package's files that leaves its
folder, by `../` or into a subfolder by `./`, by its package's name for it: `#src/…`, `#tests/…`, `#shared-test/…` or `#bin/…`. It changes nothing else in a file but its format, a
second run writes none, and it names what has no such name, as a file of the root's. Where a file can't be read as TypeScript it writes nothing at all.

**`pnpm imports:by-name --settle`** is for a merge that's stopped, before any conflict is settled by hand. It writes the imports by name in all three versions git kept of each
`.ts` file in conflict, and merges those by git's own `merge-file`. What then agrees is written and added; what doesn't is marked in the file, not added, and named. It never picks a side. A file
that isn't as git's merge left it, since somebody has begun on it, is let be and named, so it can be run again.

**It can't start where a file it's run by is itself in conflict,** as one in `packages/lint/src/` or `packages/limits/src/` may be: Node says which. Settle that one by hand, `git add` it, and run it again.

**A rule finds where an import goes by `reachedFrom`, in `src/imports/reachedBy.ts`, and in no other way,** so one written by name is seen as one written by dots is: `folder-reach` and
`boundaries/entry-exported-in-tests` do. A file's package is the nearest `packages/<name>` over it.

## Over the whole repo

**doc-links** (`node packages/lint/bin/docLinks.ts [<root>]`, `pnpm check`'s `doc-links` task) fails where a link in one of
`main`'s docs goes to a file, a folder or a heading that isn't there, by [linkinator](https://github.com/JustinBeckwith/linkinator).
A file has to be on git's list too, by its name's own case, since a Mac's disk takes `readme.md` for `README.md` and GitHub doesn't.
It reads nothing on the web. It leaves out the archive, the plans, `main`'s old copy of the system of record, and `tests/` and
`fixtures/`, each with why in `LEFT_OUT`. It's never cached, since moving a file breaks the links to it, and takes under 2
seconds. A run that read no links, or not every doc, fails as not judged.

**closed-sets-spelled-once** (`node packages/lint/bin/closedSetsOnce.ts [<root>]`, `pnpm check`'s
`closed-sets-spelled-once` task) fails where a closed set, two or more words
or numbers in a union, a `z.enum`, a `z.literal`, a `z.union` of those or a list, is written out in full twice in the packages' `src/`, naming every place. Keep
one and take the others from it. Two sets that only happen to match are told apart by a comment above one:
`distinct set: <why>`. It found 18 the day it came in, and all were cleared before it joined the check (slice-023e1).

**one-way-to-home** (`node packages/lint/bin/homeFolder.ts [<root>]`; slice-031h2) fails where any code outside
`packages/shared-dalbo-folder`, a test's or a config's too, asks Node for the home folder (`homedir`) or writes a path with
`.dalbo` as a part of it. That package is the one way there, so nothing else can keep an account of who has which workers.
A path put together from pieces isn't seen, so that's for review.

**vitest-configs-by-preset** (`node packages/lint/bin/vitestConfigs.ts [<root>]`; slice-031h2) fails where the root's
`vitest.config.ts`, or a package's `vitest*.config.*`, isn't made by one of `dalbo-vitest-preset`'s functions that ask for
workers: `packageConfig` and its kin, `everyPackageConfig`, or `withWorkers` round settings of its own. Vitest's
`mergeConfig` round one of those is let by.

**config-by-convention** (`node packages/lint/bin/configConventions.ts [<root>]`, `pnpm check`'s `config-by-convention` task)
fails where a package is set up otherwise than the rest, and nobody has said why. It works in any pnpm workspace: what's one
repo's own is in its `config-conventions.json`, whose shape is `src/convention/conventions.contract.ts`.

| It refuses                                                                                                                                | By                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| a `tsconfig*.json` that sets otherwise what the shared file it extends sets, turns one of `strict`'s flags off, or extends something else | `tsconfigs`                              |
| a `tsconfig.json` whose `include` isn't every package's, or that has `exclude` or `files`                                                 | `include`, or null where they may differ |
| a `package.json` whose `imports` hasn't a name for each folder it has of those listed, `"#src/*.ts": "./src/*.ts"`, or has another        | `namedFolders`                           |
| a package without a task every package has, or that runs a shared one by another line                                                     | `sharedTasks`, each in `every` or `some` |
| a folder of tests in a package with no task that runs it, and a test by an ending no run reads                                            | `tests`, `testFilesEnd`                  |
| a package left out, by `notJudged`, or a task listed, that isn't there                                                                    | the file itself                          |

A package left out by `notJudged` has why, and the words that approve it, as a row of the list does.

Each but the names, the tests and the file itself can be let by, by a row of `config-conventions.approved.json` with why and an approval of
it. A row nothing needs any more is refused, so the list only goes down; `pnpm lists:today` takes such rows out, and
with `--raise config-conventions` and an approval makes the first list of a repo that has none. Its exits: 0 as it should be, 1 not, 2
when git or moon couldn't be asked.

- **With no `config-conventions.json`** packages are held to the `tsconfig.base.json` at the root, and the run says that tasks and
  tests weren't judged.
- **What each package runs is moon's to say,** by `moon query projects`: it runs none of them. Another runner is one more
  `TaskRunner`, held to the cases in `tests/unit/convention/taskRunners.test.ts`. A repo whose tasks are listed and that has
  no runner it reads is a stop.
- **Whatever changes whether a failure counts is in the line compared:** moon's `allowFailure`, `expectFailure`, `retryCount` and
  `runInCI`, and what the task sets in its environment. **Its `envFile` and `runFromWorkspaceRoot` aren't,** though either changes how
  it runs: a review sees those.
- **What it can't see:** a task's inputs, which rightly differ, so one cut short could let an old pass stand; and an option no
  shared file sets, but `strict`'s own flags.

**brand-names** (`node packages/lint/bin/brandNames.ts [<root>]`, `pnpm check`'s `brand-names` task) fails where a brand's
name is given to `defaultBranded` in two files of `packages/`, naming each place: two such files can't be loaded together, and nothing says
so till something loads both. A name is written out where it's given, so one that's a variable is refused too: a helper gives the schema, and
its callers write `defaultBranded("SliceName", textUpTo(500)).schema()`. **Two files is the line:** twice in one fails as it loads. `branded` and
`familyBranded` register nothing they'd clash with, and aren't looked at. A file that can't be read as TypeScript stops it (slice-047c).

## What every checker counted, kept

**Each checker of ours takes `--json`** (slice-023h) and prints what it counted in one shape, `checkResultSchema` in
`packages/brands`: what, where, how many, and whether its approved list has to have a row for it. The exit is what it is without;
2, with nothing on stdout, where it couldn't look. `src/checkers/checkers.ts` is the one list of them, by command, with those checks that run
a program of ours and count nothing, each with why. **A new checker goes in it,** or a test here fails; and each is run over one small
repo that has something for it to find (`tests/integration/checkers.test.ts`), so one that prints another shape fails too.

```sh
pnpm counts:keep <folder>                                # each checker's counts at this commit, as <folder>/<commit>/<checker>.json
pnpm counts:trend <folder>                               # each count over the commits kept, what rose last first
pnpm counts:trend <folder> --between <commit> <commit>   # what moved, and in which file or folder
```

- **`counts:keep`** runs them all at once, and writes when the last has ended. One kept already at that commit is left as it is. It exits 1, naming
  which and why, and keeps the rest, where one couldn't look, read what isn't committed, or passed though its counts and its approved list
  disagree (`src/counts/approved.ts` has how each list's rows are read). Name a folder outside the repo: one written in it is a file
  that isn't committed, to a checker run after.
- **`counts:trend`** exits 2, naming the file, where a kept one isn't of its shape, or for a commit with nothing kept. A checker that wasn't run at
  a commit is `not counted`, never none; and where its tool's version changed, it says so. The commits are in the order they were counted.
- What each does is in `tests/features/counts-trend.feature`, run on the real commands.

## A rule's tests

A rule's cases are ordinary tests, by `problemWith` (`tests/helpers/problemWith.ts`): a list the rule lets by and a list it
refuses, each case with its name and each find with its words, given to `it.each(named(CASES))`. It runs oxlint's own tester on the one
case, and gives what's wrong, or null. A case says `jsx: true` where its code has JSX and no `filename` says so, and `options` where the
rule takes them. oxlint's tester is never run outside a test (slice-057a).

## bfg's plugins, for the dailies

`oxlint.dailies.config.ts` turns these on, all at warn, and `pnpm lint-dailies` counts them by folder with the rest. Each is in
`src/plugins/`, but `immutable`, in `src/immutable/`. A rule that's added goes on the dailies' list too
(`src/lintCounts/dailyRules.ts`), or a test fails.

| Plugin         | What its rules count                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `boundaries`   | a relative path out of a package; a test taking by a path into `src/` what the package's entry exports; a file of `tests/` that only passes names on                                                                                                                                       |
| `closed-sets`  | a plain string or number in a schema, or under a name that's always a closed set, a place or a count; a pattern that only lists words; a `Set` of words with no type; a tag read by `Reflect.get`; `as const` with no why; zod's `.brand()` used bare                                      |
| `comments`     | a time typed as a plain number; a docblock saying what `null` or `undefined` means; a docblock between two imports                                                                                                                                                                         |
| `flow`         | an `await` inside an expression, or mixed with a choice; calls four deep; a bare `return;` in a function that returns a value anywhere, by how the code is written and not by its types, so a `switch` may return from every case (slice-023j, in place of `typescript/consistent-return`) |
| `immutable`    | `Object.assign` onto what's there; a field or list that isn't `readonly`; `z.infer` in place of `Inferred`                                                                                                                                                                                 |
| `named-shapes` | a return type written in place                                                                                                                                                                                                                                                             |
| `naming`       | a function whose name starts with a capital, and isn't a component                                                                                                                                                                                                                         |
| `parameters`   | a parameter with a default                                                                                                                                                                                                                                                                 |
| `processes`    | `node:child_process` anywhere but a `bin/`, dalbo's adapter for Node and the hold on a test's programs                                                                                                                                                                                     |
| `site-paths`   | a site's URL written as a root path; dalbo has no site, so it finds none                                                                                                                                                                                                                   |
| `unwritable`   | `no-throw`: a throw that's a refusal; `throw-fails-loudly`: each that says the world outside failed, a count and never an offence                                                                                                                                                          |

**A throw says why it's there, in the comment right above it,** and only two kinds pass `no-throw`:

```ts
// can't happen: the schema refuses it before this
throw new Error("no such kind");
// fails loudly: the disk is full
throw new Error(`couldn't write ${file}`);
```

What a `catch` caught may be thrown on as it is. A class of its own is counted whatever is above it, since it's named to be
caught, but for those under `loud` in the rule's options (`ownPlugins.ts`, beside the list), which only devalbo adds to: `StoreLocked`.

**`boundaries` reads the package's files,** so it's loaded from `bin/boundariesPlugin.ts`, which hands it the disk. It sees an import
by `#src/…` as it does one by `../src/…` (slice-051).
