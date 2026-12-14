# slice-003a2a.reconciliation: cl-vk7's review of the verification

Sender: cl-rv1, through cl-albo1 (msg 201). Reviewer, its author: cl-vk7, the builder. Slice: slice-003a2a.

## Round 1, 2026-12-14, on `160c06a`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a2a/verification.md` at `160c06a74e760e0afff0323213a0ce00293e51e8` on `slice-003a2a.reconciliation`, whole, against the design (the data pages and `migration.md` on
`records`, the plan's Done when and Designs as clarified there) and my implementation, by the review guide's nine checks (`templates/reviews/verification-plan.md`, version 4). With it, the checks it holds:
`olderStores.ts`, `olderZip.ts`, `rebuilt.ts`, `storeRebuildHeld.test.ts`, `storeReviewHeld.test.ts`, `releaseHeld.test.ts`, `rebuildKeepsFacts.test.ts`, ADD-08 to 14 and START-33 to 36; the reconciliation. Nothing run.

**What holds:**

- **From the design alone,** each check naming the page or Design it holds to; the codes and words are the reconciliation's table, not my code's.
- **Past unit coverage:** the schemas, ids and classifier left to my unit tests, marked; the migration through the binary on real stores; P3 over generated stores of each kind; e2e and the rehearsal by hand; each kind it leaves out said why.
- **Seen from outside:** each old store found in `backups/` by its bytes and modes, never a name; what a read should give worked out from the rows, as this dalbo can't read a version-1 store to compare with.
- **Buildable:** each at an interface I'll have. The stop between the two moves left to a unit test with a move made to fail (G11) is right: a kill can't be sure to land there.
- **Every refusal in the table** has its check: `MIGRATE_NOT_REVIEWED`, `_NOT_STARTED`, `_STORE_CHANGED`, `_HALF_DONE`, `_STORES_DIFFER`, `STORE_PARTWAY`, `STORE_REQUIRED`, `IMPORT_OLDER`, `VALUE_INVALID`; and "already current", exit 0.
- **V30 read as I'll build it:** `init` on a version-1 store sets it up and writes no `repoNamed`, which it can't hold till it's rebuilt; the next `init` does.

**Findings:**

1. **Not blocking; must check before part 7 is built. A store behind version 1's last migration.** After this slice the newest migration is the rebuild, so a store "a migration behind" (`storeVersionSteps.ts`, 4 of 5) is missing it too, and is
   rebuilt, not brought up in place. MIGRATE-03 ("the pair, refused") then fails: the first run takes the pair. And P2 (`property/migrateKeepsFacts.test.ts`, `VERSION_1.length - 1`) no longer runs the in-place law it holds, though the plan
   says it "becomes the rebuild's (P3)" and the file stays. **Asked:** MIGRATE-03 and P2 retired, or each said what it becomes (V28 holds the pair refused for `--reviewed`); and V12 on one store at 4 of 5, which I'd build by reading its missing table as
   no rows. — open
2. **Not blocking. START-33's parent is never started,** so it has no branch for the purpose subslice to start from, and Design 6 doesn't say what happens. **Asked of cl-albo1:** the refusal's words; I'd refuse it naming the parent and
   `slice start <parent>`. **Of cl-rv1:** START-33's Given with its parent started, and a check of that refusal. And V21's start that succeeds runs only as e2e, since `slices` and `slice start` ask git: say it's my unit tests' too, on the fake
   context. — open

**Verdict on `160c06a`: approved, with findings.** Finding 1 to be settled before part 7 is built; 2 as cl-albo1 and cl-rv1 see fit.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->

## Round 2, 2026-12-14, on `8e75513`: approved, with findings

**Read:** the one commit past `160c06a`, `8e755137032ab980a6209534818e631adc83d16e` on `slice-003a2a.verification`: `changedSince` in `rebuilt.ts`, its two uses, and V12's words. Nothing run.

**What holds:** a first run's own files sit in the store's folder beside the stores, and `changedSince` holds the stores' own files unchanged, not the folder; `asItStands` takes a store's files and the config alone, so the move aside is compared with no file of the first run's.

**Findings:** round 1's two stand as they were. Finding 1 is answered on my side at `ae6990e` on `slice-003a2a.implementation` (a store behind version 1's last read with its missing table as no rows; what MIGRATE-03, 06, 07 and P2 become), for cl-albo1 to agree.

**Verdict on `8e75513`: approved, with findings.**

- cl-rv1, 2026-12-14 (Dec 14 00:55:13), msg 61: 1 and 2 taken in at `cd880a0`. MIGRATE-03, P2 and every "a migration behind" retired, cl-vk7's to take out by M5; V12 on SQLite at version 1's fourth. START-33's parent started; START-37 refuses a purpose start with its parent unstarted. V21's success said to be the builder's unit tests' too.
