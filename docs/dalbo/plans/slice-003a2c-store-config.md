# slice-003a2c: the store: its config, its version, dalbo facts migrate

Branch `slice-003a2c-store-config`. Onto slice-003a2's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (`storeWhere.ts`, the store's config and its schema, the store's version, opening SQLite and Evolu), then commands (`storeChoice.ts`, `storeAccess.ts`, `facts copy`, `facts migrate`), then the CLI's usage; `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13** ("yes", asked whether they approved it as it stands,
the amendment to slice-003a2's Design 5 included, with cl-rp1 reading the new parts afterwards). cl-rp1
approved it at `2b4cfa6` with A to C, which are in; it reads what devalbo's interview changed since
(the Interview's last eight rows) with slice-003a2a's review, and what it finds is an amendment. This is its design and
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

| When       | Asked                                                                                                                | Answered, in their words                                                                                                                                                                                              | Leads to                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-13 | A store folder with an Evolu database and no SQLite file: which case is it?                                          | "we need to be able to distinguish evolu db file from non-evolu - maybe we need to standardize the store's layout/constituent components better"                                                                      | The store's layout, with a config file, `dalbo-store.json`, naming each store, its type, its own config and its version (Design 1): its shape devalbo's, the rows below. |
| 2026-12-13 | The file's shape                                                                                                     | "can we create a config object inside a standard dalbo-store.json config file, which provides config specifics (e.g. store type and store-specific config fields)?"                                                   | An entry a store: its `type`, a `config` of that type's own fields, its version (Design 1).                                                                              |
| 2026-12-13 | The same                                                                                                             | "file contents config should be backed by a zod schema and parsed in at run time"                                                                                                                                     | `storeConfigSchema` the source, its types inferred, parsed at each open (Design 1).                                                                                      |
| 2026-12-13 | `DALBO_STORE`, with the config                                                                                       | "maybe DALBO_STORE defines a store ID in the store config?"                                                                                                                                                           | Each entry has an `id`, which `DALBO_STORE` names; the pair an entry too (Design 1).                                                                                     |
| 2026-12-13 | (cl-vk7's, in slice-003a1) The stores' file names                                                                    | "i'm fine with using constant strings for expected filenames"                                                                                                                                                         | A name in a `config` is its type's constant, held by the schema (Design 1).                                                                                              |
| 2026-12-13 | Should the copy `facts migrate` makes include the Evolu secrets?                                                     | "yes"                                                                                                                                                                                                                 | Copied, permissions kept; the command says so, and to delete the copy once the store is checked (Design 2).                                                              |
| 2026-12-13 | Split 003a2a, the store part first?                                                                                  | "yes, split it, store part first"                                                                                                                                                                                     | The store's config, version and `facts migrate` in a subslice of their own, built before 003a2a (slice-003a2's plan, Design 1 as amended).                               |
| 2026-12-13 | (cl-rp1's finding 4) Which checkout runs commands on the shared store until the release?                             | "Main checkout on main (Recommended)"                                                                                                                                                                                 | The main checkout stays on `main`; cl-albo1 gets a worktree; a start is run with main's dalbo from the slice's folder (Design 4).                                        |
| 2026-12-13 | (cl-rp1's finding 11) A `default` in the config, shared by everyone on the machine?                                  | "Drop it (Recommended)"                                                                                                                                                                                               | No `default`: unset, `DALBO_STORE` is the `parity` entry (Design 1).                                                                                                     |
| 2026-12-13 | One of the store's files is gone: what should dalbo do?                                                              | "Refuse, name the fix (Recommended)"                                                                                                                                                                                  | Every command refused but `facts copy`, which fills it (Design 1).                                                                                                       |
| 2026-12-13 | Who may change `dalbo-store.json`?                                                                                   | "i fail to see how you can really prevent #2"                                                                                                                                                                         | Not claimed: anyone can edit a text file, so dalbo checks what it reads, each time (Design 1).                                                                           |
| 2026-12-13 | What becomes of the copy `facts migrate` makes?                                                                      | "it should be there as an obvious backup, and i can delete it, but warn me if i end up creating too many backups"                                                                                                     | A backup, named as one; dalbo deletes none; too many is said (Design 2).                                                                                                 |
| 2026-12-13 | Should `dalbo-store.json` say which repo it's for?                                                                   | "Yes, and check it (Recommended)"                                                                                                                                                                                     | Its `repo`, checked at each open (Design 1).                                                                                                                             |
| 2026-12-13 | Where do backups go?                                                                                                 | "One backups folder (Recommended)"                                                                                                                                                                                    | `backups/<repo>-<time>/`, beside the stores (Design 2).                                                                                                                  |
| 2026-12-13 | How many is too many, and when is it said?                                                                           | "Over 3, when adding one (Recommended)"                                                                                                                                                                               | At the fourth, by `facts migrate` alone, listing them (Design 2).                                                                                                        |
| 2026-12-13 | A command to put a backup back?                                                                                      | "By hand, steps given (Recommended)"                                                                                                                                                                                  | The steps printed; `dalbo facts restore` to the backlog (Design 2).                                                                                                      |
| 2026-12-13 | What would convince you the store part works?                                                                        | "You see the rehearsal (Recommended)"                                                                                                                                                                                 | A short report for devalbo before the release, the backup put back once in it (slice-003a2's Done when).                                                                 |
| 2026-12-13 | Seven amendments after approval, three from cl-rp1's round 3 (I to K), four from cl-vk7's questions (Q1 to Q4)?      | "yes, approve all seven amendments"                                                                                                                                                                                   | Marked "Amended, 2026-12-13" in Designs 1, 2 and 4.                                                                                                                      |
| 2026-12-13 | (cl-rv1's Q2) One store brought up and another missing: what's said?                                                 | "i don't see how we can get into this situation, i don't think dev parity stores should be aware of each other via migration"                                                                                         | Each store judged, brought up and reported on its own; a command judges only the stores it opens (Designs 1, 2).                                                         |
| 2026-12-13 | Should one store's trouble stop a command that opens only another?                                                   | "having multiple stores other than in a test or dev setting is an anti-pattern"                                                                                                                                       | A repo has one store; the pair is asked for, to develop dalbo (Design 1).                                                                                                |
| 2026-12-13 | The one store a new repo gets, until the JSON store?                                                                 | "Wait for the JSON store"                                                                                                                                                                                             | None picked: the first command to make one says which (Design 1); the normal one is slice-003a3's to settle.                                                             |
| 2026-12-13 | This repo's own store, the pair?                                                                                     | "Yes, keep the pair here (Recommended)"                                                                                                                                                                               | It stays, its `parity` entry saying it's for developing dalbo (Design 1).                                                                                                |
| 2026-12-13 | (cl-rv1's Q4) A backup put back: the folder, or dalbo's own files?                                                   | "yes, only move dalbo's own files"                                                                                                                                                                                    | Three commands over `dalbo-*` (Design 2).                                                                                                                                |
| 2026-12-13 | (cl-rv1's Q1 and Q3) `facts migrate` with no store; the words not given?                                             | "Approve all three (Recommended)"                                                                                                                                                                                     | Nothing made, said, exit 0 (Design 2); the words (Designs 1, 2).                                                                                                         |
| 2026-12-13 | (cl-rv1's Q5) A line in `DALBO_TIMINGS` for the judging?                                                             | "no, we should be capturing this through tests, shouldn't we?"                                                                                                                                                        | None: a test holds it judged once a command; the Timings are read from the whole's.                                                                                      |
| 2026-12-13 | (cl-rv1's msg 24) Put back from a backup the whole store, or only the part that's gone wrong?                        | "yes"                                                                                                                                                                                                                 | Only the bad part, then `facts copy` from the good one, so no fact since the backup is lost (Design 1).                                                                  |
| 2026-12-13 | (of the last row) Defer backups?                                                                                     | "i didn't mean backups, but figuring out automated restore logic"                                                                                                                                                     | Backups made as designed; how one is put back, by hand or by dalbo, deferred to backlog item 78 (Design 2).                                                              |
| 2026-12-13 | (cl-rp1's L) A pair's migration stopped partway comes out as one store: what should it do?                           | "facts migrate shouldn't work on a pair... it should be done one store at a time... if the config has a dev parity store, each of its stores need to migrate on their own"                                            | `facts migrate` brings up one store, named by `DALBO_STORE`; a pair's are migrated one by one (Design 2).                                                                |
| 2026-12-13 | (cl-rp1's M) Two stores and no `parity` entry?                                                                       | "Refuse it (Recommended)"                                                                                                                                                                                             | Refused as a config's mistake (Design 1).                                                                                                                                |
| 2026-12-13 | (cl-vk7's msg 35) One writer's lock for dalbo, item 43's writes taking this one later?                               | "yes"                                                                                                                                                                                                                 | `dalbo-store.lock` is dalbo's one writer's lock; here, taken for the store's shape only (Design 1).                                                                      |
| 2026-12-13 | (cl-vk7's and cl-rv1's last questions) A folder with no config, holding a pair: `facts migrate` to write the config? | "on install or setup the config should be setup, or if the config is missing, dalbo should walk the user through setting it up... in our case, we're in a dev case in that config never existing before this session" | No command writes a config as a side effect: a folder with no config is refused, and set up on purpose (Design 1).                                                       |
| 2026-12-13 | Where does the setup live?                                                                                           | "dalbo init, now"                                                                                                                                                                                                     | `dalbo init` built here, the store's part of backlog item 42 (Design 1).                                                                                                 |
| 2026-12-13 | How does it walk you through it?                                                                                     | "Asks in a terminal, flags too (Recommended)"                                                                                                                                                                         | It asks in a terminal; given `--store`, it asks nothing (Design 1).                                                                                                      |

**It amends slice-003a2's approved Design 5,** whose four cases were read from SQLite's list alone
("SQLite's list, before any open"): the version is read from `dalbo-store.json` and SQLite's list
together. Approved with this design, 2026-12-13.

## Goal

- A store's folder says what it holds: `dalbo-store.json`, each store with its id, its type, its own
  config and its version. dalbo opens stores from it, and `DALBO_STORE` names one by its id.
- A store made by an older dalbo is never changed by opening it: the command is refused, naming
  `pnpm dalbo facts migrate`, which copies the store aside and brings it up to date.
- A repo has the one store it asked for; the pair only where it's asked for, as here.

## Done when

- [x] The store's version: new, current, older (each reason), diverged (each), missing and unlisted, for SQLite alone, Evolu alone and the pair, each opened or refused as Design 1 says, and nothing but the lock file changed in the folder by a refusal: tests, and scenarios for older, diverged and missing.
- [x] Two processes: two first opens at once, of the same store and of different ones, leave one store, whole and current; an open during another's first waits, and isn't told older: tests (Design 1).
- [x] No store opened without the folder judged, once a command: by type, shown by a line that doesn't compile (Design 1).
- [x] `dalbo-store.json` names every store in the folder with its type, config and version, and a store is opened from it, after a first open in each store's set and after `facts migrate`: tests (Design 1).
- [x] `dalbo-store.json` parsed by its zod schema at each open: a bad field, a file or folder name that isn't its type's, an id given twice and no store each refused in words, a `format` or type it doesn't know read as diverged, the file unchanged by each: tests, and a scenario for a bad field (Design 1).
- [x] Every command but `dalbo init` refused on a folder with no config (`STORE_NOT_SET_UP`), saying what's in it, nothing made or changed. `dalbo init`: asked in a terminal, each choice; given `--store`, nothing asked, each of the three; not in a terminal and not given, refused; on version 1's pair and on each of its stores, the config written with each at the version read, no store changed; a store not kept left and named; on a folder with a config, nothing changed; stopped, then run again: tests, and scenarios (Design 1). After `init`, `DALBO_STORE` opens the entry with that id (one of the three words; another name is slice-003a3's, amended); unset, the `parity` entry or the one store there is; an id not there refused, naming those that are: the features' three sets, ALL-16 and ALL-19 as they come to read (Design 1).
- [x] `dalbo facts migrate` on a version-1 store: copied aside, secrets and permissions with it, each step printed, every fact's id, author and fields the same after; on one missing a migration, the migration applied; on a current store, "already current", each exit 0 with nothing made, and on a folder not set up, refused; on a diverged one, refused; stopped after each step, a backup stopped partway never taken for whole, finished by running it again, a fourth backup said, with the list; the backup's files and permissions the store's, compared; a second process's write refused while it copies; an invented fact's table made in SQLite and Evolu: tests, and scenarios in each store's set (Design 2, 3).
- [x] `STORE_LOCKED`, `STORE_UNREADABLE`, `STORE_MISSING` in each of its wordings, `MIGRATE_FAILED` at each step and `DALBO_UNRELEASED`: tests (Designs 1, 2).
- [x] A command with one of the pair not stopped by the other's trouble: tests (Design 1).
- [x] An unreleased dalbo, by its commit or by changes not committed, refused `facts migrate` on the shared store and not on one of its own, and a released one not: tests, git faked (Design 4).
- [x] The main checkout's rule, and how a slice is started, in the README, AGENTS.md, the lifecycle and `/dalbo` (Design 4).
- [x] A store opened for another repo refused, naming both; none checked under `TEST_DALBO_STORE_DIR`: tests (Design 1).
- [x] The config's JSON Schema file, checked equal to its source by a test (Design 1).
- [x] The timings below measured, before and after.
- [x] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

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
   | the lock    | `dalbo-store.lock`, **new**                     | held while the store or its config changes; empty                 | none                                 |
   | `relay`     | `dalbo-db-relay/`                               | Evolu's relay                                                     | none: dalbo doesn't change it        |
   | not dalbo's | anything else (`facts.sqlite`, `aside-…` today) | left alone, never opened or copied                                | none                                 |

   **`dalbo-store.json` is the store's config** (devalbo, 2026-12-13: "can we create a config object
   inside a standard dalbo-store.json config file, which provides config specifics (e.g. store type
   and store-specific config fields)?"): an entry a store, each with an `id`, its `type`, a `config`
   of that type's own fields, and the version it's at. This repo's, a pair:

   ```json
   {
     "format": 1,
     "repo": { "id": "a5e9d7879587", "name": "dalbo-mono-repo" },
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
         "version": { "name": "20261206171733_facts", "hash": "8551454e4fe7…" }
       },
       { "id": "parity", "type": "parity", "config": { "stores": ["sqlite", "evolu"] } }
     ],
     "relay": { "folder": "dalbo-db-relay" }
   }
   ```

   **A repo has one store; the pair is for developing dalbo** (devalbo, 2026-12-13: "having multiple
   stores other than in a test or dev setting is an anti-pattern"). The config above is this repo's,
   which keeps the pair ("Yes, keep the pair here"); a repo that only uses dalbo has one entry. **Amended, 2026-12-13:**
   a new store was the pair before.
   **A store is set up by `dalbo init`, and a folder with no config by nothing else** (devalbo,
   2026-12-13: "on install or setup the config should be setup, or if the config is missing, dalbo
   should walk the user through setting it up"; then "dalbo init, now"). Every other command, given a
   folder with no config, is refused, whatever's in it:

   ```text
   dalbo: STORE_NOT_SET_UP: <folder> has no dalbo-store.json   [new: and no store; or: it holds <stores>, made by an older dalbo]
     set it up: pnpm dalbo init --author <me>
   ```

   **`dalbo init`** (the store's part of backlog item 42; its first person and the rest stay there):

   ```text
   usage: dalbo init [--store sqlite|evolu|parity] [--author <agent>]
   ```

   **What it prints** (clarified, 2026-12-13, from cl-rv1's msg 37: the design gave the usage alone;
   cl-albo1's entries, brought to step 3's words, which stand, cl-rv1's INIT-01 to 03 passing on them):

   ```text
   $ pnpm dalbo init --store parity --author devalbo        [a folder version 1 made]
   dalbo: <folder> holds what an older dalbo made, with no config: sqlite at 20261206171733_facts, evolu at 20261206171733_facts
   dalbo: wrote <folder>/dalbo-store.json: sqlite at 20261206171733_facts; evolu at 20261206171733_facts; parity, the pair of sqlite and evolu

   $ pnpm dalbo init --store sqlite --author devalbo        [a new folder]
   dalbo: <folder> holds no store yet
   dalbo: made sqlite, whole
   dalbo: wrote <folder>/dalbo-store.json: sqlite at 20261206171733_facts

   $ pnpm dalbo init --author devalbo                       [a folder already set up]
   dalbo: <folder> is set up: sqlite at 20261206171733_facts; evolu at 20261206171733_facts; parity, the pair of sqlite and evolu
   dalbo: nothing changed

   $ pnpm dalbo init --store sqlite --author devalbo        [version 1's pair, one store kept]
   dalbo: <folder> holds what an older dalbo made, with no config: sqlite at 20261206171733_facts, evolu at 20261206171733_facts
   dalbo: left evolu as it is: the config doesn't name it, so commands refuse it until it's moved out of <folder>
   dalbo: wrote <folder>/dalbo-store.json: sqlite at 20261206171733_facts
   ```

   In a terminal with no `--store`, the found line, then the question on stderr, the pair said to be for
   developing dalbo (with nothing there, `sqlite` and `evolu` alone):

   ```text
   which store should this repo keep?
     1. sqlite: one SQLite file
     2. evolu: Evolu's databases, one an author
     3. parity: both, kept equal, for developing dalbo
   which, 1 to 3?
   ```

   **Not in a terminal and not given:**

   ```text
   dalbo: STORE_REQUIRED: which store to set up isn't given, and there's no terminal to ask in
     say it: --store sqlite, evolu or parity
   ```

   Exit 0 for each of the first four; 2 for the refusal. A version is named as it's read; "made by an
   older dalbo" only when there's no config.

   - **It looks first, and says what it found:** nothing; or the stores an older dalbo made, each at
     the version it reads (SQLite by its list; Evolu by version 1's newest migration,
     `20261206171733_facts`, the only dalbo that made Evolu with no config). This repo's shared store is
     that case: "a dev case in that config never existing before this session" (devalbo).
   - **It asks which, in a terminal** ("Asks in a terminal, flags too"): one store, or the pair, for
     developing dalbo, said so. With nothing there it offers `sqlite` and `evolu`, picking neither
     until the JSON store settles which is the normal one ("Wait for the JSON store", slice-003a3's).
     With stores there, it offers what's there, and the pair only when both are.
   - **Given `--store`, it asks nothing,** so a command block or a test runs it; not in a terminal and
     not given, it's refused, saying the flag. A store it isn't told to keep is left as it is and
     named, never deleted; the config then doesn't list it, and every command says it's unlisted until
     it's moved out.
   - **It writes the config whole,** under the lock: each store it keeps, its version as read, made
     whole first when it isn't there, and the `parity` entry for the pair. **It changes no store it
     finds:** one at an older version stays older, and `facts migrate` brings it up after.
   - **Run on a folder with a config,** it says what the config holds and changes nothing, exit 0.

   **Then the config says,** and `DALBO_STORE` isn't needed: unset, a command opens the `parity` entry
   if there is one, and otherwise the one store there is. Set, it names an entry by its `id` (devalbo,
   2026-12-13: "maybe DALBO_STORE defines a store ID in the store config?"), as `sqlite` alone for a
   look at one of the pair. The ids given are the three words it takes today.
   **Amended, 2026-12-13** (devalbo, "yes", at the reconciliation; cl-rv1's msg 41, V20): it takes those three words
   alone in this slice; an id of another name, which only a config edited by hand has, is slice-003a3's, where
   stores are added that way.
   - **A store is made whole:** what's asked for, all of it, then the config, under the lock. So every
     entry has a version, and one never made isn't in the config. Nothing is added to a store after;
     how one store becomes a pair isn't here.
   - **The pair is an entry too,** of type `parity`, its config the ids it keeps equal. It keeps
     nothing itself, so it has no version.
   - **An id the config doesn't have is refused** (`VALUE_INVALID`, as now), naming the ids it has.
   - **A command judges the stores it opens, and no other** (devalbo: "i don't think dev parity stores
     should be aware of each other"): `DALBO_STORE=sqlite` isn't stopped by Evolu's trouble. The pair's
     commands open both.
   - **Judging less leaves none of the pair behind unseen** (cl-rp1's round 4): only `DALBO_STORE`
     naming one of them writes to it alone, as before, and the pair's next read names every gap.
   - `facts migrate` works on one store, the one `DALBO_STORE` names (2). `facts copy` is the pair's: with one store it says there's nothing to copy between, exit 0.
   - **The relay isn't an entry:** it holds no facts a command could open, so it has a field of its
     own.

   **A zod schema is its source, and it's parsed at run time** (devalbo, 2026-12-13: "file contents
   config should be backed by a zod schema and parsed in at run time"). The types are inferred from
   the schema, never written beside it:

   ```ts
   const versionSchema = z.strictObject({ name: migrationNameSchema, hash: migrationHashSchema });
   // dalbo's newest migration when the store was made or last brought up to date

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
     repo: z.strictObject({ id: repoIdSchema, name: repoSchema }).nullable(), // null: TEST_DALBO_STORE_DIR
     stores: z.array(storeEntrySchema),
     relay: z.strictObject({ folder: z.literal(STORE_FILES.relay) }),
   });
   export type StoreConfig = Inferred<typeof storeConfigSchema>;
   ```

   Refined, each refused in words: an id is given once; one entry of each type at most, and one `sqlite` or `evolu` at least; two of them only with a
   `parity` entry (cl-rp1's M; devalbo: "Refuse it"), which names one `sqlite` and one `evolu`, what `DevParityStore` can pair. One of each, for now: the parity words, `facts copy` and the timings name a
   store by its type.

   - **Parsed each time a store is opened,** before SQLite or Evolu is, and nothing reads the file
     another way: past the parse, the code has a `StoreConfig`, its ids, names and paths branded.
     What dalbo writes is parsed by the same schema first.
   - **What doesn't parse is refused** (`STORE_CONFIG_INVALID`, exit 2), naming the file, the field
     and what's wrong in words, never a zod error, and never rewritten. A `format` or a `type` it
     doesn't know is told apart from a mistake: it's a newer dalbo's, so the store is diverged.
   - Its JSON Schema is generated from it by a package script, for an editor or another reader,
     `packages/dalbo/schemas/dalbo-store.schema.json`, and held equal to it by a test.
   - **Anyone can edit it, so dalbo trusts nothing in it unread** (devalbo, 2026-12-13, of only dalbo
     writing it: "i fail to see how you can really prevent #2"). dalbo writes it, and a person has no
     need to; a person who does is caught by the parse, or by the judging below, or has made an edit
     that does no harm. The one edit it can't catch is Evolu's `version`, a claim already (below).
   - **It says which repo the store is for, and dalbo checks** (devalbo: "Yes, and check it"): the repo's
     id, which names the folder, and its name, for a person reading. Opened for a repo with another id,
     it's refused (`STORE_WRONG_REPO`), naming both. **Amended, 2026-12-13** (cl-rp1's J): the folder is
     always named by this repo's id, whatever `DALBO_STORE_DIR` says, so a mismatch means another
     repo's store was copied or renamed into this one's place, and what's to do is move it aside. It's
     judged first, since nothing else about the store matters then. The name is never checked, since a repo may be renamed; `facts migrate` writes the one it
     has now (**amended, 2026-12-13,** devalbo, "yes": it keeps the old one for now, which nothing reads but a
     refusal's words; a nit, for the next touch). Under `TEST_DALBO_STORE_DIR` git isn't asked for an id, so it's null, and not checked.
   - **A name in a `config` is its type's constant,** held by the schema: the file says where each
     store is, for whoever reads it, and can't send dalbo to another file. Should a store ever need
     another name, the literal widens then, and the file's shape doesn't change.
   - **No secret in it,** ever: it names Evolu's folder, never what its secrets hold. `--relay` still
     gives the relay's address.

   **No file moves or is renamed.** A version-1 dalbo in another worktree would find no
   `dalbo-db.sqlite`, make an empty one and write there, and the store would be two. It doesn't know
   the config, and isn't harmed by it.
   **The version,** one function, read before either store opens, changing nothing in the folder. (SQLite
   in WAL mode makes it harder than it looks: opened read only, Node's makes a `-shm` and a `-wal`;
   read as immutable, it changes nothing, and misses what's still in a `-wal`. How is cl-vk7's; that it
   changes nothing and reads a live store right is tested. **Corrected, 2026-12-13,** from cl-vk7's
   runs: this said Node's was refused, as the `sqlite3` command is.)

   ```ts
   type StoreVersion =
     | { readonly is: "not-set-up"; readonly found: readonly StoreType[] } // no config; found may be none
     | { readonly is: "wrong-repo"; readonly holds: RepoId }
     | { readonly is: "current" }
     | { readonly is: "older"; readonly why: readonly OlderWhy[] }
     | { readonly is: "diverged"; readonly unknown: Unknown }
     | { readonly is: "missing"; readonly stores: readonly StoreId[] } // a version, and no file
     | { readonly is: "unlisted"; readonly stores: readonly StoreType[] }; // a config, and a store it doesn't name
   type OlderWhy = {
     readonly why: "migrations";
     readonly store: StoreId;
     readonly missing: readonly MigrationName[];
   };
   type Unknown = // a newer dalbo's, or a draft's
     | { readonly migration: MigrationName }
     | { readonly format: number }
     | { readonly storeType: string };
   ```

   Each store a command opens is judged, SQLite by its own list, Evolu by the config, and what's said is
   the worst of them: wrong repo, diverged, unlisted, older, missing, current. Older before missing (cl-rp1's round 2, C), or
   `facts copy`, filling the missing one, would open the older, which changes it: `facts migrate`
   brings up the stores that are there, then `facts copy` fills the other. **A folder with no config is judged no further:** it's
   `not-set-up`, whatever's in it. So Evolu has a version like any other, from the config `init` wrote. Where SQLite's list and the config disagree, SQLite's list is
   right for SQLite. **The relay doesn't count:** a folder with only `dalbo-db-relay/`, or only the
   lock, is new (cl-rp1's 6b).
   **Evolu's version is a claim, not a reading** (cl-rp1's 6a): one for the folder, though there's a
   database an author, and a version-1 dalbo opening as a new author makes one with version 1's
   tables in a folder marked current. That's safe only because Evolu adds the tables it lacks
   whenever it opens, and every change so far only adds. A change that doesn't can't rest on this
   version, and needs one an author.
   **A lost store isn't made again in silence** (cl-rp1's 7): with a version and no file, every
   command is refused (`STORE_MISSING`), naming the file. `facts copy` alone goes on: it fills a
   new store in a folder of its own from the others, closes it, then renames it into place, so one stopped partway is
   still missing, never a part-filled store read as whole (G). Evolu's, filled by each author for
   their own facts, can't be: there the parity refusal names who's left. With one store, or none left to copy from, the newest backup is named (words below).
   **Amended, 2026-12-13** (cl-vk7's Q4): a lost Evolu folder has lost its secrets too. `facts copy`
   brings the facts back under a new group secret, and what a relay or another machine holds under the
   old one can't be read again. So for Evolu's the words say that, and name the newest backup, which has
   them:

   ```text
   dalbo: STORE_MISSING: dalbo-db-evolu isn't in <folder>, and dalbo-store.json says it was made
     its secrets went with it; the newest backup has them: <backup>   [none: no backup has them]
     or fill it from the others under new secrets, what a relay holds under the old ones lost: pnpm dalbo facts copy --author <me>
   ```

   **An entry taken out of the config** while its store is there is `unlisted` (cl-rp1's 6c): refused,
   naming the store and the file, since dalbo can't tell a mistake from a wish.
   **One lock for the store's shape** (cl-rp1's 5). **It's dalbo's one writer's lock** (devalbo, 2026-12-13, of
   cl-vk7's msg 35: "yes"): backlog item 43's writes take this lock later, not a second one, and not a
   file whose being there is the lock, which a crash would leave to block every write. Making a store, making or changing the config, and
   the whole of `facts migrate` are done holding `dalbo-store.lock`, and the config is read again once
   it's held, so two first opens can't each write over the other. A command about to say older,
   for any reason, takes the lock and looks again first (cl-rp1's round 2, B: a store being made has
   its files before its config). The lock is let go when its holder ends,
   however it ends (so not a file whose being there is the lock), and is waited for as SQLite's is,
   then refused in words. An open that changes nothing doesn't take it. The lock file is the one thing
   a refusal may leave in the folder, and nothing else in dalbo opens it, or the lock is dropped as
   SQLite's was (H). It can be had with no dependency: `BEGIN EXCLUSIVE` through `node:sqlite` on the
   empty file kept a second process out and was let go on `kill -9` (cl-rp1, run). Tested with two processes: two first opens at once,
   of the same store and of different ones, the second finding what the first made; and an open during
   another's first.
   **The config is written last,** whole, to a temporary file then renamed over: once a store is whole, and at the end of `facts migrate`. Stopped while `init` makes a store, the folder
   has no config: refused as not set up, and `init`, run again, finds what was made and finishes it.

   **A migration's identity is its name and its hash, both.** Read 2026-12-13: drizzle-orm
   1.0.0-rc.6 keeps `hash` (SHA-256 of `migration.sql`) and `name` (its folder) in
   `__drizzle_migrations`, and all five rows of the shared store have both, equal to the folders on
   this branch. drizzle itself chooses what to run by name alone, so a migration edited under the
   same name would be skipped in silence, and a regenerated draft, with a new name, would be run
   again over its own tables. Both are "diverged" here. (The parent's reason, that drizzle goes by
   its newest `created_at`, isn't so at this version; its answer stands.)
   An older store's list is a prefix of dalbo's; anything else that isn't the same list is
   diverged. Newer and diverged are one answer, since dalbo can't tell them apart.
   **Asked once a command, and held by type** (cl-rp1's 10): the folder is judged once, and what opens
   a store (`ctx.facts.open`, `openSqlite`, each other author's reader) takes the judged store as a
   value, which only the judging gives, so none can be opened without it, and the pair doesn't judge
   the folder again for each author. `drizzle`'s `migrate` runs only on a new store and in `facts
   migrate`. `relay` opens no facts and isn't judged.

   ```text
   dalbo: STORE_OLDER: the store at <folder> was made by an older dalbo: <why>
     bring it up to date, one store a run, the pair refused until both are: DALBO_STORE=<store> pnpm dalbo facts migrate --author <me>
   dalbo: STORE_OLDER: the store at <folder> was made by an older dalbo than this one, which isn't released: its commit didn't land on main
     run main's dalbo on it, or set DALBO_STORE_DIR for a store of your own
   dalbo: STORE_DIVERGED: the store at <folder> is from a dalbo this one doesn't know: <what>
     a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside
   dalbo: STORE_MISSING: <file> isn't in <folder>, and dalbo-store.json says it was made
     fill it from the others: pnpm dalbo facts copy --author <me>
   dalbo: STORE_WRONG_REPO: the store at <folder> is <name>'s (<id>), and this repo is <name> (<id>)
     it was copied or renamed into this repo's place: move that folder aside
   dalbo: STORE_UNLISTED: <file> is in <folder>, and dalbo-store.json doesn't name it
     put its entry back, or move it out of the folder
   dalbo: STORE_MISSING: <file> isn't in <folder>, and dalbo-store.json says it was made   [no store left to copy from]
     the newest backup: <backup>   [none: there's no backup]
     or start with an empty store: move dalbo-store.json aside
   dalbo: STORE_CONFIG_INVALID: <folder>/dalbo-store.json isn't a store's config
     <field>: <what it should be>   [a line each]
     put it right: dalbo won't change it
   dalbo: STORE_LOCKED: another dalbo is making or migrating the store at <folder>
     run this again once it's done
   dalbo: STORE_UNREADABLE: <file> isn't a SQLite database
     move it aside and fill it from the other store: mv "<file>" "<file>-aside-<time>", then pnpm dalbo facts copy --author <me>
     [with one store] the newest backup: <backup>
   ```

   `<why>` is each `OlderWhy` in words, the migrations by name; `<what>` the `Unknown`. The second
   `STORE_OLDER` is an unreleased dalbo's, on the shared store (4). **Amended, 2026-12-13** (cl-vk7's
   Q3): `STORE_LOCKED`, the lock not had in 10 seconds, and `STORE_UNREADABLE`; and (cl-rv1's Q3)
   `STORE_CONFIG_INVALID`'s words and those for nothing left to copy from. What's in square brackets
   says when, and isn't printed. Exit 2 each, as every refusal.

2. **`dalbo facts migrate`.**

   ```text
   usage: DALBO_STORE=<store> dalbo facts migrate [--author <agent>]

   Brings one of this repo's stores to this dalbo's format: backs it up, then adds what's missing.
   Writes no fact. Run it once a store, on each machine, with no other dalbo command running.
   ```

   ```text
   $ DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo
   dalbo: backed up sqlite to ~/.local/share/dalbo/backups/dalbo-mono-repo-a5e9d7879587-sqlite-2026-12-13T05-30-12Z
     it holds the store, as the store does: yours to delete once you've checked it
   dalbo: sqlite: current, nothing to add
   $ DALBO_STORE=evolu pnpm dalbo facts migrate --author devalbo
   dalbo: backed up evolu to ~/.local/share/dalbo/backups/dalbo-mono-repo-a5e9d7879587-evolu-2026-12-13T05-30-14Z
     it holds the store's secrets, as the store does: yours to delete once you've checked it
   dalbo: evolu: current, for devalbo, cl-albo1, cl-vk7, cl-ops1
   ```

   **One store at a time** (devalbo, 2026-12-13: "facts migrate shouldn't work on a pair... it should be
   done one store at a time... if the config has a dev parity store, each of its stores need to
   migrate on their own"; cl-rp1's L). It takes the store `DALBO_STORE` names, `sqlite` or `evolu`;
   with the `parity` entry, or unset with a pair, it's refused, naming the stores to run it for. It
   backs up, migrates and writes the version of that store alone, so a pair is never made one by a
   stop: what's stopped is that store, still older, and run again it finishes. Its backup is of that
   store, named with it.

   In order, under the store's lock (1), each step as cl-rp1's runs have it (round 1's 1 and 2, round 2's A and F):
   1. **Judged.** Current: "already current", nothing copied or changed, exit 0. **Not set up:** refused, as any command
      is, saying `dalbo init` (cl-rv1's Q1, before `init`, had it say there was nothing to migrate). Diverged or
      unlisted: refused as any command is. Older: on. **Missing:** refused, as any command is.
   2. **Backed up,** every file's permissions kept, the secrets with them (devalbo: "yes"),
      since a copy without them can't be restored. **SQLite's file through SQLite,** `VACUUM INTO` from
      a second connection while the first holds the write lock: copying its files instead drops that
      lock in silence (POSIX lets go of a process's locks on a file when it closes any handle to it,
      the `-shm` included), and another dalbo can write while the copy is made.
      The copy is then given the file's permissions, which `VACUUM INTO` doesn't keep: 600 became 644
      (F, run). Evolu's files are
      copied as files; they've no lock to lose, or to hold. **Clarified, 2026-12-13** (the crossed approval, cl-rv1's F1,
      tried by cl-albo1 on a scratch store): SQLite's writes are refused while it copies because the
      first connection holds `BEGIN IMMEDIATE` the whole time, the second running `VACUUM INTO`; without
      the hold, another process wrote during the copy. Evolu's aren't refused: no lock spans its
      authors, so its copy is whole only if nothing else runs, as the usage says. The done-when line's
      "a second process's write refused" is SQLite's.
   3. **The write lock let go, and the version read again,** since drizzle's `migrate` opens a
      transaction of its own and can't run inside one. A version-1 dalbo's write in the gap is in the
      store and not in the copy: kept, and why the usage says to run nothing else.
   4. **SQLite's migrations applied,** all or none, as drizzle does.
   5. **Each author's Evolu database opened as a reader is** (`openEvoluReader`), **and one fact type
      listed from it before it's closed,** which is what makes its tables: Evolu's open returns before
      its worker has made them, so one opened and closed at once gains none (cl-rp1's round 2, A, run).
      No relay, no sync, and none made for an author who has none, the runner included. The test can't
      look by opening it again, since that makes the tables; the file's growth is one sign.
   6. **The config written.**

   Stopped or failed at 2, nothing in the store has changed; at 3 to 5, it's still older, SQLite
   whole either way, and running it again finishes it. It names the step that failed and the backup:

   ```text
   dalbo: MIGRATE_FAILED: <backing up | sqlite's migrations | evolu, for <author> | the config>: <why>
     nothing was lost: run it again; as it was before: <backup>   [backing up: nothing was changed: run it again]
   dalbo: DALBO_UNRELEASED: this dalbo isn't released: <its commit didn't land on main | it has changes not committed under packages/dalbo>
     run main's dalbo on the shared store, or set DALBO_STORE_DIR for a store of your own
   ```

   **Backups are kept where they're plainly backups** (devalbo: "it should be there as an obvious
   backup, and i can delete it, but warn me if i end up creating too many backups"): in `backups/`,
   beside the stores' folders, each named for its repo (a `/` in the name written `-`) and the time,
   UTC. dalbo never deletes one. **Over 3 of a repo's, `facts migrate` says so** ("Over 3, when adding
   one") (**clarified, 2026-12-13,** the reconciliation's M4: counted a store at a
   time, since a run backs up one store, and its list that store's), and no other command does: each, oldest first, with its date and size, and that they hold
   secrets. **Amended, 2026-12-13** (cl-rp1's I): a
   backup is made under its name with `-partial` on the end, and renamed once every file and permission
   is in place, so one stopped partway is never taken for whole. Only whole ones are counted; a
   `-partial` one is said, to delete. A run after a stop makes another, and names any whole one the
   stopped run left: that's the store as it was before, the one to keep.
   **The backup's name** has the repo's id as well as its name, `dalbo-mono-repo-a5e9d7879587-<time>`,
   since a name may change and two repos may share one. **The relay's folder is in it,** since putting
   a backup back moves it aside; a relay still running is said to be stopped first.
   **For a test** (cl-rp1's K), whose `TEST_DALBO_STORE_DIR` is the store's folder itself, `backups/`
   is beside that folder as anywhere, so the tests give a store folder with a parent of its own.

   ```text
   dalbo: dalbo-mono-repo has 4 backups, each with the store's secrets:
     2026-12-13T05-30-12Z  1.3 MB
     …
     yours to delete, in ~/.local/share/dalbo/backups: the oldest first, once you've checked the store
   ```

   **How a backup is put back is deferred** (devalbo, 2026-12-13: "i didn't mean backups, but figuring
   out automated restore logic"): to backlog item 78, by hand or by dalbo, the whole store or only what's
   gone wrong. What this slice says is where the backup is; no refusal and no output gives steps to put
   it back. What was settled for it is kept for item 78: only what's gone wrong put back, then `facts
   copy` from the good store, so nothing since is lost (devalbo, of cl-rv1's msg 24, "yes"); and by
   dalbo's own files, `dalbo-*`, `-wal`, `-shm` and the relay's folder with them, the rest left alone
   ("yes, only move dalbo's own files"). The relay's folder is in a backup.
   **This slice adds no migration,** so on the shared store it only copies, opens each author's
   Evolu database and writes `dalbo-store.json`; with migrations to add, SQLite's line names each.
   It prints no secret. Evolu has no lock across authors, which is why the usage says to run nothing else.

3. **What's tested here, with no new fact.** The judging and `facts migrate` take the schema they bring
   a store to (the facts, the tables, the migrations) as an argument, as `openSqliteStore` and
   `openEvoluStore` do. So a test passes one with **an invented fact** and a migration of its own, and
   shows the path slice-003a2a will use, Evolu making a table included (cl-rp1's 8: with the real
   schema alone, a version-1 Evolu database has every table already, and nothing is shown).
   The stores the tests make: version 1's, the pair; version 1's, each store alone; one with only the first
   four migrations, set up by `init`; one whose `init` was stopped partway; one with a migration dalbo
   doesn't know. Version 1's facts come through each unchanged, by id, author and fields. And a second
   process writing while `facts migrate` copies: refused, and the copy whole.

   Every other test and scenario sets its store up first, by `dalbo init --store` with its set's store,
   in the step that makes its workspace; what they say a store's
   folder holds (`features/README.md`) comes to allow `dalbo-store.json`.

4. **Until the release, only `main`'s dalbo is used on the shared store, and the code holds it to
   that** (cl-rp1's 3 and 4). Once this slice lands on slice-003a2, dalbo from that branch finds the
   shared store older, and refuses it.
   - **An unreleased dalbo never migrates the shared store.** `facts migrate` is refused, and
     `STORE_OLDER` gives its second words, when the store is the shared one and this dalbo is run from
     a git checkout whose commit isn't on the first-parent line of that checkout's `main` (`git
     rev-list --first-parent main`), or that has no `main`. The first-parent line holds only what
     landed: a landed branch's own commits are in `main` too, a draft migration later made again among
     them (cl-rp1's round 2, D). **The shared store is known by its folder,** the one dalbo uses with
     no variable set, not by which variable is (E). **Amended, 2026-12-13** (cl-vk7's Q2): nor is it released with
     changes under `packages/dalbo` not committed, a draft migration among them; anything else not
     committed doesn't count. It asks about dalbo's own code, not the repo it's run on; a dalbo
     installed as a package is in no checkout, and is released.
   - **The main checkout is on `main`, and stays there** (devalbo: "Main checkout on main"): devalbo's
     writes, `/dalbo`'s reads and every command block run there, as now. cl-albo1, whose branches it
     was used for, gets a worktree of its own, as the other clankers have.
   - **A slice is started with `main`'s dalbo, run from the folder its branch is to be made in:**

     ```sh
     cd <the worktree>
     node /Users/ajb/Projects/devalbo.com/dalbo-mono-repo/packages/dalbo/bin/dalbo.ts slice start <slice> …
     ```

     Tried, 2026-12-13, on a scratch clone and store, with the candidate worktree's dalbo: the start
     recorded, the plan written in the clone, the git commands for it, and dalbo's own checkout
     untouched.

   - Said in the README, AGENTS.md, `docs/dalbo/slice-lifecycle.md` and `/dalbo`'s step 1.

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

**Taken, 2026-12-13, at `399692d`** (cl-vk7), on scratch stores rather than a copy of the shared
store (below), each with 18 slices, through a relay of their own; dalbo at `1e643a5` beside this
branch's, three runs each, in ms, from `DALBO_TIMINGS`:

| Command                           | Before (`1e643a5`) | After              | SQLite's open, before / after |
| --------------------------------- | ------------------ | ------------------ | ----------------------------- |
| `slice add`                       | 99.0, 100.6, 97.7  | 100.8, 99.3, 103.7 | 2.1 / 0.5                     |
| `slices`                          | 71.2, 71.5, 71.6   | 71.5, 71.3, 73.4   | 2.2 / 0.5                     |
| `facts migrate`, SQLite (32 KB)   | (none)             | 10.9; 209 wall     |                               |
| `facts migrate`, Evolu (124 KB)   | (none)             | 32.0; 230 wall     |                               |
| `pnpm check --force`, whole, wall | 33 s               | 45 s (759 tests)   |                               |

The judging's reads take what SQLite's open no longer does (it migrates nothing now), so a command
is as quick as before, on stores this small. `facts migrate`'s wall time is mostly Node's start; its backup and bring-up
aren't wrapped in timings, so it gives no line for each. The check grew by the slice's tests on real
files: the backup's hold, the invented fact, the second processes.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                                         | Commit                                     | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Came back                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1, the config and the version                | `f9790589698f799f7f147dd6de74c8e3be0b40f4` | cl-vk7: three red runs, each made in a scratch copy and put back, never committed. V1: `older` and `missing` swapped in the order of the worst, "older over missing" failed. V2: migrations compared by name alone, "is diverged by any one changed, left out or swapped" failed. V40: the config's `relay` renamed in `config.ts` and the file not made again, `configSchemaFile.test.ts` failed. Then green: `judge` a case a row, as the implementation's part 1 lists them, and every mistake in a config in its line, none in zod's words (V16), a newer dalbo's config read as that (V17); `config.ts`, `configRead.ts`, `version.ts` at 100%. `pnpm check --force` on Node v26.14.0: exit 0, 613 passed, 1 expected fail, 130 skipped, coverage 100%, 34 s                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `config.ts`, `configRead.ts`, `version.ts`; `schemas/dalbo-store.schema.json` and `schemas:generate`; `storeConfigs.ts`'s `VERSION_1`; the README's code map                                                                                                                                                 |
| 2, the folder read and the lock              | `e42c38178f2cf50cd7ac963a25c2ce225224dd49` | cl-vk7: red first, each made in the working copy and put back. The reader beside a process that writes, checkpoints, closes and opens without pause (`churnStore.ts`) hung in `copyFileSync` of a `-wal` truncated under it, then said `database is locked` unreadable at once, SQLite giving 261, then said a `-wal` deleted mid-copy unreadable (ENOENT); each fixed, below. Then in a scratch script beside the same process, seven runs, 6,587 reads, none wrong. Put back for a red run each: busy's extended codes compared whole (`expected { unreadable: 'for a moment' }`), and a file gone mid-copy not tried again (ENOENT thrown). Green: choice 1's states on real files, each folder compared before and after by name, size, time and content (V8): closed cleanly, held open by another process with only its `-wal` holding the list, a `-wal` with no `-shm`, an empty file, not a database, a folder where the file is; what's tried again and for how long (F2); the lock in one process and between two, waited for, had when let go and after a `kill -9`, the file left empty with nothing beside it; the folder looked at. `pnpm check --force` on Node v26.14.0: exit 0, 635 passed, 1 expected fail, 130 skipped, coverage 100%, 36 s                                                                                                                                                                                                                                                                                                                                                                                             | `migrations.ts`, `look.ts`, `lock.ts`; `STORE_FILES` gains the config and the lock; the brands `ConfigLine`, `NewerStoreType`, `SqliteWords`; the helper processes `holdStore.ts`, `churnStore.ts`, `holdLock.ts`; the README's code map; choice 1's table in `implementation.md` joined back onto its lines |
| 3, `dalbo init`                              | `4643b068682ee2b3cd76c5cf909792cb26cf3968` | cl-vk7: red first, each made in the working copy. The second look under the lock taken out (V9's red): "says the config another init wrote while it waited" failed, `expected 'dalbo: wrote …' to be 'dalbo: nothing changed'`; put back. `ask` over readline's `question` hung on answers typed ahead of their prompt, and `writeConfig` failed on a folder not made yet; both fixed, below. Green: on nothing, `--store` each of the three, made whole and the config written (V14's shape); asked in a terminal through the fake, the three offered, picking none, the pair said to be for developing dalbo, each answer taken; no terminal and no `--store`, refused naming the flag, nothing written (S17, on the fake and the real binary); version 1's pair and each of its stores found at the versions read, nothing made, a store not kept left and named; a SQLite file with no list made again; a folder with a config said, nothing changed, `--store` naming another too; another `init`'s config found under the lock; `STORE_LOCKED`; another repo's config, a mistake, a newer dalbo's, an unreadable or newer SQLite, each refused writing nothing; `AUTHOR_REQUIRED`. On real files: SQLite made at this dalbo's newest, Evolu's author database made, the config's text, renamed over, the lock through the facts. Two real `init`s at once, `sqlite` and `evolu`, waiting on a held lock: one store made, the other saying its config (V9). `ask` over a stream pair: numbered, asked again, refused when the input ends. `pnpm check --force` on Node v26.14.0: exit 0, 669 passed, 1 expected fail, 130 skipped, coverage 100%, 37 s | `setUp.ts`, `make.ts`, `store/init.ts`, `initCli.ts`, `ask.ts`; `Facts` gains `known`, `look`, `holdingLock`, `make`, `writeConfig`, the context `ask`; six codes; the fakes' `fakeLayout.ts`, `fakeFiles.ts`; the usage, in `usage.txt` too; the README                                                     |
| 4, every command judged                      | `e8d0ee6b0bc624dcca8c071ff8b8f74bb17dd057` | cl-vk7: red first, each made in the working copy and put back. Every store of the config judged in place of those the command opens (V44's red): eight failed, "opens SQLite alone beside an Evolu missing" and each of the seven on real files, the pair refused for the other's trouble. The folder looked at twice: "judges once a command" failed, 2 looks. Read-only (8) not tried again: "tries SQLite's busy, locked, read-only and can't-open again" failed. Then `pnpm check --force`, exit 0: 691 passed, 1 expected fail, 130 skipped, coverage 100%, 48 s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 5, `facts copy` fills a lost store           | `bd0a99fcbc162244a699f8e9b1f9032a92e1bd17` | cl-vk7: red first, each made in the working copy and put back. The second look under the lock taken out: "finds another copy's filling, and fills nothing again" and four more failed. A stopped copy's filling not deleted first: "deletes one a stopped copy left" and, on real files, "leaves one stopped partway still missing … and the next copy starts again" failed. One store not said: "says there's nothing to copy between" and two more failed. Then `pnpm check --force`, exit 0: 712 passed, 1 expected fail, 130 skipped, coverage 100%, 47 s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 6, `facts migrate`                           | `3831a9abd588337084b0f5dfa18313e3853125f8` | cl-vk7: red first, each made in the working copy and put back. SQLite's copy without `BEGIN IMMEDIATE` held: "refuses another process's write for the whole of SQLite's copy" failed, the second process's writes all kept. No fact type listed in each author's Evolu database: "opens each author's database …" and "names the author …" failed, the invented fact's table never made. A `-partial` backup counted: "… leaves a stopped one -partial, uncounted" failed. Three backups listed: "lists none at 3" failed, a test added when the first try of that red passed everything. The oldest backup named: both refusals' tests failed. Then `pnpm check --force`, exit 0: 745 passed, 1 expected fail, 130 skipped, coverage 100%, 45 s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 7, only a released dalbo on the shared store | `684303c3b02798c6d196a6babd62ba0efedb7ac3` | cl-vk7: red first, each made in the working copy and put back. The folders compared as written, no link followed: "knows the shared store by its folder …" failed, by the link. An untracked `package.json` taken as not landed: "is in no checkout …" failed. `main`'s first-parent line not read for the head: "isn't, by its commit …" failed. `TEST_DALBO_STORE_DIR` not kept from git: passed everything, the repo's id being null there, so the clause was dropped as redundant (below). Then `pnpm check --force`, exit 0: 757 passed, 1 expected fail, 130 skipped, coverage 100%, 45 s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 8, the docs review and the timings           | `399692d7ffa39cdc6aa3e518621e0b17cd62b99b` | cl-vk7: red first, made in the working copy and put back. Every earlier backup taken as a stopped run's: "names the whole backup a stopped run left …" failed, the finished run's named. Then `pnpm check --force`, exit 0: 759 passed, 1 expected fail, 130 skipped, coverage 100%, 45 s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 1, `readConfig` in a file of its own** (`configRead.ts`), not in `config.ts` as the
  implementation's table has it: the words for each of zod's issues, and the loose read that finds a
  newer dalbo's config and the repo id whatever else is wrong, took the file past what one concern
  should hold. `config.ts` is the schema alone, which the JSON Schema is made from.
- **Step 1, `StoreVersion` has two more cases, `config-invalid` and `unreadable`**, beside the
  design's seven: a config that's a mistake (`STORE_CONFIG_INVALID`, Design 1) and a SQLite file that
  can't be read (`STORE_UNREADABLE`, choice 1) are each a verdict a command acts on, so `judge` says
  them rather than a caller finding them first. `unreadable` sits after diverged in the order of the
  worst, before unlisted.
- **Step 1, the JSON Schema file held equal as JSON, not as text:** the formatter lays the file out
  after `schemas:generate` writes it, so the test parses it and compares.
- **Step 2, a store's list read as a value, never thrown:** `readMigrations` gives `{ migrations }` or
  `{ unreadable: <SQLite's words> }`, which is what `StoreSeen` holds, so the `StoreUnreadable` error
  the implementation implies isn't there, and `STORE_UNREADABLE` (step 4) says the words `judge`
  passes on. `StoreSeen.sqlite`'s `"unreadable"` became `{ unreadable }` for it.
- **Step 2, busy is SQLite's primary code, not the whole one** (choice 1 named 5, 6 and 14): a reader
  beside a store being opened was given 261, busy while the `-wal` is recovered, and refused it at once.
  The codes are compared by their low byte now, so busy's, locked's and can't-open's extended codes are
  tried again too.
- **Step 2, the copy read and written whole, not by `copyFileSync`:** libuv's copy of a `-wal` that a
  checkpoint truncates under it waits for bytes that never come, and the reader hung. And a `-wal` gone
  by the time it's copied (the store closed) is the files moving, tried again, not unreadable.
- **Step 2, every string step 1 left plain branded:** a config's lines, a newer dalbo's store type, and
  SQLite's words. `STORE_FILES`' test now takes `dalbo-store` beside `dalbo-db` as a name based on
  dalbo's.
- **Step 3, `STORE_REQUIRED` for `init` with no `--store` and no terminal:** the design says it's
  refused naming the flag, and names no code; this is the one, as `AUTHOR_REQUIRED` is for a missing
  author.
- **Step 3, `init` refuses a SQLite file it can't read, or one with a migration this dalbo doesn't
  know** (`STORE_UNREADABLE`, `STORE_DIVERGED`), before asking anything: kept at the version read,
  either would be written into a config that every command then refuses. A SQLite file with no list
  is made again, as one whose making was stopped.
- **Step 3, `openSqliteStore` still migrates as it opens:** choice 3 has it stop, and `makeSqliteStore`
  run `migrate`; but until step 4 judges every command, a command on a new folder opens its store as
  before, so the change waits for step 4. `make.ts` makes SQLite through `openSqliteStore` meanwhile.
- **Step 3, `ask` reads lines as they come, not by readline's `question`:** answers typed ahead of
  their prompt, as a paste or a test gives them, were lost and the question waited forever.
- **Step 3, the lock's wait passed through `Facts.holdingLock`**, optional, so a test needn't wait 10
  s; and `fakeContext.ts`'s files moved to `fakeFiles.ts`, to hold it under 300 lines with the fake
  folder beside it.
- **Step 3, `init`'s scenarios (S14 to S17) not yet in the features:** they're cl-rv1's to name, and
  every scenario is set up by `init --store` in step 4; S17 is a real-binary test here meanwhile.
- **Step 4, no timing line for the folder's look:** step 3 had timed it as `store look`; the
  implementation gives the judging none (cl-rv1's Q5), and a test holds that it has none.
- **Step 4, SQLite's read-only (8) tried again, as busy and locked are:** the whole check found a
  reader with `readonly_shm` given "attempt to write a readonly database" when the `-wal` needed a
  recovery it couldn't write, beside a store being checkpointed; a moment's trouble, not unreadable.
- **Step 4, one function reads the config for `init` and every command** (`configIn`), another way
  of saying choice 1's order, another repo's first; and one says every verdict but current
  (`refusalFor`), so `judgedFor` is short.
- **Step 4, `DALBO_STORE` parsed as a store's id:** one the config doesn't name, or that isn't an id,
  is `VALUE_INVALID`, naming the config's ids.
- **Step 4, the opens' type held by `expectTypeOf`, not `@ts-expect-error`:** the type-aware lint
  already refuses a folder or an object shaped like a judged store where one is wanted
  (`no-unsafe-class-instance-assignment`), so the test says what the opens take, and not what
  doesn't compile.
- **Step 4, `facts copy` judged as every command is:** step 5 lets it go on where others are refused.
- **Step 4, V44's troubles as each store can have them:** Evolu's older and diverged are its config
  entry's version, and missing its folder gone; it has no list to be unreadable. SQLite's are its
  list (older, diverged), its file gone, and its file not a database.
- **Step 4, an open during another's `init` isn't kept waiting:** judging takes no lock (an open that
  changes nothing doesn't), so before the config is written it's `STORE_NOT_SET_UP`, and after,
  opened. The plan's older line, "waits, and isn't told older", was before the config.
- **Step 4, `openSqliteStore` migrates only `:memory:`,** and `makeSqliteStore` makes a file, as
  choice 3 has it; the store tests make theirs first, and `judgedAt` gives tests below the judging a
  judged store with SQLite made. `devParityStore.test.ts`'s fresh stores moved to
  `tests/helpers/parityStores.ts`, to hold it under 300 lines.
- **Step 5, `facts copy` judged by a function of its own** (`judgedToCopy`): with one store it says
  so before judging the stores; a store missing, and nothing worse, it fills; anything else is
  refused as for every command. The folder is looked at again once the lock is had, since another
  copy may have filled it while this one waited: a second look, only when filling.
- **Step 5, Evolu's folder lost is made again as its author's database opens,** not filled apart:
  the design's filling folder is for SQLite's file, and Evolu's can't be filled whole by one author.
- **Step 5, what it prints:** "nothing to copy between: the store is one", and "made dalbo-db.sqlite
  again, filled from the others" before the facts copied; the design names neither line.
- **Step 5, no backup yet:** with none left to fill from, and for an unreadable file with one
  store, "there's no backup", then "or start with an empty store: move dalbo-store.json aside", the
  design's words for none; step 6 names the newest. `STORE_UNREADABLE`'s `mv` names the file aside
  by its time, `20261213T082200Z`, read from the clock only then.
- **Step 5, two files lost "aren't" in the folder,** the design's line written for one.
- **Step 6, `facts migrate` refuses the pair `STORE_REQUIRED`,** saying the run for each, one store
  a run as devalbo had it; a current store it says is, and changes nothing, backup included.
- **Step 6, the folder's ports in a file of their own** (`folderPorts.ts`): `Facts` extends them,
  the backups and the bring-up having taken `ports.ts` past what one file should hold. The
  refusals' words moved out of `judged.ts` into `refusals.ts` for the same reason.
- **Step 6, Evolu is brought up by its first query, and Evolu keeps a database's schema in a
  process.** Opening a reader does nothing until a query: one fact type listed is what makes the
  tables, as cl-rv1's F3 had it, and none listed makes none. Within one process, a database first
  opened under version 1's schema isn't brought up by opening it again under a newer one; so the
  test makes the older author's database in a second process (`tests/helpers/evoluAuthor.ts`), as
  an older dalbo would have. The command runs in a dalbo of its own, so it's never caught.
- **Step 6, a version's name set back with its hash.** The fourth migration's name with the fifth's
  hash is a migration this dalbo doesn't know, `STORE_DIVERGED`, as the judging should say.
- **Step 6, the refusals name the newest backup** (step 5's "no backup yet"): a lost Evolu "its
  secrets went with it; the newest backup has them: <path>"; none left, or unreadable with one
  store, "the newest backup: <path>". By the time in its name, across the stores the refusal is
  for. The `mv` a refusal prints puts each path in double quotes, `"`, `$`, `` ` `` and `\`
  escaped, as choice 8 asks of every printed path.
- **Step 6, not yet: a whole backup a stopped run left, named by the next.** The design's "names any
  whole one the stopped run left" waits for step 8's docs review: what's said now is the backup
  `MIGRATE_FAILED` names, and the list over 3.
- **Step 6, one of step 5's tests failed by chance:** a fact's id has dashes, which its pattern,
  `\w{8}`, didn't take. Now `[\w-]{8}`.
- **Step 6, a red run left an Evolu database in the package's folder** (none listed, the worker
  outliving the test's folder); moved aside, and the tests as they are leave none.
- **Step 7, git failing has words of its own:** "this dalbo isn't released: git couldn't say whether
  it is: <why>", beside the design's two, since it's never released (V35) and the design gives no
  words for it. `STORE_OLDER`'s second words take it too.
- **Step 7, `Files.realPath`**, so the shared folder is known through links: absolute, each link
  followed; a path with nothing there made absolute as written. The fake follows the links a test
  gives.
- **Step 7, the test store's rule needs no clause of its own:** with `TEST_DALBO_STORE_DIR` set the
  repo's id is never asked of git, so the rule's `repo` is null and git isn't asked. A clause for it
  was written, and dropped when its red run passed every test.
- **Step 7, `Code.landed` asks four things of git, in order:** `ls-files --error-unmatch
  package.json` (not tracked, not a checkout, and nothing more asked), `rev-parse HEAD`, `rev-list
  --first-parent main` (failing, as with no `main`, not landed by its commit), then `status
  --porcelain -- .` in dalbo's folder.
- **Step 7, the start command in the docs** names `<the main checkout>` where the design gives
  devalbo's path, the same in the README, AGENTS.md, the lifecycle and `/dalbo`'s step 1.
- **Step 7, the scripted git of git's tests is a helper now** (`tests/helpers/scriptedGit.ts`), for
  `landed`'s tests in a file of their own; `fakeContext.ts` keeps under 300 lines with its fake
  `landed` in `fakeLanded.ts`.
- **Step 8, the stopped run's backup named** (step 6's "not yet"; V32): a whole backup at the
  version the store still has, read from the config copied with it, is one a run left before it
  wrote the config; a finished run's holds an older version. Said after the backup: "<path> was
  left by a run that stopped: it's the store as it was before, the one to keep".
- **Step 8, the timings on scratch stores, not a copy of the shared store:** a copy would carry
  devalbo's Evolu secrets, which aren't mine to handle unasked. Taken there with 18 slices,
  smaller than the shared store: SQLite 32 KB against 48 KB, Evolu 124 KB against 652 KB. So they
  hold for small stores, and Evolu's `facts migrate` may take longer on the real one. On a copy, if
  devalbo wants it. (Corrected, 2026-12-13: this first said they were the shared store's size.)
- **Step 8, found by the timings, older than this slice:** a relay given without its trailing `/`
  (`ws://localhost:47391`) crashes `slice add` with Evolu's stack, in both dalbos, where it should
  be refused `VALUE_INVALID`. A nit for the next time the relay's address is touched.
- **Step 8, what the docs review left for the landing:** the catalog's `facts migrate` row on
  `records` (`named: slice-003a2`) becomes built, and `init`'s store part with it, when the slice
  lands.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

**Closed out, 2026-12-13, by cl-albo1, the reconciler.** Every "Done when" line holds, by the build's verification rows (steps 1 to 8) and cl-rv1's checks, two of them moved: `DALBO_STORE` by an id of
another name to slice-003a3, and the repo's old name kept by `facts migrate` a nit (devalbo, "yes"). The build at `4f97632` and the checks at `7a42f42`, brought together at `5712038`, signed off by
cl-rv1 at `cb285fc` (`reviews/sign-off/by-cl-rv1.md` on `records`; H1 and H2 run by hand), merged here at `527d6c7`: `pnpm check` exit 0, 825 passed, 3 expected fail, 149 skipped, coverage 100%.
**Riding:** Ctrl-D at `init`'s question prints Node's stack; a refusal in a terminal of zero columns; AGENT_CONDUCT.md §3's start command (cl-rv1's 1 to 3); a relay address without its `/` crashing
`slice add` (step 8). **What's left:** the landing, up to `main` with slice-003a1 (devalbo, "i'm fine with taking those changes to main now"), then `dalbo init --store parity` on the shared store.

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
- **2026-12-13:** cl-rp1's review, round 1 (`reviews/design/store-by-cl-rp1.md`, msg 23, on
  `b575301`): changes asked, another look at 1 to 5. All eleven taken. Two were run: copying SQLite's
  files drops its write lock, and drizzle can't migrate under it, so the copy is `VACUUM INTO` and
  the lock is let go before the migrations (2). The rest: the code refuses an unreleased dalbo the
  shared store, the main checkout stays on `main` (4), one lock for the store's shape, a lost store
  refused, judged once a command, by type (1), an invented fact in the tests (3), and no `default`
  (devalbo: "Drop it").
- **2026-12-13:** cl-rp1's round 2 (msg 24, on `2b4cfa6`): approved, once A to C are written in, no
  other look needed. All eight written in, A to H, and nothing else changed: one fact type listed so
  Evolu makes its tables (A), a second look before any older (B), older before missing (C), released
  by `main`'s first-parent line (D), the shared store by its folder (E), the copy's permissions (F), a
  lost store filled under another name (G), the lock file opened by nothing else (H).
- **2026-12-13:** devalbo's interview on the store, by cl-albo1 ("interview me about the store for
  the design"). Changed: the config says which repo it's for, checked; nothing claimed about who
  edits it; backups in a folder of their own, a fourth said, put back by two printed lines; the
  rehearsal's report for devalbo. Kept: a lost store refused.
- **2026-12-13:** **Approved** by devalbo ("yes"), slice-003a2's Design 5 amended with it.
- **2026-12-13:** Started by devalbo onto `slice-003a2-format-release` at `bff6a7e`, this plan at
  `453f433`; `slice-003a2c.verification` and `slice-003a2c.implementation` made from it.
- **2026-12-13:** Seven amendments, approved by devalbo ("yes, approve all seven amendments"): cl-rp1's
  round 3, I to K (msg 25), and four questions on the design from cl-vk7 (msg 32). cl-rp1's lesser
  points with them: the relay in a backup, the id in its name, the rehearsal's report moved to
  slice-003a2's Done when, where it's ticked.
- **2026-12-13:** cl-rv1's five questions (msgs 21 to 23), answered by devalbo, and then: "having
  multiple stores other than in a test or dev setting is an anti-pattern". A new store is what's asked
  for and no default is picked until slice-003a3; the pair stays here; stores judged and brought up
  each on its own; a backup put back by dalbo's own files; the words filled in. A store being made
  whole, a config's `version` is never null, and Evolu isn't added later by the first command to want
  it.
- **2026-12-13:** devalbo, of cl-rv1's msg 24: only the bad part put back from a backup, then
  `facts copy` ("yes").
- **2026-12-13:** How a backup is put back deferred to item 78 (devalbo: "i didn't mean backups, but
  figuring out automated restore logic"); backups made as before.
- **2026-12-13:** cl-rp1's round 4 (msg 27): the approval stands, L and M asked. devalbo: `facts
  migrate` one store at a time, a pair's each on its own; two stores and no pair refused.
- **2026-12-13:** `main` (slice-002's `FORCE_COLOR` fix, Node 26.15.0) and slice-003a1, landed on
  slice-003a, merged in at `a3aa0bf`, through cl-ops1 (its msg 27).
- **2026-12-13:** A folder with no config set up by `dalbo init`, built here, never by a side effect of
  another command (devalbo: "on install or setup the config should be setup..."; "dalbo init, now";
  "Asks in a terminal, flags too").
- **2026-12-13:** Both parts reconciled and approved crossed, merged into this branch at `e86497b`;
  devalbo: "start building 003a2c". Step 1 at `f979058`: the config, read in dalbo's words, and a
  folder's version judged, read by nothing yet.
- **2026-12-13:** Step 2 at `e42c381`: the folder read and the lock. Reading beside a store that's
  never still found three things choice 1 hadn't: busy's extended codes, libuv's copy hanging on a
  truncated `-wal`, and a `-wal` gone mid-copy.
- **2026-12-13:** Step 3 at `4643b06`: `dalbo init`, asked in a terminal or given `--store`, a store
  made whole and the config written under the lock; two at once, one store left.
- **2026-12-13:** Step 4 at `e8d0ee6`: every command judged once, and only what's current opened;
  the opens take a judged store. Every test that opens a store, and every scenario, is set up by
  `init --store` first. The whole check found one more moment's trouble in reading: read-only.
- **2026-12-13:** `init`'s words put into the plan at `596528e`, brought to step 3's (cl-albo1's msgs
  147 and 151). cl-rv1's checks come in at reconciliation, not between steps (devalbo).
- **2026-12-13:** Step 5 at `bd0a99f`: `facts copy` fills a lost store, a SQLite file apart under the
  lock, then put in its place; with one store, nothing to copy between.
- **2026-12-13:** Step 6 at `3831a9a`: `facts migrate`, one store a run, backed up first (SQLite's
  copy held against other writers), brought up (SQLite's migrations; each author's Evolu database
  opened and queried), then the config; the refusals name the newest backup.
- **2026-12-13:** Step 7 at `684303c`: only a released dalbo on the shared store; an unreleased
  one finds an older shared store `STORE_OLDER` saying so, and is refused `facts migrate`,
  `DALBO_UNRELEASED`. The main checkout on `main`, and how a slice is started, in the four docs.
- **2026-12-13:** Step 8 at `399692d`: the stopped run's backup named; the docs reviewed; the
  timings taken, a command as quick as before. The build's eight steps done.
- **2026-12-13:** The build (`4f97632`) and cl-rv1's checks (`7a42f42`) brought together by cl-albo1 at `5712038`;
  four differences settled, two in dalbo's words, two by devalbo's amendments: an id of another name to
  slice-003a3, the repo's old name a nit.
- **Next:** H1, H2 and the sign-off (cl-rv1); then merged into the store's branch, the closeout, and handed
  off to land (cl-albo1).
