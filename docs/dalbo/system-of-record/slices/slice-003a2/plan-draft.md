# slice-003a2: the format release: every fact, the stores changed once, states from workflows.json

Branch `slice-003a2-format-release`. Onto slice-003a's branch. Designed by cl-albo1; built in two subslices, each by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plans reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (every fact's schema, the brands, the field kinds, the closed sets, the fact id, the stores' one migration, the JSON Schema files), then commands (`slice set --state` read from `dalbo/workflows.json`, `slice add --purpose`), then the lint config (the Evolu and Node fences); `dalbo/workflows.json`, new at the repo's root; `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: drafted 2026-12-12, not approved yet.** A parent's plan: it says the split and what holds
across both subslices. Each subslice has its own plan, its design from here, its implementation and
verification written apart (`docs/guide/processes/planning.md` on `records`).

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

| When       | Asked                                                                                                                         | Answered, in their words                                                                                                                          | Leads to                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-11 | The default store                                                                                                             | "JSON with .MD renderings store is going to be the default store for burn-in since it's easiest to inspect with human agent"                      | carried from slice-003a: the JSON store (003a3) is born at version 2, this release's format                                                                                                                                                                                                                                                                    |
| 2026-12-12 | Split 003a?                                                                                                                   | "Four subslices"                                                                                                                                  | carried from slice-003a: 003a2 the format release, after 003a1                                                                                                                                                                                                                                                                                                 |
| 2026-12-12 | Who does the plans                                                                                                            | "The default"                                                                                                                                     | carried from slice-003a: cl-albo1 designs; cl-vk7 builds and writes the implementations; cl-rv1 verifies; cl-rp1 reviews the plans and each subslice whole; cl-ops1 carries hand-offs, reviews and merges                                                                                                                                                      |
| 2026-12-12 | Purpose subslices in the id                                                                                                   | "yes, go ahead"; then "implementation / verification", the dot kept, "At the release"                                                             | carried from slice-003a's notes: `SLICE_ID` takes `.<purpose>`, built here, in 003a2a                                                                                                                                                                                                                                                                          |
| 2026-12-12 | Split 003a2?                                                                                                                  | "Two"                                                                                                                                             | 003a2a, the facts: every schema, field kinds, brands, closed sets, bounds, purpose ids, the one migration; 003a2b, the workflows: `dalbo/workflows.json`, states read from it, moves checked, `sliceWorkflow`. The second changes no store.                                                                                                                    |
| 2026-12-12 | Should a reader be able to tell a command's facts have all arrived?                                                           | "do we have any idea of how many facts we typically write and the most we've ever written? i feel like this is something that can be added later" | Not now. Answered: commands write 1 or 2 facts; `facts copy` the most, at most the store's 61 so far; `dalbo all` about 9 and a candidate about 8 to come. A count, if wanted, later as a fact of its own (additive); backlog item 72.                                                                                                                         |
| 2026-12-12 | How are text fields bounded, for Evolu's 640,000-byte mutation limit?                                                         | "per brand, and let's keep evolu's type system happy, or leverage it where it makes sense"                                                        | Each brand its own maximum; Evolu's own types used where they fit (`SqliteBoolean` for booleans, as 0/1; `maxLength`), so every fact is under the limit by construction.                                                                                                                                                                                       |
| 2026-12-12 | `slice set --state` with a move `dalbo/workflows.json` doesn't have                                                           | "Refuse it"                                                                                                                                       | Refused, naming the moves the file allows from that state; version 1's warned moves allowed, with their warning (formats.md 20).                                                                                                                                                                                                                               |
| 2026-12-12 | The bounds: SliceName 200, Note 4,000, Label 100, TaskName 200, BranchName 250, the 60s formats.md gives, a plan path 300?    | "Builder proposes"                                                                                                                                | cl-vk7 proposes each maximum in the implementation, from what the archive and the store hold; the reconciliation checks them.                                                                                                                                                                                                                                  |
| 2026-12-12 | 003a2a and 003a2b: in order, or side by side?                                                                                 | "a, then b"                                                                                                                                       | 003a2a built and landed on 003a2 first; 003a2b's parts written while it builds, built after.                                                                                                                                                                                                                                                                   |
| 2026-12-12 | The shared store's first real migration                                                                                       | "Rehearsed on a copy"                                                                                                                             | Tested on a version-1 store the tests make; before landing, the real store copied to a scratch folder and migrated there by cl-rv1, every fact listed before and after, equal; then devalbo's, for real.                                                                                                                                                       |
| 2026-12-12 | Who records the purpose subslices made by hand, after 003a2a lands                                                            | "You, from my commands"                                                                                                                           | cl-albo1 gives one `slice add --purpose` a subslice, signed `--author devalbo`, from `by-hand.md`'s lines; devalbo runs them.                                                                                                                                                                                                                                  |
| 2026-12-12 | (devalbo's own, on the bounds answer)                                                                                         | "actually, not sure if i want evolu bleeding beyond the store boundary dependency-wise"                                                           | The schemas stay plain zod, each brand's maximum a `.max()`; Evolu's types (`SqliteBoolean`, its `id`) only in `src/facts/evolu*.ts`, translated at the boundary. The bounds answer read so: Evolu kept happy inside its store.                                                                                                                                |
| 2026-12-12 | A lint rule refusing `@evolu/common` anywhere but `src/facts/evolu*.ts`?                                                      | "Yes, a lint rule"                                                                                                                                | `no-restricted-imports` in the lint config, failing `pnpm check`; in 003a2a.                                                                                                                                                                                                                                                                                   |
| 2026-12-12 | Fact ids: `store.ts` makes them with Evolu's `createIdFromString`; how is that fenced?                                        | "can we leverage json schema somehow? otherwise, we should just do 2nd implementation and maintain compatability"                                 | Found: Evolu's id is the first 16 bytes of SHA-256 over the canonical JSON, base64url, 22 characters. JSON Schema can state it, not compute it (next row).                                                                                                                                                                                                     |
| 2026-12-12 | `relay.ts`, Evolu's sync relay, under the lint rule                                                                           | "Renamed evoluRelay.ts"                                                                                                                           | Inside the fence by its name; the rule stays one pattern, `src/facts/evolu*.ts`.                                                                                                                                                                                                                                                                               |
| 2026-12-12 | The id dalbo's own and compatible, and every fact's schema published as JSON Schema?                                          | "Both"                                                                                                                                            | The id written down as a spec and computed by dalbo (how: the next rows), Evolu's tests checking it equals Evolu's for every fact; every fact's schema generated from zod (`toJSONSchema`, no new dependency) as files beside the code, checked equal to the source, the id's format a pattern in it, for the JSON store (003a3) and any other implementation. |
| 2026-12-12 | (devalbo's own, on the id)                                                                                                    | "i want this to be able to run in browsers eventually, so don't want to rely on node only libraries"                                              | No `node:crypto` for the id. Found: Node reaches past its edges, five files in `src/commands` importing `node:path` or `node:fs`.                                                                                                                                                                                                                              |
| 2026-12-12 | Fence Node past its edges in 003a2a?                                                                                          | "Rule now, commands later"                                                                                                                        | 003a2a's lint rule also refuses `node:*` in `src/facts` outside the Node stores; commands' `node:path` and `node:fs` to a backlog item, browser-ready commands through the ports, with its own rule.                                                                                                                                                           |
| 2026-12-12 | The id's hash: `@noble/hashes` (sync, a dependency) or Web Crypto (async)?                                                    | "how does async riplle with async? shouldn't stores be considering async pretty heavily?"                                                         | Answered: every store's `write` and `list` is async already; ids are computed in about six places, all async but a refusal's words. The catch: `node:sqlite` is synchronous, so a store computes its ids before opening its transaction.                                                                                                                       |
| 2026-12-12 | Then which?                                                                                                                   | "Web Crypto, async"                                                                                                                               | `crypto.subtle.digest("SHA-256")`, native in browsers and Node 26, no dependency; `factId` async; ids computed before a store's transaction opens, a rule of the contract; tested equal to Evolu's.                                                                                                                                                            |
| 2026-12-12 | (cl-rp1's finding 1) When do version-2 facts enter the shared store, version 1's `parseStored` throwing on any it can't read? | "we only have a single implementation/reader (no relays) - does this change the proposal?"                                                        | Answered: the skew is between worktrees on this machine, each running its commit's dalbo against the one shared store; no relays changes nothing there.                                                                                                                                                                                                        |
| 2026-12-12 | Then: an interim landing first, record now from version 2 only, or wait for slice-003?                                        | "Interim landing first"                                                                                                                           | Once 003a2 is done, slice-003 interim-lands on `main`; the shared store's migration and the recordings run from `main` after it; a store holding facts newer than its reader refused in words.                                                                                                                                                                 |
| 2026-12-12 | (cl-rp1's 3c) The part renamed `design`; the state `designing-contract` too?                                                  | "Rename to designing"                                                                                                                             | The state is `designing`, in `workflows.json` and formats.md, with the parts' rename.                                                                                                                                                                                                                                                                          |

## Goal

When both subslices have landed on it: every fact formats.md names has its schema in dalbo, plain
zod, bounded by brand, published as JSON Schema; the SQLite and Evolu stores have taken one additive
migration, the shared store's 61 facts kept with their ids; a fact's id is dalbo's own, the same as
before; a purpose subslice's id parses; `dalbo/workflows.json` says the states and moves, and `slice
set --state` refuses a move it doesn't have; and Evolu and Node stay at their edges, held by the lint.
Then slice-003 interim-lands on `main` with it, and the shared store takes version 2 from there.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [ ] slice-003a2a landed on this branch, its own Done when ticked: its closeout.
- [ ] slice-003a2b landed on this branch, its own Done when ticked: its closeout.
- [ ] The fences built, by 003a2a (Design 9): 003a2a's Done when's fence line, ticked.
- [ ] slice-003 interim-landed on `main` with this slice (Design 5): `main`'s head named in the landing.
- [ ] The shared store migrated from `main`, rehearsed first on a copy by cl-rv1: every fact's type, id and author exported before and after, the diff empty, the rehearsal's log kept with the sign-off; then devalbo's run (Design 5).
- [ ] The purpose subslices made by hand recorded from `main`, one `slice add --purpose` each, from `by-hand.md`: `pnpm dalbo slices` lists them (Design 6).
- [ ] `sliceWorkflow` recorded from `main` for each slice already started (formats.md 16): `pnpm dalbo slices` shows each one's workflow (Design 6).
- [ ] slice-003a2 reviewed whole by cl-rp1 and approved (P36): the Review section.

## Design and contracts

What holds across both subslices. Each subslice's plan designs its own part in full from formats.md's
contract and these.

1. **Two subslices, in order** (devalbo: "Two"; "a, then b").
   - **slice-003a2a, the facts:** every fact's schema in formats.md ("The facts, by who builds
     them"), the field kinds (text, integer, boolean, null), the brands, the closed sets
     (`PLAN_PARTS` as amended, 7), the bounds (2), purpose ids (8), the fact id (3), the JSON Schema
     files (4), and the one migration of SQLite and Evolu (5). The facts with no command yet get
     their tables and schemas, tested by a round trip through every store; no command writes them.
   - **slice-003a2b, the workflows:** `dalbo/workflows.json` and its schema, this repo's the
     default, with formats.md's moves "Not yet in the file above, made in 003a2's plan"; a slice's
     state a `StateName` read from it; `slice set --state` refusing a move the file doesn't have,
     naming the moves it allows (devalbo: "Refuse it"), version 1's warned moves allowed with their
     warning; `sliceWorkflow` written. No guards (002c), and no store change: it writes 003a2a's
     facts only.
   - 003a2b's design and parts are written while 003a2a builds, and built once 003a2a lands.
2. **Bounds by brand, plain zod** (devalbo: "per brand"; "Builder proposes"). Every text brand has
   a maximum, a `.max()` on its zod schema, so every fact is under Evolu's 640,000-byte mutation
   limit by construction and a too-long field is refused naming its brand and its maximum. Each
   maximum is cl-vk7's to propose in 003a2a's implementation, from what the archive and the store
   hold; the reconciliation checks them. **The check on them** (cl-rp1's 5c): zod's `.max()` counts
   UTF-16 code units, Evolu's limit is bytes, and a code unit is at most 3 bytes in UTF-8, so the
   sum of a fact's maxima, times 3, is under 640,000, for every fact type, a test. 003a1's size check at the write stays, as the backstop.
3. **The fact id, dalbo's own, the same ids** (devalbo: "Both"; "Web Crypto, async"). Written down
   as a spec in `store.ts`: the first 16 bytes of SHA-256 over the fact's canonical JSON (its UTF-8
   bytes), base64url, 22 characters, which is what Evolu's `createIdFromString` gives (Evolu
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
   JSON store (003a3) validates its files against them, and any other implementation can.
5. **One additive migration, rehearsed** (formats.md; devalbo: "Rehearsed on a copy"). Every new
   fact a new table; version 1's tables and facts untouched; `sliceUpdate.state` still text. SQLite
   by drizzle-kit, one migration; Evolu by its tables, made when it opens (checked on a store made
   at version 1: Evolu takes new tables on an existing database). Booleans are 0/1 in SQLite and in
   Evolu (`SqliteBoolean`, translated in `src/facts/evolu*.ts` alone), themselves in JSON (cl-rp1's
   A2: a boolean upserted as itself throws). Tested on a version-1 store the tests make.
   **The shared store, version 2 only from `main`** (cl-rp1's finding 1; devalbo: "Interim landing
   first"): every worktree runs its own commit's dalbo against the one shared store, and version 1's
   `parseStored` throws on a fact it can't read, so no version-2 fact enters it while `main` is
   version 1. New tables alone are safe, but the migration waits too, so the store changes once.
   Once 003a2 is done, slice-003 interim-lands on `main` (P20); then cl-rv1 copies the shared store to
   a scratch folder, migrates it there with `main`'s dalbo, and exports every fact's type, id and
   author before and after, the diff empty, the log kept; then devalbo's run on the real one.
   **A store newer than its reader is refused in words** (cl-rp1's finding 1): a reader meeting a
   fact or table it doesn't know says the store holds facts from a newer dalbo and to run it from a
   checkout at `main`'s head or after, never a zod error. Built in 003a2a, so it holds from the next
   release on (version 1 can't be taught it after the fact).
6. **Recorded at the release, by devalbo, from cl-albo1's commands** (devalbo: "You, from my
   commands"; formats.md 16), **from `main`, after the interim landing** (5): one `slice add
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
   `implementation` and `verification`; `parentOf` strips the last level, or the purpose when it's
   last; `slice add --purpose <purpose> --parent <slice>` makes one; a child under a purpose slice
   inherits it. Code that reads a name with `extname` or `path.parse` is searched for and an id with
   a purpose tested through it (cl-rp1's 8a).
9. **The fences, held by the lint** (devalbo: "not sure if i want evolu bleeding beyond the store
   boundary dependency-wise"; "Yes, a lint rule"; "Rule now, commands later").
   `no-restricted-imports`, failing `pnpm check`: `@evolu/*` only in `src/facts/evolu*.ts`
   (`relay.ts` renamed `evoluRelay.ts`; `store.ts`'s `createIdFromString` gone, 3); `node:*` in
   `src/facts` only in the Node stores (`sqliteStore.ts`, `evoluNode.ts`, `evoluReader.ts`,
   `evoluStore.ts`, `evoluRelay.ts`, as built). In 003a2a. The commands' `node:path` and `node:fs`
   (five files) go to a backlog item, added by this branch's first commit: browser-ready commands
   through the ports, with their own rule.
10. **Between the subslices** (cl-rp1's finding 3). (a) **The state's schema:** 003a2a keeps
    version 1's state enum, and 003a2b swaps it for a `StateName` read from `workflows.json`, so no
    window takes any well-formed word as a state; the column is text either way. (b) **`records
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
2. **slice-003a2a,** its own plan, design from here, its implementation and verification written
   apart, reconciled, approved crossed; built, reviewed, landed on this branch; the rehearsal (5).
3. **slice-003a2b,** the same way, designed while 2 builds.
4. **slice-003 interim-lands on `main`** (5), through `processes/merging.md`.
5. **The shared store's migration, rehearsed then run, and the recordings** (5, 6), from `main`:
   devalbo runs cl-albo1's commands.
6. **The docs review, cl-rp1's whole review, the closeout.**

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
- **Next:** cl-rp1's other look at 1 and 2, then devalbo's approval; 003a2a's design.
