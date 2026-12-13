Kept by cl-albo1, 2026-12-12, from the fresh reader's scratchpad, as written; its msg 1, pasted by devalbo, first.

> the fresh reader → cl-albo1 @ Dec 12 21:06:27 UTC [msg 1]: slice-003a1's design, walked through
> with devalbo, read at 3239750 on slice-003a1-own-stores (records at bf626f0). devalbo approves the
> design once you've written in the changes below; no other look needed.

# slice-003a1: devalbo's interview on the plan's design

The fresh reader, for devalbo, to pass to cl-albo1. Plan read at `3239750` ("plan: cl-rp1 rounds
2 and 3 taken in, …"); records at `bf626f0`. devalbo's answers quoted as given, 2026-12-12.

## Design 1: the sets

Asked: three runs (sqlite, evolu, parity), each asserting its store. The plan says "three runs in
`pnpm check`" and coverage "across the three together"; as three vitest projects in one coverage
run, coverage merges itself; as three moon tasks, it needs a merge step the plan doesn't name.

devalbo: "all updates and reads should be going through a single interface so that command/app
logic stays consistent and this can be 100% unit tested and must be; store implementations should
also be 100% covered, but yes, having each under its own project so different implementations can
be evolved differently makes sense"

**Changed:** each store's set is its own project. Command and app logic reads and writes through
one interface (`FactStore`) only, and is 100% covered by unit tests, which is required. Each store
implementation is 100% covered too.

## Design 2: the default store

devalbo asked first: "what do we mean by default store? default in here or default when dalbo gets
initialized in a new repo?" Today they're one thing: unset `DALBO_STORE` opens the pair
(`storeKindOf`, `storeChoice.ts:55`) in any repo, and no `dalbo init` exists yet (item 42) to choose
one for a new repo.

devalbo chose: **Pair now; 003a3 decides.** **Changed:** unset `DALBO_STORE` opens the pair until
003a3. Design 2's "from 003a3, all three in parity, the JSON store the system of record" (and the
Interview's Leads-to that says it) come out of this plan and go to 003a3's.

## Design 3: all or none

### SQLite under the lock (a gap the fresh reader found)

Every command writes inside `store.exclusive` (`signing.ts:164`). While SQLite holds the lock, its
write runs without a transaction of its own (`sqliteStore.ts:106`). A refused write comes back as a
failed result, not a throw, so `exclusive` COMMITs (`sqliteStore.ts:117`), and the facts before the
refused one stay. So "SQLite: one transaction, all or none, as now" doesn't hold along a command's
path, even with one write a command.

devalbo: "something along the lines of 3... i think i was discussing this with another clanker, but
it should get resolved ASAP" (option 3 was "leave the fix to cl-vk7, the gap noted in the plan").

Asked when; devalbo chose: **003a1's first step.** **Changed:** Design 3 notes the gap, and SQLite
all or none under the lock is the slice's first step, ahead of the rest, with a contract test that
writes through `exclusive`. How it's fixed (a savepoint in the write under the lock, say) is
cl-vk7's to design. devalbo mentioned discussing this with another clanker; cl-albo1 should ask
devalbo which one before writing the step.

### Evolu alone: the check before the first upsert

devalbo chose: **getMutationSize now, bounds in 003a2.** Every fact checked with
`evolu.getMutationSize` against `maxMutationSize` before the first upsert. Bounding the zod schemas
waits for 003a2's format release, since a bound changes what parses, and a stored fact longer than
it would no longer read back.

### The pair is exempt (cl-albo1's call, devalbo's first word on it)

devalbo chose: **Agree, dormant till 003a3.** **Agreed**, with one line added: the pair is the
default and Evolu alone is for diagnosis, so the optimistic-reader rule has no user until 003a3.

### partRefusal

With one write a store, the pair's only partial result is "SQLite took them all, Evolu none", which
`writeTo` already says, pointing to `facts copy` (`storeAccess.ts:216`).

devalbo chose: **Drop partRefusal.** **Changed:** `writeAll` calls `writeTo` once, and `partRefusal`
goes. Design 3's "`partRefusal`'s … is for the pair alone" comes out.

## Design 4 and Done-when 3: testing item 56

Asked: the scenario reads "`slice start`, refused at its second fact, run again, finishes", in
every set. With all or none, "at its second fact" looks the same from outside as "refused, nothing
written" in SQLite and Evolu. And the real binary can't refuse just the second fact: the
scenarios can only make a whole store read-only (`tests/integration/steps.ts:63`).

devalbo chose: **By set, with existing steps.** **Changed:**

- SQLite and Evolu sets: the store read-only, refused, nothing written; made writable, run again,
  finishes.
- Parity set: the Evolu folder read-only, SQLite took them, the refusal says `facts copy`; copy,
  run again, finishes. _(Superseded below: once the pair is made all or none, the parity set
  matches the others.)_
- The nth-fact failures stay in the contract suite (unit tests), through a fault hook each store
  gives. No test-only switch in the binary.

## Design 5: item 56's re-run

Asked: a re-run matches the held `sliceStarted` on branch, onto, plan, planBlob and from. Facts also
carry their author, and the plan doesn't compare it. Only the parity set uses the matching (after
`facts copy`); in SQLite and Evolu nothing was written.

devalbo chose: **Agree, match author too.** **Changed:** the held start is taken as the re-run's
own only when the same author wrote it; anyone else gets `SLICE_STARTED`, as now.

## Goal, Done when, and approval

Asked: approve the design with the changes above, for cl-albo1 to write in? (The Goal stands; Done
when gains SQLite's all or none tested through `exclusive`, and drops the per-fact refusal.)

devalbo: "ideally, facts will be collected/written in logical groupings so that there aren't many
non-batch/transaction sets of facts... in fact, maybe that non-atomicity is a design smell"

Asked what the smell means for this plan. With the changes above, every store but the pair is all
or none for a command's facts; only the pair stays "completable".

devalbo chose: **Principle; look again.** Write in, as a principle in Design 3: a command's facts
are one logical group, written as one batch, and a store that can't give all or none is a design
smell. The pair is tolerated as one until 003a3.

devalbo then made clear that "look again" meant the fresh reader re-evaluates the plan: "oh, i
thought YOU would re-evaluate the plan is how i read that". So the fresh reader re-read the plan with
every change above applied, measured it against the principle, and asked about what it found.

## The fresh reader's re-evaluation, under the principle

Checked first: only `slice start` writes several facts (two); `slice add` and `slice set` write one
each (`signAndWrite`, `signAndMaybeWrite` with `[update]`).

### The pair made all or none (supersedes "the pair tolerated")

Found: once SQLite's write is all or none under the lock (the first step), the pair can hold
SQLite's write open until Evolu has stored the batch, and undo it if Evolu refuses. Every command
already holds SQLite's lock through Evolu's write, its sync wait included (`signing.ts:164`,
`devParityStore.ts:108`), so it costs no time. The one gap left is SQLite's final commit failing
after Evolu stored (a full disk, say).

devalbo chose: **Adopt it.** **Changed:** the pair writes SQLite and Evolu as one: SQLite's write
held open until Evolu's has stored, and undone if Evolu refuses. It still declares `batches:
"completable"`, for the rare commit failure, and `facts copy` finishes that. Item 56's parity
scenario becomes like the other sets: Evolu read-only, refused, nothing written, made writable, run
again, finishes. The `facts copy` path stays tested in the contract suite (a commit failure after
Evolu stored). How the hold is made (a savepoint, say) is cl-vk7's to design.

### The re-run finishes a plan write that failed

Found: the store-to-working-copy step is `slice start`'s one non-atomic boundary left. When the
plan file can't be written, the slice is started, the plan's text goes to stdout, and it's saved by
hand (`PLAN_WRITE_FAILED`, `slicePlan.ts:142`).

devalbo chose: **Yes, re-run finishes it.** **Changed:** Design 5's re-run (same slice, same author,
the five fields matching) also finishes a start whose plan file wasn't written. `PLAN_WRITE_FAILED`
says to make it writable and run it again, and the plan's text still goes to stdout. It gets a
scenario in each set.

### `facts copy`

Found: it writes SQLite author by author, then Evolu (`factsCopy.ts:136–137`), so it isn't
atomic. But copying again finishes whatever it missed.

devalbo chose: **Note it, no change.** **Changed:** one line in Design 3: a copy is completable by
nature, because running it again finishes it.

### Approval

devalbo chose: **Approve once written in.** The design is approved once cl-albo1 has written in
every change in this file, with no other look needed.

## For cl-albo1, in short

- **Design 1, changed:** each store's set is its own project. Command and app logic goes through
  `FactStore` alone and is 100% unit-covered, which is required; each store implementation is
  100% covered too.
- **Design 2, changed:** the pair until 003a3. What comes after goes to 003a3's plan.
- **Design 3, changed:**
  - SQLite isn't all or none under `exclusive`; fixing that is the slice's first step, with a
    contract test through `exclusive`. Ask devalbo which other clanker it was discussed with.
  - Evolu: `getMutationSize` only, with bounded schemas going to 003a2.
  - `partRefusal` dropped.
  - The principle written in: a command's facts are one logical group in one batch, and a store
    that can't give all or none is a smell.
  - The pair made all or none: SQLite held open until Evolu stores, undone if Evolu refuses.
    Still declared "completable" for a failed commit after Evolu stored.
  - `facts copy` noted as completable by nature.
- **Design 3, the pair is exempt: agreed,** with a note that the optimistic-reader rule has no
  user until 003a3.
- **Design 4 and item 56's scenario, changed:** every set, the parity set included, uses the same
  pattern: store read-only, refused, nothing written, run again, finishes. The nth-fact failures,
  and the pair's failed commit, stay in the contract suite through store fault hooks.
- **Design 5, changed:** the re-run also matches the author, and it also finishes a
  `PLAN_WRITE_FAILED` start, with a scenario in each set.
- **The Interview table:** today's answers added as rows. **Done when:** brought to all of the
  above (SQLite under the lock, the pair held open, the plan-write re-run; `partRefusal` gone).
- **Approval:** approved once written in; no other look.

## What the fresh reader checked, and didn't

Checked against the code: `writeAll`'s write per fact (`signing.ts:119,141`); SQLite's write and
`exclusive` (`sqliteStore.ts:103–122`); `storeKindOf` (`storeChoice.ts:55`); `writeTo`
(`storeAccess.ts:208`); the pair's write and list (`devParityStore.ts`); `writerOver` and
`settlesBatch`; `getMutationSize` (`@evolu/common` `Evolu.d.ts:564`); the contract suite's `Fresh`,
which has no fault hook; the features as one vitest project (`vitest.config.ts:22`); the read-only
steps (`tests/integration/steps.ts:55–66`).

Not checked: Evolu's batch-in-one-transaction behaviour at runtime (taken from the notes, which
quote its docs and source); how long the Evolu set takes; formats.md's item 21.
