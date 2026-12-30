# dalbo's stores

Where dalbo keeps what it records, what each store needs, and what makes one fit to be the system
of record. The
[concepts](concepts.md) say what's recorded; the [commands](commands.md) write and read it.

**devalbo's words** for what was decided on 2026-12-09 and 2026-12-10 are in
[the session's transcript](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/transcript.md),
not repeated here; earlier decisions keep their quotes.

## Facts, and documents

Two kinds of record. A **document** is a file people write and read: a plan, a review, a soul, this
guide. A **fact** is a signed claim dalbo records about the work, often about a document: who
approved which blob (the exact version) of which plan, which handoff a review is of. A fact is
appended, never changed, and its id comes from its content, so the same fact written twice is one
fact. Documents are kept in git; facts in the stores. **Built:** the slice facts. **Designed:** the
rest (slice-002's record formats).

## The stores

**The order they're brought along in: git and files first, then plain SQLite, then Evolu**
(devalbo, 2026-12-11: "for now, our store is git/FS, and as we implement, we are going to progress
git/FS backed, vaniall sqlite, and evolu store/service implementations"). Today the record that's
relied on is git and files: the documents on `records`, kept by hand, and the commands' writes given
to a person to run (safe mode, backlog item 48). SQLite and Evolu are built, written together on
every command, and the git-backed JSON store with them (slice-003a3, on `main` since `e0763d2`). **The shared store is the
trio,** SQLite, Evolu and the JSON store, in `parity`, the JSON store's root `records`' `docs/dalbo/system-of-record`
(added 2026-12-15 by devalbo after slice-012a's gate, `scrubCheck` over an export: "Accept, add JSON store"; cl-ops1 msg
143). So every dalbo write, from any worktree, writes `store/` and the pages in the records worktree, which must be there.
Each is an implementation of one
contract, chosen at `dalbo init` (backlog items 42, 43).

**What each store is for** (devalbo, 2026-12-11: "during "manual testing" and "day to day
testing", it's fine to use dev parity store, but it's only there to stress/compare each... normal
use is maybe a sqlite store and possibly a file system store"; and before it, "i don't know that dev
parity store is very good for integration tests... we should probably have 3 sets/scenario
outliesn, 1 per store"):

- **Normal use:** a SQLite store, and possibly the git and files store, as a repo chooses at `init`.
- **During burn-in, the default:** the JSON store with its `.md` renderings, the git and files store
  ("JSON with .MD renderings store is going to be the default store for burn-in since it's easiest
  to inspect with human agent"), so what dalbo records can be read by a person as files at any
  point; SQLite until it's built (slice-003a).
- **The pair, `DevParityStore`:** a tool for development, manual and day-to-day testing, to stress
  the stores and compare them; not for normal use, and not what the integration tests run through.
- **The integration tests:** each store on its own, the feature suite once per store, so a failure
  names its store; the pair tested as itself, where two stores agreeing, or not, is the point.

**Where the git and files store lives, two ways, chosen at `dalbo init`:** a folder of its own in
the project's repo, on its own branch, folded into `main` often (as `records` is in this repo); or a
repo only for dalbo, which can hold the records of many code repos, each pointing at it. Either is
readable by whoever reads the code, and held to the code's checks (devalbo, 2026-12-11, backlog
item 43). Writers take turns, through a lock file in the store's root, and readers never wait;
across machines, through git's own fetch, merge and push. Git's practices are recommended against
the risks: the records protected from force-pushes, merges rather than squashes for what the
records cite. **Designed;** by hand here, the first way.

Every store holds the same facts, written together and read from one, and is held to one contract
suite (the stores in parity, slice-002a2). A command writes to all of them and prints a line a
fact: `dalbo: <slice> <what> <fact id> to sqlite and evolu`. A read comes from one: SQLite, unless
`--store evolu`.

- **SQLite** and **Evolu,** **built:** per machine, outside the repo, shared by every worktree:
  `~/.local/share/dalbo/<repo-id>/` (`dalbo-db.sqlite`, `dalbo-db-evolu/`; the repo id is the start
  of its first commit). `DALBO_STORE_DIR` puts them elsewhere; `TEST_DALBO_STORE_DIR` is the folder
  itself, for tests of the real binary, with no git asked.
- **Whose a database file is, by its name** (slice-003a1, `3f70f33`, on `main` since `55890f5`): Evolu's
  databases are SQLite files too, so `.sqlite` is always dalbo's own and `.db` always Evolu's, in a
  folder of its own; each path's type in the code refuses the others' (devalbo, 2026-12-13: "make
  sure that we have conventions to distinguish between evolu sql file/location and non-evolu sql").

  | What                   | Where, in the store's folder                     |
  | ---------------------- | ------------------------------------------------ |
  | dalbo's SQLite store   | `dalbo-db.sqlite`                                |
  | Evolu's, one an author | `dalbo-db-evolu/dalbo-db-<author>-<owner id>.db` |
  | Evolu's relay          | `dalbo-db-relay/dalbo-db-relay.db`               |

  Evolu's authors' files are encrypted: read them through dalbo, not `sqlite3`.

- **JSON,** **built** (slice-003a3, on `main`), **and in the shared store since 2026-12-15:** a log per slice, per day of check runs and of
  candidates, one for agents and one a day for any other fact, under `store/` in the root its config names
  (`records`' system of record, here); beside them only the journal, `journal.jsonl`, the stale pages'
  names, `pages-stale.jsonl`, and `pages-to-write/`, a file for each write whose pages are still to come (slice-033c). Renderings for people, `slices.md` and each slice's `slices/<slice>/slice.md`, are
  written outside it, beside `store/`, by every write; `roadmap.md` stays kept by hand. So are the sliks' pages
  (slice-012c): a message's `msg-<N>.md`, an `inbox.md` and a `to-<agent>.md`, in `sliks/messages/by-<agent>/`, each
  only where a slik row puts it; the boxes kept by hand were replaced by these at slice-012f's switch-over (2026-12-22). **The write
  check:** dalbo writes a path beside `store/` only if it's a page of one of the five kinds and the file there is
  absent or carries the "Rendered by dalbo … never edited by hand" line; a file without it is left as it is, the
  write saying so, its facts kept, the page named stale.

## What a store requires

| Store                            | Where it lives                                    | What it needs running                                                                     | Who may write, and how                                                 | Kept safe by                                                                                | Shared with                                       |
| -------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| SQLite                           | a file per machine, outside the repo              | nothing                                                                                   | any command, signed; one writer at a time                              | nothing yet: lost with the machine; refilled from another store (`facts copy`, slice-002a2) | no one                                            |
| Evolu                            | a folder per machine, outside the repo            | a relay to sync through (`dalbo relay`); without one, it waits 5 s, then goes on unsynced | any command, signed                                                    | its other replicas, through the relay                                                       | the machines it syncs with                        |
| JSON (built; the shared store's) | `store/` on the `records` branch, in one worktree | git, and the `records` worktree checked out                                               | any command, signed, under a lock, serialized; the commit is devalbo's | git: every version, pushed where devalbo pushes                                             | everyone with the repo, once archived into `main` |

What only some stores can do, a list of migrations, a copy of itself, pages, a write undone, is an interface of its own, and a
store gives the ones it has (from slice-062c).

**A store's name is printed, and never compared** (slice-062e). A command that needs to know something of its store asks for that
thing: who gets a write, which stores a failed write didn't reach, where the pages are.

## The relay: what Evolu needs

Evolu syncs its replicas through a relay; nothing else needs one. `dalbo relay` serves it:

```sh
pnpm dalbo relay [--port 4398]
```

It runs until it's stopped. Its port is read as digits, with no leading zero, from 1 to 65535: `0x50`,
`1e3`, `080`, or `80` with spaces around it, is refused, `VALUE_INVALID`, never taken as another number (slice-012b, Design 5).
A command that opens Evolu with no relay running waits up to 5 seconds for one, then goes on without
syncing. A command can name another relay with `--relay <ws url>`, written as the URL standard
writes it, as Evolu takes no other: `ws://localhost:4499/`, not `ws://localhost:4499`, refused
`VALUE_INVALID` naming the way it's written (slice-012b, Design 10). Contract:
`docs/dalbo/features/relay.feature`, on `main` since slice-012b landed (`a8d926a`).

## How a store is opened, held and closed

The same for every command (slice-033):

- **Opened one way.** Every SQLite file is opened by `openedSqlite`, its wait for another's lock set before its first
  statement. The wait is 10 seconds, given to whatever waits, never a default.
- **A store's version is its config's before it's opened,** and SQLite's own list is asked as it's opened, before the other
  stores are, and at each read and write (slice-062): a dalbo that doesn't know it is refused before it writes to
  any store. A SQLite file that's past its config was left by a `facts migrate` that stopped, and the next one takes its old
  rows from the backup that run made.
- **Held past the wait, `STORE_LOCKED`,** whichever lock it was, the store folder's or SQLite's: exit 2, run it again.
  A write refused so is in no store; a command that wrote and then lists can meet it after its write. On SQLite alone, only SQLite's own lock is taken; with a JSON store, or Evolu alone, the
  folder's. SQLite with Evolu takes the folder's first and then SQLite's (slice-062f, from its landing; SQLite's alone till then), so any set of stores
  waits for any other.
- **One that's refused says who had it,** by a note the holder leaves beside the lock (slice-033d1): the clanker and its command,
  or how many dalbos there were and the longest. It's a note and never the lock, `<the lock's file>.holder.json`, taken away before
  the lock's let go. One that left none, as a dalbo from before it, is said to be one.
- **An author's Evolu database appears whole or not at all:** made in a folder of its own, `making-<author>-…`, then
  linked to its name. One left by a dalbo that was killed is cleared at that author's next open, and a backup leaves it out.
- **A backup of the Evolu store has each author's database as of one moment** (slice-062b). One that's being written the whole time
  is refused, and nothing is migrated.
- **A command reads first, and holds the store only to write** (slice-033c). With no lock it reads the kinds it named,
  works out what it can, and prints. Then it takes the lock, reads what's been added since, decides again by both,
  writes, and lets go. So one that reads for seconds keeps nobody waiting.
- **The JSON store's pages are written once the store is let go** (slice-033c), under a lock of their own,
  `dalbo-pages.lock`, by one dalbo at a time, for every write that's waiting. A command ends once its pages are there.
  Where that lock can't be had within the wait, the command says so and ends as it would have, its facts kept, and the
  next write does its pages.
- **A read takes no lock.** In the combined store alone, that lets it list one store before another's write and the next
  after it. Where one store has a row and another hasn't, every store is asked again for those rows alone, first with no
  lock and then under it (slice-033c), and `STORE_PARITY` is said only of a gap still there. A row no store has any more
  was a write undone, and is no gap. The
  other authors' databases are looked for at each list, so a new author's is never missed.
- **A long render shares the lock** (slice-033b), and the pages' with it, taken first (slice-033c): `pages render`, and `--check`, read the
  logs under the lock and make and compare the pages without it, then write a folder's pages a turn, letting the lock go
  between turns. A write made meanwhile is seen at the next turn, and the pages are made again from it. A process that
  never stops writing slows a render a lot, and isn't itself refused. **A render refused at a later turn,** `STORE_LOCKED`
  or the store no longer this dalbo's to write, has already written the pages of the turns before: each is whole, the
  rows are untouched, and running it again writes the rest.
- **A checkpoint stages under the lock** (slice-033b), and the pages', taken first (slice-033c), so no commit has a row without its page: `records checkpoint` brings the pages up to date, stages the logs
  and pages as one state, lets the lock go, then commits.
- **Closed whatever happens,** in the reverse of opening. A close that fails is said on stderr after the command's own
  refusal, never in place of it; when the command did all it was asked, it's a crash, exit 2.

## When a store goes wrong

A store that's wrong is **restarted, never patched**: moved aside, and refilled from another store
(`dalbo facts copy`, slice-002a2), never fixed with facts written by hand.

**A write that was stopped between two stores is finished by the next one, and you're told** (slice-062g, from its landing). If it
was your own command that was stopped, look at what's there before you run it again. Each write leaves a note in `unfinished/`, in the
store's folder, before any store has it, and takes it away once every store has. Whoever writes next finds one that's left, gives each
store what it lacks, and says so. Where Evolu lacks another author's row, it waits for that author's next write. A write that no
store had is nothing to finish, and nothing's said. A note that can't be read is named by `STORE_PARITY`, and then it's `facts copy`.

**A row that two stores have under two authors is refused, and one of them has gone wrong.** To find which: the JSON store's log
is in git, so its history says who wrote the row, and when. Move the other store's file out of the folder, and `dalbo facts
migrate`, or `facts copy` where none is older, makes it anew from the rest.

**`dalbo facts migrate` brings up the whole store, however many stores it's kept in,** and leaves them the same as each other
(slice-062h, from its landing). One that's stopped is only run again.

**Each author's Evolu database has a platform of its own in the process,** so one that's spoilt ends no other
(slice-033d2). **`facts copy` fills its stores one after another:** where one won't take what it lacks, it says which had
theirs, and running it again goes on from there.

**A `-wal` goes wherever its SQLite file goes.** SQLite writes one it finds over whatever file has the name, so a new file
put beside the old one's silently becomes the old one again, and its own check says `ok` (tried, slice-033d2). `facts copy` and
`facts import` set one that's left aside, never deleted, before the new file takes its place; by hand, as a backup is put
back, you do.

Or **built again from its last export** (slice-003a2d): `dalbo facts export <zip>` writes every row
of a store to one zip, a CSV a kind, the same bytes from any store; `dalbo facts import <zip>`
builds a new store from it, in a folder holding none, each author's rows written as theirs, and
keeps it only when it exports as the zip. The rows go back as they were, each with its id and its
author; Evolu's own row times, and every secret, are new.

## A store from before 2026-12-14

A store last written by a dalbo from before slice-003a2, which came to `main` on 2026-12-14 at 05:49 UTC, has rows of another shape, version 1. A dalbo with slice-062h in it can't bring one up, and says `STORE_TOO_OLD`. The dalbo at commit `fb5da3f1d1239750d10ac333ed9410150c78fbe6` can, and any later one goes on from there.

1. **Copy the store's folder somewhere safe,** the whole of it. The refusal names it.
2. **Get that dalbo,** in a folder of its own beside the main checkout, from the main checkout:

   ```sh
   git worktree add --detach ../dalbo-mono-repo-older fb5da3f1d1239750d10ac333ed9410150c78fbe6
   cd ../dalbo-mono-repo-older
   pnpm install
   ```

3. **Have it make the review.** It changes no store, and prints where the review is and its hash:

   ```sh
   node packages/dalbo/bin/dalbo.ts facts migrate --author <you>
   ```

4. **Read the review.** It has each old row beside what it becomes, and each note that nothing was read in; those stay whole on their rows.
5. **Rebuild each store from it, one a run,** by the commands it printed, with `node packages/dalbo/bin/dalbo.ts` in place of `pnpm dalbo`:

   ```sh
   DALBO_STORE=sqlite node packages/dalbo/bin/dalbo.ts facts migrate --reviewed <hash> --author <you>
   DALBO_STORE=evolu node packages/dalbo/bin/dalbo.ts facts migrate --reviewed <hash> --author <you>
   ```

   Each says where the old store was put aside. The last says `the migration is done`.

6. **Go on with today's dalbo:** `pnpm dalbo facts migrate --author <you>`, if it says that the store is older, and then as ever. The older one's folder can go once you've looked at your slices.

Done once by hand, by cl-rv1, 2026-12-30, on a throwaway store of SQLite and Evolu made by the dalbo of `9cd6459c8db2bb4ec1594ae98e2e70a9cf26f12c`: four rows, all there after, and today's dalbo read them and added a fifth. **Not tried:** step 2's worktree, since the older dalbo was copied out of git for it, and a store that isn't a throwaway one.

## Trying something on the shared store's facts

A rehearsal, a timing or a check run by hand (a slice's E1) on the facts this repo holds is run on a
scratch store, `TEST_DALBO_STORE_DIR` set to a folder of its own, deleted after. **It's filled from an
export** (`dalbo facts export`, then `facts import` into the scratch folder), which carries no secret.
**A copy of the shared store's folder only when devalbo says so for that run** (devalbo, 2026-12-15,
asked after cl-rv1's slice-003a3 E1 ran on a copy: "Copy, with asking"): a copy carries Evolu's
secrets, so it's run with the relay pointed where nothing listens, and deleted after.

**A copy still writes to the real records until its config is changed** (cl-vk7, 2026-12-28): the copied `dalbo-store.json`
names the shared JSON store's `root` by its full path, so a write on the copy goes to the real logs and pages. Before any
dalbo opens it, `root` is changed to a folder inside the copy that has its own copy of `store/`, and is looked at again to
see that it was. Until slice-045e, nothing refuses a copy that wasn't.

## The system of record

**Immutability isn't negotiable,** and mistakes are forgiven: a correction is a later fact, never
an edit. Why, and what it asks of people and agents, is in
[the principles](principles.md#history-is-never-edited).

For a system of record, what matters is that a store is **append-only** (a fact is never changed;
a wrong store is restarted, never patched), **signed** (every fact names its author), **in git**
(history, review and backup come with the repo), and **readable without dalbo** (JSON, with
renderings beside it). Only the JSON store is all four; the others are working copies, kept in
parity with it.

**The one exception is a migration that changes a kind's form** (slice-012c, R8; devalbo, 2026-12-20,
"Rewrite old rows", then for SQLite and Evolu, "In place, behind backup"): `facts migrate` rewrites
each row an older dalbo wrote in a form this one doesn't take, and every row naming one, as a new
row with a new id, each labelled `migrated` and saying what it was. The old rows go: from the JSON
store's logs through its journal, the history of each in git; from SQLite deleted, in one
transaction; from Evolu marked deleted in each database that holds them. On SQLite and Evolu that's
behind the backup the run makes first, which holds every old row. Each old id's new one is printed.

The facts are the raw form, kept for whoever comes later; a rendering is a curation of them, for
an audience it names ([raw, then curated](principles.md#raw-then-curated-organized-for-whoever-comes-later)).

`docs/dalbo/system-of-record/` is one folder in two kinds of branch:

- **On `records`,** in its own worktree (`dalbo-mono-repo-records`): the JSON store's logs and
  their renderings, the reviews, and the shared documents (templates, souls, the code regions, this
  guide). Writing there never moves a head under review.
- **On each slice's branch:** that slice's own documents (notes, plans, story), in
  `slices/<slice>/`, reviewed at a pinned head and landing with the work.

**Archiving** merges `records` into `main`, with a plain merge, with each landing or when devalbo
asks. **By hand** ([the records](processes/records.md)); **designed:** `records-archived`, a candidate's
last stage (slice-003c). The layout is the system of record's [README](../dalbo/system-of-record/README.md).

## Versioned, not migrated

Each version of dalbo's record formats is a mechanical system of record of its own, kept as it was
written. A new format is a new version beside the old, not a migration of the old: the old facts
stay in the format they were signed in, read by the version that wrote them, so formats can evolve
or be replaced without rewriting history. This holds until how much the schemas, and what's
retained, change settles down; migrating may make sense then, not before. See the session's
transcript for devalbo's words (2026-12-10).

It's [history is never edited](principles.md#history-is-never-edited) applied to formats: a
migration rewrites every fact it touches, and a fact's id comes from its content, so a migrated
fact is a different fact. And it's [raw, then curated](principles.md#raw-then-curated-organized-for-whoever-comes-later):
each version's facts are raw; a view across versions is a curation built from them. **Designed**
(backlog item 32): how a version is named and recorded with each fact, where each version's
facts live, and how a reader brings several versions together.
