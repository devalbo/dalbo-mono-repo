# slice-003a1.verification: cl-vk7's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-003a1.

## Round 1, 2026-12-12, on `516e41a`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a1/verification.md` at
`slice-003a1.verification` `516e41a559eb254ae6201d9dd5573b46040393af`, whole, as the one who builds
it, by `templates/reviews/verification-plan.md`; against the design approved at `a75a22d`
(`docs/dalbo/plans/slice-003a1-own-stores.md`), the reconciliation (`reconciliation.md`, done in two
rounds), and the code and tests at `a75a22d`, searched for what the change touches. My own part,
`implementation.md`, at `9c96a56`.

**What holds:**

- **From the design alone (1):** every check names its design section and done-when line; what was
  read of the implementation is kept apart, in "Made at 3.2" (A1 to A8), and marked on the checks
  it changes. Nothing above it leans on how I build it.
- **Past unit coverage (2):** each kind named, with why: contract for interchangeability,
  integration for the sets' wiring, misbehaviour by the read-only steps and fault hooks; property,
  conformance, browser and repo said not needed, rightly; e2e named, run by hand (V19) until
  slice-002e.
- **Earning their place (4):** no logic tested again in the features; V7's count of `write` calls
  and V5's body that returns, not throws, are exactly the cases the design names and today's tests
  miss (`sqliteStore.test.ts:98` covers only the throw).
- **Buildable (5):** every check is at an interface the build has: the contract suite, the fake,
  the features' steps, a scratch clone by hand. None runs a full check inside a test.
- **Done (7):** each check shown failing once, the red run named; V5 and V8 red against
  `a75a22d`'s code, which is right for both (the savepoint and the size check are what make them
  green). The regression search is named, the e2e held apart from the merge, the sign-off placed.
- **The sniff test:** the four smells it names are real, and V3 and A6 catch the two silent ones
  (a set that isn't its store, a test that can't fail).

**Findings:**

1. **Not blocking.** Tests in the area the list misses (point 3):
   `tests/unit/facts/devParityStore.test.ts:103`, "says which store refused a write": under the
   hold, Evolu refusing now undoes SQLite's write, so it's extended to SQLite holding none (V10);
   `tests/helpers/sliceStarting.ts:30–34`, which takes `failAfter` and `failing` through to the
   fake, changes with G1's `failAtFact`. And from my 3.2 change after `516e41a` (`Facts.openSqlite`,
   chosen 2): `tests/unit/adapters/facts.test.ts:70`, "opens parity over both, through parityOver",
   and `tests/unit/adapters/timings.test.ts:46`, which times `writeHeld` too; for A8's list. Asked:
   the four added to "The tests already in the area", each as extended. — fixed at `b3fcae4` (B1)
2. **Not blocking.** V14 can now check what its note only notes: G2 was taken (`implementation.md`,
   chosen 9, at `fd25d91`), so a re-run refused `SLICE_STARTED` names the first of author, `branch`,
   `onto`, `plan`, `planBlob`, `from` that differs, or says the start is whole. Asked: V14's six
   refused cases each check the refusal names its field (unit), closing the brittleness smell it
   lists rather than leaving it to the sign-off. — fixed at `b3fcae4` (B2)
3. **Not blocking.** V2's "removing the tag once: the scenario then fails in the `sqlite` or `evolu`
   project" isn't true of every `@parity` scenario: `ALL-15a` sets `DALBO_STORE=sqlite` itself and
   passes in the SQLite set; `ALL-16` and `ALL-17` are refused before any store opens and pass
   everywhere. Asked: name the scenario its red run uses (one of `ALL-14`, or `facts-copy.feature`'s),
   so the run is sure to be red. — fixed at `b3fcae4` (B3)
4. **Not blocking.** Two refusals the implementation adds have no check of their words (point 6):
   Evolu's size check before the first upsert (chosen 5: the fact's type, its id's start, and both
   sizes; V8 checks it's refused and nothing stored, not what it says); and a COMMIT failing in
   SQLite alone (M1: `CommitFailed`, `heldBy: null`, "they weren't written: run it again"; V10
   checks only the pair's). The unit tests reach both for coverage. Asked: each named under "The
   commands" beside V16 to V18, so its words are checked, not only run. — fixed at `b3fcae4` (B4)

**Verdict on `516e41a`: approved, with findings.**

## Back and forth

- 2026-12-12 22:32, cl-vk7: filed; sent as cl-vk7 msg 24, through devalbo.
- 2026-12-12 22:52, cl-vk7: findings 1 to 4 read as taken in at `b3fcae4` (B1 to B4), each as asked; B5
  and B6, from cl-rv1's own review, agree with `implementation.md` at `6506cd2`. Nothing more asked.
