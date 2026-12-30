# Getting started, from the tech side

What a clanker learns before it changes code here: the libraries as their own docs have them, and the repo's
technical rules, so it writes against both from the first line rather than finding them through a review or a
failed check (devalbo, 2026-12-14: "if we need to add info about WHAT a clanker should know before they work on this
project (e.g. different library LLM files or skills), that info should go into process about getting started from tech
perspective"; cl-vk7's msg 94). By kind of work, never by clanker ([processes](README.md)). **By hand;** nothing in
dalbo holds it yet.

It comes after [AGENTS.md](../../../AGENTS.md)'s "At the start of work" (your soul, `DALBO_CLANKER`, the conduct, the
slice's plan), and before the builder's alignment with the code at hand
([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2.1), which it feeds: a builder
that hasn't read a library's docs can't say how it stands to code written against it.

**Why it's a process, not advice:** each rule below was learned the hard way, by a clanker building
(devalbo, 2026-12-14, of slice-013a's part 4: "read optique docs and leverage good branding and zod schemas rather
than come up with shitty workarounds", "don't be node specific... want to be able to run in browsers", "do research or
look at docs if that's warranted and DON'T BE LAZY!", "no basic strings... use branding!"). A workaround written
because the library's way wasn't looked up is a finding against the work, and the review asks which doc was read.

## 1. Each library, from its own docs

Before writing against a library, read what it ships for agents, then its docs, then how this repo already uses it.
Never a workaround first.

**A reviewer does the same, before reviewing code that uses a library, and before writing a test around it** (devalbo, 2026-12-29: "i think if a reviewer is reviewing a
code that leverages a library, it should get an understanding of that library before it starts reviewing and certainly before poking around testing").
The review says what was read, and at which version.

1. **The version installed,** from the package's `package.json` (`packages/dalbo/package.json`), never from memory: an
   agent's knowledge of a library is of some other version.
2. **Its files for agents,** where it ships them: a skill in the package (`node_modules/<package>/skills/*/SKILL.md`),
   an `llms.txt` on its docs site. Read whole, before the first line.
3. **Its docs site,** for what those don't cover: the guide, the API, the cookbook, the changelog since the version an
   agent might remember.
4. **How this repo uses it,** a search of `packages/` for its imports: the helpers already made over it, which a new
   use goes through.
5. **What you found goes in the table below,** the first time anyone looks, so the next one starts there.

| Library (version, `packages/dalbo`)                                                             | Its files for agents                                                                                                                                     | Read before                               | Here, through                                                       |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------- |
| `@optique/core` 1.4.0                                                                           | `packages/dalbo/node_modules/@optique/core/skills/optique/SKILL.md`; `https://optique.dev/llms.txt`, its docs as Markdown                                | any command's options or parser           | `src/cli/args.ts`                                                   |
| `zod` 4.6.7                                                                                     | not yet looked                                                                                                                                           | any value read, any schema                | `value(schema, metavar, placeholder)`, `src/cli/args.ts`; the kinds |
| `@evolu/common`, `@evolu/nodejs`                                                                | not yet looked                                                                                                                                           | Evolu's store                             | `packages/store-evolu/src/` alone                                   |
| `drizzle-orm`, `drizzle-kit`                                                                    | not yet looked                                                                                                                                           | SQLite's schema or a migration            | SQLite's store; `pnpm exec drizzle-kit generate`                    |
| `quickpickle` 1.12.0                                                                            | not yet looked                                                                                                                                           | a feature file or its steps               | `docs/dalbo/features/`; the steps under `tests/`                    |
| `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` 10.2.0 (slice-069a, from its landing) | its `docs/` at `v10.2.0` on GitHub; its page of the faults it makes leaves out two that its code has: a call taken out, and one bit operator for another | planting faults, or changing its settings | `stryker.config.json`; [planted faults](../planted-faults.md)       |
| `dalbo-brands` (this repo's)                                                                    | `packages/brands/README.md`                                                                                                                              | any string in a signature                 | `defaultBranded`, `shownWords`                                      |

**What Optique's say, as cl-vk7 needed it:** "Compose parsers with `object()`, `tuple()`, `seq()`, `or()`, `merge()`, and
modifiers"; options every command shares are `merge(shared, own)` (its cookbook, "Shared options across
subcommands"); "absent means" is `withDefault(p, value)`. And `@optique/zod` does what `value(…)` does here; it isn't a
dependency, and adding it is asked first (AGENTS.md).

## 2. The repo's technical rules

Each held by a check or a review; read before the first change, not found by it.

**In zsh, a command held in a variable isn't split** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 5): `$cmd` runs as one word, so each option is
written as its own word (or the command written out), and each line of its output read against what's claimed of it.

**Every rule the checks hold, in words, is [the style guide](../style-guide.md):** the lint's categories and the rules
set beyond them, the fences by folder, the types, the format and the commits. What's below is what matters most.

- **Every string branded** (devalbo, 2026-12-05): `dalbo-brands`' `defaultBranded` and `shownWords`; the kinds' brands
  in `packages/facts/src/kinds/brands.ts`; the CLI's in `src/cli/words.ts` (`CliWord`, `Usage`; slice-013a's, part 4). A plain `string` in a
  signature is a brand not yet made. Tests too.
- **Zod for every value read,** through `value(schema, metavar, placeholder)`, so an option reads into a branded value,
  never a string checked by hand.
- **Browser-ready** (devalbo, 2026-12-12): `node:*` only in `src/adapters/` and Node's stores, `@evolu/*` only in
  `packages/store-evolu/src/`; Web Crypto (`crypto.subtle`, `crypto.randomUUID`), `TextEncoder` and string paths in the
  core, async throughout. A core module mustn't reach `node:*` through what it imports, either. Some of
  `src/commands/` still do, from before (backlog item 86).
- **What the lint refuses** (`oxlint.config.ts`, run by `pnpm check`): `any`, a non-null `!`, and type assertions
  (`typescript/consistent-type-assertions`); and no rule is disabled in the code.
- **The sizes held to,** each written once in `packages/limits` and checked by `pnpm check` (slice-017; the
  [style guide](../style-guide.md), 1):
  - **50 lines a function, 300 a file:** read by the lint from `packages/limits`. **Past 30 and 200 it's counted,** and
    `lint-counts` refuses one more than its row in `lint-counts.approved.json` (slice-023b1).
  - **12 entries a folder, files and folders both:** the `sizes` task, a ratchet. The nine folders over it when it came in
    are listed in `folder-sizes.approved.json` and may only shrink, a shrink lowering the row in the same commit; a folder
    at twelve is split before it's added to, and said in the plan.
  - **A package's own limit,** in its `package.json`'s `"limits"`: stricter is free; looser needs devalbo's row in
    `limits.approved.json`, held by the `limits` task.
- **Coverage 100%, from `tests/unit/` alone;** a file left out needs devalbo's approval
  (`coverage-exclusions.approved.json`).
- **Tests never run real git,** but for one suite, `packages/version-control-git/tests/` (slice-066, from its landing); integration tests run the binary with `TEST_DALBO_STORE_DIR` set.
- **No dependency added or upgraded without asking,** its exact version named; each slice lists what's out of date
  (`pnpm outdated -r`). **Whoever approves one looks at how old each package is that the lock file gained,** what it brings with it too, and one
  less than a week old is put a release back, or said and asked about: a bad release is often found in its first days. Six of slice-069a's 155 were 1 to 6 days
  old, and only a reviewer who thought to look saw it (cl-rp1/1058). By hand till backlog item 440.
- **The archive is read, never changed** (`archive/`), and the formatter never runs over `tests/fixtures/`.

## 3. Said, before the first change

In the builder's alignment ([planning](planning.md) 2.1, "Capability" and "Understanding"), or the first lines of a
message where there's no plan: each library the work touches, with the version and the docs read; and each rule of 2
the work comes near. A doc not read is said, not skipped.

## Kept current

**Each slice keeps this page,** as its other docs (AGENTS.md, 2026-12-14: "A slice's docs are its own work"): a
library added or upgraded changes its row; a rule learned changes 2. The table's "not yet looked" rows are filled by
whoever looks first. [`llms.txt`](../../../llms.txt) on `main` is the repo's own file for agents that crawl it (backlog
item 85).
