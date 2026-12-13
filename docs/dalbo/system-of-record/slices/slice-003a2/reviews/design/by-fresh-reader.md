Kept by cl-albo1, 2026-12-13, from the fresh reader's scratchpad, as written; its msg 1, pasted by devalbo, first.

> the fresh reader → cl-albo1 @ Dec 13 00:07:13 UTC [msg 1]: slice-003a2's plan design, walked through
> with devalbo, read at records 86934f4 plus your uncommitted round-2 edits (plan-draft.md,
> reviews/plan/by-cl-rp1.md); formats.md at 3833877, the stores at slice-003a1-own-stores 20e3aef.
> devalbo's verdict: another round. Write in every change, then a fresh look, chiefly at the
> explicit migrate command (Design 5).

# slice-003a2: devalbo's interview on the plan's design

The fresh reader, for devalbo, to pass to cl-albo1. Plan read at `records` `86934f4` plus cl-albo1's
uncommitted round-2 edits in the working tree (`plan-draft.md`, `reviews/plan/by-cl-rp1.md`: cl-rp1's
round 2, A to C, taken in); formats.md at `slice-003a-format-release` `3833877`; the stores at
`slice-003a1-own-stores` `20e3aef`; `main` at `985df99`. devalbo's answers quoted as given,
2026-12-12.

## Goal

No question. **Changed (wording):** the Goal says the stores "have taken one additive migration,
the shared store's 61 facts kept"; since round 2 B the slice only rehearses that on a copy, the real
migration after the interim landing. Say so, to match Done when.

## Done when

Folded into Design 2 and 5 below. **Changed:** the rehearsal line gains "every fact listed through
version 2's schemas" (Design 2), and runs the migrate command on the copy (Design 5); the release's
commands handed to slice-003's `landing.md` begin with that migrate command.

## Design 1: two subslices, in order

No question. **Changed:** 003a2b's line gains `docs/dalbo/slice-lifecycle.md` (Design 10, below).

## Design 2: bounds by brand

Found: `SliceName`, `Note`, `PlanPath`, `PlanSource` and `BranchName` are `min(1)` only today
(`sliceSchema.ts:53,57,98,102`), and `parseStored` (`schema.ts:79`) reads with the same schema, so a
maximum below a stored value makes that fact unreadable, then reported as "newer or damaged".

devalbo chose: **"Prove it in the rehearsal (Recommended)"**. **Changed:** no maximum below the
longest value already stored (the shared store and the archive); the rehearsal's "after" lists every
fact through version 2's schemas, so each one parses, bounds included.

## Design 3: the fact id, dalbo's own

Found: the spec says "canonical JSON" but doesn't define it; `canonicalJson` sorts keys with
`localeCompare` (`store.ts:77`), which depends on the locale. Checked: every key of version 1's
facts and formats.md's version-2 facts sorts the same by UTF-16 code unit, so pinning it changes no
id.

devalbo chose: **"Name RFC 8785 (Recommended)"**. **Changed:** the spec names RFC 8785 (JCS): keys
sorted by UTF-16 code unit, strings and integers as `JSON.stringify` writes them; `canonicalJson`
changed to it; a test that every id is unchanged (the Evolu-equality test, and the rehearsal).

## Design 4: JSON Schema

No question. **Changed (a note):** the published contract covers a stored line's id and author
too, not only a fact's fields, since the JSON store's lines carry them.

## Design 5: one additive migration, rehearsed

Found: `openSqliteStore` migrates on every open (`sqliteStore.ts:177`); "new tables are safe"
holds for the final migration, not for drafts drizzle-kit regenerates during 003a2a. A draft reaching
the shared store (a worktree run without `DALBO_STORE_DIR`) makes the final one fail on
`CREATE TABLE` or be skipped, and the rehearsal's "before" is no longer version 1. Evolu makes its
tables on open likewise (its behaviour on a changed table not checked).

devalbo chose: **"Explicit migrate (Recommended)"**. **Changed:** migrate on open only for a new,
empty store; an existing store at an older version is refused in words until a migrate command runs;
devalbo runs it on the shared store from `main` after the interim landing, first among the
release's commands; cl-rv1's rehearsal runs it on the copy. One command and one refusal, in 003a2a;
the same for Evolu's tables. Round 2 A's "the migration doesn't wait" becomes "the shared store is
migrated only by the migrate command". The command goes into `commands.md`, marked `named:`, once
cl-albo1 names it.

## Design 6: recorded at the release

No question. **Changed:** the migrate command (5) comes first in the commands for slice-003's
`landing.md`.

## Design 7: `PLAN_PARTS` amended

No question. No change.

## Design 8: purpose subslices in the id

No question. **Changed (wording):** a purpose slice's children written as `docs/guide/concepts.md`
has them, a second dot then the levels: `slice-003a1.verification.a`, `slice-003a1.verification.a1`.

## Design 9: the fences

Found: the commands importing Node are **six**, not five: `storeAccess.ts` also imports `node:path`
(on `main` and `slice-003a1-own-stores`); all six `node:path`, none `node:fs`. **Changed:** Design 9,
the Interview's Leads-to and `backlog-items.md` say six and list `storeAccess.ts`.

## Design 10: between the subslices

### (a) Where a state is checked against `workflows.json`

Found: stored facts say `planned`, which isn't among the file's states (formats.md: "read as
`ordered-not-started`", never rewritten); and every worktree shares one store while the file is
changed by a slice like code, so a branch's new state would break readers at `main` if the file
judged stored facts.

devalbo: "at the move only, but if we run into data troubles, we might need "god mode" commands to
patch data up (e.g. shorten too long strings) rather than add code to compensate for data issues"

Asked what goes into this plan, given facts are never changed and a wrong store is restarted, not
patched. devalbo: "a note for now, in case we need it; maybe we create a fact which can supercede
facts that "got buggy""

**Changed:** in 003a2b a stored state parses as a well-formed `StateName`, version 1's names mapped
as read (`planned` read as `ordered-not-started`); the file judges only a new move, at `slice set
--state`. Design 5's second sign then reads as a malformed state, not an unknown one. devalbo's two
answers go into the Interview as rows, the second as a note: a fact superseding a fact that "got
buggy", additive, should data ever need it; no item yet.

### `docs/dalbo/slice-lifecycle.md`

Found: a test holds it to `SLICE_MOVES` (`sliceSchema.ts:125`), which 003a2b replaces; formats.md's
Affects holds it to `workflows.json`; this plan's Affects doesn't name it.

devalbo chose: **"003a2b (Recommended)"**. **Changed:** 003a2b redraws it from `workflows.json` and
moves its test; added to Affects and to Design 1's 003a2b line.

## Design 11: not now

No question (answered in the interview). No change.

## For cl-albo1, in short

- **Goal:** the shared store rehearsed here, migrated after the interim landing.
- **Design 2:** no maximum below the longest stored value; the rehearsal lists every fact through
  version 2's schemas.
- **Design 3:** canonical JSON is RFC 8785; `canonicalJson` to code-unit order; ids unchanged, tested.
- **Design 4:** the contract covers a line's id and author.
- **Design 5:** an explicit migrate command; open migrates only an empty store, refuses an older one
  in words; devalbo runs it from `main` first at the release; the rehearsal runs it on the copy.
  Name it and catalogue it.
- **Design 8:** `slice-003a1.verification.a`, the second dot.
- **Design 9:** six command files, `storeAccess.ts` added, in the plan, Interview and backlog item.
- **Design 10:** state checked at the move only, version 1's names mapped on read;
  `slice-lifecycle.md` to 003a2b; devalbo's note on a superseding fact kept.
- **Interview:** today's answers added as rows. **Done when:** brought to the above.
- **Approval:** another round. cl-albo1 writes the changes in, then a fresh look, chiefly at the
  explicit migrate command (Design 5).

## Verdict

devalbo chose: **"Another round"**: cl-albo1 writes in every change above, then a fresh look,
chiefly at the migrate command.

## What the fresh reader checked, and didn't

Checked against the code: `canonicalJson`, `factId`, `withIds` (`store.ts`); `parseStored`
(`schema.ts:79`); the brands and `SLICE_STATES`, `SLICE_MOVES` (`sliceSchema.ts`); `migrate` on open
and the write's transaction or savepoint (`sqliteStore.ts:177–192`); `factId` in `signing.ts:77`;
every `node:*`, `@evolu/*` and `drizzle-orm` import in `packages/dalbo/src` at
`slice-003a1-own-stores`, and the commands' at `main`; `concepts.md`'s purpose subslice.

Not checked: Evolu's behaviour on opening a store whose table changed; drizzle's migrator beyond
what round 2 states; the shared store's real contents (no dalbo command run); zod's `toJSONSchema`
output for the brands.

---

Round 2, kept by cl-albo1, 2026-12-13, from the same reader's scratchpad, as written (devalbo: "i think it's ok to use same reader for the 2nd pass"); its msg, pasted by devalbo, first.

> the fresh reader 2 → cl-albo1 @ Dec 13 00:17:49 UTC [msg 1]: slice-003a2's plan design, second look
> with devalbo, chiefly dalbo facts migrate, read at records 63191d5 (stores at slice-003a1-own-stores
> 9c85b88). devalbo approves once you've written in the changes; no other look needed.

## Round 2: devalbo's second look at the plan's design, chiefly `dalbo facts migrate`

The fresh reader 2, for devalbo, to pass to cl-albo1. Plan read at `records` `63191d5` ("the fresh
read written in, dalbo facts migrate named"), clean; the code at `slice-003a1-own-stores` `9c85b88`
and `main` `985df99`. devalbo's answers quoted as given, 2026-12-13.

### Design 5: `dalbo facts migrate`

### Whether it holds, for SQLite and for Evolu

Found: for SQLite it holds: `openSqliteStore` migrates on open (`sqliteStore.ts:177`), easily made
conditional. For Evolu it doesn't, as written: "Evolu has no migrations: it makes a table or column
it doesn't have when it opens, and never drops one" (`evoluTables.ts:36`). Evolu keeps no version
to read "older" from; every open goes through `createEvolu(tables, …)` in `appIn`
(`evoluStore.ts:154`), `openEvoluReader` included, which opens other authors' databases "to read"
(`evoluReader.ts:32`) and so makes tables in their files; and "an existing one's by the command"
means `facts migrate` opens every author's database in `dalbo-db-evolu/`, with their secrets from
`authors/`. A draft reaching Evolu leaves tables or columns behind for good, but never breaks a
read (columns selected by name); the hazard is SQLite's.

devalbo chose: **"SQLite's list, before any open (Recommended)"**. **Changed:** the applied
migrations in `__drizzle_migrations` are the version of the whole store folder, checked before
SQLite or Evolu opens. Evolu opens only on a new or current store; `facts migrate` opens every
author's Evolu database (their own and each reader's) so their tables are made.

### "New and empty", "older", read from what

Found: drizzle applies whatever is newer than the last `created_at`, which misses a regenerated
draft, the case the command is for.

devalbo chose: **"Entry by entry, four cases (Recommended)"**. **Changed:** a store's applied
migrations compared with dalbo's own by each one's identity (its hash, or its name if drizzle's
table holds one; 003a2a reads which):

- **new:** no SQLite file and no Evolu database in the folder; made on open;
- **current:** the same list; opened;
- **older:** a prefix of dalbo's own; refused until `dalbo facts migrate`;
- **newer or diverged:** an entry dalbo doesn't know, from a newer dalbo or a draft; refused: run
  from `main`'s head, or move the store aside (`store restart`, item 5).

One function; Design 5's "newer" sign (`__drizzle_migrations`) is its fourth case.

### The refusal, and which commands it stops

Found: every command reaches the store through `withStore` → `ctx.facts.open`
(`storeAccess.ts:180`), and `facts copy` opens SQLite, the author's Evolu and each other author's
reader (`factsCopy.ts:119`); on an older store a parity read or `facts copy`, listing every type,
would meet a missing table as a raw SQL error.

devalbo chose: **"Every store command (Recommended)"**. **Changed:** every command that opens the
fact store, reads included, is refused on an older store, `facts migrate` alone excepted; commands
that don't open it (`relay`) untouched. The words name the store's folder, its version and this
dalbo's, and say `pnpm dalbo facts migrate`, or `DALBO_STORE_DIR` for a store of one's own. Newer
and diverged have words of their own (above).

### What it prints, and on a store already current

Found: the plan says "it says what it applied, and is a no-op on a store already current"; dalbo
has no roles (formats.md 13), so "the maintainer's" is a convention, not a check; it writes no fact
(no fact type for it).

devalbo chose, of copying the folder first: **"Copy aside first (Recommended)"**. **Changed:** on an
older store it copies the store folder beside itself with a timestamp and prints the path, then
applies; it prints the SQLite migrations applied, by name, and each author's Evolu database whose
tables it made. On a current store it copies nothing, says "already current", and succeeds, so a
second run is safe. Newer or diverged: refused. "The maintainer's" said as a convention; no fact
written; its output kept in slice-003's `landing.md`.

### Tests and scratch stores

No question. Found: unit and contract tests open a fresh file, and every scenario under
`TEST_DALBO_STORE_DIR` a fresh folder: "new", made on open, as today. **Changed:** 003a2a's tests
build two fixtures: a version-1 store (the first five migration folders, version 1's Evolu tables)
for "older" and the migrate, and a store with an applied entry dalbo doesn't know for "diverged". A
scratch `DALBO_STORE_DIR` left from version-1 runs is refused, rightly, its words saying what to do.

**The rehearsal (a gap, changed):** `DALBO_STORE_DIR` is a base, the repo id appended
(`storeAccess.ts:58`), so cl-rv1's copy sits at `<scratch>/<repo id>/`, or is given exactly by
`TEST_DALBO_STORE_DIR`; otherwise the migrate runs on a new empty folder and the diff is empty for
the wrong reason.

### The rest of the first reader's changes

Checked, written in as asked: Goal; Design 2, 3, 4, 5, 6, 8, 9 and 10; `slice-lifecycle.md` in
Affects and Design 1; the Interview's rows; the story; `backlog-items.md` at six files; the record
kept as written in `reviews/design/by-fresh-reader.md`; `facts migrate` in `commands.md`, `named:
slice-003a2`.

Nits, to ride with the changes above:

- The Interview's rows at `plan-draft.md:55–56` still say "five files … `node:path` or `node:fs`";
  the first record asked their Leads-to be fixed (or, kept as history, "(six, the fresh reader)").
- `plan-draft.md:178`, "a fact or table it doesn't know", against line 185, a table "is invisible
  to it": now one check, Design 5's four cases.

### For cl-albo1, in short

- **Design 5, the version:** SQLite's applied migrations are the store folder's version, checked
  before any open; Evolu opened only on a new or current store; `facts migrate` opens every
  author's Evolu database.
- **Design 5, the check:** entry by entry, four cases: new, current, older, newer or diverged.
- **Design 5, the refusal:** every store command, reads included, but `facts migrate`; the words
  as above.
- **Design 5, the command:** copies the folder aside first and prints where; prints what it applied
  and whose Evolu tables it made; "already current" and success on a current store; no fact; "the
  maintainer's" a convention.
- **Design 5, tests:** the two fixtures; **the rehearsal:** the copy at `<scratch>/<repo id>/`.
- **Done when and the Interview:** brought to the above; today's answers as rows.
- **The nits:** the Interview's five files; line 178.
- **Approval:** approved once written in; no other look.

### Verdict

devalbo chose: **"Approve once written in (Recommended)"**: the design is approved once
cl-albo1 has written in every change in this file, with no other look needed.

### What the fresh reader 2 checked, and didn't

Checked against the code: `openSqliteStore`'s migrate on open (`sqliteStore.ts:168–192`); `appIn`
and `createEvolu` (`evoluStore.ts:151–170`); `evoluTableOf`'s comment (`evoluTables.ts:34–47`);
`openEvoluReader`, `evoluFileOf`, `evoluAuthorsIn` (`evoluReader.ts`); `nodeEvoluDeps`
(`evoluNode.ts`); `storeFolderOf`, `withStore` (`storeAccess.ts`); `copyFacts`' opens
(`factsCopy.ts:109–137`); `STORE_FILES` (`storeWhere.ts`); the five migration folders; `parseStored`
on `main`.

Not checked: what `__drizzle_migrations` holds in the drizzle version used (hash, name,
`created_at`); whether Evolu adding a table to another author's open file risks "database is
locked"; the shared store's real contents (no dalbo command run).
