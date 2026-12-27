# Tests, by kind

**Kept as it stood at the 2026-12-26 daily, and no longer written.** The list is [`dailies/tests/tests.json`](dailies/tests/tests.json), written by `pnpm tests:kept` at each landing since slice-047f.

Every integration, e2e and property test on `main`, by name, and each kind's count, a row a daily
([the dailies](../../guide/processes/dailies.md), part 12). Started by cl-ops1 at the 2026-12-13
daily (cl-albo1 msg 141). By hand until `dalbo tests` (backlog item 79): counted from a vitest run's
JSON report at `main`'s head, since `vitest list` finds no tests in a contract suite's file.

The kinds: **unit**, `packages/*/tests/unit/` (and `packages/brands/tests/`, which has no `unit/`
folder: its tests call its functions directly, so counted as unit); **integration**,
`tests/integration/`, and each feature scenario not tagged `@e2e`, once, not once a set;
**e2e**, a scenario tagged `@e2e` (skipped by `pnpm check` until slice-002e); **property**,
`tests/property/`.

## Counts

| Daily      | `main`    | Unit | Integration | E2e | Property | All  |
| ---------- | --------- | ---- | ----------- | --- | -------- | ---- |
| 2026-12-13 | `985df99` | 354  | 93          | 23  | 0        | 470  |
| 2026-12-14 | `e9bb5ea` | 1073 | 211         | 28  | 10       | 1322 |
| 2026-12-15 | `e0763d2` | 1362 | 236         | 28  | 12       | 1638 |
| 2026-12-16 | `93f9ebc` | 1545 | 249         | 28  | 54       | 1876 |
| 2026-12-17 | `969801a` | 1575 | 250         | 28  | 54       | 1907 |
| 2026-12-20 | `8676f09` | 1650 | 335         | 28  | 54       | 2067 |
| 2026-12-21 | `197d35f` | 1829 | 425         | 28  | 58       | 2340 |
| 2026-12-22 | `c7c8363` | 2451 | 724         | 28  | 85       | 3288 |
| 2026-12-23 | `415819e` | 2800 | 962         | 28  | 85       | 3875 |
| 2026-12-24 | `3912aa0` | 3633 | 1011        | 28  | 89       | 4761 |
| 2026-12-26 | `09ad20c` | 4848 | 1132        | 28  | 97       | 6105 |

Unit: dalbo 299, brands 55. Integration: `bin.test.ts` 7, scenarios 86. The first count, so every
test is new since the last daily (2026-12-12 counted no kinds; dalbo had 142 tests on `main` then).

2026-12-14: unit dalbo 1002 (1001 passed, 1 expected fail), brands 55, vitest-preset 16 (new on `main` since slice-014); integration 78 tests under `tests/integration/` and 133 scenarios; counted from `candidate-ops1-13`'s reports at `e9bb5ea` (`.check/numbers/<kind>-tests.json`), each scenario once by name, an outline by its name, as the first count. Since the last: 144 integration, 5 e2e and 10 property tests by name new, 26 names gone or renamed (most given a tag, `@parity` or `@fails`, or reworded); unit +719.

2026-12-15: unit dalbo 1291 (1290 passed, 1 expected fail), brands 55, vitest-preset 16; integration 99 tests under `tests/integration/` and 137 scenarios; counted from `candidate-ops1-15`'s reports at `e0763d2`, as before. Since the last: 26 integration and 2 property tests by name new, no e2e; 1 name gone (`@refusals`' outline for a `DALBO_STORE` it can't read, reworded); unit +289. All from slice-003a3; slice-015 added none.

2026-12-16: unit dalbo 1407 (1406 passed, 1 expected fail), brands 55, vitest-preset 34, limits 49 (new on `main` since slice-017); integration 103 tests under `tests/integration/` and 146 scenarios; counted from `candidate-ops1-22`'s reports at `f2491d9`, whose tests are `main`'s (`93f9ebc` adds AGENTS.md alone), by the scratch `tests.py`. New since the last daily: 26 integration (slice-012a's scrubbed checks, 012b's relay port, 022b's old-name refusals), 42 property (012b's reader, 012a's and 022c's secrets), no e2e. Unit counts each package's unit run, limits' new to the column.

2026-12-17: unit dalbo 1437 (1436 passed, 1 expected fail), brands 55, vitest-preset 34, limits 49; integration 103 tests under `tests/integration/` and 147 scenarios; counted from `candidate-ops1-23`'s reports at `969801a`, `main`'s head, by `dailies/count-tests.py`. New since the last daily: 1 integration (slice-016a's `Rule: Help > Scenario: a command's help`), no e2e or property; unit +30, all dalbo's (slice-016a's catalog).

2026-12-20: unit dalbo 1509 (1508 passed, 1 expected fail), brands 55, vitest-preset 34, limits 52; integration 103 tests under `tests/integration/` and 232 scenarios; counted from `pnpm check`'s reports at `8676f09`, `main`'s head (20 of 23 tasks cached from `candidate-ops1-24` at `e101642`, the same code), by `dailies/count-tests.py`. New since the last daily: 85 integration, all slice-024's (`secrets-scan.feature` 66, `secrets-scan-repo.feature` 11, `secrets-scan-row.feature` 8), no e2e or property; unit +75 (dalbo +72, limits +3). No daily on 2026-12-18 or 12-19: nothing landed.

2026-12-21: unit dalbo 1688 (1687 passed, 1 expected fail), brands 55, vitest-preset 34, limits 52; integration 103 tests under `tests/integration/` and 322 scenarios, 90 new by name (slice-029's `commit-msg.feature`, slice-012c's `label`, `pages`, `pages-render`, `facts-import` and `facts-migrate` scenarios, slice-030's MIGRATE-13, MIGRATE-14 and SLICES-15); property 58, 4 new (`pages render` and `label` in the reader and scrub tests); e2e 28, none new. From `candidate-ops1-30c`'s reports at `197d35fc`, the property report part 5's.

2026-12-22: unit dalbo 2303 (2302 passed, 1 expected fail), brands 61, vitest-preset 35, limits 52; integration 114 tests under `tests/integration/` and 610 scenarios, 299 new by name (slices 012d, 012e and 033's: `poll` 57, `sliks-tx` 47, `store-held` 32, `sliks` 30, `records-checkpoint` 26 the most); property 85, 27 new; counted from `candidate-ops1-37`'s reports at `c7c83638`, `main`'s head, by `dailies/count-tests.py`. **Not in the table: 104 seam tests** (`tests/seams/`), a kind that came in with slice-012f, 7 files: it has no column yet.

2026-12-23: unit dalbo 1783, brands 61, facts 176, limits 81, store-evolu 85, store-json 227, store-sqlite 171, vitest-preset 216; integration 339 tests under `tests/integration/` (dalbo 130, store-tests 209) and 623 scenarios, 238 new by name: 199 are the one shared test every store is held to, on each set of stores (slice-031a, 031b), and 13 are scenarios. None gone, property and e2e with none new. **Counted from a listing,** `dailies/list-tests.py`, each config run with every body skipped, at `415819e9`; names compared without their tags, which slice-031f rewrote. 2,620 scenario runs, each store set counted. **Not in the table: 104 seam tests,** as on the 22nd.

2026-12-24: unit dalbo 1969, vitest-preset 526, limits 418, store-json 227, facts 176, store-sqlite 171, store-evolu 85, brands 61; integration 356 tests under `tests/integration/`, 655 scenarios; not in the table, 104 seam tests; counted from `pnpm daily`'s reports at `3912aa0c`, `main`'s head, by `dailies/count-tests.py`. New since the last daily: 49 integration, 32 of them `view.feature`'s (slice-039), 10 `compileCache.test.ts`'s (slice-031c), 4 property, no e2e; none gone.

2026-12-26: unit dalbo 2325, lint 742 (new on `main` since slice-023d and 023a), vitest-preset 626, limits 433, store-json 227, facts 178, store-sqlite 171, store-evolu 85, brands 61; integration 371 tests under `tests/integration/`, 761 scenarios; not in the table, 104 seam tests; counted from `pnpm daily`'s reports at `09ad20c5`, `main`'s head, by `dailies/count-tests.py`. New since the last daily: 132 integration, most of them scenarios (`config.feature` 24, the three `slice-start-in` features 50, `view-questions` 14, `view-clankers` 9, `view-conflicts` 8), and 8 property; no e2e. **Eleven names gone:** four of the flags file, which slice-043 put `config.json` in place of, and seven of `status.feature`'s, which has seven new names, so reworded. No count of a kind fell.

## Integration, by name (1132)

**`docs/dalbo/features/cmd.feature`**

- Rule: A block run, a line at a time > Scenario: every line run, each a command of the block (@command:cmd @slice:013a @test-id:CMD-01 @store-setup:each @test-phase:quick+)
- Rule: A push is never run > Scenario: a push refused at its line, no line run (@command:cmd @slice:013a @test-id:CMD-02)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: sh -c git push (@command:cmd)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git -C . push (@command:cmd)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git p (@command:cmd)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git rebase main (@command:cmd)
- Rule: How far it got > Scenario: the block's lines, by dalbo usage --block (@command:cmd @slice:013a @test-id:CMD-07)
- Rule: How far it got > Scenario: a mistyped --relay in a block's line, read back with <withheld> in its place (@command:cmd @slice:012a @test-id:CMD-08)

**`docs/dalbo/features/commit-msg.feature`**

- Rule: A merge's message is its subject alone > Scenario: a merge with its subject alone (@command:commit-msg @slice:029 @test-id:MSG-01 @store-setup:none @test-phase:quick+)
- Rule: A merge's message is its subject alone > Scenario: a conflicted merge committed with --no-edit, git's conflict lines kept (@command:commit-msg @slice:029 @test-id:MSG-02 @store-setup:none)
- Rule: A merge's message is its subject alone > Scenario: a merge with a body of words (@command:commit-msg @slice:029 @test-id:MSG-03 @store-setup:none)
- Rule: A merge's message is its subject alone > Scenario: a conflicted cherry-pick committed with --no-edit, git's conflict lines kept (@command:commit-msg @slice:029 @test-id:MSG-06 @store-setup:none)
- Rule: A merge's message is its subject alone > Scenario: a revert with a body of words (@command:commit-msg @slice:029 @test-id:MSG-07 @store-setup:none)
- Rule: Outside a merge, the message is commitlint's > Scenario: a commit written in the editor, git's help lines in it (@command:commit-msg @slice:029 @test-id:MSG-04 @store-setup:none)
- Rule: Outside a merge, the message is commitlint's > Scenario: git can't say (@command:commit-msg @slice:029 @test-id:MSG-05 @store-setup:none)

**`docs/dalbo/features/common.feature`**

- Rule: Help > Scenario: help on an older Node (@slice:002a @test-id:ALL-05)
- Rule: Help > Scenario: help (@command:help @slice:002a @test-id:ALL-06 @test-phase:quick+)
- Rule: Help > Scenario: a command's help (@slice:016a @test-id:ALL-30)
- Rule: Which dalbo > Scenario: the version of a dalbo run from its source (@slice:045b @test-id:ALL-40)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who writes (@slice:002a @test-id:ALL-02a)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who reads (@slice:002a @test-id:ALL-02b)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: --author over DALBO_AUTHOR, kept in what it suggests (@slice:002a @test-id:ALL-11)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: a suggestion after DALBO_AUTHOR named the author, without --author (@slice:002a @test-id:ALL-13)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: the pair, unless DALBO_STORE picks one (@test-id:ALL-19 @store-setup:sqlite-and-evolu)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: the timings, each store's apart (@slice:002a @test-id:ALL-18 @store-setup:sqlite-and-evolu)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: SQLite alone (@slice:002a @test-id:ALL-15a @store-setup:sqlite-and-evolu)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: Evolu alone (@slice:002a @test-id:ALL-15b @store-setup:sqlite-and-evolu)
- Rule: Refused, nothing written > Scenario Outline: refused: a write with no author
- Rule: Refused, nothing written > Scenario Outline: refused: a read with no author
- Rule: Refused, nothing written > Scenario Outline: refused: a value that isn't one of a list
- Rule: Refused, nothing written > Scenario Outline: refused: a value that breaks its rule
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_AUTHOR that isn't an agent
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_STORE that's no id in the config
- Rule: Refused, nothing written > Scenario Outline: refused: DALBO_STORE as the JSON store's old id …
- Rule: Refused, nothing written > Scenario: run outside the repo (@slice:002a @test-id:ALL-03)
- Rule: Refused, nothing written > Scenario: a Node older than the repo's .nvmrc asks for (@slice:002a @test-id:ALL-04)
- Rule: Refused, nothing written > Scenario: a command dalbo doesn't have (@slice:002a @test-id:ALL-07)
- Rule: Refused, nothing written > Scenario: --store given (@slice:002a @test-id:ALL-17 @store-setup:sqlite-and-evolu)
- Rule: Refused, none of it kept > Scenario: Evolu refuses a write, and SQLite's is undone (@slice:002a @test-id:ALL-09a @store-setup:sqlite-and-evolu)
- Rule: Refused, none of it kept > Scenario: run again, as Evolu's refusal says (@test-id:ALL-09d @store-setup:sqlite-and-evolu)
- Rule: Refused, none of it kept > Scenario: SQLite refuses a write (@slice:002a @test-id:ALL-09b @store-setup:sqlite-and-evolu)
- Rule: Refused, none of it kept > Scenario: run again, as SQLite's refusal says (@slice:002a @test-id:ALL-09c @store-setup:sqlite-and-evolu)
- Rule: Refused, none of it kept > Scenario: a read is refused too, before SQLite opens its file (@slice:031a @test-id:ALL-09e @store-setup:with-sqlite)
- Rule: Refused, none of it kept > Scenario: SQLite's -shm file left read-only: refused, naming it, then made writable (@slice:031a @test-id:ALL-09f @store-setup:with-sqlite)
- Rule: Refused, none of it kept > Scenario: the store's folder read-only: refused, naming it, then made writable (@slice:031a @test-id:ALL-09g @store-setup:with-sqlite)
- Rule: Refused, none of it kept > Scenario: the lock's file read-only: a read and a write both work (@slice:031a @test-id:ALL-09h)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slices (@slice:002a @test-id:ALL-14 @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice add (@slice:002a @test-id:ALL-14 @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice set (@slice:002a @test-id:ALL-14 @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice assign (@slice:002a @test-id:ALL-14 @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario: another author's gap, theirs to copy (@slice:002a @test-id:ALL-14e @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario: one fact under two authors (@slice:002a @test-id:ALL-14f @store-setup:sqlite-and-evolu)
- Rule: Refused while the stores differ > Scenario: the stores started again (@slice:002a @test-id:ALL-14g @store-setup:sqlite-and-evolu)
- Rule: Nothing new, nothing written > Scenario: a command that sets nothing new (SET-09) (@slice:002a @test-id:ALL-10)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store not set up (@test-id:ALL-20)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store version 1 made, not set up (@test-id:ALL-21)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store from a dalbo this one doesn't know (@test-id:ALL-23)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store its config names, lost (@test-id:ALL-24 @store-setup:sqlite-and-evolu)
- Rule: Refused while the store isn't this dalbo's > Scenario: a config dalbo can't read (@test-id:ALL-25)
- Rule: Refused while the store isn't this dalbo's > Scenario: a config with the JSON store's old type (@slice:022b @test-id:ALL-25b)
- Rule: Refused while the store isn't this dalbo's > Scenario: the one store, lost (@test-id:ALL-26 @store-setup:single)
- Rule: Refused while the store isn't this dalbo's > Scenario: Evolu's folder lost, with its secrets (@test-id:ALL-27 @store-setup:sqlite-and-evolu)
- Rule: Refused while the store isn't this dalbo's > Scenario: SQLite's file, not a database (@test-id:ALL-28 @store-setup:sqlite-and-evolu)
- Rule: Why it was run, said on any command (slice-013a, Design 4) > Scenario: a read with its reason, printed as without (@slice:013a @test-id:ALL-29)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks tx's page (@slice:012d @test-id:ALL-31)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks rx's page (@slice:012d @test-id:ALL-31b)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks owed's page (@slice:012d @test-id:ALL-31c)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks receipts's page (@slice:012d @test-id:ALL-31d)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: poll's page (@slice:012d @test-id:ALL-31e)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: inbox's page (@slice:012e @test-id:ALL-32)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: sliks' page: the group's, with its own command, the list (@slice:012e @test-id:ALL-32b)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: status' page (@slice:012e @test-id:ALL-32c)

**`docs/dalbo/features/config.feature`**

- Rule: Every setting, with what it is and where that's from > Scenario: no file: every setting as shipped (@command:config @slice:043 @test-id:CONFIG-01a @store-setup:with-json)
- Rule: Every setting, with what it is and where that's from > Scenario: one setting changed: that one from the file, the others as shipped (@command:config @slice:043 @test-id:CONFIG-01b @store-setup:with-json @test-phase:quick+)
- Rule: Every setting, with what it is and where that's from > Scenario: a section's name alone: its settings, and no other's (@command:config @slice:043 @test-id:CONFIG-01c @store-setup:with-json)
- Rule: Every setting, with what it is and where that's from > Scenario: a setting's name: it alone (@command:config @slice:043 @test-id:CONFIG-01d @store-setup:with-json)
- Rule: Every setting, with what it is and where that's from > Scenario Outline: a name there isn't: refused, the nearest named: featureFlags.messagePage (@command:config @slice:043 @test-id:CONFIG-01e @store-setup:with-json)
- Rule: Every setting, with what it is and where that's from > Scenario Outline: a name there isn't: refused, the nearest named: featureFlag (@command:config @slice:043 @test-id:CONFIG-01e @store-setup:with-json)
- Rule: Every setting, with what it is and where that's from > Scenario: no JSON store: as shipped, and told there's nowhere to set one yet (@command:config @slice:043 @test-id:CONFIG-01f @store-setup:without-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: a comma taken out: refused, the fault and the copy named, and no store has anything of it: a message written (@command:config @slice:043 @test-id:CONFIG-05a @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: a comma taken out: refused, the fault and the copy named, and no store has anything of it: the pages checked (@command:config @slice:043 @test-id:CONFIG-05a @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: a comma taken out: dalbo config says what's wrong, that nobody can say what's in force, and where the copy is, and exits 1 (@command:config @slice:043 @test-id:CONFIG-05b @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: poll and sliks rx, with something new: refused, no message shown, and nothing marked seen: pnpm dalbo poll cl-vk7 (@command:config @slice:043 @test-id:CONFIG-05c @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: poll and sliks rx, with something new: refused, no message shown, and nothing marked seen: pnpm dalbo poll cl-vk7 --check (@command:config @slice:043 @test-id:CONFIG-05c @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: poll and sliks rx, with something new: refused, no message shown, and nothing marked seen: pnpm dalbo sliks rx cl-vk7 (@command:config @slice:043 @test-id:CONFIG-05c @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: poll, with nothing new: refused the same: pnpm dalbo poll cl-vk7 (@command:config @slice:043 @test-id:CONFIG-05i @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: poll, with nothing new: refused the same: pnpm dalbo poll cl-vk7 --check (@command:config @slice:043 @test-id:CONFIG-05i @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: a command that needs no setting goes on (@command:config @slice:043 @test-id:CONFIG-05j @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: facts import, to a root whose config.json is wrong: refused, and no store made till it's mended (@command:config @slice:043 @test-id:CONFIG-05k @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: the copy put back by hand: all is as it was (@command:config @slice:043 @test-id:CONFIG-05d @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: wrong from the first, so there's no right one: refused, and nothing sent: a message written (@command:config @slice:043 @test-id:CONFIG-05e @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: wrong from the first, so there's no right one: refused, and nothing sent: the pages checked (@command:config @slice:043 @test-id:CONFIG-05e @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: only names this dalbo doesn't know: the refusal says it may be older than the file, and to use main's (@command:config @slice:043 @test-id:CONFIG-05f @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: the file gone, where there was one: refused the same way: pnpm dalbo poll cl-vk7 (@command:config @slice:043 @test-id:CONFIG-05g @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario Outline: the file gone, where there was one: refused the same way: pnpm dalbo sliks tx "is the head right?… (@command:config @slice:043 @test-id:CONFIG-05g @store-setup:with-json)
- Rule: A wrong file is refused by every command that needs a setting, and its last right copy is only to put back by hand > Scenario: the backup can't be written: said, and the command done (@command:config @slice:043 @test-id:CONFIG-05h @store-setup:with-json)

**`docs/dalbo/features/facts-copy.feature`**

- Rule: Copied, each fact as its own author > Scenario: a fact in Evolu alone, copied to SQLite (@command:facts-copy @slice:002a @test-id:COPY-02 @store-setup:sqlite-and-evolu)
- Rule: Copied, each fact as its own author > Scenario: the running author's fact in SQLite alone, copied to their Evolu database (@command:facts-copy @slice:002a @test-id:COPY-03a @store-setup:sqlite-and-evolu)
- Rule: Copied, each fact as its own author > Scenario: another author's fact in SQLite alone, copied by them (@command:facts-copy @slice:002a @test-id:COPY-03b @store-setup:sqlite-and-evolu)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: parity (@command:facts-copy @slice:002a @test-id:COPY-06 @store-setup:sqlite-and-evolu)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: sqlite (@command:facts-copy @slice:002a @test-id:COPY-06 @store-setup:sqlite-and-evolu)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: evolu (@command:facts-copy @slice:002a @test-id:COPY-06 @store-setup:sqlite-and-evolu)
- Rule: A store lost, filled from the other > Scenario: SQLite's file lost, filled (@command:facts-copy @test-id:COPY-08 @store-setup:sqlite-and-evolu)
- Rule: Three stores, each filled from the others > Scenario: a fact in SQLite alone, copied to the other two (@command:facts-copy @slice:003a3 @test-id:COPY-09 @store-setup:all-together @test-phase:quick+)
- Rule: Three stores, each filled from the others > Scenario: the JSON store added by hand, then filled (@command:facts-copy @slice:003a3 @test-id:COPY-10 @store-setup:sqlite-and-evolu)
- Rule: Nothing to copy > Scenario: the stores agree (@command:facts-copy @slice:002a @test-id:COPY-01 @store-setup:sqlite-and-evolu)
- Rule: Left for whoever can copy it, nothing written > Scenario: another author's fact in SQLite alone (@command:facts-copy @slice:002a @test-id:COPY-04 @store-setup:sqlite-and-evolu)
- Rule: Left for whoever can copy it, nothing written > Scenario: a fact with no author in SQLite alone (@command:facts-copy @slice:002a @test-id:COPY-05 @store-setup:sqlite-and-evolu)
- Rule: Refused, nothing written > Scenario: no author (ALL-01) (@command:facts-copy @slice:002a @test-id:COPY-07 @store-setup:sqlite-and-evolu)

**`docs/dalbo/features/facts-export.feature`**

- Rule: Every row, out to one zip > Scenario: the store's slices, exported (@command:facts-export @slice:003a2d @test-id:EXPORT-01 @store-setup:each @test-phase:quick+)
- Rule: Refused, nothing written > Scenario: a file already there (@command:facts-export @slice:003a2d @test-id:EXPORT-02)

**`docs/dalbo/features/facts-import.feature`**

- Rule: A new store, from a zip, checked > Scenario: the store exported, then built again from its zip (@command:facts-import @slice:003a2d @test-id:IMPORT-01 @store-setup:each @test-phase:quick+)
- Rule: An export from the version before slice-012c's, its old rows rewritten > Scenario: an older dalbo's messages, rewritten on import (@command:facts-import @slice:012c @test-id:IMPORT-04)
- Rule: A JSON store, at its root > Scenario: the JSON store built from a zip at the root, its pages written (@command:facts-import @slice:012c @test-id:IMPORT-05 @store-setup:with-json)
- Rule: A JSON store, at its root > Scenario: a JSON store with no root, and no terminal to ask in (@command:facts-import @slice:012c @test-id:IMPORT-06)
- Rule: Refused, nothing kept > Scenario: a folder that holds a store (@command:facts-import @slice:003a2d @test-id:IMPORT-02)
- Rule: Refused, nothing kept > Scenario: a file that isn't an export (@command:facts-import @slice:003a2d @test-id:IMPORT-03)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a message's rows imported into every store of the set's (@command:facts-import @slice:012c @test-id:IMPORT-R9a @store-setup:with-json)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: facts copy fills a trio's JSON store (@command:facts-import @slice:012c @test-id:IMPORT-R9b @store-setup:all-together)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a root given for a store with no JSON part: refused, as init refuses it (@command:facts-import @slice:012c @test-id:IMPORT-R9c)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a root whose store/ holds a JSON store already: refused, naming it, nothing kept (@command:facts-import @slice:012c @test-id:IMPORT-R9d @store-setup:with-json)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an export older than the migration: its old rows rewritten as migrate does (@command:facts-import @slice:012c @test-id:IMPORT-R8)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an old export imported, then facts migrate: already current, nothing rewritten twice (@command:facts-import @slice:012c @test-id:IMPORT-R8b)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an old export imported into a trio: every store the same ids (@command:facts-import @slice:012c @test-id:IMPORT-R8c @store-setup:all-together)
- Rule: A label's on and because checked at import, its addressee not (slice-012c, B) > Scenario: a declined with no because: refused, nothing kept (@command:facts-import @slice:012c @test-id:IMPORT-B1)
- Rule: A label's on and because checked at import, its addressee not (slice-012c, B) > Scenario: an accepted by the message's own writer: taken, as written (@command:facts-import @slice:012c @test-id:IMPORT-B2)

**`docs/dalbo/features/facts-migrate.feature`**

- Rule: Refused, nothing written > Scenario: a store not set up (@command:facts-migrate @test-id:MIGRATE-01 @store-setup:each @test-phase:quick+)
- Rule: Refused, nothing written > Scenario: a store from a dalbo this one doesn't know (@command:facts-migrate @test-id:MIGRATE-02 @store-setup:sqlite-and-evolu)
- Rule: Refused, nothing written > Scenario: the trio, refused, naming a run for each of its three stores (@command:facts-migrate @slice:030 @test-id:MIGRATE-13 @store-setup:all-together)
- Rule: Refused, nothing written > Scenario: no author (@command:facts-migrate @test-id:MIGRATE-04)
- Rule: Brought up, a store at a time > Scenario: the trio's three runs, as the advice names them, each run in turn (@command:facts-migrate @slice:030 @test-id:MIGRATE-14 @store-setup:all-together)
- Rule: Brought up, a store at a time > Scenario: a store that's current (@command:facts-migrate @test-id:MIGRATE-05 @store-setup:sqlite-and-evolu)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario: a JSON store a migration behind, brought up (@command:facts-migrate @test-id:MIGRATE-06 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a message, without what it replaced (@command:facts-migrate @test-id:MIGRATE-07 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a message replacing one, its relation (@command:facts-migrate @test-id:MIGRATE-07 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: an answer, a relation (@command:facts-migrate @test-id:MIGRATE-07 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a row naming a message, its id the new (@command:facts-migrate @test-id:MIGRATE-07 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a label on one, its id the new (@command:facts-migrate @test-id:MIGRATE-07 @store-setup:all-together)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario: a JSON store holding a row of no kind any dalbo had, refused (@command:facts-migrate @slice:012c @test-id:MIGRATE-12 @store-setup:all-together)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: no old row: the claim brought up (@command:facts-migrate @slice:012c @test-id:MIGRATE-J1 @store-setup:with-json)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a slikAnswers rewritten as a slikRelatesTo of relation re (@command:facts-migrate @slice:012c @test-id:MIGRATE-J2 @store-setup:with-json)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a slikWritten replacing another rewritten, its relation a slikRelatesTo of relation supersedes (@command:facts-migrate @slice:012c @test-id:MIGRATE-J3 @store-setup:with-json)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a row of no kind any schema had: refused, naming it, nothing changed (@command:facts-migrate @slice:012c @test-id:MIGRATE-J4 @store-setup:with-json)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a message replaced, seen and answered: every row naming a changed id rewritten, every reference read back (@command:facts-migrate @slice:012c @test-id:MIGRATE-J5 @store-setup:json-only)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: run again, the same: already current, nothing rewritten twice (@command:facts-migrate @slice:012c @test-id:MIGRATE-J6 @store-setup:with-json)

**`docs/dalbo/features/inbox.feature`**

- Rule: A line each agent with unseen messages, by name > Scenario: three agents, each its count and its oldest, in byte order (@command:inbox @slice:012e @test-id:INBOX-01 @store-setup:each @test-phase:quick+)
- Rule: A line each agent with unseen messages, by name > Scenario: an agent that has seen its messages has no line; the others keep theirs (@command:inbox @slice:012e @test-id:INBOX-01b)
- Rule: A line each agent with unseen messages, by name > Scenario: seen by all: nothing unseen (@command:inbox @slice:012e @test-id:INBOX-01c)
- Rule: A line each agent with unseen messages, by name > Scenario: a new message counted, the oldest unmoved (@command:inbox @slice:012e @test-id:INBOX-01d)
- Rule: A line each agent with unseen messages, by name > Scenario: a message to nobody gives nobody a line (@command:inbox @slice:012e @test-id:INBOX-01e)
- Rule: --unread is asked for, and nothing is written > Scenario: a bare inbox is a usage error naming --unread (@command:inbox @slice:012e @test-id:INBOX-02)
- Rule: --unread is asked for, and nothing is written > Scenario: --unread marks nothing seen: rx after it finds the same news (@command:inbox @slice:012e @test-id:INBOX-02b)

**`docs/dalbo/features/init.feature`**

- Scenario: a new store, set up and used (@command:init @test-id:INIT-01 @store-setup:each @test-phase:quick+)
- Scenario: a store version 1 made, set up (@command:init @test-id:INIT-02)
- Scenario: not in a terminal, no store named (@command:init @test-id:INIT-03)
- Scenario: a JSON store, made at the root given, and used (@command:init @slice:003a3 @test-id:INIT-04 @store-setup:sqlite-and-evolu)
- Scenario: a JSON store with no root given (@command:init @slice:003a3 @test-id:INIT-05 @store-setup:sqlite-and-evolu)
- Scenario: the JSON store's old name (@command:init @slice:022b @test-id:INIT-06)

**`docs/dalbo/features/label-build.feature`**

- Rule: A message labelled > Scenario: a response by an agent the message is to, with its reason (@command:label @slice:012c @test-id:LABEL-BUILD-01)
- Rule: A message labelled > Scenario: the run's reason, --because, kept apart from the label's (@command:label @slice:012c @test-id:LABEL-BUILD-02)
- Rule: A message labelled > Scenario: one response an agent, a second refused, the same or another (R11) (@command:label @slice:012c @test-id:LABEL-BUILD-03)
- Rule: A message labelled > Scenario: the message's page, rendered again, says the response (@command:label @slice:012c @test-id:LABEL-BUILD-04 @store-setup:with-json)
- Rule: Refused, nothing written > Scenario Outline: refused: a reference not a message (@command:label)
- Rule: Refused, nothing written > Scenario Outline: refused: no such message (@command:label)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: a response by another agent (@command:label)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: a decline with no reason (@command:label)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: an accept with a reason (@command:label)
- Rule: Refused, nothing written > Scenario: a label off the repo's list (@command:label @slice:012c @test-id:LABEL-10)

**`docs/dalbo/features/label.feature`**

- Rule: A response by an agent the message is to > Scenario: accepted (@command:label @slice:012c @test-id:LABEL-01 @store-setup:each @test-phase:quick+)
- Rule: A response by an agent the message is to > Scenario: accepted, with the run's reason (@command:label @slice:012c @test-id:LABEL-01b)
- Rule: A response by an agent the message is to > Scenario: declined, with why (@command:label @slice:012c @test-id:LABEL-02)
- Rule: A response by an agent the message is to > Scenario Outline: questioned, with why (@command:label @slice:012c @test-id:LABEL-03)
- Rule: A response by an agent the message is to > Scenario Outline: questioned, without why (@command:label @slice:012c @test-id:LABEL-03)
- Rule: A response by an agent the message is to > Scenario: a label of today's on a message, by anyone, as before (@command:label @slice:012c @test-id:LABEL-05)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: declined without why (@command:label @slice:012c @test-id:LABEL-06a)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: accepted with why (@command:label @slice:012c @test-id:LABEL-06a)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: by its writer (@command:label @slice:012c @test-id:LABEL-06a)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: by an agent it isn't to (@command:label @slice:012c @test-id:LABEL-06a)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: declined with the run's reason alone (@command:label @slice:012c @test-id:LABEL-06a)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a message not there (@command:label @slice:012c @test-id:LABEL-06b)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a label not on the list (@command:label @slice:012c @test-id:LABEL-06b)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a reference not a message's (@command:label @slice:012c @test-id:LABEL-06b)
- Rule: Refused, naming the message, nothing written > Scenario: the same response twice (@command:label @slice:012c @test-id:LABEL-07)
- Rule: Refused, naming the message, nothing written > Scenario Outline: a second response, another of the three: refused, a change of mind a new message (R11) (@command:label @slice:012c @test-id:LABEL-04)
- Rule: Refused, naming the message, nothing written > Scenario: the same response with the same because: already said (@command:label @slice:012c @test-id:LABEL-07b)
- Rule: Refused, naming the message, nothing written > Scenario: the same response with another reason: refused, once is once (R11) (@command:label @slice:012c @test-id:LABEL-07c)
- Rule: Refused, naming the message, nothing written > Scenario: a label that stands each, by the same agent twice: already said (@command:label @slice:012c @test-id:LABEL-07d)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario: a status changed: written, both kept (@command:label @slice:012c @test-id:LABEL-08)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario: a status the same as the agent's standing: already said (@command:label @slice:012c @test-id:LABEL-08b)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario Outline: a status and a response, never standing for each other: a status, a response after (@command:label @slice:012c @test-id:LABEL-08c)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario Outline: a status and a response, never standing for each other: a response, a status after (@command:label @slice:012c @test-id:LABEL-08c)

**`docs/dalbo/features/pages-render.feature`**

- Rule: Every page rendered again from the rows > Scenario: every page current, after the writes that made them (@command:pages-render @slice:012c @test-id:PAGES-RENDER-01 @store-setup:with-json)
- Rule: Every page rendered again from the rows > Scenario: a page gone, written again (@command:pages-render @slice:012c @test-id:PAGES-RENDER-02 @store-setup:with-json @test-phase:quick+)
- Rule: Every page rendered again from the rows > Scenario: a page an older template wrote, written as this one writes it (@command:pages-render @slice:012c @test-id:PAGES-RENDER-03 @store-setup:with-json)
- Rule: Every page rendered again from the rows > Scenario: a page kept by hand, left as it is (@command:pages-render @slice:012c @test-id:PAGES-RENDER-04 @store-setup:with-json)
- Rule: Every page rendered again from the rows > Scenario: the boxes kept by hand beside a store with no slik rows, left alone (@command:pages-render @slice:012c @test-id:PAGES-RENDER-05 @store-setup:with-json)
- Rule: --check writes nothing, and names each page missing or stale > Scenario: one page missing and one stale, each named, exit 1 (@command:pages-render @slice:012c @test-id:PAGES-RENDER-06 @store-setup:with-json)
- Rule: Refused, nothing written > Scenario: a store with no JSON store (@command:pages-render @slice:012c @test-id:PAGES-RENDER-07 @store-setup:without-json)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag off: a message writes no page of its own, and the slice pages are written as before (@command:pages-render @slice:012f @test-id:PAGES-F1 @store-setup:with-json)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag off: --check names no slik page, even one missing (@command:pages-render @slice:012f @test-id:PAGES-F1b @store-setup:with-json)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag on again: pages render writes the slik pages from the rows (@command:pages-render @slice:012f @test-id:PAGES-F2 @store-setup:with-json)
- Rule: A config that isn't right, with no copy of a right one, refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: refused, CONFIG_INVALID, where slik pages render: a message written (@command:pages-render @slice:012f @test-id:PAGES-F4 @store-setup:with-json)
- Rule: A config that isn't right, with no copy of a right one, refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: refused, CONFIG_INVALID, where slik pages render: the pages checked (@command:pages-render @slice:012f @test-id:PAGES-F4 @store-setup:with-json)
- Rule: A config that isn't right, with no copy of a right one, refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: taken, the flags not read: a write that renders no slik page (@command:pages-render @slice:012f @test-id:PAGES-F4b @store-setup:with-json)
- Rule: A config that isn't right, with no copy of a right one, refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: taken, the flags not read: a read (@command:pages-render @slice:012f @test-id:PAGES-F4b @store-setup:with-json)

**`docs/dalbo/features/pages.feature`**

- Rule: A message's pages, rendered from its rows > Scenario: a message's page, and its writer's indexes (@command:pages-render @slice:012c @test-id:PAGES-01 @store-setup:with-json)
- Rule: A message's pages, rendered from its rows > Scenario: a response shows on the message's page, and touches only it (@command:pages-render @slice:012c @test-id:PAGES-02 @store-setup:with-json)
- Rule: A message's pages, rendered from its rows > Scenario: an agent's one response stands on the page, a second refused leaving it (R11) (@command:pages-render @slice:012c @test-id:PAGES-03 @store-setup:with-json)
- Rule: A message's pages, rendered from its rows > Scenario: a slice's write touches only the slice's pages (@command:pages-render @slice:012c @test-id:PAGES-04 @store-setup:with-json)
- Rule: A message's pages, rendered from its rows > Scenario: a read touches no page (@command:pages-render @slice:012c @test-id:PAGES-05 @store-setup:with-json)
- Rule: What dalbo didn't write, it never writes > Scenario: the boxes kept by hand, where no row puts a page, untouched (@command:pages-render @slice:012c @test-id:PAGES-06 @store-setup:with-json)
- Rule: What dalbo didn't write, it never writes > Scenario: a page's path holding a file kept by hand: the facts kept, the page not written, said (@command:pages-render @slice:012c @test-id:PAGES-07 @store-setup:with-json)
- Rule: Every page rendered again from the rows > Scenario: a page missing, then one changed: checked, rendered, checked again (@command:pages-render @slice:012c @test-id:PAGES-08 @store-setup:with-json)
- Rule: A path is a page only when its params build it back > Scenario: near-miss paths beside a message's page: never written, never named (@command:pages-render @slice:012c @test-id:PAGES-09 @store-setup:with-json)
- Rule: Only where there's a JSON store > Scenario: a store with no JSON store: refused, both ways, nothing written (@command:pages-render @slice:012c @test-id:PAGES-10 @store-setup:without-json)

**`docs/dalbo/features/poll.feature`**

- Rule: The four parts, in order, then the seen marks > Scenario: --self, the four parts under their headings (@command:poll @slice:012d @test-id:POLL-01 @store-setup:each @test-phase:quick+)
- Rule: The four parts, in order, then the seen marks > Scenario: the layout: a blank line between blocks, the --self line one, each part its heading then its lines (@command:poll @slice:012d @test-id:POLL-01b)
- Rule: Who it's for: --self, or the runner's own name > Scenario: by its own name: no --self line (@command:poll @slice:012d @test-id:POLL-02)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: refused, AGENT_REQUIRED: neither given (@command:poll @slice:012d @test-id:POLL-02b)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: refused, AGENT_NOT_YOU: another agent's name (@command:poll @slice:012d @test-id:POLL-02b)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: --self with DALBO_CLANKER empty: CLANKER_REQUIRED, its advice naming both variables (@command:poll @slice:012d @test-id:POLL-11)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: --self with DALBO_CLANKER empty, with --exit-code: CLANKER_REQUIRED, its advice naming both variables (@command:poll @slice:012d @test-id:POLL-11)
- Rule: Who it's for: --self, or the runner's own name > Scenario: --self with DALBO_CLANKER not an agent's name: AGENT_INVALID, the same advice (answer 10) (@command:poll @slice:012e @test-id:POLL-11b)
- Rule: Nothing to do: one line > Scenario: nothing to do since the last message seen (@command:poll @slice:012d @test-id:POLL-04)
- Rule: Nothing to do: one line > Scenario: nothing ever seen (@command:poll @slice:012d @test-id:POLL-04b)
- Rule: --exit-code, for a script > Scenario Outline: --exit-code 0: nothing to do (@command:poll @slice:012d @test-id:POLL-05)
- Rule: --exit-code, for a script > Scenario Outline: --exit-code 1: something to do (@command:poll @slice:012d @test-id:POLL-05)
- Rule: --exit-code, for a script > Scenario: --exit-code 2: unable, its refusal said (@command:poll @slice:012d @test-id:POLL-05c)
- Rule: --exit-code, for a script > Scenario: without --exit-code, news or not, 0 (@command:poll @slice:012d @test-id:POLL-05b)
- Rule: A request owed is always something to do > Scenario: a request owed, nothing else new: never the one line (@command:poll @slice:012d @test-id:POLL-06)
- Rule: --check writes nothing, and its look doesn't count > Scenario: --check marks nothing seen (@command:poll @slice:012d @test-id:POLL-09)
- Rule: --check writes nothing, and its look doesn't count > Scenario: after a --check, the next poll finds the news as it was (@command:poll @slice:012d @test-id:POLL-09b)
- Rule: --check writes nothing, and its look doesn't count > Scenario: the hook's own command, all three at once: something to do, 1, and nothing marked seen (@command:poll @slice:012d @test-id:POLL-09c)
- Rule: --check writes nothing, and its look doesn't count > Scenario: --exit-code's 1 is a look done, though it writes nothing: it moves receipts' since (@command:poll @slice:012d @test-id:POLL-07)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: DALBO_CLANKER empty: the prompt through, silent (@command:poll @slice:012d @test-id:HOOK-01)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: nothing to do: blocked, the hook's line, then poll's (@command:poll @slice:012d @test-id:HOOK-02)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by poll's old name: blocked, the last line saying so (@command:poll @slice:012d @test-id:HOOK-02b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: something to do: the prompt through, the news still new (@command:poll @slice:012d @test-id:HOOK-03)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: a request owed, nothing else new: the prompt through (@command:poll @slice:012d @test-id:HOOK-03b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: DALBO_AUTHOR empty, nothing to do: the prompt through, never a block (answer 30) (@command:poll @slice:012d @test-id:HOOK-01b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: an agent the store has never seen: blocked, none seen yet, so a misspelt name shows at once (@command:poll @slice:012d @test-id:HOOK-04)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by name, nothing to do: blocked, the hook's line, then what that poll prints, no --self line (answer 14) (@command:poll @slice:012e @test-id:HOOK-06)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by name as ping: the same, then ping's last line (@command:poll @slice:012e @test-id:HOOK-06b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: a box not imported: poll refused, so the prompt through (@command:poll @slice:012e @test-id:IMP-01h @store-setup:with-json)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: any other prompt: through, silent (@command:poll @slice:012d @test-id:HOOK-05)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: any other prompt, DALBO_AUTHOR empty: through, silent, the line for a poll alone (@command:poll @slice:012f @test-id:HOOK-05d)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: another clanker's poll, not the session's own: through, silent (@command:poll @slice:012f @test-id:HOOK-05b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: input the hook can't read: through, silent (@command:poll @slice:012f @test-id:HOOK-05c)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: poll not ended in the hook's time: the prompt through, saying so (@command:poll @slice:012f @test-id:HOOK-07)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: poll ending by a code of no meaning here: said as refused, never as something to do (@command:poll @slice:012f @test-id:HOOK-07b)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a succeeded poll moves receipts' since, its run read before any write of its author's (@command:poll @slice:012d @test-id:SINCE-01)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a refused poll moves nothing (@command:poll @slice:012d @test-id:SINCE-01b)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a read naming another agent leaves that agent's since (@command:poll @slice:012d @test-id:SINCE-02)
- Rule: --self must be the signer (answer 27) > Scenario: DALBO_CLANKER isn't the run's author: AGENT_NOT_YOU, and no since moved (@command:poll @slice:012d @test-id:SELF-01)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks rx --self (@command:poll @slice:012d @test-id:SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks owed --self (@command:poll @slice:012d @test-id:SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks receipts --self (@command:poll @slice:012d @test-id:SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for slices --changed --self (@command:poll @slice:012d @test-id:SELF-01b)
- Rule: A request's round trip, as two clankers run it > Scenario: sent, polled, accepted, answered, the answer polled, nothing owed (@command:poll @slice:012d @test-id:TRIP-01)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks rx cl-rv1: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks owed cl-rv1: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks receipts cl-rv1: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo poll cl-rv1: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo poll cl-rv1 --check: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo inbox --unread: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo status: refused, naming the box and file, nothing marked seen (@command:poll @slice:012e @test-id:IMP-01 @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: --self: its line first, the refusal right under it (answer 11) (@command:poll @slice:012e @test-id:IMP-01b @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: two boxes: the first agent by byte order, its lowest number (@command:poll @slice:012e @test-id:IMP-01c @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: a row of that number by another writer doesn't count: the box's own agent's is needed (@command:poll @slice:012e @test-id:IMP-01f @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: every page with its row: taken (@command:poll @slice:012e @test-id:IMP-01d @store-setup:with-json)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: the agent's refusals come first: another's name is AGENT_NOT_YOU, box or not (@command:poll @slice:012e @test-id:IMP-01e @store-setup:with-json)

**`docs/dalbo/features/records-checkpoint.feature`**

- Rule: One commit, with the store whole and what was asked for > Scenario: a document named, and another that isn't (@command:records-checkpoint @slice:033 @test-id:CHECK-09 @store-setup:with-json @test-phase:quick+)
- Rule: One commit, with the store whole and what was asked for > Scenario: a page an older template wrote, rendered, then committed (@command:records-checkpoint @slice:033 @test-id:CHECK-10 @store-setup:with-json)
- Rule: One commit, with the store whole and what was asked for > Scenario: a document removed since it was committed (@command:records-checkpoint @slice:033 @test-id:CHECK-23a @store-setup:with-json)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a space in it (@command:records-checkpoint @slice:033 @test-id:CHECK-23b @store-setup:with-json)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a pathspec's (@command:records-checkpoint @slice:033 @test-id:CHECK-23b @store-setup:with-json)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a pattern (@command:records-checkpoint @slice:033 @test-id:CHECK-23b @store-setup:with-json)
- Rule: A write at the same time is in the commit whole, or not at all > Scenario: a write held partway as the checkpoint begins (@command:records-checkpoint @slice:033 @test-id:CHECK-11a @store-setup:with-json)
- Rule: A write at the same time is in the commit whole, or not at all > Scenario: a slice added between the staging and the commit (@command:records-checkpoint @slice:033 @test-id:CHECK-11b @store-setup:with-json)
- Rule: What's never committed > Scenario: the store's own files, and one half written, inside a folder named (@command:records-checkpoint @slice:033 @test-id:CHECK-22 @store-setup:with-json)
- Rule: What's never committed > Scenario Outline: one of them by name: records/store/pages-stale.jsonl (@command:records-checkpoint @slice:033 @test-id:CHECK-22b @store-setup:with-json)
- Rule: What's never committed > Scenario Outline: one of them by name: records/store/journal.jsonl.writing (@command:records-checkpoint @slice:033 @test-id:CHECK-22b @store-setup:with-json)
- Rule: What's never committed > Scenario Outline: one of them by name: records/slices/slice-001/slice.md.writi… (@command:records-checkpoint @slice:033 @test-id:CHECK-22b @store-setup:with-json)
- Rule: A page that couldn't be written > Scenario: one a write left named stale, which can be written now (@command:records-checkpoint @slice:033 @test-id:CHECK-27a @store-setup:with-json)
- Rule: A page that couldn't be written > Scenario: one that still can't be written: said once, and the rest committed (@command:records-checkpoint @slice:033 @test-id:CHECK-27b @store-setup:with-json)
- Rule: A page that couldn't be written > Scenario: one kept by hand is left out, unless it's named by itself (@command:records-checkpoint @slice:033 @test-id:CHECK-27c @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: a store that keeps no JSON store (@command:records-checkpoint @slice:033 @test-id:CHECK-12 @store-setup:without-json)
- Rule: Refused, with nothing committed > Scenario Outline: the records aren't checked out: main (@command:records-checkpoint @slice:033 @test-id:CHECK-13 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario Outline: the records aren't checked out: no branch (@command:records-checkpoint @slice:033 @test-id:CHECK-13 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: a merge under way (@command:records-checkpoint @slice:033 @test-id:CHECK-14 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: something staged already (@command:records-checkpoint @slice:033 @test-id:CHECK-15 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: a path with no change (@command:records-checkpoint @slice:033 @test-id:CHECK-16 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: the store's lock held past the wait (@command:records-checkpoint @slice:033 @test-id:CHECK-17 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: another git at work in the same repo (@command:records-checkpoint @slice:033 @test-id:CHECK-18 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: nothing to commit (@command:records-checkpoint @slice:033 @test-id:CHECK-19 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: something else staged between the staging and the commit (@command:records-checkpoint @slice:033 @test-id:CHECK-20 @store-setup:with-json)
- Rule: Refused, with nothing committed > Scenario: the repo's hook refuses the commit (@command:records-checkpoint @slice:033 @test-id:CHECK-21 @store-setup:with-json)

**`docs/dalbo/features/relay.feature`**

- Rule: Its port, read as digits > Scenario Outline: refused: a port in hex (@command:relay @slice:012b @test-id:RELAY-01)
- Rule: Its port, read as digits > Scenario Outline: refused: a port as a power (@command:relay @slice:012b @test-id:RELAY-01)
- Rule: Its port, read as digits > Scenario: refused: a port with spaces (@command:relay @slice:012b @test-id:RELAY-01c @test-phase:quick+)

**`docs/dalbo/features/secrets-scan-repo.feature`**

- Rule: It passes when there's nothing left to stop on > Scenario: nothing a scanner would take (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-11 @store-setup:none)
- Rule: It passes when there's nothing left to stop on > Scenario: a match devalbo has accepted (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-12 @store-setup:none)
- Rule: It passes when there's nothing left to stop on > Scenario: an empty file and one gone, left out and counted (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-13 @store-setup:none)
- Rule: It stops, exit 1 > Scenario: a match in a file whose name is outside ASCII (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-14 @store-setup:none)
- Rule: It stops, exit 1 > Scenario: the accepted match changed, its row refused and the new one stopped on (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-15 @store-setup:none)
- Rule: Refused, when it can't look, exit 2 > Scenario: git can't list the files (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-16 @store-setup:none)
- Rule: Refused, when it can't look, exit 2 > Scenario: the list isn't there (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-17 @store-setup:none)
- Rule: Refused, when it can't look, exit 2 > Scenario: nothing to read (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-18 @store-setup:none)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a link to a folder and one to a file outside the repo, each read as its path (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-19 @store-setup:none)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a link whose own target path has a secret's shape (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-20 @store-setup:none)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a file under a folder that's become a link, gone as git sees it (@command:secrets-scan @slice:024 @test-id:SCAN-REPO-21 @store-setup:none)

**`docs/dalbo/features/secrets-scan-row.feature`**

- Rule: A row for each different match on the line > Scenario: one match, one row to fill in (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-01 @store-setup:none)
- Rule: A row for each different match on the line > Scenario: two different matches, two rows (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-02 @store-setup:none)
- Rule: A row for each different match on the line > Scenario: a match accepted already, said by its row (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-03 @store-setup:none)
- Rule: No row, saying why > Scenario: nothing on the line the scan would stop on (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-04 @store-setup:none)
- Rule: No row, saying why > Scenario: a private key, never allowed (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-05 @store-setup:none)
- Rule: No row, saying why > Scenario: a test value's file, never allowed (@command:secrets-scan @slice:024 @test-id:SCAN-06 @store-setup:none)
- Rule: Refused, when it can't look > Scenario: a file that isn't there (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-07 @store-setup:none)
- Rule: Refused, when it can't look > Scenario: without the list (@command:secrets-scan @slice:024 @test-id:SCAN-ROW-08 @store-setup:none)

**`docs/dalbo/features/secrets-scan.feature`**

- Rule: It reads every file git tracks or would add, but the two archives > Scenario: a stop in each file read, by its file, line and kind (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-01 @test-phase:quick+)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario: neither archive, nor a file git ignores (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-02)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: an accent (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-03)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: its own quotes (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-03)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: in its folders (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-03)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: an empty file and one gone, left out and counted (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-04)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: bytes that aren't text are read as text (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-05)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git can't list the files (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-06a)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git lists nothing (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-06b)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when every file is empty, gone or left out (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-06c)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when a file is there and can't be read, by its name (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-07)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git lists a name that isn't UTF-8, never counted gone (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-08)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link to a folder passes (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-29a)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link's target holding a secret isn't read (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-29b)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link whose own path has a secret's shape stops, its target not there (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-29c)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: where it was accepted (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: its line moved, the rest of it changed (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: twice in its file (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: after another name (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario: the scrubber's own words for a secret are no match (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-10)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: its text changed by a character (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-11)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: in another file (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-11)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: another on its line (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-11)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its match gone (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its file gone (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its file left out (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: two private keys, one line (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: a test value's (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: a feature's (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario: refused when listed twice (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-13)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: not JSON (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: not a list of rows (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: its why blank (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: its approval blank (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: no approval (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: a hash that isn't one (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario: refused when the list isn't there (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-14g)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: rows printed: two different (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-15)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: two equal matches on the line, one row (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-16)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: a match already allowed: no row for it, its row's first 8 said; the other's printed (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-17)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: no match on the line (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a private key (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a test value's file (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a feature's file (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a file that isn't there (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: refused without --allowed, saying so (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-19)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a relay address (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a login (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a token (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a bearer's token (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: the API key (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a private key (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a relay address (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a login (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a token (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a bearer's token (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: the API key (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: a relay address (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-22)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: a token (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-22)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: the API key (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-22)
- Rule: Never the text, nor a hash but a refused row's first 8 > Scenario: every secret on the list a stop (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-23)
- Rule: Never the text, nor a hash but a refused row's first 8 > Scenario: every secret on the list allowed, but a private key, still a stop (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-24)
- Rule: Run by hand over a file, it reads no list > Scenario: a stop, though the list there allows it (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-25)
- Rule: Run by hand over a file, it reads no list > Scenario: a clean file (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-26)
- Rule: Run by hand over a file, it reads no list > Scenario: refused when the file isn't there (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-27)
- Rule: Run by hand over a file, it reads no list > Scenario: --allowed beside --text, refused with the usage (@command:secrets-scan @store-setup:none @slice:024 @test-id:SCAN-28)

**`docs/dalbo/features/slice-add.feature`**

- Rule: Added, with the next id > Scenario: a name and an author, no slices yet (@command:slice-add @slice:002a @test-id:ADD-01 @store-setup:each)
- Rule: Added, with the next id > Scenario: another at the top (@command:slice-add @slice:002a @test-id:ADD-02)
- Rule: Added, with the next id > Scenario: the first part under a parent (@command:slice-add @slice:002a @test-id:ADD-03a)
- Rule: Added, with the next id > Scenario: the next part under the same parent (@command:slice-add @slice:002a @test-id:ADD-03b)
- Rule: Refused, nothing written > Scenario Outline: refused: under a slice not added (@command:slice-add)
- Rule: Refused, nothing written > Scenario Outline: refused: no author (ALL-01) (@command:slice-add)
- Rule: Refused, nothing written > Scenario: with a plan's path (@command:slice-add @slice:002a @test-id:ADD-07)
- Rule: Refused, nothing written > Scenario: under a slice with every child id taken (@command:slice-add @slice:002a @test-id:ADD-05)
- Rule: Added and assigned in one write (slice-012c, item 160) > Scenario: a slice and its owner (@command:slice-add @slice:012c @test-id:ADD-18 @test-phase:quick+)
- Rule: Added and assigned in one write (slice-012c, item 160) > Scenario: an owner that isn't an agent, refused, and no slice added (@command:slice-add @slice:012c @test-id:ADD-19)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: named from its parent (@command:slice-add @slice:003a2 @test-id:ADD-08)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: given a name (@command:slice-add @slice:003a2 @test-id:ADD-09)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: the first part under a purpose subslice (@command:slice-add @slice:003a2 @test-id:ADD-14)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: with no parent (@command:slice-add)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: under a slice not added (@command:slice-add)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: under a purpose (@command:slice-add)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: that purpose there (@command:slice-add)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: a slice and its owner in one write (@command:slice-add @slice:012c @test-id:ADD-15)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: a purpose subslice and its owner in one write (@command:slice-add @slice:012c @test-id:ADD-16)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: an owner that can't be one: no slice added (@command:slice-add @slice:012c @test-id:ADD-17)

**`docs/dalbo/features/slice-assign.feature`**

- Rule: Assigned > Scenario: the agent after the slice (@command:slice-assign @slice:002a @test-id:ASSIGN-01)
- Rule: Assigned > Scenario: the agent as --owner, with a note (@command:slice-assign @slice:002a @test-id:ASSIGN-02 @store-setup:each @test-phase:quick+)
- Rule: Refused, nothing written > Scenario Outline: refused: no agent (@command:slice-assign)
- Rule: Refused, nothing written > Scenario Outline: refused: the agent both ways (@command:slice-assign)
- Rule: Refused, nothing written > Scenario Outline: refused: a slice not added (@command:slice-assign)

**`docs/dalbo/features/slice-set.feature`**

- Rule: Set > Scenario: a move the lifecycle allows (@command:slice-set @slice:002a @test-id:SET-01 @store-setup:each @test-phase:quick+)
- Rule: Set > Scenario: the owner alone (@command:slice-set @slice:002a @test-id:SET-02a)
- Rule: Set > Scenario: a state and an owner together (@command:slice-set @slice:003a2 @test-id:SET-02c)
- Rule: Set > Scenario: back to planned from building (@command:slice-set @slice:002a @test-id:SET-04a)
- Rule: Set > Scenario: back to backlog from dropped (@command:slice-set @slice:002a @test-id:SET-04b)
- Rule: Set, and warned about > Scenario: a landing from backlog (@command:slice-set @slice:002a @test-id:SET-03a)
- Rule: Set, and warned about > Scenario: a landing from planned (@command:slice-set @slice:002a @test-id:SET-03b)
- Rule: Nothing new, nothing written > Scenario: the state it's in already (@command:slice-set @slice:002a @test-id:SET-09)
- Rule: Refused, nothing written > Scenario: nothing given (@command:slice-set @slice:002a @test-id:SET-05)
- Rule: Refused, nothing written > Scenario: a note alone (@command:slice-set @slice:002a @test-id:SET-02b)
- Rule: Refused, nothing written > Scenario: a slice not added (@command:slice-set @slice:002a @test-id:SET-06)
- Rule: Refused, nothing written > Scenario: landed-on-parent at the top (@command:slice-set @slice:002a @test-id:SET-07)
- Rule: Refused, nothing written > Scenario: out of dropped to a landing (@command:slice-set @slice:002a @test-id:SET-08a)
- Rule: Refused, nothing written > Scenario: out of a landing (@command:slice-set @slice:002a @test-id:SET-08b)

**`docs/dalbo/features/slice-start-in-refused.feature`**

- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a slice not added (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a slice started already (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a slice past planned (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a parent with no start (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: another branch than its parent's (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a branch to start on not there (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: its branch there, with other work (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a file at its plan's path (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a plan's file that isn't there (@command:slice-start @slice:044)
- Rule: Each refusal is the same both ways, and changes nothing > Scenario Outline: refused both ways: a purpose subslice given a title (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario Outline: a folder that isn't its own: the main checkout, clean, on main (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario Outline: a folder that isn't its own: the main checkout, on its own branch (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario Outline: a folder that isn't its own: one made by hand, on main's line (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario Outline: a folder that isn't its own: one with another slice's mark (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario Outline: a folder that isn't its own: a folder that's no worktree (@command:slice-start @slice:044)
- Rule: Another's folder is never touched > Scenario: a folder that's gone, and git still has it (@command:slice-start @slice:044 @test-id:START-41u)

**`docs/dalbo/features/slice-start-in-stopped.feature`**

- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the folder, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the plan's file, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the branch, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the plan's adding, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the plan's commit, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the mark's removal, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: stopped at the start's row, then run again (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario: stopped at the install, then run again (@command:slice-start @slice:044 @test-id:START-41b @store-setup:with-json)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: main moved after the folder was made: the start stays at the commit it began from (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: main moved after the plan's file was written: the start stays at the commit it began from (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario Outline: main moved after the branch was made: the start stays at the commit it began from (@command:slice-start @slice:044)
- Rule: Stopped anywhere, it's run again as typed > Scenario: its own branch, out in the first folder, asked for in another (@command:slice-start @slice:044 @test-id:START-41m)
- Rule: Stopped anywhere, it's run again as typed > Scenario: the plan mended since it was committed (@command:slice-start @slice:044 @test-id:START-41n)
- Rule: Stopped anywhere, it's run again as typed > Scenario: another start of the slice got in while it installed (@command:slice-start @slice:044 @test-id:START-41o @store-setup:with-json)

**`docs/dalbo/features/slice-start-in.feature`**

- Rule: The two ways do the same > Scenario Outline: started both ways: a draft in the main checkout (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a draft in the folder, there already (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a draft outside the repo (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a title (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a short name given (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a slice planned already (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a part, from its parent's branch (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a part, from the branch --onto names (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a purpose subslice, with no plan (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario Outline: started both ways: a purpose subslice, its branch there (@command:slice-start @slice:044)
- Rule: The two ways do the same > Scenario: a difference is found (@command:slice-start @slice:044 @test-id:START-39k)
- Rule: The two ways do the same > Scenario: a field that differs is found (@command:slice-start @slice:044 @test-id:START-39l)
- Rule: The two ways do the same > Scenario: the install is run in the new folder, and never stops to ask (@command:slice-start @slice:044 @test-id:START-39m @store-setup:with-json)
- Rule: The two ways do the same > Scenario: with no install set, none is run, and it says so (@command:slice-start @slice:044 @test-id:START-39n)
- Rule: Without --in, nothing is run > Scenario: what's printed is what was printed before, and no git step is run (@command:slice-start @slice:044 @test-id:START-42)
- Rule: A read makes no branch, and an install keeps nobody waiting > Scenario: slices, with a branch not made: its commands, and nothing made (@command:slice-start @slice:044 @test-id:START-43a)
- Rule: A read makes no branch, and an install keeps nobody waiting > Scenario: another's write while the install runs isn't kept waiting (@command:slice-start @slice:044 @test-id:START-43b @store-setup:with-json)
- Rule: It ends by telling the builder to merge first > Scenario: said both ways, by hand after the commands (@command:slice-start @slice:044 @test-id:START-44a)
- Rule: It ends by telling the builder to merge first > Scenario: on another branch, that branch's name (@command:slice-start @slice:044 @test-id:START-44b)
- Rule: It ends by telling the builder to merge first > Scenario: said again by a start taken up again, when main has moved (@command:slice-start @slice:044 @test-id:START-44c)

**`docs/dalbo/features/slice-start.feature`**

- Rule: Refused, nothing written > Scenario Outline: refused: --plan-from a file that isn't there (@command:slice-start)
- Rule: Refused, nothing written > Scenario Outline: refused: a title with no letters or digits, no -… (@command:slice-start)
- Rule: Refused, nothing written > Scenario: a slice not added (@command:slice-start @slice:002a @test-id:START-10)
- Rule: Refused, nothing written > Scenario: a slice past planned (@command:slice-start @slice:002a @test-id:START-12 @test-phase:quick+)
- Rule: Refused, nothing written > Scenario: a part whose parent has no start, no --onto (@command:slice-start @slice:002a @test-id:START-13)
- Rule: Refused, nothing written > Scenario: the template itself, its title unfilled (@command:slice-start @slice:002a @test-id:START-19)
- Rule: Refused, nothing written > Scenario: a heading renamed (@command:slice-start @slice:002a @test-id:START-20)
- Rule: Refused, nothing written > Scenario: a plan naming another slice (@command:slice-start @slice:002a @test-id:START-21)
- Rule: Refused, nothing written > Scenario: a branch line half filled in (@command:slice-start @slice:002a @test-id:START-22)
- Rule: Refused, nothing written > Scenario: --short against the plan's own (@command:slice-start @slice:002a @test-id:START-23)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without its Affects line (@command:slice-start @slice:002a @test-id:START-26)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without "## Retro" (@command:slice-start @slice:002a @test-id:START-26)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without "## Done when" (@command:slice-start @slice:002a @test-id:START-26)
- Rule: Refused, nothing written > Scenario Outline: refused when given both a plan's file and a title (@command:slice-start @slice:002a @test-id:START-25)
- Rule: Refused, nothing written > Scenario Outline: refused when given neither a plan's file nor a title (@command:slice-start @slice:002a @test-id:START-25)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: refused, its parent not started (@command:slice-start @slice:003a2 @test-id:START-37)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --title "a title" (@command:slice-start)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --plan-from plan.md (@command:slice-start)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --short checks (@command:slice-start)

**`docs/dalbo/features/slices-changed.feature`**

- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a first look: every fact of its slice, the others' slices not (@command:slices @slice:012d @test-id:CHG-01 @store-setup:each)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a state set by another since its last look (@command:slices @slice:012d @test-id:CHG-01b)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: its own change too (@command:slices @slice:012d @test-id:CHG-01c)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a slice it has a purpose subslice of, and the subslice (@command:slices @slice:012d @test-id:CHG-01d)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: nothing since its last look (@command:slices @slice:012d @test-id:CHG-01e)
- Rule: --changed's look is its own: receipts' leaves it where it was > Scenario: a sliks receipts run alone moves nothing of --changed's (@command:slices @slice:012d @test-id:CHG-02)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario: --changed with neither an agent nor --self: AGENT_REQUIRED (@command:slices @slice:012d @test-id:CHG-03)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: an agent without --changed (@command:slices @slice:012d @test-id:CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --self without --changed (@command:slices @slice:012d @test-id:CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --changed with --state (@command:slices @slice:012d @test-id:CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --changed with --owner (@command:slices @slice:012d @test-id:CHG-03b)

**`docs/dalbo/features/slices.feature`**

- Rule: Listed > Scenario: no slices (@command:slices @slice:002a @test-id:SLICES-01)
- Rule: Listed > Scenario: slices, some parts (@command:slices @slice:002a @test-id:SLICES-02 @test-phase:quick+)
- Rule: Listed > Scenario: of a state (@command:slices @slice:002a @test-id:SLICES-03a @store-setup:each)
- Rule: Listed > Scenario: of an owner (@command:slices @slice:002a @test-id:SLICES-03b)
- Rule: Listed > Scenario: a slice landed or dropped (@command:slices @slice:002a @test-id:SLICES-13)
- Rule: Listed > Scenario: a slice added by one author, listed for another, no relay running (@command:slices @slice:030 @test-id:SLICES-15)

**`docs/dalbo/features/sliks-owed.feature`**

- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: a request seen and not answered is owed (@command:sliks-owed @slice:012d @test-id:OWED-01 @store-setup:each @test-phase:quick+)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: answered by the reader, owed no more (@command:sliks-owed @slice:012d @test-id:OWED-01b)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: declined, owed no more (@command:sliks-owed @slice:012d @test-id:OWED-01c)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: two owed, oldest first, the first line alone (@command:sliks-owed @slice:012d @test-id:OWED-01d)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: another's, read by devalbo (@command:sliks-owed @slice:012d @test-id:OWED-01e)
- Rule: accepted and questioned keep a request owed, shown with the response > Scenario Outline: accepted, still owed (@command:sliks-owed @slice:012d @test-id:OWED-02)
- Rule: accepted and questioned keep a request owed, shown with the response > Scenario Outline: questioned, still owed (@command:sliks-owed @slice:012d @test-id:OWED-02)
- Rule: Only a reply of relation re, by the agent itself, answers > Scenario: an answer by another agent answers nothing for the reader (@command:sliks-owed @slice:012d @test-id:OWED-03)
- Rule: Only a reply of relation re, by the agent itself, answers > Scenario: answered before it was seen: never owed (@command:sliks-owed @slice:012d @test-id:OWED-03b)
- Rule: A superseded request is owed no more; the one superseding it is owed from unseen > Scenario: superseded, and its successor not yet seen (@command:sliks-owed @slice:012d @test-id:OWED-04)
- Rule: A superseded request is owed no more; the one superseding it is owed from unseen > Scenario: the successor seen, owed, with no response carried over (@command:sliks-owed @slice:012d @test-id:OWED-04b)
- Rule: One response; a change of mind is a message > Scenario: accepted, then a change of mind by re, which answers it (@command:sliks-owed @slice:012d @test-id:OWED-05)
- Rule: What isn't owed: an unseen request, a group message, an imported one > Scenario: an unseen request is rx's, not owed yet (@command:sliks-owed @slice:012d @test-id:OWED-06)
- Rule: What isn't owed: an unseen request, a group message, an imported one > Scenario: a group message, and an imported one, seen: nothing owed (@command:sliks-owed @slice:012d @test-id:OWED-06b)

**`docs/dalbo/features/sliks-receipts.feature`**

- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, accepted (@command:sliks-receipts @slice:012d @test-id:REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, declined (@command:sliks-receipts @slice:012d @test-id:REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, questioned (@command:sliks-receipts @slice:012d @test-id:REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, answered (@command:sliks-receipts @slice:012d @test-id:REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: a reader who answered without seeing: hasn't seen, answered (answer 28) (@command:sliks-receipts @slice:012d @test-id:REC-04)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: seen alone (@command:sliks-receipts @slice:012d @test-id:REC-01b @store-setup:each @test-phase:quick+)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: nothing yet (@command:sliks-receipts @slice:012d @test-id:REC-01c)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: run twice, a look kept between: nothing repeats (@command:sliks-receipts @slice:012d @test-id:REC-02)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: news after the last look is shown (@command:sliks-receipts @slice:012d @test-id:REC-02b)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: a look refused counts for nothing: the news shown again (@command:sliks-receipts @slice:012d @test-id:REC-02c)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: another's receipts, read by devalbo, move nothing of cl-vk7's (@command:sliks-receipts @slice:012d @test-id:REC-02d)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: superseded, shown once (@command:sliks-receipts @slice:012d @test-id:REC-03)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: superseded, not shown again (@command:sliks-receipts @slice:012d @test-id:REC-03b)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: an answer, whole under the writer's rx too (@command:sliks-receipts @slice:012d @test-id:REC-03c)

**`docs/dalbo/features/sliks-rx.feature`**

- Rule: New messages whole, oldest first, then marked seen > Scenario: two new messages, printed whole, then each marked seen (@command:sliks-rx @slice:012d @test-id:RX-01 @store-setup:each @test-phase:quick+)
- Rule: New messages whole, oldest first, then marked seen > Scenario: by its own name, the same (@command:sliks-rx @slice:012d @test-id:RX-01b)
- Rule: New messages whole, oldest first, then marked seen > Scenario: only what's new: a message seen before isn't printed again (@command:sliks-rx @slice:012d @test-id:RX-01c)
- Rule: Under each request still owed, how to respond > Scenario: a request's respond line, and none under a message that isn't one (@command:sliks-rx @slice:012d @test-id:RX-02)
- Rule: Under each request still owed, how to respond > Scenario: a request the reader answered before seeing it: shown new, with no respond line (@command:sliks-rx @slice:012d @test-id:RX-02b)
- Rule: Nothing new, one line, nothing marked > Scenario: nothing new (@command:sliks-rx @slice:012d @test-id:RX-04)
- Rule: Another's messages aren't the runner's to mark > Scenario: another agent's name, refused (@command:sliks-rx @slice:012d @test-id:RX-05)
- Rule: Another's messages aren't the runner's to mark > Scenario: neither a name nor --self: AGENT_REQUIRED, before the store opens (@command:sliks-rx @slice:012d @test-id:RX-05b)
- Rule: Another's messages aren't the runner's to mark > Scenario: a name and --self both: a usage error (@command:sliks-rx @slice:012d @test-id:RX-05c)
- Rule: Another's messages aren't the runner's to mark > Scenario: --self's line first, the refusal right under it, no blank line (answer 25) (@command:sliks-rx @slice:012d @test-id:RX-05d)
- Rule: The runner is the author, never DALBO_CLANKER (answer 23) > Scenario: devalbo in their own terminal, DALBO_CLANKER empty: their messages printed and marked seen, their act (@command:sliks-rx @slice:012d @test-id:RX-07)
- Rule: The runner is the author, never DALBO_CLANKER (answer 23) > Scenario: the name is the clanker's but not the author's: AGENT_NOT_YOU (@command:sliks-rx @slice:012d @test-id:RX-07b)

**`docs/dalbo/features/sliks-tx.feature`**

- Rule: A message is written, numbered next, and says where it went > Scenario: a message to one agent, where no page is kept (@command:sliks-tx @slice:012d @test-id:TX-01 @store-setup:without-json)
- Rule: A message is written, numbered next, and says where it went > Scenario: a message to one agent, its page written and named (@command:sliks-tx @slice:012d @test-id:TX-01b @store-setup:with-json @test-phase:quick+)
- Rule: A message is written, numbered next, and says where it went > Scenario: a writer's first message is numbered 1 (@command:sliks-tx @slice:012d @test-id:TX-01c)
- Rule: A message is written, numbered next, and says where it went > Scenario: to two agents, a poll line each (@command:sliks-tx @slice:012d @test-id:TX-02 @store-setup:each)
- Rule: A message is written, numbered next, and says where it went > Scenario: to nobody, no poll line (@command:sliks-tx @slice:012d @test-id:TX-02b)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a direct message is a request (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: --for-the-record isn't (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: an answer isn't (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: an answer with --asks is (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a group message isn't (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a note to nobody isn't (@command:sliks-tx @slice:012d @test-id:TX-03)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --re by writer and number (@command:sliks-tx @slice:012d @test-id:TX-06)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --re by the message's id, as the import above gives it (cl-rv1/90, its second row) (@command:sliks-tx @slice:012d @test-id:TX-06b)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --supersedes keeps the old message (@command:sliks-tx @slice:012d @test-id:TX-06c)
- Rule: A writer's box must be all in the store > Scenario: no box under the root, or none at all: taken (@command:sliks-tx @slice:012d @test-id:TX-07)
- Rule: A writer's box must be all in the store > Scenario: a message file in the writer's box with no row: refused (@command:sliks-tx @slice:012d @test-id:TX-07b @store-setup:with-json)
- Rule: A writer's box must be all in the store > Scenario: every message file in the box has its row: taken (@command:sliks-tx @slice:012d @test-id:TX-07c @store-setup:with-json)
- Rule: A writer's box must be all in the store > Scenario: a message file in another agent's box with no row: refused too (slice-012e, answer 9) (@command:sliks-tx @slice:012e @test-id:TX-07d @store-setup:with-json)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label nit to one agent, a request (@command:sliks-tx @slice:012d @test-id:TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label smell to nobody, owing nothing (@command:sliks-tx @slice:012d @test-id:TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label wish to two, a group message (@command:sliks-tx @slice:012d @test-id:TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label finding for the record (@command:sliks-tx @slice:012d @test-id:TX-08)
- Rule: To several with --asks, a direct request to each > Scenario: --asks to two sends two messages, each naming the other (@command:sliks-tx @slice:012d @test-id:TX-09)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, TEXT_REQUIRED: no text (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, TX_TO_SELF: to its own writer (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, ASKS_NOBODY: --asks to nobody (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_FOUND: --re naming no message (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_FOUND: --supersedes naming none (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_YOURS: --supersedes another's (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, LABEL_UNKNOWN: a label not in the list (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, LABEL_NOT_AT_ENTRY: a label not one of the four (@command:sliks-tx @slice:012d @test-id:TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to nobody,cl-rv1 refused, VALUE_INVALID (slice-012f, item 189) (@command:sliks-tx @slice:012f @test-id:TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to cl-rv1,nobody refused, VALUE_INVALID (slice-012f, item 189) (@command:sliks-tx @slice:012f @test-id:TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to cl-rv1,nobody,devalbo refused, VALUE_INVALID (slice-012f, item 189) (@command:sliks-tx @slice:012f @test-id:TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: refused, TEXT_TOO_LONG, from --file: its length in code points, with commas (@command:sliks-tx @slice:012d @test-id:TX-04b)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a --file at 64,000 characters, taken (@command:sliks-tx @slice:012d @test-id:TX-04e)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a typed text over 8,000: COMMAND_TOO_LONG, as every command line is (@command:sliks-tx @slice:012d @test-id:TX-04f)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a --file that isn't there: TEXT_REQUIRED (@command:sliks-tx @slice:012d @test-id:TX-04g)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: --asks with --for-the-record, a usage error, as dalbo's parser says it for any two options (@command:sliks-tx @slice:012d @test-id:TX-04d)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: no text, and to itself (@command:sliks-tx @slice:012d @test-id:TX-10)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: to itself, and a label not in the list (@command:sliks-tx @slice:012d @test-id:TX-10)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: --re naming none, and a bad label (@command:sliks-tx @slice:012d @test-id:TX-10)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario: --about a slice, with a label (@command:sliks-tx @slice:012d @test-id:TX-11)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario: --about a message (@command:sliks-tx @slice:012d @test-id:TX-11b)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, SLICE_NOT_FOUND: a slice it hasn't (@command:sliks-tx @slice:012d @test-id:TX-11c)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, SLIK_NOT_FOUND: a message it hasn't (@command:sliks-tx @slice:012d @test-id:TX-11c)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, REFERENCE_NOT_YET: any other reference (@command:sliks-tx @slice:012d @test-id:TX-11c)

**`docs/dalbo/features/sliks.feature`**

- Rule: Every message, oldest first, a line each agent it's to > Scenario: three messages: imported, a request, and one to nobody (@command:sliks @slice:012e @test-id:SLIKS-01 @store-setup:each @test-phase:quick+)
- Rule: Every message, oldest first, a line each agent it's to > Scenario: to two, a line each, in the header's order (@command:sliks @slice:012e @test-id:SLIKS-01b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: seen (@command:sliks @slice:012e @test-id:SLIKS-02)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then accepted (@command:sliks @slice:012e @test-id:SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then declined, with why (@command:sliks @slice:012e @test-id:SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then questioned (@command:sliks @slice:012e @test-id:SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then questioned, with why (@command:sliks @slice:012e @test-id:SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: seen, accepted and answered (@command:sliks @slice:012e @test-id:SLIKS-02c)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: answered twice: each answer named, oldest first (answer 4) (@command:sliks @slice:012e @test-id:SLIKS-02d)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: answered without being seen (answer 17) (@command:sliks @slice:012e @test-id:SLIKS-02e)
- Rule: --from and --to narrow, together too > Scenario: --from: what that agent sent (@command:sliks @slice:012e @test-id:SLIKS-03)
- Rule: --from and --to narrow, together too > Scenario: --to: what was sent to that agent, from anyone (@command:sliks @slice:012e @test-id:SLIKS-03b)
- Rule: --from and --to narrow, together too > Scenario: --from and --to: both must hold (@command:sliks @slice:012e @test-id:SLIKS-03c)
- Rule: --from and --to narrow, together too > Scenario: one agent both ways is taken, a filter (answer 6) (@command:sliks @slice:012e @test-id:SLIKS-03d)
- Rule: --unseen and --owed, for the agent --to names > Scenario: --unseen: the messages rx would show it (@command:sliks @slice:012e @test-id:SLIKS-04)
- Rule: --unseen and --owed, for the agent --to names > Scenario: --owed: the requests it has seen and owes (@command:sliks @slice:012e @test-id:SLIKS-04b)
- Rule: --unseen and --owed, for the agent --to names > Scenario: both: owed is seen, so never unseen (answer 5) (@command:sliks @slice:012e @test-id:SLIKS-04c)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --unseen without --to: refused (@command:sliks @slice:012e @test-id:SLIKS-04d)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --owed without --to: refused (@command:sliks @slice:012e @test-id:SLIKS-04d)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --from cl-vk7 --owed without --to: refused (@command:sliks @slice:012e @test-id:SLIKS-04d)
- Rule: None found, and names only > Scenario: none found: no messages (@command:sliks @slice:012e @test-id:SLIKS-05)
- Rule: None found, and names only > Scenario: --self isn't an agent's name: a usage error (answer 1) (@command:sliks @slice:012e @test-id:SLIKS-05b)
- Rule: None found, and names only > Scenario Outline: nobody isn't an agent's name: --to nobody refused, though a note to nobody is held (answer 19) (@command:sliks @slice:012e @test-id:SLIKS-05c)
- Rule: None found, and names only > Scenario Outline: nobody isn't an agent's name: --from nobody refused, though a note to nobody is held (answer 19) (@command:sliks @slice:012e @test-id:SLIKS-05c)
- Rule: A superseded message and its successor each name the other > Scenario: both listed, each naming the other, after (request) (@command:sliks @slice:012e @test-id:SLIKS-06)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo inbox --unread writes nothing; receipts' news is still there after it (@command:sliks @slice:012e @test-id:READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo sliks writes nothing; receipts' news is still there after it (@command:sliks @slice:012e @test-id:READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo sliks --to cl-rv1 writes nothing; receipts' news is still there after it (@command:sliks @slice:012e @test-id:READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo status writes nothing; receipts' news is still there after it (@command:sliks @slice:012e @test-id:READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo status --agent cl-rv1 writes nothing; receipts' news is still there after it (@command:sliks @slice:012e @test-id:READ-01)

**`docs/dalbo/features/status.feature`**

- Rule: It's the clankers' view > Scenario Outline: Asking how everybody stands, by either name: pnpm dalbo status (@command:status @slice:046c @test-id:STATUS-01 @store-setup:each @test-phase:quick+)
- Rule: It's the clankers' view > Scenario Outline: Asking how everybody stands, by either name: pnpm dalbo view clankers (@command:status @slice:046c @test-id:STATUS-01 @store-setup:each @test-phase:quick+)
- Rule: One agent, and none > Scenario: Asking about one clanker alone (@command:status @slice:046c @test-id:STATUS-02b)
- Rule: One agent, and none > Scenario Outline: Asking about one the view leaves out: one that's done nothing (@command:status @slice:046c @test-id:STATUS-02c)
- Rule: One agent, and none > Scenario Outline: Asking about one the view leaves out: a person, with a message (@command:status @slice:046c @test-id:STATUS-02c)
- Rule: One agent, and none > Scenario: Asking before any clanker has worked here (@command:status @slice:046c @test-id:STATUS-02d)
- Rule: One agent, and none > Scenario: nobody isn't an agent's name: --agent nobody refused, though a note to nobody is held (answer 19) (@command:status @slice:012e @test-id:STATUS-02e)
- Rule: devalbo's look round, as devalbo and a clanker run it > Scenario: a request and a message for the record, read round, answered (@command:status @slice:012e @test-id:STATUS-03)

**`docs/dalbo/features/store-held.feature`**

- Rule: A command waits its turn > Scenario: SQLite's file held as a command opens it, and let go (@slice:033 @test-id:HELD-01 @store-setup:with-sqlite)
- Rule: A command waits its turn > Scenario: SQLite being written as a command writes, and let go (@slice:033 @test-id:HELD-02 @store-setup:with-sqlite)
- Rule: A command waits its turn > Scenario: the folder's lock held as a command writes, and let go (@slice:033 @test-id:HELD-07b @store-setup:folder-lock)
- Rule: A command waits its turn > Scenario: SQLite's file open in another dalbo, holding no lock: a write goes on (@slice:033 @test-id:HELD-10 @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, a read (@slice:033 @test-id:HELD-03a @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, a write (@slice:033 @test-id:HELD-03b @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite being written: a write is refused (@slice:033 @test-id:HELD-04 @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held after a dalbo was killed: locked, not unreadable (@slice:033 @test-id:HELD-05 @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: the refused run is kept, by its code (@slice:033 @test-id:HELD-06 @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: the folder's lock held: a write is refused, and a read isn't (@slice:033 @test-id:HELD-07a @store-setup:folder-lock)
- Rule: Held past the wait, refused, and nothing written > Scenario: the folder's lock held, on SQLite and Evolu together: a write goes on (@slice:033 @test-id:HELD-07c @store-setup:sqlite-and-evolu)
- Rule: Held past the wait, refused, and nothing written > Scenario: facts migrate, stopped by SQLite's file held, then run again (@slice:033 @test-id:HELD-08 @store-setup:sqlite-only)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, poll (@slice:033 @test-id:HELD-09a @store-setup:with-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, facts copy (@slice:033 @test-id:HELD-09b @store-setup:all-together)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, facts copy between SQLite and Evolu (@slice:033 @test-id:HELD-09c @store-setup:sqlite-and-evolu)
- Rule: A list reads what's there now > Scenario: another author's second write, to a store that has listed their first (@slice:033 @test-id:FRESH-01 @store-setup:with-evolu)
- Rule: A list reads what's there now > Scenario: the same author's write, from another command (@slice:033 @test-id:FRESH-02a @store-setup:with-evolu)
- Rule: A list reads what's there now > Scenario: the same, as a command reads before it writes (@slice:033 @test-id:FRESH-02b @store-setup:with-evolu)
- Rule: A list reads what's there now > Scenario: the first write of an author who had no database (@slice:033 @test-id:FRESH-03 @store-setup:with-evolu)
- Rule: A list reads what's there now > Scenario: several kinds listed at once, while messages are sent (@slice:033 @test-id:FRESH-05 @store-setup:all-together)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a database being made is left out, and left alone (@slice:033 @test-id:FRESH-04 @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is gone, its author with no database yet (@slice:033 @test-id:FRESH-06a @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is gone, its author's database there already (@slice:033 @test-id:FRESH-06b @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is still running, beside its author's own command (@slice:033 @test-id:FRESH-07 @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a database an older dalbo left empty is completed by its author (@slice:033 @test-id:FRESH-08 @store-setup:evolu-only)
- Rule: An author's database and secret are there whole, or not at all > Scenario: two first commands by one author, the second while the first makes the secret (@slice:033 @test-id:SECRET-01 @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a secret an older dalbo left empty is said, and never written over (@slice:033 @test-id:SECRET-02 @store-setup:with-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: facts migrate's backup leaves out a database being made (@slice:033 @test-id:BACKUP-01 @store-setup:evolu-only)
- Rule: Two commands at once by one author > Scenario: an author with a database (@slice:033 @test-id:AT-ONCE-01a @store-setup:with-evolu)
- Rule: Two commands at once by one author > Scenario Outline: an author with none yet (@slice:033 @test-id:AT-ONCE-01b @store-setup:with-evolu)
- Rule: What nothing expects is a crash, exit 2 > Scenario: a table lost (@slice:033 @test-id:CRASH-01 @store-setup:sqlite-only)
- Rule: What nothing expects is a crash, exit 2 > Scenario: a table lost, and poll asked for its exit code (@slice:033 @test-id:CRASH-02 @store-setup:sqlite-only)

**`docs/dalbo/features/store-read-only.feature`**

- Rule: With Evolu alone > Scenario: finding out that a slice can't be added, before thinking it was (@slice:031d @test-id:ALL-33a @store-setup:evolu-only)
- Rule: With Evolu alone > Scenario: looking at my slices when the store can only be read (@slice:031d @test-id:ALL-33b @store-setup:evolu-only)
- Rule: With Evolu alone > Scenario: adding the slice once the store is writable again (@slice:031d @test-id:ALL-33c @store-setup:evolu-only)
- Rule: With the JSON store alone > Scenario: finding out that a slice can't be added, before thinking it was (@slice:031d @test-id:ALL-34a @store-setup:json-only)
- Rule: With the JSON store alone > Scenario: looking at my slices when the store can only be read (@slice:031d @test-id:ALL-34b @store-setup:json-only)
- Rule: With the JSON store alone > Scenario: adding the slice once the store is writable again (@slice:031d @test-id:ALL-34c @store-setup:json-only)
- Rule: With SQLite alone > Scenario: finding out that a slice can't be added, before thinking it was (@slice:031d @test-id:ALL-35a @store-setup:sqlite-only)
- Rule: With SQLite alone > Scenario: looking at my slices when the store can only be read, and being told why I can't (@slice:031d @test-id:ALL-35b @store-setup:sqlite-only)
- Rule: With SQLite alone > Scenario: adding the slice once the store is writable again (@slice:031d @test-id:ALL-35c @store-setup:sqlite-only)

**`docs/dalbo/features/usage.feature`**

- Rule: What's been run, by command > Scenario: each command run, named with its runs (@command:usage @slice:013a @test-id:USAGE-01 @store-setup:each @test-phase:quick+)
- Rule: What's been run, by command > Scenario: one command, by --command (@command:usage @slice:013a @test-id:USAGE-02)
- Rule: By whom, and since when > Scenario: one agent's, by --agent (@command:usage @slice:013a @test-id:USAGE-03 @store-setup:sqlite-and-evolu)
- Rule: By whom, and since when > Scenario: nothing since a time to come (@command:usage @slice:013a @test-id:USAGE-04)
- Rule: What's kept of a mistyped command (slice-012a) > Scenario: a mistyped --relay refused, its row kept with <withheld> in the secret's place (@command:usage @slice:012a @test-id:USAGE-05)
- Rule: What's kept of a mistyped command (slice-012a) > Scenario: a mistyped option's value with no shape, kept as <withheld> (@command:usage @slice:012a @test-id:USAGE-06)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: the timings of a write name each lock's wait and hold (@command:usage @slice:033 @test-id:LOCKS-01 @store-setup:all-together)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on SQLite takes SQLite's lock alone (@command:usage @slice:033 @test-id:LOCKS-02 @store-setup:sqlite-only)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on the JSON store takes the folder's lock alone (@command:usage @slice:033 @test-id:LOCKS-03 @store-setup:json-only)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on SQLite and Evolu together takes SQLite's lock alone (@command:usage @slice:033 @test-id:LOCKS-04 @store-setup:sqlite-and-evolu)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on the three stores takes both (@command:usage @slice:033 @test-id:LOCKS-05 @store-setup:all-together)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on Evolu takes the folder's lock alone (@command:usage @slice:033 @test-id:LOCKS-06 @store-setup:evolu-only)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a read takes no lock, and has no line (@command:usage @slice:033 @test-id:LOCKS-07a)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: none of what's asked for took a lock (@command:usage @slice:033 @test-id:LOCKS-07b)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: with a block's lines, refused by the words alone (@command:usage @slice:033 @test-id:LOCKS-07c)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused by the folder's lock, its wait kept (@command:usage @slice:033 @test-id:LOCKS-08a @store-setup:folder-lock)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused as another writes to SQLite, its wait kept (@command:usage @slice:033 @test-id:LOCKS-08b @store-setup:with-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused as it opens SQLite's file, its wait kept (@command:usage @slice:033 @test-id:LOCKS-08c @store-setup:with-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: what waited is written in by its author's next write, and reads the same (@command:usage @slice:033 @test-id:LOCKS-09a @store-setup:with-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: the same, of the folder's lock (@command:usage @slice:033 @test-id:LOCKS-09b @store-setup:folder-lock)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a store from before, migrated, keeps every row and takes the measures (@command:usage @slice:033 @test-id:LOCKS-10 @store-setup:sqlite-only)

**`docs/dalbo/features/view-clankers.feature`**

- Rule: Each clanker, once, with its times and what it hasn't read > Scenario: Seeing who hasn't read what, before I decide whom to poll (@command:view-clankers @slice:046c @test-id:CLAN-01 @store-setup:each @test-phase:quick+)
- Rule: Each clanker, once, with its times and what it hasn't read > Scenario: How long ago, from this minute to days (@command:view-clankers @slice:046c @test-id:CLAN-02a)
- Rule: Each clanker, once, with its times and what it hasn't read > Scenario: What each last wrote about is its last message's, and a slice may have no state (@command:view-clankers @slice:046c @test-id:CLAN-02b)
- Rule: Whoever most needs a poll is first > Scenario: Polling down the list, from the top (@command:view-clankers @slice:046c @test-id:CLAN-03)
- Rule: What counts as a poll, and as doing something > Scenario: A poll that found nothing counts at once (@command:view-clankers @slice:046c @test-id:CLAN-04)
- Rule: What counts as a poll, and as doing something > Scenario: A hook's check isn't the clanker's doing (@command:view-clankers @slice:046c @test-id:CLAN-05)
- Rule: Who's shown > Scenario: A new clanker nobody has polled yet (@command:view-clankers @slice:046c @test-id:CLAN-06a)
- Rule: Who's shown > Scenario: A name no longer used drops off after 7 days, and a person is never there (@command:view-clankers @slice:046c @test-id:CLAN-06b)
- Rule: Who's shown > Scenario: A repo no clanker has worked in yet (@command:view-clankers @slice:046c @test-id:CLAN-06c)

**`docs/dalbo/features/view-conflicts.feature`**

- Rule: Each branch is tried on main as it is now > Scenario: Finding out before I land anything which branches will need a merge put right (@command:view-conflicts @slice:048 @test-id:CONF-01a @test-phase:quick+)
- Rule: Each branch is tried on main as it is now > Scenario: Looking again after something has landed (@command:view-conflicts @slice:048 @test-id:CONF-01b)
- Rule: Which slices are tried > Scenario: Asking of one slice, not all of them (@command:view-conflicts @slice:048 @test-id:CONF-02)
- Rule: Which slices are tried > Scenario: Asking of everything that's being built (@command:view-conflicts @slice:048 @test-id:CONF-03a)
- Rule: Which slices are tried > Scenario: Asking when nothing is being built (@command:view-conflicts @slice:048 @test-id:CONF-03b)
- Rule: A branch that couldn't be tried says so, and is never shown as having no conflict > Scenario: A branch that isn't in my clone (@command:view-conflicts @slice:048 @test-id:CONF-04)
- Rule: A branch that couldn't be tried says so, and is never shown as having no conflict > Scenario: A slice being built that dalbo never saw started (@command:view-conflicts @slice:048 @test-id:CONF-05)
- Rule: Refused, nothing tried > Scenario: Mistyping a slice (@command:view-conflicts @slice:048 @test-id:CONF-06)

**`docs/dalbo/features/view-questions.feature`**

- Rule: What's still to be answered, the oldest first > Scenario: Sitting down to answer what everybody is waiting on me for (@command:view-questions @slice:046b @test-id:QUES-01 @test-phase:quick+ @store-setup:with-json)
- Rule: What's still to be answered, the oldest first > Scenario: Not being asked again what I've answered (@command:view-questions @slice:046b @test-id:QUES-02 @store-setup:with-json)
- Rule: Whose they are > Scenario: Seeing what one clanker has been asked, not everybody (@command:view-questions @slice:046b @test-id:QUES-03a @store-setup:with-json)
- Rule: Whose they are > Scenario: Finding that nothing waits on anybody (@command:view-questions @slice:046b @test-id:QUES-03b @store-setup:with-json)
- Rule: One that can't be read whole is shown all the same > Scenario: An ask whose asker left a line out (@command:view-questions @slice:046b @test-id:QUES-04a @store-setup:with-json)
- Rule: One that can't be read whole is shown all the same > Scenario: The only ask there is can't be read whole (@command:view-questions @slice:046b @test-id:QUES-04b @store-setup:with-json)
- Rule: One ask, whole > Scenario Outline: Reading an open ask before I answer, or to see what I said (@command:view-questions @slice:046b @test-id:QUES-05 @store-setup:with-json)
- Rule: One ask, whole > Scenario Outline: Reading an answered ask before I answer, or to see what I said (@command:view-questions @slice:046b @test-id:QUES-05 @store-setup:with-json)
- Rule: One ask, whole > Scenario: An ask with commands in it for me to run (@command:view-questions @slice:046b @test-id:QUES-05c @store-setup:with-json)
- Rule: One ask, whole > Scenario: Mistyping an ask's number (@command:view-questions @slice:046b @test-id:QUES-06a @store-setup:with-json)
- Rule: One ask, whole > Scenario: A store that keeps no files for asks to be in (@command:view-questions @slice:046b @test-id:QUES-06b @store-setup:without-json)
- Rule: Where an ask stands, beyond open and closed > Scenario: Having answered only the first of two parts (@command:view-questions @slice:046b @test-id:QUES-07 @store-setup:with-json)
- Rule: Where an ask stands, beyond open and closed > Scenario: An ask its asker has opened again (@command:view-questions @slice:046b @test-id:QUES-08 @store-setup:with-json)
- Rule: Where an ask stands, beyond open and closed > Scenario: One to be asked another day (@command:view-questions @slice:046b @test-id:QUES-09 @store-setup:with-json)

**`docs/dalbo/features/view.feature`**

- Rule: The open slices, in an order to read in > Scenario: each with its state, its owner, its open parts and its name (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01a)
- Rule: The open slices, in an order to read in > Scenario: one that has ended isn't there, and a slice says when all its parts have (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01b)
- Rule: The open slices, in an order to read in > Scenario: --all: those that have ended too, after the open ones (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01c)
- Rule: The open slices, in an order to read in > Scenario: built in halves: the slice is there, and its halves aren't counted (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01d)
- Rule: The open slices, in an order to read in > Scenario: built in halves, with --all: they're there too, and still aren't counted (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01l)
- Rule: The open slices, in an order to read in > Scenario: no slices (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01e)
- Rule: The open slices, in an order to read in > Scenario: none open (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01f)
- Rule: Fewer of them, asked last, of the rows there'd be > Scenario: of an owner: a part whose parent isn't theirs is at the left (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01g)
- Rule: Fewer of them, asked last, of the rows there'd be > Scenario: of an owner: a slice still says how many parts are open, though none is theirs (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01h)
- Rule: Fewer of them, asked last, of the rows there'd be > Scenario: of a state (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01i)
- Rule: Fewer of them, asked last, of the rows there'd be > Scenario: of a state that has ended, with no --all (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01j)
- Rule: Fewer of them, asked last, of the rows there'd be > Scenario: of an owner who has none (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-01k)
- Rule: What dalbo can't fill is said, in the table and under it > Scenario: not built in every row, and what brings each column; a dash for no state and no owner (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-03)
- Rule: The same rows and columns, for a page > Scenario: --format markdown, a part set in and a bar in a name escaped (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-05)
- Rule: The same rows and columns, for a page > Scenario: short as markdown (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-05c)
- Rule: The same rows and columns, for a page > Scenario: --format table is what there is when it's left out (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-05b)
- Rule: Which views there are > Scenario: dalbo view alone lists them, a line each (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-06)
- Rule: Which views there are > Scenario: a view nobody has planned (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-06b)
- Rule: How much of it is shown, a word after its name > Scenario: with no flavor: what's being built, and what has an owner outside the backlog (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07a @test-phase:quick+)
- Rule: How much of it is shown, a word after its name > Scenario: short, given, is the same (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07b)
- Rule: How much of it is shown, a word after its name > Scenario: every open slice in the backlog, or with no owner: how many, and never that nothing is open (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07c)
- Rule: How much of it is shown, a word after its name > Scenario: short of the backlog alone: how many of those (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07d)
- Rule: How much of it is shown, a word after its name > Scenario: short of one owner: how many more of theirs, and nobody else's (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07e)
- Rule: How much of it is shown, a word after its name > Scenario: nothing open at all, and then it says so (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07f)
- Rule: How much of it is shown, a word after its name > Scenario: short of a state that has ended: those with an owner (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07h)
- Rule: How much of it is shown, a word after its name > Scenario: short with parts: at the left where its parent isn't shown, under it where it is, and more open counts them (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07i)
- Rule: How much of it is shown, a word after its name > Scenario: short of an owner who has none at all (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07j)
- Rule: How much of it is shown, a word after its name > Scenario: --all goes with full alone (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-07g)
- Rule: How much of it is shown, a word after its name > Scenario: --show-grid draws lines, for a person (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-08c)
- Rule: How much of it is shown, a word after its name > Scenario: --show-grid is for a table, and not for markdown (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-08d)
- Rule: How much of it is shown, a word after its name > Scenario: plan isn't built, and says what brings it (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-08a)
- Rule: How much of it is shown, a word after its name > Scenario: a flavor there isn't (@command:view @command:view-roadmap @slice:039 @test-id:ROAD-08b)

**`packages/dalbo/tests/integration/bins/bin.test.ts`**

- bin/dalbo.ts > prints its usage for help and exits 0; exits 2 for a command it doesn't know
- bin/dalbo.ts > keeps stderr clean when the shell running the tests sets FORCE_COLOR
- bin/dalbo.ts: validation's commands > runs validation's commands, writing both stores and reading each
- bin/dalbo.ts: its own timings > prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged
- bin/dalbo.ts: refusals > refuses what validation expects it to, on stdout, with exit code 2
- bin/dalbo.ts: stores that differ (slice-002a2, Design 1) > refuses every command once a fact is in SQLite alone, naming it and facts copy
- bin/dalbo.ts: facts copy (slice-002a2, Design 5) > copies what each store is missing, another author's Evolu fact too, and parity holds

**`packages/dalbo/tests/integration/bins/built.test.ts`**

- a build > holds the same, built again in another folder, and says so
- a build > isn't of what landed with the lockfile changed, though dalbo's own folders aren't
- a build > is never made in a folder that holds something, which is left as it was
- a build, installed outside the repo > sets up a store, writes and reads it, and changes nothing of its own: sqlite
- a build, installed outside the repo > sets up a store, writes and reads it, and changes nothing of its own: evolu
- a build, installed outside the repo > sets up a store, writes and reads it, and changes nothing of its own: jsonl-fs
- a build, installed outside the repo > sets up a store, writes and reads it, and changes nothing of its own: parity
- a build, installed outside the repo > sets up a store, writes and reads it, and changes nothing of its own: trio
- a build says which it is, installed outside the repo > says which it is, and keeps its commit with what it runs
- a build says which it is, installed outside the repo > knows it's a build with its build.json gone, and that it can't say which
- a build's poll hook > starts the dalbo beside it from its poll hook

**`packages/dalbo/tests/integration/bins/compileCache.test.ts`**

- dalbo with Node's compile cache > prints the same from an empty cache, and from a full one
- dalbo with Node's compile cache > prints the same with every file of it damaged
- a compile cache that can't be used, or that eight fill at once > goes on without one it can't write, or can't make
- a compile cache that can't be used, or that eight fill at once > prints the same from eight at once, the cache empty
- what's run and said with a compile cache > runs a file as edited, its length and its time the same
- what's run and said with a compile cache > is said with the timings, on or off
- what's run and said with a compile cache > is kept in the package's own node_modules
- dalbo's other bins, with a compile cache > commitMsg.ts keeps one in the same place, and says the same with it
- dalbo's other bins, with a compile cache > scrubCheck.ts keeps one in the same place, and says the same with it
- dalbo's other bins, with a compile cache > pollHook.ts keeps one in the same place, and says the same with it

**`packages/dalbo/tests/integration/bins/deadCode.test.ts`**

- pnpm dead-code > finds one of each, and says which only a test uses
- pnpm dead-code > exits 2, and prints nothing to keep, where knip can't run

**`packages/dalbo/tests/integration/bins/lintDailies.test.ts`**

- pnpm lint-dailies > counts each sort of rule in every folder, the smells not in tests
- pnpm lint-dailies > exits 2, and prints nothing to keep, where its settings can't be read
- pnpm lint-dailies > exits 2, and prints nothing to keep, where a rule is off that the list has

**`packages/dalbo/tests/integration/commandsReadLate.test.ts`**

- R13: a read's row reaches the store at its author's next write (Design 24, amended 2026-12-14) > not before, not by another's write, then once

**`packages/dalbo/tests/integration/commandsRecorded.test.ts`**

- R1: every command dalbo has, reads too, kept as it ends (Done when 1; Design 1, 2) > each command help names, run once, has a commandRan, every field filled or none
- R2: how it ended, and the refusal's code (Design 2) > a read done, a write refused with the code it printed, each signed by who ran it
- R3: --because and --prompted-by, on every command (Done when 3; Design 4) > kept on a read and on a write, what each prints unchanged
- R12: --keep-output, the output kept as a file only when asked (Design 2; reconciliation G1) > asked, its location and blob kept, the file what it printed; not asked, neither
- R4: a command that can't reach the store, kept and written later (Done when 4; 7, 9) > refused in a folder not set up, then written in, oldest first, once the store is set up
- R8: a store of the pair run alone leaves the pair level (cl-rv1's hole H2) > DALBO_STORE=sqlite slices, then the pair's slices, not refused as differing
- R8b: a command's row in both stores of the pair, however it was run (Design 16) > run on SQLite alone, its row is in Evolu too once the pair has run
- R9: a command with no author keeps no row (Design 18) > slices with no author, refused, then with one: one row, signed
- R10: --relay withheld, in every field (Designs 10, 25; slice-012a, V1) > a login in the relay's address refused, and never kept, its kind where it was (slice-012b, Design 10; slice-012a, Design 1)
- R11: the relay, stopped by a signal, kept as done (Design 23) > dalbo relay served, then stopped: its row, done

**`packages/dalbo/tests/integration/exports/export.test.ts`**

- facts export, on real stores (slice-003a2d, done-when 1) > gives the same zip, byte for byte, from SQLite, Evolu and the pair, two authors' rows in it
- facts export, the JSON store among them (slice-003a3, cl-rv1's verification) > gives the same zip, byte for byte, from each of the trio's three and the trio
- facts export of Evolu alone, never synced (slice-003a2d, cl-rv1's finding 1) > gives every author's rows from Evolu alone, though no author has synced (cl-rv1's finding 1)

**`packages/dalbo/tests/integration/exports/measureWords.test.ts`**

- the words dalbo and percent (slice-033a, case 10) > sqlite keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > evolu keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > jsonl-fs keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > SQLite refuses each before facts migrate, and takes each after it
- an export from before the migration (slice-033a, case 21) > sqlite: imported, every row there by its id, none rewritten
- an export from before the migration (slice-033a, case 21) > evolu: imported, every row there by its id, none rewritten
- an export from before the migration (slice-033a, case 21) > jsonl-fs: imported, every row there by its id, none rewritten

**`packages/dalbo/tests/integration/factsCopyFill.test.ts`**

- facts copy fills a lost store, on real files (choice 9) > fills a lost SQLite file from Evolu, every other command refused until it has
- facts copy fills a lost store, on real files (choice 9) > leaves one stopped partway still missing, not unlisted, and the next copy starts again
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > fills an unreadable SQLite file once it's set aside by the mv its refusal prints
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > makes a lost Evolu folder again, the author's own facts copied back under new secrets
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > says there's nothing to copy between with one store, the folder unchanged

**`packages/dalbo/tests/integration/import.test.ts`**

- facts import, on real stores (slice-003a2d, done-when 2, 3 and 5) > builds each store from the pair's zip, each author's rows theirs, and it exports as the zip
- facts import, every kind into real Evolu (cl-rp1's finding 5 on slice-003a2d) > writes every kind into real Evolu, each author's as theirs, and it exports as the zip

**`packages/dalbo/tests/integration/init.test.ts`**

- dalbo init, the real binary (slice-003a2c, Design 1) > two at once: one store left, made whole, the other init saying its config (V9)
- dalbo init, the real binary (slice-003a2c, Design 1) > is refused, naming --store, with no terminal to ask in, and writes nothing (S17)

**`packages/dalbo/tests/integration/initJson.test.ts`**

- dalbo init --store jsonl-fs, the real binary (slice-003a3, Design 6) > makes it at the root, takes writes, and is set up again from its files alone, as a clone is
- dalbo init --store jsonl-fs, the real binary (slice-003a3, Design 6) > is refused, ROOT_REQUIRED, with no --root and no terminal, and writes nothing

**`packages/dalbo/tests/integration/jsonPages.test.ts`**

- the JSON store's pages, the real binary (slice-003a3, Design 7) > writes a slice's page and slices.md at each write; a page folder made read-only is said, the facts kept, and caught up after

**`packages/dalbo/tests/integration/jsonStoreAdded.test.ts`**

- a JSON store added by hand, on real files > is missing until facts copy fills it, each fact as its author's, then takes every write

**`packages/dalbo/tests/integration/jsonStoreBroken.test.ts`**

- a write stopped partway (J3) > a torn last line is dropped and said once, and the next write's line is its own
- a journal left by a stopped write (J3) > a whole journal is replayed where its facts are missing, each once, and removed
- a journal left by a stopped write (J3) > a torn journal, stopped mid-line, is removed, nothing of it kept
- a journal left by a stopped write (J3) > a torn journal, stopped at a line's end, before its count, is removed, nothing of it kept
- a real write killed (J3) > killed when its journal appears, its facts are all there after, or none
- commands at once on one store (J7) > each ends with its facts all there, once, or refused STORE_LOCKED with none
- a bad line before the last (J8) > not JSON: a read and a write refused, the log, line and ways out named, nothing changed
- a bad line before the last (J8) > JSON not valid for its kind: a read and a write refused, the log, line and ways out named, nothing changed
- a bad line before the last (J8) > a merge's markers: a read and a write refused, the log, line and ways out named, nothing changed

**`packages/dalbo/tests/integration/jsonStoreHeld.test.ts`**

- init makes a JSON store at its root (J1) > the logs' folder at the root, the config naming it, nothing else in the store's folder
- init makes a JSON store at its root (J1) > refused with no --root, naming it, nothing made
- the logs on disk (J2) > each line one fact, canonical, valid by its schema file, its id its own, in its slice's log or its day's
- every command's row in the logs (J6) > a read's and a refused write's commandRan in the log of their own day
- the trio (J4) > its JSON store lost is said, and filled by facts copy, every fact with its author
- the pages, on every write (J5) > say the slice's name, state and owner; one that can't be written is said, named stale, then rewritten
- a store moved aside and filled again (J8, the second way out) > in the trio, store/ moved aside and facts copy gives every fact back

**`packages/dalbo/tests/integration/judged.test.ts`**

- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu older, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu diverged, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu missing, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite older, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite diverged, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite missing, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite unreadable, and the pair is refused
- an open during another's init (Design 1: an open that changes nothing doesn't take the lock) > isn't kept waiting: refused as not set up before the config, and opened after it

**`packages/dalbo/tests/integration/releaseHeld.test.ts`**

- V30: init writes the repo's name (names.md, repoNamed) > sqlite: once for a new store, not again for the same name, again for another
- V30: init writes the repo's name (names.md, repoNamed) > parity: once for a new store, not again for the same name, again for another
- V30: init writes the repo's name (names.md, repoNamed) > a store brought up from version 1 has none, and init writes it
- V31: a zip from before this release (migration.md, the way back) > given to facts import: refused, IMPORT_OLDER, no store made

**`packages/dalbo/tests/integration/scrubbed/block.test.ts`**

- slice-012a, V3: a block's lines, each judged as its own (Design 1) > nothing of a secret in cmd's row, the run's targetsTyped or a line's own row
- slice-012a, V7: only the command's record is scrubbed (Design 2) > a note with a secret's shape kept as written in sliceStateSet, the commandRan of the same command scrubbed

**`packages/dalbo/tests/integration/scrubbed/check.test.ts`**

- slice-012a, V8: bin/scrubCheck.ts (Design 4) > rows with secrets: counted by kind and file, each named, none shown; exit 1. Clean: exit 0
- slice-012a, V8: bin/scrubCheck.ts, empty reads (Design 4) > an empty read, or what it can't read, exits 2; an empty --pending counts 0
- slice-012a, V8: bin/scrubCheck.ts, --text (Design 4) > --text: each message whole by scrubText, a change named by file and line; clean exits 0
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .waiting- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .draining- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .writing- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: another store's beside it isn't read, and one named twice is counted once

**`packages/dalbo/tests/integration/scrubbed/drain.test.ts`**

- slice-012a, V10: the drain (Design 4) > a row in no store yet, a secret put back into it, is scrubbed as it's drained
- slice-012a, V10: the drain (Design 4) > a row in one store of the pair, missing the other, drained into it as it is, the same id

**`packages/dalbo/tests/integration/scrubbed/fields.test.ts`**

- slice-012a, V1: every field a command fills, scrubbed (Done when 1) > --relay by place, read and not; --because with every kind; mistyped options; a positional
- slice-012a, V1: a command over its most refused, never cut (Design 1, A4) > refused before it runs, COMMAND_TOO_LONG, its row as a command not read keeps it
- slice-012a, V1: a scrub's growth (Design 1, A4, 5) > a line within its most that a scrub takes past it, kept as one not read, never cut
- slice-012a, V1: --because near its most (Design 1) > a relay address at --because's end, near its 4,000, not kept
- slice-012a, V1: a safe value kept only as its brand takes it (A5); a glued password (A6) > --owner given an address with a login, not read, withheld; PGPASSWORD= taken, MYTOKEN= kept
- slice-012a, V1: A5's place, a token, a brand that takes one, a good value (cl-albo1 msg 385) > --owner given a token withheld; slice start's --onto given one, taken by shape (C12); --owner cl-vk7 kept

**`packages/dalbo/tests/integration/steps/failed/failedSteps.test.ts`**

- a setup step's: the command, its exit, and all it printed
- a Then's: the command run before it, though steps came between, its secrets hidden
- a scenario's that has run nothing: no command, never the scenario before's
- a Then's after another that ran dalbo itself: the scenario's own command first, then that one's

**`packages/dalbo/tests/integration/steps/tags/features.test.ts`**

- a feature's scenarios > each have the tags of all they're under, an Outline's rows their own Examples'
- a feature's scenarios > is run alone by its file and line: Scenario: plain
- a feature's scenarios > is run alone by its file and line: Scenario: last
- a feature's scenarios > are all a Rule's by the Rule's own line, and never by another's
- a feature's scenarios > is run by its line though a tag would skip it, an Outline's rows all together

**`packages/dalbo/tests/integration/steps/tags/filters.test.ts`**

- a filter > runs what it names and no more: slice:012d
- a filter > runs what it names and no more: test-id:TX-02*
- a filter > runs what it names and no more: slice:012d && !test-id:TX-02
- a filter > lists what's skipped, but for a shared test's, which a run can't tell apart: blocked-by:*
- a filter > lists what's skipped, but for a shared test's, which a run can't tell apart: test-phase:daily+ || test-phase:by-hand || blocked-by:*
- a run > leaves out what's daily, by hand, stress or blocked, in a check, a shared test's too
- a run > leaves out what's by hand or blocked, in a daily

**`packages/dalbo/tests/integration/steps/tags/testsListed.test.ts`**

- pnpm tests:list > says each test a real run has, a row of an Outline or an each its own, and runs none
- pnpm tests:list > lists nothing and fails where a file doesn't load, naming it

**`packages/dalbo/tests/integration/storeNothingLost.test.ts`**

- V13: nothing lost (migration.md 5) > sqlite: each store rebuilt exports as new.zip, row for row, and holds every old row's id
- V13: nothing lost (migration.md 5) > evolu: each store rebuilt exports as new.zip, row for row, and holds every old row's id
- V13: nothing lost (migration.md 5) > parity: each store rebuilt exports as new.zip, row for row, and holds every old row's id

**`packages/dalbo/tests/integration/storeRebuildHeld.test.ts`**

- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > sqlite: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > evolu: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > parity: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > evolu: each author's secret new, readable by this user alone; the old ones aside
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > parity: each author's secret new, readable by this user alone; the old ones aside

**`packages/dalbo/tests/integration/storeRefusalsHeld.test.ts`**

- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_NOT_SET_UP: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_OLDER: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_DIVERGED: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_MISSING: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_UNLISTED: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_UNREADABLE: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_CONFIG_INVALID: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > a folder with only a relay, the archive's file and one set aside is new (V5)
- init, on real files (V6, V14, V20) > finishes a pair whose init was stopped with only its SQLite made, changing no fact
- init, on real files (V6, V14, V20) > writes no secret in the config, and says none (V14)
- an id is an id, not its store's type (V20) > unset, opens the pair, whatever its id
- an id is an id, not its store's type (V20) > opens the store DALBO_STORE names by its id
- an id is an id, not its store's type (V20) > refuses a type that's no id here, naming the config's ids

**`packages/dalbo/tests/integration/storeReviewHeld.test.ts`**

- V28: only what was reviewed is rebuilt (migration.md 3) > a hash that isn't the one reviewed: refused, nothing changed
- V28: only what was reviewed is rebuilt (migration.md 3) > a store written to since the first run: refused, nothing changed, and reviewed again
- V28: no review yet, and a pair rebuilt from one (migration.md 3) > --reviewed with no first run: refused, nothing changed
- V28: no review yet, and a pair rebuilt from one (migration.md 3) > a first run with DALBO_STORE set takes both; --reviewed with none is refused; a first run with one rebuilt, refused
- V29: a pair whose two stores hold different rows > refused at the first run, MIGRATE_STORES_DIFFER, nothing changed
- V5b: a value over its maximum, refused through a command (Design 3) > slice add with a name of 1,000 characters: VALUE_INVALID, both numbers, nothing written (within slice-012a's command most, A4)
- V12: a store behind version 1's last migration, rebuilt as any version-1 store (cl-vk7's 1) > SQLite at version 1's fourth: reviewed and rebuilt, every row read, the table it lacked as no rows

**`packages/lint/tests/integration/dailiesPlugins.test.ts`**

- the dailies' lint > has on every rule of bfg's eleven plugins, so one that's added is on its list or fails here

**`packages/lint/tests/integration/fixture.test.ts`**

- code-smells over its fixture > counts what's there, and refuses each count that isn't its row's
- doc-links over its fixture > names the file and the heading that aren't there
- closed-sets-spelled-once over its fixture > names the set, and both packages that spell it out

**`packages/store-tests/tests/integration/kindsStores.test.ts`**

- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > writes a row of each kind, full and empty, and lists each as it was written (V1)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > keeps yes and no, and a whole number at its least, apart
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > refuses row 0 its schema refuses, keeping none of the write and the rows there as they were (V2)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > refuses row 1 its schema refuses, keeping none of the write and the rows there as they were (V2)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > refuses row 2 its schema refuses, keeping none of the write and the rows there as they were (V2)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > refuses row 3 its schema refuses, keeping none of the write and the rows there as they were (V2)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > takes a word on the repo's list, and a stage of a line on any list; refuses one on none (V3)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > reads a row whose word has since gone from its list, as it was written (V3)
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > takes a label its rules take; refuses, as it is, one on a row or with a because they don't
- DevParityStore: under the 36 kinds (slice-003a2a, part 4) > refuses, as it is, a row kept without the because its rules need, keeping none

**`packages/store-tests/tests/integration/shared-store/allThree.test.ts`**

- all three: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- all three: the FactStore contract > writing and reading > lists each kind apart
- all three: the FactStore contract > writing and reading > keeps every field of a slice's start
- all three: the FactStore contract > writing once > writes a fact once, however often it's given
- all three: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- all three: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- all three: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- all three: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses another author's row
- all three: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- all three: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- all three: the FactStore contract > authors > shows each author the others' facts, each with its own author
- all three: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- all three: the FactStore contract > batches, all or none > declares its batches
- all three: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- all three: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- all three: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- all three: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- all three: the FactStore contract > batches, all or none > lists every kind empty in a new store
- all three: the FactStore contract > batches, all or none > keeps every fact of a big write
- all three: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- all three: the FactStore contract > batches, all or none > leaves what a body wrote before it threw differs, and throws what it threw
- all three: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- all three: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- all three: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- all three: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- all three: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- all three: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- all three: the FactStore contract > beside another dalbo > has another's list wait for a write partway: past its wait it's StoreLocked
- all three: the FactStore contract > beside another dalbo > gives another's list, begun during a write, the whole of it once it's done

**`packages/store-tests/tests/integration/shared-store/evolu.test.ts`**

- evolu: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- evolu: the FactStore contract > writing and reading > lists each kind apart
- evolu: the FactStore contract > writing and reading > keeps every field of a slice's start
- evolu: the FactStore contract > writing once > writes a fact once, however often it's given
- evolu: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- evolu: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses another author's row
- evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- evolu: the FactStore contract > authors > shows each author the others' facts, each with its own author
- evolu: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- evolu: the FactStore contract > batches, all or none > declares its batches
- evolu: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- evolu: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- evolu: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- evolu: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- evolu: the FactStore contract > batches, all or none > lists every kind empty in a new store
- evolu: the FactStore contract > batches, all or none > keeps every fact of a big write
- evolu: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- evolu: the FactStore contract > batches, all or none > leaves what a body wrote before it threw kept, and throws what it threw
- evolu: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- evolu: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- evolu: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- evolu: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- evolu: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- evolu: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- evolu: the FactStore contract > beside another dalbo > lets another list during a write, giving what was there before it or after

**`packages/store-tests/tests/integration/shared-store/evoluAndJsonlFs.test.ts`**

- evolu and jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- evolu and jsonl-fs: the FactStore contract > writing and reading > lists each kind apart
- evolu and jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice's start
- evolu and jsonl-fs: the FactStore contract > writing once > writes a fact once, however often it's given
- evolu and jsonl-fs: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- evolu and jsonl-fs: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- evolu and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- evolu and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses another author's row
- evolu and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- evolu and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- evolu and jsonl-fs: the FactStore contract > authors > shows each author the others' facts, each with its own author
- evolu and jsonl-fs: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- evolu and jsonl-fs: the FactStore contract > batches, all or none > declares its batches
- evolu and jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- evolu and jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- evolu and jsonl-fs: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- evolu and jsonl-fs: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- evolu and jsonl-fs: the FactStore contract > batches, all or none > lists every kind empty in a new store
- evolu and jsonl-fs: the FactStore contract > batches, all or none > keeps every fact of a big write
- evolu and jsonl-fs: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- evolu and jsonl-fs: the FactStore contract > batches, all or none > leaves what a body wrote before it threw kept, and throws what it threw
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- evolu and jsonl-fs: the FactStore contract > beside another dalbo > lets another list during a write, giving what was there before it or after

**`packages/store-tests/tests/integration/shared-store/jsonlFs.test.ts`**

- jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- jsonl-fs: the FactStore contract > writing and reading > lists each kind apart
- jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice's start
- jsonl-fs: the FactStore contract > writing once > writes a fact once, however often it's given
- jsonl-fs: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- jsonl-fs: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps another author's row
- jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- jsonl-fs: the FactStore contract > authors > shows each author the others' facts, each with its own author
- jsonl-fs: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- jsonl-fs: the FactStore contract > batches, all or none > declares its batches
- jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- jsonl-fs: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- jsonl-fs: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- jsonl-fs: the FactStore contract > batches, all or none > lists every kind empty in a new store
- jsonl-fs: the FactStore contract > batches, all or none > keeps every fact of a big write
- jsonl-fs: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- jsonl-fs: the FactStore contract > batches, all or none > leaves what a body wrote before it threw kept, and throws what it threw
- jsonl-fs: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- jsonl-fs: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- jsonl-fs: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- jsonl-fs: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- jsonl-fs: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- jsonl-fs: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- jsonl-fs: the FactStore contract > beside another dalbo > lets another list during a write, giving what was there before it or after

**`packages/store-tests/tests/integration/shared-store/sqlite.test.ts`**

- sqlite: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- sqlite: the FactStore contract > writing and reading > lists each kind apart
- sqlite: the FactStore contract > writing and reading > keeps every field of a slice's start
- sqlite: the FactStore contract > writing once > writes a fact once, however often it's given
- sqlite: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- sqlite: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- sqlite: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- sqlite: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps another author's row
- sqlite: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- sqlite: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- sqlite: the FactStore contract > authors > shows each author the others' facts, each with its own author
- sqlite: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- sqlite: the FactStore contract > batches, all or none > declares its batches
- sqlite: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- sqlite: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- sqlite: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- sqlite: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- sqlite: the FactStore contract > batches, all or none > lists every kind empty in a new store
- sqlite: the FactStore contract > batches, all or none > keeps every fact of a big write
- sqlite: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- sqlite: the FactStore contract > batches, all or none > leaves what a body wrote before it threw undone, and throws what it threw
- sqlite: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- sqlite: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- sqlite: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- sqlite: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- sqlite: the FactStore contract > beside another dalbo > lets another list during a write, giving what was there before it or after

**`packages/store-tests/tests/integration/shared-store/sqliteAndEvolu.test.ts`**

- sqlite and evolu: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- sqlite and evolu: the FactStore contract > writing and reading > lists each kind apart
- sqlite and evolu: the FactStore contract > writing and reading > keeps every field of a slice's start
- sqlite and evolu: the FactStore contract > writing once > writes a fact once, however often it's given
- sqlite and evolu: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- sqlite and evolu: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- sqlite and evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- sqlite and evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses another author's row
- sqlite and evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- sqlite and evolu: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- sqlite and evolu: the FactStore contract > authors > shows each author the others' facts, each with its own author
- sqlite and evolu: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- sqlite and evolu: the FactStore contract > batches, all or none > declares its batches
- sqlite and evolu: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- sqlite and evolu: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- sqlite and evolu: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- sqlite and evolu: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- sqlite and evolu: the FactStore contract > batches, all or none > lists every kind empty in a new store
- sqlite and evolu: the FactStore contract > batches, all or none > keeps every fact of a big write
- sqlite and evolu: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- sqlite and evolu: the FactStore contract > batches, all or none > leaves what a body wrote before it threw differs, and throws what it threw
- sqlite and evolu: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite and evolu: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite and evolu: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- sqlite and evolu: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- sqlite and evolu: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- sqlite and evolu: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- sqlite and evolu: the FactStore contract > beside another dalbo > has another's list wait for a write partway: past its wait it's StoreLocked
- sqlite and evolu: the FactStore contract > beside another dalbo > gives another's list, begun during a write, the whole of it once it's done

**`packages/store-tests/tests/integration/shared-store/sqliteAndJsonlFs.test.ts`**

- sqlite and jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice and its states, nulls too, with each one's id and author
- sqlite and jsonl-fs: the FactStore contract > writing and reading > lists each kind apart
- sqlite and jsonl-fs: the FactStore contract > writing and reading > keeps every field of a slice's start
- sqlite and jsonl-fs: the FactStore contract > writing once > writes a fact once, however often it's given
- sqlite and jsonl-fs: the FactStore contract > writing once > keeps facts once the store is closed and opened again
- sqlite and jsonl-fs: the FactStore contract > writing once > runs an exclusive body, keeping what it writes and handing back what it gives
- sqlite and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps rows with the ids and authors given, and a row whose id is held is left alone
- sqlite and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps another author's row
- sqlite and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > refuses a row its kind's schema refuses, keeping none
- sqlite and jsonl-fs: the FactStore contract > keeping rows with an id and an author (slice-003a2a, Design 2) > keeps none of a keep refused partway
- sqlite and jsonl-fs: the FactStore contract > authors > shows each author the others' facts, each with its own author
- sqlite and jsonl-fs: the FactStore contract > authors > keeps the same words by two authors as two rows, each its author's (Design 3)
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > declares its batches
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, outside exclusive
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > keeps none of a write refused partway, under exclusive
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > refuses to write a fact its kind's schema refuses, keeping none
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > refuses to write a word off the repo's lists, keeping none
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > lists every kind empty in a new store
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > keeps every fact of a big write
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > keeps the other writes of a body one of whose writes is refused
- sqlite and jsonl-fs: the FactStore contract > batches, all or none > leaves what a body wrote before it threw differs, and throws what it threw
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > holds another's write off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > holds another's keep off while an exclusive body runs: past its wait it's StoreLocked, nothing kept
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > lets the other in once the body has ended
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > lists what's there now: what another wrote since, by the same author and by another
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > lists an author's facts whose first dalbo came after it was opened, and had listed
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > looks at a store another has open and has written to, then opens it and writes
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > has another's list wait for a write partway: past its wait it's StoreLocked
- sqlite and jsonl-fs: the FactStore contract > beside another dalbo > gives another's list, begun during a write, the whole of it once it's done

## E2e, by name (28)

**`docs/dalbo/features/slice-start.feature`**

- Rule: Started > Scenario: drafted from the template (@command:slice-start @slice:002a @test-id:START-01 @blocked-by:slice-002e)
- Rule: Started > Scenario: the plan it wrote (@command:slice-start @slice:002a @test-id:START-02 @blocked-by:slice-002e)
- Rule: Started > Scenario: from a plan's file (@command:slice-start @slice:002a @test-id:START-03 @blocked-by:slice-002e)
- Rule: Started > Scenario: a slice planned already (@command:slice-start @slice:002a @test-id:START-04 @blocked-by:slice-002e)
- Rule: Started > Scenario: a part, its parent started (@command:slice-start @slice:002a @test-id:START-05 @blocked-by:slice-002e)
- Rule: Started > Scenario: a part whose parent has no start, with --onto (@command:slice-start @slice:002a @test-id:START-06 @blocked-by:slice-002e)
- Rule: Started > Scenario: a part whose parent is dropped, or landed (@command:slice-start @slice:002a @test-id:START-07 @blocked-by:slice-002e)
- Rule: Refused, nothing written > Scenario: a slice started already (@command:slice-start @slice:002a @test-id:START-11 @blocked-by:slice-002e)
- Rule: Refused, nothing written > Scenario: --onto other than the parent's recorded branch (@command:slice-start @slice:002a @test-id:START-14 @blocked-by:slice-002e)
- Rule: Refused, nothing written > Scenario: --onto a branch that isn't there (@command:slice-start @slice:002a @test-id:START-15 @blocked-by:slice-002e)
- Rule: Refused, nothing written > Scenario: the branch there already (@command:slice-start @slice:002a @test-id:START-16 @blocked-by:slice-002e)
- Rule: Refused, nothing written > Scenario: a file at the plan's path already (@command:slice-start @slice:002a @test-id:START-17 @blocked-by:slice-002e)
- Rule: Recorded, the plan not written > Scenario: the plans folder not writable (@command:slice-start @slice:002a @test-id:START-30 @blocked-by:slice-002e)
- Rule: Finished, run again > Scenario: refused, the store read-only, nothing written (@command:slice-start @test-id:START-31a @blocked-by:slice-002e)
- Rule: Finished, run again > Scenario: run again, the store made writable, and it finishes (@command:slice-start @test-id:START-31b @blocked-by:slice-002e)
- Rule: Finished, run again > Scenario: run again, the plans folder made writable, and the plan's written (@command:slice-start @test-id:START-32 @blocked-by:slice-002e)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: started, its branch from its parent's (@command:slice-start @slice:003a2 @test-id:START-33 @blocked-by:slice-002e)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: started, its branch there already, switched to (@command:slice-start @slice:003a2 @test-id:START-38 @blocked-by:slice-002e)

**`docs/dalbo/features/slices.feature`**

- Rule: Started, its branch read from git > Scenario: its branch made with the plan as written (@command:slices @slice:002a @test-id:SLICES-04 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: its branch not made (@command:slices @slice:002a @test-id:SLICES-05 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: its branch made, with no commit of its own (@command:slices @slice:002a @test-id:SLICES-06 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: its plan changed since the start (@command:slices @slice:002a @test-id:SLICES-07 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: its branch not made, the plan not in the working copy (@command:slices @slice:002a @test-id:SLICES-08 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: the branch's first commit doesn't add the plan (@command:slices @slice:002a @test-id:SLICES-09 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: a part merged into its parent's branch (@command:slices @slice:002a @test-id:SLICES-10 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: a slice at the top merged into main (@command:slices @slice:002a @test-id:SLICES-11 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: the branch it started on is gone (@command:slices @slice:002a @test-id:SLICES-12 @blocked-by:slice-002e)
- Rule: Started, its branch read from git > Scenario: two starts of one slice (@command:slices @slice:002a @test-id:SLICES-14 @blocked-by:slice-002e)

## Property, by name (97)

**`packages/dalbo/tests/property/classifierAccounts.test.ts`**

- P4: the classifier accounts for every old row (slice-003a2a, migration.md 2) > every old row named in what it became; nothing made twice or from nothing

**`packages/dalbo/tests/property/configReadBack.test.ts`**

- P1, a config read back as written (property) > reads every generated config back equal
- P1, a config read back as written (property) > reads back equal each config written as init writes it, to a file
- P1, a config read back as written (property) > refuses each with one field broken, in dalbo's words, its repo still said
- P1, the trio's parity entry (slice-003a3, property) > refuses a parity entry that leaves a store out, naming it (slice-003a3, Design 6)

**`packages/dalbo/tests/property/importRoundTrip.test.ts`**

- facts import, then facts export, gives back the zip (done-when 2) > on sqlite, for every seed
- facts import, then facts export, gives back the zip (done-when 2) > on evolu, for every seed
- facts import, then facts export, gives back the zip (done-when 2) > on parity, for every seed

**`packages/dalbo/tests/property/json/jsonListsBack.test.ts`**

- P1, a fact kept in a JSON store lists back the same (property) > every kind, any author: the same rows under the same ids, each line canonical

**`packages/dalbo/tests/property/json/pagesMade.test.ts`**

- P-PAGES: the pages made at once are each as it's made alone (property) > every page, the same text, in byte order; none made that a row touches and puts nothing on
- P-PAGES: the pages made at once are each as it's made alone (property) > no rows, no pages

**`packages/dalbo/tests/property/json/renderShares.test.ts`**

- P-RENDER: a render that shares its lock (property) > every page right or named stale, never from fewer rows; whoever waits let in; a newer store left
- P-RENDER: a render that shares its lock (property) > a checkpoint whose store is made newer at any moment its lock is free: refused as an open is, nothing staged

**`packages/dalbo/tests/property/parityLooks.test.ts`**

- P-ORDER: in any order, a list is given, or says what's truly missing, and ends

**`packages/dalbo/tests/property/pendingKept.test.ts`**

- P-PENDING: nothing waiting is lost (slice-033a, case 14) > whatever order the runs go in, and wherever one is stopped
- P-PENDING: nothing waiting is lost (slice-033a, case 14) > a seed gives one order: the same runs end the same

**`packages/dalbo/tests/property/readerFollowsOptique.test.ts`**

- the reader follows Optique (slice-012b, Design 1) > slice add: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice assign: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice set: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice start: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slices: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts copy: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts migrate: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts export: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts import: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > pages render: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > records checkpoint: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > label: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks tx: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks rx: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks owed: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks receipts: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > inbox: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > status: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > view roadmap: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > view conflicts: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > view questions: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > view clankers: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > view: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > poll: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > config: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > init: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > relay: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > usage: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > cmd: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > help: each word's part is the trace's, and both readings read back

**`packages/dalbo/tests/property/rebuildKeepsFacts.test.ts`**

- P3: a version-1 store rebuilt keeps every row (slice-003a2a, migration.md) > every read gives the rows written, and each old store is aside, whole

**`packages/dalbo/tests/property/resolvedReadsBack.test.ts`**

- resolvedToCommand reads back (slice-013a, chosen 4) > gives slice set's options again, from its resolved form
- resolvedToCommand reads back (slice-013a, chosen 4) > gives slice add's options again, from its resolved form

**`packages/dalbo/tests/property/secrets/generated.test.ts`**

- slice-022c, Design 1: a relay address, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a login, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a private key, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a token, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a named secret, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: near-misses and several at once > keeps a near-miss among ordinary words whole
- slice-022c, Design 1: near-misses and several at once > keeps none of two or three secrets in a line
- slice-022c, Design 1: near-misses and several at once > keeps none of a token or relay against a closing quote or backtick

**`packages/dalbo/tests/property/secrets/scrubKeeps.test.ts`**

- slice-012a, V4: nothing that isn't a secret is taken > a line of dalbo's ids, hashes, branches and paths, as a command's value it read, by scrubWords
- slice-012a, V4: nothing that isn't a secret is taken > the same, as free text, by scrubText
- slice-012a, V4: nothing that isn't a secret is taken > each of them alone, both ways

**`packages/dalbo/tests/property/secrets/scrubLeaks.test.ts`**

- slice-012a, V2: no secret is kept (cl-rv1's property test) > in a command's words, read or not, at any place, by scrubWords
- slice-012a, V2: no secret is kept (cl-rv1's property test) > in a block's line, by scrubWords
- slice-012a, V2: no secret is kept (cl-rv1's property test) > anywhere in free text, by scrubText

**`packages/dalbo/tests/property/secrets/scrubPlaces.test.ts`**

- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice add: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice assign: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice set: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice start: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slices: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts copy: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts migrate: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts export: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts import: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > pages render: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > records checkpoint: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > label: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks tx: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks rx: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks owed: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks receipts: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > inbox: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > status: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > view roadmap: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > view conflicts: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > view questions: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > view clankers: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > view: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > poll: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > config: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > init: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > relay: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > usage: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > cmd: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > help: no option's value keeps a secret

**`packages/dalbo/tests/property/txNumbers.test.ts`**

- TX-05: sliks tx's numbers under sends at once (slice-012d) > on SQLite and the JSON store: each writer's numbers 1 to its count
- TX-05: sliks tx's numbers under sends at once (slice-012d) > on the trio, once: each writer's numbers 1 to its count
