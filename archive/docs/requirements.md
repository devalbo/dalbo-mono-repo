# Requirements, and rebuilding the store from empty

Two things, until dalbo can hold them itself:

- **Slices and changes asked for but not in dalbo's store yet** (devalbo, 2026-12-05: "keep all of
  these slices in a requirements doc until we've gotten them into the dalbo db").
- **Every command that built the store as it is,** in order, so it can be reset and rebuilt from
  empty (devalbo, 2026-12-05: "my goal will be to be able to reset DBs and re-implement from
  scratch"). When a slice below is added, its command moves from "Slices to add" to "Rebuilding
  the store", not off the page.

Once the command log (021) and `facts export` exist, they take over: the log keeps every command
and its output, and an export restores the facts exactly. This page then only needs what came
before them.

Every write below is devalbo's to run, as written. A slice has no id until it's in dalbo: a `slice add`
is run on its own, and the id it prints is what later commands use.

## Rebuilding the store

From an empty store (the old `facts.sqlite` moved aside), this rebuilds what's in it, in the order it
first ran. Profiles and areas name no slice, so they're commands. Slices have **no id here**: dalbo
gives one when each is added, and it's read back with `pnpm dalbo slices` before anything names it
(devalbo, 2026-12-05: "keep slices in doc, but they don't have IDs, per se, until they've been put
into dalbo"). A part names its parent by the parent's name; its `--parent` is filled in from the id
the parent got.

```sh
pnpm dalbo profile set --purpose "builds and maintains dAlbo in its own repo: the CLI, its store, its docs, and the codemods to come" --area dalbo --area docs --area repo --author clanker-d-albo-1
pnpm dalbo area set dalbo --project dalbo --path packages/dalbo/ --principal clanker-d-albo-1 --note "the dalbo CLI, its store and its docs" --author clanker-d-albo-1
pnpm dalbo area set docs --path docs/ --principal clanker-d-albo-1 --note "repo-wide docs: conduct, hand-off" --author clanker-d-albo-1
pnpm dalbo area set repo --project root --principal clanker-d-albo-1 --note "root configs: moon, lint, format, hooks, workspace" --author clanker-d-albo-1
pnpm dalbo profile set --purpose "the maintainer: decides, approves, creates slices, runs dalbo writes and git" --author devalbo
```

The slices, each added with `pnpm dalbo slice add --name "<name>" [--plan <plan>] --author <who>`:

| Slice | Plan | Part of |
| ----- | ---- | ------- |
| suggestions and questions as facts: proposed, approved or rejected by the maintainer | | |
| reviews asked, findings and their resolution (016 phase 2, 020 step 1) | `packages/dalbo/docs/design/016-bfg-workflow.md` | |
| the candidate's gates and record (020 step 2) | `packages/dalbo/docs/design/020-slice-management.md` | |
| named candidates and retry (020 step 3) | | |
| the load lock, then focus (020 step 4) | | |
| the status file and the live page (020 step 5) | | |
| test failures on record, flakes classified (017) | `packages/dalbo/docs/design/017-test-failures-and-flakes.md` | |
| installable from GitHub at a pinned ref, built at install; npm later (019) | `packages/dalbo/docs/design/019-own-repo-npm-codemods.md` | |
| bfg's 15 general codemods as packages/codemods (019) | | |
| branded types, strongly enforced: packages/brands here, used by dalbo, installed by bfg | | |
| packages/brands, from bfg's @brute-force-games/brands | | branded types, strongly enforced |
| dalbo's schemas typed: every string a brand, an enum, a literal or freeText | | branded types, strongly enforced |
| the closed-sets schema walk, as a dalbo check | | branded types, strongly enforced |
| the closed-sets lint rules (needs @oxlint/plugins) | | branded types, strongly enforced |
| a set written out in full twice, refused (needs oxc-parser) | | branded types, strongly enforced |
| slice ids alternate a letter and a number, only that shape | | |
| every write says what it recorded, from the stored fact; --json on writes | | |

In the store now, these were signed `clanker-d-albo-1`, and the first was given its id by hand to
come first. Rebuilt, they're signed `devalbo`, who creates slices, and numbered by dalbo, so their
ids may differ: whatever names a slice is written after its id is read back. Not rebuilt: the run
history (every `pnpm check` since the move), which only the old file keeps.

## Slices to add

In the order they're needed. The first four are the **prep**: everything that has to be in place
before this repo's store restarts, so the new store starts in parity from its first fact.

### 1. Parity between the stores (018), prep

```sh
pnpm dalbo slice add --name "parity between the stores: Evolu in place, every fact to SQLite and Evolu alike; facts export, canonical by content, byte-identical across stores; facts compare fails a difference, as a check; SQLite keeps slot locking; a resource held past its slots is a finding; facts copy for stores with history (018)" --author devalbo
```

devalbo, 2026-12-05: "i want parity between both stores... and having different files in same ID
folder is good"; "we should be able to export both DBs by content and they should be byte-wise
identical"; "part of prep should be getting evolu in place". On 018's questions: a difference
**fails**; `facts compare` **joins the checks**; every write **needs an author** (Evolu writes as
one); merges go to both stores; SQLite keeps slot locking ("if there was a race with different
outcome, query would reveal this").

Evolu opens in this repo: `pnpm dalbo status --store evolu --author devalbo` made
`evolu/dalbo-devalbo-….db` beside `facts.sqlite` (2026-12-05), empty.

### 2. Runs and writes signed from the shell, prep

```sh
pnpm dalbo slice add --name "runs and writes signed from the shell: DALBO_AUTHOR, set deliberately per session; nothing read from the folder" --author devalbo
```

devalbo, 2026-12-05: "per shell - it should be set deliberately at some point, not as a property of
where stuff happens"; "if no author is set, let's refuse for now and see if there's friction"; "i
don't want to always have to set --author flag". `--author` still overrides it.

### 3. Every state-changing command logs itself, prep

```sh
pnpm dalbo slice add --name "every dalbo command that can change state logs itself: arguments, author, exit code, its output, the facts it wrote; dalbo log" --author devalbo
```

Design: [021](../packages/dalbo/docs/design/021-command-log.md). devalbo, 2026-12-05: "only commands
which could update state (it's OK to skip reads)"; "let's not cap right now"; before "every write
says what it recorded" and "suggestions and questions as facts".

### 4. Restart this repo's store, after 1 to 3

```sh
pnpm dalbo slice add --name "restart this repo's store once parity, the shell author and the command log are in: old file moved aside, setup redone in small logged blocks" --author devalbo
```

devalbo, 2026-12-05: "can we restart DB once Evolu is in place?" The old `facts.sqlite` is moved
aside, not deleted: it keeps the run history since the move.

### 5. `dalbo slice start` creates the slice's branch

```sh
pnpm dalbo slice add --name "dalbo slice start: creates the slice's branch from main (slice-NNN-<name>), switches to it, records it and the building state on the slice" --author devalbo
```

devalbo, 2026-12-05: "part of dalbo should be creating the branch with the slice command". Until it
exists, the manual pieces: `git switch -c slice-NNN-<name>`, then `slice set --state building` and
`agent set --state building --slice … --branch …` ("let's do the manual pieces to follow the process
if the tool doesn't support it").

### 6. Command replay, after 3

```sh
pnpm dalbo slice add --name "command replay: run the logged state-changing commands again into a fresh store, then compare stores and outputs" --author devalbo
```

devalbo, 2026-12-05: "replay of this type of stuff will be cool".

### 7. `dalbo status` names its store

```sh
pnpm dalbo slice add --name "dalbo status names its store: the store opened (facts.sqlite, or Evolu's database and author) and the repo id, on its first line and in --json" --author devalbo
```

devalbo, 2026-12-05: "yes", on "how do different clankers know to use it?". **Built ahead of its
slice, before the branch rule**, and in the tree on `main`: the folder, repo id and kind, in
`status` and its report. Still to do: name the store itself, `facts.sqlite` or
`evolu/dalbo-<author>-….db`, not only the folder they share.

### 8. The dalbo-work skill

```sh
pnpm dalbo slice add --name "the dalbo-work skill: how clankers work with dalbo day to day (slices on branches, the maintainer runs dalbo writes, commands given exactly, ids read not guessed, read-only checks, brands)" --author devalbo
```

devalbo, 2026-12-05: "all of these should be part of the dalbo skill". What it holds: work is tracked
in dalbo, and what it can't track is built first; the maintainer creates slices and runs dalbo's
writes, and the clanker changes content; commands given exactly; ids read back, never guessed; the
clanker runs read-only commands and says when a state it needs isn't there; slice work only on the
slice's branch, and a missing branch is reported; manual pieces where dalbo lacks a step; strings
are brands; read git, never write it; ask before a dependency.

## Changes to slices already in the store

From the step 4 block, never run. These name slices dalbo has given ids to (`pnpm dalbo slices` lists
slice-000 to slice-011), so the ids are real. After a rebuild they're read back again first.

- **"installable from GitHub at a pinned ref…"** (slice-007 now): the note
  `"devalbo, 2026-12-05: let's not worry about publishing to npm yet, but be installable from github; (a), built at install, for now; it should also be installable from local (file:, beside link:); skills linked through node_modules/dalbo, the same however it's installed"`.
- **"packages/brands, from bfg's @brute-force-games/brands"** (slice-009a now): the note
  `"devalbo, 2026-12-05: it's OK to implement brands here and then have bfg consume them from here; dalbo-brands is good; no casts, by zod's own brand type"`.
  Built, in the tree on `main`.
- **"slice ids alternate a letter and a number…"** (slice-010 now): the note `"devalbo, 2026-12-05: i only want new slice ID pattern/shape"`. Built, in
  the tree on `main`.
- **Every slice:** the area it affects, its waits and its state. To be given again, as exact commands,
  once the slices above are in and their ids read back.
- **The `brands` area:**
  `pnpm dalbo area set brands --project brands --path packages/brands/ --principal clanker-d-albo-1 --note "dalbo-brands: branded types, for dalbo and for bfg to install" --author devalbo`.

## Suggested, not decided

- **Commit messages start with the slice id** (`slice-NNN <what it did>`), as bfg's do, so
  git keeps which slice each commit belongs to after branches are gone.
- **Rebuilding slice records from branches and commits**, if the store were lost: "branches hold
  slice content and code" (devalbo, 2026-12-05).
- **`DALBO_STORE`**, a shell setting for which store to use, beside `DALBO_AUTHOR`, only if asked.
- **dalbo knowing who the maintainer is**, for the approvals in "suggestions and questions as facts": today `devalbo` is an author
  like any other, and a role grant is recorded but not enforced.
