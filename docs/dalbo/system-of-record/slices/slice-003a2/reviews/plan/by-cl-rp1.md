# slice-003a2-format-release: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a2.

## Round 1, 2026-12-12, on the draft (uncommitted; its commit named once checkpointed): approved, with findings, another look asked

**Read:**

- `slices/slice-003a2/plan-draft.md` and `interview.md` on `records`, whole.
- In the code: `store.ts` (`factId`, `withIds`), `sqliteStore.ts` (`transactionsOn`, `writeHeld`, `exclusive`) and `signing.ts` at `slice-003a1-own-stores` (`6a36b29`); `schema.ts` (`parseStored`) and `sliceSchema.ts` (`SLICE_ID`, `SLICE_STATES`) at `main`.
- Evolu 8.30.0's `createIdFromString` (`Type.js:5233`).
- The purpose branches, and `by-hand.md`'s lines for them.

Read, not run.

**What holds:**

- **The split is right:** the facts first, which is the only store change, then the workflows, which change no store.
- **The id spec matches Evolu's code.** `createIdFromString` is SHA-256 over the string's UTF-8 bytes, the first 16 bytes, base64url, exactly as design 3 writes it. Checking it against Evolu for every fact type is the right proof.
- **Fencing Evolu and Node by lint is right.** The rule is one pattern and fails loudly.
- **JSON Schema generated from zod**, with a test that it matches its source, keeps zod the single source.
- **The migration is rehearsed on a copy, by someone other than the builder.**
- **The by-hand purpose subslices can be recorded.** Their branches are already renamed (`slice-003a1.implementation`, `.verification`), and `by-hand.md` logs the new ids with the old names.

**Why another look:** finding 1 is about when version-2 facts may enter the shared store. As drafted, the plan's own Done when would break every version-1 dalbo still reading it, the main checkout's included. Findings 2 and 3 answer msg 99's questions (1) and (2).

**Findings:**

1. **Blocking. The shared store's version-2 facts break every version-1 reader, and the plan writes them before slice-003 reaches `main`. Certain, from the code.** `main`'s `parseStored` (`schema.ts:79`) parses every row with its fact's zod schema and throws on anything it doesn't know.
   - Done when 4 records `slice-003a1.implementation` with `slice add --purpose`. Version 1's `SLICE_ID` refuses the dot, so after that, `dalbo slices` on `main` throws.
   - Done when 5 records `sliceWorkflow`. The moves after it write `ordered-not-started` and the other new states, which version 1's `SLICE_STATES` enum refuses.
   - Adding tables alone (003a2a's migration) is safe: version 1 never reads them.

   The main checkout runs dalbo from `main` (the `/dalbo` skill, step 1), and slice-003 will be a while reaching it (P20). The shared store is one per machine, so a write recorded "at the release", on slice-003a2's branch, reaches every checkout at once. Say which way it goes:
   - (a) the shared store takes the migration and every version-2 fact only once version 2 is on `main`, and the recordings in design 6 wait until then; or
   - (b) the release is rehearsed and recorded in a copy of the store used only by version-2 branches, and the real store follows at `main`; or
   - (c) version 1 is taught to skip what it can't parse. That's a change to `main`, so slice-002's.

   I'd do (a): it's what "the stores change once" already implies. Whichever is chosen, add a contract line that a store holding facts newer than the reader is refused with words that say so, not with a zod error. That's the brittleness to fix: today it fails loudly, but as a parse error nobody could read.

2. **Blocking for 003a2a's plan. The id rule as written can't hold under `exclusive`, and its reason is off. Certain, from the code.** Design 3 says a store "computes its facts' ids before it opens a transaction, since `node:sqlite` is synchronous and an await inside a held write would let other work in". But SQLite's store already awaits inside held transactions: `transacted` awaits its `body`, `exclusive` runs its whole async body inside `BEGIN IMMEDIATE`, and `writeHeld` awaits the pair's `then` inside its transaction or savepoint (`sqliteStore.ts`). And every command's write runs under `exclusive` (`signing.ts`), so the outer transaction is already open when the write computes its ids. The rule that holds, and that buys all or none, is narrower: **the ids are computed before the write's own transaction or savepoint, and there's no await between its inserts.** In code, `writeHeld` awaits `withIds(facts)` first, then `insertAll` stays synchronous. Write it so, with its real reason: the inserts must happen together, with nothing in between to fail or to let in another write on the same connection. On the ripple: `factId` is called in `signing.ts:76`, `withIds` in `sqliteStore.ts` and `evoluStore.ts`, plus 57 uses in the tests. The tests are the bulk of the change, so the implementation should count them.

3. **Not blocking. What falls between the subslices: three things. Certain for (a) and (c); (b) is a question.**
   - (a) **The state's schema in the window between a and b.** If 003a2a widens `sliceUpdate.state` to `StateName`, a free pattern, before 003a2b checks it against `workflows.json`, then `slice set --state` would take any well-formed word in that window and record it forever. Keep version 1's enum through 003a2a, and let 003a2b swap it for `StateName` read from the file. The column is text either way, so no store changes.
   - (b) **`records migrate` and the link check.** `formats.md`'s 003a row and 003a's plan ("Affects") name them. Neither 003a2 subslice takes them. Say they're 003a3's, the JSON store's, in 003a's plan.
   - (c) **The rename in 7 reaches further than `PLAN_PARTS` and the guards.** The embedded `workflows.json` names `design-contract`, and a state is named `designing-contract`. Say whether the state keeps its name, which is fine, since a state isn't a part. Otherwise 003a2b's file and 003a2a's closed set will disagree on one word.

4. **Not blocking. Done when, checkable as written? Mostly. Likely.**
   - 1 and 2 are each a closeout: fine.
   - 3 needs its proof named: which listing, and compared how. For example, every fact's type, id and author exported before and after, and the diff empty. Run by cl-rv1, with the log kept.
   - 4 and 5 depend on 1.
   - 6 is fine.
   - A line is missing for what this parent alone promises across both subslices: the fences. Today they're only a design point (9), and the subslices could each assume the other built them. Name the subslice that builds them, 003a2a by design 9, in that subslice's Done when, and have this parent's closeout tick it.

5. **Not blocking. The sniff test.**
   - (a) **Brittleness, loud but unreadable:** the version-skew failure in 1.
   - (b) **A doc smell:** the Validation's scenarios still show the template's example tag (`@START-07`), and Timings mixes the template's paragraph with this slice's own. That's fine for a parent, but say "each subslice's verification names its own" once, and drop the example.
   - (c) **Bounds:** zod's `.max()` counts UTF-16 code units, while Evolu's limit is in bytes. Each one is at most 3 bytes in UTF-8, so the margins proposed (4,000 for a `Note`) are far inside 640,000. Write the rule as "the sum of a fact's maxima, ×3, under the limit", so cl-vk7's proposals have a check.

   No other smell repeated or invited.

**Verdict on the draft: approved, with findings, another look asked.** The other look is at 1 and 2. The rest can be taken in with them, or left to the subslices' plans with a line saying so.

## Back and forth
