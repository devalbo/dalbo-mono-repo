# dalbo-lint

Checks of dalbo's own, copied from bfg-mono-repo's at `7ce6e0de0`, then fitted: **code-smells** (slice-023a), which the lint
finds and a list judges, and two over the whole repo, **doc-links** and **closed-sets-spelled-once** (slice-023e).

**code-smells** (`node packages/lint/bin/codeSmells.ts`, `pnpm check`'s `code-smells` task) counts 23 smells in each
package's source and in its tests, and holds each count to its row in `code-smells.approved.json`, at the root. A count
past its row fails, naming each site. One under its row fails too, till the row is lowered, so the list only goes down.
Its exits: 0 as the list has it, 1 not, 2 when oxlint or git couldn't run.

| Smells                                                                                | What each is                                                                               |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `unknown`, `any`, `loose-shape`, `untyped-argument`                                   | a type left open, or an object type written in place on a parameter                        |
| `satisfies`, `cast`, `as-const`, `non-null`                                           | the compiler overridden, or nudged                                                         |
| `ts-suppression`, `lint-disable`                                                      | a comment that lets an error by                                                            |
| `mutable`                                                                             | a `@mutable` tag in source; in tests, a field or list with no `readonly`                   |
| `let`, `hand-narrowing`, `default-export`                                             | a `let`; `typeof x === "object"` or `"key" in x`; a default export no tool asks for        |
| `parent-import`, `deep-import`, `subfolder-import`, `folder-reach`, `stray-re-export` | an import out of its folder, which `#src/…` and `#tests/…` say instead; a hidden re-export |
| `no-aaa`, `aaa-crowded`                                                               | a test with no Arrange, Act or Assert, or one with no blank line before it                 |
| `near-file-cap`, `near-function-cap`                                                  | a file or function at 98% of its package's limit, or more                                  |

A plain `string` or `number` is `naked-types`', in `packages/limits`.

**The smells' list is never edited by hand, nor merged by hand:** merge `main` in, then run it again.

```sh
node packages/lint/bin/codeSmells.ts --today                                      # rows lowered, and those at none taken out
node packages/lint/bin/codeSmells.ts --today --raise --approved-by "<their words>" # rows raised too, each with devalbo's words
```

`--today` by itself never raises a row: where one would rise it changes nothing, names it, and exits 1.

**The dailies' part** (`node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]`) prints one JSON object: where the
smells stand, what each land on `main` since did to them, each row raised, and where a small change would help. Its
`line` is the day's one line. What the code did and what a change to the rules did are told apart, never netted; a land
that did both is flagged. It reads the lists as they were landed, from git, and runs no lint. **What it can't tell:** what
moved inside a count that stayed the same, and which site it was.

The rules are in `src/codeSmells/rules/`, one a smell, and are run by oxlint through `src/codeSmells/oxlint.json` and
`bin/smellsPlugin.ts`, where alone a rule's reads touch the disk. Everything else that's read, git, files and what oxlint
prints, comes through `bin/` too, so the unit tests need none of it. `src/immutable/` is bfg's plugin on writing in place,
whose `readonly` rule `mutable` runs in tests.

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
