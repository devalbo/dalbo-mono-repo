# dalbo-limits

The style guide's size limits, typed once (slice-017), from bfg-mono-repo's `@brute-force-games/limits` and its
tooling's folder-sizes and limits-approved checks at `7ce6e0d`, cut to the three the style guide names, as `LIMITS`:

| Limit           | Most | Held by                                                       |
| --------------- | ---- | ------------------------------------------------------------- |
| `fileLines`     | 300  | the lint, `max-lines` (`oxlint.config.ts` reads it from here) |
| `functionLines` | 50   | the lint, `max-lines-per-function`                            |
| `folderEntries` | 12   | folder-sizes, `pnpm check`'s `sizes` task, a ratchet (below)  |

**Each check here takes `--json`** (slice-023h), and prints what it counted as every checker of ours does: `packages/lint/README.md`.

A package may set its own value for a limit in its `package.json`, with why:

```json
"limits": { "fileLines": { "most": 400, "why": "the generated schema table is one file" } }
```

Every check then judges that package by its own value (`limitsWith(overridesOf(packageJson))`). A stricter value needs
nothing; a looser one must be in `limits.approved.json` at the root, with devalbo's approval, or the `limits` task refuses
it (`node packages/limits/bin/limitsApproved.ts`). Each package's limit is listed once there: two rows for one are
refused, naming both.

**folder-sizes** (`node packages/limits/bin/folderSizes.ts`) counts the entries, files and folders, of each folder
under a package's `src/` and `tests/`, from the files git lists (tracked, or untracked and not ignored). The root,
fixtures' packages and `archive/` aren't counted. `folder-sizes.approved.json` lists each folder past 12 when the check
came in, at its count then: a listed folder may shrink, never grow, and a shrink is kept, since one below its row fails
until the row is lowered to it; a folder not listed may never pass its limit; and a listed one back within it fails until
its row is taken off. The check never writes the list: the commit that shrinks a folder lowers its row, by `pnpm lists:today`. Each folder
is listed once: a list with two rows for one folder is refused whole, naming it and both counts.

**package-rules** (`node packages/limits/bin/packageRules.ts`, slice-031b) holds each package.json to its package's row in
`PACKAGE_RULES` (`src/packageRules/rules.ts`): its folder, and the packages of this repo in its `dependencies`, no more
and no fewer, so one store can't come to depend on another, or on `dalbo`. In `devDependencies` only
`dalbo-vitest-preset` may be there. A package with no row fails, and so does a row with no package. The row's `node`,
whether its `src/` may use `node:*`, is for the lint. It refuses three
more things (slice-023e): a library at two versions, the root's `package.json` read too; one of our packages by anything but
`workspace:*`; and a ring in `uses`, where packages need each other in a circle.

**part-rules** (`node packages/limits/bin/partRules.ts`, slice-063) holds each part of `dalbo`, a folder till it's a package, to the
packages its row of `PART_TABLE` has (`src/partRules/parts.contract.ts`). A store's package is for `adapters` alone; everything else
reaches a store by `dalbo-store-interface`. A file is in the row with the longest folder that holds it, and one in no row fails.
No list lets a use by (slice-062c took slice-063's away, once it was empty): what the table doesn't allow fails. An import by a name that's worked out is refused but in a file `mayWorkOut` names, and one by a path out of its
package anywhere. **What it doesn't see:**

- a file that imports from a store's package and exports it again by its own name, which `code-smells` counts as `stray-re-export`;
- one part's use of another;
- a file started by its path, as a `Worker`'s, and a path to a store's folder that no import has;
- a package's tests, what they share, and vitest's config files, each by its name; any other file beside its folders is in no row, and fails;
- a type named in a JavaScript file's `/** @type {import(…)} */`, which nothing here reads.

A `/// <reference …>` is seen, though it's a comment. **`node:module` is refused but for the compile cache's two names,** since the rest
of it loads by a name nobody can follow; one more is let by in `LOADS_NOTHING`, in `partRulesPlugin.ts`. A store's package under another name is `package-rules`' to refuse, or
`config-by-convention`'s where it's a `#` name.

**store-named** (slice-062e) is `part-rules`' other rule, run with it and said in the same report: no code in `packages/dalbo/src` or
`packages/dalbo/bin` asks which store it has. It finds a store's name as a value or a type, or as a key; `JSONL_FS`; the ports that open a store; and
the names that ask where the JSON store's root is, each where it's only imported too. A name in a longer text is let be. `STORE_NAMED_TABLE`
(`src/partRules/storeNamed.contract.ts`) has each file or folder that may, with why and till when, and a row that lets nothing by fails.
**What it doesn't see:** code that asks how many stores there are, as `stores.length === 1`, and a name put together from parts. Reviews hold those.

**subject-uses** (`pnpm subject-uses`, slice-049c) counts what dalbo's parts use of each other. Each part is to be a package, and may use the
ground and the words alone; the ground may use the words, and the program uses them all (`MAY_USE`, in
`src/partRules/subjects/subjects.contract.ts`). What's counted is the files of one part that another uses and may not, each once a pair, and
`subject-uses.approved.json` has a row a pair, which only goes down: `pnpm lists:today` lowers it. `pnpm subject-uses --of <part>` lists each
such import of a part's, by the file it uses: read it before a part is taken out.

- **Whose a file is, is in `HOLDS`** (`src/partRules/subjects/holds.ts`): a folder, or a file by itself where the folder is mixed, the longest
  path first. A new file that no path holds is refused, and so is a path that holds no file; a reviewer's yes is enough for a line there. What
  two parts need is the ground's. The program's own are in `PROGRAMS`, in the contract, and are devalbo's to approve, since what it uses is
  never counted.
- **A file that gives on what its part may not use is refused, and has no row,** by an export from it or by an import and then an export:
  whoever took it from there would be counted as using the wrong part.
- **While a file is nobody's, or gives such a thing on, nothing is counted,** so that `lists:today` lowers no row by what it can't see.
- **Where a file that other parts use is split, keep what they use in one half.** Split between both, the count goes up by one, and is asked
  for as any rise is.
- **What it doesn't see:** `new URL("…", import.meta.url)`, `import.meta.resolve`, `declare module`, a path that's joined, and a thing given
  on under a new name (`export const a = b`, `export default b`). An import by a name that's worked out is `part-rules`' to refuse. Tests, and
  `shared-test/`, aren't looked at: they go with what they test.

**starts-git** (`node packages/limits/bin/startsGit.ts`, slice-066) lets only `packages/version-control-git` start git or know it by name:
everything else asks what's committed through `dalbo-version-control`. In each package's `src/`, `bin/` and `shared-test/`, its configs, the
root's, and dalbo's `tests/tags/` and `tests/stress/`, it refuses git's name as a text, or a path that ends in it; `git` as a key; a name of
git's own files; a shell, or what could be one; and git's package, by its name or its files, however it's reached. The files in
`PUTS_TOGETHER` (`src/startsGit/startsGit.contract.ts`), one a package, take git's package, and never give it on. `starts-git.approved.json` lists the files
that have some for good, with why, each at a count that only goes down: since slice-066a there are no others. **What it doesn't see:**

- a name put together from pieces, or a line cut into words, as `"git log -1".split(" ")`;
- a shell by a name it hasn't got, or by none, as `spawn(process.env.SHELL, ["-c", line])`: it has `sh`, `bash`, `zsh`, `dash`, `ksh`, `fish` and `pwsh`;
- a line given whole to another program that cuts it up, as `spawn("env", ["-S", "git log -1"])`;
- `process.getBuiltinModule("node:child_process").execSync(line)`;
- git's package given on under a new name by one of the files in `PUTS_TOGETHER`, as `export const history = gitHistory`, or `export default gitHistory`;
- a test that starts real git, which only `packages/version-control-git`'s suite may: the others under `tests/` have git's name for a
  stand-in, so that's held by review;
- what isn't TypeScript, and TypeScript under `docs/`.

**naked-types** (`node packages/limits/bin/nakedTypes.ts`, slice-038b) refuses a `string` or `number` written as a type, in
each package's TypeScript and the root's, by file, line and column: it's given a brand (`packages/brands`). `number` as a list's index alone, `X[number]`, is let by.
`naked-types.approved.json` lists each file that had some when the check came in, at its count, which only goes down; a file
that has to have them is in `forGood` too, with why. A file that's moved is a new row, which needs an approval as any does (`lists-held`). The
finding is a lint plugin of our own, `src/nakedTypes/nakedTypesPlugin.ts`, run by itself with the `oxlint.json` beside it, and what it
prints is judged in `src/nakedTypes/`. A file that doesn't parse, or fewer files read than git lists, each fails; a comment
that turns the lint off is switched-off-checks'. **What it doesn't see:**

- a type nobody wrote, as a function that gives `` `${writer}/${n}` `` with no result written, which is a plain string;
- a plain type under another name, where it's used: it's found where it's named;
- `typeof Number` alone, which is a function's type;
- in a listed file, one taken out and another put in;
- TypeScript in a folder at the root beside `packages/`, as `scripts/a.ts`: there's none today, and the root's own files are read;
- `String` by another way in, as `globalThis.String` or `ReturnType<typeof String.raw>`.

**switched-off-checks** (`node packages/limits/bin/switchedOff.ts`, slice-040) refuses a check switched off in the code, in
each package's code and the root's, by file and line, but where `switched-off-checks.approved.json` has a row for it:

| Kind                | What's found                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `lint-rule-hidden`  | a comment that hides a lint rule, `oxlint-disable` or `eslint-disable`, each form, a row a rule |
| `type-error-hidden` | `@ts-expect-error`; in a test it needs no row, and is counted: it shows that a type is refused  |
| `coverage-hidden`   | coverage's comments, by any of its tools' names                                                 |
| `format-hidden`     | `oxfmt-ignore`, `prettier-ignore`                                                               |
| `lint-rule-off`     | a rule turned off in an oxlint config of ours, which the config's text has to name              |

A row gives its kind, what it switches off, its file, how many, why, and devalbo's words; it's listed once, and its count
only goes down. **No row allows** `@ts-ignore`, `@ts-nocheck`, or a disable comment that names no rule; nor `correctness`,
`suspicious` or `pedantic` below `error` in `oxlint.config.ts`. Each comment is read as its own tool reads it
(`src/switchedOff/found.ts`), so one the tool takes no notice of isn't found. Coverage obeys its `start` in a string too, so
a test makes its sample with `tests/helpers/coverageComment.ts`. The last line says how many of each kind.

**What a function is given, it can't change** (slice-040a): the lint refuses a parameter whose type can be changed, and a
plain `Map` or `Set` as a type anywhere, in favour of `ReadonlyMap` and `ReadonlySet`. `src/lint/readonlyTypes.ts` has both
rules' settings, what of a library's or JavaScript's own is let by, and the sections of the code still to be cleared of each, a
folder a line. **To clear one, take its line out,** put right what the lint then says, and lower its row's count in
`switched-off-checks.approved.json` by one. A schema's type is `Inferred<typeof schema>`, readonly all the way down. A function
that filled what it was given returns the new value; a `Map` kept in memory stays inside a function that gives out what changes
it. **What the lint can't see:** a field of a mapped type, as `Record`'s or `z.output`'s of an object, and a `Map` taken from a
value, by `typeof` or `ReturnType`.

**commit-messages** (`node packages/limits/bin/commitMessages.ts`, slice-023g) refuses a commit on this branch whose message
has any line after its subject, a trailer or a merge's `# Conflicts:` among them, or is empty. It's for what got past the
`commit-msg` hook, and holds the body alone: the subject's form is the hook's. It reads each commit `HEAD` has and
`refs/heads/main` hasn't, merges too; on `main` itself, those `origin/main` hasn't, and none with no `origin/main`. It exits 2,
never passing, where git can't say: no `main`, or a clone without its whole history. A message refused is put right by making
the commits again, which changes their hashes, so that's the maintainer's.

The judging is pure, in `src/`, and the unit tests reach it with their own files and paths; `bin/` alone reads the disk
and asks version control which files there are (`bin/nodePorts.ts`), a name outside ASCII too (slices 024 and 066a). Which system answers is `bin/versions.ts`'s to say. The package has no `node:*` in `src/`, as dalbo's core hasn't.
