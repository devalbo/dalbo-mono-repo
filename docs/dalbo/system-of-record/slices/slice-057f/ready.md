# slice-057f: ready to be built

By cl-rp1, 2026-12-30 (UTC), before its start, from the plan at `856d79ed6b3c12b8bc3f20dd575d1c7eceaaf693`. Counted again on its own branch as it's begun (Design 5).

- **It's smaller than the plan's counts of 2026-12-28:** the list below has today's. Of its files with a find, slice-062h changes seven, of 84, so nearly all can be cleaned as they stand.
- **`store-combined` has none at all** by these three lists. slice-062h adds some 500 lines of source to it, so it's looked at again with that in.
- **Order:** the plan's steps; in each package the files marked `62h` last.
- **To read by hand before a line is changed, by Design 7:** the three `no-await-in-condition` and what's near a lock: `store-json`'s `jsonStore.ts`, `pagesShared.ts`, `pagesWritten.ts`; `store-sqlite`'s `transactions.ts`, `sqliteFile.ts`; `store-evolu`'s `syncing/`.
- **Likely left and named, by Design 2:** most of `no-throw`, as another way to say that something failed is a design.

## Each find, by file

Counted at slice-049c joined to the candidate at `2b9939a05`: 55 smells, 20 plain types, 179 of the lint's design rules, but Design 4's (266, left). **`62h`: slice-062h changes that file, by its head `6322f5b4d`; it's cleaned last.**

### `store-sqlite`

- `shared-test/sqliteFaults.ts`: string 1
- `shared-test/sqliteIn.ts`: string 1
- `src/given.ts`: unknown 3, max-params :27, max-params :34, max-params :40
- `src/keeping/held.ts`: no-throw :25
- `src/keeping/made.ts` **62h**: custom-error-definition :27, max-params :62, catch-error-name :79, no-throw :53
- `src/reason.ts`: hand-narrowing 1, unknown 1
- `src/sqliteFile.ts`: let 1, unknown 1, max-params :126, catch-error-name :135, max-params :150, max-params :169, no-throw :76, no-throw :142
- `src/sqliteStore.ts`: untyped-argument 1, max-params :116, max-lines-per-function :116, readonly-fields :93, no-capitalised-function :89
- `src/sqliteWrites.ts`: loose-shape 1, max-params :38, max-params :90, readonly-fields :71, no-throw :79, readonly-fields :92
- `src/tables/columns.ts`: number 1
- `src/tables/sqliteTables.ts`: max-lines :255, no-nested-ternary :60, no-nested-ternary :62, no-nested-ternary :64, no-nested-ternary :74, no-nested-ternary :76, explicit-module-boundary-types :83, consistent-indexed-object-style :105
- `src/transactions.ts`: as-const 1, catch-error-name :70, no-throw :72
- `tests/unit/kinds.test.ts`: require-hook :16
- `tests/unit/ownFile.test.ts`: dot-notation :34
- `tests/unit/sharedStore.test.ts`: require-hook :4
- `tests/unit/sqliteFile.test.ts`: ts-suppression 1, max-dependencies :11, expect-expect :80
- `tests/unit/sqliteStore.test.ts`: dot-notation :69

### `store-json`

- `shared-test/jsonStores.ts`: let 1, mutable 1, max-lines-per-function :87, readonly-fields :63, no-capitalised-function :85
- `shared-test/memoryFileOps.ts`: let 2, number 5, string 9, custom-error-definition :11, custom-error-definition :12, max-lines-per-function :33, calls-nest-three-deep :57, no-throw :87, no-throw :90
- `shared-test/rendering.ts`: let 1, max-dependencies :11, explicit-module-boundary-types :63, explicit-module-boundary-types :63, explicit-module-boundary-types :39, explicit-module-boundary-types :67
- `src/journal.ts`: loose-shape 1, unknown 1, number 1, string 2, no-plain-schema-leaf :20, no-plain-schema-leaf :23
- `src/jsonRead.ts` **62h**: unknown 1, max-params :88, max-params :182, nullable-said-in-docblock :47, no-throw :118, no-throw :122
- `src/jsonStore.ts`: unknown 1, max-lines :276, max-dependencies :30, max-params :229, max-lines-per-function :229, no-await-in-condition :147, no-throw :163, no-capitalised-function :88
- `src/keeping/rowsAsWritten.ts`: no-throw :30, no-throw :51
- `src/logs.ts`: hand-narrowing 1, loose-shape 1, unknown 4, nullable-said-in-docblock :64, no-unnamed-return-shape :72, no-unnamed-return-shape :72
- `src/pages/pagesAfter.ts`: untyped-argument 1, custom-error-definition :32
- `src/pages/pagesShared.ts`: let 5, max-statements :113, no-continue :78, max-lines-per-function :113, prefer-destructuring :123, no-await-in-condition :191
- `src/pages/pagesWritten.ts`: unknown 1, no-await-in-condition :142
- `src/pages/sharing.ts`: nullable-said-in-docblock :28
- `src/pages/staleNames.ts`: unknown 1
- `src/pages/storePages.ts`: let 1
- `src/reading/logsRead.ts`: let 1, max-params :81
- `src/writing/jsonWrite.ts`: loose-shape 3, unknown 1, prefer-ternary :52, max-params :61, max-params :82, catch-error-name :96, explicit-module-boundary-types :120, max-params :115, no-throw :100
- `tests/helpers/madeUp.ts`: dot-notation :72, dot-notation :74, dot-notation :77, dot-notation :77, dot-notation :80, dot-notation :81, dot-notation :81, dot-notation :82, dot-notation :82, dot-notation :89, dot-notation :89
- `tests/unit/jsonStore.test.ts`: require-hook :7
- `tests/unit/keeping/jsonRewrite.test.ts`: dot-notation :45
- `tests/unit/sharedStore.test.ts`: require-hook :4

### `store-evolu`

- `src/evoluReader.ts`: let 1, stray-re-export 1, unknown 1, no-nested-ternary :46, no-nested-ternary :48
- `src/evoluStore.ts`: max-lines-per-function :49
- `src/evoluTables.ts`: loose-shape 1, unknown 2, consistent-indexed-object-style :83, no-plain-schema-leaf :47, no-plain-schema-leaf :53
- `src/evoluWriter.ts` **62h**: max-params :29, max-params :96, max-lines-per-function :96, max-params :137, no-throw :87
- `src/faults/settles.ts`: max-params :16
- `src/faults/thrownFrom.ts`: no-throw :67
- `src/node/app.ts`: explicit-module-boundary-types :44, explicit-module-boundary-types :75, explicit-module-boundary-types :58, max-params :53, explicit-module-boundary-types :79, no-unnamed-return-shape :23, no-throw :40
- `src/node/evoluNode.ts`: explicit-module-boundary-types :42, max-lines-per-function :66
- `src/node/evoluRelay.ts`: no-unassigned-import :13, calls-nest-three-deep :30
- `src/node/madeWhole.ts` **62h**: prefer-named-capture-group :27, prefer-named-capture-group :27, max-params :61, no-throw :46
- `src/syncing/groupSynced.ts`: max-params :21, max-params :36, no-throw :106
- `src/syncing/waitFor.ts`: max-params :23
- `tests/unit/evoluStore.test.ts`: require-hook :18
- `tests/unit/sharedStore.test.ts`: require-hook :4

### `store-combined`

### `store-tests`

- `tests/helpers/otherDalbo.ts`: explicit-module-boundary-types :6
- `tests/integration/kindsStores.test.ts`: require-hook :20
- `tests/integration/shared-store/allThree.test.ts`: require-hook :4
- `tests/integration/shared-store/evolu.test.ts`: require-hook :4
- `tests/integration/shared-store/evoluAndJsonlFs.test.ts`: require-hook :4
- `tests/integration/shared-store/jsonlFs.test.ts`: require-hook :4
- `tests/integration/shared-store/sqlite.test.ts`: require-hook :4
- `tests/integration/shared-store/sqliteAndEvolu.test.ts`: require-hook :4
- `tests/integration/shared-store/sqliteAndJsonlFs.test.ts`: require-hook :4

### `facts`

- `shared-test/heldInMemory.ts`: no-throw :78, no-throw :91
- `shared-test/helperProcess.ts`: no-child-process :1
- `shared-test/memoryStore.ts`: max-params :152, no-throw :70, no-throw :137
- `shared-test/rows/idOf.ts` **62h**: loose-shape 1
- `shared-test/shared-store/cases.ts`: no-throw :66
- `shared-test/shared-store/contract/writes.ts`: no-throw :182
- `shared-test/shared-store/otherProcess.ts`: no-child-process :1, no-throw :36, no-throw :64
- `src/basics/lockTiming.ts`: max-params :45
- `src/basics/oldRows.ts`: unknown 1
- `src/basics/textMost.ts`: no-plain-schema-leaf :12, no-throw :21
- `src/factId.ts` **62h**: hand-narrowing 1, unknown 1
- `src/fieldKinds.ts`: hand-narrowing 1
- `src/index.ts` **62h**: max-lines :254
- `src/labelRules.ts`: custom-error-definition :26, max-params :136, no-throw :82
- `src/repoLists/repoLists.ts`: custom-error-definition :79, custom-error-definition :83, max-params :83
- `src/schema.ts`: unknown 1, inferred-readonly :37, inferred-readonly :87
- `src/stores/commitFailed.ts`: unknown 1, custom-error-definition :8
- `src/stores/lockHeld.ts`: max-params :95
- `src/stores/shortHolds.ts`: max-params :64
- `src/stores/store.ts`: no-throw :66, no-throw :86, no-throw :106
- `src/stores/storeLocked.ts`: custom-error-definition :19, custom-error-definition :25, no-throw :38
- `src/stores/storeWriteError.ts`: unknown 2
- `tests/unit/memory/memoryStore.test.ts`: require-hook :5
- `tests/unit/memory/sharedStore.test.ts`: require-hook :4
