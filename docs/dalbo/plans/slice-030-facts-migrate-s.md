# slice-030: facts migrate's STORE_REQUIRED naming every store of the config

Branch `slice-030-facts-migrate-s`. Built by clanker-d-albo-ops1, signing as `cl-ops1`. Reviewed by cl-rp1. Designed by cl-ops1, from items 174 and 175. Decided by devalbo.

Affects: `packages/dalbo`: `commands/store/rebuildRefusals.ts` (`oneAtATime`, the advice's runs), and for item 175,
`adapters/facts.ts` and `adapters/parity.ts` (Evolu's open; parity's); `docs/dalbo/features/facts-migrate.feature` and
`common.feature`; the command catalog's `facts migrate` entry on `records`.

**State: approved by devalbo, 2026-12-20: "let 175 ride in slice-030, plan approved".** slice-030 (`uOq3yA0i`), owner cl-ops1 (`GtH4V9Ka`).
Maintenance, too small for halves (planning.md, Exceptions): built by cl-ops1, reviewed by cl-rp1. slice-012d starts once
it lands (devalbo: "can we fix before next chunk of work?").

## Why this slice

Two faults cl-rp1 found rehearsing slice-012c's land on a copy of the shared store (msg 146, findings 1 and 2), each a
read or a refusal that tells its reader less than is so:

- **Item 174:** a plain `facts migrate` on the trio is refused `STORE_REQUIRED`, as designed, but its advice names two
  runs, `DALBO_STORE=sqlite` and `DALBO_STORE=evolu`, not `jsonl-fs`. The cause: `oneAtATime` takes its runs from
  `isOneStore`, which is the stores a rebuild runs on, sqlite and Evolu, where `facts migrate` runs on every single
  store. `STORE_OLDER`, taking its runs from the stores found older, names all three.
- **Item 175:** `DALBO_STORE=evolu pnpm dalbo slices` prints "no slices" for cl-rp1. Found by cl-ops1 on a scratch copy
  of the shared store, 2026-12-20: Evolu read alone shows **the reader's own facts only**: for devalbo, most slices; for
  cl-albo1, a few rows marked "(not added)"; for cl-ops1, two; for cl-rp1, none. The parity read opens the reader's own
  Evolu database and then every other author's, read only (`adapters/parity.ts`, `evolusIn`); `DALBO_STORE=evolu` opens
  the reader's own alone (`facts.open`, kind `evolu`), and with no relay running it holds only what that author wrote.
  So parity's checks pass while Evolu alone reads short. Both read 94 lines through parity, SQLite alone and the JSON
  store alone.

## Interview

| When       | Asked                                       | Answered, in their words                  | Leads to    |
| ---------- | ------------------------------------------- | ----------------------------------------- | ----------- |
| 2026-12-20 | slice-012c's finding 1: ride, or fix first? | "can we fix before next chunk of work?"   | This slice. |
| 2026-12-20 | Evolu alone says "no slices": known?        | "yes, write item 175 and send it to ops1" | Item 175.   |
| 2026-12-20 | Item 175: ride slice-030, or its own slice? | "let 175 ride in slice-030"               | Design 2.   |

## Goal

A plain `facts migrate` on any config with more than one store names a run for every store it can bring up, the JSON
store's included; and `DALBO_STORE=evolu` reads every author's Evolu database, as parity does, so each
store read alone lists what it holds.

## Done when

- [x] **174:** `STORE_REQUIRED`'s advice names `DALBO_STORE=<id> … facts migrate` for every single store in the
      config, in the config's order, the JSON store's included; with `--reviewed`, each store's second run as now.
      _Proof:_ a scenario on the trio in `facts-migrate.feature`, and the unit test of `oneAtATime`, each seen failing
      first on `main`. **Ticked at the hand-off:** MIGRATE-13 and the unit case in `migrate.test.ts`, each failing first
      (step 1); MIGRATE-14 runs the three named runs in turn (step 1b).
- [x] **175:** `DALBO_STORE=evolu` reads the reader's own Evolu database and every other author's, read
      only, as the parity read opens them; a write with it goes to the reader's own, as now. _Proof:_ a scenario reading
      `slices` from each store alone, every scenario set, a slice added by one author listed for another; seen failing
      first for Evolu. **Ticked at the hand-off:** SLICES-15, no relay running, failing first in the Evolu set alone,
      passing in all four (step 2); a write to the reader's own, `evolu.test.ts`'s "writes, holds and declares its
      batches as the runner's own store".
- [x] **The docs:** the catalog's `facts migrate` entry, its `STORE_REQUIRED` advice; `DALBO_STORE`'s words in the
      README and the catalog, that Evolu alone reads every author's database. **Ticked at the hand-off:** the catalog's
      `facts migrate` row on `records` (step 1); the README's `DALBO_STORE` paragraph, `label` and `facts export` (step 2).
      The catalog has no line on how Evolu reads, so the README is its one home.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The advice from the config's single stores** (item 174): `oneAtATime` takes its runs from every entry in the config
   that isn't a pair or the parity entry, sqlite, Evolu and the JSON store alike, in the config's order, so a store
   type added later is named without a change here. `isOneStore` stays the rebuild's own test, unchanged. The message
   and its code unchanged but for the runs it lists.
2. **Evolu alone reads every author's database** (item 175; devalbo: "let 175 ride in slice-030"): `DALBO_STORE=evolu` is opened as the
   parity read opens Evolu (`evolusIn`): the reader's own database, on its relay, then each other author's, read only,
   their rows listed together as parity lists Evolu's. Writes go to the reader's own, as now. Nothing else of
   `DALBO_STORE` changes; it stays for tests and diagnosis. **Cost:** a second small change, one more scenario, in the
   same review; slice-012d waits on it a little longer. **Not riding** makes it a slice of its own after 012d, the
   read short till then, harming no write.
   **Recommended: ride.** Both are a store read alone telling less than is so, found in one rehearsal, read by one
   reviewer; the fix reuses `evolusIn` whole.
   **Amended, 2026-12-20 23:50** (devalbo: "yeah, we shouldn't bleed concepts across stores without a VERY good reason
   and we should try to design around it"; then "yes, approve the amendment, go ahead"): not a wrapper over every
   command's facts, which would put Evolu's databases-per-author in the layer every store shares. **Evolu's own open**
   (`adapters/facts.ts`, kind `evolu`) opens the reader's own database on its relay and every other author's, read only,
   as one store (`everyEvoluStore`, moved into `facts/`), writing to the reader's own. **Parity opens Evolu once**, as it
   opens SQLite and the JSON store: `evolusIn` goes, and `devParityStore`'s `own` and `others` with it, so parity no
   longer knows Evolu has authors. **The per-command wrappers go** (`everyEvoluOver` in `facts export` and `label`). The
   one-author `reader` stays for what reads one author alone; `facts copy` and `migrate`'s backups checked against it.

## Implementation steps

Written by the builder from the approved design, a step an item, each its own commit with its record row and docs.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

`facts-migrate.feature`: a plain `facts migrate` on the trio, its advice naming three runs. And `slices` read
from each store alone, in every scenario set, a slice added by one author listed for another.

## Timings

None new: an Evolu read alone opens as many databases as a parity read does.

## Verification record

| Step                                                                                                                                                     | Commit      | Verified by                                                                                                                                                                                          | Came back |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 1, item 174: `oneAtATime` names every single store of the config                                                                                         | `39c3248a`  | cl-ops1: MIGRATE-13 and the unit case seen failing first (two runs named, not three); `pnpm check` exit 0, unit 1689, scenarios 802                                                                  | -         |
| 1b: MIGRATE-14, the advice's three runs run in turn, each exit 0, the JSON store brought up (devalbo: "we're making sure all 3 migrations work, right?") | `56c7b304`  | cl-ops1: seen failing with the JSON store's run left out; `pnpm check` exit 0, scenarios 803                                                                                                         | -         |
| 2, item 175 as amended: Evolu's own open reads every author's database; parity, `facts copy`, `facts export` and `label` open Evolu once                 | this commit | cl-ops1: SLICES-15, no relay running, seen failing in the Evolu set alone, then passing in all four; `pnpm check` exit 0, unit 1687 (the removed wrapper's 2 tests gone), scenarios 807, property 58 | -         |
| fix, cl-rp1's findings 1 and 2: the refusal "has more than one store"; the miss in What went differently                                                 | this commit | cl-ops1: the four cases holding the words seen failing first; `pnpm check` exit 0, unit 1687, scenarios 807                                                                                          | -         |

## What went differently from the plan, and why

- **Step 1 changed a test slice-012c wrote** (`tests/unit/commands/store/json/migrate.test.ts`, "names only SQLite's and
  Evolu's runs"): it held the advice item 174 corrects, written when `oneAtATime` moved (`acc7cad5`), no design behind
  it; its expectation is now three runs, as Design 1 has it.
- **Step 2 changed what earlier tests pinned of the old read,** each the behaviour item 175 reverses: P3's
  `readsExpected` ("Evolu alone gives its reader's own rows"), now every row from every read; ALL-18's timings, no
  `reader` line, Evolu timed as one store; `facts copy`'s unit test, Evolu opened once. `everyEvoluOver`'s two tests went
  with it.
- **Where the code went, for the folder limits:** `together` and `everyEvoluStore` into `facts/evoluReader.ts`, not a new
  file, as `src/facts/` is at its approved 30; their tests into `tests/unit/facts/evolu.test.ts`, `evoluNode.test.ts`
  renamed, as `tests/unit/facts/` is at its 21. The ratchet's own asks taken: `tests/unit/commands/store` lowered to 14,
  `src/commands/store`'s row removed, within 12.
- **A step for the scenarios, `no relay runs`:** with the tests' relay every author's database syncs, so item 175 can't
  show; slice commands then get an address nothing serves (`featureWorld.ts`).
- **The amended Design 2 was built before a plan reviewer read it** (cl-rp1's landing finding 1): devalbo amended it
  at 23:50, and cl-ops1 built it at `dee26540` straight after, where planning.md 1.3 has a design changed at the build,
  above low risk, read by a plan reviewer first, even in a slice with none named. slice-012c's R10 to R12 again, the day
  after that rule was written. cl-rp1 read it at the landing, and it holds as built. The next amendment goes to the
  reviewer before it's built.
- **The refusal's words, cl-rp1's nit (finding 2; devalbo: "fix the nit and write the miss down now"):** "this
  folder's config has a pair" said of the trio too; now "has more than one store", true of both.

## Closeout

Written after the land by the plan reviewer, cl-rp1 (merging.md 5).

## Retro

From each peer's `retro-notes/by-<agent>.md`, written by cl-rp1.

## Review

## The story so far

- **2026-12-20:** added by devalbo as slice-030 (`uOq3yA0i`), owner cl-ops1 (`GtH4V9Ka`), for item 174 (cl-albo1 msgs
  543, 544). Item 175 sent to cl-ops1 to look into first (cl-albo1 msg 545); found on a scratch copy of the shared
  store, deleted after: Evolu alone reads the reader's own database only. Drafted by cl-ops1, 175 proposed to ride.
- **2026-12-20 23:33:** **approved** by devalbo: "let 175 ride in slice-030, plan approved" (ask 5, (a)).
- **2026-12-20 23:50:** Design 2 **amended** by devalbo: Evolu's own open reads every author's database; parity, `facts
  export` and `label` stop doing it themselves ("we shouldn't bleed concepts across stores").
