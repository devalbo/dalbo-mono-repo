# slice-NNN: the store: its config, its version, dalbo facts migrate

Branch `slice-NNN-store-config`. Onto slice-003a2's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (`storeWhere.ts`, the store's config and its schema, the store's version, opening SQLite and Evolu), then commands (`storeChoice.ts`, `storeAccess.ts`, `facts copy`, `facts migrate`), then the CLI's usage; `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design drafted by cl-albo1, 2026-12-13, not approved yet.** This is its design and
contracts; cl-vk7 writes its implementation and cl-rv1 its verification, apart, once it's approved.

## Why this slice

slice-003a2 changes what the stores hold, and dalbo has no way to know which version a store is at,
or to bring an old one up to date except by opening it. slice-003a2's plan (Design 5) has `dalbo
facts migrate` for that; designing it found that nothing in a store's folder says what's in it, and
that Evolu keeps no version. This subslice gives the store a config file that says both, and the
command, with no new fact, so it's built and reviewed on its own before slice-003a2a adds the facts.
Read at slice-003a1's `fa0ab41`.

## Interview

The answers that decide the rest are in slice-003a2's plan, its Interview.

| When       | Asked                                                                       | Answered, in their words                                                                                                                                            | Leads to                                                                                                                                                                 |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-13 | A store folder with an Evolu database and no SQLite file: which case is it? | "we need to be able to distinguish evolu db file from non-evolu - maybe we need to standardize the store's layout/constituent components better"                    | The store's layout, with a config file, `dalbo-store.json`, naming each store, its type, its own config and its version (Design 1): its shape devalbo's, the rows below. |
| 2026-12-13 | The file's shape                                                            | "can we create a config object inside a standard dalbo-store.json config file, which provides config specifics (e.g. store type and store-specific config fields)?" | An entry a store: its `type`, a `config` of that type's own fields, its version (Design 1).                                                                              |
| 2026-12-13 | The same                                                                    | "file contents config should be backed by a zod schema and parsed in at run time"                                                                                   | `storeConfigSchema` the source, its types inferred, parsed at each open (Design 1).                                                                                      |
| 2026-12-13 | `DALBO_STORE`, with the config                                              | "maybe DALBO_STORE defines a store ID in the store config?"                                                                                                         | Each entry has an `id`, which `DALBO_STORE` names; the pair an entry too; a `default` for when it's unset (Design 1).                                                    |
| 2026-12-13 | (cl-vk7's, in slice-003a1) The stores' file names                           | "i'm fine with using constant strings for expected filenames"                                                                                                       | A name in a `config` is its type's constant, held by the schema (Design 1).                                                                                              |
| 2026-12-13 | Should the copy `facts migrate` makes include the Evolu secrets?            | "yes"                                                                                                                                                               | Copied, permissions kept; the command says so, and to delete the copy once the store is checked (Design 2).                                                              |
| 2026-12-13 | Split 003a2a, the store part first?                                         | "yes, split it, store part first"                                                                                                                                   | The store's config, version and `facts migrate` in a subslice of their own, built before 003a2a (slice-003a2's plan, Design 1 as amended).                               |

**It amends slice-003a2's approved Design 5,** whose four cases were read from SQLite's list alone
("SQLite's list, before any open"): the version is read from `dalbo-store.json` and SQLite's list
together. The amendment is approved with this design, not before.

## Goal

- A store's folder says what it holds: `dalbo-store.json`, each store with its id, its type, its own
  config and its version. dalbo opens stores from it, and `DALBO_STORE` names one by its id.
- A store made by an older dalbo is never changed by opening it: the command is refused, naming
  `pnpm dalbo facts migrate`, which copies the store aside and brings it up to date.
- `DALBO_STORE=sqlite`, `evolu`, `parity` and unset do what they do now, on a store that's current.

## Done when

- [ ] The store's version: new, current, older and diverged, for SQLite alone, Evolu alone and the pair, each opened or refused as Design 1 says, and nothing in the folder changed by a refusal: tests, and scenarios for older and diverged.
- [ ] `dalbo-store.json` names every store in the folder with its type, config and version, and a store is opened from it, after a first open in each store's set and after `facts migrate`: tests (Design 1).
- [ ] `dalbo-store.json` parsed by its zod schema at each open: a bad field, a file or folder name that isn't its type's, an id given twice and a `default` with no entry each refused in words, a `format` or type it doesn't know read as diverged, the file unchanged by each: tests, and a scenario for a bad field (Design 1).
- [ ] `DALBO_STORE` opens the entry with that id, unset the config's `default`, and an id not there is refused naming those that are; `sqlite`, `evolu` and `parity` mean what they do now: the features' three sets unchanged, ALL-16 and ALL-19 (Design 1).
- [ ] `dalbo facts migrate` on a version-1 store: copied aside, secrets and permissions with it, each step printed, every fact's id, author and fields the same after; on one missing a migration, the migration applied; on a current store, "already current", exit 0, no copy; on a diverged one, refused; stopped after each step, finished by running it again: tests, and scenarios in each store's set (Design 2, 3).
- [ ] The config's JSON Schema file, checked equal to its source by a test (Design 1).
- [ ] The timings below measured, before and after.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The store's layout, and its version** (the parent's 5, amended). slice-003a1 settled
   whose a file is, by its name (`3f70f33`; devalbo, 2026-12-13: "make sure that we have conventions
   to distinguish between evolu sql file/location and non-evolu sql"; "i'm fine with using constant
   strings for expected filenames"): `.sqlite` is dalbo's own, `.db` is Evolu's, each path's brand
   taking its own constant name alone (`STORE_FILES`, `storeWhere.ts`). What's still missing is what
   a folder holds and at what version, Evolu keeping none. The layout, whole:

   | Component   | Where, as now                                   | What it is                                                        | Its version                          |
   | ----------- | ----------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------ |
   | config      | `dalbo-store.json`, **new**                     | what the folder holds                                             | its `format`                         |
   | `sqlite`    | `dalbo-db.sqlite`                               | dalbo's SQLite store                                              | `__drizzle_migrations`, its own list |
   | `evolu`     | `dalbo-db-evolu/`                               | Evolu's: a database an author, `authors/*.secret`, `group.secret` | the config's                         |
   | `relay`     | `dalbo-db-relay/`                               | Evolu's relay                                                     | none: dalbo doesn't change it        |
   | not dalbo's | anything else (`facts.sqlite`, `aside-…` today) | left alone, never opened or copied                                | none                                 |

   **`dalbo-store.json` is the store's config** (devalbo, 2026-12-13: "can we create a config object
   inside a standard dalbo-store.json config file, which provides config specifics (e.g. store type
   and store-specific config fields)?"): an entry a store, each with an `id`, its `type`, a `config`
   of that type's own fields, and the version it's at. A new store is given this one:

   ```json
   {
     "format": 1,
     "default": "parity",
     "stores": [
       {
         "id": "sqlite",
         "type": "sqlite",
         "config": { "file": "dalbo-db.sqlite" },
         "version": { "name": "20261206171733_facts", "hash": "8551454e4fe7…" }
       },
       {
         "id": "evolu",
         "type": "evolu",
         "config": { "folder": "dalbo-db-evolu" },
         "version": null
       },
       { "id": "parity", "type": "parity", "config": { "stores": ["sqlite", "evolu"] } }
     ],
     "relay": { "folder": "dalbo-db-relay" }
   }
   ```

   **`DALBO_STORE` names an entry by its `id`** (devalbo, 2026-12-13: "maybe DALBO_STORE defines a
   store ID in the store config?"); unset, the config's `default`. The ids a new store is given are
   the three words `DALBO_STORE` takes today, so nothing anyone types changes.
   - **The pair is an entry too,** of type `parity`, its config the ids it keeps equal. It keeps
     nothing itself, so it has no version. When the JSON store joins (003a3), it's added to that
     list: a change to the config, not to what `DALBO_STORE` means.
   - **An id the config doesn't have is refused** (`VALUE_INVALID`, as now), naming the ids it has.
     The config is read first, so a store that's older or diverged says that instead.
   - `facts copy` and `facts migrate` work on every store in the config, whatever `DALBO_STORE` says,
     as `facts copy` does now.
   - **The relay isn't an entry:** it holds no facts a command could open, so it has a field of its
     own.

   **A zod schema is its source, and it's parsed at run time** (devalbo, 2026-12-13: "file contents
   config should be backed by a zod schema and parsed in at run time"). The types are inferred from
   the schema, never written beside it:

   ```ts
   const versionSchema = z
     .strictObject({ name: migrationNameSchema, hash: migrationHashSchema })
     .nullable();
   // dalbo's newest migration when the store was made or last brought up to date; null: not made yet

   const storeEntrySchema = z.discriminatedUnion("type", [
     z.strictObject({
       id: storeIdSchema, // lowercase letters, digits and dashes, a letter first
       type: z.literal("sqlite"),
       config: z.strictObject({ file: z.literal(STORE_FILES.sqlite) }),
       version: versionSchema,
     }),
     z.strictObject({
       id: storeIdSchema,
       type: z.literal("evolu"),
       config: z.strictObject({ folder: z.literal(STORE_FILES.evolu) }),
       version: versionSchema,
     }),
     z.strictObject({
       id: storeIdSchema,
       type: z.literal("parity"),
       config: z.strictObject({ stores: z.array(storeIdSchema) }),
     }),
   ]);

   export const storeConfigSchema = z.strictObject({
     format: z.literal(1),
     default: storeIdSchema,
     stores: z.array(storeEntrySchema),
     relay: z.strictObject({ folder: z.literal(STORE_FILES.relay) }),
   });
   export type StoreConfig = Inferred<typeof storeConfigSchema>;
   ```

   Refined, each refused in words: an id is given once; `default` is an entry's id; a `parity`
   entry names one `sqlite` and one `evolu`, what `DevParityStore` can pair. One entry of each type, for now: the parity words, `facts copy` and the timings name a
   store by its type.

   - **Parsed each time a store is opened,** before SQLite or Evolu is, and nothing reads the file
     another way: past the parse, the code has a `StoreConfig`, its ids, names and paths branded.
     What dalbo writes is parsed by the same schema first.
   - **What doesn't parse is refused** (`STORE_CONFIG_INVALID`, exit 2), naming the file, the field
     and what's wrong in words, never a zod error, and never rewritten. A `format` or a `type` it
     doesn't know is told apart from a mistake: it's a newer dalbo's, so the store is diverged.
   - Its JSON Schema is generated from it by a package script, for an editor or another reader,
     `packages/dalbo/schemas/dalbo-store.schema.json`, and held equal to it by a test.
   - **A person may edit `default`; only dalbo writes `version`.** `config` is how to open a store,
     `version` what it's at.
   - **A name in a `config` is its type's constant,** held by the schema: the file says where each
     store is, for whoever reads it, and can't send dalbo to another file. Should a store ever need
     another name, the literal widens then, and the file's shape doesn't change.
   - **No secret in it,** ever: it names Evolu's folder, never what its secrets hold. `--relay` still
     gives the relay's address.

   **No file moves or is renamed.** A version-1 dalbo in another worktree would find no
   `dalbo-db.sqlite`, make an empty one and write there, and the store would be two. It doesn't know
   the config, and isn't harmed by it.
   **The version,** one function, read before either store opens, changing nothing in the folder. (SQLite
   in WAL mode makes it harder than it looks: opened read only with no `-shm` beside it, the shared
   store's file is refused, "unable to open database file", tried 2026-12-13; read as immutable, it
   opens, and misses what's still in a `-wal`. How is cl-vk7's; that it changes nothing and reads a
   live store right is tested.)

   ```ts
   type StoreVersion =
     | { readonly is: "new" } // no config, and no component
     | { readonly is: "current" }
     | { readonly is: "older"; readonly stores: readonly StoreType[] }
     | { readonly is: "diverged"; readonly unknown: readonly MigrationName[] }; // a newer dalbo's, or a draft's
   ```

   Each component is judged, SQLite by its own list, Evolu by the config, and the folder is the
   worst of them: diverged, then older, then current. **A store that's there with no config, or whose
   `version` is null, is older:** version 1 made it, or its making was stopped partway. So Evolu alone has a version like any other: made by this dalbo, it's
   current; made by version 1, it's older. Where SQLite's list and the config disagree, SQLite's
   list is right for SQLite.
   A store with a version and no file (a SQLite file lost) is made again at the current version, as
   now, and the parity refusal says what to copy into it.
   **The config is written last,** whole, to a temporary file then renamed over: when a component
   is first made, and at the end of `facts migrate`. Stopped partway, the folder reads as older, and
   `facts migrate` finishes it.

   **A migration's identity is its name and its hash, both.** Read 2026-12-13: drizzle-orm
   1.0.0-rc.6 keeps `hash` (SHA-256 of `migration.sql`) and `name` (its folder) in
   `__drizzle_migrations`, and all five rows of the shared store have both, equal to the folders on
   this branch. drizzle itself chooses what to run by name alone, so a migration edited under the
   same name would be skipped in silence, and a regenerated draft, with a new name, would be run
   again over its own tables. Both are "diverged" here. (The parent's reason, that drizzle goes by
   its newest `created_at`, isn't so at this version; its answer stands.)
   An older store's list is a prefix of dalbo's; anything else that isn't the same list is
   diverged. Newer and diverged are one answer, since dalbo can't tell them apart.
   **Where it's asked:** `ctx.facts.open` and `openSqlite`, so no command opens a store without it;
   `drizzle`'s `migrate` runs only on a new store and in `facts migrate`. `relay` opens no facts and
   doesn't ask.

   ```text
   dalbo: STORE_OLDER: the store at <folder> was made by an older dalbo: <why>
     copy it aside and bring it up to date: pnpm dalbo facts migrate --author <me>; or set DALBO_STORE_DIR for a store of your own
   dalbo: STORE_DIVERGED: the store at <folder> is from a dalbo this one doesn't know: <what>
     a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside
   ```

   `<why>` is `it has no dalbo-store.json`, or the migrations it's missing, by name; `<what>` the
   migration, `format` or store type it doesn't know. Exit 2 each, as every refusal.

2. **`dalbo facts migrate`.**

   ```text
   usage: dalbo facts migrate [--author <agent>]

   Brings this repo's store to this dalbo's format: copies it aside, then adds what's missing.
   Writes no fact. Run it once on each machine, with no other dalbo command running.
   ```

   ```text
   $ pnpm dalbo facts migrate --author devalbo
   dalbo: copied to <folder>-before-<name>-<yyyymmddThhmmssZ>
     it holds the store's secrets, as the store does: delete it once you've checked the store
   dalbo: sqlite: nothing to add
   dalbo: evolu: devalbo, cl-albo1, cl-vk7, cl-ops1
   dalbo: the store at <folder> is current
   ```

   In order: the version read; SQLite's write lock taken, so no other dalbo writes to it; dalbo's
   components, and the config if there is one, copied to a folder beside the store's own, every
   file's permissions kept, the secrets with them (devalbo: "yes"), since a copy without them can't
   be restored; SQLite's migrations applied, all or none, as drizzle does; each author's Evolu
   database opened, which makes its tables; the config written. A copy that fails stops it with
   nothing changed. A migration that fails leaves SQLite as it was, says so, and names the copy. An
   Evolu database that fails to open is named, and since the config isn't written, the store is
   still older and running it again finishes it.
   **This slice adds no migration,** so on the shared store it only copies, opens each author's
   Evolu database and writes `dalbo-store.json`; with migrations to add, SQLite's line names each.
   On a current store it copies nothing, changes nothing, and says "already current". It prints no
   secret. Evolu has no lock across authors, which is why the usage says to run nothing else.

3. **What's tested here, with no new fact.** Two fixtures the tests make: a version-1 store (the five
   migrations there now, no `dalbo-store.json`), older for want of a config; and one with only the
   first four migrations, older by its list, so `facts migrate` is shown applying one. A third, with a
   migration dalbo doesn't know, is diverged. Version 1's facts in each come through unchanged, by
   id, author and fields.
   Every other test and scenario opens a fresh folder, so "new", as today; what they say a store's
   folder holds (`features/README.md`) comes to allow `dalbo-store.json`.

4. **From this slice on, dalbo from this branch refuses the shared store,** as the parent's 5 means it
   to: it has no config until the release migrates it, from `main`. So until then every command on
   the shared store, devalbo's writes and anyone's `slices`, is run from a checkout whose dalbo is
   version 1 (`main`'s head), never this branch or one that has merged it; and nobody runs `facts
   migrate` on the shared store before the release. A store of one's own (`DALBO_STORE_DIR`) is
   unaffected. Said in the README and `docs/dalbo/slice-lifecycle.md`'s by-hand notes.

5. **What it leaves to 003a2a:** every new fact, the new migration, and the fences; the store's code here is
   written to what the fences will hold it to (the parent's 9), the version's comparison free of
   `node:*` and `@evolu/*`, taking what was read as values.

6. **No dependency added or upgraded.**

## Implementation steps

cl-vk7's, in `implementation.md` on this slice's `.implementation` branch, brought in when both parts are
reconciled.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on its `.verification` branch, written without reading the
implementation, and brought in with it.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own (`DALBO_STORE_DIR`), never the shared one.

## Timings

From dalbo's own timings (`DALBO_TIMINGS=1`), before and after, on a copy of the shared store:
`slice add` and `slices`, for the config and version read at each open (1); `facts migrate`; and
`pnpm check` whole (33 s at `1e643a5`).

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

Dated entries; resume from the last.

- **2026-12-13:** Drafted by cl-albo1 as part of slice-003a2a, then split from it: devalbo, "yes,
  split it, store part first". Found while drafting: the parent's four cases leave out an Evolu
  database with no SQLite file (1); the copy `facts migrate` makes holds secrets (2); drizzle goes by
  a migration's name, not its newest `created_at` (1). The config file's shape is devalbo's, in the
  Interview; its names are slice-003a1's constants (`3f70f33`).
- **Next:** cl-rp1's review (cl-albo1 msg 105); then devalbo's approval, the amendment to
  slice-003a2's Design 5 with it.
