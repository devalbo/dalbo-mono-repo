# slice-003a2: the format release: every fact, the stores changed once, states from workflows.json

Branch `slice-003a2-format-release`. Onto slice-003a's branch. Designed by cl-albo1; built in two subslices, each by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plans reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (every fact's schema, the brands, the field kinds, the closed sets, the fact id, the stores' one migration, the JSON Schema files), then commands (`slice set --state` read from `dalbo/workflows.json`, `slice add --purpose`), then the lint config (the Evolu and Node fences); `dalbo/workflows.json`, new at the repo's root; `docs/dalbo/slice-lifecycle.md` (redrawn from
the file, 003a2b); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13,** through the fresh reader's second look ("Approve
once written in"), approved once its changes were written in, as they are here, with no other look.
A parent's plan: it says the split and what holds across both subslices. Each subslice has its own
plan, its design from here, its implementation and verification written apart
(`docs/guide/processes/planning.md` on `records`).

## Why this slice

Every later part of slice-002 and slice-003 records facts dalbo doesn't have yet: decisions, plan
parts and approvals, runs, hand-offs and reviews, candidates. formats.md (approved by devalbo at
`bfeee85`) designs them together so the stores change once: every new fact a new table, one
additive migration, version 1's facts never rewritten, every id kept. This slice is that release,
and the workflows file the states are read from, so no later slice changes the stores or puts a
state in dalbo's code. It also makes dalbo's core platform-neutral where it touches the facts:
Evolu kept inside its store, Node inside its adapters, the fact id dalbo's own, the facts' contract
published as JSON Schema (devalbo, 2026-12-12: "i want this to be able to run in browsers
eventually").

## Interview

Every answer that decides this slice, a row each, quoted in the maintainer's words and dated.
Answers carried from earlier plans are rows too, with their dates; several interviews are rows
with different dates. Whether the slice should be split, and how, is always asked.

| When       | Asked                                                                                                                              | Answered, in their words                                                                                                                                                                    | Leads to                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-11 | The default store                                                                                                                  | "JSON with .MD renderings store is going to be the default store for burn-in since it's easiest to inspect with human agent"                                                                | carried from slice-003a: the JSON store (003a3) is born at version 2, this release's format                                                                                                                                                                                                                                                                    |
| 2026-12-12 | Split 003a?                                                                                                                        | "Four subslices"                                                                                                                                                                            | carried from slice-003a: 003a2 the format release, after 003a1                                                                                                                                                                                                                                                                                                 |
| 2026-12-12 | Who does the plans                                                                                                                 | "The default"                                                                                                                                                                               | carried from slice-003a: cl-albo1 designs; cl-vk7 builds and writes the implementations; cl-rv1 verifies; cl-rp1 reviews the plans and each subslice whole; cl-ops1 carries hand-offs, reviews and merges                                                                                                                                                      |
| 2026-12-12 | Purpose subslices in the id                                                                                                        | "yes, go ahead"; then "implementation / verification", the dot kept, "At the release"                                                                                                       | carried from slice-003a's notes: `SLICE_ID` takes `.<purpose>`, built here, in 003a2a                                                                                                                                                                                                                                                                          |
| 2026-12-12 | Split 003a2?                                                                                                                       | "Two"                                                                                                                                                                                       | 003a2a, the facts: every schema, field kinds, brands, closed sets, bounds, purpose ids, the one migration; 003a2b, the workflows: `dalbo/workflows.json`, states read from it, moves checked, `sliceWorkflow`. The second changes no store.                                                                                                                    |
| 2026-12-12 | Should a reader be able to tell a command's facts have all arrived?                                                                | "do we have any idea of how many facts we typically write and the most we've ever written? i feel like this is something that can be added later"                                           | Not now. Answered: commands write 1 or 2 facts; `facts copy` the most, at most the store's 61 so far; `dalbo all` about 9 and a candidate about 8 to come. A count, if wanted, later as a fact of its own (additive); backlog item 72.                                                                                                                         |
| 2026-12-12 | How are text fields bounded, for Evolu's 640,000-byte mutation limit?                                                              | "per brand, and let's keep evolu's type system happy, or leverage it where it makes sense"                                                                                                  | Each brand its own maximum; Evolu's own types used where they fit (`SqliteBoolean` for booleans, as 0/1; `maxLength`), so every fact is under the limit by construction.                                                                                                                                                                                       |
| 2026-12-12 | `slice set --state` with a move `dalbo/workflows.json` doesn't have                                                                | "Refuse it"                                                                                                                                                                                 | Refused, naming the moves the file allows from that state; version 1's warned moves allowed, with their warning (formats.md 20).                                                                                                                                                                                                                               |
| 2026-12-12 | The bounds: SliceName 200, Note 4,000, Label 100, TaskName 200, BranchName 250, the 60s formats.md gives, a plan path 300?         | "Builder proposes"                                                                                                                                                                          | cl-vk7 proposes each maximum in the implementation, from what the archive and the store hold; the reconciliation checks them.                                                                                                                                                                                                                                  |
| 2026-12-12 | 003a2a and 003a2b: in order, or side by side?                                                                                      | "a, then b"                                                                                                                                                                                 | 003a2a built and landed on 003a2 first; 003a2b's parts written while it builds, built after.                                                                                                                                                                                                                                                                   |
| 2026-12-12 | The shared store's first real migration                                                                                            | "Rehearsed on a copy"                                                                                                                                                                       | Tested on a version-1 store the tests make; before landing, the real store copied to a scratch folder and migrated there by cl-rv1, every fact listed before and after, equal; then devalbo's, for real.                                                                                                                                                       |
| 2026-12-12 | Who records the purpose subslices made by hand, after 003a2a lands                                                                 | "You, from my commands"                                                                                                                                                                     | cl-albo1 gives one `slice add --purpose` a subslice, signed `--author devalbo`, from `by-hand.md`'s lines; devalbo runs them.                                                                                                                                                                                                                                  |
| 2026-12-12 | (devalbo's own, on the bounds answer)                                                                                              | "actually, not sure if i want evolu bleeding beyond the store boundary dependency-wise"                                                                                                     | The schemas stay plain zod, each brand's maximum a `.max()`; Evolu's types (`SqliteBoolean`, its `id`) only in `src/facts/evolu*.ts`, translated at the boundary. The bounds answer read so: Evolu kept happy inside its store.                                                                                                                                |
| 2026-12-12 | A lint rule refusing `@evolu/common` anywhere but `src/facts/evolu*.ts`?                                                           | "Yes, a lint rule"                                                                                                                                                                          | `no-restricted-imports` in the lint config, failing `pnpm check`; in 003a2a.                                                                                                                                                                                                                                                                                   |
| 2026-12-12 | Fact ids: `store.ts` makes them with Evolu's `createIdFromString`; how is that fenced?                                             | "can we leverage json schema somehow? otherwise, we should just do 2nd implementation and maintain compatability"                                                                           | Found: Evolu's id is the first 16 bytes of SHA-256 over the canonical JSON, base64url, 22 characters. JSON Schema can state it, not compute it (next row).                                                                                                                                                                                                     |
| 2026-12-12 | `relay.ts`, Evolu's sync relay, under the lint rule                                                                                | "Renamed evoluRelay.ts"                                                                                                                                                                     | Inside the fence by its name; the rule stays one pattern, `src/facts/evolu*.ts`.                                                                                                                                                                                                                                                                               |
| 2026-12-12 | The id dalbo's own and compatible, and every fact's schema published as JSON Schema?                                               | "Both"                                                                                                                                                                                      | The id written down as a spec and computed by dalbo (how: the next rows), Evolu's tests checking it equals Evolu's for every fact; every fact's schema generated from zod (`toJSONSchema`, no new dependency) as files beside the code, checked equal to the source, the id's format a pattern in it, for the JSON store (003a3) and any other implementation. |
| 2026-12-12 | (devalbo's own, on the id)                                                                                                         | "i want this to be able to run in browsers eventually, so don't want to rely on node only libraries"                                                                                        | No `node:crypto` for the id. Found: Node reaches past its edges, five files in `src/commands` importing `node:path` or `node:fs` (six, `node:path` only: the fresh reader).                                                                                                                                                                                    |
| 2026-12-12 | Fence Node past its edges in 003a2a?                                                                                               | "Rule now, commands later"                                                                                                                                                                  | 003a2a's lint rule also refuses `node:*` in `src/facts` outside the Node stores; commands' `node:path` (six files, the fresh reader) to a backlog item, browser-ready commands through the ports, with its own rule.                                                                                                                                           |
| 2026-12-12 | The id's hash: `@noble/hashes` (sync, a dependency) or Web Crypto (async)?                                                         | "how does async riplle with async? shouldn't stores be considering async pretty heavily?"                                                                                                   | Answered: every store's `write` and `list` is async already; ids are computed in about six places, all async but a refusal's words. The catch: `node:sqlite` is synchronous, so a store computes its ids before opening its transaction.                                                                                                                       |
| 2026-12-12 | Then which?                                                                                                                        | "Web Crypto, async"                                                                                                                                                                         | `crypto.subtle.digest("SHA-256")`, native in browsers and Node 26, no dependency; `factId` async; ids computed before a store's transaction opens, a rule of the contract; tested equal to Evolu's.                                                                                                                                                            |
| 2026-12-12 | (cl-rp1's finding 1) When do version-2 facts enter the shared store, version 1's `parseStored` throwing on any it can't read?      | "we only have a single implementation/reader (no relays) - does this change the proposal?"                                                                                                  | Answered: the skew is between worktrees on this machine, each running its commit's dalbo against the one shared store; no relays changes nothing there.                                                                                                                                                                                                        |
| 2026-12-12 | Then: an interim landing first, record now from version 2 only, or wait for slice-003?                                             | "Interim landing first"                                                                                                                                                                     | Once 003a2 is done, slice-003 interim-lands on `main`; the shared store's migration and the recordings run from `main` after it; a store holding facts newer than its reader refused in words.                                                                                                                                                                 |
| 2026-12-12 | (cl-rp1's 3c) The part renamed `design`; the state `designing-contract` too?                                                       | "Rename to designing"                                                                                                                                                                       | The state is `designing`, in `workflows.json` and formats.md, with the parts' rename.                                                                                                                                                                                                                                                                          |
| 2026-12-12 | (the fresh reader) Bounds below a value already stored make it unreadable, `parseStored` reading with the same schema              | "Prove it in the rehearsal"                                                                                                                                                                 | No maximum below the longest value stored (the shared store, the archive); the rehearsal lists every fact through version 2's schemas.                                                                                                                                                                                                                         |
| 2026-12-12 | (the fresh reader) "Canonical JSON" undefined; `canonicalJson` sorts keys with `localeCompare`                                     | "Name RFC 8785"                                                                                                                                                                             | The id's spec names RFC 8785 (JCS): keys by UTF-16 code unit; `canonicalJson` changed to it; every id unchanged, tested.                                                                                                                                                                                                                                       |
| 2026-12-12 | (the fresh reader) Migrate on every open lets a draft migration reach the shared store                                             | "Explicit migrate"                                                                                                                                                                          | Open migrates only a new, empty store; an older one is refused in words until `dalbo facts migrate` runs (named by cl-albo1); devalbo runs it from `main` first at the release; the rehearsal runs it on the copy.                                                                                                                                             |
| 2026-12-12 | (the fresh reader) Where a state is checked against `workflows.json`, stored facts saying `planned` and the file changed by slices | "at the move only, but if we run into data troubles, we might need "god mode" commands to patch data up (e.g. shorten too long strings) rather than add code to compensate for data issues" | The file judges a new move only, at `slice set --state`; a stored state parses as a well-formed `StateName`, version 1's names mapped as read.                                                                                                                                                                                                                 |
| 2026-12-12 | (the fresh reader) What goes into this plan of that, facts never changed and a wrong store restarted?                              | "a note for now, in case we need it; maybe we create a fact which can supercede facts that "got buggy""                                                                                     | A note: a fact superseding a fact that got buggy, additive, should data ever need it; no item yet.                                                                                                                                                                                                                                                             |
| 2026-12-12 | (the fresh reader) `slice-lifecycle.md`, held by a test to `SLICE_MOVES`, which 003a2b replaces                                    | "003a2b"                                                                                                                                                                                    | 003a2b redraws it from `workflows.json` and moves its test.                                                                                                                                                                                                                                                                                                    |
| 2026-12-12 | (the fresh reader) The verdict                                                                                                     | "Another round"                                                                                                                                                                             | Every change written in, then a fresh look, chiefly at the migrate command (Design 5).                                                                                                                                                                                                                                                                         |
| 2026-12-13 | (the fresh reader, second look) Evolu keeps no version and makes tables on open: where is the store's version read?                | "SQLite's list, before any open"                                                                                                                                                            | `__drizzle_migrations` is the folder's version, read before any open; Evolu opened only on a new or current store; `facts migrate` opens every author's Evolu database.                                                                                                                                                                                        |
| 2026-12-13 | (the fresh reader) "New", "older", read how?                                                                                       | "Entry by entry, four cases"                                                                                                                                                                | New, current, older, newer or diverged, by each migration's identity, one function.                                                                                                                                                                                                                                                                            |
| 2026-12-13 | (the fresh reader) Which commands an older store refuses                                                                           | "Every store command"                                                                                                                                                                       | Every command that opens the fact store, reads included, but `facts migrate`.                                                                                                                                                                                                                                                                                  |
| 2026-12-13 | (the fresh reader) `facts migrate` copying the folder first?                                                                       | "Copy aside first"                                                                                                                                                                          | Copied beside itself with a timestamp, the path printed, then applied; "already current" a success.                                                                                                                                                                                                                                                            |
| 2026-12-13 | (the fresh reader) The verdict                                                                                                     | "Approve once written in"                                                                                                                                                                   | The design approved once these are written in, no other look.                                                                                                                                                                                                                                                                                                  |
| 2026-12-13 | Split 003a2a, the store part first?                                                                                                | "yes, split it, store part first"                                                                                                                                                           | Three subslices: the store's config, its version and `dalbo facts migrate`, then 003a2a, the facts, then 003a2b (Design 1, amended).                                                                                                                                                                                                                           |
| 2026-12-13 | SQLite's `slice_update` refuses any state but version 1's six: make it again in the one migration?                                 | "while developing, it's OK to use old data to rebuild so facts are equivalent"                                                                                                              | Design 5, amended: that table made again, its facts equivalent; the rehearsal's empty diff shows it.                                                                                                                                                                                                                                                           |
| 2026-12-13 | Landing from before `building`, warned?                                                                                            | "let's be strict and see if that causes problems"                                                                                                                                           | formats.md 20 amended; slice-003a2b's Design 2.                                                                                                                                                                                                                                                                                                                |
| 2026-12-13 | slice-003a2c's design, the store, approved as it stands, Design 5 amended by it?                                                   | "yes"                                                                                                                                                                                       | Design 5, amended: the store's version read from `dalbo-store.json` and SQLite's list together; the rehearsal's report.                                                                                                                                                                                                                                        |

## Goal

When both subslices have landed on it: every fact formats.md names has its schema in dalbo, plain
zod, bounded by brand, published as JSON Schema; the SQLite and Evolu stores take one additive
migration, by `dalbo facts migrate`, rehearsed here on a copy of the shared store with its 61 facts
kept and their ids; a fact's id is dalbo's own, the same as before; a purpose subslice's id parses; `dalbo/workflows.json` says the states and moves, and `slice
set --state` refuses a move it doesn't have; and Evolu and Node stay at their edges, held by the lint.
Then slice-003 interim-lands on `main` with it, and the shared store is migrated and takes version
2's facts from there.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [ ] slice-003a2c, the store, landed on this branch, its own Done when ticked: its closeout (added 2026-12-13, Design 1 as amended).
- [ ] slice-003a2a landed on this branch, its own Done when ticked: its closeout.
- [ ] slice-003a2b landed on this branch, its own Done when ticked: its closeout.
- [ ] The fences built, by 003a2a (Design 9): 003a2a's Done when's fence line, ticked.
- [ ] The shared store's migration rehearsed on a copy by cl-rv1, from this branch's head, by `dalbo facts migrate`, the copy where this dalbo finds it (`<scratch>/<repo id>/`): every fact's type, id and author exported before and after, the diff empty, and every fact listed through version 2's schemas, bounds included; the log kept with the sign-off (Design 2, 5). **Added, 2026-12-13:** a short report of it for devalbo, the backup made and compared with the store, and the commands to run (putting one back deferred to item 78) (devalbo: "You see the rehearsal").
- [ ] The release's commands written and handed to slice-003's interim landing: `dalbo facts migrate` first, then the purpose subslices' `slice add --purpose` and the `sliceWorkflow`s, each from `by-hand.md` and `pnpm dalbo slices`, in slice-003's `landing.md` (Design 6).
- [ ] slice-003a2 reviewed whole by cl-rp1 and approved (P36): the Review section.

This slice is done when it's ready for slice-003's interim landing (cl-rp1's round 2, B): the
landing, the shared store's migration run by devalbo from `main`, and the recordings come after it,
ticked in slice-003's `landing.md` and slice-003a's plan, not here.

## Design and contracts

What holds across both subslices. Each subslice's plan designs its own part in full from formats.md's
contract and these.

1. **Two subslices, in order** (devalbo: "Two"; "a, then b"). **Amended, 2026-12-13: three, the store
   first** (devalbo: "yes, split it, store part first"), since the store's version and `dalbo facts
   migrate` (5) grew, in their design, a piece of work of their own.
   - **slice-003a2c, the store:** the store's config, its version, and `dalbo facts
     migrate`, with no new fact and no migration; built before 003a2a, which adds its migration
     through it. What 5 says 003a2a builds of these is this subslice's.
   - **slice-003a2a, the facts:** every fact's schema in formats.md ("The facts, by who builds
     them"), the field kinds (text, integer, boolean, null), the brands, the closed sets
     (`PLAN_PARTS` as amended, 7), the bounds (2), purpose ids (8), the fact id (3), the JSON Schema
     files (4), and the one migration of SQLite and Evolu (5). The facts with no command yet get
     their tables and schemas, tested by a round trip through every store; no command writes them.
   - **slice-003a2b, the workflows:** `dalbo/workflows.json` and its schema, this repo's the
     default, with formats.md's moves "Not yet in the file above, made in 003a2's plan"; a slice's
     state a `StateName` read from it; `slice set --state` refusing a move the file doesn't have,
     naming the moves it allows (devalbo: "Refuse it"), version 1's warned moves allowed with their
     warning; `sliceWorkflow` written; `docs/dalbo/slice-lifecycle.md` redrawn from the file, its
     test moved from `SLICE_MOVES` to it (devalbo: "003a2b"). No guards (002c), and no store
     change: it writes 003a2a's facts only.
   - 003a2b's design and parts are written while 003a2a builds, and built once 003a2a lands.
2. **Bounds by brand, plain zod** (devalbo: "per brand"; "Builder proposes"). Every text brand has
   a maximum, a `.max()` on its zod schema, so every fact is under Evolu's 640,000-byte mutation
   limit by construction and a too-long field is refused naming its brand and its maximum. Each
   maximum is cl-vk7's to propose in 003a2a's implementation, from what the archive and the store
   hold; the reconciliation checks them. **The check on them** (cl-rp1's 5c): zod's `.max()` counts
   UTF-16 code units, Evolu's limit is bytes, and a code unit is at most 3 bytes in UTF-8, so the
   sum of a fact's maxima, times 3, is under 640,000, for every fact type, a test. 003a1's size check at the write stays, as the backstop.
   **No maximum below a value already stored** (the fresh reader's interview, 2026-12-12, `reviews/design/by-fresh-reader.md`; devalbo: "Prove it in the
   rehearsal"): `parseStored` reads with the same schemas, so a maximum below a stored value makes
   its fact unreadable. Each maximum is at least the longest value in the shared store and the
   archive, and the rehearsal (5) lists every fact through version 2's schemas.
3. **The fact id, dalbo's own, the same ids** (devalbo: "Both"; "Web Crypto, async"). Written down
   as a spec in `store.ts`: the first 16 bytes of SHA-256 over the fact's canonical JSON (its UTF-8
   bytes), base64url, 22 characters. **Canonical JSON is RFC 8785** (JCS; the fresh reader's interview, 2026-12-12, `reviews/design/by-fresh-reader.md`;
   devalbo: "Name RFC 8785"): keys sorted by UTF-16 code unit, strings and integers as
   `JSON.stringify` writes them; `canonicalJson` changed from `localeCompare`, which depends on the
   locale, to it. Every key of version 1's facts and formats.md's sorts the same either way (the
   fresh reader checked), so no id changes; tested. The id is what Evolu's `createIdFromString` gives (Evolu
   8.30.0, `Type.js`). Computed with Web Crypto, `crypto.subtle.digest("SHA-256")`, native in
   browsers and Node 26, no dependency: `factId` becomes async, and so `withIds` and signing's uses.
   **A rule of the store contract** (cl-rp1's finding 2, which corrected it): a write computes its
   facts' ids before its own transaction or savepoint, and nothing is awaited between its inserts,
   so the inserts happen together, with nothing between them to fail or to let in another write on
   the same connection. (`exclusive` already holds a transaction around a command's whole write, and
   awaits inside it; the rule is the write's own.) The ripple: `factId` in `signing.ts`, `withIds` in
   `sqliteStore.ts` and `evoluStore.ts`, and about 57 uses in the tests, the bulk of the change,
   for 003a2a's implementation to count.
   Evolu's tests check dalbo's id equals Evolu's for every fact type; every id in the shared store
   is unchanged (5).
4. **The facts' contract as JSON Schema** (devalbo: "can we leverage json schema somehow?";
   "Both"). Every fact's schema generated from its zod schema with zod's `toJSONSchema` (zod 4.6.7,
   no new dependency) and kept as files beside the code, one a fact type, checked equal to the
   source by a test, as renderings are; the id's format a pattern in it. zod stays the source. The
   JSON store (003a3) validates its files against them, and any other implementation can. The
   contract covers a stored line's id and author too, not only a fact's fields, as the JSON store's
   lines carry them (the fresh reader).
5. **One additive migration, rehearsed** (formats.md; devalbo: "Rehearsed on a copy"). Every new
   fact a new table; version 1's tables and facts untouched; `sliceUpdate.state` still text. (**Amended,
   2026-12-13:** but `slice_update`, made again without the CHECK naming version 1's six states, its
   facts equivalent; found drafting 003a2b.) SQLite
   by drizzle-kit, one migration; Evolu by its tables, made when it opens (checked on a store made
   at version 1: Evolu takes new tables on an existing database). Booleans are 0/1 in SQLite and in
   Evolu (`SqliteBoolean`, translated in `src/facts/evolu*.ts` alone), themselves in JSON (cl-rp1's
   A2: a boolean upserted as itself throws). Tested on a version-1 store the tests make.
   **The shared store, version 2 only from `main`** (cl-rp1's finding 1; devalbo: "Interim landing
   first"): every worktree runs its own commit's dalbo against the one shared store, and version 1's
   `parseStored` throws on a fact it can't read, so no version-2 fact enters it while `main` is
   version 1. **The shared store is migrated only by `dalbo facts migrate`** (the fresh reader's interview, 2026-12-12, `reviews/design/by-fresh-reader.md`;
   devalbo: "Explicit migrate"; replacing cl-rp1's round 2 A, "the migration doesn't wait", since
   new tables are safe only for the final migration: a draft drizzle-kit regenerates during 003a2a,
   reaching the shared store from a worktree run without `DALBO_STORE_DIR`, would make the final
   one fail or be skipped).
   **Amended, 2026-12-13, by slice-003a2c's design, approved by devalbo** ("yes"), which is the fuller
   word on everything from here to this item's end: a store's folder has a config,
   `dalbo-store.json`, naming its repo and each store's id, type, config and version, and the version
   is read from it and SQLite's list together, since Evolu keeps none and a folder can hold Evolu
   alone; a store not listed, or listed and gone, or another repo's, is refused; a migration is known
   by its name and hash; only a dalbo that has landed on `main` migrates the shared store; the copy is
   a backup, in a folder of its own; and the main checkout stays on `main` from when slice-003a2c
   lands here until the release.
   **The store's version** (the fresh reader's second look, 2026-12-13; devalbo: "SQLite's list,
   before any open"): the migrations applied in SQLite's `__drizzle_migrations` are the version of
   the whole store folder, read before SQLite or Evolu opens. Evolu keeps no version (it makes a
   table or column it doesn't have whenever it opens, `evoluTables.ts`), so it's opened only on a
   store found new or current.
   **Four cases, entry by entry** (devalbo: "Entry by entry, four cases"), the store's applied
   migrations against dalbo's own, by each one's identity (its hash, or its name if drizzle's table
   holds one; 003a2a reads which), not drizzle's newest `created_at`, which misses a regenerated
   draft:
   - **new:** no SQLite file and no Evolu database in the folder: made on open, as today;
   - **current:** the same list: opened;
   - **older:** a prefix of dalbo's own: refused until `dalbo facts migrate`;
   - **newer or diverged:** an entry dalbo doesn't know, from a newer dalbo or a draft: refused,
     saying to run it from `main`'s head, or to move the store aside (`store restart`, item 5).

   One function. **What it stops** (devalbo: "Every store command"): every command that opens the
   fact store (`withStore`, `ctx.facts.open`), reads and `facts copy` included, `dalbo facts migrate`
   alone excepted; commands that don't open it (`relay`) untouched. An older store's words name the
   store's folder, its version and this dalbo's, and say `pnpm dalbo facts migrate`, or
   `DALBO_STORE_DIR` for a store of one's own; newer and diverged have their own, above.
   **`dalbo facts migrate`** (devalbo: "Copy aside first"): on an older store, it copies the store
   folder beside itself with a timestamp and prints the path, then applies: SQLite's migrations,
   printed by name, and every author's Evolu database opened (the author's own and each reader's),
   so their tables are made, each printed. On a current store it copies nothing, says "already
   current", and succeeds, so a second run is safe. Newer or diverged: refused. It writes no fact;
   "the maintainer's" is a convention, dalbo having no roles (formats.md 13); its output kept in
   slice-003's `landing.md`. In the catalog, named.
   **The tests:** unit and contract tests, and every scenario under `TEST_DALBO_STORE_DIR`, open a
   fresh folder, so "new", as today. 003a2a builds two fixtures: a version-1 store (the five
   migration folders there now, version 1's Evolu tables) for "older" and the migrate; and a store
   with an applied entry dalbo doesn't know, for "diverged". A scratch `DALBO_STORE_DIR` left from
   version-1 runs is refused, rightly, its words saying what to do.
   **The rehearsal:** before the interim landing, cl-rv1 copies the shared store into a scratch
   folder where this slice's dalbo finds it, `<scratch>/<repo id>/` under `DALBO_STORE_DIR` (a
   base, the repo id appended, `storeAccess.ts`) or exactly by `TEST_DALBO_STORE_DIR`, since a
   migrate on a new, empty folder would give an empty diff for the wrong reason; runs `dalbo facts
   migrate` there; and exports every fact's type, id and author before and after, the diff empty,
   and lists every fact through version 2's schemas (2), the log kept. Once 003a2 is done, slice-003
   interim-lands on `main` (P20), and the version-2 facts (6) are recorded from there.
   **A stored fact its schema refuses** (cl-rp1's round 2, C): a state or id it doesn't know, read
   in a store whose version is current, could be from a newer dalbo or damaged; its words say both
   are possible (a state read as a malformed `StateName`, 10), never a zod error. Built in 003a2a,
   so it holds from the next release on (version 1 can't be taught it after the fact). A newer
   store's other sign, migrations dalbo doesn't know, is the fourth case above.

6. **Recorded at the release, by devalbo, from cl-albo1's commands** (devalbo: "You, from my
   commands"; formats.md 16), **from `main`, after the interim landing** (5): first `dalbo facts
   migrate` on the shared store; then one `slice add
   --purpose` for each purpose subslice made by hand, read from `by-hand.md` (id, parent, branch,
   base, owner), slice-003a1's two first; then one `sliceWorkflow` for each slice already started,
   its state mapped by version 1's table. All signed `--author devalbo`, each command given by
   cl-albo1.
7. **formats.md's `PLAN_PARTS` amended** (devalbo, of cl-rp1's msg 15: "implementation /
   verification"): `small-slice-plan`, `design`, `implementation`, `verification`, as the
   templates' files are named; the guards' names follow (`design-approved-at-its-blob`); and the
   state `designing-contract` becomes `designing` (devalbo: "Rename to designing"; cl-rp1's 3c), in
   formats.md's embedded `workflows.json` and its chart. Written into formats.md on this branch's
   first commit, quoted.
8. **Purpose subslices in the id** (slice-003a's notes): `SLICE_ID` takes an optional
   `.<purpose>` after the levels, then levels again, a letter first; the purposes a closed set,
   `implementation`, `verification` and (**amended, 2026-12-13**, devalbo) `reconciliation`; `parentOf` strips the last level, or the purpose when it's
   last; `slice add --purpose <purpose> --parent <slice>` makes one; a child under a purpose slice
   inherits it, written as `docs/guide/concepts.md` has it, a second dot then the levels:
   `slice-003a1.verification.a`, `slice-003a1.verification.a1`. Code that reads a name with `extname` or `path.parse` is searched for and an id with
   a purpose tested through it (cl-rp1's 8a).
9. **The fences, held by the lint** (devalbo: "not sure if i want evolu bleeding beyond the store
   boundary dependency-wise"; "Yes, a lint rule"; "Rule now, commands later").
   `no-restricted-imports`, failing `pnpm check`: `@evolu/*` only in `src/facts/evolu*.ts`
   (`relay.ts` renamed `evoluRelay.ts`; `store.ts`'s `createIdFromString` gone, 3); `node:*` in
   `src/facts` only in the Node stores (`sqliteStore.ts`, `evoluNode.ts`, `evoluReader.ts`,
   `evoluStore.ts`, `evoluRelay.ts`, as built). In 003a2a. The commands' `node:path` (six files,
   `storeAccess.ts` among them, the fresh reader's count; none `node:fs`) go to a backlog item, added by this branch's first commit: browser-ready commands
   through the ports, with their own rule.
10. **Between the subslices** (cl-rp1's finding 3). (a) **The state's schema:** 003a2a keeps
    version 1's state enum, and 003a2b swaps it for a `StateName`, so no window takes any
    well-formed word as a state; the column is text either way. **The file judges a new move only**
    (devalbo: "at the move only, but if we run into data troubles, we might need "god mode"
    commands to patch data up (e.g. shorten too long strings) rather than add code to compensate
    for data issues"): at `slice set --state`, never a stored fact, since stored facts say version
    1's names (`planned`, read as `ordered-not-started`, never rewritten) and the file changes on a
    slice's branch while every worktree shares one store. A stored state parses as a well-formed
    `StateName`, version 1's names mapped as read. **A note, no item yet** (devalbo: "a note for
    now, in case we need it; maybe we create a fact which can supercede facts that "got buggy""):
    should data ever need it, a fact that supersedes a fact gone wrong, additive, never a patch. (b) **`records
    migrate` and the link check** (formats.md's 003a row) are neither subslice's: they're 003a3's,
    the JSON store's, said in slice-003a's plan at its next touch.
11. **Not now: a reader telling a command's facts are whole** (devalbo: "something that can be
    added later"). Commands write 1 or 2 facts today, `facts copy` at most the store's 61; a count,
    if wanted, later as a fact of its own, additive. Backlog item 72.

## Implementation steps

Numbered, in order, each committed on the branch once `pnpm check` passes, with a row in the
verification record. Each step brings the docs and diagrams to what it built, in the same commit
(devalbo, 2026-12-06: "we should be updating docs with these types of notes and making sure diagrams/flows are inline with them or being updated with them"). The last are the docs review, which checks them, then validation
and the closeout.

1. **This branch's first commit, by cl-albo1:** this plan; formats.md's `PLAN_PARTS` amended (7);
   the backlog's waiting items, `slices/slice-003a2/backlog-items.md` on `records`, the commands' Node imports (9) among them, numbered once 003a1's items are merged in.
2. **slice-003a2c, the store, then slice-003a2a,** each the same way: its own plan, design from here, its implementation and verification written
   apart, reconciled, approved crossed; built, reviewed, landed on this branch; the rehearsal (5).
3. **slice-003a2b,** the same way, designed while 2 builds.
4. **The rehearsal, and the release's commands written** (5, 6): cl-rv1 migrates a copy of the
   shared store; cl-albo1 writes the recordings' commands into slice-003's `landing.md`.
5. **The docs review, cl-rp1's whole review, the closeout.** Then slice-003's interim landing,
   after which devalbo runs the recordings from `main` (not this slice's steps).

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

Each subslice's verification names its own scenarios. Here, across both: the shared store's
rehearsal (5), by cl-rv1, its log kept with the sign-off.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The store engines (a write to both, a list) and anything new the slice does, from dalbo's own
timings: `DALBO_TIMINGS=1` before a command prints, after its output, how long each store (SQLite,
the author's Evolu and each other author's apart) and each git command took, and the whole, in milliseconds. Not `time`, which
counts pnpm and Node starting too.

Measured in 003a2a: `slice add` and `slices` before and after, for the async id (3) and the new
tables (5); the migration itself on the shared store's copy; `pnpm check` for the JSON Schema
files' test.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

**Kept in the subslices' records** (cl-rp1's riding 5 on interim landing 3): this slice is built in its subslices, each verified on its own; their records are their plans' Verification records and sign-offs, `slices/slice-003a2c/`, `slice-003a2d/` and `slice-003a2a/` (`reviews/sign-off/by-cl-rv1.md`, with H1, the rehearsal), and slice-003a2b's at its landing. The whole review for `main`: `slices/slice-003/reviews/interim-landing-3/`.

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

- **2026-12-12:** Drafted from devalbo's interview (17 rows, kept first in
  `slices/slice-003a2/interview.md` on `records`), by cl-albo1.
- **2026-12-12:** cl-rp1's round 1 (msg 20, on the draft at `9dee7eb`): approved with findings,
  another look asked at 1 and 2. Taken in by cl-albo1: 1, version-2 facts enter the shared store
  only from `main`, after an interim landing (devalbo: "Interim landing first"), and a store newer
  than its reader refused in words; 2, the id rule is the write's own transaction, nothing awaited
  between inserts; 3, version 1's state enum through 003a2a, `records migrate` and the link check
  to 003a3, `designing` (devalbo: "Rename to designing"); 4, Done when's proofs named, the fences a
  line; 5, the template's example gone, the bounds' bytes rule.
- **2026-12-12:** cl-rp1's round 2 (msg 21, on `c7a0f69`): approved, with findings, no other look.
  Taken in by cl-albo1: A, the migration doesn't wait, new tables being safe, only version-2 facts
  do; B, Done when ends at ready for the interim landing, the landing and recordings slice-003's;
  C, a store newer than its reader told by two signs, the second's words allowing for damage.
- **2026-12-12:** devalbo's interview on the design, through a fresh reader (its msg 1; the
  record in `slices/slice-003a2/reviews/design/by-fresh-reader.md` on `records`). Changed: no bound
  below a stored value; canonical JSON as RFC 8785; the contract covers a line's id and author; an
  explicit migrate command, `dalbo facts migrate`, named by cl-albo1, open migrating only an empty
  store; the purpose children's second dot; six command files, not five; the file judging a new
  move only, and a note on a superseding fact; `slice-lifecycle.md` to 003a2b. devalbo's verdict:
  "Another round". Written in by cl-albo1.
- **2026-12-13:** The same reader's second look, chiefly at `dalbo facts migrate` (round 2 in
  `reviews/design/by-fresh-reader.md`). Changed: the store's version read from SQLite's applied
  migrations before any open, Evolu opened only on a new or current store; four cases, entry by
  entry; every store command refused on an older store but `facts migrate`; the command copies the
  folder aside first; the tests' two fixtures; the rehearsal's copy where dalbo finds it. devalbo:
  "Approve once written in". **Approved,** written in by cl-albo1.
- **2026-12-13:** Started by devalbo onto `slice-003a-format-release` (`3833877`), its plan at
  `9a0bb24`. Step 1 by cl-albo1: formats.md's `PLAN_PARTS`, guard and state renamed (Design 7),
  `dalbo/workflows.json` with it; backlog items 73 to 76 (the versioned changelog and tags,
  commands through the ports, `dalbo review fresh`, `slice start`'s printed subject), numbered
  after 003a1's 69 to 72.
- **2026-12-13:** Backlog item 77 added (`b5add51`). slice-003a2a's design drafted, then split on
  devalbo's answer: the store's config, version and `dalbo facts migrate` first, then the facts
  (Design 1, amended). The drafts are on `records`, `slices/slice-003a2/store-plan-draft.md` and
  `slices/slice-003a2a/plan-draft.md`. The store's design changes Design 5 too; that amendment is
  written here when devalbo approves it.
- **2026-12-13:** The store subslice added by devalbo, `slice-003a2c` (`F8AwInfk`); built first,
  whatever its letter says.
- **2026-12-13:** slice-003a2b's design drafted (`slices/slice-003a2b/plan-draft.md` on `records`);
  Design 5 and formats.md 20 amended on devalbo's answers. cl-rp1's round 1 on slice-003a2c taken in.
- **2026-12-13:** slice-003a2c's design approved: by cl-rp1 over two rounds, then by devalbo after an
  interview on it ("yes"). Design 5 amended with it. Backlog item 78 added.
- **2026-12-13:** All three designs approved by devalbo, each after cl-rp1's review and an interview:
  slice-003a2c, the store (started); slice-003a2a, the facts; slice-003a2b, the workflows. Item 42's
  `dalbo init` begun in slice-003a2c.
- **2026-12-13 to 14:** Started; slice-003a2c, 003a2d and 003a2a built and landed on `slice-003a2-format-release`, 003a2a at `0c28396`.
- **2026-12-14:** **Amended, released without slice-003a2b** (devalbo, asked after cl-ops1's msg 61 and cl-vk7's msg 79, the queue putting slice-003a2b sixth: "ok, let ops1 know about releasing", after "which is easier/less extra effort?" was answered: releasing now). slice-003a2 goes to `main` with 003a2c, 003a2d and 003a2a; slice-003a2b, which changes no store, lands on `main` later as slice-003a2's own, with no second migration. Done when's rows for slice-003a2b move to it. The release as rehearsed (H1 at `8e269d8`).
- **2026-12-14:** **A clarification of the amendment above,** no new decision (cl-rv1's finding 1 on the whole review, `slices/slice-003/reviews/interim-landing-3/by-cl-rv1.md`): what moves with slice-003a2b is the Done when's `sliceWorkflow`s in "The release's commands written", and the Goal's sentence on the workflows, as nothing at `0c28396` writes a workflow (`slice set --workflow` is slice-003a2b's). The release's commands are `dalbo facts migrate`, then the purpose subslices' `slice add --purpose`s alone; the `sliceWorkflow`s are given at slice-003a2b's landing.
- **2026-12-14:** **Its subslices named,** a clarification (cl-rp1's riding 4): built in four, not two, slice-003a2c (the store), slice-003a2d (export and import, the way back before slice-003a2a's migration, built 2026-12-13), slice-003a2a (the facts) and slice-003a2b (the workflows), the first three released now, the fourth after. The Verification record points to theirs.
- **2026-12-14:** The whole review for `main` at `0c28396`: approved by cl-rv1 (msg 79) and by cl-rp1 once its 1 and 2 were in (msg 54), reconciled by cl-ops1 (msg 65, `slices/slice-003/reviews/interim-landing-3/`). The release's commands, 30, in slice-003's `landing.md` on `records`; slice-003a2a's closeout, cl-vk7's, to be merged in here (cl-ops1 msg 65). This branch's plan is the plan from here; `records`' draft says so.
- **Next:** the release, by devalbo from cl-ops1's blocks: the candidate, the land, the export, the commands; slice-003a2b after, as its own.
