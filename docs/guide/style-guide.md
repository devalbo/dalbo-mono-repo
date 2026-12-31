# The style guide: what the checks hold, said in words

Every rule a check refuses code for, written here, so a clanker knows it before writing rather than from the refusal
(devalbo, 2026-12-14: "if we have linting rules in place, there should be a style guide that documents them so clankers
aren't surprised"). Read with [getting started, from the tech side](processes/getting-started.md), before a first
change. Read from the configs on `main` at `be25bc9`: `.oxlintrc.json` (`oxlint.config.ts` from slice-017),
`lint-counts.approved.json` (slice-023b1), `tsconfig.base.json`, `.oxfmtrc.json`, `.commitlintrc.json` and `.moon/tasks/checks.yml`; and
from slice-017, `packages/limits`, `folder-sizes.approved.json` and `limits.approved.json`.

**Kept with the configs:** a slice that changes a config changes this page in the same commit, as its other docs
(AGENTS.md: "A slice's docs are its own work"). A rule here that no config holds says so, and where it does come from.

## Why: the principles behind the rules

What the rules are for, so a case no rule names is decided the same way (devalbo, 2026-12-14: "include principles as
well for motivations of style decisions... hopefully it's consistent with the zen of python"). Each is set beside the
[Zen of Python](https://peps.python.org/pep-0020/) (Tim Peters, PEP 20) where a line of it says the same, and against
it where it doesn't. Most agree; three tensions are said at the end, not hidden.

1. **Say what you mean, in the types.** Every string branded, no `as`, no `!`, no `any`, a condition a boolean: a
   value's meaning is in its type, not in the reader's head. _"Explicit is better than implicit."_
2. **A mistake stops at the edge, loudly.** Values read are parsed by zod at the boundary, never trusted and cast
   inside; `strict-boolean-expressions`, `no-unsafe-*`, `noUncheckedIndexedAccess` refuse the quiet wrong answer.
   **`.parse()` throws, so it's never used on what somebody
   typed, nor inside a codec or a transform** (devalbo, 2026-12-23: "why the hell didn't you follow the coding guidelines
   about .parse()"; the software principles, 4: a refusal never throws). There the schemas are joined, by `.pipe` or a
   codec's own output schema, and the edge asks with `safeParse` and refuses with its code. `.parse()` is for our own
   literals, and for a value we've just built, where a failure is our bug.
   _"Errors should never pass silently. Unless explicitly silenced."_ Here, silencing is a config change asked of
   devalbo, never a comment in the code.
3. **Small enough to read whole.** 50 lines a function and 300 a file, twelve entries a folder, the smells' tighter
   aims: a reader holds a unit in mind at once, and a folder's names say what's in it. _"Flat is better than nested"_
   (`max-depth`, `max-nested-callbacks`, `no-else-return`, `no-lonely-if`) and _"Sparse is better than dense."_
4. **One way, the one already here.** The formatter at its defaults, a helper used rather than a second written,
   unicorn's `prefer-*` choosing one spelling of a thing, a library's own way before a workaround
   ([getting started](processes/getting-started.md) 1). _"There should be one-- and preferably only one --obvious way
   to do it."_
5. **Readable by whoever comes later,** a person or a clanker: names that define ([principles: names
   define](principles.md#names-define-and-names-are-shared)), no `TODO` left in code (the backlog holds it), comments
   above, not inline. _"Readability counts."_
6. **Hard to test is a design fault** ([principles](principles.md#hard-to-test-is-a-design-fault-rewrite-it)):
   pure cores over ports, Node and Evolu behind their fences, so the core runs in a browser and a test needs no disk,
   network or git. _"If the implementation is hard to explain, it's a bad idea."_
7. **A change changes only what it says** ([principles](principles.md#a-change-changes-only-what-it-says)): a commit's
   subject is the whole of it, no body; a rule turned off in the code is a change the subject doesn't say, so it's
   refused. _"Simple is better than complex."_
8. **Written down, not remembered.** Every rule here traced to the config that holds it, or said to be held by hand;
   a limit set by a tool's default is still written here (backlog item 87). _"In the face of ambiguity, refuse the
   temptation to guess."_

**Where it pulls against the Zen, said:**

- _"Practicality beats purity"_ **has its place: the spike** (devalbo, 2026-12-14: "spikes are for the practicality over
  purity thing"). A [spike](concepts.md#slice) is a slice to find something out, whose code runs to show it and never
  lands as it is: there, the quick way is fine (a cast, a plain string, a workaround, a rule off), since what it finds is
  the point, not the code. **A spike needn't pass the checks; anything folded into `main` must** (devalbo, 2026-12-14: "spikes don't have to pass checks, but anything folded into main will"). Basic discoveries are made in forks, branches off `main`, a spike or wherever, each set of them from
  one clean, shared starting point, so they converge with least effort ([concepts: spike](concepts.md#slice)). What's worth keeping comes in later through slices of its own, held to every rule here. In
  code that lands, purity wins at the line, and a rule that's wrong for this code is changed in the config for all of
  it, asked and recorded, never waived in one place.
- _"Now is better than never"_, against "read the library's docs first". The docs win: a workaround written now is a
  finding later (devalbo, 2026-12-14: "do research or look at docs if that's warranted and DON'T BE LAZY!").
- _"Beautiful is better than ugly"_ the rules don't hold, and can't: the formatter settles layout so that taste is
  spent on names and shapes, which a review reads.

## How it's run

`pnpm check` runs, through moon, every check whose row in `packages/vitest-preset/src/daily/checkList.contract.ts` says so, and passes only if all do. The lint is `oxlint --type-aware -c oxlint.config.ts .` (oxlint 1.98.0, with
`oxlint-tsgolint` 7.1.2000 for the type-aware rules, which reads deprecations too), so rules that need types (`strict-boolean-expressions`,
`no-unsafe-*`) hold. `docs/` and `archive/` aren't linted. **Tests are linted as code is,** every limit included: a `describe` is a
function, so one over 50 lines is refused, and a test file is split into `describe`s by subject (cl-vk7's msg 99).

**A check is added in two places, and a test holds them to each other** (slices 038a, 047a): its row in that list, which says what it's for and when it runs, and its task in moon's files. Then `pnpm dev-checks:write`, and the diff of `dev-checks.json` is read in review: a package gone from a check
is asked about by name. In code a check is named by `devCheck("…")`. Moon's files are written in the forms `moonForms.ts`
lists; a new one is added there once what it does to a check has been looked at.

**A checker of ours takes `--json`,** and prints what it counted in the one shape (slice-023h). A new one goes in `packages/lint/src/checkers/checkers.ts`, and a check that isn't there fails `lint`'s unit tests.

**A test over a limit is split, never squeezed** (devalbo, 2026-12-20, to cl-vk7, given in its msg 212: "add extra
file/test cases rather than try to avoid max line limits when dealing with tests!"): a new case gets its own `it`, and a
file over 300 lines is split by subject into files of its own (or into a subfolder by subject, where its folder is
full), never a case folded into another test, comments shortened or lines packed to fit.

**A check's cache is keyed on the dependencies** (devalbo, 2026-12-20, through cl-ops1's msg 180: "locking
dependencies is good as a rule"): every task's inputs name `/pnpm-lock.yaml`, so a dependency's change, an install's or
a bump's, runs every check again rather than passing from a cache of the old versions (slice-027, which found a
TypeScript bump passing in 1.8 s from cache). A new task names it too.

## 1. The lint (`oxlint.config.ts`), and the sizes

**Three of oxlint's categories, as errors:** `correctness` (111 rules here), `suspicious` (44) and `pedantic` (107), counted by `npx oxlint --rules` with this config, 2026-12-14.
Each is oxlint's own list for the version installed; `npx oxlint --rules` lists them, each enabled one marked. An
upgrade of oxlint can change the lists and their defaults, so it's read again at each one.

**The pedantic rules most often met,** as cl-vk7 and cl-rv1 met them building:

- **Sizes, written once and checked** (slice-017; backlog item 87). The limits are typed in `packages/limits`
  (`LIMITS`): **300 lines a file and 50 a function**, which the lint reads (`max-lines`, `max-lines-per-function`), and
  **12 entries a folder**, files and folders both, in a package's `src/` or `tests/`, which the `sizes` task holds. A
  package may set its own in its `package.json`'s `"limits"`, each `{ "most", "why" }`; a stricter one is free, and a
  looser one needs a row in `limits.approved.json` with devalbo's words, held by the `limits` task, one row a package's limit. The other three size
  rules `pedantic` holds are written in `oxlint.config.ts` at the values it held them by: `max-classes-per-file` 1,
  `max-depth` 3, `max-nested-callbacks` 10. A file near 300 is split by subject before it's added to. **Never squeezed to fit** (devalbo, 2026-12-16, of a
  test's assertion cut to keep its file at 300: "shortening an assertion to cheat line count limits?!?!?!"): no check
  shortened or loosened, no comment dropped or trimmed, no branch folded to come in under a limit; the file is split.
- **The folder limit is a ratchet** (devalbo, 2026-12-15: "Ratchet, as bfg (Recommended)"): `folder-sizes.approved.json`
  lists each folder that was over 12 when the check came in, at its count then, nine in `packages/dalbo`. A listed
  folder may shrink, never grow, and a shrink is kept: one below its row fails until the commit that shrank it lowers the
  row to its count (devalbo, 2026-12-15: "Yes, in slice-017 now"); a folder not listed may never pass 12; and a listed
  one back within it fails until its row is taken off. Each folder is listed once; a list naming one twice is refused. Over it, a folder is grouped into folders by subject, said in the plan. `archive/` and fixtures'
  packages aren't counted. Run alone: `node packages/limits/bin/folderSizes.ts`.
- **Types, strictly:** `typescript/strict-boolean-expressions` (a condition is a boolean, never a string or number taken
  as one), `no-unsafe-argument`, `-assignment`, `-call`, `-member-access`, `-return` (nothing typed `any` passes
  through), `switch-exhaustiveness-check` (every case of a union), `restrict-plus-operands`, `prefer-nullish-coalescing`,
  `no-misused-promises`, `no-confusing-void-expression`, `require-await` and `return-await`, `only-throw-error`,
  `ban-ts-comment` (no `@ts-ignore`), `no-deprecated`.
- **Plain JavaScript:** `eqeqeq`, `no-else-return`, `no-negated-condition`, `no-lonely-if`, `no-inline-comments`,
  `no-warning-comments` (no `TODO` or `FIXME` left in code: the work goes to the backlog), `require-unicode-regexp`
  (every regex with `u` or `v`), `radix`, `array-callback-return`, `no-fallthrough`.
- **unicorn's:** `prefer-at`, `prefer-string-slice`, `prefer-string-replace-all`, `prefer-regexp-test`,
  `prefer-array-some`, `prefer-top-level-await`, `explicit-length-check`, `no-useless-undefined`,
  `no-array-callback-reference` (a callback written out, never a bare function passed to `map`), `prefer-type-error`,
  `prefer-single-call` (two `push`es in a row are one call with both), `prefer-native-coercion-functions` (a callback
  that only coerces, as `(n) => String(n)`, is refused).
- **Where two pull against each other,** the way out, as met building (cl-vk7's msg 99, slice-013a):
  `prefer-native-coercion-functions` wants `String` passed bare, and `no-array-callback-reference` refuses a bare
  function passed to `map`; write the method instead, `.map((count) => count.toString())`.
- **From `suspicious`:** `unicorn/consistent-function-scoping`, a helper that captures nothing from where it's written
  (inside a function, a `describe` or an `it`) goes to the file's top level.
- And `oxc/branches-sharing-code`: an `if`'s branches that start or end alike are written once.

**Set here, beyond the categories:**

| Rule                                         | Holds                                                                                                           |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `typescript/no-explicit-any`                 | no `any`                                                                                                        |
| `typescript/no-non-null-assertion`           | no `!` after a value; narrow it instead                                                                         |
| `typescript/no-unnecessary-condition`        | no check the types already settle                                                                               |
| `typescript/consistent-type-assertions`      | `"assertionStyle": "never"`: no `as`, no `<T>x`; a value is parsed (zod) or narrowed                            |
| `typescript/prefer-readonly-parameter-types` | error, but in the sections still to be cleared (`packages/limits/src/lint/readonlyTypes.ts`), one cleared a day |
| `typescript/no-restricted-types`             | `Map` and `Set` aren't written as types, but in the same file's sections                                        |

**Fences, by folder** (`no-restricted-imports` and `no-restricted-properties`, each refusal saying why):

- **`@evolu/*`** only in `packages/store-evolu/src/` (slice-003a2a, Design 8; a package of its own since slice-031b).
- **`node:sqlite`** only in `packages/store-sqlite/src/sqliteFile.ts`: SQLite is opened one way, by `openedSqlite`, so no file is met before its wait is set (slice-033, Design 1).
- **`node:*`** nowhere in `dalbo-facts` or `dalbo-store-json`. In `dalbo-store-interface`, nowhere (slice-062a). In `dalbo-store-sqlite`, only `sqliteFile.ts`, `sqliteStore.ts`, `nodeLock.ts` and `keeping/`'s; in `dalbo-store-evolu`, only five files of `src/node/` (the fifth from slice-062b); in `packages/dalbo/src/facts/`, only six of `layout/`'s and `migrating/readOld.ts`: each named in the config. Elsewhere in dalbo's
  `src/` it isn't refused by the lint yet, though the rule is the same: `node:*` only in `src/adapters/` and Node's
  stores (AGENTS.md; backlog item 86).
- **What `dalbo` asks of a store is in `packages/store-interface`,** which names none. A store's own package gives it, and `adapters` alone puts the two together (slice-062a). All three stores give it (from slice-062c).
- **`v1/`** imported only by the migration that rebuilds a version-1 store (slice-003a2a, chosen 11).
- **`createdAt`, `updatedAt`** never read outside `packages/store-evolu/src/`: dalbo reads a row's `atTime` (slice-003a2a, G1).
- **A package is imported by its name, never by its folder,** and what tests share (`…/shared-test`, `dalbo-vitest-preset`) never from a `src/` or a `bin/` (slice-031b). Which package may use which is `packages/limits/src/packageRules/rules.ts`, held by `:package-rules`.
- **A part of `dalbo` uses the packages its row in `PART_TABLE` has; a store is reached by `dalbo-store-interface`** (slice-063): held by `part-rules`.
- **No part of `dalbo` uses another's code more than it does now** (slice-049c): held by `subject-uses`, by pair. A new file has its part named in `HOLDS`, in `packages/limits`; what two parts need is the ground's.
- **Outside the stores, no code asks which store it has:** what it needs, it asks the store (`writesTo`, `writeFailed`), and `store-named` holds that (slice-062e). Where a store may still be named is `STORE_NAMED_TABLE`, in `packages/limits`: from slice-062h's landing, `adapters`, the config's form, and the few rows that name no store or type one as a person would. A command that needs a store's file, its own list or what a backup of it holds, before it's opened, asks `ctx.facts.inFolder`.
- **Ask what's committed through `dalbo-version-control`.** Only `packages/version-control-git` starts git; `starts-git` holds it (slice-066), and lets by 12 files for good, each with why (slice-066a).
- **`mkdtemp` and `mkdtempSync`** refused in every package's `tests/`: a test's temp folder is made by
  `dalbo-vitest-preset`'s `tempFolder`, which removes it at its file's end, so no run leaves its folders behind (slice-022a,
  A13; devalbo, of some 100,000 left in the system's temp folder: "why can't we delete the leftover tmp folders now?").

**A test value the scrubber would take is built from its parts** (`secrets-scan`, a task in `pnpm check`,
`scrub` until slice-024; slice-022c, Design 2; devalbo: "All the scrubber takes"): a relay's
address by `wsAt`, anything else by `joined`, split where the scrubber no longer sees it whole in the file's text, as a host's
scanner wouldn't; a feature names one for the runner to fill. A code idiom the scrubber reads as one (`Bearer ${x}`, a
`user:password@host` in a comment) is written otherwise. Under `tests/` and the features no match is ever allowed. **Anywhere
else, prose or code the scan stops on** is written otherwise where that reads as well, or goes to devalbo by its file and line:
once accepted, `node packages/dalbo/bin/scrubCheck.ts --row <file>:<line> --allowed secrets-scan-allowed.approved.json` prints
its row, to fill in with why and devalbo's words (slice-024, Design 5). A private key is never accepted.

**What's opened is closed by `using`** (slice-033; by hand, no lint holds it): `using` or `await using` where it's opened, or
an `AsyncDisposableStack` for several, never a `close` to remember. Changing a `try`/`finally` over, look at each opening for
its `using`: one lost in that slice let every suite but one pass. In a function with `await using`, a promise is `return
await`ed, or it settles after the close. **A wait is given, with its clock** and, for a lock, whoever is told what it came to (`LockTiming`, slice-033a), never a default parameter, and only the platform's
clock touches a real timer ([software principle 14](software-principles.md#async-apart-from-logic)).

**No rule disabled in the code** (`// oxlint-disable…`): a rule that's wrong here is changed in the config, asked of
devalbo, with this page.

## 2. The lint's design rules (`lint-counts.approved.json`): none, or only going down

**Each lint rule about design is an error, or its finds are counted in `lint-counts.approved.json` and only go down** (slice-023b1): `pnpm lists:today` lowers a row, and a rise is devalbo's to approve. **An approval has who, when, what they were asked and their words. One at noon UTC exactly, from before slice-047d, is one whose time wasn't kept:** the day is right, the hour is a stand-in. `lint-counts`, in `pnpm check`, holds it. As it landed 222 rules were at none, each an error in `oxlint.config.ts`, and 95 had rows, 11,697 finds. A rule that comes to none is named in `packages/lint/src/lintCounts/atNone.ts`, and stays an error.

**A scenario's steps, and a message given to `expect`, are counted for later and fail nothing** (slice-023k). `pnpm counts:for-later` shows them.

**The sizes among them,** for `src/` only: `complexity` 8 (10 from slice-023m's landing), `max-depth` 3, `max-lines` 200 and `max-lines-per-function` 30 (blank lines and comments not counted), `max-nested-callbacks` 3, `max-params` 3, `max-statements` 15. New code keeps to them, as a find more than the row fails.

**`pnpm lint-dailies` counts every rule bfg-mono-repo has on that the check doesn't hold as an error,** its eleven plugins' too (slices 023b, 023d): `oxlint.dailies.config.ts`, its rules by name in `packages/lint/src/lintCounts/dailyRules.ts`. A `design` rule is counted by folder; a `layout` rule, put right by blank lines, braces or order alone, goes into one number, and nothing holds it. For the history, `lint-counts` is the one read. What each counts is in `packages/lint/README.md`.

## 3. Not in any config, held by hand

- **This page's numbers kept to `LIMITS` by hand,** at each review: no test reads this page, which is written on
  `records` (slice-017, Design 5).
- **A test of things at once, or of a kill, can be read from one failure** (devalbo, 2026-12-14: "yes, add it to the style guide and template", taking slice-003a2c's retro proposal from cl-vk7's msg 103 and cl-rv1's msg 100): it prints what each
  side did, its output and exit, when it fails, from its first commit, never an assertion that cuts them; and it kills
  at a point the test can reach (a hook, a file appearing), never after a time. V9 and V15 each flaked and couldn't be
  read from the failure (item 88). Reviews hold it. **A stop inside a command is held in memory, not by a kill**
  (slice-022a, A15; devalbo: "yeah, i don't think we need disk kills at all"): the command's own runs on a `node:vfs` tree,
  stopped at each writing call; a watch for a file appearing comes after a short run has ended on macOS, and a kill never
  tested a power cut's durability.
- **A function that returns a value anywhere has no bare `return;`** (`flow/no-bare-return-beside-value`, slice-023j): write its type, and `return undefined;`. A `switch` over every case returns from each, with no `default`.
- **No check is switched off in the code without its row** (slice-040): `switched-off-checks` refuses a comment that hides a lint rule, a type error or coverage, a lint rule set off, and the like, but where `switched-off-checks.approved.json` has a row, which is devalbo's to approve and whose count only goes down. A new tool with a comment of its own that switches it off is added to the check with the tool. `packages/limits/README.md` has each kind.
- **Write a closed set once, and take the others from it** (slice-023e1; devalbo's list of the ones there were). Where two only happen to match, say `distinct set: <why>` above one. `closed-sets-spelled-once` holds it.
- **Define a brand's name in one file, and write it out there,** never given as a variable (slice-047c). Where two packages each need one and neither may use the other's, each name says whose it is, as `QuickFileText`. `brand-names`, in `pnpm check`, names both places.
- **A doc on `records` links to a file on `main` by its path,** as it will be once it's archived there, so `doc-links` holds it (slice-023e). On `records` by itself such a link opens nothing.
- **A package's code smells only go down** (slice-023a): `code-smells` counts 22 in its source and in its tests, each count held to its row in `code-smells.approved.json`. Give each test its Arrange, Act and Assert. Clear one, and the row comes down with it, by `pnpm lists:today`; raising one takes devalbo's words. `packages/lint/README.md` has the 23.
- **An import out of its folder is by its package's name for it,** `#src/…`, `#tests/…`, `#shared-test/…` or `#bin/…` (slice-051); one in the same folder is `./x.ts`. `pnpm imports:by-name` writes them. **Only what a package's `exports` names is an entry:** its own, `./shared-test` for tests, and a program's. From outside, a package is imported by those alone. Inside, a file is imported from where it is, and no other file passes on what's in another, which `stray-re-export` holds.
- **A file is moved by `pnpm codemod move`, and a name changed by `pnpm codemod rename`,** each in a commit of its own; what it lists as left is read, a name in a string first (slice-064b).
- **What nothing uses is listed each day,** by `pnpm dead-code`, knip run with the tests and without (slice-023c). It stops nothing. An exception in `knip.jsonc` is for what knip can't see, and says why.
- **What a function is given, it can't change** (slice-040a): each parameter's type is readonly, and a type says `ReadonlyMap` or `ReadonlySet`; `new Map()` inside a function is fine. A schema's type is `Inferred<typeof schema>`. A function that would fill what it's given returns the new value. The lint can't see a field of a mapped type, so reviews hold that.
- **Every string branded,** tests too (AGENTS.md, devalbo 2026-12-05). **A listed file that's edited at all, or moved, comes down to none** (devalbo, 2026-12-24, asked whether a file only moved keeps its place on the list: "no"). **`naked-types` holds it:** a `string` or `number` written as a type fails, but in the files `naked-types.approved.json` lists, whose counts only go down. `X[number]`, one of a list's items, is let by. **A type is borrowed only from where its value comes from** (devalbo, 2026-12-24): `AddressInfo["port"]` for a port, and never `ReadonlySet<unknown>["size"]` for a count.
- **Git only behind its interface** (devalbo, 2026-12-14: "make sure that if there is never a repo, dalbo can still work on
  just a directory of documents where stuff is tracked but all done manually"): nothing but `Code`'s implementer asks git or
  takes its being there for granted, and a new fact has a commit or a branch only where it's about one, or may leave it out.
  Not so everywhere yet ([a folder with no repo](concepts.md#a-folder-with-no-repo)). Plan reviews ask it of each new fact
  and port.
- **The rest of [getting started](processes/getting-started.md)'s 2:** zod through `value(…)`, browser-ready,
  coverage, no real git in tests, no dependency unasked.

**A view picks from an answer that's whole** (devalbo, 2026-12-24: "when we're computing views, we should return the full data and let the views cherry pick what they need in a mapping/rendering exercise"). One function works out the answer, as data with a schema, leaving nothing out for how it looks; another maps it to what's shown. A web page is to read the same answer (devalbo: "because these views will eventually go to web as well, but don't want to need to be literally constrained by what CLI views are showing"), so it has whole ids, hashes and times, and no widths, colors or shortened words. Reviews look for a filter or a cut in the first, and for anything worked out in the second.

## 4. The types (`tsconfig.base.json`)

**`tsconfig.base.json` has every setting, and a package sets none of its own** (slice-023f): its `tsconfig.json` extends the
base, and has the `include` every package has. The base is `strict`, with bfg-mono-repo's stricter settings:
`noUncheckedIndexedAccess` (an index read may be `undefined`), `exactOptionalPropertyTypes` (one that may be left out isn't one
that may be `undefined`), `noImplicitReturns`, `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`,
`noFallthroughCasesInSwitch`, and no code that's never reached. A type is imported as `import type` (`verbatimModuleSyntax`).
`ES2024`, ES modules, `Bundler` resolution. TypeScript 7.1.2.

**A package that has to differ has a row,** in `config-conventions.approved.json`, devalbo's to approve. `config-by-convention`
holds it; `packages/lint/README.md` has what it refuses, and what it can't see.

## 5. The format (`.oxfmtrc.json`)

oxfmt 0.83.0, at its defaults, nothing set but the schema. `pnpm check`'s `:format` checks it; `pnpm format` writes it.
Check before formatting, and read the formatter's diff: it "fixes" a broken fence by rewriting what follows (AGENTS.md).
Never over all of `tests/`: `tests/fixtures/` is built to fail. On `records`, with `--config
../dalbo-mono-repo/.oxfmtrc.json`, naming only the files changed. Markdown tables are padded by it; write them unpadded
and let it.

## 6. Commits (`.commitlintrc.json`, the `commit-msg` hook)

A subject only: `body-empty` and `footer-empty`, as errors, so no body and no `Co-Authored-By` (practice P19). **`commit-messages` holds it past the hook** (slice-023g): `pnpm check` refuses a commit on the branch with any line after its subject, or none at all. The subject's form is the hook's alone. A merge's, a cherry-pick's or a revert's message is its subject alone too: while one is in progress the hook refuses any line after the subject, git's `# Conflicts:` lines among them, which git keeps in a merge committed
with `--no-edit` and commitlint reads as comments (`packages/dalbo/bin/commitMsg.ts`, slice-029; devalbo: "Refuse any
merge body"). Commit one with `-m "<subject>"`. The
subject's form is the process's, not the hook's: `<kind>: <line>` on a slice branch, lowercase; `records: <line>` on
`records` (AGENTS.md).

## 7. Rules with a number, for a review to cite

**A review says which rule a line breaks: "style-rule-8: `as const` with no why".** Rules 1 to 60 are bfg-mono-repo's, by its own numbers (its `docs/style-guide.md` at `7ce6e0de0`), so a number means the same in both repos; the numbers missing here are the ones that dalbo hasn't taken. Ours, and bfg's where we changed one, are from 101. A new rule takes the next number and keeps it, wherever it's moved. devalbo, 2026-12-30T21:57:39.552Z: "i like everything from the bfg monorepo - update our style guide"; what was left out or changed is theirs too, 2026-12-30T22:33:29.146Z, in [the comparison](../dalbo/system-of-record/style-guides-compared.md).

**(lint)** is one our lint sees, as an error or in a count that only goes down (section 2). The rest are a review's.

### Code

- **1. Name things in the words of whoever uses them,** not by how they're stored: `slicesInReview`, not `filteredRows`.
- **2. A name that leaves its file says whose it is:** `sliceStateWords`, not `words`.
- **3. A comment says why, and never what or how.** Where one is needed to say what a thing is, or what `null` or a flag means, mend the name or the type, so nothing is left to say: `{ is: "not-kept", why }` in place of "null when it couldn't be kept".
- **4. A file may open with what it serves,** the slice, check or decision it carries out, and never with a summary of the code under it.
- **5. Say what went wrong as data, not a sentence:** `{ is: "not-there", folder }`. The words are written where a person sees them, so a test can check which failure it was, and the words can change.
- **6. A value from a fixed list has that list's type,** everywhere it goes. (lint)
- **7. Parse, don't cast,** in tests too. (lint) Where `.parse()` may be used is under Why, 2.
- **8. No `as const` without its reason on the line above.** A zod enum, or a type that's named, comes first. (lint)
- **9. A type is taken from its schema,** and the schema keeps its own Zod type, so that others can extend it.
- **11. Several simple regexes, not one clever one,** and `startsWith` or `includes` where that says it.
- **12. Look at what our tools do before writing one.** Where you do write it, say which you looked at and why they didn't fit.
- **13. When a tool gets in the way, ask what its makers recommend,** and weigh it. Where that goes against something we took for granted, it goes to devalbo.
- **14. A command in `bin/` is thin:** it reads its inputs, calls `src/`, prints, and sets the exit code. **What it decides is in `src/`,** where test coverage is measured. One that you edit and that decides anything comes over in the same change (devalbo, 2026-12-31, by 14:31 UTC, cl-rp1's ask 65, 2: "as they're edited to start, but there should be a clean up slice as well"). The clean-up is slice-082.
- **15. A dependency says what the package needs,** and is never there only to satisfy a check.
- **16. A name that two places must agree on is one constant.** Our environment variables start with `DALBO_`.
- **33. A function is a `const` holding an arrow.** (lint)
- **35. A type's import is a line of its own,** `import type { X } from …`, apart from the values'. `import { type X }` still loads the file when it runs. **Not so in most of the code yet:** a codemod brings it, once slice-049 has moved the files (backlog item 445). New files are written so.
- **37. A function's name starts with a small letter;** a capital is a type's or a class's. (lint)
- **38. Copy, don't write onto:** `{ ...entry, n: 1 }`, never `Object.assign(entry, …)`. (lint)
- **39. Await first, then choose.** No `await` in a condition, and no choice in an `await`. (lint) Where the choice would have skipped the call, keep that guard on the line before.
- **40. Every case is named, with no `default`.** An exported function writes its return type.
- **45. A case is named for what it is:** never two that are a letter or a tense apart, as `reading` and `read`.
- **46. A package runs only the tools it lists** in its own `package.json`.
- **47. Every value of a closed set is in one place.** (`closed-sets-spelled-once`)
- **48. No default values for parameters.** (lint) The caller passes each one; or a function named `…WithDefaults` takes them from a `DEFAULT_…` constant; or the plain name is the usual case and calls the full one, `openSeat` and `openSeatWith`, and its docblock says what it chose.
- **49. A package's `src/` is grouped by subject,** early where it's easy: at 11 entries, not when the check refuses the 13th. No folder by kind of file, as `utils/`. A schema is beside the code that reads it.
- **50. An `await` stands alone:** a `const`'s whole value, a statement, or what's returned. (lint)
- **51. Everything in a type is `readonly`,** but a list that a function makes and fills itself. (lint)
- **52. A schema's value is `Inferred`,** never `z.infer`. (lint)
- **55. Calls nest three deep at most;** name a step before that. (lint)
- **56. A package's way in is its `exports`.** Inside it, `#src/…`, and no file that only passes others' names on.
- **58. A new command is one Optique parser and one function,** both exported from `src/`. A command that needs another calls its function, and never runs it as a process.
- **59. State that a module holds is one value, in one `let`,** changed by a pure `next(state, event)`. Never a cell in disguise, as a `Map` with one key.

### Tests

- **17. Titles read as sentences,** and name the situation: never "works", "valid" or "everything".
- **18. Arrange, act, assert,** each marked. (`code-smells`)
- **19. What a file's tests share is at its top, named for what it stands for.**
- **20. No fallbacks in a test:** it finds exactly what it means to check, and fails where that isn't there. Never `?? false`.
- **21. Hard to test means change the code.**
- **22. Async code only wires; a pure function decides,** and is tested with plain values.
- **41. Equality is `toStrictEqual`, and called once is `toHaveBeenCalledTimes(1)`.** `describe`, `it` and `expect` are imported, and a call at a file's top goes in a hook. (lint)

### Words

- **24. Plain sentences, short, in the present tense,** for somebody new to the repo.
- **25. A decision of devalbo's is quoted, with its time.**
- **26. A check's name is code:** `naked-types`, in backticks.
- **28. A diagram has a few words a box,** and the detail is in the text beside it. Where a colour says something, the label says it too.
- **31. Recommend one thing,** and beside it say the one to three you set aside, each with why.

### Ours, or bfg's as we changed it

- **101. Small pieces:** in `src/`, 3 parameters, 15 statements, 30 lines and 8 ways through a function, 10 from slice-023m's landing (each `if`, `? :`, `&&`, loop or `case` adds one to the first); 50 lines and a file of 300 anywhere, with 10 imports a file and 5 `expect`s a test. bfg's 36 has 4, 10 and 10; its branching rule, at 10, is counted here too, in tests as well. **Those over a limit are counted, and the count only goes down; at none, the rule is an error.** (lint)
- **102. A throw says why it's there, on the line above:** `// can't happen: …` or `// fails loudly: …`. A refusal is given back as a value, and never thrown. **`// fails loudly:` lets no new throw by:** the lint holds those at none, so give the failure back, or have the schema that reads the input refuse it (cl-rv1/1174, slice-057o). bfg's 10, and more. (lint)
- **103. What we ship names nobody's site or repo:** the code, the help and the README of each package. The records do name them. bfg's 27, in part.
- **104. A command does one named step.** It may record what follows from what it did, and may say what's next; **it never does the next step by itself,** nor works out from the machine's state which step that is. bfg's 57, and where it stops.
- **105. What's thrown is read by `thrownSchema` where it's caught** (slice-057n), and a store's row as `JsonFields` where it comes in: never `unknown` passed along. `z.json()` inside `Inferred` doesn't compile (TS5114), so read it to what's wanted first.
- **106. A type that must be refused is tested by `expectTypeOf(…).not.toExtend<…>()`** (slice-057n), and not by a comment that switches the check off. A fixture made to fail a check is written out as text by its test.
- **107. A function that hands on what another gives names its result as a type parameter, and takes its arguments as `never`** (slice-057n). `Reflect.apply` then gives that result, where otherwise it gives `any`. `heldToLimit` in `packages/vitest-preset/src/inTests/programLimit.ts` is the example.
