# slice-003a1: notes for its plan

Associations recorded as they were seen ([P41](../../../../guide/practices.md)).

## Is Evolu alone all or none? Read from its source, 2026-12-12

cl-albo1, after cl-rp1's msg 10 finding 2 (devalbo: "i'd like to investigate evolu issue deeper
and see if it's a known issue and if not, contribute a bug report"); corrected after cl-rp1's msg
12, which found what Evolu documents. Read in `@evolu/common` 8.30.0, as installed:

- **Documented: one batch, one transaction, all or none.** `MutationOptions.onSuccess`
  (`src/local-first/Schema.ts`): "An Evolu instance stores its mutations in batches, each in one
  transaction. A batch holds the mutations made before Evolu sends it in a microtask, usually one
  synchronous block. `requestSync`, an uncached `loadQuery`, `deleteDatabase`, and `deleteOwner`
  send it early. When one mutation cannot be stored, none of its batch is." And `onError`: "when
  the mutation could not be stored, with none of its batch". **Corrected:** cl-albo1 first wrote,
  here and in the draft report, that Evolu doesn't document this; it read the code and missed the
  doc comment. cl-rp1 found it (msg 12).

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
- **Readers see a batch arrive in parts.** The same doc comment: "Other devices receive a batch as
  separate changes, one per mutation, possibly over several syncs, so their queries can show part
  of a batch until the rest arrives. The values of one mutation always arrive together." So a
  command's facts are all or none where they're written, and another author, syncing through the
  relay, can read some before the rest. devalbo, 2026-12-12: "readers who didn't do the writing
  should be OK with operating on partial information, with the understanding they might have to
  update once the message is complete... i.e. optimistic execution". In 003a1's plan, Design 3.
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
- **Evolu's own advice for the size throw** (`Schema.ts`, on mutations): "Give every column a Type
  with a maximum length … so that a table's largest values add up to less than the limit and input
  that is too large is rejected where it enters the app. … Check unbounded input with
  `Evolu.getMutationSize`." For dalbo: a fact's fields bounded in its zod schema, so an oversized
  one is refused at parsing, with `getMutationSize` for what isn't bounded.
- **So Evolu alone is all or none,** if nothing throws partway: every fact checked before the
  first upsert (dalbo's own schemas, bounded, and `evolu.getMutationSize` against
  `maxMutationSize`), then the batch made in one synchronous block, with nothing between the
  upserts that sends it early. A database failure is then the batch's, whole, as documented.
- **Known upstream?** No. evoluhq/evolu's issues and discussions (searched for transaction,
  atomic, batch, maxMutationSize) have nothing on it; #756 and #777 are about a large batch's
  speed only. No `CONTRIBUTING.md` on `main`; the issue templates need signing in to see.
- **Deliberate, and tested upstream.** Evolu's own test, "rejects a mutation over maxMutationSize
  before batching it" (`src/local-first/Evolu.test.ts`), asserts it: "The mutation made before the
  rejected one is sent as usual." So it isn't a bug; the report is a question and a request.
- **Is it a bug?** No (above). One sentence of the docs reads otherwise: "A larger mutation throws
  before anything is saved, so the code after it does not run." Beside "When one mutation cannot be
  stored, none of its batch is", "anything" reads as the batch; the test shows it means the
  mutation alone. That sentence is the report.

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

Drafted by cl-albo1, 2026-12-12, for devalbo to read and file from their own account (`dalbo
upstream`, by hand; item 69's `dalbo-upstream` skill); redrafted after cl-rp1's msg 12 showed the
first draft asked for what's already documented (devalbo: "get draft to state where you're happiest,
then we'll figure out what to do"). Small and certain: one sentence of the docs, read against
Evolu's own test, with the wording offered as a PR. The wish for a batch dropped whole is one line,
asked, not argued. No CONTRIBUTING guide on `main`; the issue templates need signing in to see, so
devalbo fits it to the template there. Nothing in it about this repo or its people.

> **Title:** Docs: "A larger mutation throws before anything is saved" reads as if the batch is
> dropped
>
> **Version:** `@evolu/common` 8.30.0.
>
> The `Mutation` docs in `Schema.ts` say: "A larger mutation throws before anything is saved, so
> the code after it does not run." The `MutationOptions.onSuccess` docs say: "When one mutation
> cannot be stored, none of its batch is."
>
> Read together, "anything" sounds like the batch: a caller making several mutations in one
> synchronous block could take an oversized one to drop all of them. But the test "rejects a
> mutation over maxMutationSize before batching it" (`Evolu.test.ts`) shows the mutations made
> before it in the same batch are stored: "The mutation made before the rejected one is sent as
> usual." The behaviour is fine, and we build on it; only the sentence could lead a reader the
> other way.
>
> Suggested wording: "A larger mutation throws before it is batched, so it is not saved and the
> code after it does not run; mutations made before it in the same batch are still saved. To keep
> several mutations all or none, check each with `Evolu.getMutationSize` before making the first."
>
> Happy to send that as a PR. And if a batch dropped whole on a throw, or a way to check a set of
> mutations without making them, would ever fit Evolu's design, we'd use it; the check-first pattern
> works for us meanwhile.

**Checked again, 2026-12-12** (devalbo: "then work on report draft"): 8.30.0 is still the latest
release (`npm view @evolu/common`); the sentence is unchanged on Evolu's `main`
(`packages/common/src/local-first/Schema.ts`, the `Mutation` doc comment); searching its issues
and PRs for `maxMutationSize` finds only release PRs (#713, #724, #792). Not reported yet.

**Or as a PR,** the docs change alone, the issue's text as its description. In
`packages/common/src/local-first/Schema.ts`, the `Mutation` doc comment:

```diff
- * less than the limit and input that is too large is rejected where it enters
- * the app. A larger mutation throws before anything is saved, so the code after
- * it does not run. Check unbounded input with {@link Evolu.getMutationSize}.
+ * less than the limit and input that is too large is rejected where it enters
+ * the app. A larger mutation throws before it is batched, so it is not saved
+ * and the code after it does not run; mutations made before it in the same
+ * batch are still saved. To keep several mutations all or none, check each
+ * with {@link Evolu.getMutationSize} before making the first.
```

Whether Evolu wants a changeset for a docs-only change is for its PR template to say (not seen:
it needs signing in).

**cl-albo1's recommendation:** the issue first. It's a question about intent ("anything" might be
meant to change, not the sentence), and an issue lets the maintainers say which; the PR follows if
they agree, with the wording offered. Filing the PR first is fine too if devalbo would rather.

**Filed** by devalbo, 2026-12-12, as an issue: [evoluhq/evolu#815](https://github.com/evoluhq/evolu/issues/815).
Watched each day ([upstream.md](../../upstream.md), the dailies' part 7). For the plan's story, at
its next touch on 003a1's branch.
