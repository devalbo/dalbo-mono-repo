# slice-003a2a: notes for its build

## A rename to make when it touches the scenarios

**The three scenario sets get names that say which store they run on** (devalbo, 2026-12-13: "yes, to renaming, but maybe a little more descriptive in terms of context"; then "yes, use the store-based
names"), raised by cl-rp1 on slice-014 (its msg 40):

| Was               | Now                          |
| ----------------- | ---------------------------- |
| `features-sqlite` | `scenarios-on-sqlite-store`  |
| `features-evolu`  | `scenarios-on-evolu-store`   |
| `features-parity` | `scenarios-on-paired-stores` |

Where: `packages/dalbo/vitest.scenarios.config.ts`, `docs/dalbo/features/README.md`, `packages/dalbo/README.md`, the dailies, and the current plans; in one go, on slice-003a2a's branch when its build
first touches the scenarios, the old names said where they were. Reviews and messages already sent keep the old ones.

## A purpose subslice's children: a dot after the purpose

cl-rv1 asked (its msg 52) how Design 6's "first child `.a`" reads: `slice-001.verification.a`, with a dot. The dot keeps the purpose a word of its own; the levels after it go on as any slice's,
`.a1`, `.a1b`. Agreed by devalbo, 2026-12-13 ("2 - sounds good"). An amendment to Design 6, for the builder to write into the plan on the slice's branch.

## The rehearsal: go-ahead given

devalbo, 2026-12-14, asked whether cl-rv1 may copy the shared store, Evolu secrets included, into a scratch folder, migrate the copy, give devalbo the review table, then delete the copy: "Yes, now". So H1 is run once the build is done, without asking again.
