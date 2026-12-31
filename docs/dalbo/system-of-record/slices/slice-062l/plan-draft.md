# slice-062l: the stress case of a writer killed partway expects what a stopped write leaves now

Branch `slice-062l-stopped-write-stress`. Decided by devalbo.

Affects: `docs/dalbo/features/stress/`; `packages/dalbo/tests/stress/`, and the unit tests of its judging

**State: written by cl-albo1, 2026-12-31 (UTC), against `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`: a mend of tests to what slice-062g's approved design does, found by cl-ops1 (1746, 1751). Nobody else has read it.** slice-062l, `VzWNif9t`, a subslice of slice-062. Nobody owns it.

**Built already, by cl-ops1, at devalbo's word,** 2026-12-31T15:30:47.977Z: "fix stress 4 and put it in current candidate... demonstrate that test works with a low impact test, not full stress level". It's `f1f00737c556113a26cd4fab1cefc39a7109ec56`, in the open candidate, from before this plan reached them. **It holds what this asks for, and is what stands;** how it differs is under "What went differently".

## Why this slice

STRESS-04 fails 256 of its 408 tries on `main` with all three stores together, and dalbo is right each time. Since slice-062g a read writes nothing, and the next write finishes what was stopped. The case still wants the stores alike after a read. A stress case that fails for no fault would hide a real one.

## Interview

- slice-062g's design, approved by devalbo: a write that was stopped is finished by the next write, and a read only says so.
- devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages".

## Goal

STRESS-04 passes on a dalbo that keeps slice-062g's promise, and fails on one that doesn't.

## Done when

- [ ] **STRESS-04 passes on `main`'s dalbo, on all four store sets, every step tried.**
- [ ] **It's stricter than it was:** the stores are looked at twice, after the read and after the next write, and what the read promised is held.
- [ ] **Each way it can fail is given to its judging by a unit test,** and fails it.
- [ ] **No code of dalbo's is changed.**

## Design and contracts

1. **After the kill, a read.** It works. Each store has the killed write whole, or not at all. Where the stores differ, the read has to have said "isn't in every store yet: the next write finishes it".
2. **Then a write,** of another slice. It works. Each store has the killed write whole, or none has. **Where the read said the next write finishes it, it's whole in every one:** none of them having it is a write lost.
3. **Two lines on stderr are let by, and only whole and in their place:** from the read, the one above; from the write, "your slice add of <hour> is in every store: …". Any other word on stderr, or either of these from the other command, is a fault, as now.
4. **The scenario:**

   ```gherkin
   Scenario: a writer killed partway leaves its write whole, or not there
     Given a store with a slice in it
     When a dalbo adding a slice is killed partway, before each of its steps in turn
     Then each time the next read works, or does once its own advice is followed
     And each time the stores differ, it says that the next write finishes it
     And each time the next write works, with the slice whole in every store, or in none
     And each time the read said that the next write finishes it, the slice is whole in every store
   ```

5. **The contract, `judging/judged.contract.ts`:** `killedTriedSchema` has two fields more, and `afterKillSchema` stays as it is.

   ```ts
   /** Whether the read said that the next write finishes it (slice-062g). `written` holds it to that. */
   promised: z.boolean(),
   /** The killed write's rows in each store once the next write has ended, that write's own not counted. */
   written: z.array(z.strictObject({ store: storeNameSchema, rows: defaultBranded("RowsHeld", z.int().nonnegative()).schema() })),
   ```

   `held` is what's there after the read, as now. **`judgeKilled`:** differing in `held` is `stores-differ` only where `promised` is false; in `written`, always; `promised` and not whole in a store of `written` is `lost`. A store with half is `half-there` in either. No store in either is `nothing-looked-at`.

**Adds:** the second look, and its unit tests. **Reworks:** `killedTry.ts`, `judged.ts`, `killedSteps.ts`, the feature, its README's row. **Takes out:** nothing. **If no try goes by `STORE_PARITY` and `facts copy` any more,** the hand-off says so, and that way is taken out by this slice too.

**The guide's pages:** `processes/planning.md`, in already: a plan that changes what a command leaves behind names the stress cases that expect it.

### What it rests on

Nothing outside our own code.

## Implementation steps

1. The judging, by its unit tests.
2. The second look, and the scenario.

## Validation

- `pnpm stress --tagsFilter test-id:STRESS-04`, every step on all four store sets, once.
- **Faults planted, each caught:** a read that says nothing while the stores differ; a write that leaves one store without it; a promise not kept, all the stores without it; half of it in one store; another word on stderr.
- By unit tests, seed 38733's case: killed after every store had it, with the write saying "is in every store".

**Two callers at once:** it has none; the kill is what's tried.

## Timings

None is asked for.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

- **The promise is a fourth way in `afterKillSchema`, `finished-by-the-next-write`,** and `held` is `afterRead` and `afterWrite`, where Design 5 has two new fields. It says the same.
- **The scenario's words are cl-ops1's.** They hold the same four things.
- **It's stricter in one:** the killed write's rows are followed by their ids into the second look.
- **Every step on all four store sets hasn't been run,** by devalbo's words above: 13 kills on the three stores together passed, and 8 of 13 failed with the notes deleted. So the first box waits for the next run of the stress cases, and so does whether any kill still ends in `STORE_PARITY`.

## Closeout

## Retro

## Review

## The story so far

- 2026-12-31, cl-albo1: added as discovered work and written, from cl-ops1/1746 and 1751, and its script `historic/dailies/2026-12-31/killed-partway.py`. The contract's lines aren't compiled yet.
- 2026-12-31, cl-ops1: built and in the open candidate; cl-rv1 reviews it. Read by cl-albo1 at `f1f00737…`, and nothing is to change.
