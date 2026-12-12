# slice-003a1: notes for its plan

Associations recorded as they were seen ([P41](../../../../guide/practices.md)).

## Is Evolu alone all or none? Read from its source, 2026-12-12

cl-albo1, after cl-rp1's msg 10 finding 2 (devalbo: "i'd like to investigate evolu issue deeper
and see if it's a known issue and if not, contribute a bug report"). Read in `@evolu/common`
8.30.0, as installed:

- **One tick, one batch, one transaction.** Every `insert`/`update`/`upsert` made in the same
  microtask is pushed to one ordered batch and posted to the database worker as one `Mutate`
  message carrying every mutation's callback (`src/local-first/Evolu.ts`, `mutate` and
  `postMutate`). The worker applies all its changes inside one SQLite transaction
  (`src/local-first/Db.ts`, `handleMutation`, `deps.sqlite.transaction`); a failure there, such
  as a full disk, rolls the whole batch back.
- **Every callback hears the batch's outcome.** On success, each mutation's `onSuccess` runs; on a
  failure, `OnRequestFailed` names every callback id of the batch, and each `onError` runs
  (`Shared.ts`, `Evolu.ts`). So dalbo's `settlesBatch`, settling on the last upsert's callbacks,
  does hear a database failure of any upsert: cl-rp1's finding 5(b) doesn't happen for these.
- **The gap: a throw at the call site.** A mutation Evolu refuses before batching (an invalid
  `DbChange`, a column `undefined`, a change over `maxMutationSize` of 640,000 bytes, an owner
  assertion) throws at the `upsert` call, "before batching: it gets no timestamp, the database
  worker never sees it". Upserts made earlier in the same tick are already in the batch, so
  they're stored. In dalbo's `writerOver` (`evoluStore.ts`), a throw at upsert k rejects the
  write's promise, but upserts 0 to k-1 are stored: Evolu alone is not all or none then, and the
  refusal says nothing was written.
- **No dry run** (devalbo, 2026-12-12: "does evolu support dry runs of changes?"): nothing runs a
  change or a batch through the transaction and rolls it back. What there is: `getMutationSize`,
  public and documented for checking before mutating (the size throw); `DbChange`, exported from
  `@evolu/common/local-first`, but using it means building the change as `mutate` does inside,
  silently wrong when that changes, so dalbo's own schemas stand in for the shape throw; the owner
  assertions hold once, from how dalbo opens Evolu; a database failure no check can foresee, and
  the transaction makes it all or none.
- **So Evolu alone can be all or none,** if nothing throws partway: every fact checked before the
  first upsert (dalbo's own schemas, and `evolu.getMutationSize` against `maxMutationSize`), then
  the batch made in one tick. A database failure is then the batch's, whole.
- **Known upstream?** No. evoluhq/evolu's issues and discussions (searched for transaction,
  atomic, batch, maxMutationSize) have nothing on it; #756 and #777 are about a large batch's
  speed only. No `CONTRIBUTING.md` on `main`; the issue templates need signing in to see.
- **Deliberate, and tested upstream.** Evolu's own test, "rejects a mutation over maxMutationSize
  before batching it" (`src/local-first/Evolu.test.ts`), asserts it: "The mutation made before the
  rejected one is sent as usual." So it isn't a bug; the report is a question and a request.
- **Is it a bug?** No (above); a gap in what's promised: Evolu doesn't document that a tick's
  mutations are one transaction, nor what a throw does to the mutations before it in the tick (its
  comment reasons only about code after the call: "no row refers to the missing one"). A report
  would ask for both to be written down, and whether a throw should drop the tick's batch, or a
  way to make several mutations one, all or none.

## A transaction asked by the app, resolved by the store: prior art

devalbo, 2026-12-12: "i'm hoping to be able to accommodate it as a store option with that
transaction concept that comes from app, but gets resolved by store... isn't that a concept someone
else hopefully around has ideas/patterns around?" (Design 3, as amended). From cl-albo1's knowledge,
for the design to check against, not yet read for this:

- **SQL isolation levels:** the app asks for a level, a minimum; the database gives that or
  stronger (PostgreSQL runs READ UNCOMMITTED as READ COMMITTED). A request resolved by the store.
- **Declared capabilities:** `abstract-level`'s `db.supports` manifest (level-supports), JDBC's
  `DatabaseMetaData.supportsTransactions()`: a store says what it gives before it's relied on.
- **Atomic write batches:** LevelDB and RocksDB's `WriteBatch`, applied as one; Evolu's
  same-tick batch is one.
- **When a store can't:** CouchDB dropped `all_or_nothing` from bulk writes in 2.0; bulk writes
  since, as PouchDB's `bulkDocs`, give a result per document, and the caller finishes the rest:
  dalbo's "completable".
- **Grouped at the app, whatever the store:** Yjs's `transact()`, Automerge's `change()`,
  Replicache's mutators; Fowler's Unit of Work for the app's half.

So: a minimum asked, a capability declared, a per-fact report where a store can't give all or none.

## The report to Evolu: a draft for devalbo to file

Drafted by cl-albo1, 2026-12-12 (devalbo: "yes to all"), for devalbo to read and file from their own
account (`dalbo upstream`, by hand; item 69's `dalbo-upstream` skill). A question and a request, not
a bug: the behaviour is tested upstream. No CONTRIBUTING guide on `main`; the issue templates need
signing in to see, so devalbo fits it to the template there. Nothing in it about this repo or its
people beyond what's needed.

> **Title:** Are mutations made in one tick guaranteed to be one transaction? And a way to make
> several mutations all or none?
>
> **Version:** `@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1, Node 26.
>
> We write several rows together that only make sense as a set, by calling `upsert` for each in
> one tick and waiting on the last one's `onSuccess`/`onError`. Reading the source, this looks
> all-or-none for database failures: the tick's mutations go to the worker as one `Mutate`
> message, `handleMutation` applies them in one `sqlite.transaction`, and on failure
> `OnRequestFailed` runs every mutation's `onError`.
>
> The exception is a mutation refused at the call site (an invalid `DbChange`, or one over
> `maxMutationSize`): it throws before batching, and the mutations made earlier in the same tick
> are still saved. Your test "rejects a mutation over maxMutationSize before batching it" asserts
> exactly that ("The mutation made before the rejected one is sent as usual"), so we understand it's
> intended. For a caller writing a set, though, it means a throw partway leaves part of the set
> saved.
>
> Two questions:
>
> 1. Is "mutations made in one tick are written in one transaction, and a database failure fails
>    them all" a guarantee we can rely on? If so, could it be documented (on `Mutation` or
>    `MutationOptions`)? We rely on it today only from reading the code.
> 2. For writing a set all or none, is checking every change first (`getMutationSize` against
>    `maxMutationSize`, and our own validation) and then making the mutations in one tick the
>    intended pattern? `DbChange` is exported, but checking a change with it means building the
>    change as `mutate` does internally, which we'd rather not depend on. Would you consider an
>    API for it: a way to check a mutation without making it (a dry run, beyond its size), or a
>    batch that's dropped whole when one of its mutations throws?
>
> Happy to send a PR for the docs if (1) is a guarantee.

**To file:** at github.com/evoluhq/evolu, a new issue (or a discussion, if the templates point
questions there), signed in as devalbo. Then its link recorded here and in the plan's story (P41).
