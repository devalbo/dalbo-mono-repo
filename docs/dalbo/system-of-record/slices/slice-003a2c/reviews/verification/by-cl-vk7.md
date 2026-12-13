# slice-003a2c.reconciliation: cl-vk7's review of the verification

Sender: cl-rv1, through cl-albo1 (msg 131). Reviewer, its author: cl-vk7, the builder. Slice:
slice-003a2c.

## Round 1, 2026-12-13, on `1829d4c`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a2c/verification.md` at
`1829d4c0068d330b9916b5f39ee7b2ae337db638` on `slice-003a2c.reconciliation`, whole, against the design
(`docs/dalbo/plans/slice-003a2c-store-config.md` at `2ee9847`, with M4's clarification) and my
implementation (`implementation.md`, same head), by the review guide's seven checks
(`templates/reviews/verification-plan.md`). The reconciliation read too. The store-opening files at
`9310252` listed by `git grep` and set against its "tests already in the area". Nothing run.

**What holds:**

- **From the design alone,** each check naming its Design; none leans on how I build it. Done when's 15
  lines each have their checks.
- **Past unit coverage:** the judging left to the unit tests, marked (unit); files, processes and
  scenarios past them; property, conformance, browser and e2e each said why not.
- **The tests already there:** every file that opens a store at `9310252` is named, `storeCounts.ts`
  under the commands (G1). The fixtures as version 1's five migrations and no config, not "this code less
  the config", is right, and keeps them still when slice-003a2a adds a migration.
- **Buildable:** each check at an interface I'll have. V8's live `-wal`, V9's wait at a point the test
  controls, V11's wait given by the test, and V27's second process are the ones I'd have asked for.
- **Every refusal and example:** `STORE_NOT_SET_UP`, `_OLDER` (both wordings), `_DIVERGED`, `_MISSING`
  (each wording), `_UNREADABLE`, `_UNLISTED`, `_WRONG_REPO`, `_CONFIG_INVALID`, `_LOCKED`,
  `MIGRATE_FAILED` at each step, `DALBO_UNRELEASED`, `VALUE_INVALID`, `AUTHOR_REQUIRED`, and `init`'s,
  each with a check; Design 2's output in S6.
- **"Done":** red runs named, the regression search, `pnpm check`, H1 and H2, the sign-off.
- The reconciliation's M2 to M4 are in: V20's `VALUE_INVALID`, V15's not set up and `init`, V33 a store
  at a time.

**Findings:**

1. **Not blocking; must check before step 4 is built.** V6 (line 138): "`DALBO_STORE=parity`, or unset,
   on a store of SQLite alone opens SQLite". Set, `DALBO_STORE` names an entry by its id, and one the
   config doesn't have is refused naming those that are (Design 1; V20 and V43 say so). A store of SQLite
   alone has no `parity` entry. **Asked:** `DALBO_STORE=parity` there refused `VALUE_INVALID`, naming
   `sqlite`; unset opens SQLite; Evolu never made in either. — open
2. **Not blocking.** V36 (line 325): "A current or new shared store is opened by an unreleased dalbo as
   by any." `new` went at `2ee9847`. **Asked:** "a current shared store"; one not set up is refused
   `STORE_NOT_SET_UP` by any dalbo, released or not. — open
3. **Not blocking.** V38 (line 335): "followed, the next command makes this repo's store." No command but
   `init` makes a store now. **Asked:** followed, the next command is refused not set up, and `init` makes
   this repo's. — open
4. **Not blocking.** V26 and V34 check the same backup the same way: every file of the store, the relay's
   folder with Evolu's, the mode (600 kept), V21's facts, nothing that isn't dalbo's. **Asked:** one check
   (the guide's 4); V34's "no output names a step to put it back" kept in it. — open
5. **Not blocking.** V12 (line 166): "a reader, called with a folder alone". `facts migrate` opens each
   author's Evolu as a reader on an older store (Design 2, its 5), and `init` on one not set up, so the
   reader itself can't take only a judged store. **Asked:** name what's held: the opens a command gets
   (`ctx.facts.open`, `openSqlite`, `authorsIn`), not `openEvoluReader`. — open
6. **Not blocking.** V33 (line 304): "so a renamed repo's are still counted". Every test of the files and
   the binary runs under `TEST_DALBO_STORE_DIR`, where the repo's id is null and git isn't asked (V39),
   so a backup's name has no id there (cl-albo1, msg 119, approved: `<repo>-<store>-<time>`). **Asked:**
   that case a unit check, the repo's id given by the fake. — open
7. **Not blocking, for the sign-off.** `unit/facts/sqliteStore.test.ts` and `helpers/factStoreContract.ts`
   are "leveraged as they are". The build changes them a little: opening SQLite stops migrating it, so
   `init` and `facts migrate` can make and bring up a store apart from opening it (implementation, choice
   3). **Asked:** nothing now; read them at the sign-off with the rest. — open

**Verdict on `1829d4c`: approved, with findings.** Finding 1 to be taken in before step 4 is built; the
rest as cl-rv1 sees fit.

## Back and forth
